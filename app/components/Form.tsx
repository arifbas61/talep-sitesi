import type { ReactNode } from "react";
import { useNavigation } from "react-router";
import { LogoMark } from "./Header";

export function AuthCard({ title, subtitle, children, footer }: { title: string; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 py-12 md:py-16">
      <div className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200/70 md:p-9">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark size={44} />
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
        </div>
        {children}
      </div>
      {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
    </div>
  );
}

export function Field({
  label,
  name,
  type = "text",
  error,
  hint,
  ...rest
}: { label: string; name: string; type?: string; error?: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `f-${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-slate-700">{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined}
        className={`w-full rounded-xl border bg-white px-4 py-3 text-ink outline-none transition placeholder:text-slate-400 focus:ring-4 ${
          error ? "border-red-400 focus:ring-red-100" : "border-slate-200 focus:border-brand-500 focus:ring-brand-100"
        }`}
        {...rest}
      />
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-red-600">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function SubmitButton({ children, pendingText = "Lütfen bekle…" }: { children: ReactNode; pendingText?: string }) {
  const nav = useNavigation();
  const busy = nav.state === "submitting";
  return (
    <button
      type="submit"
      disabled={busy}
      className="w-full rounded-full bg-brand-600 px-6 py-3.5 font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60"
    >
      {busy ? pendingText : children}
    </button>
  );
}

export function Alert({ kind = "error", children }: { kind?: "error" | "success" | "info"; children: ReactNode }) {
  const cls = {
    error: "bg-red-50 text-red-700 ring-red-200",
    success: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    info: "bg-brand-50 text-brand-800 ring-brand-100",
  }[kind];
  return <div role={kind === "error" ? "alert" : "status"} className={`rounded-xl px-4 py-3 text-sm ring-1 ${cls}`}>{children}</div>;
}
