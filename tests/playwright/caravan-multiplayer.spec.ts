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
 * A second test fills the board for its hardest screen (F3): fifteen teams and every road laid, at 1280x720
 * and 1920x1080, in lay (fifteen tokens in Tana) and in travel (the teams spread out, the same every run).
 * No city name, animal, city icon or team token may overlap another, no token may sit on a road (G1), names
 * stay 24 px or more, and the fifteen cards fit under the map with name buttons of exactly 44 px (G4). The
 * podium explains a tie broken by time (G5). It saves the screenshots the tester looks at.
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

/** The teacher's board: the lesson player on the caravan scene, with a fresh game and its code. */
async function openBoard (browser: Browser, viewport: { width: number, height: number }) {
  const teacherContext = await browser.newContext({ viewport });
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
  return { board, root, code };
}

test('ten teams and the class board play the caravan game v2 together', async ({ browser, request }) => {
  test.skip(!CODE, 'set CARAVAN_LESSON_CODE (and CARAVAN_SCENE) to a lesson with a caravan game scene');
  test.setTimeout(360_000);
  mkdirSync(SHOTS, { recursive: true });

  const { board, root, code } = await openBoard(browser, { width: 1920, height: 1080 });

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
  // If the 45 s clock ended the lay phase first, Next names lay and changes nothing (F1).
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
  // F4: nothing over the map; the seals are on the cards.
  await expect(board.locator('[data-toast]')).toBeHidden();
  for (const team of moved.teams) {
    await expect(board.locator(`[data-card="${team.flag}"]`)).toContainText(team.name ?? familyOf(team.flag));
  }
  expect(moved.teams.find((t) => t.flag === rude)!.name).toBeNull();
  await board.screenshot({ path: `${SHOTS}/board-travel.png` });

  // Next again: round 2, a new hand of 5, the roads empty. The board still shows travel (60 s), so Next ends it.
  await expect(root).toHaveAttribute('data-phase', 'travel');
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

/** Fifteen of the merchant families (the tester's set), each with a 16-character name, the longest allowed. */
const FIFTEEN = ['corner', 'dandolo', 'mocenigo', 'polo', 'venier', 'doria', 'grimaldi', 'spinola', 'lomellini', 'de-mari', 'bardi', 'peruzzi', 'alberti', 'capponi', 'albizzi'];
const longName = (i: number): string => `The Silk Road ${String(i + 1).padStart(2, '0')}`;
/**
 * The animal laid on the roads out of Tana, when the team laying it holds one (the tablet lays its first
 * animal, mostly camels, on Tana – Saray): different animals, so almost every hand can ride them.
 */
const ROUTE_ANIMALS: Record<string, string> = { 'tana-astrakhan': 'horses', 'astrakhan-saray': 'donkeys', 'saray-saraichuk': 'horses', 'saraichuk-urgench': 'donkeys' };
/**
 * Where the teams stand in travel, the same every run (H1): the tokens' spots depend only on how many stand
 * in each city, so a fixed count lays them out the same whatever the hands. The rest stay in Tana.
 */
const SPREAD: Array<[string, number]> = [['urgench', 1], ['saraichuk', 3], ['astrakhan', 3], ['saray', 4]];

type Box = { kind: string, id: string, x: number, y: number, w: number, h: number };
type Segment = { id: string, x1: number, y1: number, x2: number, y2: number, w: number };

/**
 * Every city name, laid animal, city icon and team token on the board's map as page boxes, every road as a
 * page segment with its width, and the names' font sizes.
 */
async function mapBoxes (board: Page): Promise<{ boxes: Box[], roads: Segment[], fonts: number[] }> {
  return board.evaluate(() => {
    const box = (kind: string, id: string, n: Element) => { const r = n.getBoundingClientRect(); return { kind, id, x: r.x, y: r.y, w: r.width, h: r.height }; };
    const labels = [...document.querySelectorAll('text[data-city]')];
    const lines = [...document.querySelectorAll('line[data-road]')] as SVGLineElement[];
    const at = (n: SVGLineElement, k: string) => Number(n.getAttribute(k));
    return {
      boxes: [
        ...labels.map((n) => box('label', (n as SVGElement).dataset.city ?? '', n)),
        ...[...document.querySelectorAll('[data-road-animal]')].map((n) => box('animal', (n as HTMLElement).dataset.roadAnimal ?? '', n)),
        ...[...document.querySelectorAll('circle[data-city-icon]')].map((n) => box('icon', n.getAttribute('data-city-icon') ?? '', n)),
        ...[...document.querySelectorAll('[data-token]')].map((n) => box('token', (n as HTMLElement).dataset.token ?? '', n)),
      ],
      roads: lines.map((n) => {
        const o = n.ownerSVGElement!.getBoundingClientRect();
        return { id: n.dataset.road ?? '', x1: o.x + at(n, 'x1'), y1: o.y + at(n, 'y1'), x2: o.x + at(n, 'x2'), y2: o.y + at(n, 'y2'), w: at(n, 'stroke-width') };
      }),
      fonts: labels.map((n) => parseFloat(getComputedStyle(n).fontSize)),
    };
  });
}

/** Tokens that sit on a road line by more than a pixel (G1). */
function onRoads (boxes: Box[], roads: Segment[]): string[] {
  const out: string[] = [];
  for (const t of boxes.filter((b) => b.kind === 'token')) {
    const cx = t.x + t.w / 2;
    const cy = t.y + t.h / 2;
    for (const r of roads) {
      const dx = r.x2 - r.x1;
      const dy = r.y2 - r.y1;
      const k = Math.max(0, Math.min(1, ((cx - r.x1) * dx + (cy - r.y1) * dy) / (dx * dx + dy * dy)));
      const d = t.w / 2 + r.w / 2 - Math.hypot(cx - (r.x1 + k * dx), cy - (r.y1 + k * dy));
      if (d > 1) out.push(`token:${t.id} x road:${r.id} (${Math.round(d)} px)`);
    }
  }
  return out;
}

/** How far two shapes overlap, in px (0 when apart): icons and animals are circles, names are boxes. */
function depth (a: Box, b: Box): number {
  const round = (s: Box) => s.kind !== 'label';
  if (round(a) && round(b)) {
    const d = Math.hypot(a.x + a.w / 2 - (b.x + b.w / 2), a.y + a.h / 2 - (b.y + b.h / 2));
    return Math.max(0, a.w / 2 + b.w / 2 - d);
  }
  if (round(a) || round(b)) {
    const [c, r] = round(a) ? [a, b] : [b, a];
    const cx = c.x + c.w / 2;
    const cy = c.y + c.h / 2;
    const d = Math.hypot(cx - Math.max(r.x, Math.min(cx, r.x + r.w)), cy - Math.max(r.y, Math.min(cy, r.y + r.h)));
    return Math.max(0, c.w / 2 - d);
  }
  const dx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const dy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return dx > 0 && dy > 0 ? Math.min(dx, dy) : 0;
}

/** Every pair of shapes that overlaps by more than a pixel. */
function overlaps (boxes: Box[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const d = depth(boxes[i], boxes[j]);
      if (d > 1) out.push(`${boxes[i].kind}:${boxes[i].id} x ${boxes[j].kind}:${boxes[j].id} (${Math.round(d)} px)`);
    }
  }
  return out;
}

/** The board at one size: no overlaps, names 24 px or more, fifteen cards on screen, 44 px name buttons. */
async function checkBoard (board: Page, size: { width: number, height: number }, shot: string) {
  expect(board.viewportSize()).toEqual(size);
  await expect(board.locator('[data-road-animal]')).toHaveCount(12);
  await board.waitForTimeout(1_200); // a moved token glides 900 ms to its city
  const { boxes, roads, fonts } = await mapBoxes(board);
  expect(boxes.filter((b) => b.kind === 'label')).toHaveLength(10);
  expect(boxes.filter((b) => b.kind === 'token')).toHaveLength(15);
  expect(Math.min(...fonts)).toBeGreaterThanOrEqual(24);
  expect(overlaps(boxes)).toEqual([]);
  expect(onRoads(boxes, roads)).toEqual([]);
  const cards = await board.locator('[data-card]').evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().bottom));
  expect(cards).toHaveLength(15);
  expect(Math.max(...cards)).toBeLessThanOrEqual(size.height);
  const names = await board.locator('[data-card] button:not([data-action])').evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().height));
  expect([...new Set(names.map((h) => Math.round(h)))]).toEqual([44]);
  await board.screenshot({ path: `${SHOTS}/${shot}` });
}

test('the board map stays readable with fifteen teams and every road laid', async ({ browser }) => {
  test.skip(!CODE, 'set CARAVAN_LESSON_CODE (and CARAVAN_SCENE) to a lesson with a caravan game scene');
  test.setTimeout(240_000);
  mkdirSync(SHOTS, { recursive: true });
  const { board, root, code } = await openBoard(browser, { width: 1280, height: 720 });

  // Fifteen teams join from one tablet's page (its CSRF token), as fifteen tablets would.
  const tablet = await device(browser, code);
  const joined = await tablet.evaluate(async ({ code, flags, names }) => {
    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';
    const out: Array<{ flag: string, token: string }> = [];
    for (let i = 0; i < flags.length; i++) {
      const res = await fetch(`/caravan/${code}/join`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrf }, body: JSON.stringify({ flag: flags[i], name: names[i] }) });
      const body = await res.json();
      out.push({ flag: body.flag, token: body.token });
    }
    return out;
  }, { code, flags: FIFTEEN, names: FIFTEEN.map((_, i) => longName(i)) });
  expect(joined.every((j) => j.token)).toBe(true);
  await expect(board.locator('[data-tile]')).toHaveCount(15);
  await board.screenshot({ path: `${SHOTS}/board-15-lobby-720.png` });

  // The tablet becomes the first team: it opens on its lobby.
  await tablet.evaluate(({ code, flag, token }) => localStorage.setItem(`caravan:${code}`, JSON.stringify({ flag, token, epoch: 0 })), { code, ...joined[0] });
  await tablet.reload();
  await expect(tablet.locator('[data-screen="lobby"]')).toBeVisible();
  await tablet.screenshot({ path: `${SHOTS}/device-15-lobby-390.png` });

  // Start, then teams 2-12 lay on eleven roads; the tablet sees its own roads first, one still free.
  await board.locator('[data-action="start"]').click();
  await expect(root).toHaveAttribute('data-phase', 'lay');
  await expect(tablet.locator('[data-screen="lay"]')).toBeVisible();
  const roads = await tablet.evaluate(() => (window as unknown as { CARAVAN_DEVICE: { board: { roads: Array<{ id: string }> } } }).CARAVAN_DEVICE.board.roads.map((r) => r.id));
  expect(roads).toHaveLength(12);
  const mine = 'tana-saray';
  const others = roads.filter((r) => r !== mine);
  const statuses = await tablet.evaluate(async ({ code, teams, roads, animals, prefer }) => {
    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';
    const state = (await (await fetch(`/caravan/${code}/state`)).json()).state as { teams: Array<{ flag: string, hand: Record<string, number> }> };
    return Promise.all(roads.map(async (road: string, i: number) => {
      const team = teams[i];
      const hand = state.teams.find((t) => t.flag === team.flag)?.hand ?? {};
      const animal = (hand[prefer[road]] ?? 0) > 0 ? prefer[road] : animals.find((a: string) => (hand[a] ?? 0) > 0);
      const res = await fetch(`/caravan/${code}/act`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrf, 'X-Caravan-Token': team.token }, body: JSON.stringify({ flag: team.flag, action: 'lay', road, animal }) });
      return res.status;
    }));
  }, { code, teams: joined.slice(1, 12), roads: others, animals: ANIMALS, prefer: ROUTE_ANIMALS });
  expect(statuses.every((s) => s === 200)).toBe(true);
  await expect(tablet.locator('[data-road][data-taken]')).toHaveCount(11);
  await expect(tablet.locator('[data-screen="lay"] h1')).toHaveText('You are in Tana.');
  await expect(tablet.locator('[data-roads="near"] li[data-road]')).toHaveCount(2);
  const heights = await tablet.locator('li[data-road]').evaluateAll((nodes) => [...new Set(nodes.map((n) => Math.round(n.getBoundingClientRect().height)))]);
  expect(heights).toEqual([56]); // F8: one height, long names cut
  await tablet.screenshot({ path: `${SHOTS}/device-15-lay-390.png`, fullPage: true });
  // G3: the rows stay put when the line above them turns into "Your ... are on ...".
  const tops = () => tablet.locator('li[data-road]').evaluateAll((nodes) => nodes.map((n) => Math.round(n.getBoundingClientRect().top)));
  const before = await tops();
  expect(await lay(tablet, mine)).toBe(200);
  await expect(tablet.locator('[data-lay-line]')).toContainText('Tana – Saray');
  expect(await tops()).toEqual(before);

  // The hardest board: every road laid, fifteen tokens in Tana.
  await checkBoard(board, { width: 1280, height: 720 }, 'board-15-lay-720.png');
  // The same game on a 1080 screen (the player is full screen, so a second board rather than a resize).
  const big = await openBoard(browser, { width: 1920, height: 1080 });
  expect(big.code).toBe(code);
  await checkBoard(big.board, { width: 1920, height: 1080 }, 'board-15-lay-1080.png');

  // Travel (the clock may have ended lay already: Next names lay then and changes nothing).
  await board.locator('[data-action="next"]').click();
  await expect(root).toHaveAttribute('data-phase', 'travel');
  await expect(tablet.locator('[data-screen="travel"]')).toBeVisible();
  await expect(tablet.locator('[data-new-seal]').first()).toBeVisible();
  await tablet.screenshot({ path: `${SHOTS}/device-15-travel-390.png`, fullPage: true });

  // The teams spread out, the same way every run (SPREAD): each place, deepest first, goes to the first team
  // whose cards pay for a ride there, and that team rides the shortest way.
  const spread = await tablet.evaluate(async ({ code, teams, roads, plan }) => {
    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') ?? '';
    type S = { roads: Record<string, { animal: string }>, teams: Array<{ flag: string, city: string, hand: Record<string, number>, seals: string[] }>, ranking: Array<{ flag: string, seals: number, rank: number }> };
    let state = (await (await fetch(`/caravan/${code}/state`)).json()).state as S;
    const ride = (hand: Record<string, number>, to: string): string[] | null => {
      const queue = [{ at: 'tana', left: hand, path: [] as string[] }];
      while (queue.length) {
        const { at, left, path } = queue.shift()!;
        if (at === to) return path;
        for (const r of roads as Array<{ id: string, a: string, b: string }>) {
          const next = r.a === at ? r.b : r.b === at ? r.a : null;
          const animal = state.roads[r.id]?.animal;
          if (next && animal && left[animal] > 0 && next !== 'tana' && !path.includes(next)) queue.push({ at: next, left: { ...left, [animal]: left[animal] - 1 }, path: [...path, next] });
        }
      }
      return null;
    };
    const handOf = (flag: string) => state.teams.find((t) => t.flag === flag)!.hand;
    const free = [...teams];
    for (const [city, count] of plan) {
      for (let n = 0; n < count; n++) {
        const k = free.findIndex((t) => ride(handOf(t.flag), city));
        if (k < 0) throw new Error(`no team's cards pay for a ride to ${city}`);
        const [team] = free.splice(k, 1);
        for (const to of ride(handOf(team.flag), city)!) {
          const res = await fetch(`/caravan/${code}/act`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrf, 'X-Caravan-Token': team.token }, body: JSON.stringify({ flag: team.flag, action: 'move', city: to }) });
          if (!res.ok) throw new Error(`${team.flag} to ${to}: ${res.status}`);
          state = (await res.json()).state as S;
        }
      }
    }
    return state;
  }, { code, teams: joined, plan: SPREAD, roads: await tablet.evaluate(() => (window as unknown as { CARAVAN_DEVICE: { board: { roads: unknown[] } } }).CARAVAN_DEVICE.board.roads) });
  const perCity = spread.teams.reduce<Record<string, number>>((c, t) => ({ ...c, [t.city]: (c[t.city] ?? 0) + 1 }), {});
  expect(perCity).toEqual({ ...Object.fromEntries(SPREAD), tana: 15 - SPREAD.reduce((n, [, k]) => n + k, 0) });
  for (const page of [board, big.board]) await expect.poll(() => tokensOff(page, spread.teams as Team[]), { timeout: 10_000 }).toEqual([]);
  await checkBoard(board, { width: 1280, height: 720 }, 'board-15-travel-720.png');
  await checkBoard(big.board, { width: 1920, height: 1080 }, 'board-15-travel-1080.png');
  await expect(board.locator('[data-toast]')).toBeHidden();

  // End: the podium says "seals" after each count (F5); equal seals on different steps get their reason
  // (G5). The next run gets a fresh game.
  const top = spread.ranking.slice(0, 3);
  const timeBroken = top.some((a, i) => top.slice(i + 1).some((b) => a.seals === b.seals && a.rank !== b.rank));
  await board.locator('[data-action="end"]').click();
  await board.locator('[data-action="end-confirm"]').click();
  for (const page of [board, big.board]) {
    await expect(page.locator('[data-podium]')).toContainText('seals');
    await expect(page.locator('[data-tie-break]')).toHaveCount(timeBroken ? 1 : 0);
  }
  await board.screenshot({ path: `${SHOTS}/board-15-podium-720.png` });
  await big.board.screenshot({ path: `${SHOTS}/board-15-podium-1080.png` });

  for (const page of [board, big.board, tablet]) await page.context().close();
});
