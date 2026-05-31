import type { RedemptionOrder, ShopItem, Student, Team } from "@/lib/types";

export function ShopPanel({
  items,
  orders,
  selectedStudent,
  team,
  onRedeem
}: {
  items: ShopItem[];
  orders: RedemptionOrder[];
  selectedStudent: Student;
  team: Team;
  onRedeem: (itemId: string) => void;
}) {
  const myOrders = orders.filter((order) => order.studentId === selectedStudent.id || (!order.studentId && order.teamId === team.id));

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">小组商城</h2>
          <p className="panel-subtitle">使用小组金币兑换，实物奖励由老师确认。</p>
        </div>
      </div>
      <div className="panel-body stack">
        {items.map((item) => {
          const disabled = item.stock <= 0 || team.coins < item.cost;
          return (
            <article className="list-item" key={item.id}>
              <div style={{ alignItems: "flex-start", display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <strong>{item.name}</strong>
                  <p className="panel-subtitle" style={{ fontSize: 14 }}>
                    {item.description}
                  </p>
                  <div className="button-row" style={{ marginTop: 8 }}>
                    <span className="status-pill">{item.cost} 金币</span>
                    <span className="status-pill">库存 {item.stock}</span>
                    <span className="status-pill">{item.type === "virtual" ? "虚拟道具" : "线下奖励"}</span>
                  </div>
                </div>
                <button className="btn warning" disabled={disabled} onClick={() => onRedeem(item.id)} type="button">
                  兑换
                </button>
              </div>
            </article>
          );
        })}

        <div className="list-item">
          <strong>我的兑换</strong>
          {myOrders.length === 0 ? (
            <p className="panel-subtitle" style={{ fontSize: 14 }}>
              还没有兑换记录。
            </p>
          ) : (
            <div className="list" style={{ marginTop: 10 }}>
              {myOrders.slice(0, 3).map((order) => {
                const item = items.find((candidate) => candidate.id === order.itemId);
                return (
                  <div key={order.id} style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <span>{item?.name ?? "商品"}</span>
                    <span className="status-pill">{statusText(order.status)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function statusText(status: RedemptionOrder["status"]) {
  if (status === "fulfilled") {
    return "已到账";
  }
  if (status === "cancelled") {
    return "已取消";
  }
  return "等老师确认";
}
