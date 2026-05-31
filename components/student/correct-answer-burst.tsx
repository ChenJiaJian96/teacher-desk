"use client";

import { useEffect } from "react";
import type { CSSProperties } from "react";
import type { CorrectAnswerCelebration } from "@/lib/student-celebration";

const sparks = Array.from({ length: 28 }, (_, index) => index);
const ribbons = Array.from({ length: 10 }, (_, index) => index);

export function CorrectAnswerBurst({
  celebration,
  onDone
}: {
  celebration: CorrectAnswerCelebration;
  onDone: () => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 3200);
    return () => window.clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      aria-live="polite"
      className="answer-celebration"
      style={{ "--team-color": celebration.teamColor } as CSSProperties}
    >
      <div className="celebration-radar" />
      <div className="celebration-grid-flash" />

      {ribbons.map((item) => (
        <span
          className="celebration-ribbon"
          key={`ribbon-${item}`}
          style={
            {
              "--delay": `${item * 0.08}s`,
              "--left": `${8 + item * 9}%`,
              "--tilt": `${item % 2 === 0 ? -18 : 22}deg`
            } as CSSProperties
          }
        />
      ))}

      {sparks.map((item) => (
        <span
          className="celebration-spark"
          key={`spark-${item}`}
          style={
            {
              "--angle": `${item * 12.86}deg`,
              "--distance": `${180 + (item % 7) * 38}px`,
              "--delay": `${(item % 9) * 0.055}s`,
              "--size": `${8 + (item % 5) * 5}px`
            } as CSSProperties
          }
        />
      ))}

      <div className="celebration-core">
        <div className="celebration-ring outer" />
        <div className="celebration-ring inner" />
        <div className="celebration-kicker">{celebration.teamName} 连击 x{celebration.streak}</div>
        <div className="celebration-title">答对啦</div>
        <div className="celebration-score-row">
          <span className="score-pop xp">+{celebration.xp} XP</span>
          <span className="score-pop coin">+{celebration.coins} 金币</span>
        </div>
        <div className="celebration-reward-strip">
          {celebration.rewards.map((reward) => (
            <span className="reward-chip" key={`${reward.kind}-${reward.label}`}>
              +{reward.amount} {reward.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
