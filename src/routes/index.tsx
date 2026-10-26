
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  QrCode,
  Languages,
  BarChart3,
  ScanLine,
  MousePointerClick,
  Send,
  Menu,
  X,
  RefreshCw,
  Check,
  MessageCircle,
  Mail,
  Star,
  ArrowUp,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { LandingSplash } from "@/components/landing-splash";
import AuthButton from "@/components/AuthButton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { generateReview, type Lang } from "@/lib/review";
import { CONTACT } from "@/lib/contact";
import { qrDataUrl } from "@/lib/qr";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Review Spark — Collect more Google reviews for your shop" },
      {
        name: "description",
        content:
          "A QR code that helps your customers write honest Google reviews in English, Hindi or Marathi in seconds.",
      },
      {
        property: "og:title",
        content: "Review Spark — Collect more Google reviews for your shop",
      },
      {
        property: "og:description",
        content:
          "Customers scan, pick a few words, and post an honest review on Google. English, हिंदी, मराठी.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Poppins:wght@700&display=swap" }],
  }),
  component: Landing,
});

const features = [
  {
    icon: QrCode,
    title: "One printable QR",
    text: "Put a beautiful QR card on your counter. Customers scan with any phone camera.",
  },
  {
    icon: Languages,
    title: "Three languages",
    text: "English, हिंदी and मराठी drafts that sound natural, ready to edit.",
  },
  {
    icon: BarChart3,
    title: "Clear numbers",
    text: "See scans, copies and Google clicks for the last 7 or 30 days.",
  },
];

const steps = [
  {
    icon: ScanLine,
    title: "Scan",
    text: "The customer scans your QR code.",
  },
  {
    icon: MousePointerClick,
    title: "Pick words",
    text: "They tap a few words and a star rating. A draft appears.",
  },
  {
    icon: Send,
    title: "Post on Google",
    text: "They edit if they like, copy, and post it on Google.",
  },
];

const nav = [
  ["how", "How it works"],
  ["demo", "Try it"],
  ["pricing", "Pricing"],
  ["faq", "FAQ"],
] as const;

const demoWords: Record<Lang, string>[] = [
  { en: "Good quality", hi: "अच्छी क्वालिटी", mr: "चांगली गुणवत्ता" },
  { en: "Fair prices", hi: "सही दाम", mr: "योग्य किंमत" },
  { en: "Friendly staff", hi: "मिलनसार स्टाफ", mr: "मनमिळाऊ कर्मचारी" },
  { en: "Fast service", hi: "तेज़ सर्विस", mr: "जलद सेवा" },
  { en: "Wide variety", hi: "बहुत सारी वैरायटी", mr: "भरपूर व्हरायटी" },
  { en: "Clean shop", hi: "साफ़ दुकान", mr: "स्वच्छ दुकान" },
];

const plans = [
  {
    name: "Free Trial",
    price: "₹0",
    per: "7 days",
    featured: false,
    badge: null,
    cta: "Start free trial",
    mobileFirst: false,
  },
  {
    name: "Basic",
    price: "₹299",
    per: "/month",
    featured: true,
    badge: "Most popular",
    cta: "Choose Basic",
    mobileFirst: true,
  },
  {
    name: "Yearly",
    price: "₹2,499",
    per: "/year",
    featured: false,
    badge: "1 month free",
    cta: "Choose Yearly",
    mobileFirst: false,
  },
];

const planIncludes = [
  "QR review page",
  "3 languages",
  "Owner dashboard",
  "Support",
];

const faqs = [
  [
    "Is it allowed by Google?",
    "Yes. Google allows businesses to ask customers for reviews. With Review Spark, the customer always writes the review themselves: they pick a few words to get a starting draft, can edit every word, and post it on Google from their own account. We never post reviews for anyone, never offer rewards, and the flow is the same for every star rating.",
  ],
  [
    "Can customers edit the text?",
    "Always. The draft is only a starting point. Customers can change every word before copying it, and they post it on Google themselves.",
  ],
  [
    "Do I need an app?",
    "No. Customers scan the QR code with their normal phone camera and the page opens in the browser. You manage everything from a website dashboard.",
  ],
  [
    "Which languages?",
    "English, हिंदी (Hindi) and मराठी (Marathi). Customers can switch any time on the review page.",
  ],
  [
    "Can I cancel anytime?",
    "Yes. There is no lock-in. Just message us on WhatsApp or email and we'll take care of it.",
  ],
] as const;

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");

    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => (e.dataset["shown"] = "true"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            (en.target as HTMLElement).dataset["shown"] = "true";
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.12 },
    );

    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

function Landing() {
  useReveal();

  const [open, setOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setPastHero(!entry.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 150);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <LandingSplash />
      <header className="nav-solid sticky top-0 z-40">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Logo light />

          <nav className="hidden items-center gap-7 text-sm text-ivory/80 md:flex">
            {nav.map(([id, l]) => (
              <a
                key={id}
                href={`#${id}`}
                className="hover:text-gold-light"
              >
                {l}
              </a>
            ))}

            <AuthButton />

            {!user && (
              <Link to="/login" className="btn-gold !px-5 !py-2">
                Get started
              </Link>
            )}
          </nav>

          <button
            className="text-ivory md:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {open && (
          <nav className="flex flex-col gap-1 px-6 pb-5 text-ivory md:hidden">
            {nav.map(([id, l]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 hover:bg-ivory/10"
              >
                {l}
              </a>
            ))}

            <div className="px-3 py-3">
              <AuthButton />
            </div>
          </nav>
        )}
      </header>

      <section
        ref={heroRef}
        className="bg-navy-hero relative -mt-[73px] overflow-hidden pt-[73px]"
      >
        <div className="hero-glow" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-12 md:pb-28 md:pt-20 lg:grid-cols-2">
          <div className="text-center lg:text-left">
            <p className="animate-fade-up text-sm uppercase tracking-[0.25em] text-gold-light">
              For local shops
            </p>

            <h1
              className="animate-fade-up mt-5 text-4xl leading-tight md:text-6xl lg:text-7xl"
              style={{ animationDelay: "80ms" }}
            >
              Turn happy customers into{" "}
              <span className="text-gold-gradient italic">Google</span> reviews
            </h1>

            <p
              className="animate-fade-up mx-auto mt-6 max-w-xl text-base text-ivory/75 md:text-lg lg:mx-0"
              style={{ animationDelay: "160ms" }}
            >
              Branded QR codes with editable review suggestions that make
              Google reviews easy to write. Track every scan from one
              dashboard.
            </p>

            <div
              className="animate-fade-up mt-8 flex flex-wrap justify-center gap-3 md:mt-10 lg:justify-start"
              style={{ animationDelay: "240ms" }}
            >
              <Link to="/login" className="btn-gold px-8 py-4 text-lg">
                Get started
              </Link>

              <a
                href="#demo"
                className="inline-flex items-center rounded-full border border-gold/50 px-8 py-4 text-lg text-ivory transition hover:bg-ivory/10"
              >
                Try it live
              </a>
            </div>
          </div>

          <HeroVisual />
        </div>
      </section>

      <section className="mx-auto -mt-8 grid max-w-6xl gap-4 px-6 md:-mt-14 md:grid-cols-3 md:gap-6">
        {features.map((f, i) => (
          <div
            key={f.title}
            className="card-premium reveal hover-lift relative flex items-start gap-4 p-5 md:block md:p-8"
            style={{ transitionDelay: `${i * 90}ms` }}
          >
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-navy text-gold-light">
              <f.icon className="h-6 w-6" />
            </div>

            <div className="min-w-0">
              <h3 className="text-xl text-navy md:mt-5">{f.title}</h3>
              <p className="mt-1 text-muted-foreground md:mt-2">{f.text}</p>
            </div>
          </div>
        ))}
      </section>

      <Demo />

      <section
        id="how"
        className="mx-auto max-w-5xl scroll-mt-24 px-6 py-12 md:py-24"
      >
        <h2 className="reveal text-center text-4xl text-navy">
          How it works
        </h2>

        <div className="gold-divider mx-auto mt-4" />

        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {steps.map((s, i) => (
            <div
              key={s.title}
              className="reveal hover-lift rounded-3xl p-4 text-center"
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full btn-gold !p-0 font-serif text-2xl">
                {i + 1}
              </div>

              <h3 className="mt-5 text-xl text-navy">{s.title}</h3>

              <p className="mt-2 text-ink/70">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <Pricing />

      <section
        id="faq"
        className="mx-auto max-w-3xl scroll-mt-24 px-6 py-12 md:py-24"
      >
        <h2 className="reveal text-center text-4xl text-navy">Questions</h2>
        <div className="gold-divider mx-auto mt-4" />

        <Accordion
          type="single"
          collapsible
          className="card-premium reveal mt-10 px-6"
        >
          {faqs.map(([q, a], i) => (
            <AccordionItem
              key={q}
              value={`q${i}`}
              className="border-border last:border-0"
            >
              <AccordionTrigger className="text-left font-serif text-lg text-navy hover:no-underline">
                {q}
              </AccordionTrigger>

              <AccordionContent className="text-base text-muted-foreground">
                {a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section
        id="contact"
        className="mx-auto max-w-4xl scroll-mt-24 px-6 pb-12 md:pb-24"
      >
        <h2 className="reveal text-center text-4xl text-navy">Contact us</h2>
        <div className="gold-divider mx-auto mt-4" />

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <a
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="card-premium reveal hover-lift block p-8"
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-light">
              <MessageCircle className="h-6 w-6" />
            </div>

            <h3 className="mt-5 text-xl text-navy">WhatsApp</h3>

            <p className="mt-1 font-semibold text-navy">
              {CONTACT.whatsappDisplay}
            </p>

            <p className="mt-2 text-muted-foreground">
              Chat with us for plans, setup help or questions.
            </p>
          </a>

          <a
            href={CONTACT.email}
            className="card-premium reveal hover-lift block p-8"
            style={{ transitionDelay: "90ms" }}
          >
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-light">
              <Mail className="h-6 w-6" />
            </div>

            <h3 className="mt-5 text-xl text-navy">Email</h3>

            <p className="mt-2 break-all text-muted-foreground">
              {CONTACT.emailAddress}
            </p>
          </a>
        </div>
      </section>

      <section className="px-6 pb-12 md:pb-24">
        <div className="bg-navy-hero reveal relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] px-8 py-16 text-center">
          <div className="hero-glow" aria-hidden />

          <h2 className="relative text-4xl md:text-5xl">
            Start collecting{" "}
            <span className="text-gold-gradient italic">honest</span> reviews
            today
          </h2>

          <p className="relative mx-auto mt-4 max-w-lg text-ivory/75">
            Set up your shop in minutes. 7 days free, no card needed.
          </p>

          <Link
            to="/login"
            className="btn-gold relative mt-8 px-8 py-4 text-lg"
          >
            Start free trial
          </Link>
        </div>
      </section>

      <footer className="bg-navy-hero">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 md:flex-row">
          <Logo light />

          <p className="text-center text-sm text-ivory/60">
            Turn Feedback Into Growth ·{" "}
            <a href={CONTACT.email} className="hover:text-gold-light">
              {CONTACT.emailAddress}
            </a>{" "}
            · © {new Date().getFullYear()} Review Spark
          </p>
        </div>
      </footer>

      {pastHero && (
        <div
          className="nav-solid fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t px-4 pt-3 md:hidden"
          style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
        >
          <Link to="/login" className="btn-gold flex-1 !py-3">
            Get started
          </Link>

          <a
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#25D366] text-white transition hover:bg-[#1DA851]"
          >
            <MessageCircle className="h-5 w-5" />
          </a>
        </div>
      )}

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed bottom-6 right-5 z-50 hidden h-12 w-12 place-items-center rounded-full bg-[#0B1B34]/70 text-white opacity-80 shadow-lg backdrop-blur-sm transition-all duration-300 hover:bg-[#C9A227]/90 hover:opacity-100 md:grid"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

function HeroVisual() {
  const [qr, setQr] = useState("");

  useEffect(() => {
    qrDataUrl(`${window.location.origin}/`, 320)
      .then(setQr)
      .catch(() => {});
  }, []);

  return (
    <div
      className="animate-fade-up relative mx-auto hidden w-full max-w-sm lg:block"
      style={{ animationDelay: "200ms" }}
    >
      <div className="card-premium rotate-2 p-6 text-center">
        <p className="font-serif text-2xl text-navy">Sharma General Store</p>
        <div className="gold-divider mx-auto mt-3" />

        <div className="mx-auto mt-4 flex w-fit gap-1 text-gold">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} className="h-5 w-5 fill-current" />
          ))}
        </div>

        {qr ? (
          <img
            src={qr}
            alt="Sample review QR code"
            className="mx-auto mt-5 h-44 w-44 rounded-xl border border-border"
          />
        ) : (
          <div className="mx-auto mt-5 h-44 w-44 rounded-xl bg-muted" />
        )}

        <p className="mt-4 font-semibold text-navy">Scan to review us</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Turn Feedback Into Growth
        </p>
        <p className="mt-3 border-t border-border pt-3 text-xs font-medium text-navy/70">
          Powered by Review Spark
        </p>
      </div>
    </div>
  );
}

function Demo() {
  const [lang, setLang] = useState<Lang>("en");
  const [sel, setSel] = useState<number[]>([0, 2, 3]);
  const [seed, setSeed] = useState(1);
  const ref = useRef<HTMLParagraphElement>(null);

  const draft = generateReview({
    lang,
    shop:
      lang === "en"
        ? "Sharma General Store"
        : lang === "hi"
          ? "शर्मा जनरल स्टोर"
          : "शर्मा जनरल स्टोअर",
    words: sel.map((i) => demoWords[i]![lang]),
    stars: 5,
    length: "short",
    seed,
  }).replace(/\s*💯/g, "");

  const toggle = (i: number) =>
    setSel(
      sel.includes(i)
        ? sel.filter((x) => x !== i)
        : sel.length >= 4
          ? sel
          : [...sel, i],
    );

  return (
    <section id="demo" className="scroll-mt-24 bg-muted/50 px-6 py-12 md:py-24">
      <div className="mx-auto max-w-3xl">
        <h2 className="reveal text-center text-4xl text-navy">Try it live</h2>
        <div className="gold-divider mx-auto mt-4" />

        <p className="reveal mt-4 text-center text-muted-foreground">
          This is what your customers see. Tap 3 to 4 words.
        </p>

        <div className="card-premium reveal mt-10 p-6 md:p-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1 text-gold">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-5 w-5 fill-current" />
              ))}
            </div>

            <div className="shrink-0 whitespace-nowrap rounded-full bg-muted p-1 text-sm">
              {(["en", "hi", "mr"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  lang={l}
                  className={`rounded-full px-3 py-1.5 transition-all ${
                    lang === l
                      ? "bg-card text-navy shadow"
                      : "text-muted-foreground"
                  }`}
                >
                  {l === "en" ? "EN" : l === "hi" ? "हिंदी" : "मराठी"}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2" lang={lang}>
            {demoWords.map((w, i) => (
              <button
                key={w.en}
                className="chip"
                data-selected={sel.includes(i)}
                onClick={() => toggle(i)}
              >
                {sel.includes(i) && <Check className="h-3.5 w-3.5" />}
                {w[lang]}
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-border bg-ivory p-4">
            <p ref={ref} lang={lang} className="min-h-16 text-ink">
              {draft}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Demo only — customers always edit and post themselves.
            </p>

            <button className="btn-outline" onClick={() => setSeed(seed + 1)}>
              <RefreshCw className="h-4 w-4" />
              Regenerate
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section
      id="pricing"
      className="mx-auto max-w-6xl scroll-mt-24 px-6 py-12 md:py-24"
    >
      <h2 className="reveal text-center text-4xl text-navy">Simple pricing</h2>
      <div className="gold-divider mx-auto mt-4" />

      <div className="mt-14 grid items-center gap-6 md:grid-cols-3">
        {plans.map((p, i) => (
          <div
            key={p.name}
            className={`card-premium reveal hover-lift relative p-8 ${
              p.featured ? "border-2 !border-gold md:scale-105 md:py-10" : ""
            } ${p.mobileFirst ? "order-first md:order-none" : ""}`}
            style={{ transitionDelay: `${i * 90}ms` }}
          >
            {p.featured && (
              <span className="btn-gold absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap !rounded-full !px-4 !py-1 text-xs">
                {p.badge}
              </span>
            )}

            {!p.featured && p.badge && (
              <span className="absolute right-5 top-5 rounded-full bg-navy px-3 py-1 text-xs font-semibold text-gold-light">
                {p.badge}
              </span>
            )}

            <h3 className="text-xl text-navy">{p.name}</h3>

            <p className="mt-4">
              <span className="font-serif text-5xl text-navy">{p.price}</span>{" "}
              <span className="text-muted-foreground">{p.per}</span>
            </p>

            <ul className="mt-6 space-y-2">
              {planIncludes.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-gold" />
                  {f}
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <Link
                to="/login"
                className={`${p.featured ? "btn-gold" : "btn-outline"} w-full`}
              >
                {p.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 text-center">
        <a
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 font-medium text-navy underline decoration-gold decoration-2 underline-offset-4 transition hover:text-gold"
        >
          <MessageCircle className="h-4 w-4" />
          Questions? Chat on WhatsApp
        </a>
      </div>
    </section>
  );
}
