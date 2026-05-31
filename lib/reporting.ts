import type { ClassroomState, ReportSummary } from "./types";

export function getCurrentQuestion(state: ClassroomState) {
  const questionId = state.lesson.questionIds[state.session.currentQuestionIndex];
  return state.questions.find((question) => question.id === questionId) ?? state.questions[0];
}

export function calculateReportSummary(state: ClassroomState): ReportSummary {
  const graded = state.submissions.filter((submission) => submission.result);
  const correct = graded.filter((submission) => submission.result === "correct").length;
  const averageSeconds =
    graded.length === 0
      ? 0
      : Math.round(graded.reduce((sum, submission) => sum + submission.secondsUsed, 0) / graded.length);
  const knowledge = calculateKnowledgeStats(state);
  const attemptedKnowledge = knowledge.filter((point) => point.attempts > 0);
  const sorted = [...attemptedKnowledge].sort((a, b) => b.accuracy - a.accuracy);

  return {
    totalQuestions: state.lesson.questionIds.length,
    totalSubmissions: graded.length,
    accuracy: graded.length === 0 ? 0 : Math.round((correct / graded.length) * 100),
    averageSeconds,
    strongestKnowledgePoint: sorted[0]?.name ?? "暂无已作答数据",
    weakestKnowledgePoint: sorted.at(-1)?.name ?? "暂无已作答数据"
  };
}

export function calculateKnowledgeStats(state: ClassroomState) {
  return state.knowledgePoints.map((point) => {
    const questionIds = state.questions
      .filter((question) => question.knowledgePointIds.includes(point.id))
      .map((question) => question.id);
    const submissions = state.submissions.filter((submission) => questionIds.includes(submission.questionId) && submission.result);
    const correct = submissions.filter((submission) => submission.result === "correct").length;

    return {
      id: point.id,
      name: point.name,
      attempts: submissions.length,
      accuracy: submissions.length === 0 ? 0 : Math.round((correct / submissions.length) * 100)
    };
  });
}

export function calculateTeamAccuracy(state: ClassroomState, teamId: string) {
  const submissions = state.submissions.filter((submission) => submission.teamId === teamId && submission.result);
  const correct = submissions.filter((submission) => submission.result === "correct").length;
  return submissions.length === 0 ? 0 : Math.round((correct / submissions.length) * 100);
}

export function getTeamMembers(state: ClassroomState, teamId: string) {
  return state.students.filter((student) => student.teamId === teamId);
}
