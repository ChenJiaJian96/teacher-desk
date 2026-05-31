import { getCurrentLevelProgress } from "@/lib/reward-engine";
import { getCharacterImageSrc, getCharacterLevel, getCharacterXpRange } from "@/lib/character-levels";
import type { ClassroomState, Team } from "@/lib/types";
import type { CSSProperties } from "react";

function getTeamMembers(state: ClassroomState, teamId: string) {
  return state.students.filter((student) => student.teamId === teamId);
}

export function ScreenTeamBoard({ state }: { state: ClassroomState }) {
  return (
    <section className="screen-team-board" aria-label="小组状态">
      {state.teams.map((team) => (
        <ScreenTeamTile key={team.id} state={state} team={team} />
      ))}
    </section>
  );
}

function ScreenTeamTile({ state, team }: { state: ClassroomState; team: Team }) {
  const members = getTeamMembers(state, team.id);
  const progress = getCurrentLevelProgress(team);
  const characterLevel = getCharacterLevel(team);

  return (
    <article className="screen-team-tile" style={{ "--team-color": team.color } as CSSProperties}>
      <div className="screen-team-top">
        <div className="screen-team-avatar">
          <img alt={`${team.name} Lv.${characterLevel} 角色形象`} src={getCharacterImageSrc(team)} />
        </div>
        <div>
          <h2>{team.name}</h2>
          <p>
            {team.mascot} · 形象 Lv.{characterLevel} · {getCharacterXpRange(characterLevel)}
          </p>
          <p>{members.map((student) => student.name).join("、")}</p>
        </div>
      </div>

      <div className="screen-team-progress" aria-label={`${team.name} 经验进度 ${progress}%`}>
        <span style={{ width: `${progress}%` }} />
      </div>

      <dl className="screen-team-stats">
        <div>
          <dt>XP</dt>
          <dd>{team.xp}/120</dd>
        </div>
        <div>
          <dt>金币</dt>
          <dd>{team.coins}</dd>
        </div>
        <div>
          <dt>能量</dt>
          <dd>{team.energy}</dd>
        </div>
        <div>
          <dt>连击</dt>
          <dd>{team.streak}</dd>
        </div>
      </dl>

      <div className="screen-badges">
        {team.badges.length > 0 ? team.badges.map((badge) => <span key={badge}>{badge}</span>) : <span>等待首枚徽章</span>}
      </div>
    </article>
  );
}
