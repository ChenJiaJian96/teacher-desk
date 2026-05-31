import type { AnswerSubmission, Student, Team } from "@/lib/types";
import type { CorrectAnswerCelebration } from "@/lib/student-celebration";
import {
  getCharacterImageSrc,
  getCharacterLevel,
  getCharacterXpRange,
  getNextCharacterProgress
} from "@/lib/character-levels";
import { getComboStatus } from "@/lib/student-fun";
import type { CSSProperties } from "react";

const roleNames = ["队长", "计算员", "记录员", "鼓励员"];

export function GrowthPanel({
  currentStudent,
  reviewCount,
  submissions,
  team,
  teamMembers,
  celebration
}: {
  currentStudent: Student;
  reviewCount: number;
  submissions: AnswerSubmission[];
  team: Team;
  teamMembers: Student[];
  celebration: CorrectAnswerCelebration | null;
}) {
  const correctCount = submissions.filter((submission) => submission.result === "correct").length;
  const personalStars = correctCount * 10 + submissions.length * 2;
  const characterLevel = getCharacterLevel(team);
  const nextProgress = getNextCharacterProgress(team);
  const comboStatus = getComboStatus(team.streak);

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">我的成长</h2>
          <p className="panel-subtitle">个人表现和小组状态一起记录。</p>
        </div>
      </div>
      <div className="panel-body stack">
        <div
          className={`student-character-stage${celebration ? " is-charged" : ""}`}
          style={{ "--team-color": team.color, "--combo-accent": comboStatus.accent, borderColor: team.color } as CSSProperties}
        >
          <div className="student-character-reactor">
            <span aria-hidden="true" className="student-character-ring ring-a" />
            <span aria-hidden="true" className="student-character-ring ring-b" />
            <img alt={`${team.name} Lv.${characterLevel} 角色形象`} src={getCharacterImageSrc(team)} />
          </div>
          <div>
            <strong>{team.name} 当前形象 Lv.{characterLevel}</strong>
            <p className="panel-subtitle">
              经验区间：{getCharacterXpRange(characterLevel)} · 距离下一形象 {nextProgress}%
            </p>
            <div className="progress" style={{ color: team.color, marginTop: 10 }}>
              <span style={{ width: `${nextProgress}%` }} />
            </div>
            <div className="character-charge-bar">
              <span style={{ width: `${Math.max(nextProgress, comboStatus.progressPercent)}%` }} />
            </div>
            <div className="character-charge-copy">
              {celebration
                ? `本次冲刺 +${celebration.xp} XP · +${celebration.coins} 金币`
                : `${comboStatus.title} · ${comboStatus.subtitle}`}
            </div>
          </div>
        </div>

        <div className="combo-status-card list-item" style={{ "--team-color": team.color, "--combo-accent": comboStatus.accent } as CSSProperties}>
          <div className="combo-status-top">
            <strong>{comboStatus.title}</strong>
            <span className="status-pill" style={{ borderColor: comboStatus.accent, color: comboStatus.accent }}>
              {team.streak} 连击
            </span>
          </div>
          <p className="panel-subtitle" style={{ marginTop: 8, fontSize: 14 }}>
            {comboStatus.subtitle}
          </p>
          <div className="combo-meter">
            <span style={{ width: `${comboStatus.progressPercent}%` }} />
          </div>
          <div className="combo-pips" aria-hidden="true">
            {[2, 4, 6].map((target) => (
              <span className={team.streak >= target ? "is-on" : ""} key={target}>
                {target}
              </span>
            ))}
          </div>
        </div>

        <div className="metric-grid" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
          <MiniMetric label="个人成长星" value={personalStars} />
          <MiniMetric label="小组金币" value={team.coins} />
          <MiniMetric label="答对次数" value={correctCount} />
          <MiniMetric label="需复盘" value={reviewCount} />
        </div>

        <div className="list-item">
          <strong>小组角色</strong>
          <div className="list" style={{ marginTop: 10 }}>
            {teamMembers.map((member, index) => (
              <div
                key={member.id}
                style={{
                  alignItems: "center",
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  color: member.id === currentStudent.id ? team.color : undefined,
                  fontWeight: member.id === currentStudent.id ? 900 : 700
                }}
              >
                <span>{member.name}</span>
                <span className="status-pill">{roleNames[index % roleNames.length]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="list-item">
          <strong>徽章</strong>
          <div className="button-row" style={{ marginTop: 10 }}>
            {team.badges.length > 0 ? (
              team.badges.map((badge) => (
                <span className="status-pill" key={badge} style={{ background: "#fffaf1" }}>
                  {badge}
                </span>
              ))
            ) : (
              <span className="panel-subtitle">继续答题，争取第一枚徽章。</span>
            )}
          </div>
        </div>

        <div className="list-item" style={{ background: reviewCount > 0 ? "#fff3f0" : "#f1fbf3" }}>
          <strong>{reviewCount > 0 ? "复盘提醒" : "今日状态"}</strong>
          <p className="panel-subtitle" style={{ fontSize: 14 }}>
            {reviewCount > 0 ? `还有 ${reviewCount} 道题值得再想一想，讲评时跟着老师一起订正。` : "目前没有错题提示，保持认真读题。"}
          </p>
        </div>
      </div>
    </section>
  );
}

function MiniMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="metric">
      <div className="metric-label">{label}</div>
      <div className="metric-value" style={{ fontSize: 26 }}>
        {value}
      </div>
    </div>
  );
}
