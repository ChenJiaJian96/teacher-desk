import { buildReward } from "./reward-engine";
import type { AnswerSubmission, ClassroomState, RewardKind, Team } from "./types";

export interface ScreenCelebrationReward {
  amount: number;
  kind: RewardKind;
  label: string;
}

export interface ScreenCorrectCelebration {
  coins: number;
  id: string;
  mascot: string;
  questionTitle: string;
  rewards: ScreenCelebrationReward[];
  streak: number;
  studentName: string;
  teamColor: string;
  teamName: string;
  xp: number;
}

export function createScreenCorrectCelebration(
  state: ClassroomState,
  submission: AnswerSubmission
): ScreenCorrectCelebration | null {
  if (submission.result !== "correct" || !submission.studentId) {
    return null;
  }

  const student = state.students.find((item) => item.id === submission.studentId);
  const team = state.teams.find((item) => item.id === submission.teamId);
  const question = state.questions.find((item) => item.id === submission.questionId);

  if (!student || !team || !question) {
    return null;
  }

  const previewTeam: Team = {
    ...team,
    streak: Math.max(team.streak - 1, 0)
  };
  const rewards = buildReward({
    sessionId: submission.sessionId,
    question,
    team: previewTeam,
    result: "correct",
    secondsUsed: submission.secondsUsed
  }).map((reward) => ({
    amount: reward.amount,
    kind: reward.kind,
    label: reward.label
  }));

  return {
    coins: rewards.filter((reward) => reward.kind === "coins").reduce((sum, reward) => sum + reward.amount, 0),
    id: submission.id,
    mascot: team.mascot,
    questionTitle: question.title,
    rewards,
    streak: team.streak,
    studentName: student.name,
    teamColor: team.color,
    teamName: team.name,
    xp: rewards.filter((reward) => reward.kind === "xp").reduce((sum, reward) => sum + reward.amount, 0)
  };
}
