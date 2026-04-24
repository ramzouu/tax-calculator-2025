export type ActivityType = "BIC_VENTE" | "BIC_SERVICE" | "BNC_LIBERAL" | "BNC_CIPAV";

export type TvaRate = 20 | 10 | 5.5 | 2.1;

export interface Purchase {
  id: string;
  description: string;
  amountTTC: number;
  tvaRate: TvaRate;
}

export interface TaxRates {
  cotisations: number;
  cfp: number;
  chambre: number;
  vfl: number;
  abattement: number;
  label: string;
  description: string;
  caPlafond: number;
  tvaSeuilBase: number;
  tvaSeuilMajore: number;
}

export interface TaxBreakdown {
  cotisationsSociales: number;
  cotisationsWithAcre: number;
  cfp: number;
  chambreConsulaire: number;
  totalObligatoire: number;
  totalObligatoireWithAcre: number;
  vfl: number;
  irEstimate: number;
  revenuImposable: number;
  netApresChargesAvantIR: number;
  netApresChargesAvecVFL: number;
}

export interface PurchaseSummary {
  totalTTC: number;
  totalHT: number;
  totalTVA: number;
  byTvaRate: Record<number, { ht: number; tva: number; ttc: number }>;
}

export interface TaxCalculatorState {
  activityType: ActivityType;
  chiffreAffaires: number;
  isAcreActive: boolean;
  useVFL: boolean;
  purchases: Purchase[];
}
