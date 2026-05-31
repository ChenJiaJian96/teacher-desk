"use client";

import Link from "next/link";
import { AppFrame } from "@/components/app-frame";
import { MetricCard } from "@/components/metric-card";
import { TeamCard } from "@/components/team-card";
import { useClassroom } from "@/lib/classroom-store";
import { calculateReportSummary, getCurrentQuestion } from "@/lib/reporting";

const roleCards = [
  {
    href: "/teacher",
    title: "老师端",
    copy: "控制课堂节奏、判题、发奖励、查看提交与奖励流水。"
  },
  {
    href: "/screen",
    title: "课堂大屏",
    copy: "投屏展示题目、倒计时、战队角色、排行榜和奖励动画。"
  },
  {
    href: "/student",
    title: "学生端",
    copy: "学生加入课堂、提交答案、查看积分、兑换奖励。"
  },
  {
    href: "/admin",
    title: "管理后台",
    copy: "维护题库、知识点、奖励规则、商城商品和审计日志。"
  }
];

export default function HomePage() {
  const { state, resetState } = useClassroom();
  const currentQuestion = getCurrentQuestion(state);
  const summary = calculateReportSummary(state);

  return (
    <AppFrame subtitle={`${state.className} · 课堂码 ${state.session.code}`}>
      <div className="stack" style={{ maxWidth: 1440, margin: "0 auto" }}>
        <section className="hero-band">
          <div>
            <p className="eyebrow">完整 Web 原型 · 多端实时同步模拟</p>
            <h2 className="hero-title">把一节数学课变成可记录、可奖励、可复盘的战队闯关。</h2>
            <p className="hero-copy">
              当前课堂：{state.lesson.title}。老师端控制课堂，大屏端展示战况，学生端提交答案，后台和报告页沉淀长期数据。
            </p>
          </div>
          <div className="button-row" style={{ justifyContent: "flex-end" }}>
            <Link className="btn primary" href="/teacher">
              进入老师端
            </Link>
            <Link className="btn warning" href="/screen">
              打开大屏
            </Link>
            <button className="btn ghost" onClick={resetState} type="button">
              重置演示数据
            </button>
          </div>
        </section>

        <section className="metric-grid">
          <MetricCard label="课堂阶段" value={state.session.phase} detail="多端共享状态" />
          <MetricCard label="当前题目" value={`${state.session.currentQuestionIndex + 1}/${state.lesson.questionIds.length}`} detail={currentQuestion.title} />
          <MetricCard label="当前正确率" value={`${summary.accuracy}%`} detail={`${summary.totalSubmissions} 次已判定提交`} />
          <MetricCard label="平均用时" value={`${summary.averageSeconds}s`} detail="已提交答案平均值" />
        </section>

        <section className="page-grid">
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">端入口</h2>
                <p className="panel-subtitle">每个端都围绕同一份课堂状态工作。</p>
              </div>
            </div>
            <div className="panel-body" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
              {roleCards.map((card) => (
                <Link className="list-item" href={card.href} key={card.href}>
                  <h3 style={{ margin: "0 0 8px" }}>{card.title}</h3>
                  <p className="panel-subtitle">{card.copy}</p>
                </Link>
              ))}
            </div>
          </div>
          <div className="panel">
            <div className="panel-header">
              <div>
                <h2 className="panel-title">当前战队</h2>
                <p className="panel-subtitle">积分、等级和徽章会在判题后实时更新。</p>
              </div>
            </div>
            <div className="panel-body stack">
              {state.teams.map((team) => (
                <TeamCard dense key={team.id} team={team} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppFrame>
  );
}
