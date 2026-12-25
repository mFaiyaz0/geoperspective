import mongoose from 'mongoose';
import { schemaOptions } from '../utils/schemaOptions.js';

const userPersonaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    description: { type: String, default: '', maxlength: 240 },
    isPredefined: { type: Boolean, default: false },
    weights: {
      emergingTrends: { type: Number, min: 0, max: 100, default: 50 },
      expertImpact: { type: Number, min: 0, max: 100, default: 50 },
      historicalPrecedent: { type: Number, min: 0, max: 100, default: 50 },
      regionalProximity: { type: Number, min: 0, max: 100, default: 50 },
      humanitarianImpact: { type: Number, min: 0, max: 100, default: 50 },
    },
    regionFocus: [{ type: String }],
    dataVector: {
      topics: [{ type: String }],
      interests: [{ type: String }],
      regions: [{ type: String }],
      readingDepth: { type: String, enum: ['brief', 'intermediate', 'extended'], default: 'intermediate' },
      preferredLanguages: [{ type: String }],
      interactionSignals: { type: Number, default: 0 },
      newsCategories: [{ type: String }],
      contentTypes: [{ type: String }],
      wants: [{ type: String }],
    },
    savedScenarios: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Scenario' }],
  },
  schemaOptions
);

userPersonaSchema.index({ name: 1 }, { unique: true });

export default mongoose.model('UserPersona', userPersonaSchema);
