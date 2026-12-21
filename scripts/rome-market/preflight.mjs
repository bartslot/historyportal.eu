// Rome market • read-only preflight. Run with Node 24, passing the preview checkout and the local FBX.
// Uses only dependencies already in the preview. No files are written and textures are not decoded.
import { readFileSync as read, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
const root = resolve(process.argv[2] || '/private/tmp/colosseum-preview');
const fbx = resolve(process.argv[3] || '/Users/bartslot/BartsMedia/3d-pipeline/Rome200AD/Characters/Arissa.fbx');
const require = createRequire(join(root,'package.json'));
const T = await import(pathToFileURL(require.resolve('three/addons/loaders/FBXLoader.js')));
const turf = require('@turf/turf');
const data = path => read(join(root,path),'utf8');
const errors = [], warnings = [];
const check = (v,reason) => {if (!v) errors.push(reason)};
const head = execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
if (!head.startsWith('51a227fd7')) warnings.push('Preview revision changed. Review integration points again.');
const html = data('tmp-review/colosseum/index.html');
const map = data('resources/js/timemap/map-landmarks.js');
check(html.includes('lookTest=street') && html.includes('renderLessonMap'),'Unexpected harness');
for(const s of ['streetGroup','__cityStats','triggerRepaint','st.grounded']) if(!map.includes(s)) warnings.push('Check changed map hook '+s);
const city = JSON.parse(data('public/map-cities/rome/plan.json'));
const features = JSON.parse(data('public/map-cities/rome/plan-src.geojson')).features;
const col = JSON.parse(data('resources/js/timemap/landmarks.json')).landmarks.find(f=>f.id==='colosseum');
const square = features.find(f=>f.properties.name==='Colosseum square and Meta Sudans');
const lng=12.49091, lat=41.89032, dx=17/(111320*Math.cos(lat*Math.PI/180)),dy=11/110574;
const plot=turf.bboxPolygon([lng-dx,lat-dy,lng+dx,lat+dy]);
const close = pts => [pts[0][0]===pts.at(-1)[0] && pts[0][1]===pts.at(-1)[1]?pts:[...pts,pts[0]]];
const hits = f => turf.booleanIntersects(plot,f);
const road=turf.intersect(turf.featureCollection([turf.feature(city.street),plot]));
const site={
  centerLngLat:[lng,lat], bounds:turf.bbox(plot), insideSquare:turf.booleanWithin(plot,square),
  blockers:features.filter(f=>['landmark','keep_out'].includes(f.properties.kind)&&hits(f)).length,
  lots:city.lots.filter(l=>hits(turf.polygon(close(l.polygon)))).length,
  treeOrigins:city.trees.filter(p=>turf.booleanPointInPolygon([p.lng,p.lat],plot)).length,
  streetOverlapM2:road?turf.area(road):0,
  toLandmarkM:Math.round(turf.distance([lng,lat],[col.lng,col.lat],{units:'meters'})),
  bearingDeg:+turf.bearing([lng,lat],[col.lng,col.lat]).toFixed(2)
};
check(site.insideSquare&&!site.blockers&&!site.lots&&!site.treeOrigins&&site.streetOverlapM2<0.01,'Re-evaluate the market site');
check(existsSync(join(root,'public/map-cities/rome/terrain.pmtiles')),'Missing terrain');
const bytes=read(fbx);
const sha256=createHash('sha256').update(bytes).digest('hex');
if(sha256!=='00b63a41f3a1b5fcd59ddb8f990e9914248affbb32f1d107e737760896e2a41a')warnings.push('Arissa source file changed');
globalThis.window=globalThis;
globalThis.document={createElementNS(){return {addEventListener(){},removeEventListener(){},set src(t){}}}};
const actor=new T.FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
actor.updateMatrixWorld(true);
const meshes=[],rigs=new Set();
let referenceRig;
actor.traverse(o=>{
  if(!o.isSkinnedMesh)return;
  rigs.add(o.skeleton.bones[0]);
  const s=o.skeleton;
  referenceRig ??= s;
  check(s.bones.length===referenceRig.bones.length && s.bones.every((b,i)=>b.name===referenceRig.bones[i].name),o.name+' bone order differs');
  check(s.boneInverses.every((b,i)=>referenceRig.boneInverses[i] && b.elements.every((x,j)=>Math.abs(x-referenceRig.boneInverses[i].elements[j])<1e-6)),o.name+' inverse bind differs');
  const g=o.geometry;g.computeBoundingBox();
  meshes.push({name:o.name,triangles:(g.index?.count||g.attributes.position.count)/3,bones:o.skeleton.bones.length,uniqueBoneNames:new Set(o.skeleton.bones.map(b=>b.name)).size,bindHeightRaw:+(g.boundingBox.max.y-g.boundingBox.min.y).toFixed(3)});
});
for(const p of ['Body','Skirt','Cloak'])check(meshes.some(m=>m.name==='arissa'+p+'_Geo'),'Review mesh names for '+p);
const clips=actor.animations.map(a=>({name:a.name,seconds:a.duration,changingTracks:a.tracks.filter(t=>{let k=t.getValueSize();return t.values.some((v,i)=>Math.abs(v-t.values[i%k])>0.0001)}).length}));
if(!clips.some(a=>a.changingTracks)) warnings.push('Pose only. Bring a motion source and validate contacts.');
if(rigs.size>1) warnings.push('Multiple skeleton objects. Also check world transforms and mesh bind spaces before sharing poses.');
console.log(JSON.stringify({head,site,asset:{sha256,meshes,rigRoots:rigs.size,clips},warnings,errors,limits:'2D occupancy and FBX structure only. Terrain, near-plane clipping, texture decoding, playback and FPS need live tests.'},null,2));
if(errors.length)process.exitCode=1;
