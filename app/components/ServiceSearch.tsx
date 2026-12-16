import { Form } from "react-router";

export function ServiceSearch({ defaultValue = "", size = "lg" }: { defaultValue?: string; size?: "lg" | "md" }) {
  const big = size === "lg";
  return (
    <Form method="get" action="/hizmetler" className={`flex w-full gap-2 rounded-2xl bg-white p-2 shadow-lg ring-1 ring-slate-200 ${big ? "max-w-2xl" : "max-w-xl"}`}>
      <label htmlFor="q" className="sr-only">Hizmet ara</label>
      <input
        id="q"
        name="q"
        defaultValue={defaultValue}
        placeholder="Hangi hizmete ihtiyacınız var? Örn: boya badana, nakliyat"
        className={`min-w-0 flex-1 rounded-xl px-4 text-slate-900 outline-none placeholder:text-slate-400 ${big ? "py-3 text-base" : "py-2 text-sm"}`}
      />
      <button className={`rounded-xl bg-brand-600 font-semibold text-white hover:bg-brand-700 ${big ? "px-6" : "px-4 text-sm"}`}>Ara</button>
    </Form>
  );
}
