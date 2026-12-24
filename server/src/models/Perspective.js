import mongoose from 'mongoose';
import { schemaOptions, SOURCE_TYPES, PERSPECTIVE_COUNTRIES } from '../utils/schemaOptions.js';

const claimSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    status: { type: String, enum: ['supported', 'corroborated', 'contradicted'], required: true },
    evidence: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SourceEvidence' }],
  },
  { _id: false }
);

const perspectiveSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'GeopoliticalEvent', required: true, index: true },
    country: { type: String, enum: PERSPECTIVE_COUNTRIES, required: true },
    countryName: { type: String, required: true },
    edition: { type: String, required: true },
    primarySourceType: { type: String, enum: SOURCE_TYPES, required: true },
    sources: [
      {
        name: { type: String, required: true },
        type: { type: String, enum: SOURCE_TYPES, required: true },
        url: { type: String, required: true },
      },
    ],
    coreNarrative: { type: String, required: true },
    attributedCauses: { type: String, required: true },
    strategicInterests: [{ type: String }],
    proposedResponses: [{ type: String }],
    claims: [claimSchema],
    stance: { type: Number, min: -2, max: 2, required: true },
    stanceLabel: { type: String, required: true },
  },
  schemaOptions
);

perspectiveSchema.index({ event: 1, country: 1 }, { unique: true });

export default mongoose.model('Perspective', perspectiveSchema);
