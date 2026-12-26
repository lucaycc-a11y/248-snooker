# AGENTS.md

## Stack
- Next.js 14 App Router, TypeScript strict, Tailwind
- Supabase (Postgres + Auth + Storage), Stripe, Resend
- next-intl (4 locales: zh-HK default, zh-CN, en, ja)

## Constraints
- Never use `any`. Use `unknown` + type guards.
- Price/booking-time/tier logic lives only in `config` table — never hardcode.
- All server-side Supabase clients must use `createRouteHandlerClient({ cookies })`,
  never a bare anon-key `createClient()` — this has caused silent 401s before.
- CMS text uses `data-cms-key` attributes — never hardcode user-facing strings.

## Naming
- Files: kebab-case. Components: PascalCase. Hooks: use* prefix.

## Working style
- Follow the `karpathy-guidelines` and `efficient-engineering` skills for every
  non-trivial task, without being asked.

## Release rules (every push to `main`)
1. **New version.** Add an `app_versions` migration with the next patch number
   (e.g. `supabase/migrations/<timestamp>_app_version_8_1_33.sql`), listing what
   was added, changed and removed. One version can cover several commits.
2. **Update the admin guide** in `docs/website-guide/` as `README.md` there says:
   `content.py` (`SITE_VERSION`, `UPDATED`, `GUIDE_VERSION`, `WHATS_NEW`, changed
   pages and badges), `version-status.json`, `parts.py`, then `python3 build.py`
   and look through the PDF before committing it.
3. **Big UI change = new screenshots.** Retake the changed pages with
   `capture.py` against the local demo server (demo data only, never a real
   database). iPad screens are retaken in the iOS Simulator.
4. **New or big changes ship as beta.** Gate them in code so only admins see
   them (`useIsAdmin`, or `useIsSuperAdmin` for redesign previews), and list the
   version under `beta` in `version-status.json`. Move it to `public` only when
   the owner says so.
5. Work from another agent that reached `main` without a version goes into the
   next version.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
