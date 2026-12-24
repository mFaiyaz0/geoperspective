import { evidence, gNode, gEdge } from '../helpers.js';
import riverBasinScenarios from './riverBasinScenarios.js';

const GOV = 'Government & Official Sources';
const INTL = 'International News Media';
const REGIONAL = 'Regional / Independent Media';
const RESEARCH = 'Research Papers / Policy Docs';
const EXPERT = 'Expert Commentary';

const riverBasin = {
  event: {
    slug: 'transboundary-river-basin-climate-adaptation-treaty',
    image: '/events/river-basin.jpg',
    imageCredit: 'Carlos Delgado / Wikimedia Commons, CC BY-SA 3.0',
    title: 'Trans-Boundary River Basin & Climate Adaptation Treaty',
    subtitle:
      'Melting glaciers, erratic monsoons and unilateral dams are pushing riparian states toward a Himalayan water-and-climate pact — if sovereignty and data sharing can be reconciled.',
    clusterId: 'GEO-GL-2026-0311',
    regionTags: ['Global', 'India', 'China', 'EU', 'US'],
    emergingTrend: { isEmerging: true, velocity: 9, label: 'Treaty talks enter endgame' },
    confidenceScore: 82,
    eventDate: new Date('2026-12-12T07:00:00.000Z'),
    status: 'active',
    features: { emergingTrends: 80, expertImpact: 84, historicalPrecedent: 88, regionalProximity: 78, humanitarianImpact: 92 },
    layers: {
      brief: {
        minutes: 5,
        eyebrow: 'The 60-second brief',
        title: 'Who owns the water when the glacier retreats?',
        paragraphs: [
          'Negotiators from Himalayan and downstream states are in the final stretch of talks on a trans-boundary river basin and climate adaptation treaty. The draft would establish shared hydrological data, joint glacier and flood early-warning systems, environmental flow standards, and a finance facility for adaptation in upstream and downstream communities. [[1]] [[2]]',
          'The politics are delicate. Upstream China treats transboundary rivers as matters of sovereignty and bilateral consultation; India resists any basin-wide framework that internationalises its own disputes with Pakistan or invites third-party arbitration on the Brahmaputra. Downstream Bangladesh, Nepal and Bhutan want binding flow guarantees and climate finance. [[3]] [[4]]',
          'Europe and the United States favour a rules-based pact with transparent data and independent monitoring. Russia warns against donor conditionality. With glacier melt threatening water security for hundreds of millions of people, the question is whether a minimal, verifiable agreement can be signed before the next flood season. [[5]] [[10]]',
        ],
        keyFacts: [
          'Himalayan glaciers feed rivers that support roughly a quarter of the world’s population, directly or indirectly.',
          'The draft treaty covers data sharing, flood and glacier early warning, environmental flows, and climate adaptation finance.',
          'China prefers bilateral consultation; India opposes basin-wide arbitration that could internationalise its other river disputes.',
          'A UN-backed finance facility and an independent scientific panel are the main sticking points in the final round.',
        ],
        actors: ['China', 'India', 'Nepal', 'Bangladesh', 'Bhutan', 'Pakistan', 'European Union', 'United States', 'Russia', 'UN and ICIMOD'],
        takeaway:
          'The treaty will be judged by whether it changes what happens on the ground during the next flood or drought — not by the elegance of its preamble.',
      },
      intermediate: {
        minutes: 10,
        eyebrow: 'The explanatory layer',
        title: 'A climate problem trapped in a sovereignty dispute',
        paragraphs: [
          'The Himalayan river system is sometimes called the “third pole” because its glaciers and snowfields hold more ice than anywhere outside the polar regions. They feed the Indus, Ganges, Brahmaputra, Mekong, Yangtze and Yellow rivers. Seasonal melt regulates flows that hundreds of millions of farmers depend on, and climate change is making both floods and droughts more erratic. [[10]]',
          'Yet there is no basin-wide treaty covering the whole system. Colonial-era agreements, bilateral treaties and ad hoc data-sharing arrangements fragment the rules. China shares limited hydrological data with India and downstream states during the flood season; India has its own treaties with Pakistan and Nepal; Bangladesh relies on bilateral arrangements with India. Each capital fears that a comprehensive treaty would create precedents it cannot control. [[1]] [[3]]',
        ],
        sections: [
          {
            heading: 'What the draft treaty would do',
            paragraphs: [
              'The text under negotiation has four pillars. First, a shared data platform with near-real-time hydrological and cryosphere observations. Second, joint flood and glacial-lake outburst flood early warning, with a hotline and a standing technical committee of national agencies. Third, non-binding environmental flow guidelines that riparians would implement through national plans. Fourth, a finance facility that pools climate adaptation money for upstream and downstream communities. [[1]] [[7]]',
              'The obligations are deliberately asymmetrical: upstream states retain control over infrastructure, while downstream states gain transparency and early warning rather than guaranteed minimum flows. The scientific panel would publish an annual basin health assessment, but its findings would not be directly enforceable in national courts. [[2]] [[10]]',
            ],
            pullQuote: 'The draft promises information and money, not water. That is both its political genius and its ecological weakness.',
          },
          {
            heading: 'The politics of upstream and downstream',
            paragraphs: [
              'China’s upstream position gives it structural leverage, especially over the Brahmaputra. Beijing insists that water is a matter of sovereignty and that any cooperation should be bilateral and developmental, not rights-based. India, itself upstream for Bangladesh and Nepal, resists international arbitration while demanding more data from China. Smaller riparians want binding norms because they have little leverage. [[4]] [[3]]',
              'The European Union and international financial institutions see the treaty as a test case for climate adaptation finance. They want transparent data, independent monitoring and local participation as conditions for funding. Russia argues that donors should not impose governance models and that climate finance should be additional and unconditional. [[8]] [[9]]',
            ],
          },
          {
            heading: 'Why it matters now',
            paragraphs: [
              'Glacier retreat is changing the timing and volume of meltwater. In the short term, some basins face larger and more dangerous glacial-lake outburst floods; in the longer term, summer flows may decline. A shared early-warning system and a standing technical dialogue are the minimum sensible response to a physical reality that no border can stop. [[10]] [[5]]',
            ],
          },
        ],
        takeaway:
          'The treaty is narrow enough to be signed but consequential enough to matter. Its success depends on whether the data platform and finance facility are real, funded and trusted by the communities that live with the rivers.',
      },
      extended: {
        minutes: 20,
        eyebrow: 'The analyst’s deep dive',
        title: 'Water, sovereignty and the climate commons',
        paragraphs: [
          'Water is the one resource that no country can manufacture, and the Himalayan basins make the dilemma vivid: the same glacier that supplies a farmer in Bihar or Sindh also supplies hydropower and irrigation in Tibet and Nepal. Climate change is altering the timing of flows, while dams, diversions and land-use change alter their distribution. A treaty that ignores either the physical or the political dimension will fail. [[10]] [[1]]',
          'International water law offers principles — equitable and reasonable utilisation, no significant harm, prior notification, cooperation — but these principles are contested in practice. The UN Watercourses Convention has been ratified by only a minority of basin states, and none of the major Himalayan riparians has joined. The draft treaty is an attempt to build a regional regime without waiting for universal legal architecture. [[1]] [[2]]',
        ],
        sections: [
          {
            heading: '1. The physical baseline',
            paragraphs: [
              'Glaciers in the Hindu Kush Himalaya are losing mass, with variation across regions. The immediate hazard is not simply a slow decline in flow but increased variability: more frequent glacial-lake outburst floods, erratic monsoon runoff and longer dry spells. ICIMOD’s assessment warns that around two billion people live in the basins of rivers originating in the region, and that adaptation planning is lagging behind the pace of change. [[10]] [[5]]',
              'Hydrological data is patchy, especially in headwater areas. Some governments treat data as a strategic asset and restrict its release. A shared platform would improve forecasting but requires trust that the information will not be used for political advantage or to challenge infrastructure projects. [[1]] [[3]]',
            ],
            pullQuote: 'You cannot manage a river you cannot measure. Data sharing is the first act of trust — and often the hardest.',
          },
          {
            heading: '2. The legal patchwork',
            paragraphs: [
              'The region’s water agreements are a patchwork. The Indus Waters Treaty of 1960, brokered by the World Bank, allocates western and eastern rivers between Pakistan and India and has survived wars but is under strain. The Ganges Water Treaty of 1996 divides dry-season flows at Farakka; the Kosi and Gandak agreements regulate irrigation and flood control; the Teesta agreement remains unfinished. None covers the full basin or climate change. [[1]] [[3]]',
              'China has signed limited data-sharing memoranda with India and downstream countries, typically for flood-season hydrological information. It has not accepted basin-wide allocation rules or compulsory dispute settlement. For Beijing, the priority is development in Tibet and bilateral management; for downstream states, the priority is predictability. [[4]]',
            ],
          },
          {
            heading: '3. Finance, adaptation and the Global South',
            paragraphs: [
              'Adaptation finance is the treaty’s lubricant. Upstream communities need money for early-warning systems, resilient infrastructure, glacier monitoring and alternative livelihoods. Downstream communities need flood shelters, embankment repair, climate-resilient agriculture and urban drainage. The World Bank estimates a large adaptation-finance gap in South Asia and argues that transboundary projects can attract capital that national projects cannot. [[7]] [[8]]',
              'The dispute is over governance. Donors want independent monitoring, fiduciary standards and local participation; China and India resist conditionality that touches sovereignty. A compromise design would channel money through a jointly governed facility with an independent technical panel and national implementation units, while keeping project selection subject to consensus. Russia’s critique of donor conditionality resonates with upstream states even when they accept the money. [[9]] [[8]]',
            ],
          },
          {
            heading: '4. From signature to implementation',
            paragraphs: [
              'Even a signed treaty will be only a framework. The real tests will be whether the data platform goes live before the next monsoon, whether the early-warning system reaches the last village, whether the finance facility disburses quickly, and whether governments respect the scientific panel’s findings when they are inconvenient. Civil-society participation and transparent reporting are essential accountability mechanisms. [[2]] [[7]]',
              'The broader lesson is that climate adaptation is now a security issue. Water stress can trigger migration, food-price spikes and interstate tension. A modest, verifiable basin treaty will not solve those problems, but it can create habits of cooperation that prevent the worst outcomes. [[10]] [[9]]',
            ],
          },
        ],
        timeline: [
          { date: '1960', title: 'Indus Waters Treaty', detail: 'The World Bank brokers a division of the Indus system between India and Pakistan, a rare example of a durable water treaty.' },
          { date: '1996', title: 'Ganges Water Treaty', detail: 'India and Bangladesh agree a 30-year sharing arrangement at Farakka, due for renewal in 2026.' },
          { date: '2013–2018', title: 'Flood-data memoranda', detail: 'China shares seasonal hydrological data with India and downstream states during the flood season.' },
          { date: '2022–2024', title: 'Glacier and flood shocks', detail: 'Glacial-lake outburst floods and extreme monsoon events raise the political salience of adaptation.' },
          { date: '2025', title: 'Draft basin treaty tabled', detail: 'A UN-backed technical process produces a draft covering data, early warning, environmental flows and finance.' },
          { date: 'December 2026', title: 'Endgame negotiations', detail: 'Riparians and donors negotiate the scientific panel, finance governance and dispute-settlement clauses.' },
        ],
        takeaway:
          'A Himalayan water treaty will not resolve sovereignty, but it can make climate risk a shared problem with shared tools. The test is whether the data and money reach the ground before the next disaster.',
      },
    },
  },
  sources: [
    evidence('rb-un', 'United Nations — Transboundary Water Cooperation Secretariat briefing', GOV, 'https://unece.org/env/water', '2026-12-12T07:00:00Z', 'English', 'original', 'RB-DEDUP-0311-A', 'supporting', 86, 'The draft framework would establish a shared hydrological data platform, joint flood early warning, environmental flow guidelines and an adaptation finance facility.', 'EU'),
    evidence('rb-reuters', 'Reuters — Himalayan nations edge toward climate-sharing pact', INTL, 'https://www.reuters.com/sustainability/', '2026-12-12T10:20:00Z', 'English', 'original', 'RB-DEDUP-0311-B', 'contextual', 89, 'Negotiators say the scientific panel and finance governance are the last sticking points, with a signing ceremony possible before the next monsoon season.', 'US'),
    evidence('rb-dte', 'Down To Earth — India weighs data sharing against basin-wide arbitration', REGIONAL, 'https://www.downtoearth.org.in/', '2026-12-13T06:00:00Z', 'English', 'original', 'RB-DEDUP-0311-C', 'supporting', 82, 'Indian officials support a technical data platform but oppose clauses that could internationalise disputes over the Indus or Brahmaputra, or invite third-party adjudication.', 'India'),
    evidence('rb-xinhua', 'Xinhua — China supports equal consultation on transboundary rivers', GOV, 'https://english.news.cn/', '2026-12-13T04:00:00Z', 'Chinese', 'machine_translated', 'RB-DEDUP-0311-D', 'supporting', 78, 'A foreign ministry spokesperson said water cooperation must respect sovereignty and be conducted through equal consultation, and warned against politicising development projects.', 'China'),
    evidence('rb-thirdpole', 'The Third Pole — Glacier melt is rewriting South Asia’s flood calendar', INTL, 'https://www.thethirdpole.net/', '2026-12-14T08:30:00Z', 'English', 'original', 'RB-DEDUP-0311-E', 'contextual', 85, 'Glacial-lake outburst floods and erratic monsoon runoff are increasing, while hydrological data remains patchy and often treated as a strategic asset.', null),
    evidence('rb-state', 'U.S. Department of State — Water Security and Climate Resilience', GOV, 'https://www.state.gov/water-security/', '2026-12-14T15:00:00Z', 'English', 'original', 'RB-DEDUP-0311-F', 'supporting', 84, 'The United States supports transparent, science-based transboundary water cooperation and additional climate adaptation finance for vulnerable communities.', 'US'),
    evidence('rb-worldbank', 'World Bank — Adaptation Finance Gap in South Asia', RESEARCH, 'https://www.worldbank.org/en/topic/climatechange', '2026-12-15T09:00:00Z', 'English', 'original', 'RB-DEDUP-0311-G', 'contextual', 90, 'South Asia’s adaptation-finance needs far exceed current flows. Transboundary projects can attract capital, but donors demand independent monitoring and fiduciary standards.', null),
    evidence('rb-ec', 'European Commission — Global Gateway Water and Climate Partnership', GOV, 'https://commission.europa.eu/strategy-and-policy/priorities-2019-2024/european-green-deal_en', '2026-12-15T13:00:00Z', 'English', 'original', 'RB-DEDUP-0311-H', 'supporting', 85, 'EU support for a basin treaty is conditional on transparent data, independent scientific monitoring and participation of local and indigenous communities.', 'EU'),
    evidence('rb-valdai', 'Valdai Discussion Club — Hydropolitics and Multipolar Water Governance', EXPERT, 'https://valdaiclub.com/', '2026-12-16T09:00:00Z', 'Russian', 'human_translated', 'RB-DEDUP-0311-I', 'contradicting', 73, 'Climate finance should be additional and unconditional. Donor conditionality on governance models infringes sovereignty and slows adaptation in upstream states.', 'Russia'),
    evidence('rb-icimod', 'ICIMOD — Himalayan Cryosphere Outlook 2026', RESEARCH, 'https://www.icimod.org/', '2026-12-16T11:00:00Z', 'English', 'original', 'RB-DEDUP-0311-J', 'supporting', 92, 'Glacier mass loss is accelerating across most of the Hindu Kush Himalaya, increasing glacial-lake outburst flood risk and making seasonal water availability less predictable.', null),
  ],
  perspectives: [
    {
      country: 'India', countryName: 'India', edition: 'New Delhi / Water resources desk', primarySourceType: REGIONAL,
      sources: [
        { name: 'Down To Earth', type: REGIONAL, url: 'https://www.downtoearth.org.in/' },
        { name: 'Reuters', type: INTL, url: 'https://www.reuters.com/sustainability/' },
      ],
      coreNarrative: 'India wants a technical, data-driven and equitable basin framework without surrendering sovereignty or inviting third-party arbitration. As an upstream state for Bangladesh and Nepal and a downstream state for China, India occupies both sides of the divide. New Delhi prioritises real-time data from China, joint flood early warning and adaptation finance, while insisting that disputes be resolved bilaterally or through agreed technical mechanisms.',
      attributedCauses: 'Water stress is driven by climate change, glacier retreat and rising demand, but also by unequal access to hydrological data and unilateral infrastructure decisions upstream. India says colonial-era agreements and bilateral distrust have blocked a basin-wide approach, and that donor conditionality can slow practical cooperation.',
      strategicInterests: ['Secure reliable hydrological data from upstream China', 'Protect sovereignty over internal river disputes and infrastructure', 'Finance adaptation for Himalayan and flood-prone states', 'Position India as a leader of the Global South on climate adaptation'],
      proposedResponses: ['Join a technical data platform and joint early-warning system', 'Oppose binding arbitration or internationalisation of bilateral disputes', 'Negotiate a finance facility with nationally executed projects and joint oversight', 'Strengthen bilateral mechanisms with Nepal, Bhutan and Bangladesh'],
      claims: [
        { text: 'India supports a technical data platform but opposes clauses that could internationalise disputes or invite third-party adjudication.', status: 'supported', evidenceKeys: ['rb-dte'] },
        { text: 'India has agreed to binding basin-wide water allocations enforceable by an international tribunal.', status: 'contradicted', evidenceKeys: ['rb-dte'] },
        { text: 'The scientific panel and finance governance are the final sticking points in the negotiations.', status: 'corroborated', evidenceKeys: ['rb-reuters'] },
      ],
      stance: 1, stanceLabel: 'Data sovereignty with basin equity',
    },
    {
      country: 'China', countryName: 'China', edition: 'Beijing / Water resources desk', primarySourceType: GOV,
      sources: [
        { name: 'Xinhua', type: GOV, url: 'https://english.news.cn/' },
        { name: 'The Third Pole', type: INTL, url: 'https://www.thethirdpole.net/' },
      ],
      coreNarrative: 'Transboundary rivers are a matter of sovereignty and equal consultation. China is upstream for several major rivers and treats water cooperation as a developmental and bilateral issue, not a rights-based regime subject to external adjudication. Beijing supports data exchange and joint technical work where it is voluntary and reciprocal, but rejects donor conditionality and any clause that could be used to challenge its infrastructure projects.',
      attributedCauses: 'Water stress is a shared climate challenge, but the primary responsibility lies with historical emitters and with states that have failed to finance adaptation. China argues that outside powers politicise water issues and use environmental standards to constrain development in upstream regions.',
      strategicInterests: ['Protect sovereignty and upstream development rights', 'Attract climate finance without governance conditionality', 'Prevent internationalisation or arbitration of river disputes', 'Maintain stable relations with downstream neighbours'],
      proposedResponses: ['Support voluntary data-sharing and flood early warning through bilateral channels', 'Oppose binding environmental flow rules and third-party adjudication', 'Seek additional, unconditional adaptation finance for upstream regions', 'Keep the scientific panel advisory rather than enforcement-oriented'],
      claims: [
        { text: 'Water cooperation must respect sovereignty and be conducted through equal consultation, without politicising development projects.', status: 'supported', evidenceKeys: ['rb-xinhua'] },
        { text: 'China has accepted binding international arbitration of transboundary water disputes.', status: 'contradicted', evidenceKeys: ['rb-xinhua'] },
        { text: 'Glacial-lake outburst floods and erratic monsoon runoff are increasing while hydrological data remains patchy.', status: 'corroborated', evidenceKeys: ['rb-thirdpole', 'rb-icimod'] },
      ],
      stance: -2, stanceLabel: 'Sovereignty-first, upstream development rights',
    },
    {
      country: 'EU', countryName: 'European Union', edition: 'Brussels / Green Deal & water desk', primarySourceType: GOV,
      sources: [
        { name: 'European Commission', type: GOV, url: 'https://commission.europa.eu/strategy-and-policy/priorities-2019-2024/european-green-deal_en' },
        { name: 'World Bank', type: RESEARCH, url: 'https://www.worldbank.org/en/topic/climatechange' },
      ],
      coreNarrative: 'The EU sees the basin treaty as a test of whether climate adaptation can be governed through rules, science and finance rather than power politics. Brussels supports a binding framework with transparent data, an independent scientific panel, environmental flow standards and a finance facility with strong fiduciary and participation safeguards. It wants to be a honest broker and lead funder, not a party to the water dispute itself.',
      attributedCauses: 'Climate change and glacier retreat are the physical drivers, but vulnerability is worsened by opaque data, weak basin institutions and under-financed adaptation. Donor conditionality is not the problem; it is the guarantee that money reaches the most vulnerable communities rather than being captured by large infrastructure projects.',
      strategicInterests: ['Promote rules-based multilateralism and climate leadership', 'Ensure EU climate finance is transparent and effective', 'Support stability and resilience in the Indo-Pacific and neighbourhood', 'Create markets for European climate adaptation technology and expertise'],
      proposedResponses: ['Fund a basin adaptation facility with independent monitoring and local participation', 'Support a scientific panel with published basin health assessments', 'Promote binding data-sharing and environmental flow standards', 'Coordinate with the US, UN and international financial institutions'],
      claims: [
        { text: 'EU support for a basin treaty is conditional on transparent data, independent scientific monitoring and participation of local communities.', status: 'supported', evidenceKeys: ['rb-ec'] },
        { text: 'The EU has offered to fund the treaty without any governance or monitoring conditions.', status: 'contradicted', evidenceKeys: ['rb-ec', 'rb-worldbank'] },
        { text: 'South Asia’s adaptation-finance needs far exceed current flows, and transboundary projects can attract additional capital.', status: 'corroborated', evidenceKeys: ['rb-worldbank'] },
      ],
      stance: 1, stanceLabel: 'Rules-based basin compact and climate finance',
    },
    {
      country: 'US', countryName: 'United States', edition: 'Washington / Water security desk', primarySourceType: GOV,
      sources: [
        { name: 'U.S. Department of State', type: GOV, url: 'https://www.state.gov/water-security/' },
        { name: 'ICIMOD', type: RESEARCH, url: 'https://www.icimod.org/' },
      ],
      coreNarrative: 'Water security is climate security. The United States supports a transparent, science-based basin framework that gives downstream communities earlier warning and gives governments better data to manage floods and droughts. Washington is not a riparian and will not impose a solution, but it is willing to fund early warning, satellite monitoring and adaptation — and it expects China to accept the same transparency it demands of others in other domains.',
      attributedCauses: 'Glacier loss and changing monsoon patterns are the physical drivers. Authoritarian opacity and data secrecy worsen the risk, while under-investment in adaptation leaves vulnerable populations exposed. Geopolitical rivalry can delay cooperation, but shared hydrological risk creates a basis for limited engagement.',
      strategicInterests: ['Strengthen climate resilience and regional stability', 'Support transparent, rules-based data sharing', 'Build goodwill with India, Bangladesh and Nepal through adaptation finance', 'Avoid a water-related crisis that could trigger conflict or mass displacement'],
      proposedResponses: ['Fund satellite and in-situ glacier monitoring and early-warning systems', 'Support an independent scientific panel and open data platform', 'Provide adaptation finance through a multilateral facility', 'Encourage India–China technical cooperation on flood data as a confidence-building measure'],
      claims: [
        { text: 'The United States supports transparent, science-based transboundary water cooperation and additional adaptation finance for vulnerable communities.', status: 'supported', evidenceKeys: ['rb-state'] },
        { text: 'Washington has offered to join the treaty as a full riparian party with voting rights.', status: 'contradicted', evidenceKeys: ['rb-state', 'rb-reuters'] },
        { text: 'Glacier mass loss is accelerating across most of the Hindu Kush Himalaya, increasing flood risk and reducing seasonal predictability.', status: 'corroborated', evidenceKeys: ['rb-icimod'] },
      ],
      stance: -1, stanceLabel: 'Transparent climate-security governance',
    },
    {
      country: 'Russia', countryName: 'Russia', edition: 'Moscow / Climate & multilateral desk', primarySourceType: EXPERT,
      sources: [
        { name: 'Valdai Discussion Club', type: EXPERT, url: 'https://valdaiclub.com/' },
        { name: 'Reuters', type: INTL, url: 'https://www.reuters.com/sustainability/' },
      ],
      coreNarrative: 'Russia supports multilateral water cooperation but rejects donor conditionality and governance models imposed from outside. Climate finance should be additional, predictable and unconditional, with developing countries free to choose their own adaptation pathways. Moscow is not a Himalayan riparian, but it presents itself as a voice for sovereign multilateralism and warns that Western-funded “independent monitoring” can become political leverage.',
      attributedCauses: 'Climate change is real and adaptation is underfunded, but historical responsibility lies mainly with industrialised countries. Western donors use environmental conditionality to constrain development and gain influence. Geopolitical confrontation, including sanctions, undermines the trust needed for basin cooperation.',
      strategicInterests: ['Advance a multipolar order in which donor conditionality is contested', 'Preserve ties with India, China and Central Asian states', 'Ensure climate finance is additional and unconditional', 'Avoid endorsing Western-led monitoring or adjudication mechanisms'],
      proposedResponses: ['Support a UN-anchored framework with voluntary technical cooperation', 'Oppose binding governance conditions on adaptation finance', 'Channel finance through national implementation units', 'Keep dispute settlement consensual and non-adjudicatory'],
      claims: [
        { text: 'Climate finance should be additional and unconditional; donor conditionality infringes sovereignty and slows adaptation.', status: 'supported', evidenceKeys: ['rb-valdai'] },
        { text: 'Russia has agreed to submit its own transboundary river disputes to binding international arbitration under the draft treaty.', status: 'contradicted', evidenceKeys: ['rb-valdai', 'rb-un'] },
        { text: 'The scientific panel and finance governance remain unresolved in the final negotiation round.', status: 'corroborated', evidenceKeys: ['rb-reuters'] },
      ],
      stance: 0, stanceLabel: 'Sovereign multilateralism, no conditionality',
    },
  ],
  graph: {
    nodes: [
      gNode('rb-event', 'event', 'Trans-boundary river basin & climate adaptation treaty', 500, 340, 'Endgame talks on a Himalayan basin pact covering data, early warning, environmental flows and adaptation finance.', 'Anchor event. The draft is technical and modest by design; the fight is over the scientific panel, finance governance and whether any obligation can be enforced.', { citation: 1, confidence: 82, status: 'Active' }),
      gNode('rb-china', 'stakeholder', 'China (upstream)', 760, 250, 'Upstream power that insists on sovereignty and bilateral consultation.', 'Interests: development in Tibet, unconditional climate finance, no internationalisation of disputes. Leverage: headwaters of the Brahmaputra and other rivers, UNSC veto, finance.', { leverage: 'High', interests: ['Sovereignty', 'Upstream development', 'Unconditional finance'] }),
      gNode('rb-india', 'stakeholder', 'India (upstream and downstream)', 260, 250, 'Wants data and finance, rejects binding arbitration.', 'Interests: real-time data from China, adaptation finance, autonomy in disputes with Pakistan and Nepal. Leverage: large market, technical capacity, leadership of the Global South.', { leverage: 'High', interests: ['Data access', 'Sovereignty', 'Adaptation finance'] }),
      gNode('rb-downstream', 'stakeholder', 'Nepal, Bangladesh & Bhutan', 320, 500, 'Smaller riparians with the most exposure to floods and the least leverage.', 'They want binding flow guarantees, early warning and finance. They support a basin-wide framework because bilateral deals leave them dependent on the goodwill of larger neighbours.', { leverage: 'Low', interests: ['Flow guarantees', 'Early warning', 'Finance'] }),
      gNode('rb-donors', 'stakeholder', 'EU, US & international financial institutions', 680, 480, 'Funders who want transparent data and independent monitoring.', 'They provide adaptation finance but insist on fiduciary standards, local participation and evidence-based allocation. Their leverage is money; their constraint is that recipient states can refuse conditions.', { leverage: 'High', interests: ['Transparency', 'Accountability', 'Climate leadership'] }),
      gNode('rb-communities', 'stakeholder', 'Riverine & indigenous communities', 150, 420, 'Farmers, fishers and indigenous groups who live with the rivers’ variability.', 'They need early warning, secure land and water rights, and a voice in project selection. Often excluded from high-level negotiations, they are essential to legitimate implementation.', { leverage: 'Low', interests: ['Livelihoods', 'Safety', 'Participation'] }),
      gNode('rb-indus', 'historical', 'Indus Waters Treaty (1960)', 330, 110, 'A durable but strained bilateral precedent brokered by the World Bank.', 'The treaty survived wars but is under pressure from infrastructure projects and climate stress. It shows that external facilitation can help, and that bilateral treaties are vulnerable when trust erodes.', { period: '1960', citation: 1, salience: 75 }),
      gNode('rb-ganges', 'historical', 'Ganges Water Treaty (1996)', 530, 100, 'A 30-year sharing arrangement at Farakka that expires in 2026.', 'The treaty’s renewal is a test of whether bilateral water deals can be updated for climate variability and equity. It provides a template for dry-season sharing but not for basin-wide adaptation.', { period: '1996', citation: 3, salience: 70 }),
      gNode('rb-flooddata', 'historical', 'China flood-data memoranda (2013–2018)', 760, 110, 'Seasonal hydrological data sharing during the flood season.', 'Limited in scope and timing, but a working precedent for technical cooperation between rivals. It could be expanded into a real-time platform.', { period: '2013–2018', citation: 4, salience: 65 }),
      gNode('rb-evicimod', 'evidence', 'ICIMOD cryosphere assessment', 380, 210, 'Glacier loss is accelerating, raising outburst-flood risk and reducing predictability.', 'The scientific case for a joint early-warning and monitoring system is strong. Data gaps are worst in headwater areas controlled by upstream states.', { citation: 10, reliability: 92, stance: 'Supporting' }),
      gNode('rb-evwb', 'evidence', 'World Bank adaptation-finance gap analysis', 590, 390, 'Adaptation needs dwarf available finance; transboundary projects can attract capital.', 'Donors link finance to independent monitoring and fiduciary standards. This is the core dispute with upstream states that resist conditionality.', { citation: 7, reliability: 90, stance: 'Contextual' }),
      gNode('rb-data', 'intervention', 'Shared data platform & early warning', 350, 330, 'Near-real-time hydrological and cryosphere data with a joint flood and GLOF warning system.', 'The most feasible and least sovereignty-sensitive pillar. Requires standard protocols, trust that data will not be politicised and last-mile delivery to vulnerable communities.', { feasibility: 82, cost: 'Medium', timeframe: '6–18 months', citation: 1 }),
      gNode('rb-panel', 'intervention', 'Independent scientific panel', 500, 230, 'A standing body publishing annual basin health assessments.', 'Provides credible, shared facts and a focal point for accountability. Upstream states want it advisory and consensus-based; donors want independence and public reporting.', { feasibility: 66, cost: 'Low', timeframe: '3–9 months', citation: 2 }),
      gNode('rb-finance', 'intervention', 'Basin adaptation finance facility', 620, 560, 'Pooled climate finance for upstream and downstream adaptation projects.', 'The treaty’s lubricant. Donors demand independent monitoring and local participation; China, India and Russia resist governance conditionality. A jointly governed facility is the likely compromise.', { feasibility: 62, cost: 'High', timeframe: '12–24 months', citation: 7 }),
      gNode('rb-flows', 'intervention', 'Environmental flow guidelines', 210, 580, 'Non-binding standards for dry-season flows and ecological health.', 'Scientifically important but politically sensitive because flows touch allocation and hydropower. Likely to be implemented through national plans rather than enforceable quotas.', { feasibility: 54, cost: 'Medium', timeframe: '2–5 years', citation: 3 }),
      gNode('rb-local', 'intervention', 'Community-led adaptation grants', 760, 600, 'Direct small grants to riverine and indigenous communities for resilience and early warning.', 'Builds local ownership, improves last-mile warning and creates a constituency for the treaty. Donors like it; central governments worry about bypassing national systems.', { feasibility: 74, cost: 'Low–Medium', timeframe: '6–18 months', citation: 8 }),
      gNode('rb-resilient', 'outcome', 'Resilient basin compact', 430, 650, 'Treaty signed and implemented: data flows, warnings reach villages and adaptation is financed.', 'Requires a funded finance facility, a credible scientific panel and local participation. Slow to deliver but transforms climate risk management.', { likelihood: 34, desirability: 90 }),
      gNode('rb-paper', 'outcome', 'Paper treaty, weak implementation', 630, 650, 'Agreement signed but data stays restricted, finance trickles and warnings do not reach the ground.', 'The modal risk. Voluntary obligations, consensus-based panels and under-funded facilities produce a text that looks good but changes little.', { likelihood: 42, desirability: 28 }),
      gNode('rb-fragmented', 'outcome', 'Fragmented unilateralism', 860, 440, 'Talks collapse; states build dams and warning systems alone.', 'Upstream states proceed with infrastructure, downstream states escalate diplomatically. Climate shocks become a source of interstate tension.', { likelihood: 24, desirability: 10 }),
    ],
    edges: [
      gEdge('e01', 'rb-indus', 'rb-event', 'precedent_for', 'Durable bilateral treaty precedent', 0.75),
      gEdge('e02', 'rb-ganges', 'rb-event', 'precedent_for', 'Renewal test for climate-era sharing', 0.7),
      gEdge('e03', 'rb-flooddata', 'rb-event', 'precedent_for', 'Technical data-sharing precedent', 0.65),
      gEdge('e04', 'rb-event', 'rb-china', 'involves', 'Upstream power', 0.95),
      gEdge('e05', 'rb-event', 'rb-india', 'involves', 'Upstream and downstream power', 0.9),
      gEdge('e06', 'rb-event', 'rb-downstream', 'involves', 'Most exposed riparians', 0.85),
      gEdge('e07', 'rb-event', 'rb-donors', 'involves', 'Finance providers', 0.8),
      gEdge('e08', 'rb-event', 'rb-communities', 'involves', 'Frontline communities', 0.7),
      gEdge('e09', 'rb-china', 'rb-data', 'supports', 'Accepts voluntary technical exchange', 0.6),
      gEdge('e10', 'rb-india', 'rb-data', 'proposes', 'Wants real-time upstream data', 0.85),
      gEdge('e11', 'rb-downstream', 'rb-data', 'proposes', 'Flood and GLOF early warning', 0.9),
      gEdge('e12', 'rb-donors', 'rb-data', 'supports', 'Finance for monitoring and warning', 0.75),
      gEdge('e13', 'rb-communities', 'rb-data', 'supports', 'Need last-mile warnings', 0.7),
      gEdge('e14', 'rb-donors', 'rb-panel', 'proposes', 'Independent public reporting', 0.85),
      gEdge('e15', 'rb-china', 'rb-panel', 'constrains', 'Advisory and consensus-based only', 0.7),
      gEdge('e16', 'rb-india', 'rb-panel', 'supports', 'Technical, non-adjudicatory panel', 0.6),
      gEdge('e17', 'rb-donors', 'rb-finance', 'proposes', 'Fund with fiduciary safeguards', 0.85),
      gEdge('e18', 'rb-china', 'rb-finance', 'constrains', 'Opposes governance conditionality', 0.7),
      gEdge('e19', 'rb-india', 'rb-finance', 'supports', 'Finance with national execution', 0.7),
      gEdge('e20', 'rb-downstream', 'rb-finance', 'supports', 'Grants and adaptation investment', 0.8),
      gEdge('e21', 'rb-evwb', 'rb-finance', 'supports', 'Large adaptation-finance gap', 0.85),
      gEdge('e22', 'rb-evwb', 'rb-panel', 'supports', 'Independent monitoring builds investor confidence', 0.7),
      gEdge('e23', 'rb-evicimod', 'rb-data', 'supports', 'Accelerating glacier loss and flood risk', 0.9),
      gEdge('e24', 'rb-evicimod', 'rb-event', 'evidences', 'Cryosphere risk assessment', 0.85),
      gEdge('e25', 'rb-donors', 'rb-flows', 'supports', 'Environmental flow standards', 0.7),
      gEdge('e26', 'rb-downstream', 'rb-flows', 'proposes', 'Dry-season flow guarantees', 0.8),
      gEdge('e27', 'rb-china', 'rb-flows', 'constrains', 'Flows touch hydropower and allocation', 0.65),
      gEdge('e28', 'rb-donors', 'rb-local', 'proposes', 'Direct community grants', 0.8),
      gEdge('e29', 'rb-communities', 'rb-local', 'supports', 'Ownership and last-mile delivery', 0.85),
      gEdge('e30', 'rb-india', 'rb-local', 'constrains', 'Prefers national implementation systems', 0.5),
      gEdge('e31', 'rb-data', 'rb-resilient', 'enables', 'Shared evidence and early warning', 0.85),
      gEdge('e32', 'rb-panel', 'rb-resilient', 'enables', 'Credible shared facts', 0.7),
      gEdge('e33', 'rb-finance', 'rb-resilient', 'enables', 'Funded adaptation at scale', 0.85),
      gEdge('e34', 'rb-local', 'rb-resilient', 'enables', 'Community ownership and reach', 0.75),
      gEdge('e35', 'rb-flows', 'rb-resilient', 'leads_to', 'Ecological health and equity', 0.65),
      gEdge('e36', 'rb-flows', 'rb-paper', 'leads_to', 'Non-binding norms without enforcement', 0.55),
      gEdge('e37', 'rb-china', 'rb-paper', 'leads_to', 'Voluntary commitments, weak monitoring', 0.55),
      gEdge('e38', 'rb-china', 'rb-fragmented', 'leads_to', 'Talks collapse over sovereignty', 0.6),
      gEdge('e39', 'rb-donors', 'rb-fragmented', 'constrains', 'Conditionality triggers walkout', 0.45),
      gEdge('e40', 'rb-event', 'rb-paper', 'leads_to', 'Baseline implementation risk', 0.65),
    ],
    novelSolutions: [
      {
        id: 'rb-ns-1', title: 'Data-for-Finance Exchange',
        rationale: 'The deadlock pits upstream data secrecy against donor conditionality. Trading verified data access directly for adaptation finance — without imposing governance conditions — gives each side what it values most.',
        mechanism: 'A basin data trust publishes near-real-time hydrological and cryosphere data under a common protocol. Every verified data stream unlocks a tranche of unconditional adaptation finance held in a jointly governed facility. An independent panel audits data completeness, not project politics.',
        nodeIds: ['rb-data', 'rb-finance', 'rb-panel', 'rb-donors', 'rb-china'], precedent: 'Results-based climate finance and the China flood-data memoranda', stakeholders: ['China', 'India', 'Downstream states', 'EU', 'US'], noveltyScore: 86, evidenceStrength: 84,
      },
      {
        id: 'rb-ns-2', title: 'Community Last-Mile Guarantee',
        rationale: 'Even a good early-warning system fails if warnings do not reach the village. Ring-fencing a share of finance for community-led adaptation creates local ownership and a political constituency for the treaty that central governments cannot ignore.',
        mechanism: 'At least 30% of the adaptation facility goes to grants managed by riverine and indigenous communities through national accredited entities. Communities co-design warning systems, with public dashboards tracking disbursement and reach.',
        nodeIds: ['rb-local', 'rb-communities', 'rb-data', 'rb-finance', 'rb-resilient'], precedent: 'The Ganges–Brahmaputra–Meghna community-based adaptation programmes and the Green Climate Fund’s enhanced direct access', stakeholders: ['Communities', 'Bangladesh', 'Nepal', 'EU', 'Civil society'], noveltyScore: 81, evidenceStrength: 82,
      },
      {
        id: 'rb-ns-3', title: 'Glacier Bond & Peace Park',
        rationale: 'Environmental flows are politically toxic when framed as allocation. Reframing them through a joint glacier-monitoring bond and a transboundary “peace park” around a retreating glacier creates shared stewardship without adjudicating water rights.',
        mechanism: 'Riparians and donors issue a glacier resilience bond financing monitoring, GLOF risk reduction and a joint protected area managed by a committee of scientists and local representatives. Environmental flows are monitored and reported, but obligations remain national and non-adjudicatory.',
        nodeIds: ['rb-flows', 'rb-panel', 'rb-evicimod', 'rb-finance', 'rb-communities'], precedent: 'International peace parks and the Green Climate Fund’s glacier adaptation projects', stakeholders: ['China', 'India', 'Nepal', 'Bhutan', 'EU'], noveltyScore: 79, evidenceStrength: 76,
      },
    ],
  },
  scenarios: riverBasinScenarios,
};

export default riverBasin;
