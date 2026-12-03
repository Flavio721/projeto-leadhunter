export function calculateOpportunityScore(input: { performance?: number; seo?: number; accessibility?: number }): number {
  const scores = [input.performance, input.seo, input.accessibility].filter((value): value is number => typeof value === "number");
  if (!scores.length) return 0;
  return Math.max(0, Math.min(100, Math.round(100 - scores.reduce((sum, score) => sum + score, 0) / scores.length)));
}

