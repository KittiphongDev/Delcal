"use client";

import { useState } from "react";
import { useI18n } from "./i18n-provider";
import type { SafeUser } from "@/lib/types";

const AI_STUDIO_URL = "https://aistudio.google.com/app/apikey";

/** Lets a user store their own Gemini key. The key is write-only from here on. */
export function ApiKeyCard({
  user,
  onSaved,
}: {
  user: SafeUser;
  onSaved: (user: SafeUser) => void;
}) {
  const { t, tError } = useI18n();
  const [key, setKey] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<"save" | "remove" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Owner accounts fall back to the server's key and never need their own.
  if (user.usesServerKey) {
    return (
      <section className="clay p-5">
        <h2 className="text-[1.25rem] font-normal">{t("apikey.heading")}</h2>
        <p className="mt-1 text-[0.875rem] text-muted-foreground">
          {t("apikey.serverManaged")}
        </p>
      </section>
    );
  }

  async function save() {
    setBusy("save");
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/profile/api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: key }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(tError(json, "common.error"));
      onSaved(json.user);
      setKey("");
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    setBusy("remove");
    setError(null);
    try {
      const res = await fetch("/api/profile/api-key", { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(tError(json, "common.error"));
      onSaved(json.user);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
    } finally {
      setBusy(null);
    }
  }

  const showForm = editing || !user.hasOwnKey;

  return (
    <section className="clay p-5">
      <h2 className="text-[1.25rem] font-normal">{t("apikey.heading")}</h2>
      <p className="mt-1 mb-3 text-[0.875rem] text-muted-foreground">
        {t("apikey.blurb")}
      </p>

      {user.hasOwnKey && (
        <div className="clay-sunk mb-3 flex items-center justify-between gap-3 px-4 py-3">
          <span className="min-w-0">
            <span className="block text-[0.6875rem] font-bold tracking-wide text-muted-foreground uppercase">
              {t("apikey.stored")}
            </span>
            <span className="font-display block truncate text-[1rem]">
              {user.keyHint ?? "••••"}
            </span>
          </span>
          <button
            type="button"
            onClick={remove}
            disabled={busy !== null}
            className="tap shrink-0 rounded-[14px] px-3 text-[0.875rem] font-bold text-destructive"
          >
            {busy === "remove" ? t("apikey.removing") : t("apikey.remove")}
          </button>
        </div>
      )}

      {!user.hasOwnKey && (
        <p className="mb-3 text-[0.875rem] font-semibold text-destructive">
          {t("apikey.missing")}
        </p>
      )}

      {showForm ? (
        <>
          <label htmlFor="api-key" className="mb-2 block text-[0.9375rem] font-bold">
            {t("apikey.label")}
          </label>
          <input
            id="api-key"
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder={t("apikey.placeholder")}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-describedby="api-key-note"
            className="clay-input font-mono text-[0.9375rem]"
          />
          <p id="api-key-note" className="mt-1.5 text-[0.8125rem] text-muted-foreground">
            {t("apikey.storedNote")}
          </p>

          <button
            onClick={save}
            disabled={busy !== null || !key.trim()}
            className="clay-btn mt-3 w-full"
          >
            {busy === "save" ? t("apikey.saving") : t("apikey.save")}
          </button>
        </>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="clay-btn clay-btn-ghost w-full text-[0.9375rem]"
        >
          {t("apikey.replace")}
        </button>
      )}

      {saved && (
        <p role="status" className="mt-3 text-[0.875rem] font-bold text-brand-accent">
          {t("apikey.saved")}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-[0.875rem] font-semibold text-destructive">
          {error}
        </p>
      )}

      <a
        href={AI_STUDIO_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 block text-[0.8125rem] text-brand underline underline-offset-4"
      >
        {t("apikey.getOne")}
      </a>
    </section>
  );
}
