"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useLogin } from "../../hooks/auth/useLogin";
import { useRegister } from "../../hooks/auth/useRegister";
import {
  loginSchema,
  registerSchema,
  type AuthFormValues,
} from "../../schemas/auth.schema";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const mutation = mode === "login" ? loginMutation : registerMutation;

  const {
    register: field,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(mode === "login" ? loginSchema : registerSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: AuthFormValues) =>
    mutation.mutate(values, { onSuccess: () => router.push("/documents") });

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="mt-6 flex flex-col gap-3"
    >
      <label className="text-sm font-medium" htmlFor="email">
        Email
      </label>
      <input
        id="email"
        type="email"
        autoComplete="email"
        aria-invalid={errors.email ? true : undefined}
        aria-describedby={errors.email ? "email-error" : undefined}
        className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-slate-900"
        {...field("email")}
      />
      {errors.email && (
        <p id="email-error" className="text-sm text-red-700">
          {errors.email.message}
        </p>
      )}

      <label className="text-sm font-medium" htmlFor="password">
        Password
      </label>
      <input
        id="password"
        type="password"
        autoComplete={mode === "login" ? "current-password" : "new-password"}
        aria-invalid={errors.password ? true : undefined}
        aria-describedby={errors.password ? "password-error" : undefined}
        className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-slate-900"
        {...field("password")}
      />
      {errors.password && (
        <p id="password-error" className="text-sm text-red-700">
          {errors.password.message}
        </p>
      )}

      {mutation.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800"
        >
          {mutation.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className="mt-2 h-10 rounded-lg bg-sky-800 font-semibold text-white hover:bg-sky-900 disabled:opacity-60"
      >
        {mutation.isPending
          ? "Please wait…"
          : mode === "login"
            ? "Log in"
            : "Create account"}
      </button>
    </form>
  );
}
