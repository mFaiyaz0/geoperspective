const clean = (_doc, ret) => {
  delete ret._id;
  return ret;
};

export const schemaOptions = {
  timestamps: true,
  versionKey: false,
  toJSON: { virtuals: true, transform: clean },
  toObject: { virtuals: true, transform: clean },
};

export const SOURCE_TYPES = [
  'International News Media',
  'Regional / Independent Media',
  'Government & Official Sources',
  'Research Papers / Policy Docs',
  'Expert Commentary',
];

export const PERSPECTIVE_COUNTRIES = ['India', 'US', 'China', 'Russia', 'EU'];
export const GRAPH_NODE_TYPES = ['event', 'stakeholder', 'historical', 'evidence', 'intervention', 'outcome'];
export const GRAPH_EDGE_TYPES = [
  'supports',
  'contradicts',
  'causes',
  'addresses',
  'precedent_for',
  'enables',
  'leads_to',
  'mediates',
  'involves',
  'proposes',
  'constrains',
  'evidences',
  'opposes',
];

export const MCE_CRITERIA = [
  'Diplomatic Feasibility',
  'Stakeholder Acceptance',
  'Conflict De-escalation Potential',
  'Economic Viability',
  'Humanitarian Benefit',
  'Environmental Sustainability',
  'Supporting Evidence Strength',
];
