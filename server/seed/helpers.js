import { MCE_CRITERIA } from '../src/utils/schemaOptions.js';

export function criteria(values) {
  return Object.fromEntries(MCE_CRITERIA.map((name, index) => [name, values[index]]));
}

export const CRITERIA = MCE_CRITERIA;

export function gNode(nodeId, type, label, x, y, description, detail, attributes = {}) {
  return { nodeId, type, label, x, y, description, detail, attributes };
}

export function gEdge(edgeId, source, target, type, label, weight = 0.7) {
  return { edgeId, source, target, type, label, weight };
}

export function evidence(key, sourceName, sourceType, url, publishedAt, originalLanguage, translationStatus, dedupClusterId, stance, reliability, excerpt, perspectiveCountry) {
  return {
    key, sourceName, sourceType, url,
    publishedAt: new Date(publishedAt),
    originalLanguage, translationStatus, dedupClusterId, stance, reliability, excerpt, perspectiveCountry,
    ingestedAt: new Date(new Date(publishedAt).getTime() + 17 * 60 * 1000),
  };
}
