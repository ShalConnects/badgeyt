# YT Thumbnails — What this SaaS is

**YT Thumbnails** (also branded **YT Badges**) helps YouTube creators find high-view videos on a channel and export milestone-badge overlays onto their thumbnails — ready for YouTube Studio (or pushed live via Google OAuth).

**One-liner:** Scan a channel → filter by view threshold → pick a badge → preview → download PNGs / ZIP, or push to YouTube.

**Who it’s for:** Creators and channel managers who want “100K / 1M / 10M views” style badges on hit videos without designing each thumbnail from scratch.

---

## Core idea

1. Paste a channel URL or `@handle` (or use a connected Google channel).
2. Scan uploads and keep videos above a view floor (e.g. 100K, 500K, 1M, 10M).
3. Compose a flat, readable milestone badge (English or Bangla) on the real 1280×720 thumbnail.
4. Export Studio-ready PNGs (single or ZIP), or push updated thumbnails to owned videos.

This is a **focused workflow**, not a general thumbnail editor.

---

## What’s built so far

### Product workflow (`/tool`)

- **4-step wizard:** Channel → Scan → Compose → Done (`ThumbnailWizard`)
- Channel resolve via YouTube Data API (`/api/youtube/channel`)
- Video scan + pagination + view-threshold filter (`/api/youtube/videos`)
- Live preview with badge style, scale, drag/offset, corner presets
- Milestone text from **real view counts** (e.g. `1 MILLION` / Bangla `মিলিয়ন`) — `libs/locales.js`
- Badge styles (SVG, flat/editorial): **seal**, **type stamp**, **ticket**, **soft chip**
- Locales: **English** + **Bangla**
- Single PNG compose (`/api/compose`) and batch ZIP (`/api/export/zip`, up to 150)
- Guest progress saved in `localStorage` (`libs/guest-projects.js`)
- Signed-in projects via Mongo `YtProject` + `/api/projects`

### YouTube connect & push

- Google / YouTube OAuth tokens stored on `User` (access + refresh + channel id/title)
- Push composed thumbnails to **owned** videos only (`/api/youtube/push`, max 20 per request)
- Source-frame cache (memory + `.data/thumb-sources`) so re-compose doesn’t stack badges on an already-badged live thumb

### Marketing & SaaS shell

- Landing page copy tuned to the product (`config/marketing.js`): hero, how-it-works, FAQ, CTA
- Dashboard entry pointing at the milestone-badge tool
- Pricing page + Stripe / Lemon Squeezy checkout + `hasAccess` webhooks
- Auth: NextAuth (Google), optional GitHub, magic link, email/password register
- MongoDB (User, Lead, YtProject), Resend email, SEO (`sitemap` / `robots`), optional Sentry / Redis rate limits
- Centralized branding in `config/app.js` (app name **YT Thumbnails**)

### Supporting assets & docs

- Badge generation prompts for future PNG packs (`public/references/BADGE_PROMPTS.txt`)
- Boilerplate setup notes: `README.md`, `SETUP.md`, `CHANGELOG.md` (generic stack upgrades)
- Unit tests for password, API helpers, and validation schemas

---

## Stack (short)

| Layer | Choice |
|--------|--------|
| App | Next.js 14 (App Router) |
| Auth | NextAuth.js |
| DB | MongoDB + Mongoose |
| Payments | Stripe + Lemon Squeezy |
| Image | Sharp (compose) + SVG badges |
| YouTube | Data API + upload thumbnail |
| Email | Resend |

---

## Status snapshot

| Area | Status |
|------|--------|
| Channel scan + badge compose + PNG/ZIP export | **Working (MVP)** |
| EN / BN milestone copy + flat badge pack | **Working** |
| Guest + authenticated project persistence | **Working** |
| YouTube OAuth push to owned videos | **Implemented** |
| Landing / dashboard / payments / auth shell | **In place** (from ShipFast-style boilerplate) |
| Rich 3D PNG badge asset packs (seal/laurel/etc.) | **Prompted / referenced — not fully wired as asset packs** |
| Polished brand design pass | **Partial** (product works; marketing UI still largely boilerplate layout) |

---

## Likely next steps (not done yet)

- Wire richer badge asset packs (or keep improving SVG styles)
- Tighten marketing/design to match the product (less generic boilerplate look)
- Gate paid limits (scan size, ZIP size, push quota) behind `hasAccess`
- Harden YouTube quota, error UX, and production env docs specific to this product
- Align FAQ/marketing copy with live push (FAQ still mentions download-only in places)

---

*This file is the product-oriented overview. For boilerplate/setup history, see `CHANGELOG.md` and `SETUP.md`.*
