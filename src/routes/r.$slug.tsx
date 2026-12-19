import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Check,
  Plus,
  RefreshCw,
  Star,
  ExternalLink,
  StoreIcon,
  Instagram,
  MessageCircle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Skeleton } from "@/components/brand";
import { PrewrittenPicker } from "@/components/reviews/prewritten-picker";
import { toReviewMode, type ReviewMode } from "@/lib/prewritten";
import { getWhatsAppUrl } from "@/lib/whatsapp";
import { generateReview, type Lang, type Length } from "@/lib/review";

export const Route = createFileRoute("/r/$slug")({
  head: () => ({
    meta: [
      { title: "Leave a review — Review Spark" },
      {
        name: "description",
        content: "Share an honest Google review in English, Hindi or Marathi.",
      },
      { property: "og:title", content: "Leave a review — Review Spark" },
      {
        property: "og:description",
        content: "Share an honest Google review in English, Hindi or Marathi.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ReviewPage,
});

type Biz = Pick<
  Tables<"businesses">,
  "id" | "name" | "google_review_url" | "hidden_tag_ids" | "logo_url" | "instagram_url"
>;

type Tag = Tables<"tags">;

const UI = {
  en: {
    rate: "How was your visit?",
    pick: "What did you like?",
    own: "Add your own word",
    short: "Short",
    detailed: "Detailed",
    draft: "Your review (you can edit it)",
    regen: "Regenerate",
    cta: "Copy and open Google",
    hint: "Paste your review on Google and tap Post.",
    copied: "Review copied! Paste it on Google.",
    copyFail: "Couldn't copy automatically — please select the text and copy it.",
    missingTitle: "Page unavailable",
    missingMessage:
      "This review page isn't active right now. Please ask the shop for a new QR code.",
  },
  hi: {
    rate: "आपका अनुभव कैसा रहा?",
    pick: "आपको क्या पसंद आया?",
    own: "अपना शब्द जोड़ें",
    short: "छोटा",
    detailed: "विस्तार से",
    draft: "आपका रिव्यू (आप इसे बदल सकते हैं)",
    regen: "दूसरा बनाएँ",
    cta: "कॉपी करें और Google खोलें",
    hint: "Google पर अपना रिव्यू पेस्ट करें और Post दबाएँ।",
    copied: "रिव्यू कॉपी हो गया! Google पर पेस्ट करें।",
    copyFail: "अपने आप कॉपी नहीं हुआ — टेक्स्ट चुनकर कॉपी करें।",
    missingTitle: "पेज उपलब्ध नहीं है",
    missingMessage: "यह रिव्यू पेज अभी सक्रिय नहीं है। कृपया दुकान से नया QR कोड लें।",
  },
  mr: {
    rate: "तुमचा अनुभव कसा होता?",
    pick: "तुम्हाला काय आवडलं?",
    own: "तुमचा शब्द जोडा",
    short: "छोटा",
    detailed: "सविस्तर",
    draft: "तुमचा रिव्ह्यू (तुम्ही बदलू शकता)",
    regen: "दुसरा बनवा",
    cta: "कॉपी करा आणि Google उघडा",
    hint: "Google वर तुमचा रिव्ह्यू पेस्ट करा आणि Post दाबा.",
    copied: "रिव्ह्यू कॉपी झाला! Google वर पेस्ट करा.",
    copyFail: "आपोआप कॉपी झालं नाही — मजकूर निवडून कॉपी करा.",
    missingTitle: "पेज उपलब्ध नाही",
    missingMessage: "हे रिव्ह्यू पेज सध्या सक्रिय नाही. कृपया दुकानाकडून नवीन QR कोड घ्या.",
  },
} as const;

function getInstagramUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (
      url.protocol !== "https:" ||
      !["instagram.com", "www.instagram.com", "m.instagram.com"].includes(
        url.hostname.toLowerCase(),
      ) ||
      url.pathname.split("/").filter(Boolean).length < 1
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}

function label(tag: Tag, lang: Lang): string {
  if (lang === "hi") return tag.label_hi || tag.label_en;
  if (lang === "mr") return tag.label_mr || tag.label_en;
  return tag.label_en;
}

function copyText(text: string, textarea: HTMLTextAreaElement | null): boolean {
  if (!text.trim()) return false;

  let copied = false;

  try {
    if (textarea) {
      textarea.focus();
      textarea.select();
      copied = document.execCommand("copy");
    }
  } catch {
    // Clipboard fallback below.
  }

  try {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text).catch(() => {
        // The selection-based copy may already have succeeded.
      });
      copied = true;
    }
  } catch {
    // Keep the result from the selection-based copy.
  }

  return copied;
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
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1_000_000));
  const [draft, setDraft] = useState("");

  const [mode, setMode] = useState<ReviewMode>("keywords");
  const [whatsapp, setWhatsapp] = useState<string | null>(null);
  const [ready, setReady] = useState<Tables<"prewritten_reviews">[]>([]);

  const taRef = useRef<HTMLTextAreaElement>(null);
  const logged = useRef(false);

  const t = UI[lang];

  // Restore the visitor's preferred language.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("rb:lang");

      if (saved === "hi" || saved === "mr" || saved === "en") {
        setLang(saved);
      }
    } catch {
      // Continue with English if local storage is unavailable.
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("rb:lang", lang);
    } catch {
      // Language selection still works for this visit.
    }
  }, [lang]);

  // Load the active business and its available review keywords.
  useEffect(() => {
    let cancelled = false;

    async function loadBusiness() {
      setState("loading");
      setBiz(null);
      setTags([]);
      setSelected([]);
      setOwn([]);
      setOwnInput("");
      logged.current = false;

      try {
        const { data: business, error: businessError } = await supabase
          .from("businesses")
          .select("id,name,google_review_url,hidden_tag_ids,logo_url,instagram_url")
          .eq("slug", slug)
          .eq("is_active", true)
          .maybeSingle();

        if (cancelled) return;

        if (businessError || !business) {
          setState("missing");
          return;
        }

        const { data: availableTags, error: tagsError } = await supabase
          .from("tags")
          .select("*")
          .or(`business_id.is.null,business_id.eq.${business.id}`)
          .order("sort_order");

        if (cancelled) return;

        if (tagsError) {
          console.error("Failed to load review keywords:", tagsError);
        }

        // Queried separately so the page still works before the migration runs.
        const { data: modeRow } = await supabase
          .from("businesses")
          .select("review_mode")
          .eq("id", business.id)
          .maybeSingle();
        const { data: whatsappRow } = await supabase
          .from("businesses")
          .select("whatsapp_number")
          .eq("id", business.id)
          .maybeSingle();
        const nextMode = toReviewMode(modeRow?.review_mode);
        let nextReady: Tables<"prewritten_reviews">[] = [];

        if (nextMode === "prewritten") {
          const { data, error } = await supabase
            .from("prewritten_reviews")
            .select("*")
            .eq("business_id", business.id);
          if (error) console.error("Failed to load reviews:", error);
          nextReady = data ?? [];
        }

        if (cancelled) return;

        setMode(nextMode);
        setWhatsapp(whatsappRow?.whatsapp_number ?? null);
        setReady(nextReady);

        const hiddenIds = business.hidden_tag_ids ?? [];

        setBiz(business);
        setTags((availableTags ?? []).filter((tag) => !hiddenIds.includes(tag.id)));
        setState("ok");
      } catch (error) {
        if (cancelled) return;

        console.error("Failed to load review page:", error);
        setState("missing");
      }
    }

    void loadBusiness();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Record analytics events for the current business.
  function log(type: "scan" | "copy" | "google_click") {
    if (!biz) return;

    void supabase
      .from("events")
      .insert({
        business_id: biz.id,
        type,
        language: lang,
      })
      .then(({ error }) => {
        if (error) {
          console.error(`Failed to record ${type} event:`, error);
        }
      });
  }

  useEffect(() => {
    if (biz && !logged.current) {
      logged.current = true;
      log("scan");
    }

    // log() uses the current business and language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [biz]);

  // Convert selected tags and custom words into the generator's input.
  const words = useMemo(() => {
    const combined = [
      ...tags.filter((tag) => selected.includes(tag.id)).map((tag) => label(tag, lang)),
      ...own,
    ];

    // Remove duplicate words without changing their original order.
    return combined.filter(
      (word, index) =>
        combined.findIndex(
          (candidate) => candidate.trim().toLocaleLowerCase() === word.trim().toLocaleLowerCase(),
        ) === index,
    );
  }, [tags, selected, own, lang]);

  // Regenerate whenever a review setting changes.
  useEffect(() => {
    if (!biz) return;

    const nextDraft = generateReview({
      lang,
      shop: biz.name,
      words,
      stars,
      length,
      seed,
    });

    setDraft(nextDraft);
  }, [biz, lang, words, stars, length, seed]);

  function toggleTag(tagId: string) {
    setSelected((current) =>
      current.includes(tagId) ? current.filter((id) => id !== tagId) : [...current, tagId],
    );
  }

  function addOwnWord(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const value = ownInput.trim();

    if (!value) return;

    const alreadyExists = [
      ...tags.filter((tag) => selected.includes(tag.id)).map((tag) => label(tag, lang)),
      ...own,
    ].some((word) => word.trim().toLocaleLowerCase() === value.toLocaleLowerCase());

    if (alreadyExists) {
      setOwnInput("");
      return;
    }

    setOwn((current) => [...current, value]);
    setOwnInput("");
  }

  function go() {
    if (!biz || !draft.trim()) return;

    const copied = copyText(draft, taRef.current);

    log("copy");

    if (copied) {
      toast.success(t.copied);
    } else {
      toast.error(t.copyFail);
    }

    log("google_click");

    // Only open the business's configured Google review URL.
    window.open(biz.google_review_url, "_blank", "noopener,noreferrer");
  }

  if (state === "loading") {
    return (
      <Shell>
        <Skeleton className="mx-auto h-10 w-56" />
        <Skeleton className="mx-auto mt-6 h-10 w-64" />
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-28 rounded-full" />
          ))}
        </div>
        <Skeleton className="mt-8 h-32" />
      </Shell>
    );
  }

  if (state === "missing" || !biz) {
    return (
      <Shell lang={lang}>
        <div className="card-premium animate-fade-up p-10 text-center">
          <StoreIcon className="mx-auto h-12 w-12 text-gold" />
          <h1 className="mt-4 text-3xl text-navy">{t.missingTitle}</h1>
          <div className="gold-divider mx-auto my-4" />
          <p className="text-muted-foreground">{t.missingMessage}</p>
        </div>
      </Shell>
    );
  }

  const instagramHref = getInstagramUrl(biz.instagram_url);
  const whatsappHref = getWhatsAppUrl(whatsapp);

  return (
    <Shell lang={lang}>
      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Message ${biz.name} on WhatsApp`}
          title={`Message ${biz.name} on WhatsApp`}
          className={`fixed right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-emerald-300 ${instagramHref ? "bottom-20" : "bottom-5"}`}
        >
          <MessageCircle className="h-6 w-6" />
        </a>
      )}
      {instagramHref && (
        <a
          href={instagramHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${biz.name} on Instagram`}
          title={`Visit ${biz.name} on Instagram`}
          className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-pink-300"
          style={{ background: "linear-gradient(135deg, #833ab4 0%, #fd1d1d 55%, #fcb045 100%)" }}
        >
          <Instagram className="h-6 w-6" />
        </a>
      )}
      {/* Language selector */}
      <div className="mx-auto grid w-full max-w-xs grid-cols-3 rounded-full bg-muted p-1 text-sm animate-fade-up">
        {(
          [
            ["en", "EN"],
            ["hi", "हिंदी"],
            ["mr", "मराठी"],
          ] as const
        ).map(([key, text]) => (
          <button
            key={key}
            type="button"
            onClick={() => setLang(key)}
            aria-pressed={lang === key}
            className={`rounded-full py-2 font-medium transition-all ${
              lang === key ? "btn-gold !rounded-full !py-2" : "text-muted-foreground"
            }`}
          >
            {text}
          </button>
        ))}
      </div>

      {/* Business logo */}
      {biz.logo_url && (
        <div className="mt-8 flex justify-center animate-fade-up">
          <img
            src={biz.logo_url}
            alt={`${biz.name} logo`}
            className="h-24 w-24 rounded-full border border-border bg-white object-contain p-2 shadow-sm"
            loading="eager"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* Business name */}
      <h1 className="mt-8 text-center text-4xl text-navy animate-fade-up">{biz.name}</h1>

      <div className="gold-divider mx-auto mt-4" />

      {/* Star rating */}
      <p className="mt-8 text-center font-medium">{t.rate}</p>

      <div className="mt-3 flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((number) => (
          <button
            key={`${number}-${number === stars ? pop : 0}`}
            type="button"
            aria-label={`${number} stars`}
            aria-pressed={number === stars}
            onClick={() => {
              setStars(number);
              setPop((current) => current + 1);
            }}
            className={number === stars ? "animate-star-pop" : ""}
          >
            <Star
              className={`h-10 w-10 transition-colors ${
                number <= stars ? "fill-gold text-gold" : "text-gold/40"
              }`}
            />
          </button>
        ))}
      </div>

      {mode === "prewritten" ? (
        <PrewrittenPicker
          key={lang}
          lang={lang}
          stars={stars}
          reviews={ready.filter((review) => review.language === lang)}
          onUse={(reviewId) => {
            // Counts the use so least-used reviews are shown first next time.
            if (reviewId) void supabase.rpc("record_prewritten_use", { _id: reviewId });
            log("copy");
            log("google_click");
            window.open(biz.google_review_url, "_blank", "noopener,noreferrer");
          }}
        />
      ) : (
        <>
          {/* Review keyword selection */}
          <p className="mt-8 text-center font-medium">{t.pick}</p>

          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {tags.map((tag, index) => {
              const isSelected = selected.includes(tag.id);

              return (
                <button
                  key={tag.id}
                  type="button"
                  data-selected={isSelected}
                  aria-pressed={isSelected}
                  className="chip animate-chip"
                  style={{ animationDelay: `${index * 35}ms` }}
                  onClick={() => toggleTag(tag.id)}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                  {label(tag, lang)}
                </button>
              );
            })}

            {own.map((word) => (
              <button
                key={word}
                type="button"
                data-selected="true"
                className="chip animate-chip"
                onClick={() => setOwn((current) => current.filter((item) => item !== word))}
                aria-label={`Remove ${word}`}
              >
                <Check className="h-3.5 w-3.5" />
                {word}
              </button>
            ))}
          </div>

          {/* Add a custom keyword */}
          <form className="mx-auto mt-3 flex max-w-xs gap-2" onSubmit={addOwnWord}>
            <input
              className="input-ivory !py-2 text-sm"
              placeholder={t.own}
              value={ownInput}
              onChange={(event) => setOwnInput(event.target.value)}
              maxLength={40}
              aria-label={t.own}
            />

            <button type="submit" className="btn-outline !px-3 !py-2" aria-label={t.own}>
              <Plus className="h-4 w-4" />
            </button>
          </form>

          {/* Review length and regeneration */}
          <div className="mt-8 flex items-center justify-between gap-3">
            <div className="grid grid-cols-2 rounded-full bg-muted p-1 text-sm">
              {(["short", "detailed"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setLength(item)}
                  aria-pressed={length === item}
                  className={`rounded-full px-4 py-1.5 transition-all ${
                    length === item ? "bg-card text-navy shadow" : "text-muted-foreground"
                  }`}
                >
                  {t[item]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSeed((current) => current + 1)}
              className="btn-outline !py-1.5 text-sm"
            >
              <RefreshCw className="h-4 w-4" />
              {t.regen}
            </button>
          </div>

          {/* Editable generated review */}
          <label className="mt-4 block text-sm text-muted-foreground">
            {t.draft}
            <textarea
              ref={taRef}
              lang={lang}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              rows={length === "short" ? 4 : 7}
              className="input-ivory mt-2 resize-none text-base leading-relaxed text-ink"
            />
          </label>

          {/* Copy and open Google */}
          <button
            type="button"
            onClick={go}
            disabled={!draft.trim()}
            className="btn-gold mt-5 w-full py-4 text-lg"
          >
            <ExternalLink className="h-5 w-5" />
            {t.cta}
          </button>

          <p className="mt-3 text-center text-sm text-muted-foreground">{t.hint}</p>
        </>
      )}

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

        <p className="py-6 text-center text-xs text-muted-foreground">Turn Feedback Into Growth</p>
      </main>
    </div>
  );
}
