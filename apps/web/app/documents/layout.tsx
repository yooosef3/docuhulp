"use client";

import type { ReactNode } from "react";
import { AppHeader } from "../components/layout/AppHeader";
import { DocumentSidebar } from "../components/documents/DocumentSidebar";
import { useAuthGuard } from "../hooks/auth/useAuthGuard";

export default function DocumentsLayout({ children }: { children: ReactNode }) {
  const authed = useAuthGuard();
  if (!authed) return null;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <AppHeader />
      <div className="flex flex-1">
        <DocumentSidebar />
        <main className="min-w-0 flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
