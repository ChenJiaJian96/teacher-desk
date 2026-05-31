"use client";

import { useEffect, useMemo, useState } from "react";
import { QuestionCard } from "@/components/question-card";
import { RewardFeed } from "@/components/reward-feed";
import { TeamCard } from "@/components/team-card";
import { useClassroom } from "@/lib/classroom-store";
import { getCurrentQuestion, getTeamMembers } from "@/lib/reporting";
import type { GradeResult } from "@/lib/types";

const phaseLabels: Record<string, string> = {
  draft: "草稿",
  ready: "待上课",
  question: "展示题目",
  answering: "答题中",
  grading: "讲评判题",
  reward: "奖励结算",
  paused: "已暂停",
  finished: "已结束"
};

const gradeLabels: Array<{ result: GradeResult; label: string; className: string }> = [
  { result: "correct", label: "正确", className: "btn success" },
  { result: "partial", label: "部分", className: "btn warning" },
  { result: "wrong", label: "错误", className: "btn danger" }
];

function formatClock(value?: string) {
  if (!value) {
    return "未开始";
  }

  const seconds = Math.max(0, Math.ceil((new Date(value).getTime() - Date.now()) / 1000));
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(new Date(value));
}

function resultText(result?: GradeResult) {
  if (!result) {
    return "待判定";
  }
  return {
    correct: "正确",
    partial: "部分正确",
    wrong: "错误",
    timeout: "超时"
  }[result];
}

export function TeacherConsole() {
  const { state, setPhase, startAnswering, toggleExplanation, nextQuestion, gradeTeam } = useClassroom();
  const [clock, setClock] = useState(() => formatClock(state.session.countdownEndsAt));
  const currentQuestion = getCurrentQuestion(state);
  const phaseText = phaseLabels[state.session.phase] ?? state.session.phase;
  const questionNo = state.session.currentQuestionIndex + 1;
  const totalQuestions = state.lesson.questionIds.length;

  useEffect(() => {
    setClock(formatClock(state.session.countdownEndsAt));
    const timer = window.setInterval(() => {
      setClock(formatClock(state.session.countdownEndsAt));
    }, 500);

    return () => window.clearInterval(timer);
  }, [state.session.countdownEndsAt]);

  const currentSubmissions = useMemo(
    () => state.submissions.filter((submission) => submission.questionId === currentQuestion.id),
    [currentQuestion.id, state.submissions]
  );

  const latestSubmissions = state.submissions.slice(0, 8);
  const latestAudits = state.auditLogs.slice(0, 8);

  const getTeamName = (teamId?: string) => state.teams.find((team) => team.id === teamId)?.name ?? "未知小组";
  const getStudentName = (studentId?: string) => state.students.find((student) => student.id === studentId)?.name ?? "老师手动记录";

  return (
    <div className="stack" style={{ maxWidth: 1440, margin: "0 auto" }}>
      <section className="panel">
        <div className="panel-header" style={{ alignItems: "center" }}>
          <div>
            <h2 className="panel-title">{state.lesson.title}</h2>
            <p className="panel-subtitle">
              {state.className} · 老师 {state.teacherName} · 课堂码 {state.session.code}
            </p>
          </div>
          <div className="button-row" style={{ justifyContent: "flex-end" }}>
            <button className="btn primary" onClick={() => setPhase("question")} type="button">
              开始上课
            </button>
            <button className="btn success" onClick={startAnswering} type="button">
              开始答题
            </button>
            <button className="btn ghost" onClick={() => setPhase("paused")} type="button">
              暂停
            </button>
            <button className="btn warning" onClick={toggleExplanation} type="button">
              {state.session.showExplanation ? "隐藏解析" : "显示解析"}
            </button>
            <button className="btn primary" onClick={nextQuestion} type="button">
              下一题
            </button>
            <button className="btn danger" onClick={() => setPhase("finished")} type="button">
              结束课堂
            </button>
          </div>
        </div>
        <div className="panel-body metric-grid">
          <div className="metric">
            <div className="metric-label">课堂阶段</div>
            <div className="metric-value">{phaseText}</div>
            <div className="panel-subtitle">状态同步到大屏与学生端</div>
          </div>
          <div className="metric">
            <div className="metric-label">当前题目</div>
            <div className="metric-value">
              {questionNo}/{totalQuestions}
            </div>
            <div className="panel-subtitle">{currentQuestion.title}</div>
          </div>
          <div className="metric">
            <div className="metric-label">倒计时</div>
            <div className="metric-value">{clock}</div>
            <div className="panel-subtitle">{state.session.phase === "answering" ? "正在收集答案" : "未处于答题阶段"}</div>
          </div>
          <div className="metric">
            <div className="metric-label">本题提交</div>
            <div className="metric-value">{currentSubmissions.length}</div>
            <div className="panel-subtitle">含学生提交与老师手动判定</div>
          </div>
        </div>
      </section>

      <section className="page-grid" style={{ maxWidth: "none", margin: 0 }}>
        <div className="stack">
          <QuestionCard question={currentQuestion} />
          {state.session.showExplanation ? (
            <div className="panel">
              <div className="panel-header">
                <div>
                  <h2 className="panel-title">解析</h2>
                  <p className="panel-subtitle">正确答案：{currentQuestion.answer.join("、")}</p>
                </div>
              </div>
              <div className="panel-body" style={{ lineHeight: 1.8 }}>
                {currentQuestion.explanation}
              </div>
            </div>
          ) : null}

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">战队判定</h2>
                <p className="panel-subtitle">课堂中可快速对每个小组记录正确、错误或部分正确。</p>
              </div>
            </div>
            <div className="panel-body team-grid">
              {state.teams.map((team) => {
                const members = getTeamMembers(state, team.id);
                return (
                  <TeamCard
                    dense
                    key={team.id}
                    team={team}
                    actions={
                      <div className="stack" style={{ gap: 10 }}>
                        <div className="panel-subtitle">{members.map((member) => member.name).join("、")}</div>
                        <div className="button-row">
                          {gradeLabels.map((item) => (
                            <button
                              className={item.className}
                              key={item.result}
                              onClick={() => gradeTeam(team.id, item.result)}
                              type="button"
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    }
                  />
                );
              })}
            </div>
          </div>
        </div>

        <aside className="stack">
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">最近学生提交</h2>
                <p className="panel-subtitle">按时间倒序，便于老师快速扫视。</p>
              </div>
            </div>
            <div className="panel-body">
              <div className="list">
                {latestSubmissions.length === 0 ? (
                  <div className="list-item">暂无提交</div>
                ) : (
                  latestSubmissions.map((submission) => (
                    <div className="list-item" key={submission.id}>
                      <strong>
                        {getTeamName(submission.teamId)} · {resultText(submission.result)}
                      </strong>
                      <p className="panel-subtitle">
                        {getStudentName(submission.studentId)} · {formatTime(submission.submittedAt)} · 用时 {submission.secondsUsed}s
                      </p>
                      <p className="panel-subtitle">答案：{submission.answer.join("、") || "未记录答案"}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">最近奖励流水</h2>
                <p className="panel-subtitle">{state.session.lastRewardMessage ?? "奖励会在判题后自动生成。"}</p>
              </div>
            </div>
            <div className="panel-body">
              <RewardFeed rewards={state.rewards} />
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">课堂操作记录</h2>
                <p className="panel-subtitle">保留审计感，便于课后复盘操作路径。</p>
              </div>
            </div>
            <div className="panel-body">
              <table className="table">
                <thead>
                  <tr>
                    <th>时间</th>
                    <th>操作者</th>
                    <th>动作</th>
                    <th>对象</th>
                  </tr>
                </thead>
                <tbody>
                  {latestAudits.map((log) => (
                    <tr key={log.id}>
                      <td>{formatTime(log.createdAt)}</td>
                      <td>{log.actor}</td>
                      <td>{log.action}</td>
                      <td>{log.target}</td>
                    </tr>
                  ))}
                  {latestAudits.length === 0 ? (
                    <tr>
                      <td colSpan={4}>暂无操作记录</td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
