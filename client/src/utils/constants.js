export const SOURCE_TYPE_LEGEND = [
  'International News Media',
  'Regional / Independent Media',
  'Government & Official Sources',
  'Research Papers / Policy Docs',
  'Expert Commentary',
];

export const DEPTHS = [
  { key: 'brief', layer: 'Layer 1', label: 'Brief Summary', blurb: 'Core facts, key actors and the immediate takeaway.' },
  { key: 'intermediate', layer: 'Layer 2', label: 'Explanatory', blurb: 'Background, stakeholder interests, competing interpretations and implications.' },
  { key: 'extended', layer: 'Layer 3', label: 'Extended Analysis', blurb: 'Historical timeline, treaties, research findings and future scenarios.' },
];

export const NODE_META = {
  event: { label: 'Geopolitical Event', color: '#1C1D1A', dim: 'bg-ink', text: 'text-ink' },
  stakeholder: { label: 'Stakeholder', color: '#CD2529', dim: 'bg-accent', text: 'text-accent' },
  historical: { label: 'Historical Context', color: '#9B9292', dim: 'bg-sand', text: 'text-sand' },
  evidence: { label: 'Evidence & Research', color: '#2E7D32', dim: 'bg-emerald', text: 'text-emerald' },
  intervention: { label: 'Intervention & Proposal', color: '#1AA1DF', dim: 'bg-cyan', text: 'text-cyan' },
  outcome: { label: 'Potential Outcome', color: '#B71C1C', dim: 'bg-crimson', text: 'text-crimson' },
};

export const EDGE_STYLE = {
  supports: { color: '#2E7D32', dash: '' },
  evidences: { color: '#2E7D32', dash: '2 4' },
  enables: { color: '#1AA1DF', dash: '7 5', animated: true },
  leads_to: { color: '#1AA1DF', dash: '7 5', animated: true },
  mediates: { color: '#CD2529', dash: '7 5', animated: true },
  proposes: { color: '#1AA1DF', dash: '2 3' },
  addresses: { color: '#1AA1DF', dash: '' },
  precedent_for: { color: '#9B9292', dash: '1 4' },
  causes: { color: '#B71C1C', dash: '' },
  constrains: { color: '#B71C1C', dash: '5 4' },
  contradicts: { color: '#B71C1C', dash: '3 3' },
  opposes: { color: '#B71C1C', dash: '6 3', animated: true },
  involves: { color: '#9B9292', dash: '1 3' },
};

export const COUNTRY_ORDER = ['India', 'US', 'China', 'Russia', 'EU'];
