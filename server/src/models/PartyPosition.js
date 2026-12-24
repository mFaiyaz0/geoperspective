import mongoose from 'mongoose';
import { schemaOptions } from '../utils/schemaOptions.js';

const partyPositionSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'GeopoliticalEvent', required: true, index: true },
    party: { type: String, required: true },
    shortName: { type: String, required: true },
    country: { type: String, required: true },
    countryName: { type: String, required: true },
    color: { type: String, default: '' },
    ideology: { type: String, default: '' },
    statement: { type: String, required: true },
    stance: { type: Number, min: -2, max: 2, required: true },
    stanceLabel: { type: String, required: true },
    sources: [
      {
        name: { type: String, required: true },
        type: { type: String, required: true },
        url: { type: String, required: true },
      },
    ],
  },
  schemaOptions
);

partyPositionSchema.index({ event: 1, country: 1, shortName: 1 }, { unique: true });

export default mongoose.model('PartyPosition', partyPositionSchema);
