import mongoose from 'mongoose';
import { schemaOptions } from '../utils/schemaOptions.js';

const scenarioSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'GeopoliticalEvent', required: true, index: true },
    scenarioId: { type: String, required: true },
    title: { type: String, required: true },
    summary: { type: String, required: true },
    approach: { type: String, required: true },
    tone: { type: String, enum: ['diplomatic', 'adaptive', 'assertive'], default: 'diplomatic' },
    horizon: { type: String, required: true },
    baseFeasibility: { type: Number, min: 0, max: 100, required: true },
    pathway: [
      {
        order: { type: Number, required: true },
        title: { type: String, required: true },
        description: { type: String, required: true },
        nodeId: { type: String },
        prerequisites: [{ type: Number }],
        timeframe: { type: String },
        gate: {
          parameter: { type: String },
          operator: { type: String, enum: ['gte', 'lte', 'eq', 'truthy', 'falsy'] },
          value: { type: mongoose.Schema.Types.Mixed },
        },
      },
    ],
    parameters: [
      {
        key: { type: String, required: true },
        label: { type: String, required: true },
        type: { type: String, enum: ['slider', 'toggle', 'select'], required: true },
        min: { type: Number },
        max: { type: Number },
        step: { type: Number },
        unit: { type: String, default: '' },
        defaultValue: { type: mongoose.Schema.Types.Mixed, required: true },
        description: { type: String, required: true },
        options: [
          {
            value: { type: String },
            label: { type: String },
            effect: { type: Number, default: 0 },
          },
        ],
      },
    ],
    outcomes: [
      {
        key: { type: String, required: true },
        label: { type: String, required: true },
        description: { type: String, required: true },
        unit: { type: String, default: '' },
        baseline: { type: Number, required: true },
        min: { type: Number, required: true },
        max: { type: Number, required: true },
        better: { type: String, enum: ['higher', 'lower'], required: true },
        sensitivity: { type: mongoose.Schema.Types.Mixed, default: {} },
      },
    ],
    criteriaScores: { type: mongoose.Schema.Types.Mixed, required: true },
    criteriaSensitivity: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  schemaOptions
);

scenarioSchema.index({ event: 1, scenarioId: 1 }, { unique: true });

export default mongoose.model('Scenario', scenarioSchema);
