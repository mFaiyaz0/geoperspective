import mongoose from 'mongoose';
import { schemaOptions } from '../utils/schemaOptions.js';

const novelSolutionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    rationale: { type: String, required: true },
    mechanism: { type: String, required: true },
    nodeIds: [{ type: String }],
    precedent: { type: String, default: '' },
    stakeholders: [{ type: String }],
    noveltyScore: { type: Number, min: 0, max: 100, default: 70 },
    evidenceStrength: { type: Number, min: 0, max: 100, default: 70 },
  },
  { _id: false }
);

const geopoliticalEventSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    image: { type: String, default: '' },
    imageCredit: { type: String, default: '' },
    clusterId: { type: String, required: true, index: true },
    regionTags: [{ type: String, enum: ['US', 'China', 'India', 'Russia', 'EU', 'Global'], required: true }],
    emergingTrend: {
      isEmerging: { type: Boolean, default: false },
      velocity: { type: Number, default: 0 },
      label: { type: String, default: 'Steady state' },
    },
    confidenceScore: { type: Number, min: 0, max: 100, required: true },
    eventDate: { type: Date, required: true },
    status: { type: String, enum: ['developing', 'active', 'monitoring'], default: 'active' },
    features: {
      emergingTrends: { type: Number, min: 0, max: 100, required: true },
      expertImpact: { type: Number, min: 0, max: 100, required: true },
      historicalPrecedent: { type: Number, min: 0, max: 100, required: true },
      regionalProximity: { type: Number, min: 0, max: 100, required: true },
      humanitarianImpact: { type: Number, min: 0, max: 100, required: true },
    },
    layers: {
      brief: {
        minutes: { type: Number, default: 1 },
        eyebrow: { type: String, default: 'The 60-second brief' },
        title: { type: String, required: true },
        paragraphs: [{ type: String }],
        keyFacts: [{ type: String }],
        actors: [{ type: String }],
        takeaway: { type: String, required: true },
      },
      intermediate: {
        minutes: { type: Number, default: 10 },
        eyebrow: { type: String, default: 'The explanatory layer' },
        title: { type: String, required: true },
        paragraphs: [{ type: String }],
        sections: [
          {
            heading: { type: String },
            paragraphs: [{ type: String }],
            pullQuote: { type: String },
          },
        ],
        takeaway: { type: String, required: true },
      },
      extended: {
        minutes: { type: Number, default: 60 },
        eyebrow: { type: String, default: 'The analyst’s deep dive' },
        title: { type: String, required: true },
        paragraphs: [{ type: String }],
        sections: [
          {
            heading: { type: String },
            paragraphs: [{ type: String }],
            pullQuote: { type: String },
          },
        ],
        timeline: [
          {
            date: { type: String },
            title: { type: String },
            detail: { type: String },
          },
        ],
        takeaway: { type: String, required: true },
      },
    },
    citations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SourceEvidence' }],
    novelSolutions: [novelSolutionSchema],
  },
  schemaOptions
);

geopoliticalEventSchema.index({ eventDate: -1 });
geopoliticalEventSchema.index({ regionTags: 1 });

export default mongoose.model('GeopoliticalEvent', geopoliticalEventSchema);
