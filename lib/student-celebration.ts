import { buildReward } from "./reward-engine";
import type { Question, RewardKind, Team } from "./types";

export interface CelebrationReward {
  amount: number;
  label: string;
  kind: RewardKind;
}

export interface CorrectAnswerCelebration {
  coins: number;
  isCorrect: boolean;
  rewards: CelebrationReward[];
  streak: number;
  teamColor: string;
  teamName: string;
  xp: number;
}

export function createCorrectAnswerCelebration({
  answer,
  question,
  secondsUsed,
  team
}: {
  answer: string[];
  question: Question;
  secondsUsed: number;
  team: Team;
}): CorrectAnswerCelebration {
  const isCorrect = question.answer.join(",") === answer.join(",");
  const rewards = isCorrect
    ? buildReward({
        sessionId: "celebration-preview",
        question,
        team,
        result: "correct",
        secondsUsed
      }).map((reward) => ({
        amount: reward.amount,
        label: reward.label,
        kind: reward.kind
      }))
    : [];

  return {
    coins: rewards.filter((reward) => reward.kind === "coins").reduce((sum, reward) => sum + reward.amount, 0),
    isCorrect,
    rewards,
    streak: isCorrect ? team.streak + 1 : 0,
    teamColor: team.color,
    teamName: team.name,
    xp: rewards.filter((reward) => reward.kind === "xp").reduce((sum, reward) => sum + reward.amount, 0)
  };
}
