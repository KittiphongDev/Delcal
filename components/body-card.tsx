"use client";

import { useState } from "react";
import { PencilIcon, RulerIcon, ScaleIcon } from "./icons";
import { useI18n } from "./i18n-provider";
import { HEIGHT_CM_RANGE, WEIGHT_KG_RANGE } from "@/lib/limits";
import { bmi, bmiBand, type SafeUser } from "@/lib/types";

/** Height / weight / BMI, editable in place. Shown on the Today screen. */
export function BodyCard({
  user,
  onSaved,
}: {
  user: SafeUser;
  onSaved: (user: SafeUser) => void;
}) {
  const { t, tError } = useI18n();
  const [editing, setEditing] = useState(false);
  const [height, setHeight] = useState(user.profile.heightCm?.toString() ?? "");
  const [weight, setWeight] = useState(user.profile.weightKg?.toString() ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const value = bmi(user.profile);
  const band = value ? bmiBand(value) : null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heightCm: height === "" ? null : Number(height),
          weightKg: weight === "" ? null : Number(weight),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(tError(data, "body.saveFailed"));
      onSaved(data.user);
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("body.saveFailed"));
    } finally {
      setBusy(false);
    }
  }

  function cancel() {
    setHeight(user.profile.heightCm?.toString() ?? "");
    setWeight(user.profile.weightKg?.toString() ?? "");
    setError(null);
    setEditing(false);
  }

  if (editing) {
    return (
      <form onSubmit={save} className="clay p-4">
        <h2 className="mb-3 text-[1.0625rem] font-normal">{t("body.editHeading")}</h2>

        <div className="flex gap-3">
          <NumberField
            id="height"
            label={t("body.height")}
            unit={t("body.cm")}
            value={height}
            onChange={setHeight}
            min={HEIGHT_CM_RANGE.min}
            max={HEIGHT_CM_RANGE.max}
          />
          <NumberField
            id="weight"
            label={t("body.weight")}
            unit={t("body.kg")}
            value={weight}
            onChange={setWeight}
            min={WEIGHT_KG_RANGE.min}
            max={WEIGHT_KG_RANGE.max}
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-[0.875rem] font-semibold text-destructive">
            {error}
          </p>
        )}

        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={cancel}
            className="clay-btn clay-btn-ghost flex-1 text-[0.9375rem]"
          >
            {t("common.cancel")}
          </button>
          <button
            type="submit"
            disabled={busy}
            className="clay-btn clay-btn-accent flex-1 text-[0.9375rem]"
          >
            {busy ? t("common.saving") : t("common.save")}
          </button>
        </div>
      </form>
    );
  }

  return (
    <section className="clay p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[1.0625rem] font-normal">{t("body.heading")}</h2>
        <button
          type="button"
          onClick={() => setEditing(true)}
          aria-label={t("body.edit")}
          className="clay-sunk clay-press tap grid place-items-center rounded-full text-brand"
        >
          <PencilIcon width={18} height={18} />
        </button>
      </div>

      <div className="mt-3 flex items-stretch gap-2 xs:gap-2.5">
        <Stat
          icon={<RulerIcon width={18} height={18} />}
          label={t("body.height")}
          value={user.profile.heightCm ? `${user.profile.heightCm}` : "—"}
          unit={user.profile.heightCm ? t("body.cm") : undefined}
        />
        <Stat
          icon={<ScaleIcon width={18} height={18} />}
          label={t("body.weight")}
          value={user.profile.weightKg ? `${user.profile.weightKg}` : "—"}
          unit={user.profile.weightKg ? t("body.kg") : undefined}
        />
        <Stat
          label={t("body.bmi")}
          value={value ? value.toFixed(1) : "—"}
          caption={band ? t(band.key) : undefined}
          captionTone={band?.tone}
        />
      </div>

      {!value && (
        <p className="mt-3 text-[0.8125rem] text-muted-foreground">{t("body.hint")}</p>
      )}
    </section>
  );
}

function Stat({
  icon,
  label,
  value,
  unit,
  caption,
  captionTone,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  unit?: string;
  caption?: string;
  captionTone?: string;
}) {
  return (
    <div className="clay-sunk flex min-w-0 flex-1 flex-col items-center justify-center px-1.5 py-3 xs:px-2">
      <span className="flex items-center gap-1 text-[0.625rem] font-bold tracking-wide text-muted-foreground uppercase xs:text-[0.6875rem]">
        {/* The icon is decorative; drop it on the narrowest phones. */}
        {icon && <span className="hidden xs:inline-flex">{icon}</span>}
        {label}
      </span>
      <span className="font-display mt-1 text-[1.375rem] leading-none xs:text-[1.5rem]">
        {value}
        {unit && <span className="ml-0.5 text-[0.75rem] text-muted-foreground">{unit}</span>}
      </span>
      {caption && (
        <span className={`mt-1 text-[0.6875rem] font-bold ${captionTone ?? ""}`}>
          {caption}
        </span>
      )}
    </div>
  );
}

function NumberField({
  id,
  label,
  unit,
  value,
  onChange,
  min,
  max,
}: {
  id: string;
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
  min: number;
  max: number;
}) {
  return (
    <div className="flex-1">
      <label htmlFor={id} className="mb-1.5 block text-[0.875rem] font-bold">
        {label} <span className="text-muted-foreground">({unit})</span>
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step="0.1"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="—"
        className="clay-input text-center"
      />
    </div>
  );
}
