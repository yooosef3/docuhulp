"use client";

import { useState } from "react";
import { AuthForm } from "./components/auth/AuthForm";

export default function Home() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 text-slate-900">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold">DocuHulp NL</h1>
        <p className="mt-1 text-sm text-slate-600">
          Understand Dutch rental contracts in plain English.
        </p>

        {/* key = mode, so the form resets when you switch */}
        <AuthForm key={mode} mode={mode} />

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-4 text-sm text-sky-800 underline"
        >
          {mode === "login"
            ? "No account yet? Register"
            : "Already registered? Log in"}
        </button>

        <p className="mt-6 text-xs text-slate-500">
          This tool helps you understand documents. It is not legal advice.
        </p>
      </div>
    </div>
  );
}
