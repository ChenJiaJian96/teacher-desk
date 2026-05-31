export interface ComboStatus {
  accent: string;
  nextTarget: number | null;
  progressPercent: number;
  stage: "warmup" | "spark" | "overdrive" | "legendary";
  subtitle: string;
  title: string;
}

const comboBands = [
  {
    accent: "#94a3b8",
    max: 2,
    min: 0,
    stage: "warmup" as const,
    subtitle: "再答对 2 题点亮连击引擎",
    title: "热身中"
  },
  {
    accent: "#3de2d1",
    max: 4,
    min: 2,
    stage: "spark" as const,
    subtitle: "节奏起来了，继续压住题感",
    title: "连击启动"
  },
  {
    accent: "#f6b333",
    max: 6,
    min: 4,
    stage: "overdrive" as const,
    subtitle: "再答对 1 题触发满功率播报",
    title: "超频连击"
  }
];

export function getComboStatus(streak: number): ComboStatus {
  if (streak >= 6) {
    return {
      accent: "#ff6b6b",
      nextTarget: null,
      progressPercent: 100,
      stage: "legendary",
      subtitle: "全队进入传奇节奏，保持手感",
      title: "传奇连胜"
    };
  }

  const band = comboBands.find((item) => streak < item.max) ?? comboBands[comboBands.length - 1];
  const span = band.max - band.min;
  const progressPercent = Math.max(0, Math.min(100, Math.round(((streak - band.min) / span) * 100)));

  return {
    accent: band.accent,
    nextTarget: band.max,
    progressPercent,
    stage: band.stage,
    subtitle: band.subtitle,
    title: band.title
  };
}
