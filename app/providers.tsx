"use client";

import { ClassroomProvider } from "@/lib/classroom-store";

export function Providers({ children }: { children: React.ReactNode }) {
  return <ClassroomProvider>{children}</ClassroomProvider>;
}
