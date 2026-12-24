import { evidence, gNode, gEdge } from '../helpers.js';
import redSeaScenarios from './redSeaScenarios.js';

const GOV = 'Government & Official Sources';
const INTL = 'International News Media';
const REGIONAL = 'Regional / Independent Media';
const RESEARCH = 'Research Papers / Policy Docs';
const EXPERT = 'Expert Commentary';

const redSea = {
  event: {
    slug: 'red-sea-maritime-security-trade-corridor-negotiations',
    image: '/events/red-sea-shipping.jpg',
    imageCredit: 'HopsonRoad / Wikimedia Commons, CC BY-SA 4.0',
    title: 'Global Maritime Security & Red Sea Trade Corridor Negotiations',
    subtitle:
      'Attacks on shipping in the Bab el-Mandeb have turned a chokepoint into a diplomatic test: can a patchwork of escorts, insurers and mediators keep global trade moving without widening the Middle East war?',
    clusterId: 'GEO-ME-2026-0089',
    regionTags: ['Global', 'US', 'EU', 'China', 'India'],
    emergingTrend: { isEmerging: true, velocity: 24, label: 'Escalating shipping risk' },
    confidenceScore: 83,
    eventDate: new Date('2026-12-20T09:00:00.000Z'),
    status: 'developing',
    features: { emergingTrends: 85, expertImpact: 88, historicalPrecedent: 78, regionalProximity: 82, humanitarianImpact: 90 },
    layers: {
      brief: {
        minutes: 5,
        eyebrow: 'The 60-second brief',
        title: 'The world’s most expensive shortcut is under fire',
        paragraphs: [
          'Commercial shipping through the Bab el-Mandeb strait and the Suez Canal is again under sustained threat. Drone and missile attacks attributed to Yemen’s Houthi movement have pushed war-risk insurance to levels that make the Red Sea route uneconomic for many container lines, forcing rerouting around the Cape of Good Hope and adding one to two weeks to Asia–Europe voyages. [[1]] [[2]]',
          'A US-led naval coalition and the EU’s Aspides mission are escorting merchant ships and striking launch sites, while China and India deploy their own navies to protect national-flag and trading interests. None of these efforts has restored confidence at scale, because the threat is tied to the wider Middle East war and because each navy has different rules of engagement. [[5]] [[8]]',
          'Negotiations now centre on a corridor mechanism: a ceasefire-linked de-escalation understanding, a shared incident hotline, convoy schedules and a commercial risk pool. Insurers, Egypt and Gulf mediators are pushing for a package that lowers premiums even before a formal peace deal. [[3]] [[7]]',
        ],
        keyFacts: [
          'Bab el-Mandeb carries roughly 12% of global trade and about 30% of container traffic in normal years.',
          'War-risk premiums for Red Sea transits have risen sharply, pushing many carriers to reroute around Africa.',
          'US-led Operation Prosperity Guardian and EU Operation Aspides have different mandates and rules of engagement.',
          'China, India and Gulf states are pursuing parallel diplomacy; a Gaza ceasefire is the key external variable.',
        ],
        actors: ['Houthi leadership', 'Shipping lines and insurers', 'United States', 'European Union', 'China', 'India', 'Oman and Qatar', 'Egypt', 'UNCTAD and IMO'],
        takeaway:
          'The Red Sea cannot be secured by warships alone. The corridor will reopen only when deterrence, insurance and a political off-ramp move together.',
      },
      intermediate: {
        minutes: 10,
        eyebrow: 'The explanatory layer',
        title: 'A chokepoint held hostage by a regional war',
        paragraphs: [
          'The Houthi campaign began in late 2023 as a response to the Gaza war and has evolved into a strategic disruption of global shipping. The movement’s leadership frames attacks as solidarity with Palestinians; its opponents describe them as opportunistic coercion. Either way, the effect is measurable: fewer transits, higher premiums, longer voyages and mounting costs for Egyptian state finances. [[2]] [[6]]',
          'The military response is fragmented. Operation Prosperity Guardian is a US-led coalition focused on escorting and defending ships; the EU’s Aspides is explicitly defensive and does not conduct pre-emptive strikes on land. China’s navy escorts Chinese and some international vessels in the Gulf of Aden but avoids joining a US command structure. India’s deployments are autonomous and tied to protecting Indian trade and seafarers. [[5]] [[8]] [[7]]',
        ],
        sections: [
          {
            heading: 'Why deterrence has not restored traffic',
            paragraphs: [
              'Warships can protect individual convoys but cannot cover every transit. The Houthis use relatively cheap drones, anti-ship ballistic missiles and small boats, making the cost-exchange ratio favourable to the attacker. When strikes kill sailors or damage ships, insurers reprice the entire corridor, so a single successful attack can undo weeks of relative calm. [[3]] [[2]]',
              'The coalition also lacks a shared political theory of victory. Washington emphasises deterrence and has struck launch sites; Brussels insists on a defensive mandate and a diplomatic track; Beijing and Moscow call for a political settlement and warn against militarisation. That divergence gives the Houthis room to calibrate attacks and exploit diplomatic splits. [[4]] [[9]]',
            ],
            pullQuote: 'A convoy can be protected by a warship. A corridor can only be protected by a political settlement and an insurance market that believes it.',
          },
          {
            heading: 'The economic transmission belt',
            paragraphs: [
              'The Suez Canal is a major source of foreign currency for Egypt, and canal revenue has fallen sharply as traffic reroutes. Container rates spike, European importers face longer lead times, and Asian exporters absorb higher freight costs. The UNCTAD warns that prolonged disruption adds to food and energy inflation in vulnerable economies. [[6]] [[10]]',
              'Gulf states are trying to insulate their own logistics. Saudi Arabia has expanded overland and Red Sea port options, the UAE is deepening ties with India and east Africa, and Oman has emerged as a mediator. Insurance markets, meanwhile, are demanding clearer security guarantees before lowering premiums. [[3]] [[7]]',
            ],
          },
          {
            heading: 'The diplomatic bazaar',
            paragraphs: [
              'Oman and Qatar are the most plausible channels to the Houthis, having maintained contacts through the Gaza negotiations. A deal would likely be transactional: limits on attacks in exchange for ceasefire guarantees, prisoner releases, humanitarian access and reconstruction money. China has encouraged a regional settlement without taking on a security guarantee; Russia wants a UN-anchored framework that limits US naval primacy. [[4]] [[9]]',
              'India is a marginal but useful player: its navy has escorted merchant ships, evacuated nationals and shared maritime domain awareness, but New Delhi avoids being drawn into US-led operations against land targets. For India, the issue is energy security, diaspora safety and its claim to be an Indian Ocean net security provider. [[7]]',
            ],
          },
        ],
        takeaway:
          'The Red Sea crisis is a military problem with an insurance market attached and a diplomatic solution somewhere behind it. Progress will come from sequencing, not from any single naval or political instrument.',
      },
      extended: {
        minutes: 20,
        eyebrow: 'The analyst’s deep dive',
        title: 'Chokepoints, coalitions and the limits of naval power',
        paragraphs: [
          'Maritime chokepoints concentrate risk. Bab el-Mandeb, the Strait of Hormuz, Malacca and Suez together carry a disproportionate share of the world’s energy, food and manufactured goods. When a non-state actor can threaten one of them, the result is not just higher freight rates but a stress test of the entire post-1945 maritime order: who escorts, who insures, who mediates and who pays. [[1]] [[10]]',
          'The Red Sea is also a case study in the fragmentation of global governance. The UN Security Council is divided, regional organisations are weak, and ad hoc coalitions are filling the gap. That makes the corridor negotiations a preview of how security might be provided in a multipolar world — through overlapping, loosely coordinated arrangements rather than a single command. [[9]] [[5]]',
        ],
        sections: [
          {
            heading: '1. A short history of a long shortcut',
            paragraphs: [
              'The Suez Canal opened in 1869 and became a strategic artery of the British Empire. Egypt nationalised it in 1956, triggering the Suez Crisis; the canal closed again after the 1967 war and did not reopen until 1975, forcing the world economy to adapt for eight years. That precedent matters: markets can reroute for a time, but the costs compound and the political incentives to reopen grow. [[10]]',
              'Bab el-Mandeb, the 30-kilometre-wide strait between Yemen and Djibouti, is the southern gate to Suez. Its security has always depended on the politics of the surrounding littoral — Yemen, Eritrea, Djibouti, Somalia and Saudi Arabia. The Houthi campaign is therefore not an aberration but a reminder that maritime security is inseparable from land politics. [[2]]',
            ],
            pullQuote: 'The 1967–1975 closure proved that the world can live without Suez for a while. It also proved that nobody wants to.',
          },
          {
            heading: '2. The coalition architecture and its seams',
            paragraphs: [
              'Operation Prosperity Guardian was assembled quickly in December 2023 under US Central Command. Its core is air-defence and escort. Operation Aspides, launched by the EU in February 2024, has a narrower defensive mandate and a headquarters in Larissa, Greece. The two cooperate tactically but differ politically: European capitals are wary of being drawn into a US–Iran escalation, and some member states did not contribute to strikes on land targets. [[5]] [[8]]',
              'China’s approach is separate. The People’s Liberation Army Navy has long conducted Gulf of Aden counter-piracy escorts and has used that experience to protect Chinese-linked shipping. Beijing frames its role as a public good and has called for a comprehensive security framework that addresses the root causes, including Gaza. It has not joined the US-led coalition and is unlikely to do so. [[4]]',
            ],
          },
          {
            heading: '3. India’s Indian Ocean dilemma',
            paragraphs: [
              'India’s stakes are large: energy imports from the Gulf, exports to Europe, a diaspora of millions in the region and a self-image as a net security provider in the Indian Ocean. Indian warships have responded to distress calls, escorted merchant vessels and conducted anti-piracy operations. But New Delhi is careful not to join US-led strikes on Yemen, which would complicate its ties with Iran and domestic political positioning. [[7]]',
              'India’s preferred role is as a convenor and capacity-builder: maritime domain awareness, hydrographic cooperation, disaster response and coordination with Gulf navies. That makes it a credible participant in a future corridor mechanism, even if it is not a mediator between Washington and the Houthis. [[7]]',
            ],
          },
          {
            heading: '4. The insurance market as a peace broker',
            paragraphs: [
              'War-risk premiums are the corridor’s real-time confidence index. Underwriters price the probability of hull damage, crew death, cargo loss and detention. When they demand 1–2% of a vessel’s value for a single transit, marginal cargoes reroute. Lowering premiums requires a track record of safe transits, transparent threat-sharing and a credible mechanism for claims. [[3]] [[2]]',
              'A public-private risk pool could bridge the gap: governments backstop tail risks while insurers and shipowners commit to corridor standards and data sharing. Similar structures exist for terrorism and war risk. The advantage is speed — a risk pool can lower premiums before a political settlement is complete. [[3]] [[10]]',
            ],
          },
          {
            heading: '5. Scenarios and the path out',
            paragraphs: [
              'The most likely near-term outcome is not closure or full reopening but a protracted risk premium: enough traffic returns to keep supply chains moving, while many carriers still reroute. A ceasefire in Gaza that extends to Yemen could produce a rapid, partial reopening; a major attack on a warship or a Middle East escalation could close the corridor for weeks. [[10]] [[9]]',
              'The corridor mechanism on the table combines four elements: a military deconfliction hotline, predictable convoy schedules, a commercial risk pool and a diplomatic channel to the Houthis via Oman and Qatar. Each is useful alone; together they create the conditions for insurers and carriers to return. The Scenario Engine lets users test which combination moves transit volumes and risk premiums fastest. [[1]] [[7]]',
            ],
            pullQuote: 'Warships buy time. Insurers price confidence. Diplomats create the peace that both depend on.',
          },
        ],
        timeline: [
          { date: '1869', title: 'Suez Canal opens', detail: 'The canal transforms trade between Europe and Asia and becomes a strategic British artery.' },
          { date: '1967–1975', title: 'Suez closure', detail: 'The canal closes after the Six-Day War, forcing global shipping around Africa for eight years.' },
          { date: 'November 2023', title: 'Houthi campaign begins', detail: 'Attacks on commercial shipping in the Red Sea escalate in parallel with the Gaza war.' },
          { date: 'December 2023', title: 'Operation Prosperity Guardian', detail: 'The United States assembles a multinational escort coalition.' },
          { date: 'February 2024', title: 'EU launches Operation Aspides', detail: 'A separate, defensive EU naval mission begins escorting merchant vessels.' },
          { date: '2024–2026', title: 'Rerouting and risk premium', detail: 'Carriers divert around the Cape, Egypt loses canal revenue and insurers reprice the corridor.' },
          { date: 'December 2026', title: 'Corridor negotiations', detail: 'Oman and Qatar shuttle proposals for a ceasefire-linked de-escalation pact and a commercial risk pool.' },
        ],
        takeaway:
          'The Red Sea will reopen through a layered bargain: deterrence to raise the cost of attacks, insurance to restart traffic, and diplomacy to remove the incentives for attacks altogether.',
      },
    },
  },
  sources: [
    evidence('red-imo', 'International Maritime Organization — Statement on attacks against commercial shipping', GOV, 'https://www.imo.org/en/MediaCentre/Pages/Default.aspx', '2026-12-20T09:00:00Z', 'English', 'original', 'RED-DEDUP-0089-A', 'supporting', 86, 'The Secretary-General condemned attacks on merchant vessels and seafarers and urged all states to protect freedom of navigation in the Bab el-Mandeb.', 'EU'),
    evidence('red-reuters', 'Reuters — Red Sea attacks push carriers back around the Cape', INTL, 'https://www.reuters.com/world/middle-east/', '2026-12-20T11:15:00Z', 'English', 'original', 'RED-DEDUP-0089-B', 'contextual', 90, 'At least four major container lines have suspended Red Sea transits after new attacks, adding 10 to 14 days to Asia–Europe voyages and lifting spot freight rates.', 'US'),
    evidence('red-lloyds', 'Lloyd’s List — War-risk premiums jump as underwriters reassess Bab el-Mandeb', REGIONAL, 'https://www.lloydslist.com/', '2026-12-20T15:40:00Z', 'English', 'original', 'RED-DEDUP-0089-C', 'supporting', 89, 'Quotes for a seven-day Red Sea transit rose sharply, with underwriters demanding naval guarantees and convoy schedules before quoting standard rates.', 'EU'),
    evidence('red-xinhua', 'Xinhua — China calls for comprehensive security framework in the Red Sea', GOV, 'https://english.news.cn/', '2026-12-21T03:20:00Z', 'Chinese', 'machine_translated', 'RED-DEDUP-0089-D', 'supporting', 79, 'A foreign ministry spokesperson said the priority is an immediate ceasefire in Gaza and a political settlement in Yemen, warning that military strikes will not restore navigation.', 'China'),
    evidence('red-dod', 'U.S. Department of Defense — Operation Prosperity Guardian update', GOV, 'https://www.defense.gov/', '2026-12-21T16:00:00Z', 'English', 'original', 'RED-DEDUP-0089-E', 'supporting', 85, 'Coalition forces escorted 14 merchant vessels in the past week and struck three launch sites in Houthi-controlled territory. The mission remains focused on protecting commercial shipping.', 'US'),
    evidence('red-suez', 'Suez Canal Authority — Traffic and revenue statement', GOV, 'https://www.suezcanal.gov.eg/English/Pages/default.aspx', '2026-12-21T10:00:00Z', 'Arabic', 'human_translated', 'RED-DEDUP-0089-F', 'contextual', 84, 'Transits are down by more than half from the 2023 average and canal revenue has fallen by billions of dollars, the authority said, warning of spillover effects on Egyptian public finances.', null),
    evidence('red-orf', 'Observer Research Foundation — India’s Stealth Naval Diplomacy in the Red Sea', RESEARCH, 'https://www.orfonline.org/', '2026-12-22T05:30:00Z', 'English', 'original', 'RED-DEDUP-0089-G', 'contextual', 82, 'Indian warships have escorted merchant vessels and responded to distress calls without joining US-led strikes. New Delhi is positioning itself as a convenor and net security provider rather than a coalition combatant.', 'India'),
    evidence('red-eeas', 'European External Action Service — Operation Aspides mandate and activity', GOV, 'https://www.eeas.europa.eu/', '2026-12-21T12:30:00Z', 'English', 'original', 'RED-DEDUP-0089-H', 'supporting', 86, 'Aspides remains a defensive crisis-management operation. It escorts vulnerable vessels and builds maritime domain awareness but does not conduct strikes on land targets.', 'EU'),
    evidence('red-valdai', 'Valdai Discussion Club — The Red Sea Crisis and the Future of Navigation', EXPERT, 'https://valdaiclub.com/', '2026-12-22T09:00:00Z', 'Russian', 'human_translated', 'RED-DEDUP-0089-I', 'contradicting', 74, 'US-led coalitions cannot guarantee navigation and only widen the conflict. A UN-anchored regional settlement, including Iran and the Gulf states, is the only durable route.', 'Russia'),
    evidence('red-unctad', 'UNCTAD — Red Sea Disruption and Global Supply Chains', RESEARCH, 'https://unctad.org/publication', '2026-12-22T11:00:00Z', 'English', 'original', 'RED-DEDUP-0089-J', 'contextual', 88, 'Prolonged rerouting raises freight and insurance costs, lengthens delivery times and adds to food and energy inflation in vulnerable economies.', null),
  ],
  perspectives: [
    {
      country: 'US', countryName: 'United States', edition: 'Washington / CENTCOM desk', primarySourceType: GOV,
      sources: [
        { name: 'U.S. Department of Defense', type: GOV, url: 'https://www.defense.gov/' },
        { name: 'Reuters', type: INTL, url: 'https://www.reuters.com/world/middle-east/' },
      ],
      coreNarrative: 'Deterrence is the foundation of maritime security. The Houthis understand only pressure, and the United States must lead a coalition that escorts merchant ships, strikes launch sites when necessary and imposes costs on Iranian-backed networks. Diplomacy can follow, but it cannot substitute for credible force at sea.',
      attributedCauses: 'The attacks are driven by Iran-backed Houthi coercion and opportunism, exploiting the Gaza war to gain leverage and domestic legitimacy. Weak deterrence before 2023 and divided international responses encouraged escalation. Iran’s supply of drones and targeting intelligence is the key enabler.',
      strategicInterests: ['Restore freedom of navigation and protect US and allied shipping', 'Preserve credibility of US-led security guarantees', 'Contain Iran and its network while avoiding a regional war', 'Keep energy and trade corridors open for partners'],
      proposedResponses: ['Expand escort convoys and intelligence sharing under Operation Prosperity Guardian', 'Conduct targeted strikes on launch sites, radars and command nodes', 'Sanction Houthi financiers and enablers, including Iranian networks', 'Coordinate with Gulf states, India and China where interests overlap'],
      claims: [
        { text: 'Coalition forces escorted 14 merchant vessels in a week and struck three launch sites to protect commercial shipping.', status: 'supported', evidenceKeys: ['red-dod'] },
        { text: 'A Gaza ceasefire is unnecessary for restoring Red Sea navigation.', status: 'contradicted', evidenceKeys: ['red-xinhua'] },
        { text: 'War-risk premiums remain elevated even with naval escorts in place.', status: 'corroborated', evidenceKeys: ['red-lloyds'] },
      ],
      stance: -2, stanceLabel: 'Deterrence-first coalition',
    },
    {
      country: 'EU', countryName: 'European Union', edition: 'Brussels / EEAS maritime desk', primarySourceType: GOV,
      sources: [
        { name: 'European External Action Service', type: GOV, url: 'https://www.eeas.europa.eu/' },
        { name: 'Lloyd’s List', type: REGIONAL, url: 'https://www.lloydslist.com/' },
      ],
      coreNarrative: 'Europe needs a defensive shield and a diplomatic off-ramp at the same time. Operation Aspides protects vulnerable merchant vessels and builds maritime awareness without joining US strikes on Yemen. The EU sees the crisis as a symptom of the Gaza war and insists that a ceasefire and a Yemeni political process are essential to restoring lasting traffic.',
      attributedCauses: 'The Houthi attacks are a violation of international law and a direct threat to seafarers and trade. But the EU also stresses that they are linked to the Gaza war and will not end without a political settlement. Fragmentation among naval coalitions and insufficient regional diplomacy make the crisis worse.',
      strategicInterests: ['Protect European shipping, seafarers and supply chains', 'Avoid being drawn into a US–Iran military escalation', 'Preserve the EU’s role as a diplomatic and normative actor', 'Support Egypt and regional partners facing economic spillovers'],
      proposedResponses: ['Extend and expand Operation Aspides as a defensive mission', 'Back a Gaza ceasefire and a Yemeni-owned political process', 'Create a commercial risk pool with public backstop for tail risks', 'Coordinate convoy schedules and incident reporting with likeminded navies'],
      claims: [
        { text: 'Operation Aspides is defensive and does not conduct strikes on land targets.', status: 'supported', evidenceKeys: ['red-eeas'] },
        { text: 'The European Union has joined US-led strikes on Houthi launch sites in Yemen.', status: 'contradicted', evidenceKeys: ['red-eeas'] },
        { text: 'Underwriters demand naval guarantees and convoy schedules before quoting standard war-risk rates.', status: 'corroborated', evidenceKeys: ['red-lloyds'] },
      ],
      stance: -1, stanceLabel: 'Defensive escort, diplomatic off-ramp',
    },
    {
      country: 'China', countryName: 'China', edition: 'Beijing / Maritime security desk', primarySourceType: GOV,
      sources: [
        { name: 'Xinhua', type: GOV, url: 'https://english.news.cn/' },
        { name: 'Reuters', type: INTL, url: 'https://www.reuters.com/world/middle-east/' },
      ],
      coreNarrative: 'The Red Sea crisis cannot be solved by warships. China calls for an immediate ceasefire in Gaza and a comprehensive, UN-anchored security framework that addresses root causes, including Yemen’s political and humanitarian crisis. Beijing opposes using the crisis to build US-led coalitions or to justify strikes that deepen the conflict, while protecting Chinese shipping through its own naval escorts and diplomatic channels.',
      attributedCauses: 'The root cause is the Gaza war and the failure of the international community to secure a ceasefire. Houthi attacks are a symptom of that broader conflict. US-led strikes and partisan coalitions deepen resentment and undermine freedom of navigation rather than restore it.',
      strategicInterests: ['Protect Chinese exports, energy imports and shipping interests', 'Prevent a prolonged disruption of Asia–Europe trade', 'Advance a multipolar maritime order anchored in the UN and international law', 'Avoid being drawn into a US-led military coalition or Middle East war'],
      proposedResponses: ['Press for a Gaza ceasefire and a Yemeni political settlement through the UN', 'Continue independent naval escort and evacuation missions', 'Support a comprehensive regional security dialogue including Iran and Gulf states', 'Oppose strikes on land targets and the militarisation of the corridor'],
      claims: [
        { text: 'The priority is an immediate Gaza ceasefire and a political settlement in Yemen; military strikes alone will not restore navigation.', status: 'supported', evidenceKeys: ['red-xinhua'] },
        { text: 'Military strikes alone are sufficient to restore normal shipping through the Red Sea.', status: 'contradicted', evidenceKeys: ['red-lloyds', 'red-unctad'] },
        { text: 'Prolonged rerouting adds to food and energy inflation in vulnerable economies.', status: 'corroborated', evidenceKeys: ['red-unctad'] },
      ],
      stance: 2, stanceLabel: 'Comprehensive security, political settlement',
    },
    {
      country: 'India', countryName: 'India', edition: 'New Delhi / Maritime security desk', primarySourceType: RESEARCH,
      sources: [
        { name: 'Observer Research Foundation', type: RESEARCH, url: 'https://www.orfonline.org/' },
        { name: 'Reuters', type: INTL, url: 'https://www.reuters.com/world/middle-east/' },
      ],
      coreNarrative: 'India’s role is autonomous, professional and trade-focused. Indian warships escort merchant vessels, respond to distress calls and protect seafarers without joining US-led strikes on Yemen. New Delhi wants a diplomatic settlement and a stable corridor, and it presents itself as a net security provider in the Indian Ocean rather than a coalition combatant in the Middle East.',
      attributedCauses: 'The crisis is rooted in the Gaza war and in the Houthis’ willingness to use maritime coercion for political leverage. India also points to insufficient regional dialogue and the militarisation of the Red Sea. It avoids assigning sole blame to Iran or to US policy, preserving channels with all sides.',
      strategicInterests: ['Protect energy imports, exports and Indian seafarers', 'Safeguard India’s trade corridor to Europe', 'Maintain strategic autonomy and ties with Gulf and Iranian partners', 'Project credibility as an Indian Ocean security provider'],
      proposedResponses: ['Continue autonomous naval escorts and maritime domain awareness sharing', 'Support Oman- and Qatar-led diplomacy for a ceasefire-linked de-escalation', 'Participate in a multilateral corridor mechanism without joining offensive operations', 'Expand port, evacuation and disaster-response cooperation with Gulf states'],
      claims: [
        { text: 'Indian warships have escorted merchant vessels and responded to distress calls without joining US-led strikes on Yemen.', status: 'supported', evidenceKeys: ['red-orf'] },
        { text: 'India has formally joined Operation Prosperity Guardian and its strike operations.', status: 'contradicted', evidenceKeys: ['red-orf'] },
        { text: 'Major container lines have suspended Red Sea transits after new attacks, adding 10 to 14 days to voyages.', status: 'corroborated', evidenceKeys: ['red-reuters'] },
      ],
      stance: 0, stanceLabel: 'Autonomous escort, trade diplomacy',
    },
    {
      country: 'Russia', countryName: 'Russia', edition: 'Moscow / Middle East track', primarySourceType: EXPERT,
      sources: [
        { name: 'Valdai Discussion Club', type: EXPERT, url: 'https://valdaiclub.com/' },
        { name: 'Reuters', type: INTL, url: 'https://www.reuters.com/world/middle-east/' },
      ],
      coreNarrative: 'US-led naval coalitions cannot guarantee navigation and only widen the conflict. Russia argues that the Red Sea crisis must be settled through a UN-anchored regional framework that includes Iran, the Gulf states and Yemeni actors. Moscow presents itself as a balanced power with ties to Tehran, the Houthis and Gulf capitals, and criticises the West for militarising a problem that is fundamentally political.',
      attributedCauses: 'The root cause is the Gaza war and decades of unresolved regional grievances. US and UK strikes on Yemen escalate violence without addressing the political drivers. Russia also warns that the crisis is being used to justify a permanent US naval presence in the region.',
      strategicInterests: ['Advance a multipolar security architecture and weaken US naval primacy', 'Preserve ties with Iran, Gulf states and Yemeni actors', 'Protect global energy and grain trade stability', 'Avoid a wider Middle East war that could draw in Russia’s partners'],
      proposedResponses: ['Convene a UN Security Council framework including all regional parties', 'Support Oman- and Qatar-led mediation with Houthi engagement', 'Oppose strikes on Yemen and the expansion of US-led coalitions', 'Link Red Sea de-escalation to a Gaza ceasefire and humanitarian access'],
      claims: [
        { text: 'US-led coalitions cannot guarantee navigation and a UN-anchored regional settlement including Iran and the Gulf states is the only durable route.', status: 'supported', evidenceKeys: ['red-valdai'] },
        { text: 'The US-led coalition has restored normal transit volumes through the Suez Canal.', status: 'contradicted', evidenceKeys: ['red-suez', 'red-reuters'] },
        { text: 'Underwriters demand naval guarantees and convoy schedules before quoting standard war-risk rates.', status: 'corroborated', evidenceKeys: ['red-lloyds'] },
      ],
      stance: 1, stanceLabel: 'Political settlement, against US-led coalition',
    },
  ],
  graph: {
    nodes: [
      gNode('red-event', 'event', 'Red Sea maritime security & corridor talks', 500, 340, 'The December 2026 cluster: attacks on shipping, competing naval missions and negotiations on a corridor mechanism.', 'Anchor event. The corridor remains partly open but unstable; diplomacy is focused on a ceasefire-linked de-escalation pact and a commercial risk pool.', { citation: 2, confidence: 83, status: 'Developing' }),
      gNode('red-houthis', 'stakeholder', 'Houthi leadership (Ansar Allah)', 760, 230, 'Non-state armed movement controlling much of northern Yemen, including the Red Sea coast.', 'Demands: end of the Gaza war, humanitarian access, prisoner releases and recognition. Leverage: drones, missiles, small boats and geography. Red line: foreign troops on Yemeni soil.', { leverage: 'High', interests: ['Gaza ceasefire', 'Recognition', 'Humanitarian access'] }),
      gNode('red-shippers', 'stakeholder', 'Shipping lines & insurers', 430, 520, 'Carriers, charterers and underwriters who decide whether the corridor is commercially usable.', 'They need predictable security, clear liability and affordable war-risk premiums. Without their return, naval escorts and diplomatic communiqués have little economic effect.', { leverage: 'High', interests: ['Crew safety', 'Predictable premiums', 'Schedule reliability'] }),
      gNode('red-us', 'stakeholder', 'United States / Prosperity Guardian', 180, 250, 'Leads the US coalition, escorts merchant ships and strikes launch sites.', 'Interests: freedom of navigation, credibility of US security guarantees, containment of Iran. Leverage: carrier air power, intelligence, sanctions. Constraint: escalation risk and allied reluctance.', { leverage: 'High', interests: ['Navigation', 'Deterrence', 'Credibility'] }),
      gNode('red-eu', 'stakeholder', 'European Union / Operation Aspides', 210, 430, 'Defensive naval mission protecting vulnerable vessels with a diplomatic track.', 'Interests: protect European trade and seafarers without joining US strikes. Leverage: frigates, maritime awareness, diplomatic weight. Constraint: restrictive mandate and member-state caution.', { leverage: 'Medium', interests: ['Seafarer safety', 'De-escalation', 'Supply chains'] }),
      gNode('red-china', 'stakeholder', 'China', 800, 360, 'Major trading power with independent naval escorts and a political-settlement stance.', 'Interests: protect exports and energy imports, avoid US-led coalition, advance UN-anchored multipolar order. Leverage: trade, Iran ties, naval capacity, UNSC veto.', { leverage: 'High', interests: ['Trade routes', 'Strategic autonomy', 'Political settlement'] }),
      gNode('red-india', 'stakeholder', 'India', 270, 570, 'Autonomous naval escorts and trade diplomacy focused on the Indian Ocean.', 'Interests: energy security, exports to Europe, diaspora and seafarer safety, status as net security provider. Leverage: navy, Gulf ties, credibility with both West and Global South.', { leverage: 'Medium', interests: ['Energy security', 'Seafarers', 'Indian Ocean stability'] }),
      gNode('red-gulf', 'stakeholder', 'Oman, Qatar, Saudi Arabia & Egypt', 580, 570, 'Mediators and corridor stakeholders with the most to lose from closure.', 'Oman and Qatar have channels to the Houthis and Iran; Saudi Arabia wants to exit the Yemen war; Egypt faces a fiscal hit from lost canal revenue. Their cooperation is indispensable.', { leverage: 'Medium', interests: ['Regional de-escalation', 'Canal revenue', 'Logistics'] }),
      gNode('red-gaza', 'historical', 'Gaza war & regional escalation (2023–2026)', 360, 100, 'The political driver that turned Yemen’s Houthis into a maritime disruptor.', 'The Houthis linked attacks on shipping to Gaza. A ceasefire is the single most important external variable for restoring traffic, though a durable Yemen settlement is also needed.', { period: '2023–2026', citation: 4, salience: 95 }),
      gNode('red-suez', 'historical', 'Suez closure (1967–1975)', 570, 110, 'Eight years without Suez proved markets can reroute — at compounding cost.', 'The closure showed that chokepoints can adapt temporarily but that political and economic pressure to reopen eventually becomes overwhelming. It is the key precedent for corridor risk planning.', { period: '1967–1975', citation: 10, salience: 72 }),
      gNode('red-aspides', 'historical', 'Launch of EU Aspides (February 2024)', 800, 100, 'The EU creates a separate, defensive naval mission with a narrow mandate.', 'Aspides established Europe’s distinct approach: escort and awareness without offensive strikes. Its mandate renewals are a barometer of EU risk appetite.', { period: 'February 2024', citation: 8, salience: 65 }),
      gNode('red-evinsure', 'evidence', 'War-risk premium data (Lloyd’s List)', 620, 390, 'Premiums spike after attacks despite naval escorts.', 'Underwriters want convoy schedules and naval guarantees before quoting standard rates. Premiums are the corridor’s real-time confidence index and a leading indicator of transit volumes.', { citation: 3, reliability: 89, stance: 'Supporting' }),
      gNode('red-evunctad', 'evidence', 'UNCTAD supply-chain assessment', 500, 440, 'Rerouting raises freight, insurance and inflation risks for vulnerable economies.', 'Prolonged disruption adds 10–14 days to voyages and raises food and energy costs. The evidence supports a corridor-wide response rather than purely national escorts.', { citation: 10, reliability: 88, stance: 'Contextual' }),
      gNode('red-escort', 'intervention', 'Multilateral escort & convoy coordination', 330, 320, 'Shared convoy schedules and deconfliction among US, EU, Indian and other navies.', 'Improves protection and lowers insurance uncertainty, but risks widening the conflict if seen as a US-led military bloc. Requires a coordination cell that does not compromise the autonomy of China or India.', { feasibility: 68, cost: 'High', timeframe: '0–3 months', citation: 5 }),
      gNode('red-ceasefire', 'intervention', 'Gaza ceasefire & Houthi de-escalation pact', 600, 250, 'Oman- and Qatar-mediated limits on attacks in exchange for ceasefire and humanitarian steps.', 'The highest-leverage intervention. A credible ceasefire could produce rapid de-escalation, but it depends on actors outside the maritime talks and is vulnerable to spoilers.', { feasibility: 52, cost: 'Low', timeframe: '3–12 months', citation: 4 }),
      gNode('red-charter', 'intervention', 'Red Sea Corridor Charter & incident hotline', 420, 180, 'A written set of transit norms, incident reporting and a military-commercial hotline.', 'Gives shipowners, insurers and navies a shared rulebook. The charter can be adopted by willing states and shipping associations without waiting for the UN Security Council.', { feasibility: 72, cost: 'Low', timeframe: '1–4 months', citation: 1 }),
      gNode('red-riskpool', 'intervention', 'Commercial risk pool & corridor insurance facility', 590, 430, 'Public backstop for tail risks, paired with insurer and shipowner commitments.', 'Could lower premiums quickly by absorbing catastrophic losses and rewarding safe-transit data sharing. Needs capital, governance and a trigger mechanism for payouts.', { feasibility: 64, cost: 'Medium', timeframe: '3–9 months', citation: 3 }),
      gNode('red-capacity', 'intervention', 'Port & canal resilience fund', 130, 580, 'Compensation and logistics investment for Egypt, Djibouti and Red Sea ports.', 'Keeps ports, pilots and canal services ready for a rapid restart, and gives Egypt a stake in de-escalation. Modest cost relative to canal revenue losses.', { feasibility: 74, cost: 'Medium', timeframe: '3–12 months', citation: 6 }),
      gNode('red-open', 'outcome', 'Secure, reopened corridor', 420, 640, 'Traffic returns to a large share of pre-crisis levels with lower premiums.', 'Requires ceasefire progress, credible escort coordination and insurance confidence. A phased return is more likely than a sudden normalisation.', { likelihood: 30, desirability: 90 }),
      gNode('red-protracted', 'outcome', 'Protracted risk premium', 640, 640, 'Some traffic returns, but many carriers keep rerouting and costs stay elevated.', 'The modal outcome: a volatile equilibrium in which attacks and lulls alternate, insurers reprice constantly and supply chains learn to live with longer routes.', { likelihood: 48, desirability: 40 }),
      gNode('red-closure', 'outcome', 'Canal closure or militarised corridor', 870, 480, 'A major attack or regional escalation shuts the corridor for weeks.', 'Triggered by mass-casualty strikes, a US–Iran confrontation or a wider war. Egypt loses billions, Europe faces shortages and naval forces are drawn deeper into the conflict.', { likelihood: 22, desirability: 6 }),
    ],
    edges: [
      gEdge('e01', 'red-gaza', 'red-event', 'causes', 'Political driver of the attacks', 0.95),
      gEdge('e02', 'red-suez', 'red-event', 'precedent_for', 'Chokepoint closure precedent', 0.7),
      gEdge('e03', 'red-aspides', 'red-event', 'precedent_for', 'Separate EU defensive mandate', 0.65),
      gEdge('e04', 'red-event', 'red-houthis', 'involves', 'Non-state attacker and negotiation counterpart', 0.95),
      gEdge('e05', 'red-event', 'red-shippers', 'involves', 'Carriers and underwriters', 0.9),
      gEdge('e06', 'red-event', 'red-us', 'involves', 'Coalition lead', 0.9),
      gEdge('e07', 'red-event', 'red-eu', 'involves', 'Defensive naval mission', 0.8),
      gEdge('e08', 'red-event', 'red-china', 'involves', 'Trading power and political actor', 0.85),
      gEdge('e09', 'red-event', 'red-india', 'involves', 'Autonomous naval escort', 0.75),
      gEdge('e10', 'red-event', 'red-gulf', 'involves', 'Mediators and corridor stakeholders', 0.85),
      gEdge('e11', 'red-houthis', 'red-us', 'opposes', 'Attacks on US-linked shipping', 0.85),
      gEdge('e12', 'red-houthis', 'red-shippers', 'constrains', 'Threatens transit and crew safety', 0.9),
      gEdge('e14', 'red-us', 'red-escort', 'proposes', 'Prosperity Guardian convoys', 0.9),
      gEdge('e15', 'red-eu', 'red-escort', 'supports', 'Aspides participates in deconfliction', 0.75),
      gEdge('e16', 'red-india', 'red-escort', 'supports', 'Shares maritime awareness, not strikes', 0.6),
      gEdge('e17', 'red-gulf', 'red-ceasefire', 'mediates', 'Oman and Qatar shuttle proposals', 0.9),
      gEdge('e18', 'red-china', 'red-ceasefire', 'supports', 'Presses for Gaza ceasefire and Yemen settlement', 0.8),
      gEdge('e19', 'red-us', 'red-ceasefire', 'supports', 'Accepts diplomacy alongside deterrence', 0.55),
      gEdge('e20', 'red-houthis', 'red-ceasefire', 'constrains', 'Demands end of Gaza war and concessions', 0.75),
      gEdge('e21', 'red-gulf', 'red-charter', 'proposes', 'Regional incident hotline', 0.7),
      gEdge('e22', 'red-eu', 'red-charter', 'supports', 'Rules-based transit norms', 0.8),
      gEdge('e23', 'red-shippers', 'red-charter', 'supports', 'Wants predictable rules and liability', 0.7),
      gEdge('e24', 'red-shippers', 'red-riskpool', 'proposes', 'Public backstop for tail risks', 0.8),
      gEdge('e25', 'red-gulf', 'red-riskpool', 'supports', 'Protect canal and port revenue', 0.65),
      gEdge('e26', 'red-gulf', 'red-capacity', 'supports', 'Port and canal readiness', 0.75),
      gEdge('e27', 'red-eu', 'red-charter', 'supports', 'UNCLOS and incident reporting', 0.75),
      gEdge('e28', 'red-evinsure', 'red-riskpool', 'supports', 'Premiums price security guarantees', 0.85),
      gEdge('e29', 'red-evinsure', 'red-escort', 'contradicts', 'Escorts alone have not restored confidence', 0.65),
      gEdge('e30', 'red-evunctad', 'red-riskpool', 'supports', 'Macroeconomic case for corridor stability', 0.75),
      gEdge('e31', 'red-evunctad', 'red-event', 'evidences', 'Supply-chain cost assessment', 0.8),
      gEdge('e32', 'red-evinsure', 'red-event', 'evidences', 'Insurance premium spike', 0.85),
      gEdge('e33', 'red-escort', 'red-protracted', 'leads_to', 'Protects ships but not the corridor', 0.65),
      gEdge('e34', 'red-ceasefire', 'red-open', 'leads_to', 'Removes core incentive for attacks', 0.9),
      gEdge('e35', 'red-charter', 'red-riskpool', 'enables', 'Shared rules lower insurance uncertainty', 0.75),
      gEdge('e36', 'red-riskpool', 'red-open', 'enables', 'Restarts commercial traffic', 0.8),
      gEdge('e37', 'red-capacity', 'red-open', 'enables', 'Rapid restart of canal and ports', 0.7),
      gEdge('e38', 'red-ceasefire', 'red-riskpool', 'enables', 'Confidence to underwrite returns', 0.65),
      gEdge('e39', 'red-us', 'red-closure', 'constrains', 'Strikes risk wider escalation', 0.55),
      gEdge('e40', 'red-houthis', 'red-closure', 'causes', 'Major attack could shut the corridor', 0.6),
      gEdge('e41', 'red-china', 'red-closure', 'opposes', 'Escalation harms trade and energy', 0.65),
      gEdge('e42', 'red-event', 'red-protracted', 'leads_to', 'Baseline trajectory', 0.75),
    ],
    novelSolutions: [
      {
        id: 'red-ns-1', title: 'Red Sea Safe Transit Compact',
        rationale: 'Navies, insurers and carriers are waiting for each other: navies want ships to protect, carriers want predictable security, insurers want a track record. A single compact with public backstop and shared convoy data breaks that coordination failure.',
        mechanism: 'A charter sets transit norms, incident reporting and convoy windows. A commercial risk pool, backed by a modest public tail-risk guarantee, offers discounted premiums to ships that comply and share transponder data. Participation is open to all flag states and does not require joining a military coalition.',
        nodeIds: ['red-charter', 'red-riskpool', 'red-shippers', 'red-escort'], precedent: 'Joint War Committee risk pools and the 2008–2012 Gulf of Aden convoy system', stakeholders: ['EU', 'Shipping lines', 'Insurers', 'India'], noveltyScore: 88, evidenceStrength: 83,
      },
      {
        id: 'red-ns-2', title: 'Ceasefire-for-Access Reciprocity',
        rationale: 'The Houthis’ core demand is linked to Gaza, while shippers need immediate predictability. A mediated, sequenced exchange — humanitarian access and prisoner releases in return for a verifiable pause in attacks — creates space for insurers to re-enter before a full political settlement.',
        mechanism: 'Oman and Qatar convene a secretariat with the Houthis, Yemeni government, Saudi Arabia and UN envoy. A Gaza ceasefire triggers a 90-day renewable pause in attacks, monitored by a hotline and third-party reporting. Egypt and Gulf states fund humanitarian and reconstruction measures.',
        nodeIds: ['red-ceasefire', 'red-gulf', 'red-gaza', 'red-houthis', 'red-open'], precedent: 'UN-brokered Yemen truce of 2022 and Gaza hostage-ceasefire negotiations', stakeholders: ['Houthis', 'Oman', 'Qatar', 'Saudi Arabia', 'UN'], noveltyScore: 82, evidenceStrength: 75,
      },
      {
        id: 'red-ns-3', title: 'Corridor Resilience Bond',
        rationale: 'Egypt’s canal revenue loss is a shared problem: it weakens a key corridor state just when it is needed to keep ports and pilots ready. A blended-finance bond ties reconstruction and liquidity to verified security milestones.',
        mechanism: 'The World Bank, EBRD, Gulf funds and EU issue a resilience bond whose proceeds stabilize Suez Canal Authority finances and modernise Red Sea ports. Disbursement tranches are released as incident rates fall and transit volumes recover, giving Cairo and shipowners aligned incentives.',
        nodeIds: ['red-capacity', 'red-gulf', 'red-suez', 'red-open'], precedent: 'Pandemic-era IMF resilience and sustainability trusts', stakeholders: ['Egypt', 'Gulf funds', 'EU', 'World Bank'], noveltyScore: 77, evidenceStrength: 72,
      },
    ],
  },
  scenarios: redSeaScenarios,
};

export default redSea;
