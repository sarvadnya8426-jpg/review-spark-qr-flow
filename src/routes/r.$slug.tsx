import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Check, Plus, RefreshCw, Star, ExternalLink, StoreIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Skeleton } from "@/components/brand";
import { generateReview, type Lang, type Length } from "@/lib/review";

export const Route = createFileRoute("/r/$slug")({
  head: () => ({
    meta: [
      { title: "Leave a review — Review Spark" },
      { name: "description", content: "Share an honest Google review in English, Hindi or Marathi." },
      { property: "og:title", content: "Leave a review — Review Spark" },
      { property: "og:description", content: "Share an honest Google review in English, Hindi or Marathi." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReviewPage,
});

type Biz = Pick<
  Tables<"businesses">,
  | "id"
  | "name"
  | "google_review_url"
  | "hidden_tag_ids"
  | "logo_url"
>;
type Tag = Tables<"tags">;

const UI = {
  en: { rate: "How was your visit?", pick: "What did you like?", own: "Add your own word", short: "Short", detailed: "Detailed", draft: "Your review (you can edit it)", regen: "Regenerate", cta: "Copy and open Google", hint: "Paste your review on Google and tap Post.", copied: "Review copied! Paste it on Google.", copyFail: "Couldn't copy automatically — please select the text and copy it." },
  hi: { rate: "आपका अनुभव कैसा रहा?", pick: "आपको क्या पसंद आया?", own: "अपना शब्द जोड़ें", short: "छोटा", detailed: "विस्तार से", draft: "आपका रिव्यू (आप इसे बदल सकते हैं)", regen: "दूसरा बनाएँ", cta: "कॉपी करें और Google खोलें", hint: "Google पर अपना रिव्यू पेस्ट करें और Post दबाएँ।", copied: "रिव्यू कॉपी हो गया! Google पर पेस्ट करें।", copyFail: "अपने आप कॉपी नहीं हुआ — टेक्स्ट चुनकर कॉपी करें।" },
  mr: { rate: "तुमचा अनुभव कसा होता?", pick: "तुम्हाला काय आवडलं?", own: "तुमचा शब्द जोडा", short: "छोटा", detailed: "सविस्तर", draft: "तुमचा रिव्ह्यू (तुम्ही बदलू शकता)", regen: "दुसरा बनवा", cta: "कॉपी करा आणि Google उघडा", hint: "Google वर तुमचा रिव्ह्यू पेस्ट करा आणि Post दाबा.", copied: "रिव्ह्यू कॉपी झाला! Google वर पेस्ट करा.", copyFail: "आपोआप कॉपी झालं नाही — मजकूर निवडून कॉपी करा." },
} as const;

function label(t: Tag, lang: Lang) {
  return (lang === "hi" ? t.label_hi : lang === "mr" ? t.label_mr : null) || t.label_en;
}

function copyText(text: string, ta: HTMLTextAreaElement | null): boolean {
  let ok = false;
  try {
    if (ta) { ta.focus(); ta.select(); ok = document.execCommand("copy"); }
  } catch { /* ignore */ }
  try { navigator.clipboard?.writeText(text).catch(() => {}); ok = ok || !!navigator.clipboard; } catch { /* ignore */ }
  return ok;
}

function ReviewPage() {
  const { slug } = Route.useParams();
  const [state, setState] = useState<"loading" | "missing" | "ok">("loading");
  const [biz, setBiz] = useState<Biz | null>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const [lang, setLang] = useState<Lang>("en");
  const [stars, setStars] = useState(5);
  const [pop, setPop] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [own, setOwn] = useState<string[]>([]);
  const [ownInput, setOwnInput] = useState("");
  const [length, setLength] = useState<Length>("short");
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e6));
  const [draft, setDraft] = useState("");
  const taRef = useRef<HTMLTextAreaElement>(null);
  const logged = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem("rb:lang");
    if (saved === "hi" || saved === "mr" || saved === "en") setLang(saved);
  }, []);
  useEffect(() => { localStorage.setItem("rb:lang", lang); }, [lang]);

  useEffect(() => {
    (async () => {
      const { data: b } = await supabase.from("businesses").select("id,name,google_review_url,hidden_tag_ids,logo_url").eq("slug", slug).eq("is_active", true).maybeSingle();
      if (!b) return setState("missing");
      const { data: t } = await supabase.from("tags").select("*").or(`business_id.is.null,business_id.eq.${b.id}`).order("sort_order");
      setBiz(b);
      setTags((t ?? []).filter((x) => !b.hidden_tag_ids.includes(x.id)));
      setState("ok");
    })();
  }, [slug]);

  const log = (type: "scan" | "copy" | "google_click") => {
    if (biz) supabase.from("events").insert({ business_id: biz.id, type, language: lang }).then(() => {});
  };
  useEffect(() => {
    if (biz && !logged.current) { logged.current = true; log("scan"); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [biz]);

  const words = useMemo(
    () => [...tags.filter((t) => selected.includes(t.id)).map((t) => label(t, lang)), ...own],
    [tags, selected, own, lang],
  );
  useEffect(() => {
    if (biz) setDraft(generateReview({ lang, shop: biz.name, words, stars, length, seed }));
  }, [biz, lang, words, stars, length, seed]);

  const t = UI[lang];

  function go() {
    if (!biz) return;
    const ok = copyText(draft, taRef.current);
    log("copy");
    if (ok) toast.success(t.copied); else toast.error(t.copyFail);
    log("google_click");
    window.open(biz.google_review_url, "_blank", "noopener");
  }

  if (state === "loading")
    return (
      <Shell>
        <Skeleton className="mx-auto h-10 w-56" /><Skeleton className="mx-auto mt-6 h-10 w-64" />
        <div className="mt-8 flex flex-wrap justify-center gap-2">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-9 w-28 rounded-full" />)}</div>
        <Skeleton className="mt-8 h-32" />
      </Shell>
    );

  if (state === "missing")
    return (
      <Shell>
        <div className="card-premium animate-fade-up p-10 text-center">
          <StoreIcon className="mx-auto h-12 w-12 text-gold" />
          <h1 className="mt-4 text-3xl text-navy">Page unavailable</h1>
          <div className="gold-divider mx-auto my-4" />
          <p className="text-muted-foreground">This review page isn't active right now. Please ask the shop for a new QR code.</p>
        </div>
      </Shell>
    );

  return (
    <Shell lang={lang}>
      <div className="mx-auto grid w-full max-w-xs grid-cols-3 rounded-full bg-muted p-1 text-sm animate-fade-up">
        {([["en", "EN"], ["hi", "हिंदी"], ["mr", "मराठी"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setLang(k)} className={`rounded-full py-2 font-medium transition-all ${lang === k ? "btn-gold !rounded-full !py-2" : "text-muted-foreground"}`}>{l}</button>
        ))}
      </div>

      {biz!.logo_url && (
  <div className="mt-8 flex justify-center animate-fade-up">
    <img
      src={biz!.logo_url}
      alt={`${biz!.name} logo`}
      className="h-24 w-24 rounded-full border border-border bg-white object-contain p-2 shadow-sm"
      loading="eager"
      referrerPolicy="no-referrer"
    />
  </div>
)}

<h1 className="mt-8 text-center text-4xl text-navy animate-fade-up">
  {biz!.name}
</h1>

<div className="gold-divider mx-auto mt-4" />

      <p className="mt-8 text-center font-medium">{t.rate}</p>
      <div className="mt-3 flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={`${n}-${n === stars ? pop : 0}`} aria-label={`${n} stars`} onClick={() => { setStars(n); setPop((p) => p + 1); }} className={n === stars ? "animate-star-pop" : ""}>
            <Star className={`h-10 w-10 transition-colors ${n <= stars ? "fill-gold text-gold" : "text-gold/40"}`} />
          </button>
        ))}
      </div>

      <p className="mt-8 text-center font-medium">{t.pick}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {tags.map((tag, i) => {
          const on = selected.includes(tag.id);
          return (
            <button key={tag.id} data-selected={on} className="chip animate-chip" style={{ animationDelay: `${i * 35}ms` }}
              onClick={() => setSelected(on ? selected.filter((s) => s !== tag.id) : [...selected, tag.id])}>
              {on && <Check className="h-3.5 w-3.5" />}{label(tag, lang)}
            </button>
          );
        })}
        {own.map((w) => (
          <button key={w} data-selected="true" className="chip animate-chip" onClick={() => setOwn(own.filter((o) => o !== w))}><Check className="h-3.5 w-3.5" />{w}</button>
        ))}
      </div>
      <form className="mx-auto mt-3 flex max-w-xs gap-2" onSubmit={(e) => { e.preventDefault(); const v = ownInput.trim(); if (v && !own.includes(v)) setOwn([...own, v]); setOwnInput(""); }}>
        <input className="input-ivory !py-2 text-sm" placeholder={t.own} value={ownInput} onChange={(e) => setOwnInput(e.target.value)} maxLength={40} />
        <button className="btn-outline !px-3 !py-2" aria-label={t.own}><Plus className="h-4 w-4" /></button>
      </form>

      <div className="mt-8 flex items-center justify-between">
        <div className="grid grid-cols-2 rounded-full bg-muted p-1 text-sm">
          {(["short", "detailed"] as const).map((l) => (
            <button key={l} onClick={() => setLength(l)} className={`rounded-full px-4 py-1.5 transition-all ${length === l ? "bg-card text-navy shadow" : "text-muted-foreground"}`}>{t[l]}</button>
          ))}
        </div>
        <button onClick={() => setSeed((s) => s + 1)} className="btn-outline !py-1.5 text-sm"><RefreshCw className="h-4 w-4" />{t.regen}</button>
      </div>
      <label className="mt-4 block text-sm text-muted-foreground">{t.draft}
        <textarea ref={taRef} lang={lang} value={draft} onChange={(e) => setDraft(e.target.value)} rows={length === "short" ? 4 : 7}
          className="input-ivory mt-2 resize-none text-base leading-relaxed text-ink" />
      </label>

      <button onClick={go} disabled={!draft.trim()} className="btn-gold mt-5 w-full py-4 text-lg"><ExternalLink className="h-5 w-5" />{t.cta}</button>
      
<p className="mt-3 text-center text-sm text-muted-foreground">
  {t.hint}
</p>

<p className="mt-4 text-center text-xs text-muted-foreground">
  Powered by{" "}
  <a
    href="https://review-spark-qr-flow.vercel.app/"
    target="_blank"
    rel="noopener noreferrer"
    className="font-semibold text-navy transition hover:text-gold hover:underline"
  >
    Review Spark
  </a>
</p>

    </Shell>
  );
}

function Shell({ children, lang = "en" }: { children: React.ReactNode; lang?: Lang }) {
  return (
    <div lang={lang} className="min-h-screen">
      <div className="bg-navy-hero h-28" />
      <main className="mx-auto -mt-16 max-w-lg px-4 pb-6">
        <div className="card-premium p-6">{children}</div>
<p className="py-6 text-center text-xs text-muted-foreground">
  Turn Feedback Into Growth
</p>      </main>
    </div>
  );
}
