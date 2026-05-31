"use client";

import { AppFrame } from "@/components/app-frame";
import { ReportAnalytics } from "@/components/reports/report-analytics";
import { useClassroom } from "@/lib/classroom-store";

export default function ReportsPage() {
  const { state } = useClassroom();

  return (
    <AppFrame subtitle={`${state.className} · 课后报告分析`}>
      <div style={{ maxWidth: 1440, margin: "0 auto" }}>
        <ReportAnalytics state={state} />
      </div>
    </AppFrame>
  );
}
