"use client";

import { useEffect, useMemo, useState } from "react";

function getRemainingSeconds(endsAt?: string) {
  if (!endsAt) {
    return 0;
  }

  return Math.max(0, Math.ceil((new Date(endsAt).getTime() - Date.now()) / 1000));
}

export function ScreenCountdown({ endsAt, fallbackSeconds }: { endsAt?: string; fallbackSeconds: number }) {
  const [remaining, setRemaining] = useState(() => getRemainingSeconds(endsAt));

  useEffect(() => {
    setRemaining(getRemainingSeconds(endsAt));

    const timer = window.setInterval(() => {
      setRemaining(getRemainingSeconds(endsAt));
    }, 500);

    return () => window.clearInterval(timer);
  }, [endsAt]);

  const value = endsAt ? remaining : fallbackSeconds;
  const progress = useMemo(() => {
    if (!endsAt || fallbackSeconds <= 0) {
      return 100;
    }

    return Math.max(0, Math.min(100, Math.round((remaining / fallbackSeconds) * 100)));
  }, [endsAt, fallbackSeconds, remaining]);

  return (
    <div className="screen-countdown" aria-label={`倒计时 ${value} 秒`}>
      <svg className="screen-countdown-ring" viewBox="0 0 120 120" role="presentation">
        <circle className="screen-countdown-track" cx="60" cy="60" r="52" />
        <circle
          className="screen-countdown-progress"
          cx="60"
          cy="60"
          r="52"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - progress}
        />
      </svg>
      <div className="screen-countdown-value">
        <strong>{value}</strong>
        <span>秒</span>
      </div>
    </div>
  );
}
