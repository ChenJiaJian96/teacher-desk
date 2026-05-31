"use client";

import { ScreenCorrectAnswerBurst } from "@/components/screen/screen-correct-answer-burst";
import { ScreenCountdown } from "@/components/screen/screen-countdown";
import { ScreenQuestionStage } from "@/components/screen/screen-question-stage";
import { ScreenSidePanel } from "@/components/screen/screen-side-panel";
import { ScreenTeamBoard } from "@/components/screen/screen-team-board";
import { useClassroom } from "@/lib/classroom-store";
import { getCurrentQuestion } from "@/lib/reporting";
import { createScreenCorrectCelebration, type ScreenCorrectCelebration } from "@/lib/screen-celebration";
import { useEffect, useRef, useState } from "react";

const phaseLabels: Record<string, string> = {
  draft: "备课中",
  ready: "准备开始",
  question: "读题",
  answering: "抢答中",
  grading: "讲评中",
  reward: "发奖中",
  paused: "暂停",
  finished: "已结束"
};

export default function ScreenPage() {
  const { state } = useClassroom();
  const [celebration, setCelebration] = useState<ScreenCorrectCelebration | null>(null);
  const hasSyncedLatestSubmission = useRef(false);
  const latestSubmissionId = useRef("");
  const question = getCurrentQuestion(state);
  const latestSubmission = state.submissions[0];
  const knowledgeNames = state.knowledgePoints
    .filter((point) => question.knowledgePointIds.includes(point.id))
    .map((point) => point.name);
  const currentLevel = `${state.session.currentQuestionIndex + 1}/${state.lesson.questionIds.length}`;

  useEffect(() => {
    if (!hasSyncedLatestSubmission.current) {
      latestSubmissionId.current = latestSubmission?.id ?? "";
      hasSyncedLatestSubmission.current = true;
      return;
    }

    if (!latestSubmission || latestSubmission.id === latestSubmissionId.current) {
      return;
    }

    latestSubmissionId.current = latestSubmission.id;
    const nextCelebration = createScreenCorrectCelebration(state, latestSubmission);
    if (nextCelebration) {
      setCelebration(nextCelebration);
    }
  }, [latestSubmission, state]);

  return (
    <main className="battle-screen">
      {celebration ? <ScreenCorrectAnswerBurst celebration={celebration} onDone={() => setCelebration(null)} /> : null}

      <div className="battle-screen-frame">
        <header className="battle-screen-header">
          <div>
            <p>{state.className}</p>
            <h1>{state.lesson.title}</h1>
          </div>
          <div className="battle-screen-status">
            <div>
              <span>课堂码</span>
              <strong>{state.session.code}</strong>
            </div>
            <div>
              <span>阶段</span>
              <strong>{phaseLabels[state.session.phase] ?? state.session.phase}</strong>
            </div>
            <div>
              <span>当前关卡</span>
              <strong>{currentLevel}</strong>
            </div>
            <ScreenCountdown endsAt={state.session.countdownEndsAt} fallbackSeconds={question.estimatedSeconds} />
          </div>
        </header>

        <div className="battle-screen-grid">
          <div className="battle-screen-main">
            <ScreenQuestionStage question={question} showExplanation={state.session.showExplanation} knowledgeNames={knowledgeNames} />
            <ScreenTeamBoard state={state} />
          </div>
          <ScreenSidePanel state={state} />
        </div>
      </div>

      <style jsx global>{`
        body {
          background: #09111f;
        }

        .battle-screen {
          min-height: 100vh;
          padding: clamp(14px, 1.7vw, 28px);
          background:
            linear-gradient(135deg, rgba(246, 179, 51, 0.2), transparent 34%),
            linear-gradient(225deg, rgba(35, 100, 210, 0.28), transparent 35%),
            radial-gradient(circle at 50% 105%, rgba(31, 157, 143, 0.26), transparent 34%),
            #09111f;
          color: #f8fbff;
        }

        .battle-screen-frame {
          display: grid;
          width: min(100%, 1780px);
          min-height: calc(100vh - clamp(28px, 3.4vw, 56px));
          margin: 0 auto;
          grid-template-rows: auto 1fr;
          gap: clamp(14px, 1.3vw, 22px);
        }

        .screen-celebration {
          position: fixed;
          inset: 0;
          z-index: 1200;
          display: grid;
          overflow: hidden;
          place-items: center;
          pointer-events: none;
          background:
            radial-gradient(circle at 50% 48%, rgba(255, 255, 255, 0.96) 0 8%, rgba(255, 255, 255, 0.34) 18%, transparent 36%),
            radial-gradient(circle at 18% 24%, rgba(246, 179, 51, 0.34), transparent 28%),
            radial-gradient(circle at 82% 14%, rgba(35, 100, 210, 0.38), transparent 26%),
            radial-gradient(circle at 50% 108%, rgba(31, 157, 143, 0.34), transparent 32%),
            rgba(6, 12, 24, 0.82);
          animation: screenCelebrationFade 3.2s ease both;
          backdrop-filter: blur(8px);
        }

        .screen-celebration::before {
          position: absolute;
          inset: -24vmax;
          background: conic-gradient(
            from 0deg,
            rgba(246, 179, 51, 0),
            rgba(246, 179, 51, 0.6),
            rgba(255, 255, 255, 0.82),
            rgba(35, 100, 210, 0.6),
            rgba(31, 157, 143, 0.52),
            rgba(246, 179, 51, 0)
          );
          content: "";
          opacity: 0.7;
          filter: blur(14px);
          animation: screenCelebrationSpin 3s cubic-bezier(0.18, 0.82, 0.28, 1) both;
        }

        .screen-celebration::after {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
          background-size: 72px 72px;
          content: "";
          opacity: 0.32;
          transform: perspective(1100px) rotateX(68deg) translateY(20vh);
          mask-image: radial-gradient(circle at center, #000 0 48%, transparent 72%);
          animation: screenCelebrationGrid 3.2s ease both;
        }

        .screen-celebration-pulse,
        .screen-celebration-aura {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
        }

        .screen-celebration-pulse {
          width: min(86vmin, 980px);
          height: min(86vmin, 980px);
          border: 3px solid rgba(255, 255, 255, 0.54);
          box-shadow:
            0 0 0 18px rgba(255, 255, 255, 0.08),
            0 0 0 42px rgba(246, 179, 51, 0.12),
            0 0 90px rgba(255, 255, 255, 0.4);
          animation: screenCelebrationPulse 1.2s cubic-bezier(0.16, 0.82, 0.18, 1) both;
        }

        .screen-celebration-aura {
          width: min(44vmin, 540px);
          height: min(44vmin, 540px);
          border: 2px solid rgba(246, 179, 51, 0.72);
          box-shadow: inset 0 0 62px rgba(246, 179, 51, 0.2);
          animation: screenCelebrationAura 1.1s ease-out both;
        }

        .screen-celebration-ray {
          position: absolute;
          left: 50%;
          top: 50%;
          width: min(6vw, 56px);
          height: min(56vh, 520px);
          border-radius: 999px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.8), transparent 80%);
          opacity: 0;
          transform-origin: center top;
          transform: translate(-50%, -100%) rotate(var(--angle)) scaleY(0.15);
          mix-blend-mode: screen;
          animation: screenCelebrationRay 1.35s var(--delay) ease-out both;
        }

        .screen-celebration-spark {
          position: absolute;
          left: 50%;
          top: 50%;
          width: var(--size);
          height: var(--size);
          border: 2px solid #172033;
          border-radius: 3px;
          background: #fff;
          box-shadow:
            0 0 0 5px rgba(255, 255, 255, 0.14),
            0 0 30px rgba(255, 255, 255, 0.72);
          opacity: 0;
          transform: translate(-50%, -50%) rotate(var(--angle)) translateY(0) scale(0.2);
          animation: screenCelebrationSpark 1.1s var(--delay) cubic-bezier(0.12, 0.78, 0.18, 1) both;
        }

        .screen-celebration-spark:nth-child(3n) {
          background: #f6b333;
        }

        .screen-celebration-spark:nth-child(3n + 1) {
          background: #3de2d1;
        }

        .screen-celebration-spark:nth-child(3n + 2) {
          background: var(--team-color);
        }

        .screen-celebration-core {
          position: relative;
          display: grid;
          width: min(88vw, 980px);
          min-height: min(72vh, 760px);
          justify-items: center;
          align-content: center;
          text-align: center;
          padding: 42px 32px;
        }

        .screen-celebration-badge {
          border: 1px solid rgba(255, 255, 255, 0.46);
          border-radius: 999px;
          padding: 10px 18px;
          background: rgba(7, 14, 28, 0.5);
          color: #ffe8ae;
          font-size: clamp(18px, 1.6vw, 26px);
          font-weight: 1000;
          letter-spacing: 0;
          animation: screenCelebrationPop 0.5s 0.1s cubic-bezier(0.18, 1.3, 0.32, 1) both;
        }

        .screen-celebration-student {
          margin-top: 20px;
          color: #fff;
          font-size: clamp(34px, 3.4vw, 62px);
          font-weight: 1000;
          line-height: 1;
          text-shadow: 0 8px 30px rgba(0, 0, 0, 0.34);
          animation: screenCelebrationPop 0.56s 0.18s cubic-bezier(0.18, 1.3, 0.32, 1) both;
        }

        .screen-celebration-title {
          margin-top: 12px;
          color: #fff;
          font-size: clamp(86px, 12vw, 196px);
          font-weight: 1000;
          line-height: 0.88;
          text-shadow:
            0 6px 0 #172033,
            0 14px 0 var(--team-color),
            0 36px 90px rgba(255, 255, 255, 0.45);
          transform: skew(-6deg) rotate(-2deg);
          animation: screenCelebrationTitle 0.8s cubic-bezier(0.08, 1.16, 0.22, 1) both;
        }

        .screen-celebration-subtitle {
          margin-top: 12px;
          color: #dbe6ff;
          font-size: clamp(20px, 1.8vw, 30px);
          font-weight: 900;
          animation: screenCelebrationPop 0.54s 0.3s cubic-bezier(0.18, 1.3, 0.32, 1) both;
        }

        .screen-celebration-score {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 16px;
          margin-top: 28px;
        }

        .screen-celebration-pop {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: clamp(170px, 16vw, 240px);
          border: 3px solid #172033;
          border-radius: 10px;
          padding: 14px 20px;
          color: #172033;
          font-size: clamp(30px, 3vw, 48px);
          font-weight: 1000;
          box-shadow:
            8px 8px 0 #172033,
            0 24px 70px rgba(0, 0, 0, 0.24);
          animation: screenCelebrationScore 0.66s 0.32s cubic-bezier(0.08, 1.36, 0.22, 1) both;
        }

        .screen-celebration-pop.xp {
          background: #f6b333;
        }

        .screen-celebration-pop.coin {
          background: #8ae45c;
          animation-delay: 0.42s;
        }

        .screen-celebration-pop.streak {
          background: #fff;
          animation-delay: 0.52s;
        }

        .screen-celebration-rewards {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
          margin-top: 18px;
        }

        .screen-celebration-chip {
          border: 1px solid rgba(255, 255, 255, 0.56);
          border-radius: 999px;
          padding: 10px 14px;
          background: rgba(7, 14, 28, 0.54);
          color: #fff;
          font-size: clamp(15px, 1.2vw, 20px);
          font-weight: 1000;
          animation: screenCelebrationChip 0.56s 0.7s ease both;
        }

        .battle-screen-header {
          display: grid;
          grid-template-columns: minmax(360px, 1fr) auto;
          gap: 18px;
          align-items: center;
          min-height: 112px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 10px;
          padding: 18px 22px;
          background: rgba(255, 255, 255, 0.08);
          box-shadow: 0 24px 80px rgba(0, 0, 0, 0.28);
          backdrop-filter: blur(16px);
        }

        .battle-screen-header p,
        .battle-screen-header h1 {
          margin: 0;
        }

        .battle-screen-header p {
          color: #a9bee8;
          font-size: clamp(15px, 1.2vw, 20px);
          font-weight: 900;
        }

        .battle-screen-header h1 {
          margin-top: 6px;
          font-size: clamp(28px, 3vw, 52px);
          line-height: 1.04;
        }

        .battle-screen-status {
          display: grid;
          grid-template-columns: repeat(3, minmax(104px, 1fr)) 118px;
          gap: 12px;
          align-items: center;
        }

        .battle-screen-status > div:not(.screen-countdown) {
          min-height: 76px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 8px;
          padding: 12px;
          background: rgba(5, 11, 23, 0.48);
        }

        .battle-screen-status span {
          display: block;
          color: #9fb2d7;
          font-size: 13px;
          font-weight: 900;
        }

        .battle-screen-status strong {
          display: block;
          margin-top: 5px;
          color: #fff;
          font-size: clamp(20px, 1.8vw, 31px);
          line-height: 1;
        }

        .battle-screen-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(340px, 420px);
          gap: clamp(14px, 1.3vw, 22px);
          min-height: 0;
        }

        .battle-screen-main {
          display: grid;
          grid-template-rows: minmax(440px, 1fr) auto;
          gap: clamp(14px, 1.3vw, 22px);
          min-width: 0;
        }

        .screen-stage,
        .screen-team-tile,
        .screen-side-card {
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.1);
          box-shadow: 0 24px 70px rgba(0, 0, 0, 0.24);
          backdrop-filter: blur(16px);
        }

        .screen-stage {
          display: grid;
          align-content: center;
          gap: clamp(18px, 2vw, 28px);
          min-height: 0;
          padding: clamp(24px, 3.2vw, 56px);
        }

        .screen-stage-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .screen-stage-meta span,
        .screen-badges span {
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 999px;
          padding: 7px 12px;
          background: rgba(255, 255, 255, 0.1);
          color: #c9d8f6;
          font-size: clamp(13px, 1vw, 16px);
          font-weight: 900;
        }

        .screen-question-body {
          margin: 0;
          color: #fff;
          font-size: clamp(58px, 6.2vw, 112px);
          line-height: 1.02;
          letter-spacing: 0;
          text-shadow: 0 6px 26px rgba(0, 0, 0, 0.32);
        }

        .screen-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: clamp(12px, 1.4vw, 20px);
        }

        .screen-option {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr);
          gap: 14px;
          align-items: center;
          min-height: 96px;
          border: 2px solid rgba(255, 255, 255, 0.24);
          border-radius: 10px;
          padding: 18px;
          background: rgba(248, 251, 255, 0.94);
          color: #172033;
          box-shadow: 6px 8px 0 rgba(246, 179, 51, 0.85);
        }

        .screen-option-label {
          display: grid;
          width: clamp(46px, 4vw, 66px);
          aspect-ratio: 1;
          place-items: center;
          border: 2px solid #172033;
          border-radius: 8px;
          background: #2364d2;
          color: #fff;
          font-size: clamp(24px, 2.6vw, 42px);
          font-weight: 1000;
        }

        .screen-option-text {
          min-width: 0;
          font-size: clamp(28px, 3.2vw, 54px);
          font-weight: 1000;
          line-height: 1.08;
          overflow-wrap: anywhere;
        }

        .screen-explanation {
          border-left: 6px solid #f6b333;
          border-radius: 8px;
          padding: 18px 22px;
          background: rgba(255, 250, 241, 0.96);
          color: #172033;
        }

        .screen-explanation strong {
          font-size: clamp(22px, 1.8vw, 32px);
        }

        .screen-explanation p {
          margin: 8px 0 0;
          font-size: clamp(20px, 1.5vw, 28px);
          line-height: 1.5;
          font-weight: 800;
        }

        .screen-team-board {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .screen-team-tile {
          position: relative;
          overflow: hidden;
          padding: 16px;
          color: #fff;
        }

        .screen-team-tile::after {
          position: absolute;
          right: -34px;
          bottom: -46px;
          width: 150px;
          height: 150px;
          border: 20px solid var(--team-color);
          border-radius: 50%;
          opacity: 0.18;
          content: "";
        }

        .screen-team-top {
          position: relative;
          z-index: 1;
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .screen-team-avatar {
          display: grid;
          width: clamp(76px, 7vw, 112px);
          height: clamp(76px, 7vw, 112px);
          place-items: center;
          border: 2px solid rgba(255, 255, 255, 0.82);
          border-radius: 8px;
          background: #3f4650;
          box-shadow: 0 14px 26px rgba(0, 0, 0, 0.26);
          overflow: hidden;
          padding: 3px;
        }

        .screen-team-avatar img {
          display: block;
          width: 100%;
          height: 100%;
          border-radius: 6px;
          object-fit: cover;
        }

        .screen-team-top h2,
        .screen-team-top p {
          margin: 0;
        }

        .screen-team-top h2 {
          font-size: clamp(22px, 1.7vw, 30px);
        }

        .screen-team-top p {
          margin-top: 4px;
          color: #c9d8f6;
          font-size: 13px;
          font-weight: 800;
          line-height: 1.35;
        }

        .screen-team-progress {
          position: relative;
          z-index: 1;
          height: 14px;
          overflow: hidden;
          border-radius: 999px;
          margin-top: 16px;
          background: rgba(255, 255, 255, 0.16);
        }

        .screen-team-progress span {
          display: block;
          height: 100%;
          border-radius: inherit;
          background: var(--team-color);
        }

        .screen-team-stats {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 8px;
          margin: 14px 0 0;
        }

        .screen-team-stats div {
          min-width: 0;
          border-radius: 8px;
          padding: 8px;
          background: rgba(5, 11, 23, 0.42);
        }

        .screen-team-stats dt,
        .screen-team-stats dd {
          margin: 0;
        }

        .screen-team-stats dt {
          color: #9fb2d7;
          font-size: 12px;
          font-weight: 900;
        }

        .screen-team-stats dd {
          margin-top: 3px;
          font-size: clamp(16px, 1.25vw, 22px);
          font-weight: 1000;
        }

        .screen-badges {
          position: relative;
          z-index: 1;
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 12px;
        }

        .screen-side {
          display: grid;
          grid-template-rows: auto auto 1fr auto;
          gap: 14px;
          min-height: 0;
        }

        .screen-side-card {
          padding: 16px;
        }

        .screen-reward-banner {
          border-color: rgba(246, 179, 51, 0.5);
          background:
            linear-gradient(135deg, rgba(246, 179, 51, 0.32), rgba(255, 255, 255, 0.08)),
            rgba(255, 255, 255, 0.1);
          animation: screenRewardPulse 1.8s ease-in-out infinite;
        }

        .screen-reward-banner p,
        .screen-reward-banner strong {
          margin: 0;
        }

        .screen-reward-banner p {
          color: #ffe4a8;
          font-size: 14px;
          font-weight: 1000;
        }

        .screen-reward-banner strong {
          display: block;
          margin-top: 8px;
          font-size: clamp(22px, 2vw, 34px);
          line-height: 1.12;
        }

        .screen-side-title {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          align-items: baseline;
          margin-bottom: 12px;
        }

        .screen-side-title h2,
        .screen-side-title span {
          margin: 0;
        }

        .screen-side-title h2 {
          font-size: 22px;
        }

        .screen-side-title span,
        .screen-feed-item span,
        .screen-feed-empty {
          color: #9fb2d7;
          font-size: 13px;
          font-weight: 800;
        }

        .screen-rank-list {
          display: grid;
          gap: 10px;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .screen-rank-list li {
          display: grid;
          grid-template-columns: 38px minmax(0, 1fr) auto;
          gap: 10px;
          align-items: center;
          border-radius: 8px;
          padding: 10px;
          background: rgba(5, 11, 23, 0.46);
          border-left: 5px solid var(--team-color);
        }

        .screen-rank-no {
          display: grid;
          width: 34px;
          height: 34px;
          place-items: center;
          border-radius: 8px;
          background: var(--team-color);
          color: #fff;
          font-weight: 1000;
        }

        .screen-rank-name {
          min-width: 0;
          font-size: 18px;
          font-weight: 1000;
        }

        .screen-rank-list strong {
          font-size: 22px;
        }

        .screen-feed {
          display: grid;
          gap: 10px;
        }

        .screen-feed-item {
          border-radius: 8px;
          padding: 11px 12px;
          background: rgba(5, 11, 23, 0.46);
        }

        .screen-feed-item strong,
        .screen-feed-item span {
          display: block;
        }

        .screen-feed-item strong {
          color: #fff;
          font-size: 15px;
        }

        .screen-feed-item span {
          margin-top: 4px;
        }

        .screen-countdown {
          position: relative;
          display: grid;
          width: 112px;
          height: 112px;
          place-items: center;
        }

        .screen-countdown-ring {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }

        .screen-countdown-track,
        .screen-countdown-progress {
          fill: none;
          stroke-width: 10;
        }

        .screen-countdown-track {
          stroke: rgba(255, 255, 255, 0.18);
        }

        .screen-countdown-progress {
          stroke: #f6b333;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.4s ease;
        }

        .screen-countdown-value {
          position: relative;
          display: grid;
          place-items: center;
          width: 82px;
          height: 82px;
          border-radius: 50%;
          background: #fffaf1;
          color: #172033;
        }

        .screen-countdown-value strong,
        .screen-countdown-value span {
          line-height: 1;
        }

        .screen-countdown-value strong {
          font-size: 34px;
          font-weight: 1000;
        }

        .screen-countdown-value span {
          margin-top: -12px;
          font-size: 12px;
          font-weight: 900;
        }

        @keyframes screenRewardPulse {
          0%,
          100% {
            transform: translateY(0);
            box-shadow: 0 24px 70px rgba(0, 0, 0, 0.24);
          }
          50% {
            transform: translateY(-2px);
            box-shadow: 0 28px 82px rgba(246, 179, 51, 0.16);
          }
        }

        @keyframes screenCelebrationFade {
          0% {
            opacity: 0;
          }
          8%,
          84% {
            opacity: 1;
          }
          100% {
            opacity: 0;
          }
        }

        @keyframes screenCelebrationSpin {
          0% {
            transform: rotate(0deg) scale(0.72);
          }
          100% {
            transform: rotate(240deg) scale(1.12);
          }
        }

        @keyframes screenCelebrationGrid {
          0% {
            opacity: 0;
            transform: perspective(1100px) rotateX(72deg) translateY(28vh) scale(0.74);
          }
          28%,
          76% {
            opacity: 0.32;
          }
          100% {
            opacity: 0;
            transform: perspective(1100px) rotateX(62deg) translateY(12vh) scale(1.08);
          }
        }

        @keyframes screenCelebrationPulse {
          0% {
            opacity: 0;
            transform: scale(0.16);
          }
          44% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: scale(1.24);
          }
        }

        @keyframes screenCelebrationAura {
          0% {
            opacity: 0;
            transform: scale(0.2);
          }
          48% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: scale(1.28);
          }
        }

        @keyframes screenCelebrationRay {
          0% {
            opacity: 0;
            transform: translate(-50%, -100%) rotate(var(--angle)) scaleY(0.15);
          }
          18% {
            opacity: 0.95;
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -100%) rotate(var(--angle)) scaleY(1.06);
          }
        }

        @keyframes screenCelebrationSpark {
          0% {
            opacity: 0;
            transform: translate(-50%, -50%) rotate(var(--angle)) translateY(0) scale(0.2);
          }
          20% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) rotate(var(--angle)) translateY(calc(var(--distance) * -1)) scale(1);
          }
        }

        @keyframes screenCelebrationPop {
          0% {
            opacity: 0;
            transform: translateY(24px) scale(0.82);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes screenCelebrationTitle {
          0% {
            opacity: 0;
            transform: translateY(46px) skew(-8deg) rotate(-4deg) scale(0.28);
          }
          60% {
            transform: translateY(-8px) skew(-6deg) rotate(-2deg) scale(1.06);
          }
          100% {
            opacity: 1;
            transform: translateY(0) skew(-6deg) rotate(-2deg) scale(1);
          }
        }

        @keyframes screenCelebrationScore {
          0% {
            opacity: 0;
            transform: translateY(38px) scale(0.42);
          }
          72% {
            transform: translateY(-8px) scale(1.06);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes screenCelebrationChip {
          0% {
            opacity: 0;
            transform: translateY(18px) scale(0.84);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (max-width: 1180px) {
          .battle-screen-header,
          .battle-screen-grid,
          .screen-team-board {
            grid-template-columns: 1fr;
          }

          .battle-screen-status {
            grid-template-columns: repeat(3, minmax(0, 1fr)) 112px;
          }
        }

        @media (max-width: 760px) {
          .battle-screen-status,
          .screen-options,
          .screen-team-stats {
            grid-template-columns: 1fr;
          }

          .screen-question-body {
            font-size: clamp(44px, 13vw, 72px);
          }

          .screen-celebration-score {
            display: grid;
            width: min(92vw, 420px);
          }
        }
      `}</style>
    </main>
  );
}
