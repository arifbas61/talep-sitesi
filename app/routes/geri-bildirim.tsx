import { useState } from "react";
import { data, Form, useNavigation } from "react-router";
import type { Route } from "./+types/geri-bildirim";
import { testFeedback } from "~/db/schema";
import { getDb } from "~/lib/db.server";
import { recordAttempt, tooManyAttempts } from "~/lib/auth.server";
import { privateMeta } from "~/lib/seo";
import { Alert } from "~/components/Form";

export const meta = () => privateMeta("Test geri bildirimi");

const PAY = ["Hiç", "100 TL altı", "100-300 TL", "300 TL üstü"] as const;
const USE = { yes: "Evet", maybe: "Belki", no: "Hayır" } as const;

export async function loader({ request }: Route.LoaderArgs) {
  const rol = new URL(request.url).searchParams.get("rol");
  return { role: rol === "firma" ? "company" : "customer" };
}

export async function action({ request }: Route.ActionArgs) {
  const f = await request.formData();
  if (String(f.get("website") ?? "") !== "") return { ok: true as const };
  const ip = request.headers.get("CF-Connecting-IP") ?? "yerel";
  if (await tooManyAttempts(`geri-bildirim:${ip}`, 10, 60)) return data({ error: "Çok fazla gönderim yapıldı. Biraz sonra tekrar dene." }, 429);

  const t = (k: string, max = 1000) => String(f.get(k) ?? "").trim().slice(0, max) || null;
  const n = (k: string, min: number, max: number) => {
    const v = Number(f.get(k));
    return Number.isInteger(v) && v >= min && v <= max ? v : null;
  };
  const role = f.get("role") === "company" ? "company" : "customer";
  const ease = n("ease", 1, 5);
  const nps = n("nps", 0, 10);
  const wouldUse = String(f.get("wouldUse") ?? "");
  if (ease === null || nps === null || !(wouldUse in USE)) {
    return data({ error: "Lütfen yıldızlı (zorunlu) soruların hepsini cevapla." }, 400);
  }
  const pay = t("payRange", 40);
  await recordAttempt(`geri-bildirim:${ip}`);
  await getDb().insert(testFeedback).values({
    id: crypto.randomUUID(),
    role,
    nickname: t("nickname", 60),
    ease,
    hardest: t("hardest"),
    unclear: t("unclear"),
    wouldUse: wouldUse as keyof typeof USE,
    wouldUseWhy: t("wouldUseWhy"),
    trust: t("trust"),
    missing: t("missing"),
    payRange: role === "company" && pay && (PAY as readonly string[]).includes(pay) ? pay : null,
    nps,
    device: t("device", 20),
  });
  return { ok: true as const };
}

function Q({ n, label, req, children }: { n: number; label: string; req?: boolean; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-slate-200 bg-white p-5">
      <legend className="sr-only">{label}</legend>
      <p className="font-semibold text-ink">
        {n}. {label} {req && <span className="text-red-600">*</span>}
      </p>
      <div className="mt-3">{children}</div>
    </fieldset>
  );
}

const area = "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-100";

function Scale({ name, from, to, low, high }: { name: string; from: number; to: number; low: string; high: string }) {
  const nums = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {nums.map((v) => (
          <label key={v} className="cursor-pointer">
            <input type="radio" name={name} value={v} className="peer sr-only" />
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-slate-200 font-bold text-slate-700 peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100">
              {v}
            </span>
          </label>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-500">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}

function Choice({ name, options }: { name: string; options: [string, string][] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([v, t]) => (
        <label key={v} className="cursor-pointer">
          <input type="radio" name={name} value={v} className="peer sr-only" />
          <span className="block rounded-full border-2 border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 peer-checked:border-brand-600 peer-checked:bg-brand-50 peer-checked:text-brand-700 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100">
            {t}
          </span>
        </label>
      ))}
    </div>
  );
}

export default function GeriBildirim({ loaderData, actionData }: Route.ComponentProps) {
  const nav = useNavigation();
  const [role, setRole] = useState(loaderData.role);
  if (actionData && "ok" in actionData) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="text-5xl" aria-hidden>🙏</p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink">Teşekkürler!</h1>
        <p className="mt-3 text-slate-600">Cevapların bize ulaştı. birtalep'i senin sayende daha kolay hâle getireceğiz.</p>
      </div>
    );
  }
  let i = 0;
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-14">
      <p className="text-sm font-semibold text-brand-600">Kullanıcı testi</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink">birtalep'i denediğin için teşekkürler</h1>
      <p className="mt-2 text-slate-600">2 dakikanı alır. Dürüst ol, eleştirilerin en çok işimize yarayanlar. <span className="text-red-600">*</span> zorunlu sorular.</p>

      <Form method="post" className="mt-8 space-y-4">
        {actionData && "error" in actionData && <Alert>{actionData.error}</Alert>}
        <div className="hidden" aria-hidden><label>Web sitesi<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <input type="hidden" name="role" value={role} />

        <div className="grid grid-cols-2 gap-3">
          {([["customer", "Hizmet alan olarak denedim"], ["company", "Hizmet veren (usta / firma) olarak denedim"]] as const).map(([v, t]) => (
            <button key={v} type="button" onClick={() => setRole(v)} className={`rounded-2xl border-2 p-4 text-left text-sm font-bold ${role === v ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 bg-white text-slate-700"}`}>
              {t}
            </button>
          ))}
        </div>

        <Q n={++i} label="1'den 5'e kadar, siteyi kullanmak ne kadar kolaydı?" req>
          <Scale name="ease" from={1} to={5} low="Çok zor" high="Çok kolay" />
        </Q>
        <Q n={++i} label="En çok nerede zorlandın ya da durakladın?">
          <textarea name="hardest" rows={3} maxLength={1000} className={area} />
        </Q>
        <Q n={++i} label="Anlamadığın bir kelime, düğme veya ekran oldu mu?">
          <textarea name="unclear" rows={2} maxLength={1000} className={area} />
        </Q>
        <Q n={++i} label={role === "company" ? "Bu siteden gerçekten iş almaya çalışır mıydın?" : "Gerçekten bir iş yaptırman gerekse bu siteyi kullanır mıydın?"} req>
          <Choice name="wouldUse" options={Object.entries(USE)} />
          <textarea name="wouldUseWhy" rows={2} maxLength={1000} placeholder="Neden? (isteğe bağlı)" className={`${area} mt-3`} />
        </Q>
        <Q n={++i} label="Sitede güvenini artıran ya da azaltan bir şey gördün mü?">
          <textarea name="trust" rows={2} maxLength={1000} className={area} />
        </Q>
        <Q n={++i} label="Eksik bulduğun ya da olmasını istediğin bir özellik var mı?">
          <textarea name="missing" rows={2} maxLength={1000} className={area} />
        </Q>
        {role === "company" && (
          <Q n={++i} label="Bu siteden iş almak için ayda ne kadar ödemeye razı olurdun?">
            <Choice name="payRange" options={PAY.map((p) => [p, p])} />
          </Q>
        )}
        <Q n={++i} label="Bu siteyi bir tanıdığına önerir miydin?" req>
          <Scale name="nps" from={0} to={10} low="Kesinlikle hayır" high="Kesinlikle evet" />
        </Q>
        <Q n={++i} label="Adın ya da takma adın (isteğe bağlı)">
          <input name="nickname" maxLength={60} className={area} />
        </Q>

        <button type="submit" disabled={nav.state === "submitting"} className="w-full rounded-full bg-brand-600 px-6 py-4 text-lg font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60">
          {nav.state === "submitting" ? "Gönderiliyor…" : "Gönder"}
        </button>
        <p className="text-center text-xs text-slate-500">Telefon, e-posta veya adres gibi kişisel bilgi yazma; bu form yalnızca siteyi geliştirmek için kullanılır.</p>
      </Form>
    </div>
  );
}
