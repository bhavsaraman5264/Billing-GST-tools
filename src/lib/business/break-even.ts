/**
 * Break-even: how much you must sell to cover fixed costs (rent, salaries, EMIs).
 *   contribution per unit = price − variable cost per unit
 *   break-even units      = fixed costs ÷ contribution (rounded up: you can't sell half a unit)
 * Amounts in paise, ratios in basis points.
 */
import { BP_PER_UNIT, roundHalfUp, type Bp, type Paise } from "../money";

export interface BreakEvenInput {
  /** Fixed costs for the period (e.g. a month). */
  fixedCost: Paise;
  pricePerUnit: Paise;
  variableCostPerUnit: Paise;
  /** Profit wanted for the period (optional). */
  targetProfit?: Paise;
}

export interface BreakEvenResult {
  contribution: Paise;
  /** Share of each sale that goes to fixed costs and profit. */
  contributionBp: Bp | null;
  /** null when price ≤ variable cost: every sale loses money, so there is no break-even. */
  units: number | null;
  revenue: Paise | null;
  unitsForTarget: number | null;
  revenueForTarget: Paise | null;
}

const unitsToCover = (amount: Paise, contribution: Paise): number =>
  amount <= 0 ? 0 : Math.ceil(amount / contribution - 1e-9);

export function breakEven(input: BreakEvenInput): BreakEvenResult {
  const { fixedCost, pricePerUnit, variableCostPerUnit, targetProfit = 0 } = input;
  const contribution = pricePerUnit - variableCostPerUnit;
  const contributionBp =
    pricePerUnit > 0 ? roundHalfUp((contribution * BP_PER_UNIT) / pricePerUnit) : null;
  if (contribution <= 0)
    return {
      contribution,
      contributionBp,
      units: null,
      revenue: null,
      unitsForTarget: null,
      revenueForTarget: null,
    };
  const units = unitsToCover(fixedCost, contribution);
  const unitsForTarget = unitsToCover(fixedCost + targetProfit, contribution);
  return {
    contribution,
    contributionBp,
    units,
    revenue: units * pricePerUnit,
    unitsForTarget,
    revenueForTarget: unitsForTarget * pricePerUnit,
  };
}
