<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Data access goes through the browser client with RLS; admin-only cross-user reads use security-definer SQL functions guarded by has_role. Why: no server secrets needed and policies stay the single source of truth.
- Business contact validation lives in src/lib/business-details.ts with matching database validation triggers; Maps links are separate from review destinations. Why: validate browser and direct writes without changing legacy review links.
- Review draft templates and validation rules live in src/lib/review.ts (pure, tested in src/test/review.test.ts). Why: keeps the public page logic testable.
- Pre-written reviews live in a separate RLS-protected table; active-business visitors and the business owner can read, but only admins can write. Why: database permissions must enforce admin-only review editing on every access path.
- Pre-written reviews live in a separate RLS-protected table; active-business visitors and the business owner can read, but only admins can write. Why: database permissions must enforce admin-only review editing on every access path.
- Contact links and plan helpers live in src/lib/contact.ts; plan columns are protected by a DB trigger so only admins can change them. Why: one place to edit contacts, owners can't self-upgrade.

- Private owner/admin panel presentation is scoped under `.dashboard-theme`, including portalled dialogs, in the dashboard stylesheet; AppHeader is private-panel navigation. Why: dashboard changes must not restyle public pages.
- Keep the splash as initial root-shell HTML with inline scoped CSS and ScriptOnce scripts; its bundled definitions live in src/lib/landing-splash.ts, and scripts modify only HTML classes with hydration suppression. Why: it paints before React loads, preserves exact supplied SVG shapes, and remains hidden outside the homepage without hydration mismatches.
