import type { GradeResult, Question, RewardTransaction, Team } from "./types";

const levelXp = 120;

export function getCurrentLevelProgress(team: Team) {
  return Math.min(100, Math.round((team.xp / levelXp) * 100));
}

export function buildReward(
  params: {
    sessionId: string;
    question: Question;
    team: Team;
    result: GradeResult;
    secondsUsed: number;
  }
): RewardTransaction[] {
  if (params.result === "wrong" || params.result === "timeout") {
    return [];
  }

  const difficultyBonus = params.question.difficulty * 2;
  const speedBonus = params.secondsUsed <= params.question.estimatedSeconds * 0.65 ? 4 : 0;
  const partialRatio = params.result === "partial" ? 0.5 : 1;
  const xp = Math.round((10 + difficultyBonus + speedBonus) * partialRatio);
  const coins = Math.round((5 + params.question.difficulty) * partialRatio);
  const now = new Date().toISOString();

  const rewards: RewardTransaction[] = [
    {
      id: `rew-${Date.now()}-${params.team.id}-xp`,
      sessionId: params.sessionId,
      questionId: params.question.id,
      teamId: params.team.id,
      kind: "xp",
      amount: xp,
      label: params.result === "partial" ? "部分正确" : speedBonus > 0 ? "快速答对" : "答题奖励",
      reason: `${params.team.name} 完成 ${params.question.title}`,
      createdAt: now
    },
    {
      id: `rew-${Date.now()}-${params.team.id}-coins`,
      sessionId: params.sessionId,
      questionId: params.question.id,
      teamId: params.team.id,
      kind: "coins",
      amount: coins,
      label: "金币",
      reason: "可用于课堂商店兑换",
      createdAt: now
    }
  ];

  if (params.team.streak >= 2 && params.result === "correct") {
    rewards.push({
      id: `rew-${Date.now()}-${params.team.id}-badge`,
      sessionId: params.sessionId,
      questionId: params.question.id,
      teamId: params.team.id,
      kind: "badge",
      amount: 1,
      label: "三连专注",
      reason: "连续三次答对",
      createdAt: now
    });
  }

  return rewards;
}

export function applyRewards(team: Team, rewards: RewardTransaction[], result: GradeResult): Team {
  const xp = rewards.filter((reward) => reward.kind === "xp").reduce((sum, reward) => sum + reward.amount, 0);
  const coins = rewards.filter((reward) => reward.kind === "coins").reduce((sum, reward) => sum + reward.amount, 0);
  const badges = rewards.filter((reward) => reward.kind === "badge").map((reward) => reward.label);
  const nextXp = team.xp + xp;
  const levelGain = Math.floor(nextXp / levelXp);

  return {
    ...team,
    level: team.level + levelGain,
    xp: nextXp % levelXp,
    coins: team.coins + coins,
    energy: Math.min(100, team.energy + (result === "correct" ? 8 : 3)),
    streak: result === "correct" ? team.streak + 1 : 0,
    badges: Array.from(new Set([...team.badges, ...badges]))
  };
}
