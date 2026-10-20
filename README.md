# Review Spark Qr Flow

Build "ReviewBoost", a premium multi-business tool that helps shops collect Google reviews. React + Supabase (already connected). Build everything below fully working in one pass. Do not add anything else.

DESIGN SYSTEM (follow strictly, use CSS variables/Tailwind tokens):
- Colors: navy #0B1B34, navy-light #13294B, gold #C9A227, gold-light #E6C766, ivory #FAF7F0, text #1A1A1A, muted #6B7280.
- Fonts (Google Fonts): Playfair Display for headings, Inter for body, Noto Sans Devanagari for Hindi/Marathi.
- Cards: rounded-3xl, shadow-[0_10px_40px_rgba(11,27,52,0.08)], thin gold-tinted border. Buttons: gold gradient, hover glow, active:scale-95. Inputs: ivory fill, gold focus ring.
- Motion: fade-up on load, staggered chip entrance, star pop on tap, 250ms ease-out. Respect prefers-reduced-motion.
- Include skeleton loaders, friendly empty states, toast notifications, and a custom 404 page. Consistent on every page.

DATABASE (Supabase, with RLS):
- businesses: id, owner_id, slug (unique), name, google_review_url, is_active (default true), created_at
- tags: id, business_id (null = default word bank), label_en, label_hi, label_mr, sort_order
- events: id, business_id, type ('scan'|'copy'|'google_click'), language, created_at
- user_roles: id, user_id, role ('admin'|'owner') in a SEPARATE table. Create a security definer function has_role(uid, role) and use it in all admin policies. Never store roles on the profile.
Owners edit only their own rows. Public can read active businesses and tags and insert events only. Admins can read/update/delete everything.
Seed default words (EN/HI/MR): Good quality, Fair prices, Friendly staff, Fast service, Wide variety, Clean shop, Trustworthy, Helpful advice, Easy to find, Value for money, Genuine products, Quick delivery.

PAGES:
1. / : premium landing. Navy hero with soft gold glow, serif headline, gold CTA "Get started", 3 feature cards (lucide icons), "How it works" in 3 steps (Scan, Pick words, Post on Google), footer. Add SEO title, meta description, and Open Graph tags.
2. /login : email+password signup and login, friendly error messages, redirect to /dashboard.
3. /dashboard (owner, protected):
   - Onboarding checklist (Add shop details, Choose words, Download QR, Test your page) that ticks off automatically.
   - Shop name, slug (auto-generated from name, validated unique, lowercase letters/numbers/hyphens), Google review link (validate it starts with https://g.page/ or https://search.google.com/ or https://maps.app.goo.gl/ and show a helper note on where to find it).
   - Choose which default words to show, add custom words (EN required, HI/MR optional).
   - QR code for {origin}/r/{slug} with "Download QR" PNG, plus "Download QR card" that exports a printable card (shop name, "Scan to review us", QR, small ReviewBoost footer) in navy and gold.
   - "Preview my page" button, and a copy-link button.
   - Stat cards: scans, copies, Google clicks for last 7 days and 30 days (toggle), plus conversion % (clicks / scans).
4. /admin (admin only, others redirected): totals at top (businesses, scans, copies, clicks). Table of all businesses (name, owner email, slug, scans, copies, clicks, status, created date) with search, sort, activate/deactivate toggle, edit any business, delete with confirm dialog, open public page, and an "Export CSV" button.
5. /r/:slug (public, mobile-first, no login):
   - Segmented language switcher EN | हिंदी | मराठी (remember choice in localStorage, default English).
   - Shop name in serif with gold divider, 1-5 gold stars, tappable word chips (selected = gold fill + check), small input to add own word.
   - Length toggle: Short / Detailed.
   - Generate an editable draft in the selected language from the chosen words and star rating, using 5+ varied natural templates per language with random opener/closer. Draft updates as words change; "Regenerate" button gives a different version. Hindi and Marathi must read like natural native sentences, not literal translations.
   - Full-width gold "Copy and open Google" button: copies text (with fallback if clipboard is blocked), shows a toast, then opens google_review_url in a new tab. Small hint text: "Paste your review on Google and tap Post."
   - Log events: scan on load, copy, google_click (include language).
   - Inactive or missing shops show a polished "Page unavailable" message.

RULES: Customer can always edit the text. Never auto-post. Same flow for every star rating (no hiding low ratings). No rewards or incentives anywhere. Add a short footer line: "Please write an honest review."
Make the first user who signs up with email sarvadnyadhole@gmail.com an admin.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://review-spark-qr-flow.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a5deda6d-2391-4b74-ac6d-91cd8eadb729).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
