"use client";

import Link from "next/link";
import { useLogout } from "../../hooks/auth/useLogout";

export function AppHeader() {
  const logout = useLogout();

  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
      <Link href="/documents" className="text-lg font-bold">
        DocuHulp NL
      </Link>
      <button
        onClick={logout}
        className="text-sm text-slate-600 hover:underline"
      >
        Log out
      </button>
    </header>
  );
}
