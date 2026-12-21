// Rome market: copy Arissa and her Mixamo clips into the local preview (git-ignored), so the dev server
// serves these files only, never the media folder. Run on the Mac from the repo root:
//   node scripts/rome-market/stage-arissa.mjs [mediaDir]
// mediaDir defaults to ~/BartsMedia/3d-pipeline/Rome200AD. Clips are looked up by name in mediaDir/Animations,
// then in ~/Downloads (the idles that are already there). Nothing is uploaded; the source files are only read.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const media = resolve(process.argv[2] || join(homedir(), 'BartsMedia/3d-pipeline/Rome200AD'));
const out = resolve('tmp-review/colosseum/rome-market-local');
const look = [join(media, 'Animations'), join(homedir(), 'BartsAutomation/BartsDev/workflows/3D pipeline/in'), join(homedir(), 'BartsAutomation/BartsDev/workflows/3D pipeline/mixamo_characters/animations'), join(homedir(), 'Downloads'), join(homedir(), 'Downloads/MixamoAnimations')];
// role -> file names to try, first found wins (Mixamo's own download names)
const WANT = {
  idle: ['Breathing Idle.fbx', 'Idle(1).fbx', 'Happy Idle.fbx'],
  walk: ['Female Walk.fbx', 'Walking_feminine.fbx', 'Walking.fbx'],
  start: ['Start Walking.fbx'],
  stop: ['Stop Walking.fbx'],
  turnLeft: ['Left Turn.fbx'],
  turnRight: ['Right Turn.fbx'],
  pickUp: ['Picking Up.fbx'],
  carryIdle: ['Carry Idle.fbx', 'Box Idle.fbx'],
  carryWalk: ['Carry Walk.fbx', 'Walking With Box.fbx'],
};

// ARISSA_MODEL / ARISSA_HEIGHT_M / ARISSA_BODY pick another body for her (Dec 21: the CC0 robed stand-in, 1.64 m,
// built in ~/BartsMedia/historyportal/topics/rome-market/v1/blender)
const model = process.env.ARISSA_MODEL || join(media, 'Characters/Arissa.fbx');
if (!existsSync(model)) { console.error(`no ${model}`); process.exit(1); }
mkdirSync(out, { recursive: true });
copyFileSync(model, join(out, 'arissa.fbx'));
const clips = {}, missing = [];
for (const [role, names] of Object.entries(WANT)) {
  const src = names.flatMap((n) => look.map((d) => join(d, n))).find(existsSync);
  if (!src) { missing.push(role); continue; }
  copyFileSync(src, join(out, `${role}.fbx`));
  clips[role] = `/rome-market-local/${role}.fbx`;
  console.log(`${role.padEnd(10)} <- ${src}`);
}
// The people round her: PEASANTS_DIR holds variants.json (their looks and heights) and <name>/<name>.fbx for each.
// Without that folder the market keeps its capsules.
const peasantsDir = process.env.PEASANTS_DIR || join(homedir(), 'BartsMedia/historyportal/topics/rome-market/v1/blender/peasants');
const variants = existsSync(join(peasantsDir, 'variants.json')) ? JSON.parse(readFileSync(join(peasantsDir, 'variants.json'), 'utf8')) : {};
const peasants = Object.entries(variants).flatMap(([name, look]) => {
  const src = join(peasantsDir, name, `${name}.fbx`);
  if (!existsSync(src)) { missing.push(`peasant ${name}`); return []; }
  mkdirSync(join(out, 'peasants'), { recursive: true });
  copyFileSync(src, join(out, 'peasants', `${name}.fbx`));
  console.log(`${name.padEnd(10)} <- ${src}`);
  return [{ model: `/rome-market-local/peasants/${name}.fbx`, heightM: look.height, body: 'womanBody_Geo' }];
});
writeFileSync(join(out, 'arissa.json'), JSON.stringify({ model: '/rome-market-local/arissa.fbx', clips, ...(peasants.length ? { peasants } : {}), ...(process.env.ARISSA_HEIGHT_M ? { heightM: Number(process.env.ARISSA_HEIGHT_M) } : {}), ...(process.env.ARISSA_BODY ? { body: process.env.ARISSA_BODY } : {}) }, null, 2));
console.log(`staged in ${out}${missing.length ? `; still missing: ${missing.join(', ')}` : ''}`);
