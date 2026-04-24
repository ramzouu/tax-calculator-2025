import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";

interface OptionsPanelProps {
  isAcreActive: boolean;
  onAcreChange: (value: boolean) => void;
  useVFL: boolean;
  onVFLChange: (value: boolean) => void;
  ca: number;
}

export function OptionsPanel({
  isAcreActive,
  onAcreChange,
  useVFL,
  onVFLChange,
}: OptionsPanelProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Options fiscales</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="acre-toggle" className="cursor-pointer">
                ACRE — 1re année d'activité
              </Label>
              <Tooltip>
                <TooltipTrigger>
                  <InfoIcon className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs text-xs">
                  L'ACRE (Aide à la Création ou Reprise d'Entreprise) réduit vos cotisations
                  sociales de 50% pendant les 12 premiers mois. Elle doit être demandée à
                  l'URSSAF dans les 45 jours suivant la création. Non automatique depuis 2020.
                  À partir de juillet 2026, la réduction passe à 25%.
                </TooltipContent>
              </Tooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              Réduction 50% des cotisations (12 premiers mois)
            </p>
          </div>
          <Switch id="acre-toggle" checked={isAcreActive} onCheckedChange={onAcreChange} />
        </div>

        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="vfl-toggle" className="cursor-pointer">
                Versement libératoire (IR)
              </Label>
              <Tooltip>
                <TooltipTrigger>
                  <InfoIcon className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent className="max-w-xs text-xs">
                  Option permettant de payer l'impôt sur le revenu en même temps que les
                  cotisations URSSAF, à taux fixe sur le CA (1%, 1.7% ou 2.2% selon l'activité).
                  Conditions d'accès : revenu fiscal de référence N-2 du foyer inférieur à
                  27 794 € par part. Avantage : simplicité. Inconvénient : peut être moins
                  avantageux si vous avez peu de revenus imposables.
                </TooltipContent>
              </Tooltip>
            </div>
            <p className="text-xs text-muted-foreground">
              Paiement IR intégré à l'URSSAF, taux fixe sur CA
            </p>
          </div>
          <Switch id="vfl-toggle" checked={useVFL} onCheckedChange={onVFLChange} />
        </div>
      </CardContent>
    </Card>
  );
}
