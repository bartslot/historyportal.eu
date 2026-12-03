/**
 * The caravan game with a full class: the teacher's board and ten team devices play together (Bart 12-02:
 * "play together with 10 other sessions to see if multiplayer works; the teacher's screen shows the map
 * where everyone is").
 *
 * Ten browser contexts are ten tablets: each picks its own merchant flag (two race for the same one, and
 * exactly one gets it, like Mario Kart) and types its team's name; the board's lobby shows a tile per team
 * with that name, and the teacher resets one. Then each shops at Tana, leaves, and travels at its own pace (round 3: no
 * turns, nobody waits). One team takes an order and buys 3 linen; another tablet sees Tana's linen go up
 * by 1 silver. The board must show every team's token on the stop the server says it is on, and a card per
 * team with its name and a status line. Then a raid, then the podium.
 *
 *   CARAVAN_LESSON_CODE=DSFKRJ CARAVAN_SCENE=18034 PW_BASE_URL=http://127.0.0.1:8021 \
 *     npx playwright test caravan-multiplayer --project=chromium
 *
 * Silent: the config passes --mute-audio and every context gets the stub below.
 */
import { test, expect, type APIRequestContext, type Browser, type Page } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';

const CODE = process.env.CARAVAN_LESSON_CODE;
const SCENE = process.env.CARAVAN_SCENE ?? '0';
const TEAMS = 10;
/** Team 0 travels this far on its own while the rest wait at the gate: three road stops before Astrakhan. */
const SOLO_STOPS = 3;
/** Units the class buys to raise a good's price by 1 silver: grows with the class (round 4, S43). */
const marketStep = (teams: number): number => Math.max(3, Math.ceil(1.5 * teams));
const SHOTS = 'tests/playwright/results/caravan';
const TRANSPORTS = ['horses', 'donkeys', 'oxcart'];   // Tana sells no camels (CaravanBoard prices)

const SILENT = `(() => {
  const O = window.AudioContext; if (O) O.prototype.resume = function () { return this.suspend() }
  const p = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function () { this.muted = true; return p.call(this) }
})()`;

const flags = JSON.parse(readFileSync('resources/icons/flags/flags.json', 'utf8')) as Array<{ id: string, family: string }>;
const flagIds = flags.map((f) => f.id);
const familyOf = (id: string): string => flags.find((f) => f.id === id)?.family ?? id;
/** The name tablet `i` types on the name step. */
const teamName = (i: number): string => `Team ${i + 1}`;

async function device (browser: Browser, code: string): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
  await context.addInitScript(SILENT);
  const page = await context.newPage();
  await page.goto(`/caravan/${code}`);
  await expect(page.locator('[data-screen="select"]')).toBeVisible();
  return page;
}

/** One server action from a tap: waits for the act call to answer, so the next tap sees the new state. */
async function act (page: Page, selector: string): Promise<number> {
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/act') && r.request().method() === 'POST'),
    page.locator(selector).first().click(),
  ]);
  return response.status();
}

/** Flag, Ready, then the name step: types `name` and taps Go, which joins. */
async function pick (page: Page, flag: string, name: string): Promise<number> {
  await page.locator(`[data-flag="${flag}"]`).click();
  await page.locator('[data-action="ready"]').click();
  await expect(page.locator('[data-screen="name"]')).toBeVisible();
  await page.locator('[data-team-name]').fill(name);
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/join')),
    page.locator('[data-action="name-go"]').click(),
  ]);
  return response.status();
}

/** From Tana's square into one of its places (market, stable, orders, gate). */
async function visit (page: Page, place: string): Promise<void> {
  await page.locator(`[data-hotspot="${place}"]`).click();
  await expect(page.locator(`[data-screen="${place}"]`)).toBeVisible();
}

async function buyAnimals (page: Page, kind: string): Promise<void> {
  await visit(page, 'stable');
  expect(await act(page, `[data-transport="${kind}"]`)).toBe(200);
  await page.locator('[data-action="back"]').click();
}

/**
 * A good's buy price on the open market screen (the device renders it from team.prices.here): the
 * first number in the buy column, under the good's plus button. NaN when there is none.
 */
async function buyPrice (page: Page, item: string): Promise<number> {
  const text = await page.locator(`[data-buy="${item}"]`).locator('xpath=..').innerText();
  return Number(text.match(/\d+/)?.[0]);
}

/** Animals (when `kind` is given), food, `linen` units, then out through the gate onto the road. */
async function shop (page: Page, kind: string | null, linen: number): Promise<void> {
  if (kind) await buyAnimals(page, kind);
  await visit(page, 'market');
  for (let i = 0; i < 8; i++) expect(await act(page, '[data-buy="provisions"]')).toBe(200);
  for (let i = 0; i < linen; i++) expect(await act(page, '[data-buy="linen"]')).toBe(200);
  await page.locator('[data-action="back"]').click();

  await visit(page, 'gate');
  // Short of food for the road (an ox-cart eats 3 a steppe stop): Leave asks first (round 4, D42).
  if (await page.locator('[data-leg-short="true"]').isVisible()) {
    await page.locator('[data-action="leave"]').first().click();
    await expect(page.locator('[data-dialog="leave-short"]')).toBeVisible();
    expect(await act(page, '[data-action="leave-anyway"]')).toBe(200);
  } else {
    expect(await act(page, '[data-action="leave"]')).toBe(200);
  }
  await expect(page.locator('[data-screen="road"]')).toBeVisible();
}

/**
 * Up to `stops` taps on Travel, whenever this tablet likes: no turn to wait for. Each tap names the stop
 * it was shown (`from`, so a double tap moves one stop); a card on the road is answered. Stops early when
 * the team reaches a city or is caught (no Travel button). Returns the taps the server took.
 */
async function travel (page: Page, stops: number): Promise<number> {
  let moved = 0;
  const button = page.locator('[data-action="travel"]');
  for (let i = 0; i < stops; i++) {
    // Disabled while its request runs, back once the state shows the move.
    if (!(await button.isVisible())) break;
    await expect(button).toBeEnabled({ timeout: 5_000 });
    const [response] = await Promise.all([
      page.waitForResponse((r) => r.url().includes('/act') && r.request().method() === 'POST'),
      button.click(),
    ]);
    const body = response.request().postDataJSON();
    expect(body.action).toBe('travel');
    expect(typeof body.from).toBe('number');
    expect(body).not.toHaveProperty('turn');
    if (response.status() === 200) moved++;
    if (await page.locator('[data-screen="card"]').isVisible()) {
      await act(page, '[data-option="a"]');
      await page.locator('[data-action="card-ok"]').click();
    }
  }
  return moved;
}

async function serverState (request: APIRequestContext, code: string) {
  return (await (await request.get(`/caravan/${code}/state`)).json()).state;
}

test('ten teams and the class board play the caravan game together', async ({ browser, request }) => {
  test.skip(!CODE, 'set CARAVAN_LESSON_CODE (and CARAVAN_SCENE) to a lesson with a caravan game scene');
  test.setTimeout(360_000);
  mkdirSync(SHOTS, { recursive: true });

  // The teacher's board: the lesson player on the caravan scene.
  const teacherContext = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await teacherContext.addInitScript(SILENT);
  const board = await teacherContext.newPage();
  await board.goto(`/lesson/${CODE}?scene=${SCENE}`, { waitUntil: 'networkidle' });
  await board.evaluate(() => { try { sessionStorage.clear(); } catch { /* none */ } });
  await board.locator('[data-title-rail-item]').first().click();
  // The walkthrough's predict scenes ask "Devices in class?" first: paper is fine, the game has its own devices.
  const devicesStart = board.getByRole('button', { name: 'Start', exact: true });
  if (await devicesStart.isVisible({ timeout: 5_000 }).catch(() => false)) await devicesStart.click();
  const root = board.locator('[data-caravan-board]');
  await expect(root).toBeVisible({ timeout: 120_000 });
  const code = (await board.locator('[data-code]').first().innerText()).trim();
  expect(code).toMatch(/^[A-Z2-9]{4}$/);

  // Ten tablets join. Teams 8 and 9 both want flag 8 at the same moment: one gets it, the other picks again.
  const devices = await Promise.all(Array.from({ length: TEAMS }, () => device(browser, code)));
  for (let i = 0; i < 8; i++) expect(await pick(devices[i], flagIds[i], teamName(i))).toBe(200);
  const raced = await Promise.all([pick(devices[8], flagIds[8], teamName(8)), pick(devices[9], flagIds[8], teamName(9))]);
  expect([...raced].sort()).toEqual([200, 409]);
  const loser = raced[0] === 409 ? 8 : 9;
  const loserPage = devices[loser];
  await expect(loserPage.locator('[data-screen="select"]')).toBeVisible();
  await expect(loserPage.locator(`[data-flag="${flagIds[8]}"][data-taken]`)).toBeVisible();
  // A name another team has (whatever its case) is refused on the name step; the tablet keeps its flag.
  expect(await pick(loserPage, flagIds[10], teamName(0).toUpperCase())).toBe(409);
  await expect(loserPage.locator('[data-name-error]')).toHaveText(/\S/);
  await loserPage.locator('[data-team-name]').fill(teamName(loser));
  const [named] = await Promise.all([
    loserPage.waitForResponse((r) => r.url().includes('/join')),
    loserPage.locator('[data-action="name-go"]').click(),
  ]);
  expect(named.status()).toBe(200);

  for (const page of devices) await expect(page.locator('[data-screen="lobby"]')).toBeVisible();
  for (let i = 0; i < TEAMS; i++) await expect(devices[i].locator('[data-screen="lobby"] h1')).toHaveText(teamName(i));

  // The board's lobby: a tile per team that joined, with the name it typed.
  await expect(board.locator('[data-tile]')).toHaveCount(TEAMS);
  await expect(board.locator('[data-lobby-flag][data-taken]')).toHaveCount(TEAMS);
  const joined = (await serverState(request, code)).teams as Array<{ flag: string, name: string | null }>;
  for (const team of joined) await expect(board.locator(`[data-tile="${team.flag}"]`)).toContainText(team.name ?? '');
  await devices[0].screenshot({ path: `${SHOTS}/device-lobby.png` });
  await board.screenshot({ path: `${SHOTS}/board-lobby.png` });

  // The teacher resets a rude name: the tile goes back to the family.
  const rude = flagIds[1];
  await board.locator(`[data-tile="${rude}"] button`).first().click();
  await board.locator('[data-action="reset-name"]').click();
  await expect(board.locator(`[data-tile="${rude}"]`)).toContainText(familyOf(rude));
  await expect(board.locator(`[data-tile="${rude}"]`)).not.toContainText(teamName(1));

  // A flag is fixed once taken: a reload goes straight back in as the same team.
  await devices[0].reload();
  await expect(devices[0].locator('[data-screen="lobby"]')).toBeVisible();

  await board.locator('[data-action="start"]').click();
  await expect(root).toHaveAttribute('data-phase', 'playing');
  for (const page of devices) await expect(page.locator('[data-screen="square"]')).toBeVisible();
  await devices[1].screenshot({ path: `${SHOTS}/device-square.png` });

  // Own pace: the board has no turn counter and no Next turn.
  await expect(board.locator('[data-turn], [data-action="next-turn"]')).toHaveCount(0);

  // The last tablet looks at Tana's linen before anyone buys.
  const watcher = devices[devices.length - 1];
  await visit(watcher, 'market');
  const linenBefore = await buyPrice(watcher, 'linen');
  expect(linenBefore, 'a price in the linen buy column').toBeGreaterThan(0);

  // Tablet 0 takes the order for 3 linen to Urgench (5 silver deposit), then buys the 3 linen.
  await buyAnimals(devices[0], 'horses');
  await visit(devices[0], 'orders');
  expect(await act(devices[0], '[data-order-take="tana_linen"]')).toBe(200);
  await expect(devices[0].locator('[data-order-drop="tana_linen"]')).toBeVisible();
  await devices[0].screenshot({ path: `${SHOTS}/device-orders.png` });
  await devices[0].locator('[data-action="back"]').click();
  await visit(devices[0], 'market');
  for (let i = 0; i < 3; i++) expect(await act(devices[0], '[data-buy="linen"]')).toBe(200);
  await devices[0].locator('[data-action="back"]').click();
  const held = (await serverState(request, code)).teams.find((t: { flag: string }) => t.flag === flagIds[0]);
  expect(held.orders.map((o: { id: string }) => o.id)).toEqual(['tana_linen']);

  // More tablets buy 3 linen each (on ox-carts) until the class has bought one market step.
  const traders = devices.slice(1, Math.ceil(marketStep(devices.length) / 3));
  await Promise.all(traders.map(async (page) => {
    await buyAnimals(page, 'oxcart');
    await visit(page, 'market');
    for (let i = 0; i < 3; i++) expect(await act(page, '[data-buy="linen"]')).toBe(200);
    await page.locator('[data-action="back"]').click();
  }));

  // The watcher's market shows linen 1 silver dearer on its next poll.
  await expect.poll(() => buyPrice(watcher, 'linen'), { timeout: 10_000 }).toBe(linenBefore + 1);
  await watcher.screenshot({ path: `${SHOTS}/device-market-moved.png` });
  await watcher.locator('[data-action="back"]').click();

  // Everyone shops and leaves (tablet 0 and the traders have their animals and linen already;
  // the ox-carts are short of food for the steppe, so their Leave asks first).
  await Promise.all(devices.map((page, i) => (i <= traders.length ? shop(page, null, 0) : shop(page, TRANSPORTS[i % TRANSPORTS.length], 2))));
  await devices[devices.length - 2].screenshot({ path: `${SHOTS}/device-road.png` });

  // Tablet 0 goes on alone: three taps, three moves, while nine teams stand at the gate. Nobody waits.
  expect(await travel(devices[0], SOLO_STOPS)).toBe(SOLO_STOPS);
  const solo = await serverState(request, code);
  const others = solo.teams.filter((t: { flag: string }) => t.flag !== flagIds[0]);
  expect(others.every((t: { stop: number }) => t.stop === 0)).toBe(true);
  expect(solo.teams.find((t: { flag: string }) => t.flag === flagIds[0]).stop).toBeGreaterThan(0);

  // Then the others, each as far as it likes (0, 1 or 2 stops), all at the same time.
  await Promise.all(devices.slice(1).map((page, i) => travel(page, (i + 1) % 3)));
  await board.screenshot({ path: `${SHOTS}/board-map.png` });

  // The board shows every team where the server says it is.
  const state = await serverState(request, code);
  expect(state.teams).toHaveLength(TEAMS);
  await expect.poll(async () => {
    const off: string[] = [];
    for (const team of state.teams) {
      const stop = await board.locator(`[data-token="${team.flag}"]`).getAttribute('data-stop');
      if (Number(stop) !== team.stop) off.push(`${team.flag}: board ${stop}, server ${team.stop}`);
    }
    return off;
  }, { timeout: 10_000 }).toEqual([]);
  expect(Math.max(...state.teams.map((t: { stop: number }) => t.stop))).toBeGreaterThan(0);

  // A card per team: its name (the family when it has none) and a status line.
  await expect(board.locator('[data-card]')).toHaveCount(TEAMS);
  for (const team of state.teams as Array<{ flag: string, name: string | null }>) {
    const card = board.locator(`[data-card="${team.flag}"]`);
    await expect(card).toContainText(team.name ?? familyOf(team.flag));
    await expect(card.locator('[data-card-status]')).toHaveText(/\S/);
  }
  expect(state.teams.find((t: { flag: string }) => t.flag === rude).name).toBeNull();

  // A raid on the steppe reaches every device and the board.
  await board.locator('[data-action="raid"]').click();
  await board.locator('[data-raid-land="steppe"]').click();
  await expect.poll(async () => (await serverState(request, code)).events
    .some((e: { type: string }) => e.type === 'raid'), { timeout: 10_000 }).toBe(true);
  await board.screenshot({ path: `${SHOTS}/board-raid.png` });

  // End asks first: it ends the game on every tablet.
  await board.locator('[data-action="end"]').click();
  await board.locator('[data-action="end-confirm"]').click();
  await expect(board.locator('[data-podium]')).toBeVisible();
  await board.screenshot({ path: `${SHOTS}/board-podium.png` });
  await expect(devices[0].locator('[data-screen="finished"]')).toBeVisible();
  await devices[0].screenshot({ path: `${SHOTS}/device-finished.png` });

  for (const page of [board, ...devices]) await page.context().close();
});
