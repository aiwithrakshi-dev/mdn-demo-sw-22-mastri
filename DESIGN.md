<!--
  Mestri · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
  mydesignnexus
-->

# Mestri Design System — "Hi-Vis Workshop"

## 1. Philosophy
Built for a technician on a sun-baked terrace at 2 pm: high contrast, large type, glove-friendly touch targets (56 × 56 px minimum in the technician app, 64 px primary action bar), black ink on crisp white, and hi-vis yellow (`#FFC21A`) reserved for the single next action. Hazard stripes (`#0D0E0F` + `#FFC21A`) are strictly reserved for non-skippable safety gates. The web console uses the exact same tokens at desk density. Light is the default theme (sunlight legibility); Dark is a full first-class theme for basements and night calls.

No surface gradients, glassmorphism, neon, purple accents, cartoon mascots, emoji icons, or stock photos.

## 2. Colour Tokens (`client/src/styles/tokens.css`)

| Token | Light (default) | Dark | Use |
|---|---|---|---|
| `--bg` | `#F5F5F2` | `#0E0F10` | App background |
| `--surface` | `#FFFFFF` | `#17191B` | Cards, step panels |
| `--surface-2` | `#E9E9E4` | `#212427` | Hover, inputs at rest, subtle stripes |
| `--line` | `#CFCFC8` | `#33373B` | Hairlines (stronger than usual for sunlight) |
| `--ink` | `#0D0E0F` | `#F2F2EE` | Primary text |
| `--ink-2` | `#4A4D50` | `#B3B6B8` | Secondary text |
| `--primary` | `#FFC21A` | `#FFC21A` | The next action (buttons, current step marker) |
| `--on-primary` | `#0D0E0F` | `#0D0E0F` | Text on primary |
| `--link` | `#1F4FB8` | `#8DB2FF` | Links, manual page references |
| `--pass` | `#16794A` | `#4FD18F` | In range, passed, fixed |
| `--out` | `#C2410C` | `#FB923C` | Out of range, needs attention |
| `--stop` | `#B42318` | `#F47067` | Danger signs, stop, destructive actions |
| `--hazard` | `#0D0E0F` | `#0D0E0F` | Stripes with `--primary` on safety gates only |

## 3. Typography
- **Barlow** (400, 500, 600, 700) — Interface & body
- **Barlow Condensed** (600, 700) — Step titles, measured readings, industrial labels
- **Red Hat Mono** (400, 500) — Model numbers, serials, error codes
- **Noto Sans Kannada** & **Noto Sans Devanagari** (400–700) — Multilingual technician scripts

| Scale | Size / Line-height | Weight | Use |
|---|---|---|---|
| `display` | `clamp(40px, 5vw, 64px)` / `1.06` | 700 | Landing hero only |
| `h1` | `28px / 34px` | 700 | Page titles |
| `h2` | `20px / 28px` | 600 | Section titles |
| `step` | `26px / 32px` | 700 Condensed | Current diagnostic step instruction |
| `reading` | `44px / 48px` | 700 Condensed, tabular-nums | Measured multimeter/pressure value |
| `body` | `17px / 26px` | 400 | Default text (18/28 for Kannada & Hindi) |
| `body-sm` | `14px / 20px` | 400 | Tables, metadata, credits |
| `label` | `13px / 18px` | 600 | Labels, pills (sentence case) |
| `code` | `15px / 22px` | 500 Mono | Model, serial, error codes |

## 4. Layout, Space & Shape
- Spacing tokens: `4, 8, 12, 16, 20, 24, 32, 40, 56, 80` px.
- Radii: `6px` (inputs, pills), `10px` (buttons, cards), `16px` (dialogs, phone & browser frames).
- Shadows: `shadow-1` (popovers), `shadow-2` (dialogs, frames).
- **Rating-plate motif**: Model cards feature four corner rivets and a crisp border.
- **Logo**: Hex nut with a checkmark through its centre.
- **Hazard stripes**: Strictly reserved for `SafetyGate`.

## 5. Motion (GSAP)
- Tokens in `client/src/motion/tokens.ts`: `xs: 0.1s`, `sm: 0.18s`, `md: 0.3s`, `lg: 0.5s`, `hero: 0.9s`.
- Eases: `power3.out` (enter), `power2.in` (exit).
- Technician app animations never exceed `0.3s`. `SafetyGate` and `StopBanner` never animate beyond entrance.
- `prefers-reduced-motion` makes transitions instant.

## 6. 3D System (React Three Fiber)
- Only on Landing Hero and Console Sign-In side panel.
- "The Exploded Unit": low-poly split-AC outdoor unit separating into casing, fan, compressor, PCB, and capacitor (glowing hi-vis yellow as the likely fault), then reassembling with a pass-green check.
- WebGL fallback poster for reduced motion or low-memory devices.

## 7. Credits & Contact
- Source of truth: `shared/credits.ts`.
- Visible on all public pages, console sidebar/about, report PDFs, and every frame of the product film.
- Never placed on technician active job screens or inside customer messages.
