/**
 * The caravan game v2 with a full class (docs/superpowers/specs/2026-12-03-silk-road-routes-game-design.md):
 * the teacher's board and ten team tablets play together.
 *
 * Ten browser contexts are ten tablets (390x844): each picks its own merchant flag (two race for the same
 * one, and exactly one gets it) and types its team's name; the board's lobby shows a tile per team with
 * that name, and the teacher resets one. Start: every tablet lays one animal it holds on a road (two race
 * for the same road, one gets it); the board shows the animals on the roads and a check on each card.
 * Next: two teams travel on a road with an animal they hold a card for and take the city's seal; the board
 * must show every team's token at the city the server says. Next again: round 2, a new hand of 5, empty
 * roads. End: the podium on the board, the place on every tablet.
 *
 *   CARAVAN_LESSON_CODE=DSFKRJ CARAVAN_SCENE=18034 PW_BASE_URL=http://localhost:8021 \
 *     npx playwright test caravan-multiplayer --project=chromium
 *
 * Silent: the config passes --mute-audio and every context gets the stub below.
 */
import { test, expect, type APIRequestContext, type Browser, type Page } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';

const CODE = process.env.CARAVAN_LESSON_CODE;
const SCENE = process.env.CARAVAN_SCENE ?? '0';
const TEAMS = 10;
const ANIMALS = ['camels', 'horses', 'donkeys'];
const SHOTS = 'tests/playwright/results/caravan';

/**
 * The road each tablet lays on (CaravanBoard::ROADS). Tablets 2 and 3 race for the same road; the one
 * refused lays on RETRY_ROAD.
 */
const LAY_ROADS = ['tana-saray', 'tana-astrakhan', 'astrakhan-saray', 'astrakhan-saray', 'saray-saraichuk', 'saraichuk-urgench', 'urgench-otrar', 'otrar-almaliq', 'urgench-bukhara', 'bukhara-samarkand'];
const RETRY_ROAD = 'samarkand-otrar';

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

type Team = { flag: string, name: string | null, city: string, hand: Record<string, number>, laid: boolean, seals: string[] };
type Road = { animal: string, flag: string };

async function device (browser: Browser, code: string): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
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

/** An animal this tablet holds a card for, read from its top bar's counters. */
async function heldAnimal (page: Page): Promise<string> {
  for (const animal of ANIMALS) {
    if (Number(await page.locator(`[data-hand="${animal}"]`).innerText()) > 0) return animal;
  }
  throw new Error('a hand of 5 holds at least one animal');
}

/** Lays an animal it holds on `road`; the act's status. */
async function lay (page: Page, road: string): Promise<number> {
  const animal = await heldAnimal(page);
  return act(page, `[data-road="${road}"] [data-lay="${animal}"]`);
}

async function serverState (request: APIRequestContext, code: string) {
  return (await (await request.get(`/caravan/${code}/state`)).json()).state as { phase: string, round: number, roads: Record<string, Road>, teams: Team[] };
}

/** The teams whose token on the board is not at the city the server says. */
async function tokensOff (board: Page, teams: Team[]): Promise<string[]> {
  const off: string[] = [];
  for (const team of teams) {
    const city = await board.locator(`[data-token="${team.flag}"]`).getAttribute('data-city');
    if (city !== team.city) off.push(`${team.flag}: board ${city}, server ${team.city}`);
  }
  return off;
}

test('ten teams and the class board play the caravan game v2 together', async ({ browser, request }) => {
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
  const joined = (await serverState(request, code)).teams;
  for (const team of joined) await expect(board.locator(`[data-tile="${team.flag}"]`)).toContainText(team.name ?? '');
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

  // Start: round 1, the lay phase, a hand of 5 on every tablet.
  await board.locator('[data-action="start"]').click();
  await expect(root).toHaveAttribute('data-phase', 'lay');
  await expect(board.locator('[data-round]')).toHaveText('Round 1 of 3');
  await expect(board.locator('header [data-phase]')).toHaveText('Lay your animals');
  await expect(board.locator('[data-seconds]')).toHaveText(/^\d+$/);
  await expect(board.locator('line[data-road]')).toHaveCount(12);
  for (const page of devices) {
    await expect(page.locator('[data-screen="lay"]')).toBeVisible();
    await expect(page.locator('li[data-road]')).toHaveCount(12);
  }
  const dealt = (await serverState(request, code)).teams;
  expect(dealt.every((t) => ANIMALS.reduce((n, a) => n + t.hand[a], 0) === 5)).toBe(true);

  // Every tablet lays one animal it holds, all at once; tablets 2 and 3 race for the same road.
  const statuses = await Promise.all(devices.map((page, i) => lay(page, LAY_ROADS[i])));
  expect(statuses.filter((s, i) => i !== 2 && i !== 3).every((s) => s === 200)).toBe(true);
  expect([statuses[2], statuses[3]].sort()).toEqual([200, 409]);
  const refused = devices[statuses[2] === 409 ? 2 : 3];
  await expect(refused.locator('[data-toast]')).toHaveText('Another team already laid an animal on that road.');
  await expect(refused.locator(`[data-road="${LAY_ROADS[2]}"][data-taken]`)).toBeVisible();
  expect(await lay(refused, RETRY_ROAD)).toBe(200);
  // A second animal in the same round is refused: every animal button is off once laid.
  await expect(devices[0].locator('[data-lay]').first()).toBeDisabled();
  await expect(devices[0].locator('[data-screen="lay"] h1')).toContainText('Tana');
  await devices[0].screenshot({ path: `${SHOTS}/device-lay.png` });

  // The board shows every laid animal on its road and a check on every team's card.
  const laid = await serverState(request, code);
  expect(Object.keys(laid.roads)).toHaveLength(TEAMS);
  await expect(board.locator('[data-road-animal]')).toHaveCount(TEAMS);
  for (const [id, road] of Object.entries(laid.roads)) {
    await expect(board.locator(`[data-road-animal="${id}"]`)).toHaveAttribute('data-animal', road.animal);
    await expect(board.locator(`line[data-road="${id}"]`)).toHaveAttribute('data-laid', '');
  }
  await expect(board.locator('[data-card]')).toHaveCount(TEAMS);
  await expect(board.locator('[data-card-laid]:visible')).toHaveCount(TEAMS);
  await board.screenshot({ path: `${SHOTS}/board-lay.png` });

  // Next: the travel phase. Tablet 0 rides to Saray, tablet 1 to Astrakhan, each on the animal it laid.
  await board.locator('[data-action="next"]').click();
  await expect(root).toHaveAttribute('data-phase', 'travel');
  await expect(board.locator('header [data-phase]')).toHaveText('Travel');
  for (const page of devices) await expect(page.locator('[data-screen="travel"]')).toBeVisible();
  await expect(devices[0].locator('[data-move="saray"]')).toBeEnabled();
  await expect(devices[1].locator('[data-move="astrakhan"]')).toBeEnabled();
  const [toSaray, toAstrakhan] = await Promise.all([act(devices[0], '[data-move="saray"]'), act(devices[1], '[data-move="astrakhan"]')]);
  expect([toSaray, toAstrakhan]).toEqual([200, 200]);
  await expect(devices[0].locator('[data-screen="travel"] h1')).toHaveText('You are in Saray.');
  await expect(devices[0].locator('[data-seal="saray"]')).toBeVisible();
  await devices[0].screenshot({ path: `${SHOTS}/device-travel.png` });

  const moved = await serverState(request, code);
  const team0 = moved.teams.find((t) => t.flag === flagIds[0])!;
  const team1 = moved.teams.find((t) => t.flag === flagIds[1])!;
  expect([team0.city, team0.seals]).toEqual(['saray', ['saray']]);
  expect([team1.city, team1.seals]).toEqual(['astrakhan', ['astrakhan']]);
  expect(moved.teams.filter((t) => t.city === 'tana')).toHaveLength(TEAMS - 2);
  // The board shows every team where the server says it is, and the seals on the cards.
  await expect.poll(() => tokensOff(board, moved.teams), { timeout: 10_000 }).toEqual([]);
  await expect(board.locator(`[data-card="${flagIds[0]}"] [data-card-seals]`)).toHaveText('1');
  await expect(board.locator('[data-toast]')).toContainText('reached');
  for (const team of moved.teams) {
    await expect(board.locator(`[data-card="${team.flag}"]`)).toContainText(team.name ?? familyOf(team.flag));
  }
  expect(moved.teams.find((t) => t.flag === rude)!.name).toBeNull();
  await board.screenshot({ path: `${SHOTS}/board-travel.png` });

  // Next again: round 2, a new hand of 5, the roads empty.
  await board.locator('[data-action="next"]').click();
  await expect(root).toHaveAttribute('data-phase', 'lay');
  await expect(board.locator('[data-round]')).toHaveText('Round 2 of 3');
  await expect(board.locator('[data-road-animal]')).toHaveCount(0);
  const round2 = await serverState(request, code);
  expect([round2.phase, round2.round, Object.keys(round2.roads)]).toEqual(['lay', 2, []]);
  expect(round2.teams.every((t) => !t.laid && ANIMALS.reduce((n, a) => n + t.hand[a], 0) === 5)).toBe(true);
  await expect(devices[0].locator('[data-screen="lay"]')).toBeVisible();
  await expect(devices[0].locator('[data-lay]').first()).toBeEnabled();

  // End asks first: it ends the game on every tablet.
  await board.locator('[data-action="end"]').click();
  await board.locator('[data-action="end-confirm"]').click();
  await expect(board.locator('[data-podium]')).toBeVisible();
  await board.screenshot({ path: `${SHOTS}/board-podium.png` });
  for (const page of devices) await expect(page.locator('[data-screen="finished"]')).toBeVisible();
  await expect(devices[0].locator('[data-seals]')).toHaveAttribute('data-seals', '1');
  await devices[0].screenshot({ path: `${SHOTS}/device-finished.png` });

  for (const page of [board, ...devices]) await page.context().close();
});
