import type { ActivityType } from "@/types";
import { TAX_RATES } from "@/lib/tax-rates";
import { formatEuros } from "@/lib/tax-calculator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangleIcon, CheckCircleIcon, XCircleIcon } from "lucide-react";

interface TvaStatusCardProps {
  ca: number;
  activityType: ActivityType;
}

export function TvaStatusCard({ ca, activityType }: TvaStatusCardProps) {
  const rates = TAX_RATES[activityType];
  const { tvaSeuilBase, tvaSeuilMajore } = rates;

  if (ca > tvaSeuilMajore) {
    return (
      <Alert variant="destructive">
        <XCircleIcon className="h-4 w-4" />
        <AlertTitle>Vous êtes assujetti à la TVA</AlertTitle>
        <AlertDescription className="space-y-1 text-sm">
          <p>
            Votre CA dépasse le seuil majoré de{" "}
            <strong>{formatEuros(tvaSeuilMajore)}</strong>. Vous devez facturer
            la TVA à vos clients et la déclarer.
          </p>
          <p className="text-xs opacity-80">
            Dépassement depuis le 1er jour du mois de franchissement du seuil. Pensez à mettre
            à jour vos factures et à vous immatriculer à la TVA auprès de l'administration fiscale.
          </p>
        </AlertDescription>
      </Alert>
    );
  }

  if (ca > tvaSeuilBase) {
    const ecart = tvaSeuilMajore - ca;
    return (
      <Alert className="border-orange-500/50 text-orange-700 dark:text-orange-400 [&>svg]:text-orange-500">
        <AlertTriangleIcon className="h-4 w-4" />
        <AlertTitle>Seuil de base TVA dépassé</AlertTitle>
        <AlertDescription className="space-y-1 text-sm">
          <p>
            Votre CA dépasse le seuil de base ({formatEuros(tvaSeuilBase)}).
            Vous êtes encore dans la tolérance jusqu'au seuil majoré de{" "}
            <strong>{formatEuros(tvaSeuilMajore)}</strong> (encore{" "}
            <strong>{formatEuros(ecart)}</strong> avant assujettissement).
          </p>
          <p className="text-xs opacity-80">
            Si vous dépassiez déjà le seuil de base l'année précédente, vous serez assujetti
            à la TVA dès le 1er janvier de l'année en cours.
          </p>
        </AlertDescription>
      </Alert>
    );
  }

  const ecartBase = tvaSeuilBase - ca;
  const ecartMajore = tvaSeuilMajore - ca;

  return (
    <Alert className="border-green-500/50 text-green-700 dark:text-green-400 [&>svg]:text-green-500">
      <CheckCircleIcon className="h-4 w-4" />
      <AlertTitle>Franchise en base de TVA</AlertTitle>
      <AlertDescription className="text-sm">
        <p>
          Vous bénéficiez de la franchise en base de TVA. Vous ne facturez pas la TVA
          à vos clients et n'en déduisez pas sur vos achats.
        </p>
        <p className="mt-1 text-xs opacity-80">
          Seuil de base : {formatEuros(tvaSeuilBase)} (vous en êtes à{" "}
          {formatEuros(ecartBase)} du seuil) · Seuil majoré : {formatEuros(tvaSeuilMajore)} (
          {formatEuros(ecartMajore)} restants).
        </p>
        <p className="mt-1 text-xs opacity-80">
          Mentions obligatoires sur vos factures : «&nbsp;TVA non applicable, article 293B du CGI&nbsp;»
        </p>
      </AlertDescription>
    </Alert>
  );
}
