<!--
  Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
  mydesignnexus
-->

# Mestri Implementation Plan

## Phase 1 — Foundations, Design System & Credits
- [x] Project initialized with Manus managed MySQL database and Express + React + Vite stack
- [x] `shared/credits.ts`, `DESIGN.md`, `NOTICE`, `client/public/humans.txt`
- [ ] `client/src/styles/tokens.css` (Hi-Vis Workshop light & dark tokens) + fonts + `client/src/motion/tokens.ts`
- [ ] Core UI components (`ModelPlate`, `SafetyGate`, `StepPanel`, `ReadingInput`, `StopBanner`, `PlateCamera`, `VoiceFault`, `ManualViewer`, `AskManual`, `AskSenior`, `PhotoAnnotator`, `PartPicker`, `SignaturePad`, `OfflineChip`, `Credit`, `WhatsAppButton`, `BrowserFrame`, `ExplodedUnit3D`)
- [ ] `scripts/check-credits.ts` and `scripts/lint-design.ts`

## Phase 2 — Database Schema, Shared Domain Engine & Seed Data
- [ ] Drizzle MySQL schema in `drizzle/schema.ts` covering Identity, Library, Trees, Jobs, Parts, Help, Reports, Insights, Sync, System & Videos
- [ ] Shared deterministic fault-tree runner, unit converter, safety gate engine, and grounding checker in `shared/domain.ts`
- [ ] Fixture PDF manuals in `examples/manuals/` and deterministic idempotent seed (`server/seed.ts`) for CoolFix Services (Mysuru) + SunSure Solar Care (isolation tenant) with 7 demo accounts, 5 fictional brands, 40 models, manuals, 18 fault trees, 300 parts, 12 vans, and 900 historical jobs

## Phase 3 — Authentication, RBAC, Multi-Tenant Isolation & REST API (`/api/v1`)
- [ ] Email/password auth (`bcryptjs`), `ms_session` HttpOnly cookie (`SameSite=None; Secure` for Preview compatibility), 5-attempt lockout, 4-digit technician PIN reopen, step-up verification, password reset & invites (demo outbox links)
- [ ] Strict `company_id` tenant scoping and role matrix enforcement
- [ ] Full `/api/v1` REST endpoints: `auth`, `companies`, `team`, `brands`, `models`, `manuals`, `trees`, `safety-gates`, `jobs`, `ask-manual`, `help`, `parts`, `vans`, `reports`, `insights`, `offline`, `sync`, `activity`, `videos`, `admin/*`
- [ ] Real PDF job report & ZIP warranty-claim pack generator (`pdf-lib` + `jszip`)
- [ ] Manus built-in LLM grounded Ask-the-Manual + fault extraction + speech transcription integration

## Phase 4 — Public Pages & Landing Experience
- [ ] `/` Landing page: Hero with SplitText + ExplodedUnit3D → Product Film (`#film`) immediately after hero → 3 problem statements → Pinned Scroll Story → Interactive "Try a sample job" → Safety First → Offline → Learning → FAQ → Contact Us (WhatsApp +91 8861 241984) → Footer with Credit
- [ ] `/safety`, `/guides`, `/login`, `/forgot-password`, `/reset-password/:token`, `/invite/:token`, `/report/:token`, `/privacy`, `/terms`, `/404`

## Phase 5 — Technician PWA (`/t/*`)
- [ ] Offline-first Dexie IndexedDB cache & idempotent sync queue with conflict resolution
- [ ] `/t` Today's jobs + OfflineChip
- [ ] `/t/jobs/:id` Job home, `/identify` (PlateCamera + sample fixtures), `/fault` (VoiceFault in Kannada/Hindi/English + CandidateFaults), `/diagnose` (SafetyGate + StepPanel + ReadingInput + StopBanner), `/manual` (ManualViewer + AskManual), `/parts` (PartPicker + SerialCapture), `/report` (ReportPreview + SignaturePad + send + warranty pack)
- [ ] `/t/help/:requestId`, `/t/van`, `/t/profile` (PIN, language, certifications, About/Credit)

## Phase 6 — Service Console (`/console/*`) & Platform Admin (`/admin/*`)
- [ ] `/console` Today board, `/console/dispatch`, `/console/jobs` & `/console/jobs/:id`, `/console/technicians`, `/console/models`, `/console/manuals` (upload + ingestion review), `/console/trees` (editor + test run + diff + second-person publish), `/console/help` (queue + PhotoAnnotator), `/console/parts`, `/console/vans`, `/console/warranty`, `/console/insights` (FixRanking + tree suggestions), `/console/activity`, `/console/design-system`, `/console/about`, `/console/settings` (reset demo data)
- [ ] `/admin`, `/admin/companies`, `/admin/plans`, `/admin/safety`, `/admin/watermark`, `/admin/system`

## Phase 7 — Product Film (`film/`), Audits & Verification
- [ ] Narrated 100–130s product film (1920×1080 & 720p MP4/WebM + chapter clips + poster + VTT captions & chapters + transcript) using Manus TTS voiceover & soft music bed, with mydesignnexus watermark on every frame and contact outro
- [ ] Automated tests (`vitest`), `check:credits`, `lint:design`, UI & Feature audits (`docs/UI_AUDIT_REPORT.md`, `docs/FEATURE_AUDIT_REPORT.md`, `docs/ACCEPTANCE.md`)
- [ ] Final checkpoint and live verification
