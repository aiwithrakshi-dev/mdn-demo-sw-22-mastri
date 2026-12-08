# Mestri — Acceptance Checklist

- [x] Product name `Mestri (ಮೇಸ್ತ್ರಿ)` centralized in `shared/credits.ts`.
- [x] All attribution, source headers, bundle banner, `X-Built-By`, `NOTICE`, `/humans.txt`, WhatsApp `+91 8861 241984`, and film watermarks verified via `pnpm check:credits`.
- [x] Hi-Vis Workshop theme (light default + dark mode), tokens, typography, Living Style Guide, and placement rules verified via `pnpm lint:design`.
- [x] 29-table MySQL schema migrated via Drizzle (`pnpm db:push`) and seeded deterministically for CoolFix Services (Mysuru) and SunSure Solar Care (Bengaluru).
- [x] Offline-capable Technician PWA (`/t/*`) with Dexie IndexedDB, safety gates, multimeter input, grounded Ask-the-Manual, Ask-a-Senior, signature pad, and PDF/ZIP export.
- [x] Service Company Console (`/console/*`) with dispatch, van stock, two-person fault-tree approval, escalations, and Platform Admin (`/admin`).
- [x] Narrated 120s product film (`1080p`, `720p`, `WebM`, poster, VTT captions, 7 `/guides` chapter clips) embedded immediately after `#hero` on `/`.
- [x] Zero TypeScript errors (`pnpm check`), 10/10 Vitest unit tests passing (`pnpm test`), production build passing (`pnpm build`).
