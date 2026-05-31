import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { AppFrame } from "@/components/app-frame";

export default function AdminPage() {
  return (
    <AppFrame subtitle="运营后台 · 题库、奖励、商城和审计">
      <AdminDashboard />
    </AppFrame>
  );
}
