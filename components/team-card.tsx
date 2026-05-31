import { getCurrentLevelProgress } from "@/lib/reward-engine";
import { getCharacterImageSrc, getCharacterLevel, getCharacterXpRange } from "@/lib/character-levels";
import type { Team } from "@/lib/types";

export function TeamCard({
  team,
  dense = false,
  actions
}: {
  team: Team;
  dense?: boolean;
  actions?: React.ReactNode;
}) {
  const characterLevel = getCharacterLevel(team);

  return (
    <article className={`team-card${dense ? " team-card-dense" : ""}`} style={{ color: team.color }}>
      <div className="team-card-content">
        <div className="team-top">
          <div>
            <h3 className="team-name">{team.name}</h3>
            <div className="team-meta">
              {team.mascot} · 形象 Lv.{characterLevel} · {getCharacterXpRange(characterLevel)}
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
          <div className="progress" title="经验进度">
            <span style={{ width: `${getCurrentLevelProgress(team)}%` }} />
          </div>
          <div className="team-meta">
            XP {team.xp}/120 · 金币 {team.coins} · 能量 {team.energy}
          </div>
          {!dense ? <div className="team-meta">徽章：{team.badges.join("、") || "暂无"}</div> : null}
        </div>
        {actions ? <div style={{ marginTop: 14 }}>{actions}</div> : null}
      </div>
      <div className="team-avatar character-avatar team-character-corner">
        <img alt={`${team.name} Lv.${characterLevel} 角色形象`} src={getCharacterImageSrc(team)} />
      </div>
    </article>
  );
}
