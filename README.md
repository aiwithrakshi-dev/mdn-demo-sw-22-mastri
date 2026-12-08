# Mastri

**MDN-DEMO-SW-22** · demo project by [MyDesignNexus](https://github.com/aiwithrakshi-dev)

| | |
|---|---|
| Demo number | MDN-DEMO-SW-22 |
| Live demo | https://mestri-hkufk2s6.manus.space/ |
| Prompt | https://drive.google.com/file/d/1YylDJHddUts4c8IbTsBQAVAq62syWE-4/view?usp=sharing |
| Source archive | https://drive.google.com/file/d/1EH725zB-q6DUtR4kemaerP8p0g1EBEO7/view?usp=sharing |
| Platform | manus.im |
| Developer | Rakshith |
| Licence | [MIT](LICENSE) |

---

# Mestri (ಮೇಸ್ತ್ರಿ) — Field Technician Copilot

**Design & developed by [mydesignnexus](https://www.mydesignnexus.in/)** · **WhatsApp Contact:** [+91 8861 241984](https://wa.me/918861241984)

Mestri is an offline-capable field technician copilot and service company operations console built for AC, appliance, solar, and EV service teams. It grounds every diagnostic step, multimeter measurement range, and safety gate in the company's own service manuals.

## Key Capabilities

- **Technician PWA (`/t/*`)**: Offline-first IndexedDB storage (Dexie), rating-plate model lookup, multilingual fault intake (English, Kannada `ಕನ್ನಡ`, Hindi `हिन्दी`), non-skippable safety gates, guided fault trees with multimeter range evaluation and unit conversion, grounded Ask-the-Manual with page citations, instant stop-condition escalation, one-tap Ask a Senior with photo annotation, van stock parts tracking, digital customer signature pad, and offline PDF report & ZIP warranty claim pack generation.
- **Service Company Console (`/console/*`)**: Multi-tenant workspace (`company_id` enforced on every query), live dispatch board, team & certifications manager (including EV HV certification gating), manual library, fault-tree editor with mandatory two-person publishing approval, van inventory, Escalations inbox, Fix Insights, Living Style Guide (`/console/design-system`), and audit logs.
- **Platform Admin (`/admin`)**: Tenant onboarding, platform overview, and cross-company health.
- **Public Site (`/`, `/safety`, `/guides`, `/report/:token`, `/privacy`, `/terms`)**: 3D exploded AC unit hero, immediate narrated 2-minute product film (`#film`), interactive sample job, chapter clip guides, and signed customer report viewer.

## Demo Accounts (Password: `Demo@12345`, Tech PIN: `2468`)

| Role | Company | Email |
| :--- | :--- | :--- |
| Company Admin | CoolFix Services (Mysuru) | `admin@coolfix.demo` |
| Senior Tech | CoolFix Services (Mysuru) | `senior@coolfix.demo` |
| Field Tech | CoolFix Services (Mysuru) | `tech@coolfix.demo` |
| Dispatcher | CoolFix Services (Mysuru) | `dispatch@coolfix.demo` |
| Company Admin | SunSure Solar Care (Bengaluru) | `admin@sunsure.demo` |
| Field Tech | SunSure Solar Care (Bengaluru) | `tech@sunsure.demo` |
| Platform Admin | Mestri Platform | `platform@mestri.demo` |

## Scripts

```bash
pnpm dev            # Start Express + Vite dev server on port 3000
pnpm build          # Production build (client + server)
pnpm check          # TypeScript typecheck
pnpm test           # Run Vitest domain & security suite
pnpm check:credits  # Verify mydesignnexus attribution, headers, and clean tech screens
pnpm lint:design    # Verify Hi-Vis Workshop tokens, hazard-stripe & 3D placement rules
pnpm seed           # Idempotently seed CoolFix Services & SunSure Solar Care
```

## Attribution

Design & developed by mydesignnexus — https://www.mydesignnexus.in/
WhatsApp Contact: +91 8861 241984
