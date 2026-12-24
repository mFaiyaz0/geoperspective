import {
  listEvents as listEventsService,
  getEventDetail,
  getEventPerspectives,
  getEventPartyPositions,
  getEventGraph,
  searchGraphNodes,
} from '../services/eventService.js';

export async function listEvents(req, res) {
  const result = await listEventsService(req.query);
  res.json(result);
}

export async function getEvent(req, res) {
  const result = await getEventDetail(req.params.id);
  res.json(result);
}

export async function listPerspectives(req, res) {
  const result = await getEventPerspectives(req.params.id);
  res.json(result);
}

export async function listPartyPositions(req, res) {
  const result = await getEventPartyPositions(req.params.id);
  res.json(result);
}

export async function getGraph(req, res) {
  const result = await getEventGraph(req.params.id);
  res.json(result);
}

export async function searchGraph(req, res) {
  const result = await searchGraphNodes(req.query);
  res.json(result);
}
