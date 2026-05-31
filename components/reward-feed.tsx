import type { RewardTransaction } from "@/lib/types";

export function RewardFeed({ rewards }: { rewards: RewardTransaction[] }) {
  return (
    <div className="list">
      {rewards.slice(0, 6).map((reward) => (
        <div className="list-item" key={reward.id}>
          <strong>{reward.label}</strong>
          <div className="panel-subtitle">
            {reward.reason} · {reward.amount} {reward.kind}
          </div>
        </div>
      ))}
    </div>
  );
}
