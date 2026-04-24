# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.


## Architecture

Single-page React 19 app — no router, no server. All state lives in `App.tsx` via a single `TaxCalculatorState` object passed down as props.

### Data flow

```
App.tsx (state owner)
  └─ lib/tax-calculator.ts   ← pure computation, no React
       └─ lib/tax-rates.ts   ← all rate constants (URSSAF 2026)
  └─ types/index.ts          ← shared TypeScript types
  └─ components/             ← display only, fire callbacks up to App
       └─ ui/                ← shadcn primitives (don't edit these)
```

`computeTaxBreakdown` and `computePurchaseSummary` are memoised in `App.tsx` and passed pre-computed to every component — components never call lib functions directly.

### Tax domain concepts

**Activity types** (`ActivityType`): `BIC_VENTE`, `BIC_SERVICE`, `BNC_LIBERAL`, `BNC_CIPAV`. Each carries its own rates in `TAX_RATES`.

**Key rates per activity** (in `tax-rates.ts`):
- `cotisations` — social charges rate applied to CA
- `cfp` — contribution à la formation professionnelle
- `chambre` — chambre consulaire (CCI for BIC_VENTE, CMA for BIC_SERVICE, 0 for BNC)
- `vfl` — versement forfaitaire libératoire (optional income tax substitute)
- `abattement` — forfait charges deduction before IR base
- `caPlafond` — annual turnover ceiling for the regime
- `tvaSeuilBase` / `tvaSeuilMajore` — TVA franchise thresholds

**ACRE**: 50 % reduction on `cotisationsSociales` only (not cfp/chambre), active for the first 12 months.

**VFL** (versement libératoire): replaces the standard IR barème with a flat rate applied to CA. The `useVFL` flag changes which IR figure is shown in `NetIncomeSummary` / `TaxBreakdownCard`.

**TVA status** (computed by `getTVAStatus`): `franchise` → below base threshold, `seuil_majore` → between base and majored threshold, `assujetti` → above majored threshold.

**IR** is estimated via the progressive `IR_BRACKETS` applied to `ca × (1 − abattement)`, assuming a single tax household (1 part).

### UI stack

Tailwind CSS v4 (configured via `@tailwindcss/vite`), shadcn/ui components in `src/components/ui/`, lucide-react icons. Path alias `@/` maps to `src/`.

When adding new shadcn components: `npx shadcn@latest add <component>`.

### Updating tax rates

All rates live in `src/lib/tax-rates.ts`. `IR_BRACKETS` uses the 2025 barème progressif. When a new Finance Act is published, update the constants there and bump the badge label in `App.tsx` (`Taux 2026`).
