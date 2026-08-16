"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "./theme";
import { useI18n } from "./i18n-provider";

type Mode = "login" | "register";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const { t, tError, locale } = useI18n();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Only meaningful once they've started typing the confirmation.
  const mismatch = isRegister && confirm.length > 0 && password !== confirm;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (isRegister && password !== confirm) {
      setError(t("auth.passwordMismatch"));
      return;
    }

    setBusy(true);

    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          confirmPassword: confirm,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          // New accounts start in whatever language this device is showing.
          language: locale,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(tError(data, "common.error"));
        setBusy(false);
        return;
      }

      const next = params.get("next");
      router.replace(isRegister ? "/profile?welcome=1" : next || "/today");
      router.refresh();
    } catch {
      setError(t("common.offline"));
      setBusy(false);
    }
  }

  return (
    <main className="safe-top safe-bottom mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-8 xs:px-5">
      <div className="flex justify-end pt-2">
        <ThemeToggle className="h-11 w-11" />
      </div>

      <div className="flex flex-1 flex-col justify-center py-6">
        <header className="rise mb-8">
          <div className="clay mb-6 grid h-20 w-20 place-items-center rounded-[26px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" width={52} height={52} className="rounded-2xl" />
          </div>
          <h1 className="text-[2.5rem] leading-[1.1] font-normal whitespace-pre-line">
            {t(isRegister ? "auth.register.title" : "auth.login.title")}
          </h1>
          <p className="mt-3 text-[1.0625rem] text-muted-foreground">
            {t(isRegister ? "auth.register.blurb" : "auth.login.blurb")}
          </p>
        </header>

        <form onSubmit={onSubmit} className="rise flex flex-col gap-4">
          {isRegister && (
            <Field
              id="name"
              label={t("auth.name")}
              value={name}
              onChange={setName}
              autoComplete="name"
              placeholder={t("auth.namePlaceholder")}
              required
            />
          )}

          <Field
            id="email"
            label={t("auth.email")}
            type="email"
            value={email}
            onChange={setEmail}
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            required
          />

          <Field
            id="password"
            label={t("auth.password")}
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete={isRegister ? "new-password" : "current-password"}
            placeholder={t(isRegister ? "auth.passwordNew" : "auth.passwordCurrent")}
            hint={isRegister ? t("auth.passwordHint") : undefined}
            required
          />

          {isRegister && (
            <Field
              id="confirm"
              label={t("auth.confirmPassword")}
              type="password"
              value={confirm}
              onChange={setConfirm}
              autoComplete="new-password"
              placeholder={t("auth.confirmPasswordPlaceholder")}
              error={mismatch ? t("auth.passwordMismatch") : undefined}
              required
            />
          )}

          {error && (
            <p
              role="alert"
              className="rounded-2xl bg-destructive/12 px-4 py-3 text-[0.9375rem] font-semibold text-destructive"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || mismatch}
            className="clay-btn mt-2 w-full"
          >
            {busy
              ? t(isRegister ? "auth.creatingAccount" : "auth.signingIn")
              : t(isRegister ? "auth.createAccount" : "auth.signIn")}
          </button>
        </form>

        <p className="mt-7 text-center text-[0.9375rem] text-muted-foreground">
          {t(isRegister ? "auth.haveAccount" : "auth.newHere")}
          <Link
            href={isRegister ? "/login" : "/register"}
            className="font-bold text-brand underline underline-offset-4"
          >
            {t(isRegister ? "auth.signIn" : "auth.createOne")}
          </Link>
        </p>
      </div>
    </main>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  ...rest
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  /** Inline validation message, shown next to the field rather than at the top. */
  error?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "id">) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div>
      {/* Visible label — never placeholder-only. */}
      <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-bold">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="clay-input"
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-[0.8125rem] font-semibold text-destructive"
        >
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-[0.8125rem] text-muted-foreground">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
