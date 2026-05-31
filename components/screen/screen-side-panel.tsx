import type { ClassroomState, RewardTransaction, Team } from "@/lib/types";

function getTeamScore(team: Team) {
  return team.level * 120 + team.xp + team.coins + team.energy;
}

function rewardText(reward: RewardTransaction, state: ClassroomState) {
  const teamName = state.teams.find((team) => team.id === reward.teamId)?.name ?? "全班";
  return `${teamName} · ${reward.label} +${reward.amount}`;
}

export function ScreenSidePanel({ state }: { state: ClassroomState }) {
  const ranking = [...state.teams].sort((a, b) => getTeamScore(b) - getTeamScore(a));
  const recentRewards = state.rewards.slice(0, 5);
  const recentSubmissions = state.submissions.slice(0, 4);

  return (
    <aside className="screen-side" aria-label="排行榜和奖励动态">
      <section className="screen-side-card screen-reward-banner">
        <p>最近奖励</p>
        <strong>{state.session.lastRewardMessage ?? (recentRewards[0] ? rewardText(recentRewards[0], state) : "等待老师发放奖励")}</strong>
      </section>

      <section className="screen-side-card">
        <div className="screen-side-title">
          <h2>排行榜</h2>
          <span>等级 + XP + 金币 + 能量</span>
        </div>
        <ol className="screen-rank-list">
          {ranking.map((team, index) => (
            <li key={team.id} style={{ "--team-color": team.color } as React.CSSProperties}>
              <span className="screen-rank-no">{index + 1}</span>
              <span className="screen-rank-name">{team.name}</span>
              <strong>{getTeamScore(team)}</strong>
            </li>
          ))}
        </ol>
      </section>

      <section className="screen-side-card">
        <div className="screen-side-title">
          <h2>奖励动态</h2>
          <span>实时同步</span>
        </div>
        <div className="screen-feed">
          {recentRewards.length > 0 ? (
            recentRewards.map((reward) => (
              <div className="screen-feed-item" key={reward.id}>
                <strong>{rewardText(reward, state)}</strong>
                <span>{reward.reason}</span>
              </div>
            ))
          ) : (
            <div className="screen-feed-empty">暂无奖励动态</div>
          )}
        </div>
      </section>

      <section className="screen-side-card">
        <div className="screen-side-title">
          <h2>最近答题</h2>
          <span>{state.submissions.length} 次提交</span>
        </div>
        <div className="screen-feed">
          {recentSubmissions.map((submission) => {
            const team = state.teams.find((item) => item.id === submission.teamId);
            return (
              <div className="screen-feed-item" key={submission.id}>
                <strong>{team?.name ?? "未知小组"} · {submission.result ?? "待判定"}</strong>
                <span>用时 {submission.secondsUsed} 秒</span>
              </div>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
