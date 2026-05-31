"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";
import { applyRewards, buildReward } from "./reward-engine";
import { getCurrentQuestion } from "./reporting";
import { initialClassroomState } from "./seed";
import type { AuditLog, ClassroomState, GradeResult } from "./types";

const storageKey = "math-battle-classroom-state-v3";
const channelName = "math-battle-classroom-channel-v3";

interface ClassroomContextValue {
  state: ClassroomState;
  resetState: () => void;
  setPhase: (phase: ClassroomState["session"]["phase"]) => void;
  startAnswering: () => void;
  toggleExplanation: () => void;
  nextQuestion: () => void;
  gradeTeam: (teamId: string, result: GradeResult) => void;
  submitStudentAnswer: (studentId: string, teamId: string, answer: string[]) => void;
  redeemItem: (itemId: string, teamId: string, studentId?: string) => void;
}

const ClassroomContext = createContext<ClassroomContextValue | undefined>(undefined);

function cloneInitialState(): ClassroomState {
  return JSON.parse(JSON.stringify(initialClassroomState)) as ClassroomState;
}

function readStoredState(): ClassroomState {
  if (typeof window === "undefined") {
    return cloneInitialState();
  }

  try {
    const stored = window.localStorage.getItem(storageKey);
    return stored ? (JSON.parse(stored) as ClassroomState) : cloneInitialState();
  } catch {
    return cloneInitialState();
  }
}

function createAuditLog(current: ClassroomState, action: string, target: string, actor = current.teacherName): AuditLog {
  return {
    id: `audit-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    actor,
    action,
    target,
    createdAt: new Date().toISOString()
  };
}

function isAnswerWindowOpen(current: ClassroomState) {
  if (current.session.phase !== "answering" || !current.session.countdownEndsAt) {
    return false;
  }

  return new Date(current.session.countdownEndsAt).getTime() > Date.now();
}

export function ClassroomProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ClassroomState>(() => cloneInitialState());
  const [channel, setChannel] = useState<BroadcastChannel | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = readStoredState();
    setState(stored);
    setMounted(true);
    const nextChannel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(channelName);
    setChannel(nextChannel);

    if (nextChannel) {
      nextChannel.onmessage = (event: MessageEvent<ClassroomState>) => {
        setState(event.data);
      };
    }

    return () => nextChannel?.close();
  }, []);

  const persist = useCallback(
    (producer: (current: ClassroomState) => ClassroomState) => {
      setState((current) => {
        const next = producer(current);
        if (typeof window !== "undefined") {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        }
        channel?.postMessage(next);
        return next;
      });
    },
    [channel]
  );

  const resetState = useCallback(() => {
    persist(() => cloneInitialState());
  }, [persist]);

  const setPhase = useCallback(
    (phase: ClassroomState["session"]["phase"]) => {
      persist((current) => ({
        ...current,
        session: {
          ...current.session,
          phase,
          startedAt: phase === "question" ? new Date().toISOString() : current.session.startedAt
        },
        auditLogs: [
          {
            id: `audit-${Date.now()}`,
            actor: current.teacherName,
            action: "切换课堂状态",
            target: phase,
            createdAt: new Date().toISOString()
          },
          ...current.auditLogs
        ]
      }));
    },
    [persist]
  );

  const startAnswering = useCallback(() => {
    persist((current) => {
      const question = getCurrentQuestion(current);
      return {
        ...current,
        session: {
          ...current.session,
          phase: "answering",
          countdownEndsAt: new Date(Date.now() + question.estimatedSeconds * 1000).toISOString(),
          showExplanation: false
        },
        auditLogs: [createAuditLog(current, "开始答题", question.title), ...current.auditLogs]
      };
    });
  }, [persist]);

  const toggleExplanation = useCallback(() => {
    persist((current) => {
      const question = getCurrentQuestion(current);
      const nextShowExplanation = !current.session.showExplanation;
      return {
        ...current,
        session: {
          ...current.session,
          showExplanation: nextShowExplanation,
          phase: nextShowExplanation ? "grading" : current.session.phase
        },
        auditLogs: [
          createAuditLog(current, nextShowExplanation ? "显示解析" : "隐藏解析", question.title),
          ...current.auditLogs
        ]
      };
    });
  }, [persist]);

  const nextQuestion = useCallback(() => {
    persist((current) => {
      const lastIndex = current.lesson.questionIds.length - 1;
      const nextIndex = Math.min(lastIndex, current.session.currentQuestionIndex + 1);
      const nextQuestionId = current.lesson.questionIds[nextIndex];
      const nextQuestionTitle = current.questions.find((question) => question.id === nextQuestionId)?.title ?? "课堂结束";
      return {
        ...current,
        session: {
          ...current.session,
          currentQuestionIndex: nextIndex,
          phase: nextIndex === current.session.currentQuestionIndex ? "finished" : "question",
          showExplanation: false,
          countdownEndsAt: undefined,
          lastRewardMessage: undefined
        },
        auditLogs: [
          createAuditLog(
            current,
            nextIndex === current.session.currentQuestionIndex ? "结束课堂" : "进入下一题",
            nextQuestionTitle
          ),
          ...current.auditLogs
        ]
      };
    });
  }, [persist]);

  const gradeTeam = useCallback(
    (teamId: string, result: GradeResult) => {
      persist((current) => {
        const question = getCurrentQuestion(current);
        const team = current.teams.find((item) => item.id === teamId);
        if (!team) {
          return current;
        }
        const existingResult = current.submissions.find(
          (submission) =>
            submission.sessionId === current.session.id &&
            submission.questionId === question.id &&
            submission.teamId === teamId &&
            submission.result
        );

        if (existingResult) {
          return {
            ...current,
            session: {
              ...current.session,
              lastRewardMessage: `${team.name} 本题已经结算，不能重复发奖`
            },
            auditLogs: [createAuditLog(current, "拦截重复判定", `${team.name} · ${question.title}`), ...current.auditLogs]
          };
        }

        const secondsUsed = Math.max(
          8,
          question.estimatedSeconds -
            Math.round(
              ((current.session.countdownEndsAt ? new Date(current.session.countdownEndsAt).getTime() : Date.now()) -
                Date.now()) /
                1000
            )
        );
        const rewards = buildReward({
          sessionId: current.session.id,
          question,
          team,
          result,
          secondsUsed
        });
        const nextTeam = applyRewards(team, rewards, result);
        const submission = {
          id: `sub-${Date.now()}-${teamId}`,
          sessionId: current.session.id,
          questionId: question.id,
          teamId,
          answer: result === "correct" ? question.answer : [],
          submittedAt: new Date().toISOString(),
          secondsUsed,
          result
        };

        return {
          ...current,
          teams: current.teams.map((item) => (item.id === teamId ? nextTeam : item)),
          submissions: [submission, ...current.submissions],
          rewards: [...rewards, ...current.rewards],
          session: {
            ...current.session,
            phase: "reward",
            lastRewardMessage:
              rewards.length > 0
                ? `${team.name} 获得 ${rewards.map((reward) => `${reward.amount} ${reward.label}`).join("、")}`
                : `${team.name} 本题未获得奖励，继续加油`
          },
          auditLogs: [
            {
              id: `audit-${Date.now()}-${teamId}`,
              actor: current.teacherName,
              action: "判定答题",
              target: `${team.name} ${result}`,
              createdAt: new Date().toISOString()
            },
            ...current.auditLogs
          ]
        };
      });
    },
    [persist]
  );

  const submitStudentAnswer = useCallback(
    (studentId: string, teamId: string, answer: string[]) => {
      persist((current) => {
        const question = getCurrentQuestion(current);
        const result = question.answer.join(",") === answer.join(",") ? "correct" : "wrong";
        const team = current.teams.find((item) => item.id === teamId);
        if (!team) {
          return current;
        }
        if (!isAnswerWindowOpen(current)) {
          return {
            ...current,
            session: {
              ...current.session,
              lastRewardMessage: "当前不是答题时间，学生提交已被拦截"
            },
            auditLogs: [createAuditLog(current, "拦截学生提交", `${studentId} · ${question.title}`, "系统"), ...current.auditLogs]
          };
        }
        const existingSubmission = current.submissions.find(
          (submission) =>
            submission.sessionId === current.session.id &&
            submission.questionId === question.id &&
            submission.studentId === studentId
        );
        if (existingSubmission) {
          return {
            ...current,
            session: {
              ...current.session,
              lastRewardMessage: "本题已经提交过，不能重复提交"
            },
            auditLogs: [createAuditLog(current, "拦截重复提交", `${studentId} · ${question.title}`, "系统"), ...current.auditLogs]
          };
        }
        const secondsUsed = Math.max(
          4,
          question.estimatedSeconds -
            Math.round(
              ((current.session.countdownEndsAt ? new Date(current.session.countdownEndsAt).getTime() : Date.now()) -
                Date.now()) /
                1000
            )
        );
        const rewards = buildReward({ sessionId: current.session.id, question, team, result, secondsUsed });
        const nextTeam = applyRewards(team, rewards, result);

        return {
          ...current,
          teams: current.teams.map((item) => (item.id === teamId ? nextTeam : item)),
          submissions: [
            {
              id: `sub-${Date.now()}-${studentId}`,
              sessionId: current.session.id,
              questionId: question.id,
              studentId,
              teamId,
              answer,
              submittedAt: new Date().toISOString(),
              secondsUsed,
              result
            },
            ...current.submissions
          ],
          rewards: [...rewards, ...current.rewards],
          session: {
            ...current.session,
            lastRewardMessage:
              result === "correct" ? `${team.name} 学生提交正确，奖励已到账` : `${team.name} 提交了答案，等待复盘`
          },
          auditLogs: [
            createAuditLog(
              current,
              "学生提交答案",
              `${current.students.find((student) => student.id === studentId)?.name ?? studentId} · ${result}`,
              "学生端"
            ),
            ...current.auditLogs
          ]
        };
      });
    },
    [persist]
  );

  const redeemItem = useCallback(
    (itemId: string, teamId: string, studentId?: string) => {
      persist((current) => {
        const item = current.shopItems.find((candidate) => candidate.id === itemId);
        const team = current.teams.find((candidate) => candidate.id === teamId);
        if (!item || !team || team.coins < item.cost || item.stock <= 0) {
          return current;
        }

        return {
          ...current,
          teams: current.teams.map((candidate) =>
            candidate.id === teamId ? { ...candidate, coins: candidate.coins - item.cost } : candidate
          ),
          shopItems: current.shopItems.map((candidate) =>
            candidate.id === itemId ? { ...candidate, stock: candidate.stock - 1 } : candidate
          ),
          orders: [
            {
              id: `order-${Date.now()}`,
              itemId,
              teamId,
              studentId,
              status: item.type === "virtual" ? "fulfilled" : "pending",
              createdAt: new Date().toISOString()
            },
            ...current.orders
          ],
          auditLogs: [
            {
              id: `audit-${Date.now()}-redeem`,
              actor: studentId ?? team.name,
              action: "兑换商品",
              target: item.name,
              createdAt: new Date().toISOString()
            },
            ...current.auditLogs
          ]
        };
      });
    },
    [persist]
  );

  const value = useMemo(
    () => ({
      state,
      resetState,
      setPhase,
      startAnswering,
      toggleExplanation,
      nextQuestion,
      gradeTeam,
      submitStudentAnswer,
      redeemItem
    }),
    [gradeTeam, nextQuestion, redeemItem, resetState, setPhase, startAnswering, state, submitStudentAnswer, toggleExplanation]
  );

  return <ClassroomContext.Provider value={value}>{mounted ? children : null}</ClassroomContext.Provider>;
}

export function useClassroom() {
  const context = useContext(ClassroomContext);
  if (!context) {
    throw new Error("useClassroom must be used within ClassroomProvider");
  }
  return context;
}
