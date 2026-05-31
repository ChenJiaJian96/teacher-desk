"use client";

import { MetricCard } from "@/components/metric-card";
import { TeamCard } from "@/components/team-card";
import {
  calculateKnowledgeStats,
  calculateReportSummary,
  calculateTeamAccuracy,
  getTeamMembers
} from "@/lib/reporting";
import type { AnswerSubmission, ClassroomState, GradeResult, Question, Student, Team } from "@/lib/types";

const resultLabels: Record<GradeResult, string> = {
  correct: "正确",
  wrong: "错误",
  partial: "部分正确",
  timeout: "超时"
};

const resultTone: Record<GradeResult, string> = {
  correct: "var(--green)",
  wrong: "var(--red)",
  partial: "var(--yellow)",
  timeout: "var(--muted)"
};

const studentRankBadges = [
  { icon: "🥇", label: "第 1 名", className: "rank-gold" },
  { icon: "🥈", label: "第 2 名", className: "rank-silver" },
  { icon: "🥉", label: "第 3 名", className: "rank-bronze" }
];

interface StudentPerformance {
  student: Student;
  team?: Team;
  attempts: number;
  correct: number;
  accuracy: number;
  averageSeconds: number;
  latestResult?: GradeResult;
}

interface WrongQuestionItem {
  question: Question;
  submissions: AnswerSubmission[];
  wrongCount: number;
  attempts: number;
  accuracy: number;
}

function formatAnswer(question: Question, answer: string[]) {
  if (answer.length === 0) {
    return "未作答";
  }

  return answer
    .map((answerId) => {
      const option = question.options.find((candidate) => candidate.id === answerId);
      return option ? `${option.label}.${option.text}` : answerId;
    })
    .join("、");
}

function getStudentPerformance(state: ClassroomState): StudentPerformance[] {
  return state.students
    .map((student) => {
      const submissions = state.submissions.filter((submission) => submission.studentId === student.id && submission.result);
      const correct = submissions.filter((submission) => submission.result === "correct").length;
      const averageSeconds =
        submissions.length === 0
          ? 0
          : Math.round(submissions.reduce((sum, submission) => sum + submission.secondsUsed, 0) / submissions.length);

      return {
        student,
        team: state.teams.find((team) => team.id === student.teamId),
        attempts: submissions.length,
        correct,
        accuracy: submissions.length === 0 ? 0 : Math.round((correct / submissions.length) * 100),
        averageSeconds,
        latestResult: submissions[0]?.result
      };
    })
    .sort(
      (a, b) =>
        Number(b.attempts > 0) - Number(a.attempts > 0) ||
        b.accuracy - a.accuracy ||
        b.correct - a.correct ||
        a.averageSeconds - b.averageSeconds
    );
}

function getWrongQuestions(state: ClassroomState): WrongQuestionItem[] {
  return state.questions
    .map((question) => {
      const submissions = state.submissions.filter((submission) => submission.questionId === question.id && submission.result);
      const wrongSubmissions = submissions.filter((submission) => submission.result && submission.result !== "correct");
      const correct = submissions.filter((submission) => submission.result === "correct").length;

      return {
        question,
        submissions: wrongSubmissions,
        wrongCount: wrongSubmissions.length,
        attempts: submissions.length,
        accuracy: submissions.length === 0 ? 0 : Math.round((correct / submissions.length) * 100)
      };
    })
    .filter((item) => item.wrongCount > 0)
    .sort((a, b) => b.wrongCount - a.wrongCount || a.accuracy - b.accuracy);
}

function buildReviewSuggestions(state: ClassroomState) {
  const summary = calculateReportSummary(state);
  const knowledgeStats = calculateKnowledgeStats(state);
  const weakest = [...knowledgeStats].filter((item) => item.attempts > 0).sort((a, b) => a.accuracy - b.accuracy)[0];
  const wrongQuestions = getWrongQuestions(state);
  const studentPerformance = getStudentPerformance(state);
  const needsSupport = studentPerformance.filter((item) => item.attempts > 0 && item.accuracy < 70).slice(0, 3);
  const noSubmission = studentPerformance.filter((item) => item.attempts === 0).slice(0, 3);
  const slowPoint = state.questions
    .map((question) => {
      const submissions = state.submissions.filter((submission) => submission.questionId === question.id && submission.result);
      const averageSeconds =
        submissions.length === 0
          ? 0
          : Math.round(submissions.reduce((sum, submission) => sum + submission.secondsUsed, 0) / submissions.length);
      return { question, averageSeconds, submissions: submissions.length };
    })
    .filter((item) => item.submissions > 0)
    .sort((a, b) => b.averageSeconds - a.averageSeconds)[0];

  const suggestions = [
    weakest
      ? `用 5 分钟复盘「${weakest.name}」：正确率 ${weakest.accuracy}%，先让学生说出易错步骤，再做 1 道同型题。`
      : "先完成至少一轮判题，再生成知识点复盘重点。",
    wrongQuestions[0]
      ? `重点讲评「${wrongQuestions[0].question.title}」：${wrongQuestions[0].wrongCount} 次错误，展示正确答案 ${formatAnswer(
          wrongQuestions[0].question,
          wrongQuestions[0].question.answer
        )}，对照错误选项解释。`
      : "本节暂无错题记录，可安排学生分享最快解法与检查方法。",
    needsSupport.length > 0
      ? `课后关注 ${needsSupport.map((item) => item.student.name).join("、")}：安排同伴讲解或老师单独追问解题理由。`
      : noSubmission.length > 0
        ? `提醒 ${noSubmission.map((item) => item.student.name).join("、")} 下节课至少完成 1 次个人提交，避免只看小组结果。`
        : "学生提交覆盖较好，下节课可增加限时抢答或讲题任务。",
    slowPoint
      ? `节奏上保留 ${Math.max(20, slowPoint.averageSeconds)} 秒讲解窗口给「${slowPoint.question.title}」，它是当前平均用时最高的题。`
      : `当前平均用时 ${summary.averageSeconds}s，可在下节课用倒计时帮助学生形成检查节奏。`
  ];

  return suggestions;
}

function statusPill(result?: GradeResult) {
  if (!result) {
    return <span className="status-pill">暂无</span>;
  }

  return (
    <span className="status-pill" style={{ color: resultTone[result], borderColor: resultTone[result] }}>
      {resultLabels[result]}
    </span>
  );
}

export function ReportAnalytics({ state }: { state: ClassroomState }) {
  const summary = calculateReportSummary(state);
  const knowledgeStats = calculateKnowledgeStats(state);
  const studentPerformance = getStudentPerformance(state);
  const wrongQuestions = getWrongQuestions(state);
  const suggestions = buildReviewSuggestions(state);
  const rankedTeams = [...state.teams]
    .map((team) => ({
      team,
      members: getTeamMembers(state, team.id),
      accuracy: calculateTeamAccuracy(state, team.id),
      submissions: state.submissions.filter((submission) => submission.teamId === team.id && submission.result).length
    }))
    .sort((a, b) => b.accuracy - a.accuracy || b.team.xp - a.team.xp);

  return (
    <div className="stack">
      <section className="hero-band">
        <div>
          <p className="eyebrow">课后复盘报告 · {state.className}</p>
          <h2 className="hero-title" style={{ fontSize: "clamp(34px, 4.4vw, 58px)" }}>
            {state.lesson.title}
          </h2>
          <p className="hero-copy">
            {state.lesson.chapter} · 已记录 {summary.totalSubmissions} 次判定提交，供老师快速定位共性错因、优秀小组和下节课复盘动作。
          </p>
        </div>
        <div className="button-row" style={{ justifyContent: "flex-end" }}>
          <span className="status-pill">课堂阶段：{state.session.phase}</span>
          <span className="status-pill">课堂码：{state.session.code}</span>
        </div>
      </section>

      <section className="metric-grid">
        <MetricCard label="题目数" value={summary.totalQuestions} detail={state.lesson.chapter} />
        <MetricCard label="提交数" value={summary.totalSubmissions} detail="已判定提交" />
        <MetricCard label="正确率" value={`${summary.accuracy}%`} detail={`强项：${summary.strongestKnowledgePoint}`} />
        <MetricCard label="平均用时" value={`${summary.averageSeconds}s`} detail={`弱项：${summary.weakestKnowledgePoint}`} />
      </section>

      <section className="page-grid">
        <div className="stack">
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">知识点正确率</h2>
                <p className="panel-subtitle">按本节课涉及知识点聚合，直接标出强弱项。</p>
              </div>
            </div>
            <div className="panel-body stack">
              {knowledgeStats.map((point) => (
                <div className="list-item" key={point.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <strong>{point.name}</strong>
                    <span className="status-pill">{point.attempts} 次</span>
                  </div>
                  <div className="progress" style={{ color: point.accuracy >= 80 ? "var(--green)" : point.accuracy >= 60 ? "var(--yellow)" : "var(--red)", marginTop: 10 }}>
                    <span style={{ width: `${point.accuracy}%` }} />
                  </div>
                  <p className="panel-subtitle">正确率 {point.accuracy}%</p>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">学生表现</h2>
                <p className="panel-subtitle">用于点名表扬、课后关注和下次分层追问。</p>
              </div>
            </div>
            <div className="panel-body" style={{ overflowX: "auto" }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>学生</th>
                    <th>小组</th>
                    <th>提交</th>
                    <th>正确率</th>
                    <th>平均用时</th>
                    <th>最近结果</th>
                  </tr>
                </thead>
                <tbody>
                  {studentPerformance.map((item, index) => {
                    const rankBadge = index < 3 && item.attempts > 0 ? studentRankBadges[index] : undefined;

                    return (
                      <tr className={rankBadge ? `student-rank-row ${rankBadge.className}` : undefined} key={item.student.id}>
                        <td>
                          <div className="student-rank-cell">
                            {rankBadge ? (
                              <span className="student-rank-icon" aria-label={rankBadge.label} title={rankBadge.label}>
                                {rankBadge.icon}
                              </span>
                            ) : null}
                            <div>
                              <strong>{item.student.name}</strong>
                              {rankBadge ? <span className="student-rank-label">{rankBadge.label}</span> : null}
                            </div>
                          </div>
                        </td>
                        <td>{item.team?.name ?? "未分组"}</td>
                        <td>{item.attempts}</td>
                        <td>{item.attempts === 0 ? "暂无" : `${item.accuracy}%`}</td>
                        <td>{item.attempts === 0 ? "暂无" : `${item.averageSeconds}s`}</td>
                        <td>{statusPill(item.latestResult)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="stack">
          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">小组排行</h2>
                <p className="panel-subtitle">综合正确率、经验和金币，服务课堂表扬。</p>
              </div>
            </div>
            <div className="panel-body stack">
              {rankedTeams.map((item, index) => (
                <TeamCard
                  dense
                  key={item.team.id}
                  team={item.team}
                  actions={
                    <div className="button-row">
                      <span className="status-pill">第 {index + 1} 名</span>
                      <span className="status-pill">正确率 {item.accuracy}%</span>
                      <span className="status-pill">{item.members.length} 人</span>
                    </div>
                  }
                />
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">下一节复盘建议</h2>
                <p className="panel-subtitle">按数据生成可直接执行的课堂动作。</p>
              </div>
            </div>
            <div className="panel-body list">
              {suggestions.map((suggestion, index) => (
                <div className="list-item" key={suggestion}>
                  <span className="status-pill">建议 {index + 1}</span>
                  <p style={{ margin: "10px 0 0", lineHeight: 1.65 }}>{suggestion}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">错题列表</h2>
            <p className="panel-subtitle">展示错误答案、正确答案和解析，方便老师课后讲评。</p>
          </div>
        </div>
        <div className="panel-body list">
          {wrongQuestions.length === 0 ? (
            <div className="list-item">暂无错题记录。完成判题后，这里会按错误次数排序。</div>
          ) : (
            wrongQuestions.map((item) => (
              <article className="list-item" key={item.question.id}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <h3 style={{ margin: 0 }}>{item.question.title}</h3>
                    <p style={{ margin: "6px 0 0", fontWeight: 800 }}>{item.question.body}</p>
                  </div>
                  <span className="status-pill">错误 {item.wrongCount} 次 · 正确率 {item.accuracy}%</span>
                </div>
                <p className="panel-subtitle">正确答案：{formatAnswer(item.question, item.question.answer)}</p>
                <p style={{ margin: "8px 0 0", lineHeight: 1.65 }}>{item.question.explanation}</p>
                <div className="list" style={{ marginTop: 12 }}>
                  {item.submissions.map((submission) => {
                    const student = state.students.find((candidate) => candidate.id === submission.studentId);
                    const team = state.teams.find((candidate) => candidate.id === submission.teamId);
                    return (
                      <div className="status-pill" key={submission.id} style={{ justifyContent: "space-between", borderRadius: 8 }}>
                        <span>{student?.name ?? team?.name ?? "未知学生"}</span>
                        <span>{formatAnswer(item.question, submission.answer)}</span>
                        <span>{submission.secondsUsed}s</span>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
