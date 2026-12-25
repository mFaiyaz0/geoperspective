const personas = [
  {
    name: 'International Relations Scholar',
    description: 'Tracks diplomatic frameworks, treaties, alliance politics and historical precedent across the five ecosystems.',
    isPredefined: true,
    weights: { emergingTrends: 60, expertImpact: 78, historicalPrecedent: 85, regionalProximity: 60, humanitarianImpact: 55 },
    regionFocus: ['Global', 'India', 'China', 'EU', 'US', 'Russia'],
    dataVector: { topics: ['diplomacy', 'treaties', 'alliances', 'multilateralism'], interests: ['diplomacy', 'geopolitics', 'treaties', 'alliances'], regions: ['Global', 'India', 'China', 'EU', 'US', 'Russia'], readingDepth: 'extended', preferredLanguages: ['English', 'French'], interactionSignals: 14, newsCategories: ['politics', 'world', 'business'], contentTypes: ['analysis', 'policy'], wants: ['negotiation', 'multilateral outcomes', 'diplomatic context'] },
  },
  {
    name: 'Climate Change Researcher',
    description: 'Prioritises adaptation, water stress, critical minerals for the energy transition and environmental sustainability.',
    isPredefined: true,
    weights: { emergingTrends: 75, expertImpact: 72, historicalPrecedent: 55, regionalProximity: 55, humanitarianImpact: 82 },
    regionFocus: ['Global', 'EU', 'India', 'China'],
    dataVector: { topics: ['climate adaptation', 'water stress', 'critical minerals', 'glaciers'], interests: ['climate', 'environment', 'water', 'energy transition'], regions: ['Global', 'EU', 'India', 'China'], readingDepth: 'extended', preferredLanguages: ['English', 'German'], interactionSignals: 11, newsCategories: ['environment', 'science', 'technology', 'politics'], contentTypes: ['data', 'analysis'], wants: ['climate impact', 'sustainability', 'adaptation'] },
  },
  {
    name: 'Peace Advocate',
    description: 'Weights humanitarian impact and proven mediation mechanisms, surfacing novel syntheses and de-escalation pathways first.',
    isPredefined: true,
    weights: { emergingTrends: 55, expertImpact: 50, historicalPrecedent: 70, regionalProximity: 50, humanitarianImpact: 95 },
    regionFocus: ['Global', 'India', 'China', 'EU', 'US', 'Russia'],
    dataVector: { topics: ['peacebuilding', 'mediation', 'ceasefires', 'humanitarian access'], interests: ['peace', 'humanitarian', 'mediation', 'de-escalation'], regions: ['Global', 'India', 'China', 'EU', 'US', 'Russia'], readingDepth: 'intermediate', preferredLanguages: ['English', 'Arabic'], interactionSignals: 9, newsCategories: ['world', 'politics', 'health'], contentTypes: ['human', 'analysis'], wants: ['human stories', 'de-escalation', 'humanitarian access'] },
  },
  {
    name: 'Economist',
    description: 'Focuses on trade, tariffs, supply chains, critical minerals and the economic transmission of geopolitical shocks.',
    isPredefined: true,
    weights: { emergingTrends: 65, expertImpact: 70, historicalPrecedent: 60, regionalProximity: 60, humanitarianImpact: 40 },
    regionFocus: ['Global', 'EU', 'US', 'China', 'India'],
    dataVector: { topics: ['trade', 'tariffs', 'supply chains', 'critical minerals'], interests: ['trade', 'markets', 'supply chains', 'economics'], regions: ['Global', 'EU', 'US', 'China', 'India'], readingDepth: 'intermediate', preferredLanguages: ['English'], interactionSignals: 12, newsCategories: ['business', 'finance', 'technology', 'politics'], contentTypes: ['data', 'markets'], wants: ['market impact', 'trade flows', 'supply chains'] },
  },
  {
    name: 'National Security Analyst',
    description: 'Prioritises emerging threats, expert assessments, regional proximity and historical conflict patterns.',
    isPredefined: true,
    weights: { emergingTrends: 82, expertImpact: 85, historicalPrecedent: 80, regionalProximity: 82, humanitarianImpact: 45 },
    regionFocus: ['China', 'India', 'US', 'Russia', 'EU'],
    dataVector: { topics: ['border security', 'maritime security', 'deterrence', 'force posture'], interests: ['security', 'defence', 'maritime', 'threats'], regions: ['China', 'India', 'US', 'Russia', 'EU'], readingDepth: 'extended', preferredLanguages: ['English', 'Mandarin', 'Russian'], interactionSignals: 17, newsCategories: ['security', 'politics', 'world'], contentTypes: ['breaking', 'analysis'], wants: ['threats', 'force posture', 'security incidents'] },
  },
];

export default personas;
