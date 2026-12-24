import mongoose from 'mongoose';
import { schemaOptions, SOURCE_TYPES } from '../utils/schemaOptions.js';

const sourceEvidenceSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'GeopoliticalEvent', required: true, index: true },
    key: { type: String, required: true },
    sourceName: { type: String, required: true },
    sourceType: { type: String, enum: SOURCE_TYPES, required: true },
    url: { type: String, required: true },
    publishedAt: { type: Date, required: true },
    originalLanguage: { type: String, required: true },
    translationStatus: {
      type: String,
      enum: ['original', 'machine_translated', 'human_translated'],
      default: 'original',
    },
    dedupClusterId: { type: String, required: true, index: true },
    stance: { type: String, enum: ['supporting', 'contradicting', 'contextual'], default: 'contextual' },
    reliability: { type: Number, min: 0, max: 100, default: 75 },
    excerpt: { type: String, required: true },
    perspectiveCountry: { type: String, enum: ['India', 'US', 'China', 'Russia', 'EU', null], default: null },
    ingestedAt: { type: Date, default: Date.now },
  },
  schemaOptions
);

sourceEvidenceSchema.index({ event: 1, key: 1 }, { unique: true });

export default mongoose.model('SourceEvidence', sourceEvidenceSchema);
