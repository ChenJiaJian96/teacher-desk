"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { MetricCard } from "@/components/metric-card";
import { useClassroom } from "@/lib/classroom-store";
import { calculateKnowledgeStats } from "@/lib/reporting";
import type { AuditLog, ClassroomState, Question, RedemptionOrder, RewardKind, ShopItem } from "@/lib/types";

type AdminTab = "questions" | "economy" | "orders" | "audit";

const rewardRules: Array<{
  id: string;
  name: string;
  trigger: string;
  payout: string;
  owner: string;
  status: "启用" | "观察";
}> = [
  {
    id: "rule-correct",
    name: "基础答题奖励",
    trigger: "判定 correct / partial 后触发",
    payout: "XP = 10 + 难度 x2，金币 = 5 + 难度",
    owner: "课堂奖励引擎",
    status: "启用"
  },
  {
    id: "rule-speed",
    name: "快速答对加成",
    trigger: "用时 <= 预计用时 65%",
    payout: "+4 XP，标签展示为快速答对",
    owner: "课堂奖励引擎",
    status: "启用"
  },
  {
    id: "rule-streak",
    name: "三连专注徽章",
    trigger: "小组连续 3 次 correct",
    payout: "徽章 x1，进入小组资产",
    owner: "课堂奖励引擎",
    status: "启用"
  },
  {
    id: "rule-offline",
    name: "线下兑换确认",
    trigger: "兑换真实商品后",
    payout: "生成 pending 订单，教务人工核销",
    owner: "运营后台",
    status: "观察"
  }
];

const tabs: Array<{ id: AdminTab; label: string }> = [
  { id: "questions", label: "题库与知识点" },
  { id: "economy", label: "奖励与资产" },
  { id: "orders", label: "商城与兑换" },
  { id: "audit", label: "审计日志" }
];

const questionTypeText: Record<Question["type"], string> = {
  single: "单选",
  multiple: "多选",
  judge: "判断",
  fill: "填空",
  word: "应用题"
};

const rewardKindText: Record<RewardKind, string> = {
  xp: "XP",
  coins: "金币",
  badge: "徽章",
  item: "道具"
};

function formatTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function getTeamName(state: ClassroomState, teamId?: string) {
  if (!teamId) {
    return "未绑定小组";
  }
  return state.teams.find((team) => team.id === teamId)?.name ?? teamId;
}

function getStudentName(state: ClassroomState, studentId?: string) {
  if (!studentId) {
    return "小组订单";
  }
  return state.students.find((student) => student.id === studentId)?.name ?? studentId;
}

function getItemName(items: ShopItem[], itemId: string) {
  return items.find((item) => item.id === itemId)?.name ?? itemId;
}

function StatStrip({ state }: { state: ClassroomState }) {
  const lowStock = state.shopItems.filter((item) => item.stock <= 10).length;
  const pendingOrders = state.orders.filter((order) => order.status === "pending").length;

  return (
    <section className="metric-grid">
      <MetricCard label="题目数量" value={state.questions.length} detail={`${state.knowledgePoints.length} 个知识点`} />
      <MetricCard label="奖励规则" value={rewardRules.length} detail="按当前奖励引擎配置展示" />
      <MetricCard label="商城 SKU" value={state.shopItems.length} detail={`${lowStock} 个库存需关注`} />
      <MetricCard label="待处理订单" value={pendingOrders} detail={`${state.auditLogs.length} 条审计记录`} />
    </section>
  );
}

function AdminToolbar({
  activeTab,
  onChange
}: {
  activeTab: AdminTab;
  onChange: (tab: AdminTab) => void;
}) {
  return (
    <div className="panel" style={styles.toolbar}>
      <div style={styles.tabRow}>
        {tabs.map((tab) => (
          <button
            className={`btn ${activeTab === tab.id ? "primary" : "ghost"}`}
            key={tab.id}
            onClick={() => onChange(tab.id)}
            style={styles.tabButton}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div style={styles.opsNote}>
        <span className="status-pill">原型模式</span>
        <span>本轮仅支持前端筛选和状态展示，数据来自本地课堂状态。</span>
      </div>
    </div>
  );
}

function QuestionAdmin({ state }: { state: ClassroomState }) {
  const [keyword, setKeyword] = useState("");
  const [knowledgePointId, setKnowledgePointId] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const knowledgeStats = calculateKnowledgeStats(state);

  const filteredQuestions = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();
    return state.questions.filter((question) => {
      const matchesKeyword =
        !normalizedKeyword ||
        question.title.toLowerCase().includes(normalizedKeyword) ||
        question.body.toLowerCase().includes(normalizedKeyword) ||
        question.explanation.toLowerCase().includes(normalizedKeyword);
      const matchesPoint = knowledgePointId === "all" || question.knowledgePointIds.includes(knowledgePointId);
      const matchesDifficulty = difficulty === "all" || String(question.difficulty) === difficulty;
      return matchesKeyword && matchesPoint && matchesDifficulty;
    });
  }, [difficulty, keyword, knowledgePointId, state.questions]);

  return (
    <section className="page-grid" style={styles.adminGrid}>
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">题库管理</h2>
            <p className="panel-subtitle">按知识点、难度和关键词定位课堂题目。</p>
          </div>
          <span className="status-pill">{filteredQuestions.length} / {state.questions.length} 题</span>
        </div>
        <div className="panel-body stack">
          <div style={styles.filterGrid}>
            <label className="form-field">
              <span>搜索题干 / 解析</span>
              <input className="input" onChange={(event) => setKeyword(event.target.value)} placeholder="例如：小数、面积" value={keyword} />
            </label>
            <label className="form-field">
              <span>知识点</span>
              <select className="select" onChange={(event) => setKnowledgePointId(event.target.value)} value={knowledgePointId}>
                <option value="all">全部知识点</option>
                {state.knowledgePoints.map((point) => (
                  <option key={point.id} value={point.id}>
                    {point.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>难度</span>
              <select className="select" onChange={(event) => setDifficulty(event.target.value)} value={difficulty}>
                <option value="all">全部难度</option>
                {[1, 2, 3, 4, 5].map((level) => (
                  <option key={level} value={level}>
                    L{level}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div style={styles.tableWrap}>
            <table className="table">
              <thead>
                <tr>
                  <th>题目</th>
                  <th>类型</th>
                  <th>知识点</th>
                  <th>难度</th>
                  <th>答案</th>
                  <th>预计</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuestions.map((question) => (
                  <tr key={question.id}>
                    <td>
                      <strong>{question.title}</strong>
                      <div className="panel-subtitle">{question.body}</div>
                    </td>
                    <td>{questionTypeText[question.type]}</td>
                    <td>
                      <TagList
                        values={question.knowledgePointIds.map(
                          (id) => state.knowledgePoints.find((point) => point.id === id)?.name ?? id
                        )}
                      />
                    </td>
                    <td>
                      <span className="status-pill">L{question.difficulty}</span>
                    </td>
                    <td>{question.answer.map((answer) => answer.toUpperCase()).join(", ")}</td>
                    <td>{question.estimatedSeconds}s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <aside className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">知识点运营视图</h2>
            <p className="panel-subtitle">用于教研补题、查缺补漏和复盘优先级。</p>
          </div>
        </div>
        <div className="panel-body stack">
          {state.knowledgePoints.map((point) => {
            const stat = knowledgeStats.find((item) => item.id === point.id);
            const questionCount = state.questions.filter((question) => question.knowledgePointIds.includes(point.id)).length;
            return (
              <div className="list-item" key={point.id}>
                <div style={styles.itemTop}>
                  <strong>{point.name}</strong>
                  <span className="status-pill">{stat?.accuracy ?? 0}% 正确率</span>
                </div>
                <div className="panel-subtitle">
                  {point.grade} · {point.unit} · {questionCount} 题 · {stat?.attempts ?? 0} 次作答
                </div>
              </div>
            );
          })}
        </div>
      </aside>
    </section>
  );
}

function EconomyAdmin({ state }: { state: ClassroomState }) {
  const rewardByKind = state.rewards.reduce<Record<RewardKind, number>>(
    (acc, reward) => {
      acc[reward.kind] += reward.amount;
      return acc;
    },
    { xp: 0, coins: 0, badge: 0, item: 0 }
  );

  return (
    <section className="page-grid" style={styles.adminGrid}>
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">奖励规则</h2>
            <p className="panel-subtitle">展示当前奖励引擎和人工运营规则。</p>
          </div>
        </div>
        <div className="panel-body" style={styles.ruleGrid}>
          {rewardRules.map((rule) => (
            <article className="list-item" key={rule.id}>
              <div style={styles.itemTop}>
                <strong>{rule.name}</strong>
                <span className="status-pill">{rule.status}</span>
              </div>
              <div className="panel-subtitle">{rule.trigger}</div>
              <p style={styles.compactText}>{rule.payout}</p>
              <div className="panel-subtitle">负责人：{rule.owner}</div>
            </article>
          ))}
        </div>
      </div>

      <aside className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">游戏资产</h2>
            <p className="panel-subtitle">战队等级、货币、徽章和已发放奖励。</p>
          </div>
        </div>
        <div className="panel-body stack">
          <div style={styles.assetGrid}>
            {Object.entries(rewardByKind).map(([kind, amount]) => (
              <div className="metric" key={kind}>
                <div className="metric-label">{rewardKindText[kind as RewardKind]}</div>
                <div className="metric-value">{amount}</div>
              </div>
            ))}
          </div>
          {state.teams.map((team) => (
            <div className="list-item" key={team.id}>
              <div style={styles.itemTop}>
                <strong>{team.name}</strong>
                <span className="status-pill">Lv.{team.level}</span>
              </div>
              <div style={styles.assetLine}>
                <span>XP {team.xp}</span>
                <span>金币 {team.coins}</span>
                <span>能量 {team.energy}</span>
                <span>连对 {team.streak}</span>
              </div>
              <TagList values={team.badges.length > 0 ? team.badges : ["暂无徽章"]} />
            </div>
          ))}
        </div>
      </aside>
    </section>
  );
}

function OrdersAdmin({ state }: { state: ClassroomState }) {
  const [status, setStatus] = useState<RedemptionOrder["status"] | "all">("all");
  const filteredOrders = state.orders.filter((order) => status === "all" || order.status === status);

  return (
    <section className="page-grid" style={styles.adminGrid}>
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">商城商品</h2>
            <p className="panel-subtitle">库存、类型和兑换成本一屏巡检。</p>
          </div>
        </div>
        <div className="panel-body" style={styles.shopGrid}>
          {state.shopItems.map((item) => (
            <article className="list-item" key={item.id}>
              <div style={styles.itemTop}>
                <strong>{item.name}</strong>
                <span className="status-pill">{item.type === "virtual" ? "虚拟" : "实物"}</span>
              </div>
              <p style={styles.compactText}>{item.description}</p>
              <div style={styles.assetLine}>
                <span>成本 {item.cost} 金币</span>
                <span>库存 {item.stock}</span>
                <span>{item.stock <= 10 ? "需补货" : "库存正常"}</span>
              </div>
            </article>
          ))}
        </div>
      </div>

      <aside className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">兑换订单</h2>
            <p className="panel-subtitle">真实发放类订单优先处理 pending。</p>
          </div>
          <select className="select" onChange={(event) => setStatus(event.target.value as RedemptionOrder["status"] | "all")} style={styles.smallSelect} value={status}>
            <option value="all">全部</option>
            <option value="pending">待处理</option>
            <option value="fulfilled">已完成</option>
            <option value="cancelled">已取消</option>
          </select>
        </div>
        <div className="panel-body stack">
          {filteredOrders.length === 0 ? (
            <div className="list-item">当前筛选下暂无订单。</div>
          ) : (
            filteredOrders.map((order) => (
              <OrderRow key={order.id} order={order} state={state} />
            ))
          )}
        </div>
      </aside>
    </section>
  );
}

function OrderRow({ order, state }: { order: RedemptionOrder; state: ClassroomState }) {
  return (
    <div className="list-item">
      <div style={styles.itemTop}>
        <strong>{getItemName(state.shopItems, order.itemId)}</strong>
        <span className="status-pill">{order.status}</span>
      </div>
      <div className="panel-subtitle">
        {getTeamName(state, order.teamId)} · {getStudentName(state, order.studentId)} · {formatTime(order.createdAt)}
      </div>
    </div>
  );
}

function AuditAdmin({ logs }: { logs: AuditLog[] }) {
  const [actor, setActor] = useState("all");
  const actors = Array.from(new Set(logs.map((log) => log.actor)));
  const filteredLogs = logs.filter((log) => actor === "all" || log.actor === actor);

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">审计日志</h2>
          <p className="panel-subtitle">记录课堂状态切换、判题、奖励和兑换动作。</p>
        </div>
        <select className="select" onChange={(event) => setActor(event.target.value)} style={styles.smallSelect} value={actor}>
          <option value="all">全部操作者</option>
          {actors.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className="panel-body" style={styles.tableWrap}>
        <table className="table">
          <thead>
            <tr>
              <th>时间</th>
              <th>操作者</th>
              <th>动作</th>
              <th>对象</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map((log) => (
              <tr key={log.id}>
                <td>{formatTime(log.createdAt)}</td>
                <td>{log.actor}</td>
                <td>
                  <span className="status-pill">{log.action}</span>
                </td>
                <td>{log.target}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function TagList({ values }: { values: string[] }) {
  return (
    <div style={styles.tagList}>
      {values.map((value) => (
        <span className="status-pill" key={value}>
          {value}
        </span>
      ))}
    </div>
  );
}

export function AdminDashboard() {
  const { state } = useClassroom();
  const [activeTab, setActiveTab] = useState<AdminTab>("questions");

  return (
    <div className="stack" style={styles.shell}>
      <section className="hero-band" style={styles.hero}>
        <div>
          <p className="eyebrow">管理后台 · {state.className}</p>
          <h2 className="hero-title" style={styles.heroTitle}>教务运营控制台</h2>
          <p className="hero-copy" style={styles.heroCopy}>
            面向教研和运营维护题库、知识点、奖励规则、商城库存、兑换订单和课堂审计，保持高密度可扫读。
          </p>
        </div>
        <div style={styles.heroMeta}>
          <span className="status-pill">课堂码 {state.session.code}</span>
          <span className="status-pill">阶段 {state.session.phase}</span>
          <span className="status-pill">{state.lesson.chapter}</span>
        </div>
      </section>

      <StatStrip state={state} />
      <AdminToolbar activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === "questions" ? <QuestionAdmin state={state} /> : null}
      {activeTab === "economy" ? <EconomyAdmin state={state} /> : null}
      {activeTab === "orders" ? <OrdersAdmin state={state} /> : null}
      {activeTab === "audit" ? <AuditAdmin logs={state.auditLogs} /> : null}
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  shell: {
    maxWidth: 1440,
    margin: "0 auto"
  },
  hero: {
    gridTemplateColumns: "minmax(0, 1fr) minmax(240px, auto)"
  },
  heroTitle: {
    fontSize: "clamp(32px, 4vw, 54px)"
  },
  heroCopy: {
    maxWidth: 860
  },
  heroMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "flex-end"
  },
  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: 12
  },
  tabRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8
  },
  tabButton: {
    minHeight: 36,
    boxShadow: "none"
  },
  opsNote: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    color: "var(--muted)",
    fontSize: 13
  },
  adminGrid: {
    alignItems: "start",
    maxWidth: "none",
    margin: 0
  },
  filterGrid: {
    display: "grid",
    gridTemplateColumns: "minmax(220px, 1.4fr) minmax(180px, 0.8fr) minmax(120px, 0.5fr)",
    gap: 12
  },
  tableWrap: {
    overflowX: "auto"
  },
  itemTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10
  },
  tagList: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6
  },
  ruleGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 12
  },
  shopGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 12
  },
  compactText: {
    margin: "8px 0",
    color: "#3e4b62",
    fontSize: 14,
    lineHeight: 1.5
  },
  assetGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 10
  },
  assetLine: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
    color: "#40506a",
    fontSize: 13,
    fontWeight: 800
  },
  smallSelect: {
    width: 150
  }
};
