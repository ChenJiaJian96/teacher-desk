"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { QuestionCard } from "@/components/question-card";
import { TeamCard } from "@/components/team-card";
import { useClassroom } from "@/lib/classroom-store";
import { getCurrentQuestion, getTeamMembers } from "@/lib/reporting";
import { createCorrectAnswerCelebration, type CorrectAnswerCelebration } from "@/lib/student-celebration";
import { getComboStatus } from "@/lib/student-fun";
import type { Student } from "@/lib/types";
import { AnswerHistory } from "./answer-history";
import { CorrectAnswerBurst } from "./correct-answer-burst";
import { GrowthPanel } from "./growth-panel";
import { ShopPanel } from "./shop-panel";
import { StudentPicker } from "./student-picker";

const selectedStudentKey = "math-battle-selected-student-v1";

const phaseText = {
  draft: "草稿",
  ready: "准备中",
  question: "看题中",
  answering: "答题中",
  grading: "讲评中",
  reward: "领奖励",
  paused: "暂停",
  finished: "已结束"
};

export function StudentDashboard() {
  const { state, submitStudentAnswer, redeemItem } = useClassroom();
  const [selectedStudentId, setSelectedStudentId] = useState(state.students[0]?.id ?? "");
  const [selectedAnswer, setSelectedAnswer] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const [celebration, setCelebration] = useState<CorrectAnswerCelebration | null>(null);
  const currentQuestion = getCurrentQuestion(state);
  const selectedStudent = state.students.find((student) => student.id === selectedStudentId) ?? state.students[0];
  const selectedTeam = state.teams.find((team) => team.id === selectedStudent?.teamId) ?? state.teams[0];
  const teamMembers = selectedTeam ? getTeamMembers(state, selectedTeam.id) : [];
  const mySubmissions = selectedStudent
    ? state.submissions.filter((submission) => submission.studentId === selectedStudent.id)
    : [];
  const currentSubmission = selectedStudent
    ? mySubmissions.find((submission) => submission.questionId === currentQuestion.id && submission.sessionId === state.session.id)
    : undefined;
  const reviewSubmissions = useMemo(
    () => mySubmissions.filter((submission) => submission.result === "wrong" || submission.result === "partial"),
    [mySubmissions]
  );
  const isAnswering = state.session.phase === "answering";
  const isExpired = Boolean(
    state.session.countdownEndsAt && new Date(state.session.countdownEndsAt).getTime() <= Date.now()
  );
  const canSubmit = Boolean(
    selectedStudent && selectedTeam && selectedAnswer.length > 0 && !currentSubmission && isAnswering && !isExpired
  );
  const submitHint = getSubmitHint({
    hasAnswer: selectedAnswer.length > 0,
    isAnswering,
    isExpired,
    submitted: Boolean(currentSubmission)
  });
  const comboStatus = getComboStatus(selectedTeam?.streak ?? 0);

  useEffect(() => {
    const storedStudentId = window.localStorage.getItem(selectedStudentKey);
    if (storedStudentId && state.students.some((student) => student.id === storedStudentId)) {
      setSelectedStudentId(storedStudentId);
    }
  }, [state.students]);

  useEffect(() => {
    setSelectedAnswer([]);
    setNotice("");
    setCelebration(null);
  }, [currentQuestion.id, selectedStudentId]);

  function handleStudentChange(studentId: string) {
    setSelectedStudentId(studentId);
    window.localStorage.setItem(selectedStudentKey, studentId);
  }

  function handleAnswerSelect(optionId: string) {
    setNotice("");
    setSelectedAnswer((current) => {
      if (currentQuestion.type === "multiple") {
        return current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId];
      }
      return [optionId];
    });
  }

  function handleSubmit() {
    if (!selectedStudent || !selectedTeam || selectedAnswer.length === 0) {
      return;
    }
    const secondsUsed = Math.max(
      4,
      currentQuestion.estimatedSeconds -
        Math.round(
          ((state.session.countdownEndsAt ? new Date(state.session.countdownEndsAt).getTime() : Date.now()) -
            Date.now()) /
            1000
        )
    );
    const nextCelebration = createCorrectAnswerCelebration({
      answer: selectedAnswer,
      question: currentQuestion,
      secondsUsed,
      team: selectedTeam
    });
    submitStudentAnswer(selectedStudent.id, selectedTeam.id, selectedAnswer);
    if (nextCelebration.isCorrect) {
      setCelebration(nextCelebration);
      setNotice(`答对啦！+${nextCelebration.xp} XP，+${nextCelebration.coins} 金币已到账。`);
      return;
    }
    setNotice("答案已送出，奖励和复盘会自动记录。");
  }

  function handleRedeem(itemId: string) {
    if (!selectedStudent || !selectedTeam) {
      return;
    }
    redeemItem(itemId, selectedTeam.id, selectedStudent.id);
    setNotice("兑换请求已记录，请听老师安排。");
  }

  if (!selectedStudent || !selectedTeam) {
    return (
      <div className="panel" style={{ maxWidth: 760, margin: "0 auto" }}>
        <div className="panel-body">暂无学生或小组数据，请先让老师创建课堂。</div>
      </div>
    );
  }

  return (
    <div className="stack" style={{ maxWidth: 1440, margin: "0 auto" }}>
      {celebration ? <CorrectAnswerBurst celebration={celebration} onDone={() => setCelebration(null)} /> : null}

      <section className="hero-band" style={{ gridTemplateColumns: "minmax(0, 1fr)", padding: 22 }}>
        <div className="button-row" style={{ alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p className="eyebrow">课堂码 {state.session.code}</p>
            <h2 className="hero-title" style={{ fontSize: "clamp(32px, 5vw, 58px)" }}>
              {selectedStudent.name}，准备和 {selectedTeam.name} 一起闯关
            </h2>
            <p className="hero-copy">
              当前阶段：{phaseText[state.session.phase]} · 第 {state.session.currentQuestionIndex + 1}/{state.lesson.questionIds.length} 关 ·{" "}
              {state.lesson.title}
            </p>
            <div className="combo-hud" style={{ "--team-color": selectedTeam.color, "--combo-accent": comboStatus.accent } as CSSProperties}>
              <div className="combo-hud-top">
                <strong>{comboStatus.title}</strong>
                <span>{selectedTeam.streak} 连击</span>
              </div>
              <p>{comboStatus.subtitle}</p>
              <div className="combo-meter">
                <span style={{ width: `${comboStatus.progressPercent}%` }} />
              </div>
            </div>
          </div>
          <div className="status-pill" style={{ borderColor: selectedTeam.color, color: selectedTeam.color, background: "#fff" }}>
            {selectedTeam.mascot} · Lv.{selectedTeam.level}
          </div>
        </div>
      </section>

      <section className="page-grid">
        <div className="stack">
          <StudentPicker selectedStudentId={selectedStudent.id} students={state.students} teams={state.teams} onChange={handleStudentChange} />

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">当前题目</h2>
                <p className="panel-subtitle">
                  点一个答案，再按提交。提交后本题不能重复作答。
                </p>
              </div>
              <span className="status-pill">{phaseText[state.session.phase]}</span>
            </div>
            <div className="panel-body stack">
              <QuestionCard
                question={currentQuestion}
                selected={currentSubmission?.answer ?? selectedAnswer}
                onSelect={currentSubmission ? undefined : handleAnswerSelect}
                accentColor={selectedTeam.color}
              />
              <div className="button-row" style={{ alignItems: "center", justifyContent: "space-between" }}>
                <div className="panel-subtitle" style={{ fontSize: 14 }}>
                  {currentSubmission
                    ? `本题已提交：${formatAnswer(currentSubmission.answer)} · ${resultText(currentSubmission.result)}`
                    : submitHint ??
                      (selectedAnswer.length > 0
                      ? `已选择：${formatAnswer(selectedAnswer)}`
                        : "请选择一个答案")}
                </div>
                <button className="btn primary" disabled={!canSubmit} onClick={handleSubmit} type="button">
                  提交答案
                </button>
              </div>
              {notice ? <div className="list-item" style={{ borderColor: "#b7dfc0", background: "#f1fbf3", fontWeight: 800 }}>{notice}</div> : null}
              {state.session.showExplanation || currentSubmission ? (
                <div className="list-item" style={{ background: "#fffaf1" }}>
                  <strong>复盘小提示：</strong> {currentQuestion.explanation}
                </div>
              ) : null}
            </div>
          </section>

          <AnswerHistory questions={state.questions} submissions={mySubmissions} />
        </div>

        <aside className="stack">
          <TeamCard team={selectedTeam} />
          <GrowthPanel
            celebration={celebration}
            currentStudent={selectedStudent}
            reviewCount={reviewSubmissions.length}
            submissions={mySubmissions}
            team={selectedTeam}
            teamMembers={teamMembers}
          />
          <ShopPanel items={state.shopItems} orders={state.orders} selectedStudent={selectedStudent} team={selectedTeam} onRedeem={handleRedeem} />
        </aside>
      </section>
    </div>
  );
}

function formatAnswer(answer: string[]) {
  return answer.map((item) => item.toUpperCase()).join("、") || "未作答";
}

function resultText(result?: string) {
  if (result === "correct") {
    return "答对啦";
  }
  if (result === "wrong") {
    return "需要复盘";
  }
  if (result === "partial") {
    return "部分正确";
  }
  if (result === "timeout") {
    return "超时";
  }
  return "已提交";
}

function getSubmitHint({
  hasAnswer,
  isAnswering,
  isExpired,
  submitted
}: {
  hasAnswer: boolean;
  isAnswering: boolean;
  isExpired: boolean;
  submitted: boolean;
}) {
  if (submitted) {
    return "本题已经提交";
  }
  if (!isAnswering) {
    return "老师开始答题后才能提交";
  }
  if (isExpired) {
    return "本题答题时间已结束";
  }
  if (hasAnswer) {
    return undefined;
  }
  return "请选择一个答案";
}
