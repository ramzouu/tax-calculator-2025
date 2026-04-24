import { useState, useMemo } from "react";
import type { ActivityType, Purchase, TaxCalculatorState } from "@/types";
import {
  computeTaxBreakdown,
  computePurchaseSummary,
} from "@/lib/tax-calculator";
import { ActivityTypeSelector } from "@/components/ActivityTypeSelector";
import { RevenueInput } from "@/components/RevenueInput";
import { TaxBreakdownCard } from "@/components/TaxBreakdownCard";
import { TvaStatusCard } from "@/components/TvaStatusCard";
import { ExpenseTracker } from "@/components/ExpenseTracker";
import { NetIncomeSummary } from "@/components/NetIncomeSummary";
import { OptionsPanel } from "@/components/OptionsPanel";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CalculatorIcon } from "lucide-react";

const INITIAL_STATE: TaxCalculatorState = {
  activityType: "BNC_LIBERAL",
  chiffreAffaires: 50000,
  isAcreActive: false,
  useVFL: false,
  purchases: [],
};

export default function App() {
  const [state, setState] = useState<TaxCalculatorState>(INITIAL_STATE);

  const breakdown = useMemo(
    () => computeTaxBreakdown(state.activityType, state.chiffreAffaires, state.isAcreActive),
    [state.activityType, state.chiffreAffaires, state.isAcreActive],
  );

  const purchaseSummary = useMemo(
    () => computePurchaseSummary(state.purchases),
    [state.purchases],
  );

  function update<K extends keyof TaxCalculatorState>(key: K, value: TaxCalculatorState[K]) {
    setState((prev) => ({ ...prev, [key]: value }));
  }

  function addPurchase(purchase: Purchase) {
    setState((prev) => ({ ...prev, purchases: [...prev.purchases, purchase] }));
  }

  function removePurchase(id: string) {
    setState((prev) => ({ ...prev, purchases: prev.purchases.filter((p) => p.id !== id) }));
  }

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <header className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="rounded-lg bg-primary p-2">
                <CalculatorIcon className="h-5 w-5 text-primary-foreground" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                Simulateur Auto-Entrepreneur
              </h1>
              <Badge variant="secondary" className="text-xs">
                Taux 2026
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">
              Calculez vos cotisations sociales, impôts et revenu net — données
              URSSAF à jour pour 2026.
            </p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-4">
              <div className="rounded-lg border bg-card p-4 space-y-5">
                <ActivityTypeSelector
                  value={state.activityType}
                  onChange={(v: ActivityType) => update("activityType", v)}
                />
                <Separator />
                <RevenueInput
                  value={state.chiffreAffaires}
                  activityType={state.activityType}
                  onChange={(v) => update("chiffreAffaires", v)}
                />
              </div>

              <OptionsPanel
                isAcreActive={state.isAcreActive}
                onAcreChange={(v) => update("isAcreActive", v)}
                useVFL={state.useVFL}
                onVFLChange={(v) => update("useVFL", v)}
                ca={state.chiffreAffaires}
              />

              <TvaStatusCard
                ca={state.chiffreAffaires}
                activityType={state.activityType}
              />
            </div>

            <div className="lg:col-span-2 space-y-4">
              <NetIncomeSummary
                ca={state.chiffreAffaires}
                breakdown={breakdown}
                purchaseSummary={purchaseSummary}
                activityType={state.activityType}
                isAcreActive={state.isAcreActive}
                useVFL={state.useVFL}
              />

              <TaxBreakdownCard
                breakdown={breakdown}
                activityType={state.activityType}
                ca={state.chiffreAffaires}
                isAcreActive={state.isAcreActive}
                useVFL={state.useVFL}
              />

              <ExpenseTracker
                purchases={state.purchases}
                onAdd={addPurchase}
                onRemove={removePurchase}
              />
            </div>
          </div>

          <footer className="mt-12 text-center text-xs text-muted-foreground space-y-1">
            <p>
              Sources : URSSAF · legisocial.fr · service-public.fr · Taux en vigueur
              au 1er janvier 2026.
            </p>
            <p>
              Simulation à titre indicatif. Consultez un expert-comptable pour une analyse
              personnalisée.
            </p>
          </footer>
        </div>
      </div>
    </TooltipProvider>
  );
}
