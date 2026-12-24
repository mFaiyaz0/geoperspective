# GeoPerspective

**A geopolitical war-room and visual-journalism platform built on the MERN stack.**  
GeoPerspective turns four seeded geopolitical clusters into a multi-perspective intelligence desk: persona-ranked news, five-country narrative comparison, three reading depths, an interactive Peace Solution Graph, what-if scenario simulation, grounded Q&A, and a provenance/governance audit.

> **Data notice:** The four events, sources, excerpts, perspectives and numerical baselines in `server/seed/` are richly detailed editorial illustrations created for this application. They are not live reporting or official statistics. Provenance links point to the publishers’ official domains/sections as source attribution. Scenario outputs and Q&A are transparent analytical aids, not forecasts.

---

## Stack

| Layer | Technology |
|---|---|
| Client | React 18, Vite 6, Tailwind CSS 3, Framer Motion, Recharts, d3-force, lucide-react, Axios |
| Server | Node.js (ESM), Express 4, Mongoose 8, CORS, Morgan |
| Database | MongoDB |
| Fonts | Source Serif 4 (editorial), Inter (UI), JetBrains Mono (telemetry) — bundled locally via Fontsource |

### The 8-layer architecture

1. **Global Sources** — 40 provenance documents across international media, regional/independent outlets, government sources, research and expert commentary.
2. **Ingestion & Normalization** — original language, translation status, deduplication cluster and ingestion timestamp on every evidence record.
3. **Geopolitical Intelligence Engine** — clustered events, emerging-trend velocity, confidence and five editorial features.
4. **Knowledge & Vector Store** — MongoDB collections plus indexed graph nodes powering retrieval for Q&A and graph traversal.
5. **Persona-Adaptive Engine** — relative-weight Event Importance scoring that re-ranks the feed live.
6. **Progressive Content Layer** — Brief (1 min), Explanatory (10 min) and Extended Analysis (60 min) with inline provenance citations.
7. **Peace Solution Graph Engine** — six typed node classes, weighted typed edges and novel intervention syntheses.
8. **Experience Layer (UI)** — editorial command centre with live ticker, command palette, responsive layouts, dark/light themes and error boundaries.

---

## Quick start

### Prerequisites

- Node.js 18+ (tested on Node 26)
- npm 9+
- MongoDB running locally (tested on MongoDB 9) or a MongoDB Atlas connection string

### Install

```bash
npm run install:all
cp server/.env.example server/.env
```

Edit `server/.env` if your MongoDB URI differs. Defaults:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/geoperspective
PORT=5050
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

> **Why port 5050?** On macOS, port 5000 is commonly held by the AirPlay Receiver (`ControlCenter`), which returns `403` to API calls. GeoPerspective therefore defaults to **5050**. If you prefer another port, change `PORT` in `server/.env` and the Vite proxy target in `client/vite.config.js`.

### Seed the database

```bash
npm run seed
```

This wipes and repopulates the GeoPerspective collections with:

- **4 events**, **40 evidence/provenance records**, **20 country perspectives** (5 per event)
- **85 Peace Graph nodes**, **167 typed edges**, **12 novel peace syntheses**
- **12 scenarios** with levers, outcome baselines, gates and seven-criterion evaluation matrices
- **5 predefined personas**

### Development

```bash
npm run dev
```

- Client: http://localhost:5173 (Vite proxies `/api` to `http://localhost:5050`)
- API: http://localhost:5050/api/health

The root dev script uses `concurrently` to run both. Server files run with `node --watch`.

### Production build

```bash
npm run build     # builds client/dist
npm start         # Express serves /api and the built client on PORT (5050)
```

Open http://localhost:5050. Express serves `client/dist` automatically when present and falls back to `index.html` for client-side routes.

### Smoke test

With the API running and the database seeded:

```bash
npm run smoke
```

The smoke test exercises every endpoint, including weight re-ranking, five-country perspective integrity, graph referential integrity, scenario sensitivity, grounded Q&A intent routing, persona CRUD, governance counts and production bundle delivery. Override the target with `API_BASE=http://localhost:5050 npm run smoke`.

For a real-browser end-to-end pass (system Chrome via `playwright-core`, no browser download), with the production app running on port 5050:

```bash
npm run browser:smoke
```

This drives the feed, personas, weight sliders, command palette, Peace Solution Graph, perspective Focus Diff, reader layers, scenario simulation, Q&A, governance controls and a mobile viewport. It asserts 29 behaviours, fails on any browser console/page error, resets the Peace Advocate persona afterwards and writes screenshots to `/tmp/geoperspective-browser-shots`. Override Chrome with `CHROME_PATH=/path/to/chrome`, the app target with `APP_BASE`, the API with `API_BASE` and the screenshot folder with `SHOT_DIR` (see the top of `scripts/browser-smoke.mjs`).

---

## Application views

| Route | View | What it does |
|---|---|---|
| `/` | **Personalized News Feed** | Persona selector, five live weight sliders, auto-saved weights, Event Importance Scores, animated rank re-ordering, per-feature contribution breakdown, custom persona creation/deletion. |
| `/events/:slug/perspectives` | **Multi-Country Perspective Comparison** | Side-by-side India / US / China / Russia / EU matrix with core narrative, attributed causes, strategic interests, proposed responses, source types and evidence-tagged claims. **Focus Diff** highlights alignment, dissent and contradicted/corroborated claims. Stance spectrum plot. |
| `/events/:slug/read` | **Progressive News Reader** | Layer 1/2/3 switcher with animated expansion, reading-progress bar, editorial typography, key facts/actors, sections, pull quotes and timeline. Inline citations open a provenance drawer. |
| `/graph` | **Peace Solution Graph Explorer** | d3-force node-link canvas with dot-grid, six colour-coded node types, hover path isolation, animated dashed diplomatic-path edges, node dragging, wheel zoom, canvas pan, inspector with relationships, and Novel Peace Solution Discovery cards. Deep-linkable with `?event=<id>&node=<nodeId>`. |
| `/scenarios/:eventSlug` | **Scenario & Intervention Explorer** | Alternative pathway tabs, what-if sliders/toggles/selects, `POST /api/scenarios/simulate` recalculation, outcome cards, seven-criterion Recharts radar matrix, criterion bars and prerequisite-gated pathway steps. |
| `/ask` | **Natural Language Geopolitical Q&A** | Split-pane archive desk. Grounded retrieval answers with inline citations, confidence, intent, retrieval coverage, citation drawer, graph deep-links, related clusters and follow-up questions. |
| `/governance` | **Sources & Governance** | 8-layer pipeline status, stats, filterable provenance register, provenance log, contradiction flags, Personal Data Vector viewer/reset and personalisation opt-out. |

### Keyboard and interaction highlights

- **⌘K / Ctrl+K** — command palette: search events, switch persona quickly, or jump to any Peace Graph node.
- **Graph:** hover isolates the active node’s neighbourhood; drag nodes; scroll to zoom; drag canvas to pan; **Fit** resets the viewport; **Re-layout** reheats the simulation.
- **Feed:** event rows animate to their new rank as sliders move; weight changes are debounced and auto-saved to MongoDB.
- **Theme:** dark “Obsidian” (default) or light “newsprint” theme, persisted in `localStorage`.

---

## API reference

Base URL: `/api`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service liveness. |
| `GET` | `/events?personaId=&weights=<JSON>&personalization=false` | Ranked events with real-time Event Importance Scores and score breakdowns. `weights` is a JSON object keyed by `emergingTrends`, `expertImpact`, `historicalPrecedent`, `regionalProximity`, `humanitarianImpact`. `personalization=false` ignores persona/weights. |
| `GET` | `/events/:idOrSlug` | Event detail with 3-layer content, numbered citations and novel solutions. |
| `GET` | `/events/:idOrSlug/perspectives` | Five country perspectives, evidence-populated claims, alignment and consensus metadata. |
| `GET` | `/events/:idOrSlug/graph` | Graph nodes, typed edges, degrees, stats and novel peace solutions. |
| `GET` | `/graph/search?q=&eventId=&type=&limit=` | Node search for the command palette and external jump links. |
| `GET` | `/scenarios/:eventIdOrSlug` | Scenarios for an event with parameters, pathways, outcomes and baseline MCE scores. |
| `POST` | `/scenarios/simulate` | Body: `{ eventId, scenarioId, parameters }`. Returns recalculated outcomes, criteria scores, feasibility, risk, assessment and gated pathway step statuses. |
| `POST` | `/qa` | Body: `{ question }`. Returns `answer`, `confidenceScore`, `intent`, `citations`, `graphLinks`, `relatedEvents`, `followUps`, `grounding`. |
| `GET` | `/personas` | List predefined and custom personas. |
| `POST` | `/personas` | Create a custom persona. |
| `PUT` | `/personas/:id` | Update weights, region focus, Personal Data Vector, name/description (custom only) and saved scenarios. |
| `DELETE` | `/personas/:id` | Delete a custom persona (predefined personas are protected). |
| `GET` | `/governance/sources` | Pipeline health, provenance register, provenance log, contradiction flags, source statistics. |

### Error format

Errors return JSON: `{ "error": "Human-readable message", "details"?: [...] }`. Common statuses: `400` validation, `403` protected predefined persona deletion, `404` missing event/persona/route, `409` duplicate persona name, `500` unexpected server error.

---

## Scoring and models

### Event Importance Score (EIS)

```
EIS = Σ (feature_i × relativeWeight_i)      over i ∈ five features
relativeWeight_i = weight_i / Σ weights
```

Features and weights are bounded 0–100. If all weights are zero, equal weights are used. Each event row shows the feature value, relative weight contribution and total EIS.

### Scenario simulation

- Sliders: delta = `(value − default) / (max − min)`.
- Toggles: delta = `1` if flipped, else `0`.
- Selects: delta = `selected.effect − default.effect`.
- Each outcome: `baseline + Σ (sensitivity[param] × delta[param])`, clamped to `[min, max]`.
- Each criterion: same form, clamped to `[0, 100]`.
- Pathway steps are `ready` only if their own gate is met **and** all prerequisite steps are ready; otherwise `locked`.
- Overall feasibility is the mean of the seven simulated criteria. Risk level derives from the simulated “Conflict De-escalation Potential” score.

This is a deterministic, inspectable sensitivity model. Coefficients are editorial assumptions, not econometric estimates.

### Grounded Q&A

There is **no external LLM or API key**. The answer engine:

1. Tokenizes the question (stop-words and light synonym/stem normalization).
2. Scores all four event corpora — brief/intermediate/extended content, perspectives, graph nodes, scenarios and novel solutions — with field weighting.
3. Selects the highest-scoring cluster and detects intent (`perspectives`, `solutions`, `scenario`, `causes`, `evidence`, `summary`).
4. Composes an answer directly from retrieved records with numbered citations and graph deep-links.
5. Reports confidence from question-token coverage and the margin over the runner-up cluster. Questions with no repository match receive a low-confidence refusal.

---

## MongoDB collections

| Collection | Purpose |
|---|---|
| `GeopoliticalEvent` | Event metadata, cluster ID, emerging trend, confidence, five features, three progressive layers, citations and novel solutions. |
| `Perspective` | Five per event. Country, edition, source mix, narrative, causes, interests, responses, evidence-tagged claims, stance. |
| `SourceEvidence` | Provenance: source name/type/URL, published and ingested timestamps, original language, translation status, dedup cluster, stance, reliability, excerpt. |
| `PeaceGraphNode` / `PeaceGraphEdge` | Six node types and typed, weighted relationships with labels. |
| `Scenario` | Levers, pathway steps with gates/prerequisites, outcome baselines and sensitivities, MCE scores/sensitivities. |
| `UserPersona` | Predefined/custom personas, dynamic weights, region focus, Personal Data Vector, saved scenarios. |

Mongoose serializes `_id` as `id` and strips `__v` consistently.

---

## Project structure

```
.
├── package.json                 # root scripts: install:all, dev, seed, build, start, smoke, browser:smoke
├── README.md
├── client/
│   ├── index.html
│   ├── vite.config.js           # /api proxy → localhost:5050
│   ├── tailwind.config.js
│   └── src/
│       ├── App.jsx              # routes + 404
│       ├── main.jsx
│       ├── index.css            # theme tokens, editorial components, diff modes
│       ├── context/AppContext.jsx
│       ├── services/api.js
│       ├── utils/constants.js
│       ├── components/
│       │   ├── layout/          # AppShell, Ticker, CommandPalette
│       │   ├── persona/         # WeightPanel, PersonaModal
│       │   └── ui/              # Primitives (InlineText, CitationDrawer, states), ErrorBoundary
│       └── pages/               # Feed, Perspectives, Reader, Graph, Scenario, QA, Governance
└── server/
    ├── .env.example
    ├── seed/
    │   ├── seed.js
    │   ├── personas.js
    │   ├── helpers.js
    │   └── events/              # per-event data + scenario modules
    ├── scripts/smoke.mjs
    └── src/
        ├── server.js / app.js / db.js
        ├── models/
        ├── routes/
        ├── controllers/
        ├── services/            # scoring, event, scenario, QA, governance
        └── utils/schemaOptions.js
```

---

## Design system

- **Canvas:** Deep Ink `#090D16` with subtle dot-grid; **surfaces:** Matte Slate `#0F1623`; **hairlines:** `#1E293B`; corners 3–6px; no floating glow cards.
- **Accents (semantic only):** Steel Cyan `#38BDF8` (focus/diplomatic), Muted Emerald `#34D399` (consensus/supporting), Signal Amber `#FBBF24` (tension/divergence), Crimson `#F87171` (contradiction/risk), Warm Sand `#A8A29E` (historical/neutral), Orange `#FB923C` (interventions).
- **Typography:** Source Serif 4 for headlines and long-form prose; Inter for controls; JetBrains Mono for telemetry, scores, timestamps, cluster IDs and node coordinates.
- **Light theme:** Warm newsprint canvas with dark ink, reachable from the sidebar theme toggle.

---

## Known limits and operational notes

- The seeded corpus is illustrative; re-running `npm run seed` resets all data, including custom personas, weight changes and saved scenarios.
- Provenance URLs point to publisher homepages/sections rather than individual article permalinks, because the articles themselves are illustrative.
- The production JS bundle is ~910 kB minified (Recharts, Framer Motion, d3-force and icons). It is functional; route-level code splitting is the natural next optimisation.
- Q&A is deterministic retrieval, not generative reasoning. It handles the four seeded clusters well and refuses out-of-corpus questions, but it should not be treated as an open-domain assistant.
- Scenario simulations are sensitivity exercises on seeded baselines, not statistical forecasts.
- No authentication is included; personas are single-desk profiles in MongoDB suitable for a local or trusted-network deployment. Add auth, per-user ownership and rate limiting before exposing persona mutation endpoints publicly.
- The live ticker refreshes when persona/weights change or when **Re-rank** is pressed; it does not poll on a timer. For a production feed, add a scheduled ingestion/refresh job.
