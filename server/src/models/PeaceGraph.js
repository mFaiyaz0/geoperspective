import mongoose from 'mongoose';
import { schemaOptions, GRAPH_NODE_TYPES, GRAPH_EDGE_TYPES } from '../utils/schemaOptions.js';

const peaceGraphNodeSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'GeopoliticalEvent', required: true, index: true },
    nodeId: { type: String, required: true },
    type: { type: String, enum: GRAPH_NODE_TYPES, required: true },
    label: { type: String, required: true },
    description: { type: String, required: true },
    detail: { type: String, required: true },
    attributes: { type: mongoose.Schema.Types.Mixed, default: {} },
    x: { type: Number, required: true },
    y: { type: Number, required: true },
  },
  schemaOptions
);

peaceGraphNodeSchema.index({ event: 1, nodeId: 1 }, { unique: true });

export const PeaceGraphNode = mongoose.model('PeaceGraphNode', peaceGraphNodeSchema);

const peaceGraphEdgeSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'GeopoliticalEvent', required: true, index: true },
    edgeId: { type: String, required: true },
    source: { type: String, required: true },
    target: { type: String, required: true },
    type: { type: String, enum: GRAPH_EDGE_TYPES, required: true },
    label: { type: String, required: true },
    weight: { type: Number, min: 0, max: 1, default: 0.5 },
  },
  schemaOptions
);

peaceGraphEdgeSchema.index({ event: 1, edgeId: 1 }, { unique: true });

export const PeaceGraphEdge = mongoose.model('PeaceGraphEdge', peaceGraphEdgeSchema);
