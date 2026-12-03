/**
 * The caravan game with a full class: the teacher's board and ten team devices play together (Bart 12-02:
 * "play together with 10 other sessions to see if multiplayer works; the teacher's screen shows the map
 * where everyone is").
 *
 * Ten browser contexts are ten tablets: each picks its own merchant flag (two race for the same one, and
 * exactly one gets it, like Mario Kart), shops at Tana, leaves, and travels turn by turn. The board must
 * show every team's token on the stop the server says it is on. Then a raid, then the podium.
 *
 *   CARAVAN_LESSON_CODE=DSFKRJ CARAVAN_SCENE=24 PW_BASE_URL=http://127.0.0.1:8011 \
 *     npx playwright test caravan-multiplayer --project=chromium
 *
 * Silent: the config passes --mute-audio and every context gets the stub below.
 */
import { test, expect, type Browser, type Page } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';

const CODE = process.env.CARAVAN_LESSON_CODE;
const SCENE = process.env.CARAVAN_SCENE ?? '0';
const TEAMS = 10;
const TURNS = 4;
const SHOTS = 'tests/playwright/results/caravan';
const TRANSPORTS = ['horses', 'donkeys', 'oxcart'];   // Tana sells no camels (CaravanBoard prices)

const SILENT = `(() => {
  const O = window.AudioContext; if (O) O.prototype.resume = function () { return this.suspend() }
  const p = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function () { this.muted = true; return p.call(this) }
})()`;

const flagIds = (JSON.parse(readFileSync('resources/icons/flags/flags.json', 'utf8')) as Array<{ id: string }>).map((f) => f.id);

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

async function pick (page: Page, flag: string): Promise<number> {
  await page.locator(`[data-flag="${flag}"]`).click();
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().includes('/join')),
    page.locator('[data-action="ready"]').click(),
  ]);
  return response.status();
}

async function shop (page: Page, team: number): Promise<void> {
  await page.locator('[data-hotspot="stable"]').click();
  await expect(page.locator('[data-screen="stable"]')).toBeVisible();
  expect(await act(page, `[data-transport="${TRANSPORTS[team % TRANSPORTS.length]}"]`)).toBe(200);
  await page.locator('[data-action="back"]').click();

  await page.locator('[data-hotspot="market"]').click();
  await expect(page.locator('[data-screen="market"]')).toBeVisible();
  for (let i = 0; i < 8; i++) expect(await act(page, '[data-buy="provisions"]')).toBe(200);
  for (let i = 0; i < 2; i++) expect(await act(page, '[data-buy="linen"]')).toBe(200);
  await page.locator('[data-action="back"]').click();

  await page.locator('[data-hotspot="gate"]').click();
  await expect(page.locator('[data-screen="gate"]')).toBeVisible();
  expect(await act(page, '[data-action="leave"]')).toBe(200);
  await expect(page.locator('[data-screen="road"]')).toBeVisible();
}

/** One turn on a device: travel on, and answer the road's card if one comes up. */
async function travel (page: Page): Promise<void> {
  const button = page.locator('[data-action="travel"]');
  if (!(await button.isVisible()) || !(await button.isEnabled())) return;
  await act(page, '[data-action="travel"]');
  if (await page.locator('[data-screen="card"]').isVisible()) {
    await act(page, '[data-option="a"]');
    await page.locator('[data-action="card-ok"]').click();
  }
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
  for (let i = 0; i < 8; i++) expect(await pick(devices[i], flagIds[i])).toBe(200);
  const raced = await Promise.all([pick(devices[8], flagIds[8]), pick(devices[9], flagIds[8])]);
  expect([...raced].sort()).toEqual([200, 409]);
  const loserPage = raced[0] === 409 ? devices[8] : devices[9];
  await expect(loserPage.locator('[data-screen="select"]')).toBeVisible();
  await expect(loserPage.locator(`[data-flag="${flagIds[8]}"][data-taken]`)).toBeVisible();
  expect(await pick(loserPage, flagIds[10])).toBe(200);

  for (const page of devices) await expect(page.locator('[data-screen="lobby"]')).toBeVisible();
  await expect(board.locator('[data-lobby-flag][data-taken]')).toHaveCount(TEAMS);
  await devices[0].screenshot({ path: `${SHOTS}/device-lobby.png` });
  await board.screenshot({ path: `${SHOTS}/board-lobby.png` });

  // A flag is fixed once taken: a reload goes straight back in as the same team.
  await devices[0].reload();
  await expect(devices[0].locator('[data-screen="lobby"]')).toBeVisible();

  await board.locator('[data-action="start"]').click();
  await expect(root).toHaveAttribute('data-phase', 'playing');
  for (const page of devices) await expect(page.locator('[data-screen="square"]')).toBeVisible();
  await devices[1].screenshot({ path: `${SHOTS}/device-square.png` });

  await Promise.all(devices.map((page, i) => shop(page, i)));
  await devices[2].screenshot({ path: `${SHOTS}/device-road.png` });

  for (let turn = 0; turn < TURNS; turn++) {
    const before = Number(await board.locator('[data-turn]').first().getAttribute('data-turn'));
    await Promise.all(devices.map((page) => travel(page)));
    // Every unfinished team has moved: the turn advances on its own (S12). A caught team waits in a city
    // and holds the turn until it leaves, so after 5 s the teacher's button moves the class on.
    await board.waitForFunction((b) => Number(document.querySelector('[data-turn]')?.getAttribute('data-turn')) > b, before, { timeout: 5_000 })
      .catch(async () => { await board.locator('[data-action="next-turn"]').click(); });
  }
  await board.screenshot({ path: `${SHOTS}/board-map.png` });

  // The board shows every team where the server says it is.
  const state = (await (await request.get(`/caravan/${code}/state`)).json()).state;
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

  // A raid on the steppe reaches every device and the board.
  await board.locator('[data-action="raid"]').click();
  await board.locator('[data-raid-land="steppe"]').click();
  await expect.poll(async () => (await (await request.get(`/caravan/${code}/state`)).json()).state.events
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
