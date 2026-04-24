import type { ActivityType, TaxBreakdown, PurchaseSummary } from "@/types";
import { TAX_RATES } from "@/lib/tax-rates";
import { formatEuros, formatPercent } from "@/lib/tax-calculator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

interface NetIncomeSummaryProps {
  ca: number;
  breakdown: TaxBreakdown;
  purchaseSummary: PurchaseSummary;
  activityType: ActivityType;
  isAcreActive: boolean;
  useVFL: boolean;
}

function SummaryRow({
  label,
  value,
  sub,
  highlight,
  negative,
}: {
  label: string;
  value: number;
  sub?: string;
  highlight?: boolean;
  negative?: boolean;
}) {
  return (
    <div
      className={`flex items-start justify-between py-1.5 ${
        highlight ? "font-bold text-base" : "text-sm"
      }`}
    >
      <div>
        <span className={negative ? "text-red-600 dark:text-red-400" : ""}>{label}</span>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
      <span
        className={
          negative
            ? "text-red-600 dark:text-red-400"
            : highlight
              ? "text-green-600 dark:text-green-400"
              : ""
        }
      >
        {negative ? "−" : ""}
        {formatEuros(Math.abs(value))}
      </span>
    </div>
  );
}

export function NetIncomeSummary({
  ca,
  breakdown,
  purchaseSummary,
  activityType,
  isAcreActive,
  useVFL,
}: NetIncomeSummaryProps) {
  const rates = TAX_RATES[activityType];
  const effectiveCharges = isAcreActive
    ? breakdown.totalObligatoireWithAcre
    : breakdown.totalObligatoire;
  const totalTax = effectiveCharges + (useVFL ? breakdown.vfl : breakdown.irEstimate);
  const taxRate = ca > 0 ? totalTax / ca : 0;
  const netAfterTax = ca - totalTax;
  const netAfterAll = netAfterTax - purchaseSummary.totalTTC;
  const hourlyRate = netAfterTax / 1600; // ~1600h/year

  const forfaitAbattement = ca * rates.abattement;
  const abattementComparison =
    purchaseSummary.totalTTC > forfaitAbattement
      ? "reel_avantage"
      : "forfait_avantage";

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Synthèse financière</CardTitle>
          <Badge variant="outline" className="text-xs">
            Taux global : {formatPercent(taxRate)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-0.5">
        <SummaryRow
          label="Chiffre d'affaires"
          value={ca}
          sub="Revenus bruts avant toutes charges"
        />
        <SummaryRow
          label="Cotisations sociales"
          value={isAcreActive ? breakdown.cotisationsWithAcre : breakdown.cotisationsSociales}
          negative
          sub={isAcreActive ? "ACRE appliquée (−50%)" : undefined}
        />
        <SummaryRow label="CFP + chambre" value={breakdown.cfp + breakdown.chambreConsulaire} negative />
        {useVFL ? (
          <SummaryRow label="Versement libératoire IR" value={breakdown.vfl} negative />
        ) : (
          <SummaryRow
            label="IR estimé"
            value={breakdown.irEstimate}
            negative
            sub="Estimation sur 1 part, revenus auto-entreprise uniquement"
          />
        )}

        <Separator className="my-2" />

        <SummaryRow
          label="Net après impôts & charges"
          value={netAfterTax}
          highlight={purchaseSummary.totalTTC === 0}
          sub={`≈ ${formatEuros(hourlyRate)}/h (base 1600h/an)`}
        />

        {purchaseSummary.totalTTC > 0 && (
          <>
            <SummaryRow
              label="Dépenses professionnelles"
              value={purchaseSummary.totalTTC}
              negative
              sub={`TVA incluse (non récupérable) : ${formatEuros(purchaseSummary.totalTVA)}`}
            />
            <Separator className="my-2" />
            <SummaryRow
              label="Net après toutes dépenses"
              value={netAfterAll}
              highlight
              sub={`≈ ${formatEuros(netAfterAll / 1600)}/h (base 1600h/an)`}
            />
          </>
        )}

        {purchaseSummary.totalTTC > 0 && (
          <div className="mt-3 rounded-md bg-muted/50 p-3 text-xs space-y-1">
            <p className="font-medium text-muted-foreground uppercase tracking-wide">
              Abattement forfaitaire vs dépenses réelles
            </p>
            <div className="flex justify-between">
              <span>Abattement forfaitaire ({(rates.abattement * 100).toFixed(0)}% × CA)</span>
              <span>{formatEuros(forfaitAbattement)}</span>
            </div>
            <div className="flex justify-between">
              <span>Vos dépenses réelles (TTC)</span>
              <span>{formatEuros(purchaseSummary.totalTTC)}</span>
            </div>
            {abattementComparison === "reel_avantage" ? (
              <p className="text-orange-600 dark:text-orange-400 font-medium pt-1">
                Vos dépenses dépassent le forfait de{" "}
                {formatEuros(purchaseSummary.totalTTC - forfaitAbattement)}. Envisagez de passer
                au régime réel (EI ou SASU).
              </p>
            ) : (
              <p className="text-green-600 dark:text-green-400 font-medium pt-1">
                L'abattement forfaitaire couvre vos dépenses — le régime micro-entrepreneur
                reste avantageux.
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
