import type { ActivityType, TaxRates } from "@/types";

// Rates in effect 2026 — source: URSSAF, legisocial.fr
export const TAX_RATES: Record<ActivityType, TaxRates> = {
  BIC_VENTE: {
    label: "BIC — Vente / Commerce",
    description: "Achat-revente, fourniture de logement, restaurants",
    cotisations: 0.123,
    cfp: 0.001,
    chambre: 0.00015, // CCI (quasi-nul depuis la réforme)
    vfl: 0.01,
    abattement: 0.71,
    caPlafond: 188700,
    tvaSeuilBase: 85000,
    tvaSeuilMajore: 93500,
  },
  BIC_SERVICE: {
    label: "BIC — Services / Artisan",
    description: "Prestations de services commerciales et artisanales",
    cotisations: 0.212,
    cfp: 0.003,
    chambre: 0.0048, // CMA
    vfl: 0.017,
    abattement: 0.5,
    caPlafond: 77700,
    tvaSeuilBase: 37500,
    tvaSeuilMajore: 41250,
  },
  BNC_LIBERAL: {
    label: "BNC — Profession libérale (SSI)",
    description: "Professions libérales hors CIPAV (médecins, consultants…)",
    cotisations: 0.256,
    cfp: 0.002,
    chambre: 0,
    vfl: 0.022,
    abattement: 0.34,
    caPlafond: 77700,
    tvaSeuilBase: 37500,
    tvaSeuilMajore: 41250,
  },
  BNC_CIPAV: {
    label: "BNC — Profession libérale (CIPAV)",
    description: "Architectes, ingénieurs, formateurs, graphistes…",
    cotisations: 0.232,
    cfp: 0.002,
    chambre: 0,
    vfl: 0.022,
    abattement: 0.34,
    caPlafond: 77700,
    tvaSeuilBase: 37500,
    tvaSeuilMajore: 41250,
  },
};

// French income tax brackets 2025 (barème progressif, 1 part)
export const IR_BRACKETS = [
  { min: 0, max: 11497, rate: 0 },
  { min: 11497, max: 29315, rate: 0.11 },
  { min: 29315, max: 83823, rate: 0.3 },
  { min: 83823, max: 180294, rate: 0.41 },
  { min: 180294, max: Infinity, rate: 0.45 },
];

// ACRE: 50% reduction on cotisations for first 12 months (as of 2026; reduced to 25% from July 2026)
export const ACRE_REDUCTION = 0.5;

export const TVA_RATES = [20, 10, 5.5, 2.1] as const;
