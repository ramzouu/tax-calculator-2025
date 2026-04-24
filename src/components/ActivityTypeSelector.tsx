import type { ActivityType } from "@/types";
import { TAX_RATES } from "@/lib/tax-rates";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ActivityTypeSelectorProps {
  value: ActivityType;
  onChange: (value: ActivityType) => void;
}

export function ActivityTypeSelector({ value, onChange }: ActivityTypeSelectorProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="activity-type">Type d'activité</Label>
      <Select value={value} onValueChange={(v) => onChange(v as ActivityType)}>
        <SelectTrigger id="activity-type" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.entries(TAX_RATES) as [ActivityType, (typeof TAX_RATES)[ActivityType]][]).map(
            ([key, rates]) => (
              <SelectItem key={key} value={key}>
                <div>
                  <div className="font-medium">{rates.label}</div>
                  <div className="text-xs text-muted-foreground">{rates.description}</div>
                </div>
              </SelectItem>
            ),
          )}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        Cotisations sociales :{" "}
        <span className="font-semibold text-foreground">
          {(TAX_RATES[value].cotisations * 100).toFixed(1)}%
        </span>{" "}
        · Abattement forfaitaire :{" "}
        <span className="font-semibold text-foreground">
          {(TAX_RATES[value].abattement * 100).toFixed(0)}%
        </span>
      </p>
    </div>
  );
}
