export function formatCurrency(value: number): string {
  if (value >= 1_000_000_000) {
    return `$${(value / 1_000_000_000).toFixed(1)}B`;
  }
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `$${(value / 1_000).toFixed(0)}K`;
  }
  return `$${value.toFixed(0)}`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function calculateCostOfWaiting(
  projectCost: number,
  yearsWaiting: number,
  inflationRate: number = 0.05
): number {
  return projectCost * Math.pow(1 + inflationRate, yearsWaiting) - projectCost;
}

export function calculateFutureProjectCost(
  currentCost: number,
  years: number,
  inflationRate: number = 0.05
): number {
  return currentCost * Math.pow(1 + inflationRate, years);
}
