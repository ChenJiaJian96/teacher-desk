"use client";

import { useEffect } from "react";
import type { CSSProperties } from "react";
import type { ScreenCorrectCelebration } from "@/lib/screen-celebration";

const rays = Array.from({ length: 16 }, (_, index) => index);
const sparks = Array.from({ length: 30 }, (_, index) => index);

export function ScreenCorrectAnswerBurst({
  celebration,
  onDone
}: {
  celebration: ScreenCorrectCelebration;
  onDone: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 3200);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      aria-live="polite"
      className="screen-celebration"
      style={{ "--team-color": celebration.teamColor } as CSSProperties}
    >
      <div className="screen-celebration-pulse" />
      <div className="screen-celebration-aura" />

      {rays.map((item) => (
        <span
          className="screen-celebration-ray"
          key={`ray-${item}`}
          style={
            {
              "--angle": `${item * 22.5}deg`,
              "--delay": `${item * 0.03}s`
            } as CSSProperties
          }
        />
      ))}

      {sparks.map((item) => (
        <span
          className="screen-celebration-spark"
          key={`spark-${item}`}
          style={
            {
              "--angle": `${item * 12}deg`,
              "--delay": `${(item % 10) * 0.04}s`,
              "--distance": `${220 + (item % 6) * 48}px`,
              "--size": `${10 + (item % 4) * 6}px`
            } as CSSProperties
          }
        />
      ))}

      <div className="screen-celebration-core">
        <div className="screen-celebration-badge">
          {celebration.teamName} · {celebration.mascot}
        </div>
        <div className="screen-celebration-student">{celebration.studentName}</div>
        <div className="screen-celebration-title">完美命中</div>
        <div className="screen-celebration-subtitle">{celebration.questionTitle}</div>
        <div className="screen-celebration-score">
          <span className="screen-celebration-pop xp">+{celebration.xp} XP</span>
          <span className="screen-celebration-pop coin">+{celebration.coins} 金币</span>
          <span className="screen-celebration-pop streak">连击 x{celebration.streak}</span>
        </div>
        <div className="screen-celebration-rewards">
          {celebration.rewards.map((reward) => (
            <span className="screen-celebration-chip" key={`${reward.kind}-${reward.label}`}>
              +{reward.amount} {reward.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
