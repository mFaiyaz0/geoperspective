import mongoose from 'mongoose';
import GeopoliticalEvent from '../models/GeopoliticalEvent.js';
import Perspective from '../models/Perspective.js';
import PartyPosition from '../models/PartyPosition.js';
import SourceEvidence from '../models/SourceEvidence.js';
import { PeaceGraphNode, PeaceGraphEdge } from '../models/PeaceGraph.js';
import UserPersona from '../models/UserPersona.js';
import { calculateImportance, sanitizeWeights, DEFAULT_WEIGHTS } from './scoringService.js';
import { PERSPECTIVE_COUNTRIES } from '../utils/schemaOptions.js';

export function createHttpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function parseJsonParam(value, label) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    throw createHttpError(400, `${label} must be valid JSON.`);
  }
}

export async function resolveEvent(idOrSlug) {
  const query = mongoose.isValidObjectId(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  const event = await GeopoliticalEvent.findOne(query);
  if (!event) throw createHttpError(404, 'Geopolitical event not found.');
  return event;
}

export async function listEvents(query = {}) {
  const personalizationApplied = query.personalization !== 'false' && query.personalization !== false;
  const personaId = query.personaId;
  let persona = null;

  if (personalizationApplied && personaId && mongoose.isValidObjectId(personaId)) {
    persona = await UserPersona.findById(personaId).lean();
  }

  const weightsOverride = parseJsonParam(query.weights, 'weights');
  const weights = weightsOverride
    ? sanitizeWeights(weightsOverride, persona?.weights || DEFAULT_WEIGHTS)
    : sanitizeWeights(persona?.weights, DEFAULT_WEIGHTS);

  const events = await GeopoliticalEvent.find({}).lean();
  const affinityFor = (event) => {
    if (!personalizationApplied || !persona?.dataVector) return 0;
    const dv = persona.dataVector;
    const text = [event.title, event.subtitle, event.clusterId, event.emergingTrend?.label]
      .join(' ').toLowerCase();
    let score = 0;
    for (const topic of [...(dv.topics || []), ...(dv.interests || [])]) {
      if (topic && text.includes(String(topic).toLowerCase())) score += 2;
    }
    for (const want of dv.wants || []) {
      for (const word of String(want).toLowerCase().split(/\s+/)) {
        if (word.length > 3 && text.includes(word)) score += 1;
      }
    }
    const eventRegions = event.regionTags || [];
    let regionMatches = 0;
    for (const region of dv.regions || []) {
      if (eventRegions.some((tag) => String(tag).toLowerCase() === String(region).toLowerCase())) regionMatches += 1;
    }
    score += Math.min(1, regionMatches);
    return score;
  };
  const ranked = events
    .map((event) => {
      const { score, breakdown } = calculateImportance(event.features, weights);
      const affinity = affinityFor(event);
      return {
        id: event._id,
        slug: event.slug,
        title: event.title,
        subtitle: event.subtitle,
        image: event.image || '',
        imageCredit: event.imageCredit || '',
        clusterId: event.clusterId,
        regionTags: event.regionTags,
        emergingTrend: event.emergingTrend,
        confidenceScore: event.confidenceScore,
        eventDate: event.eventDate,
        status: event.status,
        features: event.features,
        perspectiveCount: event.perspectiveCount || 5,
        citationCount: event.citations?.length || 0,
        importanceScore: score,
        personaAffinity: affinity,
        feedScore: Math.round((score + affinity) * 10) / 10,
        scoreBreakdown: breakdown,
        layers: {
          brief: { minutes: event.layers?.brief?.minutes, title: event.layers?.brief?.title },
          intermediate: { minutes: event.layers?.intermediate?.minutes, title: event.layers?.intermediate?.title },
          extended: { minutes: event.layers?.extended?.minutes, title: event.layers?.extended?.title },
        },
      };
    })
    .sort((a, b) => {
      const left = personalizationApplied && persona ? b.feedScore - a.feedScore : b.importanceScore - a.importanceScore;
      if (left !== 0) return left;
      return new Date(b.eventDate) - new Date(a.eventDate);
    })
    .map((event, index) => ({ ...event, rank: index + 1 }));

  return {
    events: ranked,
    meta: {
      count: ranked.length,
      weights,
      personaId: persona?._id || null,
      personaName: persona?.name || null,
      personalizationApplied,
      rankedAt: new Date().toISOString(),
    },
  };
}

function serializeCitation(doc, index) {
  return {
    index,
    id: doc._id,
    key: doc.key,
    sourceName: doc.sourceName,
    sourceType: doc.sourceType,
    url: doc.url,
    publishedAt: doc.publishedAt,
    originalLanguage: doc.originalLanguage,
    translationStatus: doc.translationStatus,
    dedupClusterId: doc.dedupClusterId,
    stance: doc.stance,
    reliability: doc.reliability,
    excerpt: doc.excerpt,
  };
}

export async function getEventDetail(idOrSlug) {
  const event = await resolveEvent(idOrSlug);
  const citations = await SourceEvidence.find({ event: event._id }).lean();
  const byId = new Map(citations.map((c) => [String(c._id), c]));
  const ordered = (event.citations || []).map((id) => byId.get(String(id))).filter(Boolean);

  return {
    ...event.toJSON(),
    citations: ordered.map((citation, index) => serializeCitation(citation, index + 1)),
  };
}

export async function getEventPerspectives(idOrSlug) {
  const event = await resolveEvent(idOrSlug);
  const perspectives = await Perspective.find({ event: event._id }).populate('claims.evidence').lean();
  const order = new Map(PERSPECTIVE_COUNTRIES.map((country, index) => [country, index]));
  perspectives.sort((a, b) => order.get(a.country) - order.get(b.country));

  const stances = perspectives.map((p) => p.stance).sort((a, b) => a - b);
  const center = stances.length ? stances[Math.floor(stances.length / 2)] : 0;

  const serialized = perspectives.map((p) => ({
    ...p,
    id: p._id,
    alignment: p.stance === center ? 'consensus' : Math.abs(p.stance - center) >= 2 ? 'dissent' : 'lean',
    claims: p.claims.map((claim) => ({
      text: claim.text,
      status: claim.status,
      evidence: (claim.evidence || []).map((ev) => ({
        id: ev._id,
        sourceName: ev.sourceName,
        sourceType: ev.sourceType,
        url: ev.url,
        stance: ev.stance,
        reliability: ev.reliability,
        excerpt: ev.excerpt,
        originalLanguage: ev.originalLanguage,
      })),
    })),
  }));

  return {
    event: {
      id: event._id,
      slug: event.slug,
      title: event.title,
      subtitle: event.subtitle,
      clusterId: event.clusterId,
      regionTags: event.regionTags,
      confidenceScore: event.confidenceScore,
      eventDate: event.eventDate,
    },
    perspectives: serialized,
    consensus: {
      centerStance: center,
      alignedCountries: serialized.filter((p) => p.alignment === 'consensus').map((p) => p.country),
      dissentingCountries: serialized.filter((p) => p.alignment === 'dissent').map((p) => p.country),
    },
  };
}

export async function getEventPartyPositions(idOrSlug) {
  const event = await resolveEvent(idOrSlug);
  const parties = await PartyPosition.find({ event: event._id }).lean();
  const sorted = parties.sort((a, b) => {
    if (a.country !== b.country) return a.country.localeCompare(b.country);
    return a.party.localeCompare(b.party);
  });
  const stances = sorted.map((p) => p.stance).sort((a, b) => a - b);
  const center = stances.length ? stances[Math.floor(stances.length / 2)] : 0;
  const serialized = sorted.map((p) => ({
    ...p,
    id: p._id,
    alignment: p.stance === center ? 'consensus' : Math.abs(p.stance - center) >= 2 ? 'dissent' : 'lean',
  }));
  return {
    event: {
      id: event._id,
      slug: event.slug,
      title: event.title,
      subtitle: event.subtitle,
      clusterId: event.clusterId,
      regionTags: event.regionTags,
      confidenceScore: event.confidenceScore,
      eventDate: event.eventDate,
    },
    parties: serialized,
    consensus: {
      centerStance: center,
      alignedParties: serialized.filter((p) => p.alignment === 'consensus').map((p) => p.shortName),
      dissentingParties: serialized.filter((p) => p.alignment === 'dissent').map((p) => p.shortName),
    },
  };
}

export async function getEventGraph(idOrSlug) {
  const event = await resolveEvent(idOrSlug);
  const [nodes, edges] = await Promise.all([
    PeaceGraphNode.find({ event: event._id }).lean(),
    PeaceGraphEdge.find({ event: event._id }).lean(),
  ]);

  const degree = new Map();
  for (const edge of edges) {
    degree.set(edge.source, (degree.get(edge.source) || 0) + 1);
    degree.set(edge.target, (degree.get(edge.target) || 0) + 1);
  }

  const typeCounts = nodes.reduce((acc, node) => {
    acc[node.type] = (acc[node.type] || 0) + 1;
    return acc;
  }, {});

  return {
    event: {
      id: event._id,
      slug: event.slug,
      title: event.title,
      subtitle: event.subtitle,
      clusterId: event.clusterId,
    },
    nodes: nodes.map((node) => ({
      ...node,
      id: node.nodeId,
      degree: degree.get(node.nodeId) || 0,
    })),
    edges: edges.map((edge) => ({ ...edge, id: edge.edgeId })),
    novelSolutions: event.novelSolutions || [],
    stats: {
      nodeCount: nodes.length,
      edgeCount: edges.length,
      typeCounts,
      interventionCount: typeCounts.intervention || 0,
      solutionCount: (event.novelSolutions || []).length,
    },
  };
}

export async function searchGraphNodes(query = {}) {
  const filter = {};
  if (query.eventId && mongoose.isValidObjectId(query.eventId)) filter.event = query.eventId;
  if (query.type) filter.type = query.type;

  const nodes = await PeaceGraphNode.find(filter).limit(300).lean();
  const q = String(query.q || '').trim().toLowerCase();
  const limit = Math.min(80, Math.max(1, Number(query.limit) || 30));
  const events = await GeopoliticalEvent.find({ _id: { $in: nodes.map((n) => n.event) } })
    .select('title slug clusterId')
    .lean();
  const eventMap = new Map(events.map((e) => [String(e._id), e]));

  const scored = nodes
    .map((node) => {
      const haystack = `${node.label} ${node.description} ${node.type}`.toLowerCase();
      const score = q ? (node.label.toLowerCase().includes(q) ? 3 : 0) + (haystack.includes(q) ? 1 : 0) : 1;
      return { node, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.node.label.localeCompare(b.node.label))
    .slice(0, limit)
    .map(({ node }) => {
      const event = eventMap.get(String(node.event));
      return {
        id: `${node.event}-${node.nodeId}`,
        nodeId: node.nodeId,
        label: node.label,
        type: node.type,
        description: node.description,
        eventId: node.event,
        eventTitle: event?.title || 'Event',
        eventSlug: event?.slug || '',
        clusterId: event?.clusterId || '',
      };
    });

  return { results: scored, count: scored.length };
}
