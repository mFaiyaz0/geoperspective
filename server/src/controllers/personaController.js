import mongoose from 'mongoose';
import UserPersona from '../models/UserPersona.js';
import Scenario from '../models/Scenario.js';
import { sanitizeWeights } from '../services/scoringService.js';

const REGIONS = ['Global', 'India', 'China', 'US', 'Russia', 'EU'];
const READING_DEPTHS = ['brief', 'intermediate', 'extended'];

function cleanRegionFocus(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map(String).filter((region) => REGIONS.includes(region)))];
}

function cleanWeights(value, fallback) {
  return sanitizeWeights(value && typeof value === 'object' ? value : {}, fallback);
}

const NEWS_CATEGORIES = ['general', 'world', 'technology', 'business', 'science', 'health', 'sports', 'entertainment', 'politics', 'finance', 'environment', 'programming', 'lifestyle', 'travel', 'culture', 'education', 'security', 'energy'];
const CONTENT_TYPES = ['breaking', 'analysis', 'data', 'human', 'policy', 'markets'];

function cleanStringList(value, existing = [], max = 12) {
  if (value === undefined) return existing;
  if (!Array.isArray(value)) return existing;
  return [...new Set(value.map((item) => String(item).trim()).filter(Boolean))].slice(0, max);
}

function cleanDataVector(value, existing = {}) {
  const input = value && typeof value === 'object' ? value : {};
  const topics = Array.isArray(input.topics)
    ? [...new Set(input.topics.map((t) => String(t).trim()).filter(Boolean))].slice(0, 12)
    : existing.topics || [];
  const interests = cleanStringList(input.interests, existing.interests || [], 12);
  const regions = input.regions !== undefined ? cleanRegionFocus(input.regions) : existing.regions || [];
  const readingDepth = READING_DEPTHS.includes(input.readingDepth) ? input.readingDepth : existing.readingDepth || 'intermediate';
  const preferredLanguages = Array.isArray(input.preferredLanguages)
    ? [...new Set(input.preferredLanguages.map((l) => String(l).trim()).filter(Boolean))].slice(0, 8)
    : existing.preferredLanguages || [];
  const interactionSignals = Number.isFinite(Number(input.interactionSignals))
    ? Math.max(0, Math.round(Number(input.interactionSignals)))
    : existing.interactionSignals || 0;
  const newsCategories = cleanStringList(input.newsCategories, existing.newsCategories || [], 8)
    .filter((item) => NEWS_CATEGORIES.includes(item));
  const contentTypes = cleanStringList(input.contentTypes, existing.contentTypes || [], 8)
    .filter((item) => CONTENT_TYPES.includes(item));
  const wants = cleanStringList(input.wants, existing.wants || [], 8);
  return { topics, interests, regions, readingDepth, preferredLanguages, interactionSignals, newsCategories, contentTypes, wants };
}

async function cleanSavedScenarios(value) {
  if (!Array.isArray(value)) return [];
  const ids = value.filter((id) => mongoose.isValidObjectId(id));
  const existing = await Scenario.find({ _id: { $in: ids } }).select('_id').lean();
  return existing.map((scenario) => scenario._id);
}

function validateName(name) {
  if (typeof name !== 'string' || name.trim().length < 2) {
    const error = new Error('Persona name must be at least 2 characters.');
    error.status = 400;
    throw error;
  }
  if (name.trim().length > 60) {
    const error = new Error('Persona name must be 60 characters or fewer.');
    error.status = 400;
    throw error;
  }
  return name.trim();
}

function handleDuplicate(error, res) {
  if (error?.code === 11000) {
    return res.status(409).json({ error: 'A persona with that name already exists.' });
  }
  throw error;
}

export async function listPersonas(_req, res) {
  const personas = await UserPersona.find({}).sort({ isPredefined: -1, name: 1 }).lean();
  res.json({ personas: personas.map((persona) => ({ ...persona, id: persona._id })) });
}

export async function createPersona(req, res) {
  const body = req.body || {};
  const name = validateName(body.name);
  const persona = new UserPersona({
    name,
    description: typeof body.description === 'string' ? body.description.trim().slice(0, 240) : '',
    isPredefined: false,
    weights: cleanWeights(body.weights),
    regionFocus: cleanRegionFocus(body.regionFocus),
    dataVector: cleanDataVector(body.dataVector),
    savedScenarios: [],
  });
  try {
    await persona.save();
  } catch (error) {
    return handleDuplicate(error, res);
  }
  res.status(201).json({ persona: persona.toJSON() });
}

export async function updatePersona(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid persona id.' });
  const persona = await UserPersona.findById(id);
  if (!persona) return res.status(404).json({ error: 'Persona not found.' });
  const body = req.body || {};

  if (body.name !== undefined) {
    const name = validateName(body.name);
    if (!persona.isPredefined) persona.name = name;
  }
  if (body.description !== undefined && !persona.isPredefined) {
    persona.description = String(body.description).trim().slice(0, 240);
  }
  if (body.weights !== undefined) {
    persona.weights = cleanWeights(body.weights, persona.weights.toObject ? persona.weights.toObject() : persona.weights);
  }
  if (body.regionFocus !== undefined) {
    persona.regionFocus = cleanRegionFocus(body.regionFocus);
  }
  if (body.dataVector !== undefined) {
    persona.dataVector = cleanDataVector(body.dataVector, persona.dataVector.toObject ? persona.dataVector.toObject() : persona.dataVector);
  }
  if (body.savedScenarios !== undefined) {
    persona.savedScenarios = await cleanSavedScenarios(body.savedScenarios);
  }

  try {
    await persona.save();
  } catch (error) {
    return handleDuplicate(error, res);
  }
  res.json({ persona: persona.toJSON() });
}

export async function deletePersona(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid persona id.' });
  const persona = await UserPersona.findById(id);
  if (!persona) return res.status(404).json({ error: 'Persona not found.' });
  if (persona.isPredefined) return res.status(403).json({ error: 'Predefined personas cannot be deleted.' });
  await persona.deleteOne();
  res.json({ deleted: true, id });
}
