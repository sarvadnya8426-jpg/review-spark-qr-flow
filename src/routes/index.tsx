import { createFileRoute, Link } from "@tanstack/react-router";
import { QrCode, Languages, BarChart3, ScanLine, MousePointerClick, Send } from "lucide-react";
import { Logo } from "@/components/brand";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ReviewBoost — Collect more Google reviews for your shop" },
      { name: "description", content: "A QR code that helps your customers write honest Google reviews in English, Hindi or Marathi in seconds." },
      { property: "og:title", content: "ReviewBoost — Collect more Google reviews for your shop" },
      { property: "og:description", content: "Customers scan, pick a few words, and post an honest review on Google. English, हिंदी, मराठी." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: QrCode, title: "One printable QR", text: "Put a beautiful QR card on your counter. Customers scan with any phone camera." },
  { icon: Languages, title: "Three languages", text: "English, हिंदी and मराठी drafts that sound natural, ready to edit." },
  { icon: BarChart3, title: "Clear numbers", text: "See scans, copies and Google clicks for the last 7 or 30 days." },
];
const steps = [
  { icon: ScanLine, title: "Scan", text: "The customer scans your QR code." },
  { icon: MousePointerClick, title: "Pick words", text: "They tap a few words and a star rating. A draft appears." },
  { icon: Send, title: "Post on Google", text: "They edit if they like, copy, and post it on Google." },
];

function Landing() {
  return (
    <div className="min-h-screen">
      <section className="bg-navy-hero relative overflow-hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <Logo light />
          <Link to="/login" className="text-sm text-ivory/80 hover:text-gold-light">Sign in</Link>
        </div>
        <div className="mx-auto max-w-4xl px-6 pb-28 pt-16 text-center">
          <p className="animate-fade-up text-sm uppercase tracking-[0.25em] text-gold-light">For local shops</p>
          <h1 className="animate-fade-up mt-5 text-5xl leading-tight md:text-7xl" style={{ animationDelay: "80ms" }}>
            Turn happy customers into <span className="text-gold-gradient italic">Google reviews</span>
          </h1>
          <p className="animate-fade-up mx-auto mt-6 max-w-xl text-lg text-ivory/75" style={{ animationDelay: "160ms" }}>
            A simple QR code that helps customers write an honest review in their own language — in under a minute.
          </p>
          <div className="animate-fade-up mt-10" style={{ animationDelay: "240ms" }}>
            <Link to="/login" className="btn-gold px-8 py-4 text-lg">Get started</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-14 grid max-w-6xl gap-6 px-6 md:grid-cols-3">
        {features.map((f, i) => (
          <div key={f.title} className="card-premium animate-fade-up p-8" style={{ animationDelay: `${300 + i * 80}ms` }}>
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-light"><f.icon className="h-6 w-6" /></div>
            <h3 className="mt-5 text-xl text-navy">{f.title}</h3>
            <p className="mt-2 text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </section>

      <section className="mx-auto max-w-5xl px-6 py-24">
        <h2 className="text-center text-4xl text-navy">How it works</h2>
        <div className="gold-divider mx-auto mt-4" />
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full btn-gold !p-0 font-serif text-2xl">{i + 1}</div>
              <h3 className="mt-5 flex items-center justify-center gap-2 text-xl text-navy"><s.icon className="h-5 w-5 text-gold" />{s.title}</h3>
              <p className="mt-2 text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-navy-hero">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 md:flex-row">
          <Logo light />
          <p className="text-sm text-ivory/60">Please write an honest review. © {new Date().getFullYear()} ReviewBoost</p>
        </div>
      </footer>
    </div>
  );
}
