import { formatEuros } from "@/lib/tax-calculator";
import { TAX_RATES } from "@/lib/tax-rates";
import type { ActivityType } from "@/types";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface RevenueInputProps {
  value: number;
  activityType: ActivityType;
  onChange: (value: number) => void;
}

export function RevenueInput({ value, activityType, onChange }: RevenueInputProps) {
  const rates = TAX_RATES[activityType];
  const caRatio = Math.min((value / rates.caPlafond) * 100, 100);

  const caStatus =
    value >= rates.caPlafond ? "depasse" : value >= rates.caPlafond * 0.9 ? "proche" : "ok";

  return (
    <div className="space-y-3">
      <Label htmlFor="ca-input">Chiffre d'affaires annuel (HT)</Label>
      <div className="relative">
        <Input
          id="ca-input"
          type="number"
          min={0}
          max={999999}
          value={value || ""}
          onChange={(e) => onChange(Number(e.target.value))}
          placeholder="ex: 50000"
          className="pr-12"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
          €
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>0 €</span>
          <span className="font-medium text-foreground">{formatEuros(value)}</span>
          <span>Plafond : {formatEuros(rates.caPlafond)}</span>
        </div>
        <Progress
          value={caRatio}
          className={
            caStatus === "depasse"
              ? "[&>div]:bg-destructive"
              : caStatus === "proche"
                ? "[&>div]:bg-orange-500"
                : ""
          }
        />
        <div className="flex justify-end">
          {caStatus === "depasse" && (
            <Badge variant="destructive" className="text-xs">
              Plafond dépassé — vous perdez le statut micro-entrepreneur
            </Badge>
          )}
          {caStatus === "proche" && (
            <Badge className="text-xs bg-orange-500 hover:bg-orange-500">
              Attention : proche du plafond ({caRatio.toFixed(0)}%)
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
