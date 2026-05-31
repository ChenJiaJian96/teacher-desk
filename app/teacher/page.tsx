import { AppFrame } from "@/components/app-frame";
import { TeacherConsole } from "@/components/teacher/teacher-console";

export default function TeacherPage() {
  return (
    <AppFrame subtitle="老师端课堂控制台">
      <TeacherConsole />
    </AppFrame>
  );
}
