import assert from 'node:assert/strict';

const BASE = process.env.API_BASE || 'http://localhost:5050';

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const contentType = response.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await response.json() : await response.text();
  if (!response.ok) throw new Error(`${options.method || 'GET'} ${path} → ${response.status}: ${JSON.stringify(body).slice(0, 300)}`);
  return body;
}

const pass = (label) => console.log(`  ✓ ${label}`);

async function main() {
  console.log(`GeoPerspective API smoke test → ${BASE}`);

  const health = await request('/api/health');
  assert.equal(health.status, 'ok');
  pass('health check');

  const baseFeed = await request('/api/events');
  assert.equal(baseFeed.events.length, 4);
  assert.ok(baseFeed.events.every((e, i, arr) => i === 0 || arr[i - 1].importanceScore >= e.importanceScore));
  pass(`default feed ranked (${baseFeed.events.length} events, top: ${baseFeed.events[0].clusterId})`);

  const { personas: seededPersonas } = await request('/api/personas');
  assert.ok(seededPersonas.length >= 5);
  const persona = seededPersonas[0];
  const trendWeights = { emergingTrends: 100, expertImpact: 0, historicalPrecedent: 0, regionalProximity: 0, humanitarianImpact: 0 };
  const humanWeights = { emergingTrends: 0, expertImpact: 0, historicalPrecedent: 0, regionalProximity: 0, humanitarianImpact: 100 };
  const trendFeed = await request(`/api/events?personaId=${persona.id}&weights=${encodeURIComponent(JSON.stringify(trendWeights))}`);
  const humanFeed = await request(`/api/events?personaId=${persona.id}&weights=${encodeURIComponent(JSON.stringify(humanWeights))}`);
  assert.notEqual(trendFeed.events[0].id, humanFeed.events[0].id, 'weight changes should re-rank the feed');
  assert.equal(trendFeed.events[0].importanceScore, trendFeed.events[0].features.emergingTrends);
  assert.equal(humanFeed.events[0].importanceScore, humanFeed.events[0].features.humanitarianImpact);
  pass('dynamic weight re-ranking (emerging-trends lens vs humanitarian lens produce different leaders)');

  const neutral = await request('/api/events?personalization=false');
  assert.equal(neutral.meta.personalizationApplied, false);
  pass('personalisation opt-out returns neutral ranking');

  const event = await request(`/api/events/${baseFeed.events[0].slug}`);
  assert.ok(event.layers.brief.paragraphs.length > 0 && event.layers.intermediate.sections.length > 0 && event.layers.extended.sections.length > 0);
  assert.ok(event.citations.length >= 8 && event.citations.every((c) => c.index >= 1 && c.url && c.excerpt));
  assert.ok(event.layers.extended.timeline.length >= 5);
  pass(`event detail with three progressive layers and ${event.citations.length} numbered citations`);

  const perspectiveData = await request(`/api/events/${event.id}/perspectives`);
  assert.deepEqual(perspectiveData.perspectives.map((p) => p.country), ['India', 'US', 'China', 'Russia', 'EU']);
  assert.ok(perspectiveData.perspectives.every((p) => p.claims.length >= 3 && p.claims.every((c) => c.evidence.length > 0)));
  assert.ok(perspectiveData.perspectives.some((p) => p.claims.some((c) => c.status === 'contradicted')));
  pass('five-country perspective matrix with tagged claims and evidence');

  const graph = await request(`/api/events/${event.id}/graph`);
  const nodeIds = new Set(graph.nodes.map((n) => n.nodeId));
  assert.ok(graph.nodes.length >= 19 && graph.edges.length >= 40);
  assert.ok(graph.edges.every((e) => nodeIds.has(e.source) && nodeIds.has(e.target)));
  assert.deepEqual(new Set(graph.nodes.map((n) => n.type)), new Set(['event', 'stakeholder', 'historical', 'evidence', 'intervention', 'outcome']));
  assert.ok(graph.novelSolutions.length >= 3 && graph.novelSolutions.every((s) => s.nodeIds.every((id) => nodeIds.has(id))));
  pass(`Peace Solution Graph: ${graph.nodes.length} nodes, ${graph.edges.length} typed edges, 6 node types, ${graph.novelSolutions.length} novel syntheses`);

  const search = await request('/api/graph/search?q=hotline&limit=10');
  assert.ok(search.results.length >= 1);
  pass(`graph node search returns ${search.results.length} matches for “hotline”`);

  const scenarios = await request(`/api/scenarios/${event.id}`);
  assert.equal(scenarios.scenarios.length, 3);
  const scenario = scenarios.scenarios[0];
  const defaults = Object.fromEntries(scenario.parameters.map((p) => [p.key, p.defaultValue]));
  const baselineSim = await request('/api/scenarios/simulate', { method: 'POST', body: JSON.stringify({ eventId: event.id, scenarioId: scenario.scenarioId, parameters: defaults }) });
  assert.equal(baselineSim.outcomes.length, scenario.outcomes.length);
  assert.equal(baselineSim.criteria.length, 7);
  const changed = { ...defaults };
  for (const parameter of scenario.parameters) {
    if (parameter.type === 'slider') changed[parameter.key] = Number(parameter.defaultValue) === Number(parameter.max) ? parameter.min : parameter.max;
    if (parameter.type === 'toggle') changed[parameter.key] = !parameter.defaultValue;
    if (parameter.type === 'select') {
      const alternative = (parameter.options || []).find((option) => option.value !== parameter.defaultValue);
      if (alternative) changed[parameter.key] = alternative.value;
    }
  }
  const changedSim = await request('/api/scenarios/simulate', { method: 'POST', body: JSON.stringify({ eventId: event.id, scenarioId: scenario.scenarioId, parameters: changed }) });
  assert.ok(changedSim.outcomes.some((o, i) => o.simulated !== baselineSim.outcomes[i].simulated), 'changed levers should move outcomes');
  assert.ok(changedSim.criteria.every((c) => c.simulated >= 0 && c.simulated <= 100));
  assert.ok(changedSim.pathway.every((s) => ['ready', 'locked'].includes(s.status)));
  pass(`scenario simulation: baseline feasibility ${baselineSim.overallFeasibility} → ${changedSim.overallFeasibility} with changed levers, ${changedSim.pathway.filter((s) => s.status === 'ready').length}/${changedSim.pathway.length} steps ready`);

  const qa = await request('/api/qa', { method: 'POST', body: JSON.stringify({ question: 'How do India and China frame the border disengagement?' }) });
  assert.equal(qa.intent, 'perspectives');
  assert.ok(qa.answer.length > 200 && qa.citations.length >= 2 && qa.confidenceScore >= 50);
  assert.ok(qa.graphLinks.length >= 3 && qa.graphLinks.every((l) => l.eventId && l.nodeId));
  pass(`grounded Q&A (intent: ${qa.intent}, confidence ${qa.confidenceScore}%, ${qa.citations.length} citations, ${qa.graphLinks.length} graph links)`);

  const qaSolution = await request('/api/qa', { method: 'POST', body: JSON.stringify({ question: 'What novel peace solutions exist for the Red Sea corridor?' }) });
  assert.equal(qaSolution.intent, 'solutions');
  assert.ok(qaSolution.grounding.eventSlug.includes('red-sea'));
  pass(`Q&A intent routing for solutions (${qaSolution.grounding.eventTitle})`);

  const qaUnknown = await request('/api/qa', { method: 'POST', body: JSON.stringify({ question: 'Who won the 1998 Martian cricket league?' }) });
  assert.ok(qaUnknown.confidenceScore < 30 && qaUnknown.citations.length === 0);
  pass('ungrounded question is refused with low confidence');

  const created = await request('/api/personas', { method: 'POST', body: JSON.stringify({ name: `Smoke Test Lens ${Date.now()}`, description: 'Temporary persona created by smoke test.', weights: { emergingTrends: 70, expertImpact: 60, historicalPrecedent: 50, regionalProximity: 80, humanitarianImpact: 55 }, regionFocus: ['India', 'China'] }) });
  assert.ok(created.persona.id && created.persona.isPredefined === false);
  const updated = await request(`/api/personas/${created.persona.id}`, { method: 'PUT', body: JSON.stringify({ weights: { emergingTrends: 10, expertImpact: 20, historicalPrecedent: 30, regionalProximity: 40, humanitarianImpact: 95 }, savedScenarios: [scenario._id], dataVector: { topics: [], regions: [], readingDepth: 'brief', preferredLanguages: [], interactionSignals: 0 } }) });
  assert.equal(updated.persona.weights.humanitarianImpact, 95);
  assert.equal(updated.persona.savedScenarios.length, 1);
  assert.equal(updated.persona.dataVector.interactionSignals, 0);
  await request(`/api/personas/${created.persona.id}`, { method: 'DELETE' });
  pass('persona create, weight/saved-scenario/data-vector update, and delete');

  const governance = await request('/api/governance/sources');
  assert.equal(governance.pipeline.length, 8);
  assert.ok(governance.sources.length >= 40 && governance.contradictions.length >= 5 && governance.provenance.length >= 10);
  assert.ok(governance.sources.some((s) => s.translationStatus !== 'original' && s.originalLanguage !== 'English'));
  pass(`governance audit: 8 pipeline layers, ${governance.sources.length} provenance records, ${governance.contradictions.length} contradiction flags`);

  const page = await request('/');
  assert.ok(typeof page === 'string' && page.includes('GeoPerspective'));
  pass('production client bundle served by Express');

  console.log('\nAll smoke checks passed.');
}

main().catch((error) => {
  console.error('\nSmoke test failed:', error.message);
  process.exit(1);
});
