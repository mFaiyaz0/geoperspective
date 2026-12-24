import { evidence, gNode, gEdge } from '../helpers.js';
import euMineralsScenarios from './euMineralsScenarios.js';

const GOV = 'Government & Official Sources';
const INTL = 'International News Media';
const REGIONAL = 'Regional / Independent Media';
const RESEARCH = 'Research Papers / Policy Docs';
const EXPERT = 'Expert Commentary';

const euMinerals = {
  event: {
    slug: 'eu-critical-minerals-supply-chain-resilience-act',
    image: '/events/eu-critical-minerals.jpg',
    imageCredit: 'Ken Lund / Wikimedia Commons, CC BY-SA 2.0',
    title: 'European Union Critical Minerals & Supply Chain Resilience Act',
    subtitle:
      'Brussels is turning its Raw Materials Act into hard targets, strategic projects and contested partnerships as China tightens export controls on rare earths and gallium.',
    clusterId: 'GEO-EU-2026-0217',
    regionTags: ['EU', 'China', 'US', 'Global'],
    emergingTrend: { isEmerging: true, velocity: 11, label: 'Implementation phase' },
    confidenceScore: 85,
    eventDate: new Date('2026-12-15T08:00:00.000Z'),
    status: 'active',
    features: {
      emergingTrends: 82,
      expertImpact: 86,
      historicalPrecedent: 74,
      regionalProximity: 76,
      humanitarianImpact: 62,
    },
    layers: {
      brief: {
        minutes: 1,
        eyebrow: 'The 60-second brief',
        title: 'Europe’s minerals squeeze becomes industrial policy',
        paragraphs: [
          'The European Union is moving from ambition to implementation on critical raw materials. Member states are negotiating binding benchmarks for extraction, processing, recycling and stockpiling, while the Commission designates strategic projects eligible for faster permits and coordinated finance. The goal is to cut dependence on any single supplier — in practice, China — for minerals that underpin electric vehicles, wind turbines, chips and defence systems. [[1]] [[2]]',
          'The package is already shaping diplomacy. Brussels is signing raw-material partnerships with resource-rich countries, coordinating with the United States on projects and export controls, and debating whether to retaliate against Chinese restrictions on gallium, germanium and rare-earth magnets. Beijing calls the emerging architecture exclusionary and warns of retaliation. [[5]] [[6]]',
          'For European industry the test is speed: mines take decades to permit, recycling capacity is still small, and carmakers fear that Brussels will impose targets without delivering competitive input costs. [[4]] [[10]]',
        ],
        keyFacts: [
          'The Act sets benchmarks for domestic extraction, processing, recycling and diversification of imports.',
          'Strategic projects can receive faster permitting, coordinated financing and priority in public procurement.',
          'China supplies roughly two-thirds of the EU’s rare-earth inputs and dominates processing of many critical minerals.',
          'The EU is pursuing partnerships with resource-rich countries and closer coordination with the US, while avoiding a formal joint export-control regime.',
        ],
        actors: ['European Commission', 'EU member states', 'European industry', 'China', 'United States', 'Resource-rich producer countries', 'India'],
        takeaway:
          'The EU is trying to buy time, build capacity and diversify suppliers at once. Whether that becomes resilience or a subsidy race depends on implementation and on how China responds.',
      },
      intermediate: {
        minutes: 10,
        eyebrow: 'The explanatory layer',
        title: 'From scarcity anxiety to industrial strategy',
        paragraphs: [
          'Europe’s minerals problem is less about geology than about processing and politics. The continent has mines, but few at scale; it has recycling know-how, but not enough capacity; and it depends heavily on Chinese refining for lithium, cobalt, rare earths and graphite. The Act therefore treats raw materials as an industrial-policy problem rather than a trade portfolio. [[1]] [[7]]',
          'The proposed architecture has four moving parts: binding benchmarks for extraction, processing, recycling and import diversification; a list of strategic projects with faster permits and easier finance; a stockpiling and joint-purchasing mechanism; and “strategic partnerships” with producer countries. Each part has a different coalition behind it, which is why the package is being negotiated as a bundle rather than a single law. [[2]] [[3]]',
        ],
        sections: [
          {
            heading: 'The China exposure',
            paragraphs: [
              'China refined around two-thirds of the world’s rare earths and a dominant share of battery-grade lithium and cobalt in recent years. Its export controls on gallium, germanium, graphite and rare-earth magnet technology have convinced Brussels that dependence is a security risk, not just a cost. [[5]] [[7]]',
              'Yet complete decoupling is unrealistic. European carmakers, wind-turbine makers and chemical firms need Chinese intermediates now. The Commission’s preferred word is “de-risking”: diversify where possible, recycle more, and keep trade channels open where they are not strategically sensitive. [[4]] [[10]]',
            ],
            pullQuote: 'Europe is not trying to replace China’s minerals overnight. It is trying to make sure that China cannot switch Europe off overnight.',
          },
          {
            heading: 'Who pays, who benefits',
            paragraphs: [
              'Mining and recycling companies welcome the targets and faster permits. Automakers worry about compliance costs and “gold-plating” by member states. Environment groups warn that fast-track permitting could weaken water, biodiversity and consultation safeguards. Finance ministries are wary of open-ended subsidies. [[3]] [[10]]',
              'Producer countries see opportunity but also a familiar pattern: Europe wants long-term offtake and local processing while offering limited market access for finished goods. Partnerships that fund processing and infrastructure inside producer countries are more attractive than simple extraction deals. [[8]]',
            ],
          },
          {
            heading: 'The alliance question',
            paragraphs: [
              'Washington wants the EU to align export controls, investment screening and project finance more closely. Brussels shares the threat assessment but guards its regulatory autonomy and fears becoming collateral damage in a US–China technology war. The compromise under discussion is project-level coordination and information sharing, not a joint minerals cartel. [[6]] [[4]]',
              'India, Japan, South Korea and Australia are watching closely. For New Delhi, the Act is both a market opportunity — European capital and technology for Indian processing — and a warning that green standards and “friendshoring” rules could become new barriers. [[8]]',
            ],
          },
          {
            heading: 'What would success look like',
            paragraphs: [
              'Success is not self-sufficiency. It is a Europe that can survive a six-month disruption in any single mineral without closing factories, backed by enough recycling, stockpiles and trusted suppliers. That requires spending money on projects that may never be globally competitive, and accepting short-term price premiums for long-term security. [[7]] [[10]]',
            ],
          },
        ],
        takeaway:
          'The Act is a bet that Europe can buy resilience with targets, permits, recycling and partnerships. Its weak point is delivery: mines and refineries cannot be legislated into existence on a political timetable.',
      },
      extended: {
        minutes: 60,
        eyebrow: 'The analyst’s deep dive',
        title: 'The new mercantilism: Europe’s search for mineral security',
        paragraphs: [
          'Critical minerals sit at the intersection of climate policy, industrial strategy and geopolitics. The EU’s dilemma is structural: it has committed to a rapid green transition, it has little upstream mining capacity relative to its consumption, and the processing stage on which clean technologies depend is concentrated in a country it increasingly regards as a systemic rival. The Critical Raw Materials Act is Europe’s attempt to manage that triangle without abandoning either open trade or climate ambition. [[1]] [[7]]',
          'The stakes are easy to understate. Electric-vehicle motors use neodymium and dysprosium magnets; wind turbines, grid transformers, semiconductors, drones and missile systems rely on specialty metals and rare earths; fertilisers need phosphate and potash. A disruption is not an abstract trade statistic — it stops assembly lines within weeks. The 2010 Chinese rare-earth embargo on Japan and the 2021–2023 gallium, germanium and graphite controls are the reference shocks that European planners keep in mind. [[5]] [[7]]',
        ],
        sections: [
          {
            heading: '1. How Europe got here',
            paragraphs: [
              'The EU’s Raw Materials Initiative dates to 2008, but until recently it relied mainly on trade diplomacy and research funding. The 2020 COVID-19 shock, the energy crisis that followed Russia’s invasion of Ukraine, and China’s export controls transformed the political economy. The Commission proposed the Critical Raw Materials Act in March 2023 and it entered into force in 2024 with targets for 2030: at least 10% of annual extraction, 40% of processing, 25% of recycling and no more than 65% of consumption from any single third country. [[1]]',
              'Those are collective benchmarks, not binding national quotas. Implementation now depends on the list of strategic projects, national permitting reforms, state-aid decisions and the European Investment Bank. Member states disagree about how much money should come from common funds and how far environmental safeguards can be streamlined. [[2]] [[3]]',
            ],
            pullQuote: 'The Act’s targets are a map, not a vehicle. The fight now is over who pays for the fuel.',
          },
          {
            heading: '2. The processing bottleneck',
            paragraphs: [
              'Mining is only the first step. The harder problem is refining and magnet-making, where China’s cost advantages are compounded by decades of clustering, skilled labour and environmental tolerance. A European lithium refinery needs long-term offtake contracts, cheap energy, water permits and a skilled workforce; even with subsidies it may struggle to match Chinese costs. Recycling offers a partial answer, but Europe’s collection rates for batteries and electronics are uneven and recyclers need scale to be viable. [[7]] [[10]]',
              'The IEA estimates that announced projects worldwide would still leave concentration high in 2030 unless permitting and financing accelerate. The EU’s approach therefore combines “strategic projects” with demand-side measures: public procurement preferences, battery passport rules and requirements on recyclability. The logic is to create a guaranteed market before capacity exists. [[7]] [[1]]',
            ],
          },
          {
            heading: '3. Partnerships and the Global South',
            paragraphs: [
              'Europe’s “Global Gateway” partnerships with countries such as Chile, Argentina, Namibia, the Democratic Republic of Congo, Kazakhstan and Indonesia aim to diversify supply while offering infrastructure, skills and processing. Critics note that the sums pledged are modest relative to China’s Belt and Road mining investments, and that European demand for raw concentrates may reproduce old extractive patterns. [[8]]',
              'A more credible model would fund midstream capacity inside producer countries, share technology and ensure that local communities see benefits. India’s pitch is different: it offers a large domestic market, processing ambitions and democratic governance, but wants European capital and technology without surrendering policy space. [[8]]',
            ],
          },
          {
            heading: '4. The China dilemma',
            paragraphs: [
              'Beijing frames its export controls as legitimate security measures and accuses the EU of building exclusionary blocs. It has also shown willingness to use targeted controls to impose costs while keeping overall trade open. The EU’s anti-coercion instrument — adopted in 2023 but never used — is the main retaliatory lever, alongside WTO dispute settlement and cooperation with the US and Japan. [[5]] [[4]]',
              'The risk is a tit-for-tat cycle in which Europe’s car and machinery exporters suffer more than China’s state-backed mineral champions. That asymmetry argues for a narrower, rules-based approach: transparent controls, targeted stockpiles and diversification rather than a broad tariff war. [[10]]',
            ],
          },
          {
            heading: '5. What to watch',
            paragraphs: [
              'Three indicators will reveal whether the Act is working: the share of strategic projects that reach final investment decisions by 2028; the growth of EU recycling capacity and collection rates; and whether Brussels can conclude at least two producer partnerships with binding local-processing commitments. A fourth is political: whether member states accept the fiscal cost of stockpiling and offtake guarantees. [[1]] [[2]] [[7]]',
              'The wider lesson is that climate policy has become geoeconomic policy. Europe cannot decarbonise its economy while outsourcing the entire minerals value chain to a single supplier it does not trust. The Act is an insurance policy — expensive, incomplete, and necessary. [[10]]',
            ],
          },
        ],
        timeline: [
          { date: '2008', title: 'Raw Materials Initiative', detail: 'The Commission starts a strategy to secure access to raw materials for European industry.' },
          { date: '2010', title: 'China’s rare-earth embargo on Japan', detail: 'Export restrictions highlight the risks of concentrated processing for high-tech manufacturers.' },
          { date: '2020–2022', title: 'Pandemic and energy shocks', detail: 'Supply-chain disruptions and the Ukraine war push resilience to the top of the EU agenda.' },
          { date: '2023–2024', title: 'Critical Raw Materials Act adopted', detail: 'The EU legislates 2030 benchmarks for extraction, processing, recycling and diversification.' },
          { date: '2025–2026', title: 'Export controls escalate', detail: 'China tightens controls on gallium, germanium, graphite and rare-earth magnet technology; the EU accelerates implementation.' },
          { date: 'December 2026', title: 'Implementation phase', detail: 'Strategic projects, joint purchasing and producer partnerships become the battleground in Council negotiations.' },
        ],
        takeaway:
          'Europe’s mineral security will be decided by permitting speed, recycling scale and credible partnerships, not by targets alone. The Act is necessary but not sufficient — and its success depends on avoiding a full economic war with China.',
      },
    },
  },
  sources: [
    evidence('eu-ec', 'European Commission — Critical Raw Materials Act: implementation package', GOV, 'https://commission.europa.eu/strategy-and-policy/priorities-2019-2024/european-green-deal/critical-raw-materials_en', '2026-12-15T08:00:00Z', 'English', 'original', 'EU-DEDUP-0217-A', 'supporting', 88, 'The Act sets benchmarks for extraction, processing, recycling and diversification. Strategic projects will benefit from faster permitting and coordinated financing.', 'EU'),
    evidence('eu-reuters', 'Reuters — EU sharpens minerals plan as China curbs exports', INTL, 'https://www.reuters.com/sustainability/', '2026-12-15T11:30:00Z', 'English', 'original', 'EU-DEDUP-0217-B', 'contextual', 90, 'EU diplomats said member states remain divided over joint stockpiling and how aggressively to respond to Chinese export controls.', 'EU'),
    evidence('eu-euractiv', 'Euractiv — Member states split over stockpiling and fast-track permits', REGIONAL, 'https://www.euractiv.com/section/energy-environment/', '2026-12-16T06:45:00Z', 'English', 'original', 'EU-DEDUP-0217-C', 'contradicting', 82, 'Several governments worry that binding recycling targets and emergency stockpiles will be expensive, while green groups warn that fast-track permitting could weaken environmental safeguards.', 'EU'),
    evidence('eu-ft', 'Financial Times — Europe’s carmakers brace for minerals premium', INTL, 'https://www.ft.com/industries', '2026-12-16T14:10:00Z', 'English', 'original', 'EU-DEDUP-0217-D', 'contextual', 89, 'Manufacturers support diversification but fear that local-content rules will raise costs before alternative supply is available.', 'EU'),
    evidence('eu-xinhua', 'Xinhua — China opposes exclusionary critical minerals blocs', GOV, 'https://english.news.cn/', '2026-12-16T09:00:00Z', 'Chinese', 'machine_translated', 'EU-DEDUP-0217-E', 'contradicting', 78, 'A commerce ministry spokesperson said export controls are a normal security measure and warned that discriminatory clubs distort global supply chains.', 'China'),
    evidence('eu-us', 'U.S. Department of State — U.S.–EU Dialogue on Critical Minerals', GOV, 'https://www.state.gov/critical-minerals/', '2026-12-17T15:00:00Z', 'English', 'original', 'EU-DEDUP-0217-F', 'supporting', 86, 'The United States and the European Union will coordinate project finance, share supply-chain risk assessments and encourage like-minded partners to align standards.', 'US'),
    evidence('eu-iea', 'IEA — Global Critical Minerals Outlook 2026', RESEARCH, 'https://www.iea.org/reports/global-critical-minerals-outlook-2026', '2026-12-17T07:00:00Z', 'English', 'original', 'EU-DEDUP-0217-G', 'contextual', 91, 'Announced projects diversify supply at the margin, but processing concentration remains high and permitting delays are the main bottleneck outside China.', 'EU'),
    evidence('eu-orf', 'Observer Research Foundation — India’s Minerals Pitch to Europe', RESEARCH, 'https://www.orfonline.org/', '2026-12-18T05:30:00Z', 'English', 'original', 'EU-DEDUP-0217-H', 'contextual', 80, 'India wants European capital and technology for domestic processing, but New Delhi is wary of restrictive local-content rules and “club” conditionality.', 'India'),
    evidence('eu-valdai', 'Valdai Discussion Club — Resource Sovereignty and the Multipolar Market', EXPERT, 'https://valdaiclub.com/', '2026-12-18T10:00:00Z', 'Russian', 'human_translated', 'EU-DEDUP-0217-I', 'contextual', 74, 'Western stockpiles and clubs accelerate fragmentation. Producer countries will bargain harder if Europe and the United States coordinate against them.', 'Russia'),
    evidence('eu-bruegel', 'Bruegel — The Economics of European Recycling Targets', RESEARCH, 'https://www.bruegel.org/', '2026-12-19T08:30:00Z', 'English', 'original', 'EU-DEDUP-0217-J', 'supporting', 85, 'Recycling can cover a meaningful share of demand by 2035, but only with harmonised collection, investment certainty and strict enforcement of existing waste rules.', 'EU'),
  ],
  perspectives: [
    {
      country: 'EU', countryName: 'European Union', edition: 'Brussels / DG GROW desk', primarySourceType: GOV,
      sources: [
        { name: 'European Commission', type: GOV, url: 'https://commission.europa.eu/strategy-and-policy/priorities-2019-2024/european-green-deal/critical-raw-materials_en' },
        { name: 'Bruegel', type: RESEARCH, url: 'https://www.bruegel.org/' },
      ],
      coreNarrative: 'The Act is strategic autonomy in practice: de-risk without decoupling. Europe must cut dependence on any single supplier for minerals essential to the green and digital transitions, but it wants to do so through openness, partnerships, recycling and rules — not autarky or a tariff war. The Commission presents the package as an insurance policy for European industry and a offer of partnership to producer countries.',
      attributedCauses: 'Dependence on Chinese processing was allowed to grow because markets ignored security externalities. China’s export controls on gallium, germanium, graphite and rare-earth magnet technology weaponised that dependence. Europe’s slow permitting, thin recycling capacity and fragmented member-state policies made the vulnerability worse.',
      strategicInterests: ['Secure supply of minerals for the green and digital transitions', 'Build domestic processing, recycling and stockpiling capacity', 'Diversify through partnerships with resource-rich countries', 'Preserve regulatory autonomy and avoid being dragged into a US–China trade war'],
      proposedResponses: ['Adopt binding benchmarks for extraction, processing, recycling and diversification', 'Fast-track strategic projects with coordinated EU finance', 'Create joint purchasing and emergency stockpiles', 'Sign producer partnerships with local processing and infrastructure commitments'],
      claims: [
        { text: 'The Act sets benchmarks across extraction, processing, recycling and diversification, with faster permitting and coordinated finance for strategic projects.', status: 'supported', evidenceKeys: ['eu-ec'] },
        { text: 'The Act bans imports of Chinese critical minerals and ends trade in minerals with China.', status: 'contradicted', evidenceKeys: ['eu-ft'] },
        { text: 'Member states remain divided over joint stockpiling, cost-sharing and fast-track environmental safeguards.', status: 'corroborated', evidenceKeys: ['eu-euractiv'] },
      ],
      stance: 1, stanceLabel: 'Strategic autonomy through de-risking',
    },
    {
      country: 'US', countryName: 'United States', edition: 'Washington / Energy & minerals bureau', primarySourceType: GOV,
      sources: [
        { name: 'U.S. Department of State', type: GOV, url: 'https://www.state.gov/critical-minerals/' },
        { name: 'IEA', type: RESEARCH, url: 'https://www.iea.org/reports/global-critical-minerals-outlook-2026' },
      ],
      coreNarrative: 'The transatlantic relationship is the backbone of minerals security. Washington wants the EU to move faster on diversification, align standards and project finance, and treat Chinese processing dominance as a strategic vulnerability. It prefers a network of like-minded partners and project-level coordination to a formal cartel or blanket decoupling, because allied disagreement over export controls and tariffs would weaken the pressure on Beijing.',
      attributedCauses: 'China’s state-backed processing dominance and coercive export controls are the core problem. Market actors under-invested in alternative supply because Chinese prices were artificially low and environmental costs were externalised. Europe’s permitting delays and fragmented capital markets compound the risk.',
      strategicInterests: ['Reduce allied dependence on Chinese refining and magnet production', 'Coordinate project finance, standards and risk assessments with the EU', 'Bring India, Japan, Korea and Australia into trusted supply networks', 'Avoid a subsidy race that fragments the Western alliance'],
      proposedResponses: ['Coordinate strategic project finance and offtake guarantees', 'Share supply-chain risk assessments and early-warning data', 'Align recycling, traceability and procurement standards', 'Use targeted export controls and investment screening, not blanket tariffs'],
      claims: [
        { text: 'US–EU coordination is focused on projects, standards and risk assessments rather than a joint export-control cartel.', status: 'supported', evidenceKeys: ['eu-us'] },
        { text: 'The European Union has accepted a joint US–EU export-control regime that automatically mirrors American restrictions.', status: 'contradicted', evidenceKeys: ['eu-us'] },
        { text: 'Processing concentration remains high and permitting delays outside China are the main bottleneck to diversification.', status: 'corroborated', evidenceKeys: ['eu-iea'] },
      ],
      stance: -1, stanceLabel: 'Allied supply chains, faster diversification',
    },
    {
      country: 'China', countryName: 'China', edition: 'Beijing / Commerce desk', primarySourceType: GOV,
      sources: [
        { name: 'Xinhua', type: GOV, url: 'https://english.news.cn/' },
        { name: 'Financial Times', type: INTL, url: 'https://www.ft.com/industries' },
      ],
      coreNarrative: 'China rejects the framing of a “minerals war.” Its export controls are described as normal, WTO-consistent security measures, and the EU’s targets and “clubs” as discriminatory attempts to exclude Chinese suppliers and subsidise uncompetitive European industry. Beijing prefers open trade and warns that politicising supply chains will raise costs for European manufacturers and provoke reciprocal measures.',
      attributedCauses: 'The EU is overreacting to temporary markettightness and to US pressure. China says its dominance is the result of long-term investment and efficient processing, not unfair practice. Europe’s own permitting delays and high energy costs explain its lack of capacity, not Chinese policy.',
      strategicInterests: ['Protect China’s processing and magnet industries from discriminatory exclusion', 'Keep European markets open for Chinese minerals and finished goods', 'Prevent coordination among the US, EU and Asian partners from becoming an anti-China bloc', 'Retain export controls as a legitimate security tool'],
      proposedResponses: ['Oppose exclusionary minerals clubs and local-content requirements', 'Keep export controls targeted and framed as security measures', 'Expand dialogue with European industry and member states', 'Prepare reciprocal measures if the EU uses its anti-coercion instrument'],
      claims: [
        { text: 'China’s export controls are normal security measures, and Beijing opposes exclusionary critical-minerals blocs.', status: 'supported', evidenceKeys: ['eu-xinhua'] },
        { text: 'The EU Act is designed to exclude Chinese suppliers entirely from the European market.', status: 'contradicted', evidenceKeys: ['eu-ft', 'eu-reuters'] },
        { text: 'European carmakers fear a cost premium before alternative supply becomes available.', status: 'corroborated', evidenceKeys: ['eu-ft'] },
      ],
      stance: -2, stanceLabel: 'Against exclusionary blocs; controls are legitimate',
    },
    {
      country: 'Russia', countryName: 'Russia', edition: 'Moscow / Resource sovereignty desk', primarySourceType: EXPERT,
      sources: [
        { name: 'Valdai Discussion Club', type: EXPERT, url: 'https://valdaiclub.com/' },
        { name: 'Reuters', type: INTL, url: 'https://www.reuters.com/sustainability/' },
      ],
      coreNarrative: 'Russian commentators see the Act as another step toward a fragmented world economy in which consumer blocs try to dictate terms to producers. Moscow argues that resource sovereignty — the right of producing states to process, price and export minerals on their own terms — is the real issue. Russia is not a significant rare-earth supplier to Europe today, but it wants a multipolar minerals market in which BRICS and producer states bargain collectively.',
      attributedCauses: 'Western sanctions, stockpiling and “friendshoring” are politicising trade and accelerating fragmentation. Russia blames US pressure for forcing the EU into a confrontational posture, and argues that Europe’s green transition cannot succeed without Chinese processing and Global South resources.',
      strategicInterests: ['Champion producer sovereignty and multipolar pricing', 'Deepen minerals and energy ties with China, India and African producers', 'Prevent Western coordination from setting global standards unilaterally', 'Attract investment to Russian rare-earth and lithium projects outside Western restrictions'],
      proposedResponses: ['Build producer-consumer dialogues through BRICS and the SCO', 'Expand processing and refining partnerships among producer states', 'Reject discriminatory clubs and extraterritorial controls', 'Keep energy and mineral trade denominated in alternative currencies where feasible'],
      claims: [
        { text: 'Coordinated Western stockpiles and clubs accelerate the fragmentation of global minerals markets.', status: 'supported', evidenceKeys: ['eu-valdai'] },
        { text: 'Producer countries are likely to bargain harder as consumer blocs coordinate their purchasing and standards.', status: 'corroborated', evidenceKeys: ['eu-valdai'] },
        { text: 'The European Union has invited Russia to join its critical-minerals partnerships.', status: 'contradicted', evidenceKeys: ['eu-ec'] },
      ],
      stance: 0, stanceLabel: 'Resource sovereignty and multipolar markets',
    },
    {
      country: 'India', countryName: 'India', edition: 'New Delhi / Economic diplomacy desk', primarySourceType: RESEARCH,
      sources: [
        { name: 'Observer Research Foundation', type: RESEARCH, url: 'https://www.orfonline.org/' },
        { name: 'Reuters', type: INTL, url: 'https://www.reuters.com/sustainability/' },
      ],
      coreNarrative: 'India sees the Act as both an opportunity and a warning. European capital, technology and offtake could help India build domestic processing and magnet capacity, but “friendshoring” clubs and local-content rules could become new green trade barriers. New Delhi wants a partnership of equals — investment and technology transfer without coercion or conditionality that locks Indian firms into subordinate roles in European value chains.',
      attributedCauses: 'The global minerals crunch reflects under-investment in processing outside China and the weaponisation of supply chains. India also points to Europe’s tendency to set standards unilaterally and to prioritize short-term access to raw materials over building capacity in producer countries.',
      strategicInterests: ['Attract European capital and technology for domestic refining and magnet production', 'Secure access to critical minerals for India’s EV, defence and electronics industries', 'Avoid discriminatory local-content or club rules that exclude Indian firms', 'Position India as a trusted democratic supply-chain partner'],
      proposedResponses: ['Negotiate an EU–India critical-minerals and clean-tech partnership with technology transfer', 'Offer Indian processing capacity and market access in exchange for European offtake and finance', 'Seek WTO-consistent rules and oppose discriminatory clubs', 'Coordinate with Japan, Korea and Australia on resilient supply chains'],
      claims: [
        { text: 'India wants European capital and technology for domestic processing but is wary of restrictive local-content rules and club conditionality.', status: 'supported', evidenceKeys: ['eu-orf'] },
        { text: 'New Delhi supports EU-style local-content conditionality as a condition for minerals partnerships.', status: 'contradicted', evidenceKeys: ['eu-orf'] },
        { text: 'For India, the Act is both a market opportunity and a potential green trade barrier.', status: 'corroborated', evidenceKeys: ['eu-orf', 'eu-reuters'] },
      ],
      stance: 1, stanceLabel: 'Partnership without coercion',
    },
  ],
  graph: {
    nodes: [
      gNode('eu-event', 'event', 'EU Critical Minerals & Supply Chain Resilience Act', 500, 340, 'The implementation phase of Europe’s minerals security strategy.', 'Anchor event: binding benchmarks, strategic projects, stockpiling and producer partnerships are being negotiated together under Chinese export-control pressure.', { citation: 1, confidence: 85, status: 'Active' }),
      gNode('eu-commission', 'stakeholder', 'European Commission', 260, 250, 'Architect of the Act and guardian of EU trade policy.', 'Interests: resilience, open trade, regulatory autonomy. Leverage: initiative power, state-aid approval, trade defence. Constraint: member states and industry must deliver.', { leverage: 'High', interests: ['Resilience', 'Open trade', 'Autonomy'] }),
      gNode('eu-states', 'stakeholder', 'EU member states', 180, 440, 'National governments divided over money, permits and stockpiles.', 'Some want aggressive de-risking and common funding; others resist new fiscal burdens and environmental fast-tracking. Council unanimity or qualified majority shapes the final package.', { leverage: 'High', interests: ['Cost control', 'Permitting', 'Sovereignty'] }),
      gNode('eu-industry', 'stakeholder', 'European industry & carmakers', 430, 520, 'Support diversification but warn about cost premiums and red tape.', 'Manufacturers need secure minerals now and fear local-content rules will raise costs before alternative supply exists. Recycling and mining firms support the benchmarks.', { leverage: 'Medium', interests: ['Cost', 'Supply security', 'Predictability'] }),
      gNode('us-partners', 'stakeholder', 'United States & like-minded partners', 140, 140, 'Push for project coordination, aligned standards and faster diversification.', 'Washington wants the EU to move faster but accepts that Brussels will not join a formal export-control cartel. Japan, Korea and Australia are potential partners.', { leverage: 'High', interests: ['Allied supply chains', 'Technology', 'Standards'] }),
      gNode('china', 'stakeholder', 'China', 760, 260, 'Dominant processor and exporter of critical minerals; opposes exclusionary blocs.', 'Beijing frames export controls as legitimate security measures and warns that the Act politicises trade. Leverage: processing dominance, magnet technology, market size.', { leverage: 'High', interests: ['Sovereignty', 'Open markets', 'Against blocs'] }),
      gNode('producers', 'stakeholder', 'Resource-rich producer countries', 800, 470, 'Hold minerals and want local processing, infrastructure and fair terms.', 'Chile, Argentina, Namibia, DRC, Kazakhstan and Indonesia want more than extraction deals. They can play Europe and China against each other.', { leverage: 'Medium', interests: ['Local processing', 'Infrastructure', 'Sovereignty'] }),
      gNode('eu-2010', 'historical', 'China’s rare-earth embargo on Japan (2010)', 380, 100, 'The first major warning that export controls could choke high-tech industry.', 'Beijing restricted rare-earth exports during a territorial dispute with Japan. The shock triggered diversification efforts but processing concentration later increased.', { period: '2010', citation: 7, salience: 75 }),
      gNode('eu-2020', 'historical', 'Pandemic & Ukraine supply shocks (2020–2022)', 560, 120, 'Disruptions that turned supply-chain resilience into a security priority.', 'COVID-19 shutdowns and the energy crisis after Russia’s invasion of Ukraine exposed Europe’s dependence on concentrated suppliers. The Critical Raw Materials Act followed in 2023.', { period: '2020–2022', citation: 1, salience: 80 }),
      gNode('eu-2008', 'historical', 'Raw Materials Initiative (2008)', 760, 110, 'Europe’s first strategic framework for raw materials access.', 'The 2008 initiative focused on trade diplomacy and research. It lacked binding targets, stockpiles and permitting reform, which the current Act tries to supply.', { period: '2008', citation: 1, salience: 60 }),
      gNode('eu-eviea', 'evidence', 'IEA minerals outlook & concentration data', 390, 220, 'Announced projects diversify supply at the margin; processing stays concentrated.', 'The IEA finds that permitting delays outside China are the main bottleneck. Recycling can help but cannot replace mining and refining at current growth rates.', { citation: 7, reliability: 91, stance: 'Contextual' }),
      gNode('eu-evconsult', 'evidence', 'Commission impact assessment & member-state positions', 600, 390, 'Official rationale meets national reservations and industry cost warnings.', 'The Commission sees strategic projects and joint purchasing as essential; Euractiv reporting shows member states split over stockpiling and fast-track safeguards.', { citation: 3, reliability: 84, stance: 'Mixed' }),
      gNode('eu-recycle', 'intervention', 'Recycling & substitution targets', 360, 410, 'Binding collection, recycling and material-substitution benchmarks for 2030 and 2035.', 'Raises secondary supply and reduces primary demand, but needs harmonised collection, investment certainty and enforcement of waste rules. Bruegel estimates meaningful coverage by 2035.', { feasibility: 78, cost: 'Medium', citation: 10, timeframe: '0–5 years' }),
      gNode('eu-fastperm', 'intervention', 'Fast-track strategic projects', 250, 340, 'Priority permitting, coordinated finance and one-stop shops for selected mines, refineries and recyclers.', 'Could shorten permitting for strategic projects, but risks environmental litigation and local opposition if consultation is weakened. Implementation depends on member states.', { feasibility: 64, cost: 'Medium', citation: 1, timeframe: '1–4 years' }),
      gNode('eu-stockpile', 'intervention', 'Joint purchasing & emergency stockpiles', 500, 280, 'Pooled buying and strategic reserves for the most vulnerable minerals.', 'Creates bargaining power and a buffer against short supply shocks. Member states disagree over cost-sharing and how reserves are released; industry fears higher inventory costs.', { feasibility: 58, cost: 'High', citation: 2, timeframe: '6–24 months' }),
      gNode('eu-partner', 'intervention', 'Global Gateway producer partnerships', 650, 540, 'EU-funded processing, infrastructure and skills in resource-rich countries.', 'More attractive to producers than pure extraction deals. Success depends on funding scale, local processing commitments and faster project finance.', { feasibility: 70, cost: 'High', citation: 8, timeframe: '1–3 years' }),
      gNode('eu-club', 'intervention', 'Like-minded minerals club & export-control coordination', 100, 540, 'A coalition of trusted buyers sharing risk assessments, standards and targeted controls.', 'Reassures Washington and builds collective leverage, but Beijing reads it as containment and producer countries fear a buyers’ cartel. The EU insists it is not a joint export-control regime.', { feasibility: 55, cost: 'Medium', citation: 6, timeframe: '6–18 months' }),
      gNode('eu-resilient', 'outcome', 'Resilient diversified supply', 470, 620, 'Europe can absorb a six-month disruption in any single mineral.', 'Requires recycling, stockpiles, faster permitting and credible producer partnerships. Expensive but reduces strategic vulnerability and preserves the green transition.', { likelihood: 34, desirability: 88 }),
      gNode('eu-fortress', 'outcome', 'Fortress Europe & retaliation', 720, 620, 'Bloc politics harden, Chinese countermeasures bite and costs rise.', 'A subsidy and tariff spiral in which European carmakers and machinery exporters lose more than Chinese processors. Producer countries bargain harder as consumer blocs coordinate.', { likelihood: 28, desirability: 15 }),
      gNode('eu-dependent', 'outcome', 'Dependence delayed', 870, 380, 'Targets are announced but projects slip; reliance on Chinese processing persists.', 'The modal risk: permitting delays, under-funded recycling and producer partnerships without binding local-processing commitments leave the structural exposure intact.', { likelihood: 38, desirability: 32 }),
    ],
    edges: [
      gEdge('e01', 'eu-2010', 'eu-event', 'causes', 'Showed the cost of processing dependence', 0.75),
      gEdge('e02', 'eu-2020', 'eu-event', 'causes', 'Turned resilience into a security priority', 0.85),
      gEdge('e03', 'eu-2008', 'eu-event', 'precedent_for', 'First raw-materials strategy', 0.6),
      gEdge('e04', 'eu-event', 'eu-commission', 'involves', 'Architect of the Act', 0.95),
      gEdge('e05', 'eu-event', 'eu-states', 'involves', 'Council negotiators', 0.9),
      gEdge('e06', 'eu-event', 'eu-industry', 'involves', 'Implementation partner and critic', 0.8),
      gEdge('e07', 'eu-event', 'china', 'involves', 'Principal supplier and target of de-risking', 0.9),
      gEdge('e08', 'eu-event', 'us-partners', 'involves', 'Coordination partner', 0.7),
      gEdge('e09', 'eu-event', 'producers', 'involves', 'Partnership counterparties', 0.75),
      gEdge('e10', 'eu-commission', 'eu-recycle', 'proposes', 'Binding recycling benchmarks', 0.85),
      gEdge('e11', 'eu-commission', 'eu-fastperm', 'proposes', 'Strategic project fast track', 0.85),
      gEdge('e12', 'eu-commission', 'eu-stockpile', 'proposes', 'Joint purchasing mechanism', 0.7),
      gEdge('e13', 'eu-commission', 'eu-partner', 'proposes', 'Global Gateway partnerships', 0.8),
      gEdge('e14', 'eu-commission', 'eu-club', 'supports', 'Project-level coordination only', 0.6),
      gEdge('e15', 'us-partners', 'eu-club', 'proposes', 'Align standards and screening', 0.85),
      gEdge('e16', 'china', 'eu-club', 'opposes', 'Sees an exclusionary bloc', 0.85),
      gEdge('e17', 'china', 'eu-fastperm', 'constrains', 'Controls raise project costs', 0.55),
      gEdge('e18', 'producers', 'eu-partner', 'supports', 'Want processing and infrastructure', 0.8),
      gEdge('e19', 'producers', 'eu-club', 'constrains', 'Fear a buyers’ cartel', 0.6),
      gEdge('e20', 'eu-industry', 'eu-recycle', 'supports', 'Recycling lowers input exposure', 0.7),
      gEdge('e21', 'eu-industry', 'eu-stockpile', 'constrains', 'Inventory costs and red tape', 0.55),
      gEdge('e22', 'eu-industry', 'eu-fastperm', 'supports', 'Faster permits for refineries', 0.7),
      gEdge('e23', 'eu-states', 'eu-fastperm', 'constrains', 'Permitting is a national competence', 0.6),
      gEdge('e24', 'eu-states', 'eu-stockpile', 'constrains', 'Dispute cost-sharing', 0.65),
      gEdge('e25', 'eu-eviea', 'eu-recycle', 'supports', 'Secondary supply can scale by 2035', 0.8),
      gEdge('e26', 'eu-eviea', 'eu-fastperm', 'supports', 'Permitting is the main bottleneck', 0.8),
      gEdge('e27', 'eu-evconsult', 'eu-stockpile', 'contradicts', 'Member states split on reserves', 0.6),
      gEdge('e28', 'eu-evconsult', 'eu-event', 'evidences', 'Official rationale and national reservations', 0.8),
      gEdge('e29', 'eu-recycle', 'eu-resilient', 'leads_to', 'Secondary supply buffer', 0.8),
      gEdge('e30', 'eu-fastperm', 'eu-resilient', 'enables', 'New mines and refineries', 0.8),
      gEdge('e31', 'eu-stockpile', 'eu-resilient', 'enables', 'Six-month shock absorber', 0.75),
      gEdge('e32', 'eu-partner', 'eu-resilient', 'enables', 'Trusted supply diversification', 0.8),
      gEdge('e33', 'eu-partner', 'eu-dependent', 'constrains', 'Partnerships without binding processing', 0.5),
      gEdge('e34', 'eu-club', 'eu-fortress', 'leads_to', 'Beijing reads containment', 0.7),
      gEdge('e35', 'eu-club', 'eu-resilient', 'enables', 'Collective leverage with allies', 0.6),
      gEdge('e36', 'eu-stockpile', 'eu-fortress', 'enables', 'Producer countries bargain harder', 0.5),
      gEdge('e37', 'eu-states', 'eu-dependent', 'leads_to', 'Slow transposition and underfunding', 0.75),
      gEdge('e38', 'eu-event', 'eu-resilient', 'leads_to', 'Intended outcome', 0.7),
      gEdge('e39', 'eu-event', 'eu-dependent', 'leads_to', 'Implementation gap risk', 0.65),
      gEdge('e40', 'china', 'eu-event', 'contradicts', 'Rejects exclusionary framing', 0.7),
    ],
    novelSolutions: [
      {
        id: 'eu-ns-1', title: 'Circular Minerals Guarantee',
        rationale: 'Recycling targets and stockpiles are usually designed in separate silos. Linking them through an offtake guarantee gives recyclers a guaranteed buyer and gives the EU a reserve that grows as collection improves.',
        mechanism: 'A Brussels-backed offtake facility buys recycled lithium, cobalt, nickel and rare earths at a floor price and holds them in the strategic reserve. Member states harmonise battery and electronics collection, and industry receives credits for verified recycled content.',
        nodeIds: ['eu-recycle', 'eu-stockpile', 'eu-industry', 'eu-resilient'], precedent: 'EU Emissions Trading System market stability reserve', stakeholders: ['EU', 'Industry', 'Member states'], noveltyScore: 84, evidenceStrength: 82,
      },
      {
        id: 'eu-ns-2', title: 'Producer Co-Investment Compact',
        rationale: 'Resource-rich countries do not want another extraction deal. Funding midstream processing and infrastructure inside producer countries makes partnerships credible and diversifies Europe’s supply at the same time.',
        mechanism: 'Global Gateway and EIB capital co-invest with producer governments and European industry in refining, precursor and magnet plants. Each compact includes local-content floors, skills transfer, environmental audits and a long-term EU offtake tranche.',
        nodeIds: ['eu-partner', 'producers', 'eu-fastperm', 'eu-resilient'], precedent: 'Just Energy Transition Partnerships and EU–Chile raw materials partnership', stakeholders: ['EU', 'Producer countries', 'Industry'], noveltyScore: 80, evidenceStrength: 78,
      },
      {
        id: 'eu-ns-3', title: 'Open-Club Traceability Pact',
        rationale: 'A closed buyers’ club invites retaliation from Beijing and suspicion from producers. A club that is open to any supplier meeting transparent traceability and environmental standards preserves allied coordination while lowering the risk of a minerals war.',
        mechanism: 'The EU, US, Japan, Korea, Australia and willing producer states adopt a shared traceability and ESG data standard. Chinese firms may participate if they meet the standard; export controls remain national but are discussed through an early-warning hotline.',
        nodeIds: ['eu-club', 'us-partners', 'china', 'producers'], precedent: 'Financial Stability Board-style networked standards and the Extractive Industries Transparency Initiative', stakeholders: ['EU', 'US', 'China', 'Producers'], noveltyScore: 76, evidenceStrength: 73,
      },
    ],
  },
  scenarios: euMineralsScenarios,
};

export default euMinerals;
