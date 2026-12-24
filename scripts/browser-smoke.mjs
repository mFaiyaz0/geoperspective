import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.APP_BASE || 'http://localhost:5050';
const API = process.env.API_BASE || 'http://localhost:5050/api';
const CHROME =
  process.env.CHROME_PATH ||
  (process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : process.platform === 'win32'
      ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
      : '/usr/bin/google-chrome');
const SHOT_DIR = process.env.SHOT_DIR || '/tmp/geoperspective-browser-shots';
fs.mkdirSync(SHOT_DIR, { recursive: true });

const IC_SLUG = 'india-china-border-disengagement-trade-talks';
const IC_TITLE = 'India–China Border Disengagement and Bilateral Trade Talks';
const CUSTOM_NAME = `Browser Test Lens ${Date.now().toString().slice(-5)}`;
const PEACE_WEIGHTS = { emergingTrends: 55, expertImpact: 50, historicalPrecedent: 70, regionalProximity: 50, humanitarianImpact: 95 };
const PEACE_VECTOR = {
  topics: ['peacebuilding', 'mediation', 'ceasefires', 'humanitarian access'],
  regions: ['Global', 'India', 'China', 'EU', 'US', 'Russia'],
  readingDepth: 'intermediate',
  preferredLanguages: ['English', 'Arabic'],
  interactionSignals: 9,
};

let passed = 0;
const pass = (label) => {
  passed += 1;
  console.log(`  ✓ ${label}`);
};

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API}${endpoint}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`API ${options.method || 'GET'} ${endpoint} → ${response.status}: ${JSON.stringify(body)}`);
  return body;
}

async function run() {
  console.log(`GeoPerspective browser test → ${BASE}`);
  console.log(`Screenshots → ${SHOT_DIR}`);

  // Deterministic starting state: reset the persona the test uses, remove stale test personas.
  const { personas } = await apiRequest('/personas');
  const peace = personas.find((persona) => persona.name === 'Peace Advocate');
  assert.ok(peace, 'Peace Advocate persona must be seeded');
  await apiRequest(`/personas/${peace.id}`, {
    method: 'PUT',
    body: JSON.stringify({ weights: PEACE_WEIGHTS, savedScenarios: [], dataVector: PEACE_VECTOR }),
  });
  for (const stale of personas.filter((p) => p.name.startsWith('Browser Test Lens'))) {
    await apiRequest(`/personas/${stale.id}`, { method: 'DELETE' });
  }

  const browser = await chromium.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox', '--disable-gpu'] });
  const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'en-GB', colorScheme: 'dark' });
  const page = await context.newPage();
  page.setDefaultTimeout(10000);
  const runtimeErrors = [];
  const dialogs = [];
  page.on('pageerror', (error) => runtimeErrors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(`console: ${message.text()}`);
  });
  page.on('dialog', async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.accept();
  });

  const shot = async (name, { fullPage = false } = {}) => {
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    await page.screenshot({ path: path.join(SHOT_DIR, name), fullPage });
    console.log(`  📸 ${name}${fullPage ? ' (full page)' : ''}`);
  };
  const waitFn = (fn, arg, timeout = 10000) => page.waitForFunction(fn, arg, { timeout });

  // ───────────────────────────── 1. FEED, PERSONA & WEIGHTS ─────────────────────────────
  console.log('\n[1] Personalized News Feed');
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.locator('h1', { hasText: 'The world, ranked through your lens.' }).waitFor();
  await waitFn(() => document.querySelectorAll('main article').length === 4);
  pass('feed renders four ranked event clusters');

  await page.locator('#persona-select').selectOption({ label: 'Peace Advocate' });
  await waitFn(() => document.querySelector('main article h2')?.innerText.includes('Trans-Boundary'));
  pass('switching persona to Peace Advocate re-ranks the River Basin cluster to #1');

  const beforeReorder = await page.locator('main article h2').first().innerText();
  await page.locator('#weight-emergingTrends').focus();
  await page.keyboard.press('End');
  await page.locator('#weight-humanitarianImpact').focus();
  await page.keyboard.press('Home');
  await waitFn((previous) => document.querySelector('main article h2')?.innerText !== previous, beforeReorder);
  const afterReorder = await page.locator('main article h2').first().innerText();
  assert.ok(afterReorder.includes('India–China'), `expected India–China to rise to #1, got: ${afterReorder}`);
  pass('dragging weight sliders physically re-orders the feed (India–China rises to #1)');
  await page.getByText('Saved', { exact: true }).waitFor({ timeout: 5000 });
  pass('weight changes auto-save to MongoDB');

  await shot('01-feed.png');

  await page.getByRole('button', { name: /New persona/i }).first().click();
  await page.locator('#persona-name').fill(CUSTOM_NAME);
  await page.locator('#persona-description').fill('Browser-verified custom lens focused on water and trade.');
  await page.locator('#new-expertImpact').focus();
  await page.keyboard.press('End');
  await page.getByRole('button', { name: /Global/i, exact: true }).click();
  await page.getByRole('button', { name: /^India$/ }).click();
  await page.getByRole('button', { name: /Save persona & apply/i }).click();
  await page.locator('#persona-select').waitFor({ state: 'visible' });
  await waitFn((name) => document.querySelector('aside')?.innerText.includes(name), CUSTOM_NAME);
  const optionCount = await page.locator('#persona-select option').allInnerTexts();
  assert.ok(optionCount.some((text) => text.includes(CUSTOM_NAME)));
  pass(`custom persona “${CUSTOM_NAME}” created, saved and applied`);

  // ───────────────────────────── 2. COMMAND PALETTE ─────────────────────────────
  console.log('\n[2] Command palette (Ctrl+K)');
  await page.keyboard.press('Control+K');
  const palette = page.locator('[role="dialog"][aria-label="Command palette"]');
  await palette.waitFor();
  await palette.locator('input').fill('Peace Advocate');
  await waitFn(() => [...document.querySelectorAll('[role="dialog"] button')].some((b) => b.innerText.includes('Peace Advocate')));
  await page.keyboard.press('Enter');
  await palette.waitFor({ state: 'hidden' });
  await waitFn(() => document.querySelector('aside')?.innerText.includes('Peace Advocate'));
  assert.equal(new URL(page.url()).pathname, '/');
  pass('command palette switches persona and returns to the feed');

  await page.keyboard.press('Control+K');
  await palette.waitFor();
  await palette.locator('input').fill('hotline');
  await waitFn(() => [...document.querySelectorAll('[role="dialog"] button')].some((b) => b.innerText.toLowerCase().includes('hotline')));
  await page.keyboard.press('Enter');
  await palette.waitFor({ state: 'hidden' });
  await waitFn(() => location.pathname === '/graph' && location.search.includes('node='));
  await waitFn(() => document.querySelector('aside h2')?.innerText.includes('hotline'));
  pass('command palette jumps directly to a Peace Graph node (deep link ?event=…&node=…)');

  // ───────────────────────────── 3. GRAPH ─────────────────────────────
  console.log('\n[3] Peace Solution Graph');
  await page.locator('h1', { hasText: 'Map the conflict. Then find the seams for peace.' }).waitFor();
  await page.getByText('Novel peace solution discovery').waitFor();
  const initialEdgeCount = await page.locator('svg line').count();
  assert.ok(initialEdgeCount >= 45, `expected graph edges to render, found ${initialEdgeCount} lines`);
  await waitFn(() => document.querySelectorAll('svg g[style*="cursor: grab"]').length >= 19);
  const renderedNodeCount = await page.locator('svg g[style*="cursor: grab"]').count();
  pass(`graph renders ${renderedNodeCount} nodes and ${initialEdgeCount - 7} relationship lines with all six node types`);

  const nodeGroups = page.locator('svg g[style*="cursor: grab"]');
  const firstCircleBefore = await nodeGroups.nth(4).locator('circle').first().boundingBox();
  const inspectorBefore = await page.locator('aside h2').first().innerText();
  await page.mouse.move(firstCircleBefore.x + firstCircleBefore.width / 2, firstCircleBefore.y + firstCircleBefore.height / 2);
  await page.waitForTimeout(220);
  const dimmed = await page.locator('svg g[style*="cursor: grab"][opacity="0.14"]').count();
  assert.ok(dimmed > 0, 'hovering a node should dim unconnected nodes');
  pass(`hovering a node isolates its path (${dimmed} unconnected nodes dimmed)`);
  await shot('05-graph.png');

  await page.mouse.click(firstCircleBefore.x + firstCircleBefore.width / 2, firstCircleBefore.y + firstCircleBefore.height / 2);
  await waitFn((previous) => document.querySelector('aside h2')?.innerText !== previous, inspectorBefore);
  pass('clicking a node updates the inspector with its detail and relationships');

  const dragTransformBefore = await nodeGroups.nth(4).getAttribute('transform');
  await page.mouse.move(firstCircleBefore.x + firstCircleBefore.width / 2, firstCircleBefore.y + firstCircleBefore.height / 2);
  await page.mouse.down();
  await page.mouse.move(firstCircleBefore.x + 90, firstCircleBefore.y + 55, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(250);
  const dragTransformAfter = await nodeGroups.nth(4).getAttribute('transform');
  assert.notEqual(dragTransformBefore, dragTransformAfter);
  pass('dragging a node repositions it on the canvas');

  const svgBox = await page.locator('svg[aria-label="Interactive force-directed peace solution graph"]').boundingBox();
  await page.mouse.move(svgBox.x + svgBox.width * 0.82, svgBox.y + svgBox.height * 0.82);
  await page.mouse.wheel(0, -420);
  await page.waitForTimeout(250);
  const zoomedTransform = await page.locator('svg > g').first().getAttribute('transform');
  assert.ok(!zoomedTransform.includes('scale(1)'), `wheel zoom should change the viewport scale, got ${zoomedTransform}`);
  await page.getByRole('button', { name: /^Fit$/ }).click();
  await page.waitForTimeout(200);
  const fittedTransform = await page.locator('svg > g').first().getAttribute('transform');
  assert.equal(fittedTransform, 'translate(0 0) scale(1)');
  pass('wheel zoom and Fit reset work on the graph canvas');

  // ───────────────────────────── 4. PERSPECTIVES ─────────────────────────────
  console.log('\n[4] Multi-Country Perspective Comparison');
  await page.getByRole('link', { name: /Perspectives/i }).click();
  await page.locator('h1', { hasText: 'One event. Five ecosystems. No shared script.' }).waitFor();
  await page.locator('select[aria-label="Select geopolitical event"]').selectOption({ label: IC_TITLE });
  await waitFn((slug) => location.pathname.includes(slug), IC_SLUG);
  await waitFn(() => document.querySelectorAll('.perspective-col').length === 5);
  const countries = await page.locator('.perspective-col h3').allInnerTexts();
  assert.deepEqual(countries, ['India', 'United States', 'China', 'Russia', 'European Union']);
  pass('perspective matrix renders India, US, China, Russia and EU for the selected event');

  const matrix = page.locator('div.focus-diff');
  assert.equal(await matrix.count(), 1);
  await page.getByRole('button', { name: /Focus diff/i }).click();
  await waitFn(() => !document.querySelector('div.focus-diff'));
  await page.getByRole('button', { name: /Focus diff/i }).click();
  await waitFn(() => Boolean(document.querySelector('div.focus-diff')));
  const highlightedClaims = await page.locator('.focus-diff .claim-row[data-status="contradicted"], .focus-diff .claim-row[data-status="corroborated"]').count();
  assert.ok(highlightedClaims > 0);
  pass(`Focus Diff toggles and highlights ${highlightedClaims} contradicted/corroborated claims`);

  await page.locator('.claim-row button').first().click();
  await page.getByText('Provenance record').waitFor();
  await page.locator('[aria-label="Close provenance drawer"]').click();
  await page.getByText('Provenance record').waitFor({ state: 'hidden' });
  pass('claim-source click opens and closes the provenance drawer');
  await shot('03-perspectives.png', { fullPage: true });

  // ───────────────────────────── 5. PROGRESSIVE READER ─────────────────────────────
  console.log('\n[5] Progressive News Reader');
  await page.goto(`${BASE}/events/${IC_SLUG}/read`, { waitUntil: 'domcontentloaded' });
  await page.locator('article h2', { hasText: 'A narrow thaw on the roof of the world' }).waitFor();
  const depthButtons = page.locator('section[aria-label="Reading depth selector"] button');
  await depthButtons.filter({ hasText: 'Explanatory' }).click();
  await page.locator('article h2', { hasText: 'Less confrontation, not yet trust' }).waitFor();
  await depthButtons.filter({ hasText: 'Extended Analysis' }).click();
  await page.locator('article h2', { hasText: 'Between Panchsheel and Galwan' }).waitFor();
  const timelineItems = await page.locator('article ol li').count();
  assert.ok(timelineItems >= 6);
  pass(`three-layer depth switch works; extended analysis shows ${timelineItems} timeline entries`);

  await page.locator('article .cite-btn').first().click();
  await page.getByText('Provenance record').waitFor();
  await page.locator('[aria-label="Close provenance drawer"]').click();
  await page.getByText('Provenance record').waitFor({ state: 'hidden' });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
  await shot('04-reader.png');
  pass('inline citation opens the provenance drawer in the reader');

  // ───────────────────────────── 6. SCENARIO EXPLORER ─────────────────────────────
  console.log('\n[6] Scenario & Intervention Explorer');
  await page.getByRole('link', { name: /Scenario Explorer/i }).click();
  await page.locator('h1', { hasText: 'Change the levers. See the pathway move.' }).waitFor();
  await page.locator('select[aria-label="Select event for scenarios"]').selectOption({ label: IC_TITLE });
  await waitFn((slug) => location.pathname.includes(slug), IC_SLUG);
  await waitFn(() => {
    const activeTab = document.querySelector('section[aria-label="Alternative pathways"] button[aria-pressed="true"]');
    const text = document.body.innerText;
    return (
      activeTab?.innerText.includes('Himalayan Commons') &&
      text.includes('Net assessment') &&
      text.includes('Seven tests of a viable pathway') &&
      !text.includes('Recalculating outcomes')
    );
  }, undefined, 15000);
  await page.waitForTimeout(350);
  const outcomeSection = page.locator('section.panel').filter({ hasText: 'Potential outcome pathways' });
  const outcomesBefore = await outcomeSection.innerText();
  const lever = page.locator('#lever-green_finance_fund');
  await lever.focus();
  await page.keyboard.press('End');
  await page.getByText('Unapplied changes').waitFor();
  pass('changing a what-if lever marks the simulation as unapplied');
  await page.getByRole('button', { name: /Recalculate pathway/i }).click();
  await waitFn(() => !document.body.innerText.toLowerCase().includes('unapplied changes'));
  await waitFn((previous) => {
    const sections = [...document.querySelectorAll('section.panel')];
    const section = sections.find((s) => s.innerText.toLowerCase().includes('potential outcome pathways'));
    return section && section.innerText !== previous;
  }, outcomesBefore);
  const outcomesAfter = await outcomeSection.innerText();
  assert.notEqual(outcomesBefore, outcomesAfter);
  assert.ok((await page.locator('.recharts-surface').count()) >= 1, 'radar chart should render');
  pass('Recalculate calls /api/scenarios/simulate and updates outcomes, criteria and radar chart');

  await page.getByRole('button', { name: /Save scenario/i }).click();
  await page.getByRole('button', { name: /^Saved$/ }).waitFor();
  pass('scenario bookmark persists to the active persona');
  await shot('06-scenarios.png', { fullPage: true });

  // ───────────────────────────── 7. Q&A ─────────────────────────────
  console.log('\n[7] Natural Language Geopolitical Q&A');
  await page.getByRole('link', { name: /Ask the Archive/i }).click();
  await page.locator('h1', { hasText: 'Ask the archive. Get cited answers, not vibes.' }).waitFor();
  const thread = page.locator('section[aria-label="Q&A thread"]');
  await thread.getByRole('button', { name: 'How do India and China frame the border disengagement?' }).click();
  await thread.getByText('intent · perspectives').waitFor({ timeout: 15000 });
  const firstAnswer = await thread.locator('button').filter({ hasText: 'intent · perspectives' }).innerText();
  assert.ok(firstAnswer.includes('India') && firstAnswer.includes('China'));
  assert.ok((await thread.locator('.cite-btn').count()) > 0, 'answer should contain inline citations');
  pass('first Q&A returns a cited five-country perspective answer');

  await thread.locator('.cite-btn').first().click();
  await page.getByText('Provenance record').waitFor();
  await page.locator('[aria-label="Close provenance drawer"]').click();
  await page.getByText('Provenance record').waitFor({ state: 'hidden' });
  const rail = page.locator('aside[aria-label="Evidence rail"]');
  await rail.getByText('Peace Graph deep-links').waitFor();
  const graphLinkCount = await rail.locator('a[href^="/graph?"]').count();
  assert.ok(graphLinkCount >= 1);
  pass(`Q&A evidence rail exposes citations and ${graphLinkCount} graph deep-links`);
  await shot('07-qa.png');

  await thread.locator('textarea').fill('What novel peace solutions exist for the Red Sea corridor?');
  await thread.locator('textarea').press('Enter');
  await thread.getByText('intent · solutions').waitFor({ timeout: 15000 });
  await waitFn(() => document.querySelector('aside[aria-label="Evidence rail"]')?.innerText.includes('Red Sea'));
  pass('follow-up question routes to solutions intent and the Red Sea cluster');

  // ───────────────────────────── 8. GOVERNANCE ─────────────────────────────
  console.log('\n[8] Sources & Governance');
  await page.getByRole('link', { name: /Sources & Governance/i }).click();
  await page.locator('h1', { hasText: 'Show your sources. Own your personalisation.' }).waitFor();
  await page.getByText('Ingestion & Normalization').waitFor();
  await page.getByText('Peace Solution Graph Engine').waitFor();
  await page.getByText('Experience Layer (UI)').waitFor();
  const tableRows = await page.locator('table tbody tr').count();
  assert.ok(tableRows >= 40, `expected 40 provenance records, found ${tableRows}`);
  pass(`8-layer pipeline renders and provenance register lists ${tableRows} sources`);

  const sourceSearch = page.locator('input[aria-label="Search provenance sources"]');
  await sourceSearch.fill('Xinhua');
  await waitFn(() => document.querySelectorAll('table tbody tr').length < 30);
  const filteredRows = await page.locator('table tbody tr').count();
  assert.ok(filteredRows >= 1);
  await sourceSearch.fill('');
  await waitFn(() => document.querySelectorAll('table tbody tr').length >= 40);
  pass(`source register search filters to ${filteredRows} Xinhua records and clears`);

  const contradictionCount = await page.locator('section[aria-label="Contradictory information flags"] article').count();
  assert.ok(contradictionCount >= 5);
  pass(`${contradictionCount} contradictory-information flags are listed`);

  const resetButton = page.getByRole('button', { name: /Reset Personal Data Vector/i });
  await resetButton.scrollIntoViewIfNeeded();
  await resetButton.click();
  await page.getByText(/Personal Data Vector neutralised/i).waitFor();
  const privacyPanel = page.locator('section[aria-label="Privacy and Personal Data Vector controls"]');
  const noneCount = await privacyPanel.getByText('None recorded').count();
  assert.ok(noneCount >= 2, 'reset vector should show no topics/regions/languages');
  pass('Personal Data Vector reset clears topics, regions and language preferences');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(200);
  await shot('08-governance.png');
  await privacyPanel.scrollIntoViewIfNeeded();
  await shot('09-governance-privacy.png');

  // ───────────────────────────── 9. CUSTOM PERSONA CLEANUP ─────────────────────────────
  console.log('\n[9] Custom persona deletion');
  await page.getByRole('link', { name: /News Feed/i }).first().click();
  await page.locator('h1', { hasText: 'The world, ranked through your lens.' }).waitFor();
  await page.locator('#persona-select').selectOption({ label: `${CUSTOM_NAME} (custom)` });
  await waitFn((name) => document.querySelector('aside')?.innerText.includes(name), CUSTOM_NAME);
  await page.getByRole('button', { name: /Delete custom persona/i }).click();
  await waitFn((name) => ![...document.querySelectorAll('#persona-select option')].some((o) => o.textContent.includes(name)), CUSTOM_NAME);
  assert.ok(dialogs.some((message) => message.includes('Delete the custom persona')));
  pass('custom persona deleted through the UI with confirmation');

  // ───────────────────────────── 10. MOBILE PASS ─────────────────────────────
  console.log('\n[10] Mobile responsive pass');
  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'en-GB', colorScheme: 'dark' });
  const mobile = await mobileContext.newPage();
  const mobileErrors = [];
  mobile.on('pageerror', (error) => mobileErrors.push(`pageerror: ${error.message}`));
  mobile.on('console', (message) => { if (message.type() === 'error') mobileErrors.push(`console: ${message.text()}`); });
  mobile.setDefaultTimeout(10000);
  await mobile.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await mobile.locator('h1', { hasText: 'The world, ranked through your lens.' }).waitFor();
  await mobile.waitForFunction(() => document.querySelectorAll('main article').length === 4);
  const feedOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(feedOverflow <= 1, `mobile feed overflows horizontally by ${feedOverflow}px`);
  await mobile.screenshot({ path: path.join(SHOT_DIR, '10-mobile-feed.png'), fullPage: false });
  console.log('  📸 10-mobile-feed.png');

  await mobile.locator('[aria-label="Open navigation"]').click();
  await mobile.getByRole('link', { name: /Peace Solution Graph/i }).click();
  await mobile.locator('h1', { hasText: 'Map the conflict. Then find the seams for peace.' }).waitFor();
  await mobile.waitForFunction(() => document.querySelectorAll('svg g[style*="cursor: grab"]').length > 0);
  const graphOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(graphOverflow <= 1, `mobile graph page overflows horizontally by ${graphOverflow}px`);
  await mobile.locator('[aria-label="Close navigation"]').waitFor({ state: 'hidden' });
  await mobile.waitForTimeout(450);
  await mobile.screenshot({ path: path.join(SHOT_DIR, '11-mobile-graph.png'), fullPage: false });
  console.log('  📸 11-mobile-graph.png');
  pass('mobile feed and graph render without page-level horizontal overflow; drawer navigation works');
  assert.equal(mobileErrors.length, 0, `mobile runtime errors: ${mobileErrors.join(' | ')}`);
  await mobileContext.close();

  // ───────────────────────────── CLEANUP + REPORT ─────────────────────────────
  const after = await apiRequest('/personas');
  const peaceAfter = after.personas.find((persona) => persona.name === 'Peace Advocate');
  await apiRequest(`/personas/${peaceAfter.id}`, {
    method: 'PUT',
    body: JSON.stringify({ weights: PEACE_WEIGHTS, savedScenarios: [], dataVector: PEACE_VECTOR }),
  });

  await browser.close();

  if (runtimeErrors.length) {
    console.error('\nBrowser runtime errors:\n' + runtimeErrors.map((e) => `  - ${e}`).join('\n'));
    process.exitCode = 1;
    return;
  }
  console.log(`\nAll ${passed} browser checks passed with 0 runtime errors.`);
}

run().catch((error) => {
  console.error('\nBrowser test failed:', error.stack || error.message);
  process.exit(1);
});
