export const WEIGHT_KEYS = [
  'emergingTrends',
  'expertImpact',
  'historicalPrecedent',
  'regionalProximity',
  'humanitarianImpact',
];

export const DEFAULT_WEIGHTS = {
  emergingTrends: 55,
  expertImpact: 65,
  historicalPrecedent: 40,
  regionalProximity: 55,
  humanitarianImpact: 65,
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const round1 = (value) => Math.round(value * 10) / 10;

export function sanitizeWeights(input, fallback = DEFAULT_WEIGHTS) {
  const weights = {};
  for (const key of WEIGHT_KEYS) {
    const raw = input && typeof input === 'object' ? Number(input[key]) : NaN;
    weights[key] = Number.isFinite(raw) ? clamp(raw, 0, 100) : fallback[key];
  }
  return weights;
}

/**
 * Event Importance Score = weighted mean of the five editorial signal features.
 * Weights are relative, so dragging one slider up rebalances the others in real time.
 */
export function calculateImportance(features, weights) {
  const totalWeight = WEIGHT_KEYS.reduce((sum, key) => sum + weights[key], 0);
  const effectiveWeights = {};

  if (totalWeight <= 0) {
    for (const key of WEIGHT_KEYS) effectiveWeights[key] = 1 / WEIGHT_KEYS.length;
  } else {
    for (const key of WEIGHT_KEYS) effectiveWeights[key] = weights[key] / totalWeight;
  }

  const breakdown = {};
  let score = 0;
  for (const key of WEIGHT_KEYS) {
    const feature = clamp(Number(features?.[key] ?? 0), 0, 100);
    const contribution = feature * effectiveWeights[key];
    score += contribution;
    breakdown[key] = {
      feature: round1(feature),
      relativeWeight: Math.round(effectiveWeights[key] * 1000) / 1000,
      contribution: round1(contribution),
    };
  }

  return { score: round1(clamp(score, 0, 100)), breakdown };
}
