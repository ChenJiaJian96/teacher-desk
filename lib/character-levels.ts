import type { Team } from "./types";

export const characterXpStep = 120;
export const maxCharacterLevel = 8;

export function getTeamTotalXp(team: Team) {
  return team.level * characterXpStep + team.xp;
}

export function getCharacterLevel(team: Team) {
  return Math.max(0, Math.min(maxCharacterLevel, Math.floor(getTeamTotalXp(team) / characterXpStep)));
}

export function getCharacterImageSrc(team: Team) {
  return `/character-levels/lv${getCharacterLevel(team)}.png`;
}

export function getCharacterXpRange(level: number) {
  if (level >= maxCharacterLevel) {
    return `${maxCharacterLevel * characterXpStep}+ XP`;
  }

  return `${level * characterXpStep}-${(level + 1) * characterXpStep - 1} XP`;
}

export function getNextCharacterProgress(team: Team) {
  const level = getCharacterLevel(team);
  if (level >= maxCharacterLevel) {
    return 100;
  }

  return Math.round(((getTeamTotalXp(team) - level * characterXpStep) / characterXpStep) * 100);
}
