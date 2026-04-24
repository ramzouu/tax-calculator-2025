import { useState } from "react";
import type { Purchase, TvaRate } from "@/types";
import { TVA_RATES } from "@/lib/tax-rates";
import { computePurchaseSummary, formatEuros } from "@/lib/tax-calculator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { PlusIcon, Trash2Icon } from "lucide-react";

interface ExpenseTrackerProps {
  purchases: Purchase[];
  onAdd: (purchase: Purchase) => void;
  onRemove: (id: string) => void;
}

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

export function ExpenseTracker({ purchases, onAdd, onRemove }: ExpenseTrackerProps) {
  const [description, setDescription] = useState("");
  const [amountStr, setAmountStr] = useState("");
  const [tvaRate, setTvaRate] = useState<TvaRate>(20);

  const summary = computePurchaseSummary(purchases);

  function handleAdd() {
    const amount = parseFloat(amountStr);
    if (!description.trim() || isNaN(amount) || amount <= 0) return;

    onAdd({
      id: generateId(),
      description: description.trim(),
      amountTTC: amount,
      tvaRate,
    });
    setDescription("");
    setAmountStr("");
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleAdd();
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Achats & dépenses professionnelles</CardTitle>
        <p className="text-xs text-muted-foreground">
          En tant qu'auto-entrepreneur sous franchise TVA, vous ne récupérez pas la TVA sur vos
          achats. Cet outil vous aide à visualiser le coût réel de vos dépenses.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add form */}
        <div className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-end">
          <div className="space-y-1">
            <Label className="text-xs">Description</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="ex: Abonnement Adobe, Matériel…"
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-1 w-28">
            <Label className="text-xs">Montant TTC (€)</Label>
            <Input
              type="number"
              min={0}
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="0.00"
              className="h-8 text-sm"
            />
          </div>
          <div className="space-y-1 w-24">
            <Label className="text-xs">Taux TVA</Label>
            <Select
              value={String(tvaRate)}
              onValueChange={(v) => setTvaRate(Number(v) as TvaRate)}
            >
              <SelectTrigger className="h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TVA_RATES.map((r) => (
                  <SelectItem key={r} value={String(r)}>
                    {r}%
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleAdd} size="sm" className="h-8 self-end">
            <PlusIcon className="h-4 w-4" />
          </Button>
        </div>

        {/* List */}
        {purchases.length > 0 && (
          <>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {purchases.map((p) => {
                const tva = p.amountTTC - p.amountTTC / (1 + p.tvaRate / 100);
                const ht = p.amountTTC - tva;
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                  >
                    <div className="flex-1 min-w-0">
                      <span className="truncate block">{p.description}</span>
                      <span className="text-xs text-muted-foreground">
                        HT : {formatEuros(ht)} · TVA {p.tvaRate}% : {formatEuros(tva)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 ml-2 shrink-0">
                      <span className="font-medium">{formatEuros(p.amountTTC)}</span>
                      <Badge variant="secondary" className="text-xs">
                        {p.tvaRate}%
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                        onClick={() => onRemove(p.id)}
                      >
                        <Trash2Icon className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <Separator />

            {/* Summary */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Total HT</span>
                <span>{formatEuros(summary.totalHT)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>
                  TVA incluse{" "}
                  <span className="text-xs">(non récupérable en franchise)</span>
                </span>
                <span className="text-orange-600 dark:text-orange-400">
                  {formatEuros(summary.totalTVA)}
                </span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total TTC</span>
                <span>{formatEuros(summary.totalTTC)}</span>
              </div>
            </div>
          </>
        )}

        {purchases.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-4">
            Aucune dépense ajoutée
          </p>
        )}
      </CardContent>
    </Card>
  );
}
