"use client";

import { AppFrame } from "@/components/app-frame";
import { StudentDashboard } from "@/components/student/student-dashboard";
import { useClassroom } from "@/lib/classroom-store";

export default function StudentPage() {
  const { state } = useClassroom();

  return (
    <AppFrame subtitle={`${state.className} · 学生闯关入口 · 课堂码 ${state.session.code}`}>
      <StudentDashboard />
    </AppFrame>
  );
}
