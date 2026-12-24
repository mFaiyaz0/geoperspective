import GeopoliticalEvent from '../models/GeopoliticalEvent.js';
import Perspective from '../models/Perspective.js';
import SourceEvidence from '../models/SourceEvidence.js';
import Scenario from '../models/Scenario.js';
import { PeaceGraphNode } from '../models/PeaceGraph.js';
import { getScenarioBaseline } from './scenarioService.js';

const STOPWORDS = new Set(
  `a an the and or but if then than that this those these is are was were be been being am do does did doing have has had having i me my we our you your they them their it its of in on at to for from by with about into over after before under between during without within across per as so such no not only own same too very can will just should now what which who whom whose when where why how all any both each few more most other some could would may might must shall tell explain describe give show compare please current currently latest recent`
    .split(/\s+/)
);

const COUNTRY_ALIASES = {
  India: ['india', 'indian', 'new delhi', 'delhi'],
  US: ['us', 'u.s', 'usa', 'united states', 'america', 'american', 'washington'],
  China: ['china', 'chinese', 'beijing', 'prc'],
  Russia: ['russia', 'russian', 'moscow', 'kremlin'],
  EU: ['eu', 'europe', 'european', 'brussels', 'european union'],
};

const SYNONYMS = {
  deescalation: 'de-escalation',
  deescalate: 'de-escalate',
  tensions: 'tension',
  conflicts: 'conflict',
  minerals: 'mineral',
  supplies: 'supply',
  chains: 'chain',
  shipping: 'shipping',
  maritime: 'maritime',
  rivers: 'river',
  treaties: 'treaty',
  perspectives: 'perspective',
  narratives: 'narrative',
  interventions: 'intervention',
  solutions: 'solution',
  economies: 'economy',
  economic: 'economy',
  humanitarian: 'humanitarian',
};

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stem(word) {
  if (word.length > 5 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.length > 4 && word.endsWith('ing')) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith('ed')) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function tokenize(text) {
  const base = normalize(text).split(' ').filter(Boolean);
  const tokens = new Set();
  for (const raw of base) {
    if (STOPWORDS.has(raw)) continue;
    const mapped = SYNONYMS[raw] || raw;
    if (mapped.length < 2) continue;
    tokens.add(stem(mapped));
    for (const part of mapped.split('-')) {
      if (part.length >= 2) tokens.add(stem(part));
    }
  }
  return [...tokens];
}

function countHits(haystack, tokens) {
  let score = 0;
  let matched = 0;
  const lower = ` ${normalize(haystack)} `;
  for (const token of tokens) {
    const stemmed = stem(token);
    const forms = new Set([token, stemmed, `${stemmed}s`, `${stemmed}es`]);
    let hit = false;
    for (const form of forms) {
      if (form.length < 2) continue;
      const pattern = form.includes('-') ? form : `\\b${form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`;
      const regex = new RegExp(pattern, 'g');
      const matches = lower.match(regex);
      if (matches) {
        score += matches.length;
        hit = true;
      }
    }
    if (hit) matched += 1;
  }
  return { score, matched };
}

function stripCitations(text) {
  return String(text || '').replace(/\[\[\d+\]\]/g, '').replace(/\s{2,}/g, ' ').trim();
}

function trimSentence(text, max = 360) {
  const clean = String(text || '').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastPeriod = cut.lastIndexOf('. ');
  return lastPeriod > max * 0.55 ? cut.slice(0, lastPeriod + 1) : `${cut.trim()}…`;
}

function detectIntent(question) {
  const q = question.toLowerCase();
  if (/\b(fram(e|ing)|perspective|narrative|portray|compare|stance|how do .* (see|view|respond)|what do .* (say|think)|countries|country views?)\b/.test(q)) return 'perspectives';
  if (/\b(solution|solutions|intervention|interventions|peace|what can|recommend|novel|reconcile|de-?escalat|proposal|proposals)\b/.test(q)) return 'solutions';
  if (/\b(what if|scenario|scenarios|simulat|forecast|outcome|outcomes|consequence|what happens if|risk of)\b/.test(q)) return 'scenario';
  if (/\b(why|cause|causes|root|reason|reasons|blame|responsib)\b/.test(q)) return 'causes';
  if (/\b(evidence|source|sources|verify|proof|claim|claims|contradict|corroborat|cite|citation|reliable|reliability)\b/.test(q)) return 'evidence';
  return 'summary';
}

export async function answerQuestion({ question }) {
  const cleanQuestion = String(question || '').trim();
  if (cleanQuestion.length < 3) {
    throw Object.assign(new Error('Please ask a question with at least a few words.'), { status: 400 });
  }
  const tokens = tokenize(cleanQuestion);
  const intent = detectIntent(cleanQuestion);

  const [events, perspectives, nodes, scenarios] = await Promise.all([
    GeopoliticalEvent.find({}).lean(),
    Perspective.find({}).populate('claims.evidence').lean(),
    PeaceGraphNode.find({}).lean(),
    Scenario.find({}).lean(),
  ]);

  const perspectivesByEvent = groupBy(perspectives, (p) => String(p.event));
  const nodesByEvent = groupBy(nodes, (n) => String(n.event));
  const scenariosByEvent = groupBy(scenarios, (s) => String(s.event));

  const rankedEvents = events
    .map((event) => {
      const per = perspectivesByEvent.get(String(event._id)) || [];
      const nds = nodesByEvent.get(String(event._id)) || [];
      const scs = scenariosByEvent.get(String(event._id)) || [];
      const corpusParts = [
        { text: `${event.title} ${event.title} ${event.subtitle} ${event.regionTags.join(' ')} ${event.clusterId}`, weight: 4 },
        { text: [event.layers?.brief?.title, event.layers?.brief?.takeaway, ...(event.layers?.brief?.paragraphs || []), ...(event.layers?.brief?.keyFacts || [])].join(' '), weight: 2 },
        { text: [event.layers?.intermediate?.title, event.layers?.intermediate?.takeaway, ...(event.layers?.intermediate?.sections || []).flatMap((s) => [s.heading, ...(s.paragraphs || [])])].join(' '), weight: 1.5 },
        { text: [event.layers?.extended?.title, event.layers?.extended?.takeaway, ...(event.layers?.extended?.sections || []).flatMap((s) => [s.heading, ...(s.paragraphs || [])])].join(' '), weight: 1 },
        { text: per.map((p) => `${p.country} ${p.stanceLabel} ${p.coreNarrative} ${p.attributedCauses} ${p.strategicInterests.join(' ')} ${p.proposedResponses.join(' ')}`).join(' '), weight: 2 },
        { text: nds.map((n) => `${n.label} ${n.description} ${n.detail}`).join(' '), weight: 1.5 },
        { text: scs.map((s) => `${s.title} ${s.summary} ${s.approach}`).join(' '), weight: 1.5 },
        { text: (event.novelSolutions || []).map((s) => `${s.title} ${s.rationale} ${s.mechanism}`).join(' '), weight: 1.5 },
      ];
      let score = 0;
      let matchedTokens = new Set();
      for (const part of corpusParts) {
        const hits = countHits(part.text, tokens);
        score += hits.score * part.weight;
        if (hits.matched) {
          for (const token of tokens) {
            if (countHits(part.text, [token]).matched) matchedTokens.add(token);
          }
        }
      }
      return { event, score, matchedTokens };
    })
    .sort((a, b) => b.score - a.score);

  const top = rankedEvents[0];
  const followUpPool = rankedEvents.slice(0, 3);

  if (!top || top.score === 0) {
    return {
      answer: `I could not ground that question in the current GeoPerspective repository. The knowledge base covers four clusters: the India–China border disengagement and trade talks, the EU Critical Minerals and Supply Chain Resilience Act, Red Sea maritime security negotiations, and the trans-boundary river basin climate treaty. Try naming one of those events or a specific stakeholder, and I will answer only from cited sources.`,
      confidenceScore: 18,
      intent,
      citations: [],
      graphLinks: [],
      relatedEvents: rankedEvents.slice(0, 3).map(eventSummary),
      followUps: buildFollowUps(rankedEvents[0]?.event, rankedEvents[0]),
      grounding: { eventsMatched: 0, tokens: tokens.length, coverage: 0 },
      answeredAt: new Date().toISOString(),
    };
  }

  const event = top.event;
  const per = perspectivesByEvent.get(String(event._id)) || [];
  const nds = nodesByEvent.get(String(event._id)) || [];
  const scs = scenariosByEvent.get(String(event._id)) || [];
  const coverage = tokens.length ? top.matchedTokens.size / tokens.length : 0;

  const initialCitations = await SourceEvidence.find({ event: event._id }).lean();
  const byId = new Map(initialCitations.map((c) => [String(c._id), c]));
  const ordered = (event.citations || []).map((id) => byId.get(String(id))).filter(Boolean);
  const citeList = ordered.map((doc, index) => ({ ...doc, index: index + 1 }));
  const indexById = new Map(citeList.map((c) => [String(c._id), c.index]));

  const ensureCitation = (evidence) => {
    if (!evidence) return 1;
    const doc = evidence._id ? evidence : byId.get(String(evidence));
    if (!doc) return 1;
    const id = String(doc._id);
    if (indexById.has(id)) return indexById.get(id);
    const entry = { ...doc, index: citeList.length + 1 };
    citeList.push(entry);
    indexById.set(id, entry.index);
    return entry.index;
  };
  const firstCitationFor = (perspective) => {
    for (const claim of perspective.claims || []) {
      if (claim.evidence?.length) return ensureCitation(claim.evidence[0]);
      if (claim.evidence && claim.evidence.sourceName) return ensureCitation(claim.evidence);
    }
    return 1;
  };
  const nodeCitation = (node) => {
    const n = Number(node?.attributes?.citation);
    return Number.isFinite(n) && n >= 1 && n <= citeList.length ? n : 1;
  };

  const paragraphs = [];
  const graphLinks = [];
  const addGraphLink = (node, reason) => {
    if (!node || graphLinks.length >= 6) return;
    if (graphLinks.some((link) => link.nodeId === node.nodeId)) return;
    graphLinks.push({
      nodeId: node.nodeId,
      label: node.label,
      type: node.type,
      reason,
      eventId: event._id,
      eventSlug: event.slug,
      eventTitle: event.title,
    });
  };
  const eventNode = nds.find((n) => n.type === 'event');
  addGraphLink(eventNode, 'Event anchor');

  const mentionedCountries = Object.entries(COUNTRY_ALIASES)
    .filter(([, aliases]) => aliases.some((alias) => new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(cleanQuestion)))
    .map(([country]) => country);

  const perspectiveScore = (p) => {
    const text = `${p.country} ${p.stanceLabel} ${p.coreNarrative} ${p.attributedCauses} ${p.strategicInterests.join(' ')} ${p.proposedResponses.join(' ')}`;
    return countHits(text, tokens).score + (mentionedCountries.includes(p.country) ? 6 : 0);
  };
  const rankedPerspectives = [...per].sort((a, b) => perspectiveScore(b) - perspectiveScore(a));
  const relevantPerspectives = mentionedCountries.length
    ? per.filter((p) => mentionedCountries.includes(p.country))
    : rankedPerspectives.slice(0, 2);
  const countryList = (mentionedCountries.length ? mentionedCountries : relevantPerspectives.map((p) => p.country)).join(', ');

  const buildPerspectiveParagraph = (p) => {
    const cite = firstCitationFor(p);
    return `**${p.country} — ${p.stanceLabel}.** ${trimSentence(p.coreNarrative, 420)} It attributes the core causes to: ${trimSentence(p.attributedCauses, 260)} Its first proposed response is to ${lowerFirst(trimSentence(p.proposedResponses[0] || '', 220))} [${cite}]`;
  };

  if (intent === 'perspectives') {
    paragraphs.push(
      `${event.title} exposes a ${relevantPerspectives.length >= 2 ? 'real' : 'clear'} fracture in how ecosystems frame the same facts. Below is the grounded comparison for ${countryList}, drawn from official, media and research sources in the repository.`
    );
    for (const p of relevantPerspectives) {
      paragraphs.push(buildPerspectiveParagraph(p));
      const stakeNode = nds.find((n) => n.type === 'stakeholder' && normalize(n.label).includes(normalize(p.country === 'US' ? 'United States' : p.country === 'EU' ? 'European Union' : p.country)));
      addGraphLink(stakeNode, `${p.country} stakeholder position`);
    }
    const excluded = per.filter((p) => !relevantPerspectives.includes(p));
    if (excluded.length) {
      paragraphs.push(
        `For contrast, ${excluded.map((p) => `${p.country} frames the issue as “${p.stanceLabel.toLowerCase()}”`).join('; ')}. Open the Perspective Comparison view to read all five columns side by side.`
      );
    }
  } else if (intent === 'solutions') {
    const interventions = nds
      .filter((n) => n.type === 'intervention')
      .map((n) => ({ node: n, score: countHits(`${n.label} ${n.description} ${n.detail}`, tokens).score + (n.degree || 0) * 0.05 }))
      .sort((a, b) => b.score - a.score);
    paragraphs.push(
      `The repository points to ${Math.min(3, interventions.length)} interventions with the strongest grounding in ${event.title}, together with adapted ideas that combine precedents and shared stakeholder interests.`
    );
    for (const { node } of interventions.slice(0, 3)) {
      paragraphs.push(`**${node.label}.** ${trimSentence(node.description, 300)} ${trimSentence(node.detail, 300)} [${nodeCitation(node)}]`);
      addGraphLink(node, 'Intervention');
    }
    for (const solution of (event.novelSolutions || []).slice(0, 2)) {
      paragraphs.push(`**Novel synthesis — ${solution.title}.** ${trimSentence(solution.rationale, 300)} Mechanism: ${trimSentence(solution.mechanism, 260)} (novelty ${solution.noveltyScore}/100, evidence strength ${solution.evidenceStrength}/100).`);
      for (const nodeId of (solution.nodeIds || []).slice(0, 2)) addGraphLink(nds.find((n) => n.nodeId === nodeId), 'Novel solution component');
    }
    addOutcomeLink(nds, addGraphLink);
  } else if (intent === 'scenario') {
    const sortedScenarios = [...scs].sort((a, b) => getScenarioBaseline(b) - getScenarioBaseline(a));
    const scenario = sortedScenarios[0];
    if (scenario) {
      paragraphs.push(
        `The Scenario Engine currently models ${scs.length} pathways for ${event.title}. The highest-scoring baseline is **${scenario.title}** with an overall multi-criteria score of ${getScenarioBaseline(scenario)}/100 over ${scenario.horizon}.`
      );
      paragraphs.push(`${trimSentence(scenario.summary, 360)} Its first step is “${scenario.pathway?.[0]?.title || 'not specified'}”, followed by ${scenario.pathway?.slice(1, 3).map((s) => `“${s.title}”`).join(' and ')}. [1]`);
      const topOutcomes = [...scenario.outcomes].sort((a, b) => b.baseline - a.baseline);
      paragraphs.push(
        `The headline projected indicators at baseline are ${topOutcomes.slice(0, 3).map((o) => `${o.label.toLowerCase()} at ${o.baseline}${o.unit === '$bn' ? 'bn' : o.unit}`).join(', ')}. Adjust the what-if levers in Scenario Explorer to recalculate these outcomes live; the simulation is a transparent sensitivity model, not a forecast. [${nodeCitation(nds.find((n) => n.type === 'event'))}]`
      );
      addGraphLink(nds.find((n) => n.type === 'outcome'), 'Potential outcome');
      addOutcomeLink(nds, addGraphLink);
    }
  } else if (intent === 'causes') {
    paragraphs.push(
      `Across the sourced perspectives on ${event.title}, responsibility is contested rather than settled. The strongest disagreement sits between ${rankedPerspectives[0]?.country || 'the main parties'} and ${rankedPerspectives[1]?.country || 'other stakeholders'}.`
    );
    for (const p of rankedPerspectives.slice(0, 3)) {
      paragraphs.push(`**${p.country}’s causal story.** ${trimSentence(p.attributedCauses, 330)} [${firstCitationFor(p)}]`);
    }
    const historical = nds.filter((n) => n.type === 'historical').slice(0, 2);
    for (const node of historical) {
      paragraphs.push(`**Historical context — ${node.label}.** ${trimSentence(node.description, 300)} [${nodeCitation(node)}]`);
      addGraphLink(node, 'Historical context');
    }
  } else if (intent === 'evidence') {
    const stances = ['supporting', 'contradicting', 'contextual'];
    paragraphs.push(
      `Source traceability for ${event.title} rests on ${citeList.length} evidence documents, each with provenance, deduplication and translation metadata. Here is how the record splits by evidentiary posture.`
    );
    for (const stance of stances) {
      const matching = citeList.filter((c) => c.stance === stance).slice(0, 2);
      if (!matching.length) continue;
      paragraphs.push(
        `**${capitalize(stance)} evidence.** ${matching.map((c) => `${c.sourceName} (${c.sourceType}, reliability ${c.reliability}/100; translated: ${c.translationStatus.replace('_', ' ')}) reports: “${trimSentence(c.excerpt, 230)}” [${c.index}]`).join(' ')}`
      );
    }
    const evidenceNodes = nds.filter((n) => n.type === 'evidence').slice(0, 2);
    evidenceNodes.forEach((node) => addGraphLink(node, 'Evidence record'));
  } else {
    paragraphs.push(`**${event.title}.** ${trimSentence(stripCitations(event.layers?.brief?.takeaway || event.subtitle), 380)} [1]`);
    const brief = event.layers?.brief?.paragraphs || [];
    if (brief[0]) paragraphs.push(`${trimSentence(stripCitations(brief[0]), 430)} [1]`);
    if (brief[1]) paragraphs.push(`${trimSentence(stripCitations(brief[1]), 430)} [${Math.min(2, citeList.length)}]`);
    paragraphs.push(
      `The current assessment carries a confidence score of ${event.confidenceScore}/100 and a cluster tag of ${event.clusterId}. Because ${event.emergingTrend?.label?.toLowerCase() || 'the situation is evolving'}, I would treat the brief as a starting point and open the Perspective Comparison view for the contested interpretations.`
    );
    addGraphLink(nds.find((n) => n.type === 'outcome'), 'Potential outcome');
    const topIntervention = [...nds].filter((n) => n.type === 'intervention').sort((a, b) => (b.degree || 0) - (a.degree || 0))[0];
    addGraphLink(topIntervention, 'Intervention to watch');
  }

  const margin = Math.max(0, top.score - (rankedEvents[1]?.score || 0));
  const confidenceScore = Math.round(
    Math.min(96, Math.max(32, 34 + coverage * 48 + Math.min(1, margin / 12) * 14))
  );

  const answer = paragraphs.join('\n\n');
  const usedCitations = citeList.filter((c) => answer.includes(`[${c.index}]`)).map(publicCitation);

  return {
    answer,
    confidenceScore,
    intent,
    citations: usedCitations,
    graphLinks,
    relatedEvents: rankedEvents.slice(1, 3).map(eventSummary),
    followUps: buildFollowUps(event, top),
    grounding: {
      eventId: event._id,
      eventSlug: event.slug,
      eventTitle: event.title,
      eventsConsidered: rankedEvents.length,
      passagesRetrieved: citeList.length,
      tokens: tokens.length,
      coverage: Math.round(coverage * 100) / 100,
    },
    answeredAt: new Date().toISOString(),
  };
}

function addOutcomeLink(nodes, addGraphLink) {
  const outcome = nodes.find((n) => n.type === 'outcome');
  addGraphLink(outcome, 'Potential outcome');
}

function publicCitation(c) {
  const { _id, event, ...rest } = c;
  return { ...rest, id: _id };
}

function eventSummary(item) {
  return {
    id: item.event._id,
    slug: item.event.slug,
    title: item.event.title,
    subtitle: item.event.subtitle,
    regionTags: item.event.regionTags,
    confidenceScore: item.event.confidenceScore,
  };
}

function buildFollowUps(event, top) {
  if (!event) {
    return [
      'How do India, the US, China, Russia and the EU frame the border disengagement?',
      'What interventions could unlock progress on European critical minerals?',
      'What are the main risks to Red Sea shipping corridors?',
    ];
  }
  const country = top?.matchedTokens?.has(stem('india')) ? 'India and China' : 'the main stakeholders';
  return [
    `How do ${country} frame “${trimSentence(event.title, 70)}”?`,
    `What are the most promising peace solutions for “${trimSentence(event.title, 60)}”?`,
    `What evidence contradicts the dominant narrative on “${trimSentence(event.title, 55)}”?`,
  ];
}

function groupBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  }
  return map;
}

function lowerFirst(text) {
  if (!text) return '';
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
