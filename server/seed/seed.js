import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../src/db.js';
import GeopoliticalEvent from '../src/models/GeopoliticalEvent.js';
import Perspective from '../src/models/Perspective.js';
import PartyPosition from '../src/models/PartyPosition.js';
import SourceEvidence from '../src/models/SourceEvidence.js';
import Scenario from '../src/models/Scenario.js';
import UserPersona from '../src/models/UserPersona.js';
import { PeaceGraphNode, PeaceGraphEdge } from '../src/models/PeaceGraph.js';
import personas from './personas.js';
import indiaChina from './events/indiaChina.js';
import euMinerals from './events/euMinerals.js';
import redSea from './events/redSea.js';
import riverBasin from './events/riverBasin.js';
import partyPositionsBySlug from './partyPositions.js';

const datasets = [indiaChina, euMinerals, redSea, riverBasin];
const counts = { events: 0, sources: 0, perspectives: 0, parties: 0, nodes: 0, edges: 0, scenarios: 0, personas: 0 };

async function seed() {
  await connectDB();
  console.log('Connected to MongoDB. Clearing existing GeoPerspective collections…');

      await Promise.all([
    GeopoliticalEvent.deleteMany({}),
    Perspective.deleteMany({}),
    PartyPosition.deleteMany({}),
    SourceEvidence.deleteMany({}),
    PeaceGraphNode.deleteMany({}),
    PeaceGraphEdge.deleteMany({}),
    Scenario.deleteMany({}),
    UserPersona.deleteMany({}),
  ]);

  for (const dataset of datasets) {
    const { event, sources, perspectives, graph, scenarios } = dataset;
    const partyPositions = partyPositionsBySlug[event.slug] || [];
    const eventId = new mongoose.Types.ObjectId();

    const sourceDocs = await SourceEvidence.insertMany(sources.map((source) => ({ ...source, event: eventId })));
    const sourceByKey = new Map(sourceDocs.map((doc) => [doc.key, doc._id]));

    const citationIds = sources.map((source) => {
      const id = sourceByKey.get(source.key);
      if (!id) throw new Error(`Missing source for citation key ${source.key}`);
      return id;
    });

    await GeopoliticalEvent.create({ ...event, _id: eventId, citations: citationIds, novelSolutions: graph.novelSolutions });
    counts.events += 1;
    counts.sources += sourceDocs.length;

    const perspectiveDocs = perspectives.map((perspective) => ({
      ...perspective,
      event: eventId,
      claims: perspective.claims.map((claim) => ({
        text: claim.text,
        status: claim.status,
        evidence: (claim.evidenceKeys || []).map((key) => {
          const id = sourceByKey.get(key);
          if (!id) throw new Error(`Perspective claim for ${event.slug} refers to missing source key ${key}`);
          return id;
        }),
      })),
    }));
    await Perspective.insertMany(perspectiveDocs);
    counts.perspectives += perspectiveDocs.length;

    if (partyPositions?.length) {
      const partyDocs = partyPositions.map((p) => ({ ...p, event: eventId }));
      await PartyPosition.insertMany(partyDocs);
      counts.parties = (counts.parties || 0) + partyDocs.length;
    }

    const nodeIds = new Set(graph.nodes.map((node) => node.nodeId));
    if (nodeIds.size !== graph.nodes.length) throw new Error(`Duplicate nodeId in ${event.slug}`);
    for (const edge of graph.edges) {
      if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
        throw new Error(`Edge ${edge.edgeId} in ${event.slug} references a missing node (${edge.source} → ${edge.target})`);
      }
    }
    for (const solution of graph.novelSolutions) {
      for (const nodeId of solution.nodeIds) {
        if (!nodeIds.has(nodeId)) throw new Error(`Novel solution ${solution.id} in ${event.slug} references missing node ${nodeId}`);
      }
    }

    await PeaceGraphNode.insertMany(graph.nodes.map((node) => ({ ...node, event: eventId })));
    await PeaceGraphEdge.insertMany(graph.edges.map((edge) => ({ ...edge, event: eventId })));
    counts.nodes += graph.nodes.length;
    counts.edges += graph.edges.length;

    await Scenario.insertMany(scenarios.map((scenario) => ({ ...scenario, event: eventId })));
    counts.scenarios += scenarios.length;
    if (partyPositions?.length) {
      console.log(`     ${partyPositions.length} party positions`);
    }
    console.log(`  ✓ ${event.title} — ${sourceDocs.length} sources, ${perspectiveDocs.length} perspectives, ${graph.nodes.length} nodes, ${graph.edges.length} edges, ${scenarios.length} scenarios`);
  }

  await UserPersona.insertMany(personas.map((persona) => ({ ...persona, savedScenarios: [] })));
  counts.personas = personas.length;

  console.log('\nSeed complete:');
  console.log(`  Events: ${counts.events} | Sources: ${counts.sources} | Perspectives: ${counts.perspectives}`);
  console.log(`  Graph nodes: ${counts.nodes} | Graph edges: ${counts.edges} | Scenarios: ${counts.scenarios} | Personas: ${counts.personas}`);
  await mongoose.connection.close();
}

seed().catch(async (error) => {
  console.error('Seed failed:', error);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
