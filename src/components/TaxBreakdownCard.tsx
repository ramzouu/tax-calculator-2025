import type { ActivityType, TaxBreakdown } from "@/types";
import { formatEuros, formatPercent } from "@/lib/tax-calculator";
import { TAX_RATES } from "@/lib/tax-rates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";

interface TaxBreakdownCardProps {
  breakdown: TaxBreakdown;
  activityType: ActivityType;
  ca: number;
  isAcreActive: boolean;
  useVFL: boolean;
}

interface LineItemProps {
  label: string;
  amount: number;
  rate?: number;
  tooltip?: string;
  variant?: "default" | "total" | "net" | "muted";
  strikethrough?: number;
}

function LineItem({ label, amount, rate, tooltip, variant = "default", strikethrough }: LineItemProps) {
  const textClass =
    variant === "total"
      ? "font-semibold"
      : variant === "net"
        ? "font-bold text-green-600 dark:text-green-400"
        : variant === "muted"
          ? "text-muted-foreground text-sm"
          : "text-sm";

  return (
    <div className={`flex items-center justify-between py-1 ${textClass}`}>
      <div className="flex items-center gap-1.5">
        <span>{label}</span>
        {tooltip && (
          <Tooltip>
            <TooltipTrigger>
              <InfoIcon className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs">{tooltip}</TooltipContent>
          </Tooltip>
        )}
        {rate !== undefined && (
          <Badge variant="secondary" className="text-xs px-1.5 py-0">
            {formatPercent(rate)}
          </Badge>
        )}
      </div>
      <div className="flex items-center gap-2">
        {strikethrough !== undefined && (
          <span className="text-xs text-muted-foreground line-through">{formatEuros(strikethrough)}</span>
        )}
        <span>{formatEuros(amount)}</span>
      </div>
    </div>
  );
}

export function TaxBreakdownCard({
  breakdown,
  activityType,
  ca,
  isAcreActive,
  useVFL,
}: TaxBreakdownCardProps) {
  const rates = TAX_RATES[activityType];
  const activeCotisations = isAcreActive
    ? breakdown.cotisationsWithAcre
    : breakdown.cotisationsSociales;
  const effectiveTotal = isAcreActive
    ? breakdown.totalObligatoireWithAcre
    : breakdown.totalObligatoire;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Détail des charges obligatoires</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1">
        <LineItem
          label="Cotisations sociales URSSAF"
          amount={activeCotisations}
          rate={isAcreActive ? rates.cotisations * 0.5 : rates.cotisations}
          tooltip="Maladie, maternité, retraite de base, retraite complémentaire, invalidité-décès, allocations familiales, CSG/CRDS. Calculées sur le CA brut."
          strikethrough={isAcreActive ? breakdown.cotisationsSociales : undefined}
        />
        {isAcreActive && (
          <p className="text-xs text-green-600 dark:text-green-400 ml-1 -mt-0.5">
            ✓ ACRE appliquée — réduction 50% (1re année)
          </p>
        )}
        <LineItem
          label="Formation professionnelle (CFP)"
          amount={breakdown.cfp}
          rate={rates.cfp}
          tooltip="Contribution à la formation professionnelle, collectée par l'URSSAF. Permet d'accéder au Compte Personnel de Formation (CPF)."
        />
        {breakdown.chambreConsulaire > 0.01 && (
          <LineItem
            label="Frais de chambre consulaire"
            amount={breakdown.chambreConsulaire}
            rate={rates.chambre}
            tooltip="Contribution à la Chambre de Commerce (CCI) ou Chambre des Métiers (CMA) selon l'activité."
          />
        )}

        <Separator className="my-2" />

        <LineItem
          label="Total charges obligatoires"
          amount={effectiveTotal}
          variant="total"
          tooltip="Cotisations sociales + CFP + chambre consulaire"
        />
        <LineItem
          label={`Taux de charge effectif`}
          amount={(effectiveTotal / ca) * ca}
          variant="muted"
          rate={effectiveTotal / ca}
        />

        <Separator className="my-2" />

        {useVFL ? (
          <>
            <LineItem
              label="Versement libératoire IR"
              amount={breakdown.vfl}
              rate={rates.vfl}
              tooltip="Option fiscale : paiement de l'impôt sur le revenu directement à l'URSSAF, calculé sur le CA. Simplifie les déclarations mais fixe le taux d'imposition (pas de progressivité)."
            />
            <Separator className="my-2" />
            <LineItem
              label="Total (charges + VFL)"
              amount={effectiveTotal + breakdown.vfl}
              variant="total"
            />
            <LineItem
              label="Net après toutes charges"
              amount={breakdown.netApresChargesAvecVFL}
              variant="net"
            />
          </>
        ) : (
          <>
            <div className="rounded-md bg-muted/50 p-3 space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Impôt sur le revenu (estimation)
              </p>
              <LineItem
                label="Revenu imposable (après abattement)"
                amount={breakdown.revenuImposable}
                rate={1 - rates.abattement}
                tooltip={`Abattement forfaitaire de ${(rates.abattement * 100).toFixed(0)}% appliqué sur le CA. Ce revenu s'ajoute à vos autres revenus du foyer fiscal.`}
                variant="muted"
              />
              <LineItem
                label="IR estimé (barème progressif, 1 part)"
                amount={breakdown.irEstimate}
                tooltip="Estimation indicative basée sur le barème progressif 2025 pour 1 part fiscale. Ne tient pas compte des autres revenus du foyer, des charges déductibles ou des crédits d'impôt."
                variant="muted"
              />
            </div>
            <LineItem
              label="Net après charges (hors IR)"
              amount={breakdown.netApresChargesAvantIR}
              variant="net"
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
