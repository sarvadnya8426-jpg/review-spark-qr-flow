import { useState } from "react";
import { Copy, Quote } from "lucide-react";
import { toast } from "sonner";
import { pickReviews } from "@/lib/prewritten";
import type { Lang } from "@/lib/review";

const UI = {
  en: {
    title: "Tap a review to copy it and open Google",
    more: "New reviews",
    own: "Write my own",
    back: "Show ready reviews",
    cta: "Copy and open Google",
    note: "Share only your real experience. You can edit the text on Google and choose your own rating.",
    copied: "Review copied! Paste it on Google.",
    failed: "Couldn't copy automatically. Please copy the text yourself.",
  },
  hi: {
    title: "रिव्यू पर टैप करें, वह कॉपी होगा और Google खुलेगा",
    more: "नए रिव्यू",
    own: "खुद लिखें",
    back: "तैयार रिव्यू दिखाएँ",
    cta: "कॉपी करें और Google खोलें",
    note: "सिर्फ़ अपना असली अनुभव लिखें। आप Google पर टेक्स्ट बदल सकते हैं और अपनी रेटिंग चुन सकते हैं।",
    copied: "रिव्यू कॉपी हो गया! Google पर पेस्ट करें।",
    failed: "अपने आप कॉपी नहीं हुआ। कृपया टेक्स्ट खुद कॉपी करें।",
  },
  mr: {
    title: "रिव्ह्यूवर टॅप करा, तो कॉपी होईल आणि Google उघडेल",
    more: "नवीन रिव्ह्यू",
    own: "स्वतः लिहा",
    back: "तयार रिव्ह्यू दाखवा",
    cta: "कॉपी करा आणि Google उघडा",
    note: "फक्त तुमचा खरा अनुभव लिहा. तुम्ही Google वर मजकूर बदलू शकता आणि तुमचं रेटिंग निवडू शकता.",
    copied: "रिव्ह्यू कॉपी झाला! Google वर पेस्ट करा.",
    failed: "आपोआप कॉपी झालं नाही. कृपया मजकूर स्वतः कॉपी करा.",
  },
} as const;

function copy(text: string): boolean {
  let copied = false;
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  try {
    area.select();
    copied = document.execCommand("copy");
  } catch {
    // Clipboard API below.
  }
  area.remove();
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(text).catch(() => {});
    copied = true;
  }
  return copied;
}

type Review = { id: string; body: string; use_count?: number };

/** Parent sets key={language} so the selection resets on a language change. */
export function PrewrittenPicker({
  lang,
  stars = 5,
  reviews,
  onUse,
}: {
  lang: Lang;
  stars?: number;
  reviews: Review[];
  onUse: (reviewId?: string) => void;
}) {
  const t = UI[lang];
  const [shown, setShown] = useState(() => pickReviews(reviews));
  const [writing, setWriting] = useState<boolean | null>(null);
  const [own, setOwn] = useState("");
  // Ready reviews are positive, so lower ratings start with an empty box.
  const wantsOwn = writing ?? stars <= 3;
  const showBox = wantsOwn || reviews.length === 0;

  function use(text: string, reviewId?: string) {
    if (copy(text)) toast.success(t.copied);
    else toast.error(t.failed);
    onUse(reviewId);
  }

  return (
    <div className="mt-8">
      {showBox ? (
        <>
          <textarea
            className="input-ivory resize-none text-base text-ink"
            rows={5}
            lang={lang}
            aria-label={t.own}
            placeholder={t.own}
            value={own}
            onChange={(event) => setOwn(event.target.value)}
          />
          <button
            type="button"
            className="btn-gold mt-4 w-full py-4 text-lg"
            disabled={!own.trim()}
            onClick={() => use(own.trim())}
          >
            {t.cta}
          </button>
        </>
      ) : (
        <>
          <p className="text-center font-medium">{t.title}</p>
          <div className="mt-4 space-y-3">
            {shown.map((review) => (
              <button
                key={review.id}
                type="button"
                lang={lang}
                onClick={() => use(review.body, review.id)}
                className="group relative block w-full overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-br from-white to-ivory py-4 pl-6 pr-4 text-left shadow-[0_6px_20px_-10px_rgba(11,27,52,0.35)] transition duration-200 hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_12px_28px_-12px_rgba(201,162,39,0.7)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/40 active:translate-y-0 active:scale-[0.99]"
              >
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-gold-light to-gold"
                />
                <Quote aria-hidden className="mb-1 h-5 w-5 text-gold" />
                <span className="block text-[15px] font-medium leading-relaxed text-navy">
                  {review.body}
                </span>
                <span className="mt-3 flex items-center gap-1.5 border-t border-gold/25 pt-2.5 text-xs font-semibold text-[#8a6d10]">
                  <Copy aria-hidden className="h-3.5 w-3.5" />
                  {t.cta}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {!showBox && reviews.length > shown.length && (
          <button
            type="button"
            className="btn-outline !py-2 text-sm"
            onClick={() => setShown(pickReviews(reviews, shown))}
          >
            {t.more}
          </button>
        )}
        {reviews.length > 0 && (
          <button
            type="button"
            className="btn-outline !py-2 text-sm"
            onClick={() => setWriting(!wantsOwn)}
          >
            {wantsOwn ? t.back : t.own}
          </button>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">{t.note}</p>
    </div>
  );
}
