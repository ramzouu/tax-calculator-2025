import type { ActivityType, Purchase, PurchaseSummary, TaxBreakdown } from "@/types";
import { ACRE_REDUCTION, IR_BRACKETS, TAX_RATES } from "./tax-rates";

export function computeTaxBreakdown(
  activityType: ActivityType,
  ca: number,
  isAcreActive: boolean,
): TaxBreakdown {
  const rates = TAX_RATES[activityType];

  const cotisationsSociales = ca * rates.cotisations;
  const cotisationsWithAcre = cotisationsSociales * (1 - ACRE_REDUCTION);
  const cfp = ca * rates.cfp;
  const chambreConsulaire = ca * rates.chambre;

  const activeCotisations = isAcreActive ? cotisationsWithAcre : cotisationsSociales;
  const totalObligatoire = cotisationsSociales + cfp + chambreConsulaire;
  const totalObligatoireWithAcre = activeCotisations + cfp + chambreConsulaire;

  const vfl = ca * rates.vfl;

  const revenuImposable = ca * (1 - rates.abattement);
  const irEstimate = computeIR(revenuImposable);

  const effectiveTotal = isAcreActive ? totalObligatoireWithAcre : totalObligatoire;
  const netApresChargesAvantIR = ca - effectiveTotal;
  const netApresChargesAvecVFL = ca - effectiveTotal - vfl;

  return {
    cotisationsSociales,
    cotisationsWithAcre,
    cfp,
    chambreConsulaire,
    totalObligatoire,
    totalObligatoireWithAcre,
    vfl,
    irEstimate,
    revenuImposable,
    netApresChargesAvantIR,
    netApresChargesAvecVFL,
  };
}

function computeIR(revenuImposable: number): number {
  let tax = 0;
  for (const bracket of IR_BRACKETS) {
    if (revenuImposable <= bracket.min) break;
    const taxable = Math.min(revenuImposable, bracket.max) - bracket.min;
    tax += taxable * bracket.rate;
  }
  return tax;
}

export function computePurchaseSummary(purchases: Purchase[]): PurchaseSummary {
  const byTvaRate: PurchaseSummary["byTvaRate"] = {};

  for (const purchase of purchases) {
    const tva = purchase.amountTTC - purchase.amountTTC / (1 + purchase.tvaRate / 100);
    const ht = purchase.amountTTC - tva;

    if (!byTvaRate[purchase.tvaRate]) {
      byTvaRate[purchase.tvaRate] = { ht: 0, tva: 0, ttc: 0 };
    }
    byTvaRate[purchase.tvaRate].ht += ht;
    byTvaRate[purchase.tvaRate].tva += tva;
    byTvaRate[purchase.tvaRate].ttc += purchase.amountTTC;
  }

  const totalTTC = purchases.reduce((sum, p) => sum + p.amountTTC, 0);
  const totalHT = Object.values(byTvaRate).reduce((sum, b) => sum + b.ht, 0);
  const totalTVA = totalTTC - totalHT;

  return { totalTTC, totalHT, totalTVA, byTvaRate };
}

export function getTVAStatus(ca: number, activityType: ActivityType) {
  const rates = TAX_RATES[activityType];
  if (ca > rates.tvaSeuilMajore) return "assujetti";
  if (ca > rates.tvaSeuilBase) return "seuil_majore";
  return "franchise";
}

export function getCAStatus(ca: number, activityType: ActivityType) {
  const plafond = TAX_RATES[activityType].caPlafond;
  const ratio = ca / plafond;
  if (ratio >= 1) return "depasse";
  if (ratio >= 0.9) return "proche";
  return "ok";
}

export function formatEuros(amount: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPercent(rate: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(rate);
}
