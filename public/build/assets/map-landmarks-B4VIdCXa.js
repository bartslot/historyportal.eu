import{Color as yt,BufferGeometry as Ye,Float32BufferAttribute as go,Mesh as Xe,MeshLambertMaterial as Zs,DoubleSide as No,LineSegments as Xs,EdgesGeometry as Js,LineBasicMaterial as Ys,Group as ao,Vector3 as qe,Vector2 as ko,ShaderMaterial as Oo,InstancedMesh as ta,InstancedBufferAttribute as ea,BufferAttribute as Wt,InstancedBufferGeometry as wa,InstancedInterleavedBuffer as Ma,InterleavedBufferAttribute as xn,Matrix4 as so,Quaternion as ka,DataTexture as cs,RedFormat as fs,UnsignedByteType as za,NearestFilter as hs,FloatType as Aa,Frustum as Sa,Sphere as Ea,Camera as _a,Scene as Ia,AmbientLight as Ta,DirectionalLight as Fa,WebGLRenderer as Pa,Vector4 as us,Box3 as Ra}from"./three.module-CpB-wl7P.js";import{G as oa}from"./GLTFLoader-Cx-cYDhM.js";import{a as wn}from"./maplibre-compat-DILjYZnq.js";import{w as La}from"./lesson-map-DHZjOe5K.js";import"./vite-helpers-DqutJMZx.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const qa=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],Ca=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],sn={landmarks:qa,cities:Ca},ds=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],ps=["#c8835f","#bf7756","#cf9068","#b86f4f"],Wa="#4e3a2a",ms=.4,Na=.45,gs=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},Oa=(e,t,a)=>{const r=a<8?2+Math.floor(e()*2):3+Math.floor(e()*3);return Math.min(r*3.3,6+Math.max(t,a))};function Ha(e,t,a=()=>0){const r=111320*Math.cos(t.lat*Math.PI/180),i=110574,s=a(t.lng,t.lat),d=gs(e.length*7919),n=[],l=[],m=new yt,u=(k,P,$,G)=>{n.push(...k,...P,...$);for(let E=0;E<3;E++)l.push(G.r,G.g,G.b)},f=(k,P,$,G,E)=>{u(k,P,$,E),u(k,$,G,E)},g=k=>Math.hypot((k[0]-t.lng)*r,(k[1]-t.lat)*i),h=Math.min(...[0,1].map(k=>Math.max(...e.map(P=>Math.abs((P[k]-(k?t.lat:t.lng))*(k?i:r))))))||1,v=gs(4243),p=e.filter(k=>{const P=g(k)/h;return P<.6||v()>(P-.6)/.4});for(const[k,P,$,G,E,I]of p){const C=I&&I>3?Math.min(I,30):Oa(d,$,G),dt=(k-t.lng)*r,W=-(P-t.lat)*i,Z=a(k,P)-s,st=E*Math.PI/180,ct=[Math.sin(st),-Math.cos(st)],bt=[Math.cos(st),Math.sin(st)],kt=(Ut,wt,A)=>[dt+ct[0]*Ut+bt[0]*wt,A,W+ct[1]*Ut+bt[1]*wt],$t=$/2,xt=G/2;m.set(ds[Math.floor(d()*ds.length)]).multiplyScalar(.94+d()*.1);const X=m.clone().multiplyScalar(.9),it=[[-$t,-xt],[$t,-xt],[$t,xt],[-$t,xt]];for(let Ut=0;Ut<4;Ut++){const[wt,A]=it[Ut],[K,j]=it[(Ut+1)%4],Q=Z+C*.3;f(kt(wt,A,Z),kt(K,j,Z),kt(K,j,Q),kt(wt,A,Q),X),f(kt(wt,A,Q),kt(K,j,Q),kt(K,j,Z+C),kt(wt,A,Z+C),m)}const Y=new yt(ps[Math.floor(d()*ps.length)]).multiplyScalar(.95+d()*.1),Mt=Y.clone().multiplyScalar(.82),Nt=$t+ms,lt=xt+ms,at=Math.min(lt*Na,6),ft=Math.max(0,Nt-lt),Bt=Z+C+at,jt=[kt(-Nt,-lt,Z+C),kt(Nt,-lt,Z+C),kt(Nt,lt,Z+C),kt(-Nt,lt,Z+C)],Lt=kt(-ft,0,Bt),oe=kt(ft,0,Bt);f(jt[0],jt[1],oe,Lt,Y),f(jt[2],jt[3],Lt,oe,Mt),u(jt[1],jt[2],oe,Y),u(jt[3],jt[0],Lt,Mt)}const c=new Ye;c.setAttribute("position",new go(n,3)),c.setAttribute("color",new go(l,3)),c.computeVertexNormals();const y=new Xe(c,new Zs({vertexColors:!0,flatShading:!0,side:No})),b=new Xs(new Js(c,30),new Ys({color:Wa,transparent:!0,opacity:.45})),S=new ao;return S.add(y,b),S.traverse(k=>{k.frustumCulled=!1}),S.userData.ink=b.material,S}const Da="#eee0c6",na="#ead6b8",sa="#cbe4f8",fn="#f4f1e6",$a="#b4c296",ja="#c6d1bd",Ua="#dfeaf2",$e="#3a2a1e",Ro=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],vs=["#f2d7a8","#efcaa8"],Lo=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],an="#faebd3",aa="#e6c88e",rn="#fbf3e6",ys="#fff8ef",bs="#ecdcbc",Mo="#d9e3bd",Nn="#eadcbd",xs="#7c7690",Ba="#fdf5e8",Ga="#8f7862",Va="#8f7862",Qa="#6b5747",Ka="#b98a5c",Za="#9a6f47",Xa="#e2ab85",Ja="#efe2c6",ws=["#f6eeda","#edd9b8","#e6c4a2"],Ya="#b9cfd2",ra="#c3d2a0",On=["#999e50","#8a9248","#a3a657"],t0="#c4c56f",e0="#717a40",Kn="#a07c58",o0={azimuth:315,altitude:50},n0=(e=o0)=>{const t=e.azimuth*Math.PI/180,a=e.altitude*Math.PI/180;return new qe(Math.sin(t)*Math.cos(a),Math.sin(a),-Math.cos(t)*Math.cos(a)).normalize()},Hn={landmark:1.6,eave:1.65,corner:1.3,side:1.4,ridge:1.1,frame:.85,fine:.7,scallop:.7},s0=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],a0="#2a1c11",r0="#a9d6f5",i0="#fdfbf6",l0="#9fbfd6",Ms=.045,c0=.06,Ue=.48,f0=.42,Mn=.52,Dn=.15,h0=.045,qo=64,Et={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},$n=[650,3600],jn=[500,1300],u0=e=>({haze:[Math.max($n[0],e*1.3),Math.max($n[1],e*3)],ink:[Math.max(jn[0],e*1.2),Math.max(jn[1],e*2.6)]}),vo=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new ko(...$n)},uInkFade:{value:new ko(...jn)},uPx:{value:1},uResolution:{value:new ko(1,1)},uFade:{value:1},uSunDir:{value:n0()},uHazeCol:{value:new yt(Da)},uShadeMul:{value:d0()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uDeep:{value:1},uEye:{value:new qe(0,1e6,0)}});function d0(e=Ba){const t=new yt(e);return new qe(t.r,t.g,t.b)}const p0=`
attribute float height;
attribute float shade;
attribute float mat;
attribute vec2 ruv;
#ifdef VARIANTS
attribute float vid;       // which crown variant a vertex belongs to
attribute float iVariant;  // which variant an instance wears
#endif
#ifdef HIDE_NEAR
attribute float hid;       // index of the house a vertex belongs to
uniform sampler2D uNearFlags;
#endif
varying vec3 vColor;
varying vec3 vWorld;
varying vec3 vHint;
varying float vHeight;
varying float vShade;
varying float vMat;
varying vec2 vRuv;
varying float vW;
uniform float uRise;
uniform float uDeep;
void main() {
  vec3 p = position;
  vec3 n = normal;
  vec2 uv2 = ruv / ${qo.toFixed(1)};
  vColor = color;
  #ifdef USE_INSTANCING
    p = (instanceMatrix * vec4(p, 1.0)).xyz;
    n = mat3(instanceMatrix) * n;
    uv2 *= vec2(length(instanceMatrix[0].xyz), length(instanceMatrix[2].xyz));   // a stretched run keeps its joints in metres
  #endif
  #ifdef USE_INSTANCING_COLOR
    vColor *= instanceColor.rgb;
  #endif
  // rising out of the plan: each house (or tree) grows up from its own ground, which stays on the draped plan
  #ifdef USE_INSTANCING
    float g0 = instanceMatrix[3][1];
  #else
    float g0 = p.y - max(height, 0.0);
  #endif
  if (uRise < 0.9999) p.y = g0 + (p.y - g0) * uRise;   // risen, the sum is left alone: its rounding put coplanar quads at odds
  // a wall's deep foot (negative height: how far under its plain foot, house-kit.js): down to the lowest ground the map may
  // drape there, hidden by the terrain where it is finer; with the depth cleared under the town it stays at the plain foot
  if (height < 0.0) p.y -= height * (1.0 - uDeep);
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorld = wp.xyz;
  vHint = mat3(modelMatrix) * n;
  vHeight = max(height, 0.0);
  vShade = shade;
  vMat = mat;
  vRuv = uv2;
  gl_Position = projectionMatrix * viewMatrix * wp;
  #ifdef VARIANTS
    if (abs(vid - iVariant) > 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);   // not this instance's crown: off screen
  #endif
  #ifdef HIDE_NEAR
    if (texelFetch(uNearFlags, ivec2(int(hid + 0.5), 0), 0).r > 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  #endif
  vW = gl_Position.w;
}`,m0=`
uniform float uMPerW;
uniform vec2 uHaze;
uniform float uFade;
uniform vec3 uSunDir;
uniform vec3 uHazeCol;
uniform vec3 uShadeMul;
uniform vec3 uEye;
varying vec3 vColor;
varying vec3 vWorld;
varying vec3 vHint;
varying float vHeight;
varying float vShade;
varying float vMat;
varying vec2 vRuv;
varying float vW;

float drift(vec3 q) {
  return sin(q.x * 0.045 + sin(q.z * 0.03) * 2.1) * 0.5
       + sin(q.z * 0.052 + q.y * 0.04 + 1.7) * 0.35
       + sin((q.x + q.z) * 0.11 + 0.6) * 0.15;
}
// step 10: a hash without sin: fract(sin(x) * 43758) of a large x (world metres times a few per metre run into the
// thousands) has no float precision left and turns into noise from pixel to pixel; the near plaster's trowel and
// mottling then broke up into dotted streaks (Mac step 9: "stippling"). This one stays exact at any coordinate here.
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// ---- the relief of a near roof ----------------------------------------------------------------------------
// Barrel tiles as a height field over the slope (t: x in tiles along the eave, y in courses up the slope), so the eye's
// ray can be marched into it: the rounds hide the channels behind them and every lower end stands out as an arc.
const float ROUND = ${Dn.toFixed(3)};
const float LIP = ${h0.toFixed(3)};
// which tile lies at t (its column and course), and where in it: q.x -0.5..0.5 across, q.y 0 at its lower end
vec2 tileAt(vec2 t, out vec2 q) {
  float c = floor(t.x + 0.5);
  float r1 = hash(vec2(c, 3.1));
  float y = t.y + 0.16 * (r1 - 0.5);                       // no two columns laid quite alike
  float r = floor(y);
  q = vec2(t.x - c, y - r);
  return vec2(c, r);
}
float tileHeight(vec2 t) {
  vec2 q; vec2 id = tileAt(t, q);
  vec3 k = vec3(hash(id + 1.3), hash(id + 8.9), hash(id + 23.1));
  // a chipped lower end: a bite out of one corner, the tile below shows through
  float bite = k.x > 0.90 ? 0.2 * smoothstep(0.26, 0.05, abs(q.x - 0.7 * (k.y - 0.5))) * (0.75 + 0.25 * sin(q.x * 23.0 + k.y * 40.0)) : 0.0;
  if (q.y < bite) { q.y += 1.0; k = k.yzx; }
  float x = q.x + 0.05 * (k.y - 0.5) * (1.0 - q.y);        // a tile lies a little askew
  float hw = mix(0.485, 0.425, q.y);                       // and narrows to its upper end
  float b = 1.0 - (x * x) / (hw * hw);
  return (b > 0.0 ? ROUND * sqrt(b) : 0.0) + LIP * (1.0 - q.y) - 0.022 * k.z;
}
// a crack: a kinked line across the tile, how near to it in tile units (1 = far)
float tileCrack(vec2 id, vec2 q) {
  float k = hash(id + 51.3);
  if (k < 0.86) return 1.0;
  float a = (hash(id + 2.9) - 0.5) * 2.2;
  float y0 = 0.25 + 0.5 * hash(id + 31.7);
  float bend = 0.09 * (vnoise(vec2(q.x * 5.0 + 3.0, k * 91.0)) - 0.5) + 0.018 * (vnoise(vec2(q.x * 17.0 + 3.0, k * 37.0)) - 0.5);
  float d = abs((q.y - y0 - a * q.x - 2.0 * bend) / sqrt(1.0 + a * a));
  float from = k > 0.94 ? -0.6 : -0.05;                     // some run right across, some in from one side
  return q.x * (hash(id + 77.0) > 0.5 ? 1.0 : -1.0) > from ? d : 1.0;
}
// where the ray that meets the slope at t0 lands on the tiles, and what is painted there. dir: tiles travelled per metre
// of depth; L: the sun, both in the slope's own frame; fw: tiles to a pixel; base: the roof's own wash
vec3 tileRelief(vec2 t0, vec2 dir, vec3 L, vec2 perM, vec2 fw, vec3 base) {
  const float DEEP = ROUND + LIP;
  const int STEPS = 18;
  float dz = DEEP / float(STEPS), z = DEEP;
  vec2 p = t0;
  float was = 1.0, graze = 1.0;                                       // how close the ray passed over a round before it landed
  for (int i = 0; i < STEPS; i++) {
    float over = z - tileHeight(p);
    if (over <= 0.0) break;
    if (over > was) graze = min(graze, was);
    was = over;
    z -= dz; p += dir * dz;
  }
  float lo = 0.0, hi = dz;                                            // and halve the last step to the surface
  for (int i = 0; i < 4; i++) {
    float m = 0.5 * (lo + hi);
    if (tileHeight(p - dir * m) >= z + m) lo = m; else hi = m;
  }
  p -= dir * lo; z += lo;
  float h0 = tileHeight(p);
  float cliff = smoothstep(0.008, 0.02, h0 - z);                      // on the cut face of a lower end, not on its back
  vec2 q; vec2 id = tileAt(p, q);
  vec3 k = vec3(hash(id + 13.7), hash(id + 29.3), hash(id + 44.9));

  // light on the round, in soft steps as a wash is laid
  float x2 = clamp(q.x / 0.47, -0.96, 0.96);
  vec3 nT = normalize(vec3(ROUND * x2 / (0.47 * ${Ue.toFixed(2)} * sqrt(1.0 - x2 * x2)), LIP * perM.y, 1.0));
  float lit = dot(nT, normalize(L));
  vec2 sd = L.xy * perM / L.z;
  float shadow = 0.0;
  for (int i = 1; i <= 5; i++) {
    float up = 0.03 * float(i);
    shadow = max(shadow, smoothstep(0.0, 0.03, tileHeight(p + sd * up) - max(h0, z) - up));
  }
  float depth = 1.0 - clamp(z / DEEP, 0.0, 1.0);                      // 0 on a crown, 1 down in a channel

  // the clay: each tile its own firing, from pale peach to brick red, with a mottle of its own
  vec3 clay = base;
  clay *= 0.98 + 0.26 * k.x;
  clay *= mix(vec3(1.08, 0.97, 0.86), vec3(1.05, 1.06, 1.02), k.y);
  float lay = 0.5 * (vnoise(id * vec2(0.23, 0.31) + 5.0) - 0.5);                         // they gather in patches: a repair, a bleached stretch
  k.z = clamp(k.z + lay, 0.0, 1.0);
  clay = mix(clay, clay * vec3(0.92, 0.72, 0.63), smoothstep(0.80, 0.92, k.z));          // about one in six, fired red
  clay = mix(clay, clay * vec3(1.08, 1.17, 1.24), smoothstep(0.20, 0.08, k.z));          // one in seven, bleached
  vec2 gq0 = q * vec2(${Ue.toFixed(2)}, ${Mn.toFixed(2)}) + id * 3.7;
  float mott = vnoise(gq0 * 9.0) * 0.6 + vnoise(gq0 * 23.0) * 0.4 - 0.5;
  clay *= 1.0 + 0.22 * mott;
  clay *= 1.0 - 0.16 * smoothstep(0.55, 1.0, q.y);                    // dirt washed down against the tile above

  float dark = 0.38 * (1.0 - smoothstep(0.30, 0.92, lit)) + 0.32 * shadow;
  vec3 c3 = clay * mix(vec3(1.0), vec3(0.58, 0.42, 0.36), clamp(dark * 1.7, 0.0, 1.0));
  c3 *= 1.0 + 0.16 * smoothstep(0.86, 0.99, lit) * (1.0 - shadow);     // the light on the round
  c3 = mix(c3, clay * vec3(0.30, 0.19, 0.15), 0.85 * smoothstep(0.62, 0.95, depth));   // the channel
  vec3 pen3 = vec3(0.075, 0.042, 0.028);
  float mPx = ${Ue.toFixed(2)} * fw.x;                                   // metres to a pixel
  float edge = 1.0 - smoothstep(0.6 * mPx, 1.9 * mPx, graze);        // just past the back of a round: its outline
  float penSee = smoothstep(5.0, 12.0, min(1.0 / fw.x, 1.4 / fw.y));
  c3 = mix(c3, pen3, mix(0.55, 0.88, penSee) * max(cliff, 0.85 * edge));   // the arc of each lower end, in ink
  float px = 1.0 / max(fw.x, fw.y);
  float cr = tileCrack(id, q);
  c3 = mix(c3, pen3, (0.45 + 0.3 * k.x) * smoothstep(16.0, 34.0, px) * (1.0 - smoothstep(0.25, 0.7 + 0.5 * k.y, cr * px)));
  return c3;
}
void main() {
  if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;

  vec3 fn = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  if (dot(fn, vHint) < 0.0) fn = -fn;
  bool leaf = abs(vMat - 4.0) < 0.5;
  // foliage is shaded round, from its stored (smooth, ball-shaped) normals, not by facet: a drawn crown, not a gem
  if (leaf) fn = normalize(vHint);

  float d = dot(fn, normalize(uSunDir));
  float s1 = smoothstep(-0.3, 0.1, d);       // the sun stands at 50 degrees: a wall that looks north or west is lit
  float s2 = smoothstep(0.15, 0.42, d);
  float unlit = 1.0 - mix(mix(0.0, 0.55, s1), 1.0, s2);
  if (leaf) unlit = 1.0 - smoothstep(-0.35, 0.55, d);       // one soft fall of light over each lobe

  vec3 col = vColor * (1.0 + ${Ms.toFixed(3)} * drift(vWorld));

  if (abs(vMat - 1.0) < 0.5) {
    // The roof field, drawn as the target's pen draws a near roof: every curved tile a little barrel, lit on its round
    // and darker into the joints, its lower end a scalloped arc, and a fine pen line along that arc and up every joint
    // (the course lines the target inks one by one). Tile to tile the clay varies. Everything fades with the size of
    // a course on screen, so a far roof is a calm wash.
    vec2 t = vRuv / vec2(${Ue.toFixed(2)}, ${Mn.toFixed(2)});
    // the true size of a tile on screen (gradient length, not |dx|+|dy|, which halves it on a slope seen at an angle)
    vec2 fw = max(vec2(length(vec2(dFdx(t.x), dFdy(t.x))), length(vec2(dFdx(t.y), dFdy(t.y)))), vec2(1e-5));
    float seeU = smoothstep(3.0, 8.0, 1.0 / fw.x);       // a tile's width, in pixels
    float seeV = smoothstep(3.0, 8.0, 1.0 / fw.y);       // a course, in pixels
    float inkSee = smoothstep(6.0, 12.0, min(1.0 / fw.x, 1.0 / fw.y));   // the pen only where a tile is a dozen pixels
    float fx = fract(t.x + 0.5) - 0.5;                    // 0 on the crown of a tile, +-0.5 between two
    float fy = fract(t.y);
    float lip = 0.08 + 0.2 * (1.0 - sqrt(max(0.0, 1.0 - 4.0 * fx * fx)));
    float dv = (fy - lip) / fw.y;                         // pixels above the lip line
    float dvUp = (fy + 1.0 - lip) / fw.y;                 // the same line of the course below, seen from the top of a cell
    float stroke = 1.0 - smoothstep(0.35, 1.15, min(abs(dv), abs(dvUp)));
    float under = smoothstep(-0.25, 0.0, fy - lip) * step(fy, lip);          // shadow under the lip
    float joint = 1.0 - smoothstep(0.35, 1.2, (0.5 - abs(fx)) / fw.x);      // between two columns
    float barrel = sqrt(max(0.0, 1.0 - 4.0 * fx * fx));                     // 1 on the crown, 0 in the joint
    float rise = smoothstep(0.0, 0.55, fy - lip) * (1.0 - smoothstep(0.55, 1.0, fy));   // the tile body between two lips
    vec2 cell = floor(vec2(t.x + 0.5, t.y - lip + 1.0));
    float tint = hash(cell) - 0.5;
    float tint2 = hash(cell + 17.3) - 0.5;
    float see = min(seeU, seeV);
    // Bart 12-21: more depth and more difference in the tiles: a rounder barrel, a deeper shadow under each lip, and
    // the clay varying tile to tile and in patches of a few metres (older, sun-bleached or newly laid tiles)
    float tilePatch = vnoise(vRuv * 0.35 + 7.0) - 0.5;
    col *= 1.0 + seeU * (0.26 * barrel - 0.12) + see * 0.24 * tint;
    col *= 1.0 + 0.16 * tilePatch;
    col *= 1.0 + see * 0.06 * rise * barrel;                                      // a glint on the round
    // the fired clay: some tiles a deeper red, some paler and yellower
    col *= mix(vec3(1.0), vec3(1.0 + 0.12 * tint2, 1.0 - 0.15 * tint2, 1.0 - 0.21 * tint2), see);
    col *= mix(vec3(1.0), vec3(1.0 + 0.06 * tilePatch, 1.0 - 0.05 * tilePatch, 1.0 - 0.12 * tilePatch), 1.0);
    col *= 1.0 - see * 0.4 * under;
    // the pen: dark sepia, a hair under a pixel and a half
    vec3 pen = col * vec3(0.30, 0.20, 0.15);
    col = mix(col, col * vec3(0.55, 0.40, 0.33), see * (1.0 - inkSee) * 0.7 * max(stroke, joint * 0.9));
    col = mix(col, pen, inkSee * 0.78 * stroke);
    // a slope seen at a sharp angle squeezes its courses under a pixel long before its columns: the joints up the
    // slope and the barrels then still show, by their own width on screen, and the squeezed courses leave their tone
    float seeJ = smoothstep(5.0, 10.0, 1.0 / fw.x);
    col = mix(col, pen, max(inkSee, seeJ * (1.0 - seeV)) * 0.62 * joint);
    col *= 1.0 - 0.07 * seeU * (1.0 - seeV);
    // step 9: past where a tile can show, a few strokes down the slope every third column, as the pen hatches a far
    // roof (a far slope at the end of the street read as a flat smear of colour)
    float t3 = t.x / 3.0;
    float fw3 = fw.x / 3.0;
    float see3 = smoothstep(2.5, 5.0, 1.0 / fw3) * (1.0 - seeU);
    float j3 = 1.0 - smoothstep(0.3, 1.0, (0.5 - abs(fract(t3 + 0.5) - 0.5)) / fw3);
    col = mix(col, col * vec3(0.70, 0.58, 0.52), see3 * 0.45 * j3);

    // Bart 12-21: near, real relief. The eye's ray is marched through the height field above, a second short march towards
    // the sun gives each round its cast shadow, and the clay, the cracks and the pen are drawn where the ray lands.
    float relief = smoothstep(5.5, 7.5, 1.0 / fw.x) * smoothstep(3.0, 4.5, 1.0 / fw.y);
    if (relief > 0.0) {
      vec3 N = normalize(vHint);
      vec3 Sv = normalize(vec3(0.0, 1.0, 0.0) - N * N.y);                // up the slope
      vec3 Eu = cross(Sv, N);                                            // along the eave, turned the way ruv runs
      if (dot(vec2(dot(Eu, dFdx(vWorld)), dot(Eu, dFdy(vWorld))), vec2(dFdx(vRuv.x), dFdy(vRuv.x))) < 0.0) Eu = -Eu;
      vec2 perM = 1.0 / vec2(${Ue.toFixed(2)}, ${Mn.toFixed(2)});
      vec3 V = normalize(vWorld - uEye);
      vec2 dir = vec2(dot(V, Eu), dot(V, Sv)) * perM / max(-dot(V, N), 0.2);   // tiles travelled per metre of depth
      vec3 sun = normalize(uSunDir);
      vec3 L = vec3(dot(sun, Eu), dot(sun, Sv), max(dot(sun, N), 0.25));
      vec3 base = vColor * (1.0 + ${Ms.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
      // two rays to a pixel, a quarter of a pixel either side of its middle: the arcs come out smooth. A tile over some
      // 50 pixels wide (close by, or on a Retina screen) is smooth enough with one
      vec2 off = 0.25 * dFdx(t) + 0.25 * dFdy(t);
      bool two = 1.0 / fw.x < 50.0;
      vec3 c3 = tileRelief(two ? t - off : t, dir, L, perM, fw, base);
      if (two) c3 = 0.5 * (c3 + tileRelief(t + off, dir, L, perM, fw, base));
      col = mix(col, c3, relief);
    }
  } else if (abs(vMat - 5.0) < 0.5) {
    // A run of cover tiles (ridge, hip, verge): only the joint between one cover and the next.
    float t = vRuv.y / ${f0.toFixed(2)};
    float fw = max(fwidth(t), 1e-5);
    float see = smoothstep(2.5, 6.0, 1.0 / fw);
    float f = fract(t);
    float joint = 1.0 - smoothstep(0.5, 1.5, min(f, 1.0 - f) / fw);
    // step 11: softer: a thin line and a little shade just below each overlap, not a dark band across the cap (along a hip
    // the bands read as a row of dark ticks on the Mac)
    float lap = 1.0 - smoothstep(0.0, 0.22, f);
    col = mix(col, col * vec3(0.80, 0.70, 0.64), see * (0.3 * lap + 0.4 * joint));
    col = mix(col, vec3(0.075, 0.042, 0.028), 0.7 * joint * smoothstep(12.0, 20.0, 1.0 / fw));   // 12-21: near, each overlap in ink, as on the tiles
    float kc = hash(vec2(floor(t), 7.3)), kd = hash(vec2(floor(t), 19.1));   // 12-21: each cover its own firing too
    col *= mix(vec3(1.0), (0.88 + 0.22 * kc) * mix(vec3(1.05, 0.93, 0.86), vec3(1.0, 1.04, 1.08), kd), see);
  }

  if (abs(vMat - 7.0) < 0.5) {
    // A painted window (far houses): ruv is 0..1 across and up it. A stone frame round a dark opening that is
    // deepest under its head, a pen line round the frame and round the glass, and, once the window is a dozen pixels
    // tall, a mullion and a transom. Every line drawn with screen derivatives, so it holds at any size.
    vec2 q = vRuv;
    vec2 fwq = max(fwidth(q), vec2(1e-5));
    float wpx = 1.0 / fwq.y;                                 // the window's height on screen, in pixels
    vec2 e = min(q, 1.0 - q);                                // distance to the window's edge, 0..0.5
    vec2 fr = vec2(0.13, 0.09);                              // the frame's width, as a share of the window
    float inFrame = 1.0 - (1.0 - step(e.x, fr.x)) * (1.0 - step(e.y, fr.y));
    float see = smoothstep(4.0, 9.0, wpx);
    vec3 frameCol = vec3(0.80, 0.70, 0.54);
    vec3 glass = col * mix(0.62, 1.05, smoothstep(0.1, 0.85, 1.0 - q.y));   // dark under the head, lighter at the sill
    col = mix(col, mix(glass, frameCol, inFrame), see);
    // pen: round the outside, and round the glass
    vec2 dOut = e / fwq;                                     // pixels to the outer edge
    vec2 dIn = abs(e - fr) / fwq;                            // pixels to the frame's inner edge
    float penOut = 1.0 - smoothstep(0.4, 1.3, min(dOut.x, dOut.y));
    float inner = (1.0 - smoothstep(0.4, 1.1, min(mix(1e3, dIn.x, step(fr.y, e.y)), mix(1e3, dIn.y, step(fr.x, e.x)))));
    float bars = smoothstep(10.0, 18.0, wpx) * (1.0 - inFrame) * (1.0 - smoothstep(0.35, 1.0, min(abs(q.x - 0.5) / fwq.x, abs(q.y - 0.62) / fwq.y)));
    vec3 pen = vec3(0.16, 0.10, 0.07);
    col = mix(col, pen, smoothstep(2.5, 5.0, wpx) * 0.85 * penOut);
    col = mix(col, pen, see * 0.7 * max(inner, bars));
  }

  if (abs(vMat - 11.0) < 0.5) {
    // a peristyle garden (house-kit.js): ruv in metres from the bed's middle. Gravel paths cross at a round basin; the
    // four beds between are a wash of mixed greens with darker clumps, edged with low clipped box; the pen along
    // every path edge and round the basin. Lines sized with screen derivatives.
    vec2 m = vRuv;
    float pathW = 0.55;
    float onPath = max(1.0 - step(pathW, abs(m.x)), 1.0 - step(pathW, abs(m.y)));
    float r = length(m);
    float basin = 1.0 - step(0.85, r), rim = step(0.85, r) * (1.0 - step(1.15, r));
    vec3 gravel = vec3(0.86, 0.79, 0.64);
    vec3 water = vec3(0.55, 0.66, 0.70);
    float clump = vnoise(m * 0.55) * 0.65 + vnoise(m * 1.9 + 4.0) * 0.35;
    vec3 bed = col * mix(0.9, 1.07, clump);
    bed = mix(bed, col * vec3(0.74, 0.84, 0.64), 0.7 * smoothstep(0.7, 0.82, vnoise(m * 1.4 + 9.0)));   // a few darker plants in the bed
    float edgeD = min(abs(abs(m.x) - pathW), abs(abs(m.y) - pathW));
    float hedge = (1.0 - onPath) * (1.0 - smoothstep(0.0, 0.3, min(abs(m.x) - pathW, abs(m.y) - pathW)));
    bed = mix(bed, col * vec3(0.58, 0.70, 0.47), 0.8 * hedge);
    vec3 g = mix(bed, gravel, max(onPath, rim));
    g = mix(g, water, basin);
    float fwm = max(length(fwidth(m)), 1e-4);
    float pen = (1.0 - smoothstep(0.4, 1.2, edgeD / fwm)) * (1.0 - step(1.15, r) * 0.0) * (1.0 - basin);
    pen = max(pen, 1.0 - smoothstep(0.4, 1.2, min(abs(r - 0.85), abs(r - 1.15)) / fwm));
    col = mix(g, vec3(0.25, 0.22, 0.14), 0.6 * pen * (1.0 - smoothstep(60.0, 160.0, uMPerW > 0.0 ? vW * uMPerW : 1e4)));
  }

  if (vMat > 8.5 && vMat < 10.5) {
    // the far town's blocks (far-roofs.js): the pen round each face, a hair wide, fading as a face gets small
    vec3 b = abs(vMat - 9.0) < 0.5 ? vec3(min(vRuv.x, 1.0 - vRuv.x), min(vRuv.y, 1.0 - vRuv.y), 1e3) : vec3(vRuv, 1.0 - vRuv.x - vRuv.y);
    vec3 fwb = max(fwidth(b), vec3(1e-5));
    vec3 dpx = b / fwb;
    float pe = 1.0 - smoothstep(0.3, 1.0, min(dpx.x, min(dpx.y, dpx.z)));
    float big = smoothstep(2.5, 7.0, 1.0 / max(fwb.x, fwb.y));
    col = mix(col, col * vec3(0.42, 0.33, 0.27), 0.75 * pe * big);
  }

  col *= 1.0 - ${c0.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
  bool band = abs(vMat - 6.0) < 0.5;
  bool wall = (vMat < 0.5 || band || abs(vMat - 9.0) < 0.5) && abs(fn.y) < 0.5;
  float dist = uMPerW > 0.0 ? vW * uMPerW : 1e4;
  // step 10: the wall's direction from its stored normal, not the screen-derivative one: that one jitters by a few
  // thousandths from pixel to pixel, which times world coordinates of hundreds of metres moved the position along the
  // wall by up to a metre, and every pattern laid along it (trowel, damp, streaks, cracks, hatching) broke into specks
  vec2 tgW = normalize(vec2(-vHint.z, vHint.x) + 1e-5);
  float alongW = dot(vWorld.xz, tgW);
  if (wall) {
    // walls: a darker foot where the street's dirt splashes, and near, light mottling of old plaster
    col *= 1.0 - 0.13 * (1.0 - smoothstep(0.05, 0.75, vHeight));
    // step 8: the damp of the street rises up the foot of the wall as a weathered band, its top edge ragged and its
    // pigment pooled along that edge, and rain has left faint streaks down the plaster (world-anchored, fading by 220 m)
    float wx = 1.0 - smoothstep(120.0, 220.0, dist);
    float dampTop = 0.85 + 0.45 * vnoise(vec2(alongW * 0.55, 3.7)) + 0.2 * vnoise(vec2(alongW * 2.1, 9.1));
    float damp = 1.0 - smoothstep(dampTop - 0.18, dampTop + 0.05, vHeight);
    float dampEdge = smoothstep(dampTop - 0.22, dampTop - 0.04, vHeight) * damp;
    col = mix(col, col * vec3(0.87, 0.80, 0.68), wx * (0.55 * damp + 0.35 * dampEdge));
    float streak = smoothstep(0.66, 0.9, vnoise(vec2(alongW * 2.6, vWorld.y * 0.09 + 1.3))) * smoothstep(0.8, 2.5, vHeight);
    col *= 1.0 - wx * 0.075 * streak * (0.6 + 0.4 * vnoise(vec2(alongW * 7.0, vWorld.y * 0.6)));
    float near = 1.0 - smoothstep(60.0, 140.0, dist);
    vec3 q = vWorld * 0.9;
    float m = sin(q.x * 1.7 + sin(q.y * 2.3 + q.z * 1.1) * 1.6) * sin(q.z * 1.9 + q.y * 1.3 + sin(q.x * 0.7) * 2.0)
            + 0.5 * sin((q.x - q.z) * 4.1 + q.y * 3.3);
    col *= 1.0 + near * 0.035 * m;
    float mid = 1.0 - smoothstep(180.0, 420.0, dist);
    vec3 r = vWorld * 0.31;
    float bloom0 = sin(r.x * 1.3 + sin(r.y * 1.9 + r.z * 0.8) * 1.7 + 0.4) * sin(r.z * 1.1 + r.y * 1.7 + sin(r.x * 0.9) * 1.9 + 1.1);
    bloom0 += 0.25 * (1.0 - smoothstep(0.0, 5.0, vHeight)) + 0.22 * (vnoise(vec2(alongW, vWorld.y) * 0.9) - 0.5);
    // step 8: a wash with an edge: the ochre lies in patches (the rest of the wall stays paper-pale, as the target's), and
    // its pigment pools in a darker rim where the patch dried
    float bloom = smoothstep(0.12, 0.34, bloom0);
    float rim = bloom * (1.0 - smoothstep(0.34, 0.5, bloom0));
    col = mix(col, col * vec3(0.96, 0.88, 0.74), mid * 0.36 * bloom);   // step 10: a lighter wash (0.5: the walls read golden, Astra)
    col *= 1.0 - mid * 0.05 * rim;
    // and close in, a fine trowel texture of the plaster itself
    vec2 wq = vec2(alongW, vWorld.y);
    float trowel = vnoise(wq * vec2(2.2, 3.1) + 11.0) * 0.6 + vnoise(wq * 7.5) * 0.4;
    col *= 1.0 + (1.0 - smoothstep(40.0, 110.0, dist)) * 0.1 * (trowel - 0.5);
  }
  // warm shade: the unlit side and the painted shadows lean to ochre and lose some light; a wall turned from the
  // sun goes a warm ochre a step darker, as the shade sides of the target's houses do
  float sh = clamp(max(unlit, vShade * 0.9), 0.0, 1.0);
  col *= mix(vec3(1.0), wall ? vec3(0.95, 0.9, 0.82) : uShadeMul, wall ? sh * 0.75 : sh);   // step 8: a lighter shade side (the target's walls stay paper-pale, Astra: excess yellow)
  if (wall) {
    // pen hatching: fine diagonal strokes, world-anchored along the wall, only while a stroke is a few pixels from the
    // next (it fades out before it would turn to a grey mush). Under every eave a dense band of it (the shadow of the
    // overhang, as the target's pen lays it), and on walls in shade, in patches, as a hand hatches.
    vec2 tg = tgW;
    float along = dot(vWorld.xz, tg);
    // the strokes keep a pen's spacing on screen: two octaves of spacing in metres, blended by distance, so a
    // near wall and one 150 m off are hatched alike (a few pixels apart), and it all goes past 260 m
    float lvl = log2(max(dist, 8.0) / 16.0);
    float l0 = floor(lvl), lf = fract(lvl);
    float hatchAt[2];
    for (int k = 0; k < 2; k++) {
      float sp = 0.1 * exp2(l0 + float(k));   // 12-21: wider apart, a pen's strokes rather than a grain
      float hc = (along + vWorld.y) / sp;
      float hw = max(fwidth(hc), 1e-5);
      // step 7: whole strokes, no random breaks (they read as loose dots of dirt), and where the strokes crowd under
      // 3.5 px apart they give way to their own average tone instead of breaking up into a speckle
      float st = 1.0 - smoothstep(0.35, 1.1, (0.5 - abs(fract(hc) - 0.5)) / hw);
      float tone = clamp(0.5 * hw, 0.0, 0.14);
      hatchAt[k] = mix(tone, st, smoothstep(4.0, 6.0, 1.0 / hw)) * smoothstep(2.0, 4.0, 1.0 / hw);   // 12-21: no strokes under 4 px apart: they broke into dots
    }
    float strokes = mix(hatchAt[0], hatchAt[1], smoothstep(0.0, 1.0, lf)) * (1.0 - smoothstep(180.0, 260.0, dist));
    vec3 z = vWorld * 0.22;
    float zone = mix(0.6, 1.0, smoothstep(0.0, 0.5, sin(z.x * 1.7 + z.y * 0.9 + sin(z.z * 1.3) * 2.0) * sin(z.z * 1.5 - z.y * 0.7 + 0.8)));
    // only on plaster (a pale colour): tile covers and eave pieces stand upright too, and a pen pattern on terracotta
    // read as dirt (step 7)
    float plasterish = smoothstep(0.32, 0.42, vColor.b);   // plaster b >= 0.45 (linear), terracotta <= 0.26
    // 12-21: the open shaded wall is left to the wash (strokes over it read as grain or rain); the pen hatches only under eaves
    // step 10: on an open wall in shade only in a few patches (zone), lighter: once the wall's direction stopped jittering
    // (tgW) the strokes came out whole, and over a whole wall they read ruled
    float hatch = band ? 0.0 : strokes * 0.2 * smoothstep(0.86, 0.98, zone) * smoothstep(0.4, 0.8, sh) * plasterish;
    if (band) {
      // step 10: under the eave a soft wash that deepens towards the roof, and over it a few long strokes of the pen, all one
      // way and a good 9 px apart, each its own length (the dense band of strokes broke up into a row of dots, Mac step 9)
      col *= mix(vec3(1.0), vec3(0.88, 0.81, 0.71), plasterish);
      float bsp = 0.5 * exp2(floor(log2(max(dist, 8.0) / 16.0)));
      float bc = (along * 0.8 + vWorld.y) / bsp;
      float bw = max(fwidth(bc), 1e-5);
      float bpx = (0.5 - abs(fract(bc) - 0.5)) / bw;                  // pixels to the stroke's middle
      float bline = 1.0 - smoothstep(0.7, 1.6, bpx);                   // a stroke a good 2 px wide: whole, never a row of dots
      float keep = step(0.45, hash(vec2(floor(bc + 0.5), 5.7)));       // one stroke in two, at random
      float bsee = smoothstep(14.0, 20.0, 1.0 / bw) * (1.0 - smoothstep(90.0, 160.0, dist));
      col = mix(col, col * vec3(0.62, 0.52, 0.42), 0.22 * bline * keep * bsee * plasterish);
    }
    col = mix(col, col * vec3(0.34, 0.25, 0.18), 0.85 * hatch);
    // near: the odd crack in old plaster. Step 10: a crack is a short pen stroke of three kinked segments (a metre or so),
    // one in a few cells of 3.5 m, drawn by its distance on screen, so it is a continuous line and never a loop of dots
    // (contour lines of noise broke up into dotted loops, Mac step 9)
    float crackSee = 1.0 - smoothstep(35.0, 70.0, dist);
    if (crackSee > 0.0 && !band && plasterish > 0.5) {
      vec2 wp2 = vec2(along, vWorld.y);
      vec2 cell = floor(wp2 / 3.5);
      float hc = hash(cell + 41.7);
      if (hc < 0.16) {
        vec2 p0 = (cell + vec2(0.3, 0.45) + 0.4 * vec2(hash(cell + 3.1), hash(cell + 8.2))) * 3.5;
        float dmin = 1e3;
        float ang = -1.35 + 0.9 * (hash(cell + 1.9) - 0.5);
        for (int k = 0; k < 3; k++) {
          float fk = float(k);
          float a = ang + 1.1 * (hash(cell + fk * 7.3 + 2.0) - 0.5);
          vec2 p1 = p0 + vec2(cos(a), sin(a)) * (0.25 + 0.2 * hash(cell + fk * 5.1 + 9.0));
          vec2 pa = wp2 - p0, ba = p1 - p0;
          float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
          dmin = min(dmin, length(pa - ba * h));
          p0 = p1;
        }
        float px = dmin / max(length(fwidth(wp2)) * 0.7071, 1e-5);
        float crack = 1.0 - smoothstep(0.35, 0.95, px);
        col = mix(col, col * vec3(0.6, 0.5, 0.4), crackSee * crack * 0.6 * (1.0 - smoothstep(0.25, 0.5, sh)));
      }
    }
  }

  if (leaf) {
    // step 11: near, the leaves in small clumps: a two-scale noise anchored in the world, lighter on a clump's crown and
    // deeper in the hollows between, fading out by 90 m (a far crown is a wash)
    float lsee = 1.0 - smoothstep(45.0, 90.0, dist);
    if (lsee > 0.0) {
      vec2 lq = vWorld.xz * 3.2 + vWorld.y * vec2(2.4, -1.9);
      float cl = vnoise(lq) * 0.6 + vnoise(lq * 2.3 + 3.1) * 0.4;
      col *= 1.0 + lsee * (0.2 * (cl - 0.5) - 0.14 * smoothstep(0.62, 0.85, 1.0 - cl));
    }
    // the pen goes round the crown where it turns away from the eye: an outline on the silhouette (and where one lobe
    // stands in front of another), never strokes across the leaves. Near only; far a crown is a wash.
    float facing = abs(dot(fn, normalize(uEye - vWorld)));
    float rimSee = 1.0 - smoothstep(120.0, 260.0, dist);
    // step 12: a leafy edge, as the target's pen draws a crown: where the crown turns away from the eye a world-anchored
    // noise of two scales decides where it ends (the fragments beyond are gone), so the silhouette is a run of small
    // tufts and notches instead of a smooth dome (Astra: trees 3.8, "polygonal vegetation"), and the pen follows that
    // ragged edge just inside it. Fades out with the outline, so a far crown keeps its plain shape.
    vec3 lw = vWorld * 1.25;
    float tuft = vnoise(lw.xz + lw.y * vec2(1.7, -1.3)) * 0.62 + vnoise(lw.xz * 2.7 + lw.y * vec2(-2.1, 1.9) + 5.3) * 0.38;
    float edge = (0.04 + 0.26 * smoothstep(0.3, 0.8, tuft)) * rimSee;
    if (facing < edge) discard;
    // the pen: a line about 1.5 px wide along that edge (by the facing's change per pixel), a softer shade inside it
    float fwf = max(fwidth(facing), 1e-3);
    float pen = 1.0 - smoothstep(edge + 1.0 * fwf, edge + 2.4 * fwf, facing);
    float rim = 1.0 - smoothstep(edge + 0.04, edge + 0.2, facing);
    col = mix(col, col * 0.82, 0.6 * rim * rimSee);
    col = mix(col, vec3(0.13, 0.11, 0.06), 0.85 * pen * rimSee);
  }

  // step 8: watercolour granulation: pigment settles in the pits of the paper as fine specks, more of it in a darker
  // wash; world-anchored on the face's own plane, and only while a granule is a couple of pixels (far it is a calm tone)
  if (!leaf && !wall) {   // step 10: not on walls: near, its specks read as stipple on the plaster (Mac step 9)
    vec2 gq = abs(fn.y) > 0.5 ? vWorld.xz : vec2(alongW, vWorld.y);
    vec2 gc = gq * 22.0;
    float gsee = smoothstep(1.2, 2.6, 1.0 / max(length(fwidth(gc)), 1e-5));
    float gr = vnoise(gc) * 0.6 + vnoise(gc * 0.37 + 5.1) * 0.4;
    float darkness = 1.0 - dot(col, vec3(0.3, 0.5, 0.2));
    col *= 1.0 - gsee * smoothstep(0.52, 0.85, gr) * (0.035 + 0.11 * darkness);
  }

  float haze = uMPerW > 0.0 ? smoothstep(uHaze.x, uHaze.y, vW * uMPerW) : 0.0;
  col = mix(col, uHazeCol, haze * 0.85);
  // and the paper itself: a fine tooth and a softer cloud, fixed to the sheet (the screen), as a painting's paper is
  vec2 sp = gl_FragCoord.xy;
  col *= 1.0 + 0.012 * (vnoise(sp * 0.4) - 0.5) + 0.025 * (vnoise(sp * 0.06 + 11.0) - 0.5);   // step 10: a finer tooth (0.03 read as stipple)

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;function Co(e=vo(),t={}){const a=new Oo({uniforms:e,vertexShader:p0,fragmentShader:m0,vertexColors:!0,side:No,transparent:!1,depthWrite:!0,depthTest:!0});return a.defines={},t.variants&&(a.defines.VARIANTS=""),t.hideNear&&(a.defines.HIDE_NEAR=""),a}const ks=19,zs=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],g0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],v0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function Ho(e=0){const t=[],a=[],r=[],i=[];let s=0;const d=(m,u,f,g,h=1,v=null)=>{let p=g0(zs(u,m),zs(f,m)),[c,y,b]=v??[[0,0],[0,0],[0,0]];const S=v0(p,g)<0;S&&([u,f]=[f,u],[y,b]=[b,y],p=p.map(E=>-E));const k=Math.hypot(...p);if(k<1e-12)return;let[P,$,G]=Array.isArray(h)?h:[h,h,h];S&&([$,G]=[G,$]);for(const[E,I,C]of[[m,c,P],[u,y,$],[f,b,G]])t.push(E[0],E[1],E[2]),a.push(p[0]/k,p[1]/k,p[2]/k),r.push(C,C,C),i.push(I[0],I[1]);s++};return{tri:d,quad:(m,u,f,g,h,v=1,p=null)=>{d(m,u,f,h,v,p&&[p[0],p[1],p[2]]),d(m,f,g,h,v,p&&[p[0],p[2],p[3]])},finish:()=>{const m=new Ye,u=t.length/3;return m.setAttribute("position",new Wt(new Float32Array(t),3)),m.setAttribute("normal",new Wt(new Float32Array(a),3)),m.setAttribute("color",new Wt(new Float32Array(r),3)),m.setAttribute("height",new Wt(new Float32Array(u).fill(10),1)),m.setAttribute("mat",new Wt(new Float32Array(u).fill(e),1)),m.setAttribute("ruv",new Wt(new Float32Array(i),2)),m.userData.triangles=s,m},count:()=>s}}function Be(e,t,a,r,i,s){e.push(a[0],a[1],a[2],0,r[0],r[1],r[2],0,i[0],i[1],i[2],0,t[0],t[1],t[2],1,s.r,s.g,s.b)}function po(e,t,a,r=256){let i=null;const s=new ao;s.name=`piece-${a}`;const d=n=>{i&&(s.remove(i),i.dispose()),i=new ta(e,t,n),i.instanceColor=new ea(new Float32Array(n*3),3),i.frustumCulled=!1,i.name=a,i.count=0,s.add(i)};return d(r),{object:s,get mesh(){return i},get count(){return i.count},triangles:()=>i.count*(e.userData.triangles??0),fill(n){let l=0;for(const g of n)l+=g.length/ks;l>i.instanceMatrix.count&&d(Math.ceil(l*1.3));const m=i.instanceMatrix.array,u=i.instanceColor.array;let f=0;for(const g of n)for(let h=0;h<g.length;h+=ks,f++){for(let v=0;v<16;v++)m[f*16+v]=g[h+v];u[f*3]=g[h+16],u[f*3+1]=g[h+17],u[f*3+2]=g[h+18]}i.count=l,i.visible=l>0,i.instanceMatrix.needsUpdate=!0,i.instanceColor.needsUpdate=!0},dispose(){i.dispose(),e.dispose()}}}const tn=.15,kn=.17,ia=(e,t)=>Array.from({length:t+1},(a,r)=>{const i=Math.PI*(1-r/t);return[Math.cos(i)*e,Math.sin(i)*e]});function y0(){const e=Ho(Et.plaster),t=Dn+.004,a=-.1,r=.08,i=ia(1,4).map(([n,l])=>[n*Ue*.47,l*Dn-t]);for(let n=0;n<4;n++){const[l,m]=[i[n],i[n+1]],u=[(l[0]+m[0])/2,(l[1]+m[1])/2+t,0];e.quad([l[0],l[1],a],[m[0],m[1],a],[m[0],m[1],r],[l[0],l[1],r],u,1)}const s=[0,-t+.012,r];for(let n=0;n<4;n++)e.tri(s,[i[n][0],i[n][1],r],[i[n+1][0],i[n+1][1],r],[0,0,1],[.12,n===0?.3:.38,n===3?.3:.38]);const d=Ue/2;return e.quad([-d,-t,r+.01],[d,-t,r+.01],[d,-.004,-.06],[-d,-.004,-.06],[0,1,1],.6),e.finish()}function b0(){const e=Ho(Et.cover),t=ia(1,4);for(let a=0;a<4;a++){const[r,i]=[t[a],t[a+1]],s=[(r[0]+i[0])/2,(r[1]+i[1])/2,0];e.quad([r[0],r[1],0],[i[0],i[1],0],[i[0],i[1],1],[r[0],r[1],1],s,1,[[0,0],[0,0],[0,qo],[0,qo]])}for(const[a,r]of[[0,-1],[1,1]])for(let i=1;i<4;i++)e.tri([t[0][0],t[0][1],a],[t[i][0],t[i][1],a],[t[i+1][0],t[i+1][1],a],[0,0,r],.9);return e.finish()}function x0(){const e=Ho(Et.plaster),t=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],a=.06,r=.01;for(let i=0;i<t.length-1;i++){e.tri([0,0,a],[t[i][0],t[i][1],a],[t[i+1][0],t[i+1][1],a],[0,0,1],1);const s=[(t[i][0]+t[i+1][0])/2,(t[i][1]+t[i+1][1])/2-.12,0];e.quad([t[i][0],t[i][1],r],[t[i+1][0],t[i+1][1],r],[t[i+1][0],t[i+1][1],a],[t[i][0],t[i][1],a],s,.85)}return e.tri([t[0][0],0,r],[t[3][0],t[3][1],r],[t[6][0],0,r],[0,0,-1],.8),e.tri([t[1][0],t[1][1],r],[t[3][0],t[3][1],r],[t[5][0],t[5][1],r],[0,0,-1],.8),e.finish()}const zo=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Ao=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],en=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ln=e=>{const t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function on(e,t,a){const r=zo(t,e),i=Math.hypot(...r)||1,s=[r[0]/i,r[1]/i,r[2]/i],d=zo(a,e),n=en(d,s),l=ln([d[0]-s[0]*n,d[1]-s[1]*n,d[2]-s[2]*n]);let m=Ao(s,l);return m[1]<0&&(m=m.map(u=>-u)),{e:s,f:l,n:m,len:i,uv:u=>{const f=zo(u,e);return[en(f,s)-i/2,en(f,l)]}}}const w0=e=>e<.5?0:2*Math.floor((e/2-.16)/Ue)+1;function M0(e,t,a,r,i,s=null,d=i){const n=on(t,a,r),l=w0(n.len),m=n.f.map(p=>-p),u=n.n,f=Ao(u,m),g=[0,1,0],h=ln([n.e[0],0,n.e[2]]);let v=Ao(h,g);en(v,m)<0&&(v=v.map(p=>-p));for(let p=-(l-1)/2;p<=(l-1)/2;p++){const c=n.len/2+p*Ue,y=[t[0]+n.e[0]*c,t[1]+n.e[1]*c,t[2]+n.e[2]*c];Be(e,y,f,u,m,i),s&&Be(s,[y[0]+u[0]*.02,y[1]+u[1]*.02,y[2]+u[2]*.02],Ao(g,v),g,v,d)}return l}function k0(e,t,a,r,i=tn){const s=Math.hypot(...zo(a,t));if(s<.3)return;const d=.8*i/s,n=zo(a,t);t=[t[0]-n[0]*d,t[1]-n[1]*d,t[2]-n[2]*d],a=[a[0]+n[0]*d,a[1]+n[1]*d,a[2]+n[2]*d];const l=zo(a,t);let m=Ao([0,1,0],l);Math.hypot(...m)<1e-6&&(m=[1,0,0]),m=ln(m);const u=ln(Ao(l,m)),f=.25*i;Be(e,[t[0]-u[0]*f,t[1]-u[1]*f,t[2]-u[2]*f],m.map(g=>g*i),u.map(g=>g*i),l,r)}function z0(){const e=Ho(Et.timber),t=.5,a=[[[-t,-t,t],[t,-t,t],[t,t,t],[-t,t,t],[0,0,1],1],[[-t,-t,-t],[t,-t,-t],[t,t,-t],[-t,t,-t],[0,0,-1],1],[[t,-t,-t],[t,-t,t],[t,t,t],[t,t,-t],[1,0,0],1],[[-t,-t,-t],[-t,-t,t],[-t,t,t],[-t,t,-t],[-1,0,0],1],[[-t,t,-t],[t,t,-t],[t,t,t],[-t,t,t],[0,1,0],1.04],[[-t,-t,-t],[t,-t,-t],[t,-t,t],[-t,-t,t],[0,-1,0],.78]];for(const[r,i,s,d,n,l]of a)e.quad(r,i,s,d,n,l);return e.finish()}const cn=[0,1,0],Je=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],Un=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function ke(e,t,a,r,i,s,d,n,l){Be(e,t.at(a,r,i),Je(t.dir,s),Je(cn,d),Je(t.out,n),l)}function ho(e,t,a,r,i,s){const d=t.at(a[0],a[1],a[2]),n=t.at(r[0],r[1],r[2]),l=[n[0]-d[0],n[1]-d[1],n[2]-d[2]],m=Math.hypot(...l);if(m<1e-6)return;let u=Un(l,Math.abs(l[1])/m>.99?t.out:cn);const f=Math.hypot(...u)||1;u=Je(u,i/f);let g=Un(u,l);const h=Math.hypot(...g)||1;g=Je(g,i/h),Be(e,[(d[0]+n[0])/2,(d[1]+n[1])/2,(d[2]+n[2])/2],l,g,u,s)}const Pe={w:.36,h:1.15,t:.04},As=[0,20,150,168];function A0(e,t,a,r,i,s,d,n){const l=d*Math.PI/180,m=-s*Math.cos(l),u=Math.sin(l),f=[a+s*i,.03],g=f[0]+m*Pe.w/2,h=f[1]+u*Pe.w/2,v=[t.dir[0]*m+t.out[0]*u,0,t.dir[2]*m+t.out[2]*u];let p=Un(v,cn);p[0]*t.out[0]+p[2]*t.out[2]<0&&(p=Je(p,-1)),Be(e,t.at(g,r+Pe.h/2,h),Je(v,Pe.w),Je(cn,Pe.h),Je(p,Pe.t),n);const c=[];for(const b of[.22,.78]){const S=r+Pe.h*b,k=P=>{const $=t.at(f[0]+m*Pe.w*P,S,f[1]+u*Pe.w*P);return[$[0]+p[0]*.03,$[1],$[2]+p[2]*.03]};c.push([k(.08),k(.92)])}const y=b=>{const S=t.at(f[0]+m*Pe.w*.5,b,f[1]+u*Pe.w*.5);return[S[0]+p[0]*.03,S[1],S[2]+p[2]*.03]};return c.push([y(r+.04),y(r+Pe.h-.04)]),c}function S0(e,t,a,r,i,s,d,n,l){const u=i+.14,f=r-a,g=(a+r)/2,h=[],v=f>3.6,p=v?.13:.08,c=v?.12:.08,y=v?.085:.05;ke(e,t,g,i+.14/2+.02,s/2,f,.1,s,n);const b=v?Math.max(5,Math.round(f/.9)+1):f>2.8?4:3;for(let E=0;E<b;E++)ke(e,t,a+.12+(f-.24)*E/(b-1),i-.05,(s+.12)/2,.12,.14,s+.12,l);v&&ke(e,t,g,i-.02,s+.02,f+.1,.2,.1,l);const S=s-.05,k=v?Math.max(3,Math.round(f/1.25)):0,P=v?Array.from({length:k+1},(E,I)=>a+.06+(f-.12)*I/k):f>2.6?[a+.05,g,r-.05]:[a+.05,r-.05];for(const E of P)ke(e,t,E,u+d/2+(v?.06:0),S,p,d+(v?.12:0),p,n);for(const E of[a+.05,r-.05])ke(e,t,E,u+d/2,.05,p,d,p,l);for(const[E,I]of[[u+d,c],[u+.12,v?.09:.06]]){ke(e,t,g,E,S,f,I,v?.11:.08,n);for(const C of[a+.05,r-.05])ke(e,t,C,E,s/2,.07,I,s,l)}const $=u+.15,G=u+d-.04;for(let E=0;E<P.length-1;E++){const[I,C]=[P[E]+p/2,P[E+1]-p/2];ho(e,t,[I,$,S],[C,G,S],y,n),ho(e,t,[I,G,S],[C,$,S],y,n),v||h.push([t.at(I,$,S+.04),t.at(C,G,S+.04)],[t.at(I,G,S+.04),t.at(C,$,S+.04)])}for(const E of[a+.05,r-.05])ho(e,t,[E,$,.08],[E,G,S-.04],y,l),ho(e,t,[E,G,.08],[E,$,S-.04],y,l);if(v){const E=P.filter((I,C)=>C===0||C===P.length-1||C%2===0);for(const I of E){const C=Math.min(Math.max(I,a+.25),r-.25);ke(e,t,C,i-.55,.05,.16,.95,.1,l),ho(e,t,[C,i-.92,.1],[C,i-.1,s*.78],.11,l),ho(e,t,[C,i-.13,.08],[C,i-.13,s*.85],.1,l)}}else for(const E of[a+.3,r-.3])ho(e,t,[E,i-.8,.04],[E,i-.1,s*.82],.1,l);return h}const Bn=1e-9,Ss=e=>{let t=0;for(let a=0;a<e.length;a++){const r=e[a],i=e[(a+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t};function E0(e){let t=e.map(n=>[n[0],n[1]]),a=e.map((n,l)=>l),r=e.map((n,l)=>l);if(Ss(t)<0){const n=t.length;t=t.slice().reverse(),a=t.map((l,m)=>(2*n-2-m)%n),r=r.slice().reverse()}const i=[],s=[{pts:t,src:a,vid:r}];let d=0;for(;s.length&&d++<40;){const n=s.pop(),l=n.pts.length;if(l<3)continue;let m=-1;for(let c=0;c<l&&m<0;c++){const y=n.pts[(c+l-1)%l],b=n.pts[c],S=n.pts[(c+1)%l],k=[b[0]-y[0],b[1]-y[1]],P=[S[0]-b[0],S[1]-b[1]],$=Math.hypot(...k)*Math.hypot(...P);$>Bn&&(k[0]*P[1]-k[1]*P[0])/$<-.1&&(m=c)}if(m<0||l<4){i.push(n);continue}const u=n.pts[m],f=n.pts[(m+l-1)%l],g=[u[0]-f[0],u[1]-f[1]];let h=null;for(let c=0;c<l;c++){if(c===m||c===(m+l-1)%l)continue;const y=n.pts[c],b=n.pts[(c+1)%l],S=[b[0]-y[0],b[1]-y[1]],k=g[0]*S[1]-g[1]*S[0];if(Math.abs(k)<Bn)continue;const P=((y[0]-u[0])*S[1]-(y[1]-u[1])*S[0])/k,$=((y[0]-u[0])*g[1]-(y[1]-u[1])*g[0])/k;P>1e-6&&$>=-1e-6&&$<=1+1e-6&&(!h||P<h.t)&&(h={t:P,m:c,s:$,at:[u[0]+g[0]*P,u[1]+g[1]*P]})}if(!h){i.push(n);continue}const v={pts:[],src:[],vid:[]},p={pts:[],src:[],vid:[]};for(let c=m;v.pts.push(n.pts[c]),v.src.push(n.src[c]),v.vid.push(n.vid[c]),c!==h.m;c=(c+1)%l);h.s<1-1e-6?(v.pts.push(h.at),v.src.push(-1),v.vid.push(-1)):v.src[v.src.length-1]=-1,h.s<1-1e-6&&(p.pts.push(h.at),p.src.push(n.src[h.m]),p.vid.push(-1));for(let c=(h.m+1)%l;c!==m;c=(c+1)%l)p.pts.push(n.pts[c]),p.src.push(n.src[c]),p.vid.push(n.vid[c]);p.pts.push(u),p.src.push(-1),p.vid.push(n.vid[m]),s.push(v,p)}return i.push(...s),i.filter(n=>n.pts.length>=3&&Math.abs(Ss(n.pts))>.02)}const zn=(e,t,a)=>{const r=[],i=e.length;for(let s=0;s<i;s++){const d=e[s],n=e[(s+1)%i],l=t(d),m=t(n),u=l<=1e-9,f=m<=1e-9;if(u&&r.push(d),u!==f){const g=l/(l-m),h={x:d.x+(n.x-d.x)*g,z:d.z+(n.z-d.z)*g,label:u?a:d.label};r.push(h)}}return r};function _0(e,t,a=null,r=null){const i=e.length,s=e.map((h,v)=>{const p=e[(v+1)%i],c=Math.hypot(p[0]-h[0],p[1]-h[1])||1,y=(p[0]-h[0])/c,b=(p[1]-h[1])/c;return{a:h,nx:-b,nz:y,len:c}}),d=(h,v,p)=>(v-s[h].a[0])*s[h].nx+(p-s[h].a[1])*s[h].nz,n=h=>s[h].len<1?0:t[h].over||0;let l=e.map((h,v)=>{const p=(v+i-1)%i,c=n(p),y=n(v);if(a?.has(v))return{x:h[0],z:h[1],label:`P${v}`};const b=s[p].nx*s[v].nz-s[p].nz*s[v].nx;if(Math.abs(b)<.2){const E=Math.min(c,y),I=s[p].nx+s[v].nx,C=s[p].nz+s[v].nz,dt=Math.hypot(I,C)||1;return{x:h[0]-I/dt*E,z:h[1]-C/dt*E,label:`P${v}`}}const S=(-c*s[v].nz+y*s[p].nz)/b,k=(-y*s[p].nx+c*s[v].nx)/b,P=Math.hypot(S,k),$=1.5*Math.max(c,y,.01),G=P>$?$/P:1;return{x:h[0]+S*G,z:h[1]+k*G,label:`P${v}`}});for(let h=0;h<i;h++)n(h)>0||s[h].len<.05||(l=zn(l,v=>-d(h,v.x,v.z),`P${h}`));for(const h of r??[])l=zn(l,v=>-((v.x-h.a[0])*h.n[0]+(v.z-h.a[1])*h.n[1]),`P${h.edge}`);const m=[],u=new Map;for(let h=0;h<i;h++){if(!t[h].eave||s[h].len<.05)continue;const v=m.find(p=>s[h].nx*s[p].nx+s[h].nz*s[p].nz>.9995&&Math.abs(d(p,s[h].a[0],s[h].a[1]))<.05);if(v!==void 0){u.get(v).push(h);continue}m.push(h),u.set(h,[h])}const f=[];let g=0;for(const h of m){let v=l;for(const p of m)if(p!==h&&(v=zn(v,c=>d(h,c.x,c.z)-d(p,c.x,c.z),`F${p}`),v.length<3))break;if(!(v.length<3)){v=v.map(p=>({...p,d:d(h,p.x,p.z)}));for(const p of v)g=Math.max(g,p.d);f.push({edge:h,group:u.get(h),ring:v})}}return{faces:f,maxD:g,dist:d,eaves:m}}function I0(e,t,a){const r=e.length,i=e[t],s=e[(t+1)%r];if(!a.eaves.length)return[{t:0,d:0},{t:1,d:0}];const d=m=>{const u=i[0]+(s[0]-i[0])*m,f=i[1]+(s[1]-i[1])*m;let g=1/0;for(const h of a.eaves)g=Math.min(g,a.dist(h,u,f));return Math.max(0,g)},n=[0,1],l=a.eaves.map(m=>[a.dist(m,i[0],i[1]),a.dist(m,s[0],s[1])]);for(let m=0;m<l.length;m++)for(let u=m+1;u<l.length;u++){const f=l[m][0]-l[u][0],g=l[m][1]-l[u][1];if(Math.abs(f-g)<Bn)continue;const h=f/(f-g);h>1e-4&&h<1-1e-4&&n.push(h)}return n.sort((m,u)=>m-u),n.filter((m,u)=>u===0||m-n[u-1]>1e-4).map(m=>({t:m,d:d(m)}))}const Ze=3.2,An=.45,T0=.2,F0=.25,Es=Math.tan(15*Math.PI/180),P0=Math.tan(22*Math.PI/180),Zn=1.5,R0=.5,L0=350,q0=["insula","domus","shop","warehouse"],_s=.12,Is=.9,wo=1.4,Bo=2.7,C0=.1,Ts=1.3,W0=.45,le=.04,we=1,N0=3,Ee=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},To=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],O0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],H0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Yt=(e,t,a)=>Math.max(t,Math.min(a,e)),Se=[0,1,0];function la(e){const t=e.polygon.map(h=>[h[0],h[1]]);t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop();const a=t.length,r=new Set(e.shared??[]),i=t.reduce((h,v)=>h+v[0],0)/a,s=t.reduce((h,v)=>h+v[1],0)/a,d=e.front??[i,s],n=h=>{const v=t[h],p=t[(h+1)%a],c=p[0]-v[0],y=p[1]-v[1],b=c*c+y*y||1,S=Yt(((d[0]-v[0])*c+(d[1]-v[1])*y)/b,0,1);return Math.hypot(d[0]-(v[0]+S*c),d[1]-(v[1]+S*y))};let l=-1;for(let h=0;h<a;h++)!r.has(h)&&(l<0||n(h)<n(l))&&(l=h);l<0&&(l=0);let m=0;for(let h=0;h<a;h++)m+=t[h][0]*t[(h+1)%a][1]-t[(h+1)%a][0]*t[h][1];m=Math.abs(m)/2;const u=t[l],f=t[(l+1)%a],g=Math.hypot(f[0]-u[0],f[1]-u[1])||1;return{poly:t,n:a,street:l,cx:i,cz:s,area:m,width:g,depth:m/g}}function D0(e,t){if(Math.max(1,e.floors|0||2)>=3)return"insula";if(e.shops)return"shop";const r=((e.seed??1)>>>3)%10;return t.area>=150&&r<2?"warehouse":t.area>=95&&t.depth>=9?"domus":"shop"}function $0(e,t,a,r=Ee(e.seed??1),i={}){const s=i.detail?1:0,d=s===1&&i.eaves!==!1,n=Ee(((e.seed??1)>>>0^2654435769)>>>0),l=la(e),{poly:m,n:u,street:f,cx:g,cz:h}=l,v=q0.includes(e.type)?e.type:D0(e,l),p=new Set(e.shared??[]),c=Math.max(1,e.floors|0||2),y=t-Zn-(e.podium??0),b=Math.max(0,e.deep??0),S=y-b,k=t+c*Ze;e.front;const P=new yt(r()<.125?vs[Math.floor(r()*vs.length)]:Ro[Math.floor(r()*Ro.length)]),$=new yt(Lo[Math.floor(r()*Lo.length)]).multiplyScalar(.93+r()*.12),G=o=>({eave:o.clone().multiplyScalar(1.03),ridge:o.clone().multiplyScalar(.94)}),E=$.clone().multiplyScalar(.7),I=G($),C=G($.clone().multiplyScalar(.94+r()*.1)),dt=Es+r()*(P0-Es),W=new yt(Xa).multiplyScalar(.95+r()*.1),Z=(v==="warehouse"?r()<.6:v==="insula"&&r()<.15)&&!e.monument;e.monument&&P.set(an).lerp(new yt(Ro[0]),.4);const st=v==="warehouse"&&Z?W:P,ct=Z?W:P,bt=st.clone().multiplyScalar(.76),kt=st.clone().multiplyScalar(.88),$t=ct.clone().multiplyScalar(.88),xt=ct.clone().multiplyScalar(.74),X=P.clone().multiplyScalar(1.05),it=P.clone().multiplyScalar(.86),Y=new yt(Va),Mt=new yt(Ga),Nt=new yt(Ka),lt=new yt(Za),at=new yt(an);new yt(Kn);const ft=[],Bt=[],jt=[],Lt=[],oe=[],Ut=[],wt=[],A=[],K=[],j=[],Q={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let qt=0,ne=0,Gt=0,ae=0,Ot=0,tt=0;const re=Ee(((e.seed??1)>>>0^5370206)>>>0),Ce=Ee(((e.seed??1)>>>0^239589)>>>0),ro=Ee(((e.seed??1)>>>0^41953)>>>0),se=(o,w,M,R,H,L=0,F=Et.plaster,D=null)=>{let[z,V,ot]=Array.isArray(H)?H:[H,H,H],[nt,T,U]=D??[null,null,null],_=O0(To(w,o),To(M,o));H0(_,R)<0&&([w,M]=[M,w],[V,ot]=[ot,V],[T,U]=[U,T],_=[-_[0],-_[1],-_[2]]);const rt=Math.hypot(..._);if(!(rt<1e-9)){_=_.map(vt=>vt/rt);for(const[vt,Dt,Vt]of[[o,z,nt],[w,V,T],[M,ot,U]])ft.push(vt[0],vt[1],vt[2]),Bt.push(_[0],_[1],_[2]),jt.push(Dt.r,Dt.g,Dt.b),Lt.push(b>0&&vt[1]<y-1e-4?vt[1]-y:Math.max(0,vt[1]-t)),oe.push(L),Ut.push(F),wt.push(Vt?Vt[0]:0,Vt?Vt[1]:0);qt++}},Ct=(o,w,M,R,H,L,F,D)=>{se(o,w,M,H,L,F,D),se(o,M,R,H,L,F,D)},io=(o,w,M,R,H)=>{const L=on(o,w,M);se(o,w,M,Se,[H.eave,H.eave,H.ridge],0,Et.roof,[L.uv(o),L.uv(w),L.uv(M)]),R&&se(o,M,R,Se,[H.eave,H.ridge,H.ridge],0,Et.roof,[L.uv(o),L.uv(M),L.uv(R)])},_t=(o,w,M)=>{M&&A.push([o[0],o[1],o[2],w[0],w[1],w[2],M])},to=$.clone().multiplyScalar(1.06),lo=(o,w,M,R,H=I)=>{!d||!R||M0(Q.eave,o,w,M,H.eave,R==="eave"&&v==="domus"&&!e.back&&!e.court?Q.antefix:null,to)},Ge=(o,w,M,R,H=I)=>{if(!R)return;if(!d){_t(o,w,R);return}lo(o,w,M,R,H);const L=on(o,w,M),F=L.f.map(ot=>-ot),D=L.n,z=[D[1]*F[2]-D[2]*F[1],D[2]*F[0]-D[0]*F[2],D[0]*F[1]-D[1]*F[0]],V=(ot,nt,T,U)=>[ot[0]+z[0]*nt+D[0]*T+F[0]*U,ot[1]+z[1]*nt+D[1]*T+F[1]*U,ot[2]+z[2]*nt+D[2]*T+F[2]*U];_t(V(o,0,-.155,.085),V(w,0,-.155,.085),R)},We=$.clone().multiplyScalar(.99),Ne=(o,w,M=tn)=>{s&&k0(Q.imbrex,o,w,We,M)},co=o=>{const w=m[o],M=m[(o+1)%u],R=Math.hypot(M[0]-w[0],M[1]-w[1]),H=(M[0]-w[0])/(R||1),L=(M[1]-w[1])/(R||1);let F=L,D=-H;return(g-(w[0]+M[0])/2)*F+(h-(w[1]+M[1])/2)*D>0&&(F=-F,D=-D),{len:R,out:[F,0,D],dir:[H,0,L],sh:a?.[o]??0,at:(V,ot,nt=0)=>[w[0]+H*V+F*nt,ot,w[1]+L*V+D*nt]}},Rt=(o,w,M,R,H,L,F=0,D=o.sh,z=Et.plaster)=>Ct(o.at(w,R,F),o.at(M,R,F),o.at(M,H,F),o.at(w,H,F),o.out,L,D,z),x=(o,w,M,R,H,L,F=le,D=Et.window)=>{const z=o.at(w,R,F),V=o.at(M,R,F),ot=o.at(M,H,F),nt=o.at(w,H,F);se(z,V,ot,o.out,L,o.sh,D,[[0,0],[1,0],[1,1]]),se(z,ot,nt,o.out,L,o.sh,D,[[0,0],[1,1],[0,1]])},q=o=>{const w=k-.05;if(!s){Rt(o,0,o.len,k-we,w,bt,0,o.sh,Et.band);return}Rt(o,0,o.len,k-we,k-we*.55,kt,0,o.sh,Et.band),Rt(o,0,o.len,k-we*.55,w,bt,0,o.sh,Et.band)},O=(o,w,M,R,H,L,F)=>{const D=[...new Set([R,H,...F.flatMap(_=>[_.y0,_.y1])])].filter(_=>_>=R&&_<=H).sort((_,rt)=>_-rt);let z=null;for(let _=0;_<D.length-1;_++){const rt=D[_],vt=D[_+1];if(vt-rt<1e-6)continue;const Dt=F.filter(ht=>ht.y0<=rt+1e-6&&ht.y1>=vt-1e-6).sort((ht,J)=>ht.s0-J.s0);if(!Dt.length){z??=rt;continue}z!==null&&(Rt(o,w,M,z,rt,L),z=null);let Vt=w;for(const ht of Dt)ht.s0>Vt+1e-4&&Rt(o,Vt,ht.s0,rt,vt,L),Vt=Math.max(Vt,ht.s1);Vt<M-1e-4&&Rt(o,Vt,M,rt,vt,L)}z!==null&&Rt(o,w,M,z,H,L);const V=L.clone().multiplyScalar(.9),ot=L.clone().multiplyScalar(.78),nt=L.clone().multiplyScalar(1.02),T=o.dir,U=[-T[0],0,-T[2]];for(const _ of F){const rt=-_.depth;_.bare?x(o,_.s0,_.s1,_.y0,_.y1,_.back,rt):Rt(o,_.s0,_.s1,_.y0,_.y1,_.back,rt,1,Et.opening),Ct(o.at(_.s0,_.y0),o.at(_.s0,_.y0,rt),o.at(_.s0,_.y1,rt),o.at(_.s0,_.y1),T,V,o.sh),Ct(o.at(_.s1,_.y0),o.at(_.s1,_.y0,rt),o.at(_.s1,_.y1,rt),o.at(_.s1,_.y1),U,V,o.sh),Ct(o.at(_.s0,_.y1),o.at(_.s1,_.y1),o.at(_.s1,_.y1,rt),o.at(_.s0,_.y1,rt),[0,-1,0],ot,1),Ct(o.at(_.s0,_.y0),o.at(_.s1,_.y0),o.at(_.s1,_.y0,rt),o.at(_.s0,_.y0,rt),Se,nt,o.sh);const vt=[o.at(_.s0,_.y0,.02),o.at(_.s1,_.y0,.02),o.at(_.s1,_.y1,.02),o.at(_.s0,_.y1,.02)];for(let Dt=0;Dt<4;Dt++)_t(vt[Dt],vt[(Dt+1)%4],_.bare?"fine":"frame");_.frame&&(Rt(o,_.s0-.12,_.s0,_.y0,_.y1,zt,.012),Rt(o,_.s1,_.s1+.12,_.y0,_.y1,zt,.012),Rt(o,_.s0-.12-.05,_.s1+.12+.05,_.y1,_.y1+.16,zt,.012),_t(o.at(_.s0-.12-.05,_.y1+.16,.012+.01),o.at(_.s1+.12+.05,_.y1+.16,.012+.01),"frame"))}},et=(o,w,M,R,H,L,F=.95)=>{const D=Yt(Math.floor(o.len/Bo),1,6),z=Yt(L,2,o.len-1),V=Yt(o.len/D*(R+.5),z/2+.3,o.len-z/2-.3),ot=V-z/2,nt=V+z/2,T=t+H*Ze+.25,U=.14,_=.95;if(w.push({s0:V-.5,s1:V+.5,y0:T+U,y1:Math.min(T+U+2,k-we),depth:.25,back:Y}),s){for(const[rt,vt]of S0(Q.box,o,ot,nt,T,F,_,Nt,lt))_t(rt,vt,"fine");_t(o.at(ot,T+U+_+.04,F),o.at(nt,T+U+_+.04,F),"side"),_t(o.at(ot,T-.02,F+.02),o.at(nt,T-.02,F+.02),"side")}else{Rt(o,V-.5,V+.5,T+U,T+U+2,Y,le,1,Et.opening),Ct(o.at(ot,T+U,0),o.at(nt,T+U,0),o.at(nt,T+U,F),o.at(ot,T+U,F),Se,Nt,0,Et.timber),Ct(o.at(ot,T,0),o.at(nt,T,0),o.at(nt,T,F),o.at(ot,T,F),[0,-1,0],lt,1,Et.timber),Rt(o,ot,nt,T,T+U+_,Nt,F);for(const rt of[ot,nt]){const vt=rt===ot?[-1,1]:[1,-1],Dt=To(o.at(vt[0],0,0),o.at(0,0,0));Ct(o.at(rt,T,0),o.at(rt,T,F),o.at(rt,T+U+_,F),o.at(rt,T+U+_,0),Dt,lt,o.sh,Et.timber),se(o.at(rt+vt[1]*.25,T,0),o.at(rt+vt[1]*.25,T,F*.9),o.at(rt+vt[1]*.25,T-.75,0),Dt,lt,1,Et.timber)}_t(o.at(ot,T+U+_,F),o.at(nt,T+U+_,F),"corner"),_t(o.at(ot,T,F),o.at(nt,T,F),"corner"),_t(o.at(ot,T,F),o.at(ot,T+U+_,F),"corner"),_t(o.at(nt,T,F),o.at(nt,T+U+_,F),"corner")}M.push({f:H,k:R}),j.includes("balcony")||j.push("balcony")},B=Is/2,N=(o,w,M,R=[],H=1,L=!1)=>{const F=Yt(Math.floor(o.len/Bo),1,6),D=o.len/F;let z=0;for(let V=H;V<c;V++)for(let ot=0;ot<F&&z<w;ot++){if(M&&[].concat(M).some(ht=>ht.f===V&&ht.k===ot)||r()<C0)continue;const nt=Yt(D*(ot+.5)+(r()-.5)*.3,B+.6,Math.max(B+.6,o.len-B-.6)),T=t+V*Ze+.8,U=n()<W0,_=n()<.6,rt=n()<.5?-1:1,vt=[As[Math.floor(n()*4)],As[Math.floor(n()*4)]],Dt=U?_?[[-1,vt[0]],[1,vt[1]]]:[[rt,vt[0]]]:[];if(nt-B>.3&&nt+B<o.len-.3&&!R.some(ht=>ht.s0<nt+B+.1&&ht.s1>nt-B-.1&&ht.y0<T+wo&&ht.y1>T))if(z++,ne++,Gt+=Dt.length,s){const ht=!L||d;if(R.push({s0:nt-B,s1:nt+B,y0:T,y1:T+wo,depth:_s,back:Mt,bare:!ht,frame:ht}),L||(ke(Q.box,o,nt,T-.04,.05,Is+.2,.08,.14,gt),Ot++),ht&&!Dt.length){const J=-_s+.015;for(const It of[-.5,0,.5])_t(o.at(nt+It*B,T,J),o.at(nt+It*B,T+wo,J),"fine")}for(const[J,It]of ht?Dt:[]){tt++;for(const[Tt,Xt]of A0(Q.box,o,nt,T,B,J,It,o.sh>.5?lt:Nt))_t(Tt,Xt,"fine")}}else{x(o,nt-B,nt+B,T,T+wo,Mt);for(const[ht,J]of L?[]:Dt)J>=90?Rt(o,nt+ht*(B+.04)+Math.min(0,ht)*.32,nt+ht*(B+.04)+Math.max(0,ht)*.32,T-.03,T+wo+.03,Nt,le,o.sh,Et.timber):Rt(o,nt+Math.min(0,ht)*B,nt+Math.max(0,ht)*B,T,T+wo,Nt,le*1.5,o.sh,Et.timber)}}return F},gt=at.clone().lerp(P,.35).multiplyScalar(1.1),zt=at.clone().lerp(P,.5).multiplyScalar(1.07),pt=at.clone().multiplyScalar(1.02),St=new yt(Qa),Kt=St.clone().multiplyScalar(1.12),te=St.clone().multiplyScalar(1.2),ut=new yt(1,1,1),Ft={amphora:new yt(1.12,2.15,3.3),dolium:new yt(1.36,2.95,4.3),bowl:new yt(1.39,3.3,5)},Zt=(o,w,M,R,H,L)=>{const F=re()*Math.PI*2,D=Math.cos(F)*L,z=Math.sin(F)*L;Be(Q[o],w.at(M,R,H),[D,0,z],[0,L,0],[-z,0,D],Ce()<.7?Ft[o]:ut)},Qt=o=>{const w=v==="insula"||v==="shop",M=Math.min(t+(v==="warehouse"?3:w?2.75:2.5),k-we-.05),R=[],H=(v==="warehouse"||w&&r()<.22)&&M+.45<=Math.min(t+Ze,k-we)?.45:0;if(w){const z=o.len<3.4?1:Yt(Math.floor((o.len-.5)/3.5),1,4),V=o.len/z,ot=e.shops?.92:v==="shop"?.6:.7;let nt=!1;for(let T=0;T<z;T++){const U=r()<ot||T===z-1&&!nt,_=Yt(Math.min(3,V-.8)*(.9+r()*.1),1.1,3);if(!U||_>o.len-.5)continue;nt=!0;const rt=V*(T+.5);R.push({s0:rt-_/2,s1:rt+_/2,kind:"taberna"})}}else if(v==="domus"){const z=Math.min(1.6,o.len-1);z>.8&&(e.shops&&o.len>=9.5&&R.push({s0:o.len*.2-1.3,s1:o.len*.2+1.3,kind:"taberna"}),R.push({s0:o.len/2-z/2,s1:o.len/2+z/2,kind:"door"}),e.shops&&o.len>=9.5&&R.push({s0:o.len*.8-1.3,s1:o.len*.8+1.3,kind:"taberna"}))}else{const z=Math.min(2.8,o.len-1.2),V=o.len>=14?[.28,.72]:[.5];if(z>1)for(const ot of V)R.push({s0:o.len*ot-z/2,s1:o.len*ot+z/2,kind:"gate"})}Rt(o,0,o.len,S,t,ct);let L=0;for(const z of R){z.s0>L+.01&&Rt(o,L,z.s0,t,M,ct),L=z.s1;const V=s===1&&z.kind==="taberna",ot=V?Ts:R0;if(Rt(o,z.s0,z.s1,t,M,V?St:Y,-ot,1,Et.opening),Ct(o.at(z.s0,t),o.at(z.s0,t,-ot),o.at(z.s0,M,-ot),o.at(z.s0,M),o.at(1,0,0).map((T,U)=>T-o.at(0,0,0)[U]),V?Kt:$t,V?.7:o.sh,V?Et.opening:Et.plaster),Ct(o.at(z.s1,t),o.at(z.s1,t,-ot),o.at(z.s1,M,-ot),o.at(z.s1,M),o.at(0,0,0).map((T,U)=>T-o.at(1,0,0)[U]),V?Kt:$t,V?.7:o.sh,V?Et.opening:Et.plaster),Ct(o.at(z.s0,M),o.at(z.s1,M),o.at(z.s1,M,-ot),o.at(z.s0,M,-ot),[0,-1,0],xt,1),V){Ct(o.at(z.s0,t+.03),o.at(z.s1,t+.03),o.at(z.s1,t+.03,-ot),o.at(z.s0,t+.03,-ot),Se,te,.5);const T=(z.s0+z.s1)/2,U=z.s1-z.s0;if(!H){for(const ht of[z.s0-.11,z.s1+.11])ke(Q.box,o,ht,(t+M)/2,.03,.22,M-t,.1,pt);ke(Q.box,o,T,M+.13,.03,U+.44,.26,.12,pt),ae+=3;for(const ht of[z.s0-.22,z.s1+.22])_t(o.at(ht,t,.09),o.at(ht,M+.26,.09),"frame");_t(o.at(z.s0-.22,M+.26,.1),o.at(z.s1+.22,M+.26,.1),"frame");for(const ht of[z.s0,z.s1])_t(o.at(ht,t,.02),o.at(ht,M,.02),"frame")}const _=re()<.5?-1:1,rt=re()<(e.shops?.92:.6),vt=Math.min(1.7,U*.55),Dt=T+_*(U/2-vt/2-.25),Vt=-.45;if(rt&&U>=1.8){ke(Q.box,o,Dt,t+.86,Vt,vt,.07,.62,Nt);for(const ht of[-1,1])ke(Q.box,o,Dt+ht*(vt/2-.12),t+.43,Vt,.08,.8,.5,lt);if(ae+=3,_t(o.at(Dt-vt/2,t+.9,Vt+.32),o.at(Dt+vt/2,t+.9,Vt+.32),"fine"),d){const ht=1+Math.floor(re()*2);for(let J=0;J<ht;J++)Zt("bowl",o,Dt+(J-(ht-1)/2)*.55,t+.9,Vt,1.25+re()*.3)}}if(d&&U>=1.8&&Ce()<.75){const ht=t+1.45,J=-Ts+.2,It=U-.4;ke(Q.box,o,T,ht,J,It,.06,.34,lt),ae++,_t(o.at(T-It/2,ht+.03,J+.18),o.at(T+It/2,ht+.03,J+.18),"fine");const Tt=Math.max(2,Math.floor(It/.5));for(let Xt=0;Xt<Tt;Xt++)Ce()<.75&&Zt(Ce()<.5?"bowl":"amphora",o,T-It/2+(Xt+.5)*(It/Tt),ht+.03,J,Ce()<.5?1.2:.55)}if(d){const ht=T-_*(U/2-.4),J=1+Math.floor(re()*2.6);for(let It=0;It<J;It++){const Tt=It===0&&re()<.35;Zt(Tt?"dolium":"amphora",o,ht+_*It*(Tt?.7:.42),t+.03,-.2-.3*re(),Tt?.85:1.1+re()*.15)}}}if(H&&z.kind!=="door"){const T=(z.s1-z.s0)*.24,U=[o.at(z.s0,M,le),o.at(z.s0+T,M+H,le),o.at(z.s1-T,M+H,le),o.at(z.s1,M,le)];Ct(U[0],U[3],U[2],U[1],o.out,Y,1);for(let _=0;_<3;_++)_t(U[_],U[_+1],"corner")}else _t(o.at(z.s0,M,.02),o.at(z.s1,M,.02),"corner");K.push({center:o.at((z.s0+z.s1)/2,(t+M)/2),normal:o.out,width:z.s1-z.s0,kind:z.kind});const nt=z.kind==="taberna"&&r()<(e.shops?.28:.12)?ws[Math.floor(r()*ws.length)]:null;if(nt&&ro()<.35){const T=new yt(nt),U=M+H+.3;Ct(o.at(z.s0-.1,U,.02),o.at(z.s1+.1,U,.02),o.at(z.s1+.1,U-.6,.8),o.at(z.s0-.1,U-.6,.8),Se,T,0,Et.plaster),_t(o.at(z.s0-.1,U-.6,.8),o.at(z.s1+.1,U-.6,.8),"side");for(const _ of[z.s0-.1,z.s1+.1])_t(o.at(_,U,.02),o.at(_,U-.6,.8),"fine");j.includes("awning")||j.push("awning")}}L<o.len-.01&&Rt(o,L,o.len,t,M,ct);const F=k-we,D=M;if(w&&c>=2){const z=t+Ze+.05;Rt(o,0,o.len,D,z,ct),Rt(o,0,o.len,z,z+.2,X,.1),Ct(o.at(0,z+.2),o.at(o.len,z+.2),o.at(o.len,z+.2,.1),o.at(0,z+.2,.1),Se,X,0),Ct(o.at(0,z),o.at(o.len,z),o.at(o.len,z,.1),o.at(0,z,.1),[0,-1,0],X.clone().multiplyScalar(.8),1),Rt(o,0,o.len,z-.16,z,it,le*.5,1),_t(o.at(0,z+.2,.11),o.at(o.len,z+.2,.11),s?"fine":"ridge"),_t(o.at(0,z-.01,.11),o.at(o.len,z-.01,.11),"side"),j.push("course")}else Rt(o,0,o.len,D,F,st===ct?ct:st);if(q(o),w){const z=[],V=t+Ze+.05,ot=[],nt=(T,U,_,rt=.95)=>et(o,z,ot,T,U,_,rt);if(v==="insula"&&o.len>=4.5){const T=Ee(((e.seed??1)>>>0^762304)>>>0),U=r()<(e.shops?.5:.34),_=e.shops&&T()<.6,rt=Yt(Math.floor(o.len/Bo),1,6);let vt=0,Dt=1;const Vt=e.balcony==="big";if(Vt&&nt(Math.floor((rt-1)/2),c>=4?2:1,Math.min(5,o.len-1.2),1.3),U||_){const ht=U?r:T;vt=Math.floor(ht()*rt),Dt=c>=4&&ht()<.4?2:1;const J=2.2+ht()*1.2;Vt||nt(vt,Dt,J)}if((U||_)&&e.shops&&c>=3&&rt>=4&&T()<.65){const ht=(vt+2+Math.floor(T()*(rt-3)))%rt,J=Dt===1?2:1,It=2+T()*.8;!Vt&&Math.abs(ht-vt)>=2&&nt(ht,J,It)}}N(o,24,ot,z),c>=2&&O(o,0,o.len,V,F,P,s?z:[])}else if(v==="domus"){if(c>=2)for(const z of o.len>8?[.25,.75]:[.3])x(o,o.len*z-.28,o.len*z+.28,k-2,k-1.35,Mt)}else if(c>=2){const z=Yt(Math.floor(o.len/2.6),1,6);for(let V=0;V<z;V++)x(o,o.len/z*(V+.5)-.14,o.len/z*(V+.5)+.14,k-1.75,k-.9,Mt)}};let _e=0;for(let o=0;o<u;o++){const w=m[o],M=m[(o+1)%u];_e+=w[0]*M[1]-M[0]*w[1]}const Ve=s?[]:null,ts=(o,w,M)=>{if(!Ve)return;let R=o?o.out[0]:0,H=o?o.out[2]:0;if(o){const L=(M[1]-w[1])*Math.sign(_e),F=-(M[0]-w[0])*Math.sign(_e);L*R+F*H<=0&&(R=0,H=0)}Ve.push(Q.box.length,Q.amphora.length,Q.dolium.length,Q.bowl.length,A.length,R,H,w?w[0]:0,w?w[1]:0)};let So=-1;if(e.balcony==="big"&&e.balcony_at&&v==="insula"){let o=1/0;for(let w=0;w<u;w++){if(w===f)continue;const M=m[w],R=m[(w+1)%u];if(Math.hypot(R[0]-M[0],R[1]-M[1])<5)continue;const L=Math.hypot((M[0]+R[0])/2-e.balcony_at[0],(M[1]+R[1])/2-e.balcony_at[1]);L<o&&(o=L,So=w)}}const es=(o,w,M,R)=>{const H=Yt(Math.floor(o.len/Bo),1,6),L=Math.min(c-1,Math.max(R+1,c>=4?2:1));L>=1&&L>R&&et(o,w,M,Math.floor((H-1)/2),L,Math.min(5,o.len-1.2),1.3)};for(let o=0;o<u;o++){const w=co(o);if(ts(w.len<.05?null:w,m[o],m[(o+1)%u]),w.len<.05)continue;if(p.has(o)){const L=e.lower?.[o];if(L===void 0||!(L<c)||v==="warehouse"||!s){Rt(w,0,w.len,S,k,st,0,0);continue}const F=t+L*Ze;Rt(w,0,w.len,S,F,st,0,0),q(w);const D=[],z=[];o===So&&es(w,D,z,L),w.len>=3&&v!=="domus"&&N(w,8,z,D,Math.max(1,L),o!==So),D.length?O(w,0,w.len,F,k-we,st,D):Rt(w,0,w.len,F,k-we,st),_t(w.at(0,F+.02,.02),w.at(w.len,F+.02,.02),"side");continue}if(o===f&&w.len>2.2&&!e.monument){Qt(w);continue}q(w);const M=[],R=ne,H=[];if(o===So&&es(w,M,H,0),v==="insula"&&w.len>=3?N(w,10,H,M,1,o!==So):v==="shop"&&w.len>=3&&c>=2?N(w,4,null,M,1,!0):v==="domus"&&w.len>=5&&c>=2&&w.len<40&&N(w,Yt(Math.floor(w.len/4),2,5),null,M,1,!0),s&&M.length?(Rt(w,0,w.len,S,t+Ze,st),O(w,0,w.len,t+Ze,k-we,st,M)):Rt(w,0,w.len,S,k-we,st),v!=="insula"){if(e.monument&&w.len>=6){const L=Yt(Math.floor(w.len/5.5),1,60),F=k-t>13?[.32,.68]:[.5];for(const D of F){const z=t+(k-we-t)*D-1.8,V=z+3.4;for(let ot=0;ot<L;ot++){const nt=w.len/L*(ot+.5);if(Rt(w,nt-.9,nt+.9,z,V,Y,le,w.sh,Et.opening),s)for(const[T,U]of[[[nt-.9,z],[nt-.9,V]],[[nt+.9,z],[nt+.9,V]],[[nt-.9,V],[nt,V+.5]],[[nt,V+.5],[nt+.9,V]]])_t(w.at(T[0],T[1],le+.01),w.at(U[0],U[1],le+.01),"frame");else se(w.at(nt-.9,V,le),w.at(nt+.9,V,le),w.at(nt,V+.6,le),w.out,Y,1,Et.opening)}}}else if(v==="warehouse"&&w.len>=5){const L=Yt(Math.floor(w.len/3.2),1,4);for(let F=0;F<L;F++)x(w,w.len/L*(F+.5)-.14,w.len/L*(F+.5)+.14,k-1.75,k-.9,Mt)}else if(ne===R&&w.len>=3){const L=Yt(Math.floor(w.len/3.6),1,8),F=k-we-.25;for(let D=0;D<L;D++){const z=w.len/L*(D+.5);if(!(w.len>=7&&Math.abs(z-w.len/2)<1.2)&&(x(w,z-.26,z+.26,F-.62,F,Mt),s))for(const[V,ot]of[[[z-.26,F-.62],[z+.26,F-.62]],[[z-.26,F],[z+.26,F]]])_t(w.at(V[0],V[1],le+.01),w.at(ot[0],ot[1],le+.01),"fine")}if(w.len>=7){const D=Math.min(2.1,F-.8-t);if(D>1.6&&(Rt(w,w.len/2-.55,w.len/2+.55,t,t+D,Y,le,w.sh,Et.opening),s)){const z=[w.at(w.len/2-.55,t,le+.01),w.at(w.len/2-.55,t+D,le+.01),w.at(w.len/2+.55,t+D,le+.01),w.at(w.len/2+.55,t,le+.01)];for(let V=0;V<3;V++)_t(z[V],z[V+1],"frame")}}}}}ts(null,null,null);const yo=m[f],Do=m[(f+1)%u],hn=Math.hypot(Do[0]-yo[0],Do[1]-yo[1]);if(hn<.05)return ls();const Ie=[(Do[0]-yo[0])/hn,(Do[1]-yo[1])/hn];let ze=[-Ie[1],Ie[0]];(g-yo[0])*ze[0]+(h-yo[1])*ze[1]<0&&(ze=[-ze[0],-ze[1]]);let Oe=1/0,He=-1/0,me=1/0,ye=-1/0;for(const o of m){const w=o[0]*Ie[0]+o[1]*Ie[1],M=o[0]*ze[0]+o[1]*ze[1];Oe=Math.min(Oe,w),He=Math.max(He,w),me=Math.min(me,M),ye=Math.max(ye,M)}let At=(o,w,M)=>[o*Ie[0]+w*ze[0],M,o*Ie[1]+w*ze[1]],Te=He-Oe,Me=ye-me;const ma=new Set(e.tight??[]),un=new Set(e.pins??[]),ga=new Set,bo=m.map((o,w)=>{const M=m[(w+1)%u],R=Math.hypot(M[0]-o[0],M[1]-o[1])||1,H=Math.abs(((M[0]-o[0])*Ie[0]+(M[1]-o[1])*Ie[1])/R);return{exp:p.has(w)?!1:w===f?"eave":"side",kind:w===f?"street":H>.7?"back":"side",tight:ma.has(w),len:R}}),dn=o=>Math.hypot(m[(o+1)%u][0]-m[o][0],m[(o+1)%u][1]-m[o][1]);let eo=u===4?[0,1,2,3]:null;if(u===5){const o=[0,1,2,3,4].filter(w=>dn(w)<1.2);if(o.length===1){const w=o[0],M=H=>{const L=m[(H+4)%5],F=m[H],D=m[(H+1)%5];return Math.abs((F[0]-L[0])*(D[1]-L[1])-(F[1]-L[1])*(D[0]-L[0]))/2},R=M(w)<=M((w+1)%5)?w:(w+1)%5;M(R)<.6&&(eo=[0,1,2,3,4].filter(H=>H!==R))}}const oo=eo?eo.map(o=>m[o]):null,pn=eo?eo.map((o,w)=>{const M=eo[(w+1)%4];let R=o,H=-1;for(let L=o;L!==M;L=(L+1)%u)dn(L)>H&&(H=dn(L),R=L);return R}):null,os=o=>{const w=oo[(o+3)%4],M=oo[o],R=oo[(o+1)%4];return(M[0]-w[0])*(R[1]-M[1])-(M[1]-w[1])*(R[0]-M[0])},va=o=>{const w=oo[(o+3)%4],M=oo[o],R=oo[(o+1)%4],H=Math.hypot(M[0]-w[0],M[1]-w[1])*Math.hypot(R[0]-M[0],R[1]-M[1])||1;return Math.abs(((M[0]-w[0])*(R[0]-M[0])+(M[1]-w[1])*(R[1]-M[1]))/H)<.21},mn=pn?pn.indexOf(f):-1,ns=!!oo&&mn>=0&&[0,1,2,3].every(o=>os(o)*os(0)>1e-6&&va(o));let De={ua:!1,ub:!1,va:bo[f].exp,vb:!1};if(ns){const o=[0,1,2,3].map(R=>oo[(mn+R)%4]),w=(R,H)=>Math.hypot(H[0]-R[0],H[1]-R[1]);Te=(w(o[0],o[1])+w(o[3],o[2]))/2,Me=(w(o[0],o[3])+w(o[1],o[2]))/2,Oe=0,He=Te,me=0,ye=Me,At=(R,H,L)=>{const F=R/Te,D=H/Me;return[(1-F)*(1-D)*o[0][0]+F*(1-D)*o[1][0]+F*D*o[2][0]+(1-F)*D*o[3][0],L,(1-F)*(1-D)*o[0][1]+F*(1-D)*o[1][1]+F*D*o[2][1]+(1-F)*D*o[3][1]]};const M=R=>{const H=(mn+R)%4,L=pn[H];return bo[L].tight||un.has(eo[H])||un.has(eo[(H+1)%4])?!1:bo[L].exp};De={va:M(0),ub:M(1),vb:M(2),ua:M(3)}}const Eo=o=>o?An:0,ss={ua:[-Ie[0],0,-Ie[1]],ub:[Ie[0],0,Ie[1]],va:[-ze[0],0,-ze[1]],vb:[ze[0],0,ze[1]]},as=(o,w,M,R)=>{const H=T=>w.some(U=>U.kind===T);R==="cross"&&w.filter(T=>T.kind==="side").length<2&&(R="gable"),R==="gable"&&!H("back")&&(R=w.some(T=>T.kind==="side"&&T.exp)?"hip":"lean"),(R==="gable"||R==="cross")&&o.some((U,_)=>{const rt=w[_],vt=o[(_+1)%o.length];return(R==="cross"?rt.kind!=="side":rt.kind==="side")&&Math.hypot(vt[0]-U[0],vt[1]-U[1])>(R==="cross"?7:5.5)})&&(R="hip");const L=T=>R==="cross"?T.kind==="side":T.kind==="street"||R!=="lean"&&T.kind==="back"||R==="hip"&&T.kind==="side"&&(!!T.exp||T.len>8),F=o===m?un:ga,D=o.length,z=Math.sign(o.reduce((T,U,_)=>T+U[0]*o[(_+1)%D][1]-o[(_+1)%D][0]*U[1],0))||1,V=T=>{const U=o[T],_=o[(T+1)%D],rt=Math.hypot(_[0]-U[0],_[1]-U[1]);return rt>=.05&&(!w[T].exp||w[T].tight)?{a:U,n:[-(_[1]-U[1])/rt*z,(_[0]-U[0])/rt*z]}:null},ot=T=>{const U=o[(T+D-1)%D],_=o[T],rt=o[(T+1)%D];return((_[0]-U[0])*(rt[1]-_[1])-(_[1]-U[1])*(rt[0]-_[0]))*z>-1e-9},nt=T=>o.findIndex(U=>Math.abs(U[0]-T[0])<.001&&Math.abs(U[1]-T[1])<.001);for(const T of E0(o)){const U=T.src.map(J=>J<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:L(w[J]),over:!w[J].exp||w[J].tight?F0:L(w[J])?An:T0,exp:w[J].exp});if(!U.some(J=>J.eave)){let J=-1,It=0;T.pts.forEach((Tt,Xt)=>{const Ae=T.pts[(Xt+1)%T.pts.length],ee=Math.hypot(Ae[0]-Tt[0],Ae[1]-Tt[1]);!U[Xt].cut&&ee>It&&(It=ee,J=Xt)}),J<0&&(J=0),U[J].eave=!0,U[J].over=U[J].exp&&!(T.src[J]>=0&&w[T.src[J]].tight)?An:0}const _=new Set,rt=[];T.pts.forEach((J,It)=>{const Tt=nt(J);if(!(Tt<0)&&(F.has(Tt)&&_.add(It),!!ot(Tt)))for(const Xt of[(Tt+D-1)%D,Tt]){const Ae=V(Xt);Ae&&!T.src.includes(Xt)&&rt.push({...Ae,edge:T.pts.length})}}),U.push({eave:!1,over:0,exp:!1,cut:!0});const vt=_0(T.pts,U,_.size?_:null,rt),Vt=vt.eaves.length===1?Math.min(dt*.85,2.4/Math.max(vt.maxD,.1)):Math.min(dt,N0/Math.max(vt.maxD,.1)),ht=J=>[J.x,M+Vt*J.d,J.z];vt.faces.forEach((J,It)=>{const Tt=It%2?C:I,Xt=J.ring.length,Ae=J.ring.reduce((Ht,ue)=>ue.d>Ht.d?ue:Ht,J.ring[0]),ee=ht(Ae),mt=Ht=>Ht[0]==="P"&&J.group.includes(+Ht.slice(1));let Pt=null,Jt=0;for(let Ht=0;Ht<Xt;Ht++){const ue=J.ring[Ht],no=J.ring[(Ht+1)%Xt],ie=Math.hypot(no.x-ue.x,no.z-ue.z);mt(ue.label)&&ie>Jt&&(Jt=ie,Pt=[ht(ue),ht(no)])}if(!Pt){const Ht=T.pts[J.edge],ue=T.pts[(J.edge+1)%T.pts.length];Pt=[[Ht[0],M,Ht[1]],[ue[0],M,ue[1]]]}const he=on(Pt[0],Pt[1],ee),pe=Math.max(Ae.d,.1),Fe=Ht=>Tt.eave.clone().lerp(Tt.ridge,Yt(Ht.d/pe,0,1)),be=J.ring.map(ht),fo=J.ring.map(Fe),_o=be.map(Ht=>he.uv(Ht));for(let Ht=1;Ht<Xt-1;Ht++)se(be[0],be[Ht],be[Ht+1],Se,[fo[0],fo[Ht],fo[Ht+1]],0,Et.roof,[_o[0],_o[Ht],_o[Ht+1]]);for(let Ht=0;Ht<Xt;Ht++){const ue=J.ring[Ht],no=J.ring[(Ht+1)%Xt],ie=be[Ht],fe=be[(Ht+1)%Xt];if(!(Math.hypot(no.x-ue.x,no.z-ue.z)<.02)){if(ue.label[0]==="P"){const xe=U[+ue.label.slice(1)];if(!xe.exp){s&&!xe.cut&&!mt(ue.label)&&!xe.eave&&Math.abs(ie[1]-fe[1])>.3&&_t(ie,fe,"ridge");continue}if(mt(ue.label))Ge(ie,fe,ee,xe.exp,Tt);else if(!xe.eave)if(Ne(ie,fe),s){const Qe=(ie[0]+fe[0])/2-ee[0],Io=(ie[2]+fe[2])/2-ee[2];let Ke=fe[2]-ie[2],xo=-(fe[0]-ie[0]);const xa=Math.hypot(Ke,xo)||1;Ke*Qe+xo*Io<0&&(Ke=-Ke,xo=-xo);const Uo=tn*1.05/xa;_t([ie[0]+Ke*Uo,ie[1]-.03,ie[2]+xo*Uo],[fe[0]+Ke*Uo,fe[1]-.03,fe[2]+xo*Uo],"side")}else _t(ie,fe,"side")}else if(+ue.label.slice(1)>J.edge){const xe=Math.abs(ie[1]-fe[1])<.05,Qe=s&&xe?kn*.8:0;_t([ie[0],ie[1]+Qe,ie[2]],[fe[0],fe[1]+Qe,fe[2]],"ridge"),Ne(ie,fe,xe?kn:tn)}}}}),T.pts.forEach((J,It)=>{if(U[It].eave)return;const Tt=T.pts[(It+1)%T.pts.length],Xt=I0(T.pts,It,vt),Ae=[Tt[1]-J[1],0,-(Tt[0]-J[0])],ee=U[It].cut?E:st;for(let mt=0;mt<Xt.length-1;mt++){const Pt=Xt[mt],Jt=Xt[mt+1],he=[J[0]+(Tt[0]-J[0])*Pt.t,M-.06,J[1]+(Tt[1]-J[1])*Pt.t],pe=[J[0]+(Tt[0]-J[0])*Jt.t,M-.06,J[1]+(Tt[1]-J[1])*Jt.t];(Pt.d>1e-4||Jt.d>1e-4)&&(se(he,pe,[he[0],M+Vt*Pt.d,he[2]],Ae,ee,0),se(pe,[pe[0],M+Vt*Jt.d,pe[2]],[he[0],M+Vt*Pt.d,he[2]],Ae,ee,0))}})}},ya=(o,w,M,R,H,L)=>{const F=H/2,D=[[-F,-F],[F,-F],[F,F],[-F,F]];for(let z=0;z<4;z++){const[V,ot]=[D[z],D[(z+1)%4]],nt=To(At(o+(V[0]+ot[0])/2,w+(V[1]+ot[1])/2,0),At(o,w,0));Ct(At(o+V[0],w+V[1],M),At(o+ot[0],w+ot[1],M),At(o+ot[0],w+ot[1],R),At(o+V[0],w+V[1],R),nt,L,.25),s&&_t(At(o+V[0]*1.04,w+V[1]*1.04,M),At(o+V[0]*1.04,w+V[1]*1.04,R-.3),"fine")}},ba=(o,w,M,R)=>{const H=R>M*3.2;r(),r();const L=Ee(Math.floor(Math.abs(o)*977+Math.abs(w)*131+M*7919)+17),F=L()*6.283,D=H?R:2*M,z=At(o,w,t-.05);Be(Q[H?"smallTree":L()<.5?"bushA":"bushB"],z,[Math.cos(F)*D,0,Math.sin(F)*D],[0,R,0],[-Math.sin(F)*D,0,Math.cos(F)*D],{r:1,g:1,b:1})},gn=(o,w,M,R,H,L)=>{const F={ua:M.ua-(R.ua?H:0),ub:M.ub+(R.ub?H:0),va:M.va-(R.va?H:0),vb:M.vb+(R.vb?H:0)},D={ua:R.ua?F.ua:(o.ua+M.ua)/2,ub:R.ub?F.ub:(o.ub+M.ub)/2,va:R.va?F.va:(o.va+M.va)/2,vb:R.vb?F.vb:(o.vb+M.vb)/2},z={ua:M.ua+.25,ub:M.ub-.25,va:M.va+.25,vb:M.vb-.25},V=Math.min(D.ua-o.ua,o.ub-D.ub,D.va-o.va,o.vb-D.vb),ot=Yt(dt*V,.35,2.4),nt=ot/Math.max(V,.1),T=k+ot,U=Math.max(z.ua-D.ua,D.ub-z.ub,z.va-D.va,D.vb-z.vb),_=Math.max(T-dt*U,k-.5),rt=mt=>[[mt.ua,mt.va],[mt.ub,mt.va],[mt.ub,mt.vb],[mt.ua,mt.vb]],vt=["va","ub","vb","ua"],Dt=rt(D),Vt=rt(z),ht=rt(o),J=rt(F),It=rt(M),Tt=Dt.map(([mt,Pt])=>At(mt,Pt,T)),Xt=Vt.map(([mt,Pt])=>At(mt,Pt,_)),Ae=At((M.ua+M.ub)/2,(M.va+M.vb)/2,0);for(let mt=0;mt<4;mt++){const Pt=(mt+1)%4,Jt=vt[mt],he=w[Jt],pe=fe=>{const[xe,Qe]=ht[fe];return At(xe+(xe===o.ua?-Eo(w.ua):Eo(w.ub)),Qe+(Qe===o.va?-Eo(w.va):Eo(w.vb)),k-nt*Eo(he))},Fe=pe(mt),be=pe(Pt);io(Fe,be,Tt[Pt],Tt[mt],mt%2?C:I),io(Xt[Pt],Xt[mt],Tt[mt],Tt[Pt],mt%2?I:C),_t(Tt[mt],Tt[Pt],"ridge"),Ge(Fe,be,Tt[mt],he,mt%2?C:I),Ge(Xt[Pt],Xt[mt],Tt[mt],"side",mt%2?I:C),Ne(Tt[mt],Tt[Pt],kn),Ne(Fe,Tt[mt]);const fo=Math.abs((Jt[0]==="u",F[Jt]-D[Jt])),_o=Math.abs(z[Jt]-D[Jt])||1,Ht=T-(T-_)*Yt(fo/_o,0,1),ue=At(J[mt][0],J[mt][1],S),no=At(J[Pt][0],J[Pt][1],S),ie=To(Ae,At((J[mt][0]+J[Pt][0])/2,(J[mt][1]+J[Pt][1])/2,0));if(Ct(ue,no,At(J[Pt][0],J[Pt][1],Ht),At(J[mt][0],J[mt][1],Ht),ie,R[Jt]?L.walk??L.wall:L.wall,R[Jt]?.9:.5),R[Jt]){const fe=Math.hypot(It[Pt][0]-It[mt][0],It[Pt][1]-It[mt][1]),xe=Yt(Math.round(fe/L.spacing),1,L.maxGaps),Qe=R[vt[Pt]]?xe-1:xe;for(let Io=0;Io<=Qe;Io++){const Ke=Io/xe;ya(It[mt][0]+(It[Pt][0]-It[mt][0])*Ke,It[mt][1]+(It[Pt][1]-It[mt][1])*Ke,t,_-.04,L.colSize,at)}}}Ct(At(F.ua,F.va,t+.04),At(F.ub,F.va,t+.04),At(F.ub,F.vb,t+.04),At(F.ua,F.vb,t+.04),Se,L.floor,.35);const ee=L.inset;if(L.fill&&L.garden){const mt=(M.ua+M.ub)/2,Pt=(M.va+M.vb)/2,Jt=[[M.ua+ee,M.va+ee],[M.ub-ee,M.va+ee],[M.ub-ee,M.vb-ee],[M.ua+ee,M.vb-ee]],he=Jt.map(([Fe,be])=>At(Fe,be,t+.1)),pe=Jt.map(([Fe,be])=>[Fe-mt,be-Pt]);se(he[0],he[1],he[2],Se,L.fill,.15,Et.garden,[pe[0],pe[1],pe[2]]),se(he[0],he[2],he[3],Se,L.fill,.15,Et.garden,[pe[0],pe[2],pe[3]])}else L.fill&&Ct(At(M.ua+ee,M.va+ee,t+.1),At(M.ub-ee,M.va+ee,t+.1),At(M.ub-ee,M.vb-ee,t+.1),At(M.ua+ee,M.vb-ee,t+.1),Se,L.fill,.15);if(L.shrubs){r();const mt=M.ub-M.ua,Pt=M.vb-M.va;for(let Jt=0;Jt<L.shrubs;Jt++){const he=Math.min(.9+r()*.6,Math.min(mt,Pt)*.4),pe=Jt===0?(k-t)*(.85+r()*.4)*(L.tall?1.7:1):he*(2+r())*(L.tall?1.3:1),Fe=L.shrubs>4,be=M.ua+mt*(Fe?.12+.76*r():.3+.4*r()),fo=M.va+Pt*(Fe?.12+.76*r():.28+.44*(L.shrubs>1?Jt/(L.shrubs-1):.5));(s||Jt<2)&&ba(be,fo,he,pe)}}},vn=new yt(rn),yn=P.clone().multiplyScalar(.93),rs=(o,w)=>{const M=o.ub-o.ua,R=o.vb-o.va,H=Yt(Math.min(M,R)*.3,2,3.4),L=M>=R?H*1.3:H,F=M>=R?H:H*1.3,D=(o.ua+o.ub)/2,z=(o.va+o.vb)/2;gn(o,w,{ua:D-L/2,ub:D+L/2,va:z-F/2,vb:z+F/2},{},0,{wall:yn,floor:vn,fill:new yt(Ya),inset:.45,shrubs:0}),j.push("atrium")},bn=(o,w)=>{const M=Math.min(o.ub-o.ua,o.vb-o.va),R=e.court==="peristyle"&&M>=16,H=R?Yt(M*.16,3,3.8):e.court==="peristyle"?Yt(M*.3,2.2,4.2):Yt(M*.28,2.4,4.2),L=Yt(H-1.3,1,R?2.3:1.9),F=Math.max(0,(o.ub-o.ua-2*H)*(o.vb-o.va-2*H));gn(o,w,{ua:o.ua+H,ub:o.ub-H,va:o.va+H,vb:o.vb-H},{ua:!0,ub:!0,va:!0,vb:!0},L,{wall:yn,walk:P.clone().multiplyScalar(.78),floor:vn,fill:new yt(ra),garden:!0,inset:.35,shrubs:R?Yt(Math.round(3+F/22),4,10):e.court==="peristyle"?Yt(Math.round(2+F/22),4,7):4,spacing:R?2.4:2.6,maxGaps:R?9:e.court==="peristyle"?12:4,colSize:R?.48:.42,tall:e.court==="peristyle"}),j.push("peristyle")},$o={ua:Oe,ub:He,va:me,vb:ye},is=bo.some(o=>o.kind==="side"&&o.exp),jo=ns&&l.area>=.8*Te*Me;if(v==="domus"){const o=Math.min(Te,Me);if(e.court==="peristyle"&&jo&&o>=8)bn($o,De);else if(o<7.5||!jo)as(m,bo,k,e.roof==="lean"&&Me<=10?"lean":is&&e.roof==="hip"?"hip":"gable");else if(Me>=17&&Te>=8){const w=me+Yt(Te,7.5,Me*.45);rs({ua:Oe,ub:He,va:me,vb:w},{...De,vb:!1}),bn({ua:Oe,ub:He,va:w,vb:ye},{...De,va:!1})}else Me>=11&&o>=8.5?bn($o,De):rs($o,De)}else if(v==="insula"&&jo&&l.area>L0&&Math.min(Te,Me)>=11){const o=Yt(Math.min(Te,Me)*.27,3,5);gn($o,De,{ua:Oe+o,ub:He-o,va:me+o,vb:ye-o},{vb:!0},Math.min(1.6,o-1.4),{wall:yn,floor:vn,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),j.push("court")}else{let o=m,w=bo,M=Te;if(v==="insula"&&Te>=9.5&&r()<.14&&jo){const H=r()<.5,L=Te*(.3+r()*.12),F=k-.85,D=H?Oe+L:He-L,z=H?{ua:Oe,ub:D,va:me,vb:ye}:{ua:D,ub:He,va:me,vb:ye};Ct(At(z.ua,z.va,F),At(z.ub,z.va,F),At(z.ub,z.vb,F),At(z.ua,z.vb,F),Se,new yt(Ja),.2),Ct(At(D,me,F),At(D,ye,F),At(D,ye,k),At(D,me,k),H?ss.ua:ss.ub,st,0);for(const T of["va","vb",H?"ua":"ub"]){if(!De[T])continue;const[U,_]=T==="va"?[At(z.ua,me,k),At(z.ub,me,k)]:T==="vb"?[At(z.ua,ye,k),At(z.ub,ye,k)]:[At(z[T],me,k),At(z[T],ye,k)];_t(U,_,De[T])}const V=H?{ua:D,ub:He,va:me,vb:ye}:{ua:Oe,ub:D,va:me,vb:ye},ot=H?{...De,ua:"side"}:{...De,ub:"side"},nt=(T,U)=>{const _=At(T,U,0);return[_[0],_[2]]};o=[nt(V.ua,V.va),nt(V.ub,V.va),nt(V.ub,V.vb),nt(V.ua,V.vb)],w=[{exp:ot.va,kind:"street"},{exp:ot.ub,kind:"side"},{exp:ot.vb,kind:"back"},{exp:ot.ua,kind:"side"}],M=V.ub-V.ua,j.push("terrace")}const R=e.roof==="lean"&&Me<=10&&!j.includes("terrace")?"lean":v==="warehouse"?M>=Me?"gable":"cross":e.roof==="hip"&&is?"hip":e.roof==="hip"&&Me>M*1.3&&r()<.5?"cross":"gable";as(o,w,k,R)}for(let o=0;o<u;o++){const w=p.has(o),M=p.has((o+u-1)%u);if(w&&M||(w||M)&&!s)continue;const R=m[o];A.push([R[0],t,R[1],R[0],k-we,R[1],w||M?"side":"corner"])}return ls();function ls(){return{positions:new Float32Array(ft),normals:new Float32Array(Bt),colors:new Float32Array(jt),heights:new Float32Array(Lt),shades:new Float32Array(oe),mats:new Float32Array(Ut),ruvs:new Float32Array(wt),pieces:Q,sides:Ve,windows:ne,shutters:Gt,fittings:ae,sills:Ot,leaves:tt,edges:A,triangles:qt,type:v,openings:K,features:j}}}const j0=`
attribute vec3 aStart;
attribute vec3 aEnd;
attribute float aWeight;
#ifdef HIDE_NEAR
attribute float aHid;      // index of the house an edge belongs to
uniform sampler2D uNearFlags;
uniform sampler2D uGroundY;
uniform float uRise;
#endif
uniform float uMPerW;
uniform vec2 uInkFade;
uniform float uPx;
uniform float uCenterW;
uniform vec2 uResolution;
uniform float uDepthBias;
varying float vFade;
varying float vW;
varying float vAcross;   // pixels from the line's middle, across it
varying float vHalf;     // half the pen's width, pixels
varying float vT;        // 0..1 along the edge
varying float vLenW;     // the edge's length in metres (the pen's pressure and wobble are laid along it, so they hold still)
varying float vLenPx;    // its length on screen
varying float vSeed;
varying float vWob;      // how far the line may wander, pixels (near only)
void main() {
  vAcross = 0.0; vHalf = 1.0; vT = 0.0; vLenW = 1.0; vLenPx = 1.0; vSeed = 0.0; vWob = 0.0;
  #ifdef HIDE_NEAR
    if (texelFetch(uNearFlags, ivec2(int(aHid + 0.5), 0), 0).r > 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vFade = 0.0; vW = 1.0; return; }
  #endif
  vec3 s0 = aStart, s1 = aEnd;
  #ifdef HIDE_NEAR
    // the house rises from its ground as its wash does (wash-material.js, uRise)
    if (uRise < 0.9999) {
      float g0 = texelFetch(uGroundY, ivec2(int(aHid + 0.5), 0), 0).r;
      s0.y = g0 + (s0.y - g0) * uRise;
      s1.y = g0 + (s1.y - g0) * uRise;
    }
  #endif
  vec4 a = projectionMatrix * modelViewMatrix * vec4(s0, 1.0);
  vec4 b = projectionMatrix * modelViewMatrix * vec4(s1, 1.0);
  float eps = 1e-3;
  if (a.w < eps && b.w < eps) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vFade = 0.0; vW = 1.0; return; }
  if (a.w < eps) a = mix(a, b, (eps - a.w) / (b.w - a.w));
  if (b.w < eps) b = mix(b, a, (eps - b.w) / (a.w - b.w));
  vec2 sa = a.xy / a.w * 0.5 * uResolution;
  vec2 sb = b.xy / b.w * 0.5 * uResolution;
  vec2 dir = sb - sa;
  float len = length(dir);
  dir = len > 1e-4 ? dir / len : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);

  float t = position.x;                      // 0 at start, 1 at end
  vec4 p = mix(a, b, t);
  float w = p.w;
  // a firmer pen in front of the focus, as the target's, and a finer one behind it (step 10: capped at 1.15 in front, it was
  // 1.5 and the near corners swelled to 5-6 px; behind, it thins faster, so far windows stay crisp instead of blots)
  float width = aWeight * uPx * clamp(pow(uCenterW / w, w > uCenterW ? 0.85 : 0.6), 0.3, 1.15);
  // step 8: a drawn line, not a ruled one: the quad is a little wider than the pen, and the fragment lays the stroke in it
  // with a pressure that swells and thins along the edge, thin ends, a slight wander and, near, a short overshoot at the
  // corners, as a hand draws (all laid along the edge in metres, so a line holds still as the eye moves)
  float nearK = 1.0 - smoothstep(60.0, 220.0, uMPerW > 0.0 ? w * uMPerW : 1e4);
  float wob = 0.55 * nearK * clamp(width, 0.6, 2.2);
  float halfQ = width * 0.5 + wob + 1.0;
  float over = nearK * 1.6;
  vec2 off = nrm * position.y * halfQ + dir * (t * 2.0 - 1.0) * (width * 0.5 + over);
  vAcross = position.y * halfQ; vHalf = width * 0.5; vT = t; vLenW = length(s1 - s0); vLenPx = len + 2.0 * over; vWob = wob;
  vSeed = fract(sin(dot(s0.xz + s1.zx * 0.37 + s0.y, vec2(12.9898, 78.233))) * 43758.5453);
  vec2 ndc = p.xy / p.w + off * 2.0 / uResolution;
  // Along a view ray clip z = k * w + c (c from the matrix below), so depth = k + c / w, and standing
  // uDepthBias * w nearer changes the depth by c * uDepthBias / w.
  mat4 m = projectionMatrix * modelViewMatrix;
  vec3 r3 = vec3(m[0][2], m[1][2], m[2][2]);
  vec3 r4 = vec3(m[0][3], m[1][3], m[2][3]);
  float c = m[3][2] - dot(r3, r4) / max(dot(r4, r4), 1e-20) * m[3][3];
  float z = p.z / p.w - abs(c) * uDepthBias / w;
  gl_Position = vec4(ndc * w, z * w, w);
  vW = w;
  vFade = uMPerW > 0.0 ? 1.0 - smoothstep(uInkFade.x, uInkFade.y, w * uMPerW) : 1.0;
}`,U0=`
uniform vec3 uInk;
uniform float uOpacity;
uniform float uFade;
varying float vFade;
varying float vW;
varying float vAcross;
varying float vHalf;
varying float vT;
varying float vLenW;
varying float vLenPx;
varying float vSeed;
varying float vWob;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;
  float ph = vT * vLenW;                                   // metres along the edge
  float pr = 0.85 + 0.08 * sin(ph * 1.7 + vSeed * 6.283) + 0.05 * sin(ph * 4.3 + vSeed * 19.0);   // the pen's pressure (step 10: half the swell)
  float endPx = min(vT, 1.0 - vT) * vLenPx;
  float taper = mix(0.5, 1.0, smoothstep(0.0, 5.0, endPx));
  float hw = max(0.4, vHalf * pr * taper);
  float wander = vWob * (0.7 * sin(ph * 0.8 + vSeed * 31.0) + 0.3 * sin(ph * 2.3 + vSeed * 7.0));
  float cov = 1.0 - smoothstep(hw - 0.55, hw + 0.55, abs(vAcross - wander));
  float a = uOpacity * vFade * cov * (0.86 + 0.14 * pr);
  if (a <= 0.003) discard;
  gl_FragColor = vec4(uInk, a);
  #include <colorspace_fragment>
}`;function ca(e,t){const a=e instanceof Float32Array?e:Float32Array.from(e.flat()),r=Math.floor(a.length/7),i=new wa;i.setAttribute("position",new Wt(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),i.setIndex([0,1,2,0,2,3]);const s=new Ma(a,7);return i.setAttribute("aStart",new xn(s,3,0)),i.setAttribute("aEnd",new xn(s,3,3)),i.setAttribute("aWeight",new xn(s,1,6)),t&&i.setAttribute("aHid",new ea(t,1)),i.instanceCount=r,i}function nn(e,t=vo(),a={}){const r=new Oo({uniforms:{...t,uInk:{value:new yt($e)},uOpacity:{value:a.opacity??.85},uDepthBias:{value:a.depthBias??.003}},vertexShader:j0,fragmentShader:U0,transparent:!0,depthTest:!0,depthWrite:!1,side:No});a.hids&&(r.defines={HIDE_NEAR:""});const i=new Xe(ca(e,a.hids),r);return i.frustumCulled=!1,i.renderOrder=2,i}const B0=14;function G0(){const e=[],t=[],a=[],r=[],i=[];let s=0;const d=(f,g,h,v,p,c)=>{const y=[g[0]-f[0],g[1]-f[1],g[2]-f[2]],b=[h[0]-f[0],h[1]-f[1],h[2]-f[2]];let S=[y[1]*b[2]-y[2]*b[1],y[2]*b[0]-y[0]*b[2],y[0]*b[1]-y[1]*b[0]];S[0]*c[0]+S[1]*c[1]+S[2]*c[2]<0&&([g,h]=[h,g],S=S.map(P=>-P));const k=Math.hypot(...S)||1;for(const P of[f,g,h])e.push(...P),t.push(S[0]/k,S[1]/k,S[2]/k),a.push(v.r,v.g,v.b),r.push(P[1]*B0),i.push(p);s++};return{tri:d,band:(f,g,h,v)=>{const p=f.length;for(let c=0;c<p;c++){const y=(c+1)%p,b=[(f[c][0]+g[y][0])/2,0,(f[c][2]+g[y][2])/2];d(f[c],f[y],g[y],h,v,b),d(f[c],g[y],g[c],h,v,b)}},ring:(f,g,h,v,p,c)=>Array.from({length:f},(y,b)=>{const S=v+b/f*Math.PI*2,k=g*(1+(c()-.5)*p);return[Math.cos(S)*k,h,Math.sin(S)*k]}),fan:(f,g,h,v)=>{const p=f.length;for(let c=0;c<p;c++)d(f[c],f[(c+1)%p],g,h,v,[g[0]-f[c][0],g[1]-f[c][1],g[2]-f[c][2]])},finish:()=>{const f=new Ye;return f.setAttribute("position",new Wt(new Float32Array(e),3)),f.setAttribute("normal",new Wt(new Float32Array(t),3)),f.setAttribute("color",new Wt(new Float32Array(a),3)),f.setAttribute("height",new Wt(new Float32Array(r),1)),f.setAttribute("vid",new Wt(new Float32Array(i),1)),{geometry:f,triangles:s}},count:()=>s}}function V0(e,t,a){const r=Ee(1e3+a*77+(t==="pine"?0:500)),i=new yt(On[a%On.length]),s=i.clone().multiplyScalar(1.08),d=new yt(Kn);if(t==="pine"){const n=[.34,.42,.29][a%3],l=[.74,.7,.8][a%3],m=e.ring(5,.035,0,0,0,r),u=e.ring(5,.022,l,0,0,r);e.band(m,u,d,a);const f=e.ring(8,n*.55,l+.01,.2,.25,r),g=e.ring(8,n,l+.07,.2,.3,r),h=e.ring(8,n*.62,l+.12+a*.01,.2,.25,r);e.fan(f,[0,l-.03,0],i,a),e.band(f,g,i,a),e.band(g,h,s,a),e.fan(h,[0,l+.15+a*.01,0],s,a)}else{const n=[.07,.085,.06][a%3],l=[.5,.85,1,.7,.3],m=[.03,.2,.45,.72,.9],u=l.map((f,g)=>e.ring(6,n*f*(1+(a-1)*.06),m[g],g*.3+a,.18,r));e.fan(u[0],[0,0,0],d,a);for(let f=0;f<u.length-1;f++)e.band(u[f],u[f+1],f<1?d:i,a);e.fan(u[u.length-1],[0,1,0],s,a)}}function Q0(e,t){const a=G0(),r=Number.isInteger(t)?[t]:[0,1,2];for(const d of r)V0(a,e,d);const{geometry:i,triangles:s}=a.finish();return r.length===1&&i.deleteAttribute("vid"),{geometry:i,triangles:s/r.length}}function K0(e,t=vo()){const a=Co(t),r=[];let i=0;for(const[s,d]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const n=e.filter(c=>(c.species==="cypress"?"cypress":"pine")===s&&(c.variant??0)%3===d);if(!n.length)continue;const{geometry:l,triangles:m}=Q0(s,d),u=new ta(l,a,n.length),f=new so,g=new ka,h=new qe,v=new qe,p=new qe(0,1,0);n.forEach((c,y)=>{const b=Math.max(1,c.height_m||10);g.setFromAxisAngle(p,c.rot??y*2.399963),f.compose(v.set(c.x,c.y,c.z),g,h.set(b,b,b)),u.setMatrixAt(y,f)}),u.instanceMatrix.needsUpdate=!0,u.frustumCulled=!1,u.name=`trees-${s}-${d}`,r.push(u),i+=m*n.length}return{meshes:r,triangles:i}}const ge={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},Wo={pine:0,cypress:1,bush:2,bark:3},Z0=`
attribute vec4 aCard;   // corner x, corner y, radius (or half width), kind (LEAF)
attribute vec3 aTone;   // 0 deep shade .. 1 full light, seed, species
uniform vec3 uEye;
uniform vec3 uSunDir;
uniform vec2 uResolution;
uniform float uPx;
uniform float uRise;
varying vec2 vQ;
varying vec3 vCard;     // radius in metres, kind, metres in a pixel
varying vec3 vTone;
varying float vPen;     // the pen's width here, pixels
varying float vW;
varying vec2 vFrom;      // metres from the plant's foot, across the view and up: the paper the crown is painted and hatched on
varying float vPlant;    // its own part of that paper
void main() {
  mat4 M = modelMatrix;
  #ifdef USE_INSTANCING
    M = modelMatrix * instanceMatrix;
  #endif
  float kind = aCard.w;
  float s = length(M[1].xyz);
  vec3 c = (M * vec4(position, 1.0)).xyz;
  if (uRise < 0.9999) c.y = M[3][1] + (c.y - M[3][1]) * uRise;
  vec3 n = normalize(mat3(M) * normal);
  vec3 toEye = uEye - c;
  float dist = length(toEye);
  vec3 V = toEye / dist;
  mat4 PV = projectionMatrix * viewMatrix;
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), V) + vec3(1e-5, 0.0, 0.0));
  vec3 up = cross(V, right);
  // metres in a pixel at the plant: from one metre to the right on screen
  vec4 a = PV * vec4(c, 1.0), b = PV * vec4(c + right, 1.0);
  float mpp = 1.0 / max(length((b.xy / b.w - a.xy / a.w) * 0.5 * uResolution), 1e-3);
  float r = aCard.z * s;
  // the pen: firm close by, finer on a small far tree
  float pen = uPx * mix(0.45, 1.6, smoothstep(40.0, 420.0, s * (aTone.z > 1.5 ? 4.0 : 1.0) / mpp / uPx));
  if (aTone.z > 1.5 && kind < 3.5) pen *= 0.8;        // a finer line round the leaves of a bush
  // Only the clumps on the outline carry ink: one that looks at the eye would draw its own contour inside the crown. It
  // thins away as a clump turns to the eye, so nothing pops. A bush keeps some, as its leaves are drawn one by one.
  if (kind < 0.5) {
    float facing = dot(n, V);
    pen *= aTone.z > 1.5 ? 1.0 : 1.0 - smoothstep(0.30, 0.62, facing);
    if (pen < 0.05) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  }
  float push = 0.0;
  vec3 p = c;
  vec2 q = aCard.xy;
  if (kind > 3.5) {                                   // a limb: a ribbon along its axis, turned to the eye
    vec3 side = normalize(cross(n, V) + 1e-5);
    float grow = kind < 4.5 ? 1.0 + (pen + 1.0) * mpp / r : 1.0 + mpp / r;
    if (kind > 5.5) grow = 1.0 + 0.6 * pen * mpp / r;       // a twig is one thin stroke, also far off
    p += side * q.x * r * grow;
    q.x *= grow;
    if (kind < 4.5) push = 0.03 * s;
    // a twig is drawn over the near side of the crown it runs into, as a pen would; not when the eye looks down on it
    if (kind > 5.5) push = -0.18 * s * (1.0 - smoothstep(0.02, 0.08, V.y));
  } else if (kind > 0.5 && kind < 1.5) {
    p = c;
  } else {
    float grow = kind < 0.5 ? 1.0 + (2.0 * pen + 1.0) * mpp / r : 1.0 + mpp / r;
    p += (right * q.x + up * q.y) * r * grow;
    q *= grow;
    if (aTone.z > 0.5 && aTone.z > 0.5 && aTone.z < 1.5) p += (up * q.y * 0.45 - right * q.x * 0.25) * r;    // the tufts of a cypress are drawn tall
    if (kind < 0.5) push = (aTone.z > 1.5 ? 0.10 : aTone.z > 0.5 ? 0.03 : PUSH) * s;
    else if (kind > 2.5) push = -0.02 * s;            // the marks lie on the clumps
  }
  p -= normalize(uEye - p) * push;              // away along the eye's own ray: it stays where it is on screen
  vQ = q;
  vFrom = vec2(dot(p - M[3].xyz, right), dot(p - M[3].xyz, up));     // by the eye's own up, or a crown seen from above gets stripes
  vPlant = fract(dot(M[3].xz, vec2(0.137, 0.271))) * 60.0;
  vCard = vec3(r, kind, mpp);
  float sun = kind > 3.5 ? 0.3 : dot(n, uSunDir);
  vTone = vec3(aTone.x + 0.16 * (sun - 0.3), aTone.y, aTone.z);
  vPen = pen;
  gl_Position = PV * vec4(p, 1.0);
  vW = gl_Position.w;
}`,X0=`
uniform vec3 uRamp[16];
uniform vec3 uInk;
uniform vec3 uPaper;
uniform float uFade;
uniform float uMPerW;
uniform vec2 uHaze;
uniform vec3 uHazeCol;
varying vec2 vQ;
varying vec3 vCard;
varying vec3 vTone;
varying float vPen;
varying float vW;
varying vec2 vFrom;
varying float vPlant;
float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// the edge of a clump: a few rounded leaves between cusps, no two alike. Returns its radius (1 = the card's own) at q
float scallop(vec2 q, float seed, float species) {
  if (abs(species - 1.0) < 0.5) {                        // a cypress: a tuft drawn up to a point, leaning a little
    float up = clamp((q.y + q.x * (seed - 0.5) * 0.9) / max(length(q), 1e-3), 0.0, 1.0);
    return 0.42 + 0.46 * pow(up, 7.0) + 0.05 * sin(atan(q.y, q.x) * 5.0 + seed * 40.0);
  }
  if (species > 1.5) {                                   // a bush: broad leaves, deeply cut
    float a = atan(q.y, q.x) + seed * 23.0;
    float m = 5.0 + floor(seed * 2.99), v = a / 6.28319 * m, j = mod(floor(v), m), g = fract(v);
    float z = hash(vec2(j, seed * 91.0));
    return 0.40 + (0.34 + 0.25 * z) * pow(max(sin(g * 3.14159), 0.0), 0.75);
  }
  float n = 7.0 + floor(seed * 3.99);
  float an = atan(q.y, q.x) / 6.28319;
  float u = (an + 0.05 * sin(6.28319 * (2.0 * an + seed * 9.0)) + seed * 7.3) * n;
  float k = mod(floor(u), n), f = fract(u);
  float size = hash(vec2(k, seed * 91.0));
  return 0.60 + 0.12 * size + 0.28 * pow(max(sin(pow(f, 0.7 + 0.7 * size) * 3.14159), 0.0), 0.7) * (0.4 + 0.6 * size);
}
vec3 ramp(float t, float species) {
  int o = int(species + 0.5) * 4;
  t = clamp(t, 0.0, 1.0) * 3.0;
  return t < 1.0 ? mix(uRamp[o], uRamp[o + 1], t) : t < 2.0 ? mix(uRamp[o + 1], uRamp[o + 2], t - 1.0) : mix(uRamp[o + 2], uRamp[o + 3], t - 2.0);
}
// Hatching in the shade: long loose strokes that rise out of the dark foot of the crown, each as far as its own hand
// took it. Laid across the plant as seen from where the eye stands (not by the way it looks), so turning the head moves
// nothing and walking round the tree shifts them slowly. 0..1
float hatching(float tone, float mpp, float pen, float species) {
  // the hand hatches in patches, each its own way and a little curved
  vec2 pq = vFrom * vec2(0.62, 0.8) + 0.9 * (vec2(vnoise(vFrom * 0.9 + vPlant), vnoise(vFrom * 0.9 + 31.0 + vPlant)) - 0.5);
  float patchId = hash(floor(pq) + vPlant);
  vec2 in_ = fract(pq) - 0.5;
  float lean = (patchId - 0.35) * (abs(species - 1.0) < 0.5 ? 0.5 : 1.5);   // up the flame of a cypress
  // some patches are left to the wash, in others the strokes climb well up into the light
  float zone = species < 0.5 ? (patchId < 0.45 ? -0.4 : 0.02 + 0.3 * (patchId - 0.45)) : patchId < 0.25 ? -0.14 : patchId > 0.72 ? 0.22 : 0.04;
  if (abs(species - 1.0) < 0.5) zone += 0.15;
  zone -= 0.30 * smoothstep(0.24, 0.5, max(abs(in_.x), abs(in_.y)));     // a patch frays at its edges
  float u = vFrom.x - vFrom.y * lean + (abs(species - 1.0) < 0.5 ? 0.25 : 0.9) * (patchId - 0.5) * in_.y * in_.y * 4.0 + 0.16 * (vnoise(vFrom * 2.3 + vPlant) - 0.5);
  float d = 0.0;
  for (int i = 0; i < 2; i++) {
    float gap = (i == 0 ? 0.17 : 0.29) * (species < 0.5 ? 0.68 : 1.0);     // a pine is scratched the densest
    float g = u / gap + (i == 0 ? 0.0 : vFrom.y * 1.5);                // the second set crosses the first
    float k = floor(g + 0.5), kr = hash(vec2(k, 5.0 + float(i) + 50.0 * patchId));
    float reach = (i == 0 ? 0.36 : 0.26) + 0.26 * kr * kr + zone;     // up to which tone this stroke climbs
    float px = abs(g - k - 0.3 * (kr - 0.5)) / max(fwidth(g), 1e-4);
    float on = 1.0 - smoothstep(reach - 0.03, reach, tone);
    float brk = smoothstep(0.30, 0.42, vnoise(vec2(k * 7.0 + vPlant, vFrom.y * 1.9)));
    d = max(d, on * brk * clamp(0.5 - (px - pen), 0.0, 1.0));
  }
  return d * (1.0 - smoothstep(0.05, 0.085, mpp));
}
// a pen stroke along an arc round m: its distance in card units; it runs from angle a0 over span
float arc(vec2 q, vec2 m, float r, float a0, float span) {
  vec2 d = q - m;
  float a = mod(atan(d.y, d.x) - a0, 6.28319);
  if (a < span) return abs(length(d) - r);
  vec2 e0 = m + r * vec2(cos(a0), sin(a0)), e1 = m + r * vec2(cos(a0 + span), sin(a0 + span));
  return min(length(q - e0), length(q - e1));
}
void main() {
  if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;
  float R = vCard.x, kind = vCard.y, mpp = vCard.z;
  float seed = vTone.y;
  vec2 wp = vFrom + vPlant;
  vec3 col = uInk;
  float a = 1.0;
  // the hand: the pen presses and lifts along the edge
  float hand = vnoise(wp * 1.9 + 7.0) * 0.6 + vnoise(wp * 5.3) * 0.4;
  if (kind < 0.5) {
    float w = vPen * (0.15 + 1.6 * hand) * smoothstep(0.17, 0.28, hand);
    float sd = (length(vQ) - scallop(vQ, seed, vTone.z)) * R / mpp - w;
    a = clamp(0.5 - sd, 0.0, 1.0) * step(-w - 1.3, sd);          // a ring, not a disc: no dark through the seams of the wash
  } else if (kind > 3.5 && kind < 4.5) {
    float w = vPen * (0.45 + 0.7 * hand) * mix(0.6, 1.0, smoothstep(1.0, 5.0, R / mpp));
    a = clamp(0.5 - ((abs(vQ.x) - 1.0) * R / mpp - w), 0.0, 1.0);
  } else if (kind > 5.5) {
    // a twig: pen at its edges, bark between them where it is wide enough, gone before its end
    float w = max(R / mpp, 0.3 * vPen) * smoothstep(0.0, 0.35, vTone.x), in_ = w - abs(vQ.x) * R / mpp;
    a = clamp(0.5 + in_, 0.0, 1.0);
    if (a < 0.45) discard;                                // hardly see-through: it writes depth, and what is behind may come later
    col = mix(uInk, ramp(0.5, 3.0), 0.22 + 0.78 * smoothstep(0.7, 1.6, in_ - 0.35 * vPen));
  } else if (kind > 2.5 && kind < 3.5) {
    // the leaf marks
    float px = R / mpp, d = 9.0;
    float t = fract(seed * 13.7);
    {
      // a comma, a curl of two leaves, or a small v: the leaf marks of a pen that hardly leaves the paper
      float a0 = t * 3.4 - 0.9;
      if (seed < 0.7) {
        d = arc(vQ, vec2(0.0), 0.5, a0, 1.3 + 1.5 * fract(seed * 5.1));
        if (seed > 0.4) d = min(d, arc(vQ, vec2(0.6 * cos(a0 - 0.5), 0.6 * sin(a0 - 0.5)), 0.24, a0 - 0.9, 2.2));
      } else {
        d = min(arc(vQ, vec2(-0.55, -0.5), 0.75, 0.2 + 0.5 * t, 0.9), arc(vQ, vec2(0.62, -0.3), 0.6, 2.2 + 0.4 * t, 0.8));
      }
    }
    float w = 0.5 * vPen * (0.3 + 0.45 * hand);
    a = clamp(0.5 - (d * px - w), 0.0, 1.0) * 0.85 * smoothstep(3.0, 6.5, px);
  } else {
    float tone = vTone.x;
    float blot = vnoise(wp * 0.6 + 3.0) * 0.45 + vnoise(wp * 1.6 + 11.0) * 0.33 + vnoise(wp * 4.1) * 0.22 - 0.5;       // where the wash ran and dried
    if (kind < 1.5) {
      col = ramp(tone + 0.5 * blot, vTone.z);
    } else if (kind < 2.5) {
      float sd = (length(vQ) - scallop(vQ, seed, vTone.z)) * R / mpp;
      if (sd > 0.0) discard;                              // a clean cut: a soft edge here would let the ink behind through as dots
      // each clump is its own small dab: lighter on its crown, the pigment pooled in its lower edge
      float pool = smoothstep(0.35, 0.85, length(vQ)) * smoothstep(0.3, -0.6, vQ.y);
      tone += 0.10 * vQ.y - 0.26 * pool * (1.2 - tone) + 0.16 * (hash(vec2(seed * 57.0, 3.0)) - 0.5) + 0.5 * blot;
      col = ramp(tone, vTone.z);
      // where the brush ran thin the paper shines through
      col = mix(col, mix(ramp(1.0, vTone.z), uPaper, 0.35), (abs(vTone.z - 1.0) < 0.5 ? 0.1 : 0.25) * smoothstep(0.08, 0.20, blot) * smoothstep(0.4, 0.9, tone));
      col = mix(col, uInk, (abs(vTone.z - 1.0) < 0.5 ? 0.72 : 0.5) * hatching(tone - 0.25 * blot, mpp, 0.2 * vPen, vTone.z));
      if (abs(vTone.z - 1.0) > 0.5) {
        // many clumps carry a short scalloped arc of pen on their upper edge, more of them down in the shade
        float turn = (hash(vec2(seed * 31.0, 7.0)) - 0.5) * 1.9, some = hash(vec2(seed * 77.0, 1.0)), wide_ = hash(vec2(seed * 13.0, 9.0));
        float facing = dot(vQ, vec2(sin(turn), cos(turn))) / max(length(vQ), 1e-3);
        float w = (vTone.z > 1.5 ? 0.55 : 0.36) * vPen * (0.5 + hand) * smoothstep(0.25 + 0.55 * wide_, 0.75 + 0.25 * wide_, facing);
        float arc_ = clamp(0.5 + w - abs(sd + 0.5 + w), 0.0, 1.0) * step(0.12, w);
        col = mix(col, uInk, 0.9 * arc_ * step(some, 0.95 - 0.55 * vTone.x) * smoothstep(2.5, 6.0, R / mpp));
      }
    } else {
      a = clamp(0.5 - (abs(vQ.x) - 1.0) * R / mpp, 0.0, 1.0);
      float streak = vnoise(vec2(vQ.x * 2.5 + seed * 40.0, vQ.y * 1.4));
      col = ramp(tone - 0.34 * smoothstep(-0.1, 1.0, vQ.x) + 0.35 * (streak - 0.5), vTone.z);
      // a few strokes of bark
      float bk = vnoise(vec2(vQ.x * 3.0 + seed * 17.0, vQ.y * 0.9 + 5.0));
      col = mix(col, uInk, 0.55 * smoothstep(0.70, 0.76, bk) * smoothstep(3.0, 7.0, R / mpp));
    }
    // the paper's grain, where a pixel is fine enough to show it
    float g = vnoise(wp * 9.0) * 0.5 + vnoise(wp * 23.0) * 0.5 - 0.5;
    col *= 1.0 + 0.16 * g * (1.0 - smoothstep(0.03, 0.12, mpp));
  }
  if (a < (kind < 0.5 || (kind > 3.5 && kind < 4.5) ? 0.3 : 0.04)) discard;
  float dist = uMPerW > 0.0 ? vW * uMPerW : 0.0;
  col = mix(col, uHazeCol, 0.8 * smoothstep(uHaze.x, uHaze.y, dist));
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;function J0(e=vo(),t=.17){const a=s0.flat().map(r=>new yt(r));return new Oo({uniforms:{...e,uRamp:{value:a},uInk:{value:new yt(a0)},uPaper:{value:new yt(fn)}},defines:{PUSH:t.toFixed(3)},vertexShader:Z0,fragmentShader:X0,side:No,transparent:!0,depthWrite:!0,depthTest:!0})}const ce=(e,t,a=1)=>[e[0]+t[0]*a,e[1]+t[1]*a,e[2]+t[2]*a],Gn=(e,t,a)=>e.map((r,i)=>r+(t[i]-r)*a),ve=e=>{const t=Math.hypot(...e)||1;return e.map(a=>a/t)};function Xn(e,t){return a=>{let r=0;for(const{c:i,r:s}of e){const d=Math.hypot((a[0]-i[0])/s[0],(a[1]-i[1])/s[1],(a[2]-i[2])/s[2]);r+=Math.exp(-(d-1)*Math.min(s[0],s[1],s[2])/t)}return-Math.log(Math.max(r,1e-300))*t}}function Sn(e,t,a,r){let i=0,s=r;if(e(ce(t,a,s))<0)return ce(t,a,s);const d=24;for(let n=d-1;n>=0;n--){const l=r*n/d;if(e(ce(t,a,l))<0){i=l;break}s=l}for(let n=0;n<10;n++){const l=(i+s)/2;e(ce(t,a,l))<0?i=l:s=l}return ce(t,a,(i+s)/2)}const Fs=(e,t,a=.004)=>ve([0,1,2].map(r=>{const i=[...t],s=[...t];return i[r]+=a,s[r]-=a,e(i)-e(s)}));function Jn(){const e=Object.fromEntries(Object.values(ge).map(n=>[n,{pos:[],nor:[],card:[],tone:[],idx:[]}])),t=(n,l,m,u,f)=>(n.pos.push(...l),n.nor.push(...m),n.card.push(...u),n.tone.push(...f),n.pos.length/3-1);return{card:(n,l,m,u,f,g,h)=>{const v=e[n],p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([c,y])=>t(v,l,m,[c,y,u,n],[f,g,h]));v.idx.push(p[0],p[1],p[2],p[0],p[2],p[3])},limb:(n,l,m)=>{for(const u of[ge.limbInk,ge.limb]){const f=e[u];let g=0,h=null;n.forEach(({p:v,r:p},c)=>{c&&(g+=Math.hypot(...ce(v,n[c-1].p,-1)));const y=ve(ce(n[Math.min(c+1,n.length-1)].p,n[Math.max(c-1,0)].p,-1)),b=[-1,1].map(S=>t(f,v,y,[S,g*40,p,u],[l,m,Wo.bark]));h&&f.idx.push(h[0],h[1],b[1],h[0],b[1],b[0]),h=b})}},twig:(n,l)=>{const m=e[ge.twig];let u=null;n.forEach(({p:f,r:g},h)=>{const v=ve(ce(n[Math.min(h+1,n.length-1)].p,n[Math.max(h-1,0)].p,-1)),p=[-1,1].map(c=>t(m,f,v,[c,0,g,ge.twig],[1-h/(n.length-1),l,Wo.bark]));u&&m.idx.push(u[0],u[1],p[1],u[0],p[1],p[0]),u=p})},body:(n,l,m,u)=>{const f=e[ge.body],g=n.map(({p:h,n:v})=>t(f,h,v,[0,0,.01,ge.body],[m(h,v),0,u]));for(const h of l)f.idx.push(g[h[0]],g[h[1]],g[h[2]])},finish:()=>{const n=[ge.limbInk,ge.ink,ge.limb,ge.body,ge.wash,ge.twig,ge.mark].map(g=>e[g]),l=new Ye,m=g=>new Float32Array(n.flatMap(h=>h[g]));l.setAttribute("position",new Wt(m("pos"),3)),l.setAttribute("normal",new Wt(m("nor"),3)),l.setAttribute("aCard",new Wt(m("card"),4)),l.setAttribute("aTone",new Wt(m("tone"),3));const u=[];let f=0;for(const g of n){for(const h of g.idx)u.push(f+h);f+=g.pos.length/3}return l.setIndex(u),l.userData.triangles=u.length/3,l.userData.height=1,l}}}function Yn(e,t,a){const[r,i]=t.net,s=[],d=[],n=t.flat??1;for(let u=0;u<=r;u++)for(let f=0;f<i;f++){const g=u/r,h=f/i*6.283,v=Math.cos(g*Math.PI),p=Math.sin(g*Math.PI)*n+1e-4,c=t.axis?Sn(t.field,[0,t.axis[1]+(t.axis[0]-t.axis[1])*g,0],[Math.cos(h),0,Math.sin(h)],.2):Sn(t.field,t.centre,ve([Math.cos(h)*p,v,Math.sin(h)*p]),t.reach),y=Fs(t.field,c);if(s.push({p:ce(c,y,-(t.inset??.75)*t.size),n:y}),u){const b=(u-1)*i,S=u*i,k=(f+1)%i;d.push([b+f,S+f,S+k],[b+f,S+k,b+k])}}e.body(s,d,t.tone,t.species);const l=t.tries??5e3,m=[];for(let u=0;u<l;u++){const f=1-2*a(),g=a()*6.283,h=Math.sqrt(1-f*f),v=t.axis?ve([Math.cos(g),.25,Math.sin(g)]):ve([Math.cos(g)*h*(t.flat??1),f,Math.sin(g)*h*(t.flat??1)]),p=Sn(t.field,t.axis?[0,t.axis[0]+(t.axis[1]-t.axis[0])*(u?a():1),0]:t.centre,v,t.axis?.2:t.reach),c=t.size*(.65+.8*a()*a()+.15*a())*(t.taper?t.taper(p):1);if(m.some(b=>Math.hypot(b.p[0]-p[0],b.p[1]-p[1],b.p[2]-p[2])<(b.r+c)*.5*t.gap))continue;const y=Fs(t.field,p);m.push({p:ce(p,y,-(t.sink??0)),r:c,n:y,seed:a()})}for(const u of m){const f=t.tone(u.p,u.n);e.card(ge.ink,u.p,u.n,u.r,f,u.seed,t.species),e.card(ge.wash,u.p,u.n,u.r,f,u.seed,t.species)}if(t.marks)for(const u of m){const f=t.tone(u.p,u.n);a()>t.marks(f,u.p)||e.card(ge.mark,ce(u.p,[a()-.5,a()-.5,a()-.5],u.r),u.n,u.r*(.25+.4*a()),f,a(),t.species)}return m.length}const Ps=(e,t,a,r,i,s)=>Array.from({length:s+1},(d,n)=>{const l=n/s;return{p:[0,1,2].map(m=>(1-l)*(1-l)*e[m]+2*(1-l)*l*t[m]+l*l*a[m]),r:r+(i-r)*l}}),Rs=(e,t,a)=>{const r=Math.cos(a),i=Math.sin(a),s=(t[0]*e[0]+t[1]*e[1]+t[2]*e[2])*(1-r);return[e[0]*r+(t[1]*e[2]-t[2]*e[1])*i+t[0]*s,e[1]*r+(t[2]*e[0]-t[0]*e[2])*i+t[1]*s,e[2]*r+(t[0]*e[1]-t[1]*e[0])*i+t[2]*s]},Go=(e,t)=>[Math.cos(e)*Math.cos(t),Math.sin(t),Math.sin(e)*Math.cos(t)];function Vo(e,t,a,r,i,s,d=[0,0,0]){const n=.36*Math.hypot(...ce(a,e,-1)),l=ce(e,t,n),m=ce(a,r,-n);return{r0:i,r1:s,at:u=>{const f=1-u,g=Math.sin(u*6.283)*(1-.4*u);return[0,1,2].map(h=>f*f*f*e[h]+3*f*f*u*l[h]+3*f*u*u*m[h]+u*u*u*a[h]+g*d[h])},along:u=>{const f=1-u;return ve([0,1,2].map(g=>f*f*(l[g]-e[g])+2*f*u*(m[g]-l[g])+u*u*(a[g]-m[g])))},r:u=>i+(s-i)*u}}const En=(e,t)=>Array.from({length:t+1},(a,r)=>({p:e.at(r/t),r:e.r(r/t)}));function Y0({R:e,lean:t,foot:a,inside:r,seed:i,rnd:s}){const d=[],n=p=>1+p*(2*s()-1),l=p=>{const c=s()*6.283;return[Math.cos(c)*p,.6*(s()-.5)*p,Math.sin(c)*p]},m=(p,c,y,b)=>{const S={order:p,from:c,t:y,wood:b};return d.push(S),S},u=s()*6.283,f=i%2===1,g=f?[u,u+Math.PI]:[u];for(const[p,c]of g.entries()){const y=[t+Math.cos(c)*e*(f?.36:.16),.775,Math.sin(c)*e*(f?.36:.16)],b=f?[Math.cos(c)*.045,-.03,Math.sin(c)*.045]:[0,-.03,0],S=m(0,null,0,Vo(b,Go(c+2.2,1.45),y,Go(c,1),f?.0225:.028,.0075,l(.022))),k=f?4:6;let P=c+(f?.5*(s()-.5):s()*6.283);for(let $=0;$<k;$++){const G=$/(k-1),E=.64+.025*p+(f?.23:.24)*G+.014*s(),I=S.wood.at(E),C=Math.sqrt(1-G),dt=e*(.42+.36*C)*n(.08),W=[t+Math.cos(P)*dt+(f?I[0]-t:0)*.55,0,Math.sin(P)*dt+(f?I[2]:0)*.55],Z=Math.hypot(W[0]-t,W[2]),st=Math.min(1,e*.8/Z);W[0]=t+(W[0]-t)*st,W[2]*=st,W[1]=a(W[0],W[2])-.004;const ct=Math.atan2(W[2]-I[2],W[0]-I[0]),bt=S.wood.r(E),kt=m(1,S,E,Vo(I,Go(ct+.5*(s()-.5),.72+.25*G),W,Go(ct+.5*(s()-.5),.15+.35*G),bt*(.86-.12*G),.0042,l(.02*Math.hypot(...ce(W,I,-1)))));h(kt,$<2?5:4),P+=2.44*n(.12)}h(S,3,.9)}function h(p,c,y=.4){let b=s()<.5?-1:1;for(let S=0;S<c;S++,b=-b){const k=y+(.97-y)*(S+.25*s())/(c-.4),P=p.wood.at(k),$=p.wood.along(k),G=ve(Rs([$[0],0,$[2]],[0,1,0],b*.72*n(.2))),E=e*(.34-.14*k)*n(.18),I=ce(P,G,E);I[1]=a(I[0],I[2])+.012;const C=ve([G[0],.55,G[2]]),dt=r(I),W=m(2,p,k,Vo(P,ve(Gn($,C,.55)),dt,ve(ce(ve(ce(dt,P,-1)),[0,.35,0])),Math.min(p.wood.r(k)*.72,.0075),.002));v(W,4)}}function v(p,c,y=.38){let b=s()<.5?-1:1;for(let S=0;S<c;S++,b=-b){const k=y+(1-y)*S/(c-.6),P=p.wood.at(k),$=p.wood.along(k),G=ve(Rs([$[0],0,$[2]],[0,1,0],b*.6*n(.3))),E=r(ce(P,[G[0],1*n(.3),G[2]],.062*n(.3)));m(3,p,k,Vo(P,ve(Gn($,ve(ce(E,P,-1)),.6)),E,ve(ce(ve(ce(E,P,-1)),[0,.3,0])),Math.min(p.wood.r(k)*.7,.0018),6e-4))}}return d}function tr(e=0,t=0){const a=t>0,r=t>1,i=Ee(4242+e*101),s=Jn(),d=.44+.04*i(),n=.8,l=.03*(i()-.5),m=[{c:[l,n,0],r:[d*.72,.07,d*.72]}],u=8,f=i()*6.283;for(let E=0;E<u;E++){const I=f+(E+.35*(i()-.5))/u*6.283,C=d*(.58+.12*i());m.push({c:[l+Math.cos(I)*C,n-.018-.025*i(),Math.sin(I)*C],r:[d*.33,.04+.018*i(),d*.33]})}for(let E=0;E<4;E++){const I=f+E*1.7+i(),C=d*.38*i();m.push({c:[l+Math.cos(I)*C,n+.056,Math.sin(I)*C],r:[d*.32,.052,d*.34]})}const g=Xn(m,.014),h=[l,n+.02,0],v=(E,I)=>n-.012-.062*Math.pow(Math.hypot(E-l,I)/d,2),p=E=>v(E[0],E[2])+.012*Math.sin(E[0]*23+e)*Math.sin(E[2]*21+2*e)-E[1],c=E=>{const I=g(E),C=p(E),dt=Math.max(0,.03-Math.abs(I-C))/.03;return Math.max(I,C)+dt*dt*.0075},y=E=>Math.sin(E[0]*15+e*2+3*E[2])*Math.sin(E[2]*13+e+4*E[1])+.6*Math.sin(E[0]*31+1)*Math.sin(E[2]*34+9*E[1]+e);Yn(s,{field:c,centre:h,reach:.6,size:r?.095:a?.044:.031,sink:r?.03:a?.012:0,gap:r?1.2:a?1.05:.95,net:r?[4,8]:a?[6,10]:[10,20],tone:(E,I)=>{const C=Math.max(0,(E[1]-v(E[0],E[2])+.02)/(n+.15-v(E[0],E[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(C,.8)+.08*I[1]+.17*y(E)))},species:Wo.pine,tries:r?500:a?1500:5e3,flat:3,marks:a?null:E=>.3-.2*E},i);const S=E=>{let I=[E[0],Math.min(E[1],n+.055),E[2]];for(let C=0;C<14&&c(I)>-.01;C++)I=Gn(I,[l,n+.01,0],.07);return I},k=Ee(9001+e*37),P=[[9,7,4,3],[6,5,3,0],[3,2,0,0]][t],$=Y0({R:d,lean:l,foot:v,inside:S,seed:e,rnd:k}),G=new Map($.filter(E=>E.order===2).map(E=>{let I=0;for(;I<1&&E.wood.at(I)[1]<v(E.wood.at(I)[0],E.wood.at(I)[2])-.004;)I+=.05;return[E,Math.min(1,I)]}));for(const E of $){const{order:I,wood:C,from:dt}=E,W=P[I],Z=C.r0*977%1;if(W){if(I<3&&s.limb(En(C,W),I?.54:.58,Z),!a&&I===2&&G.get(E)<.95){const st=G.get(E);s.twig(En({at:ct=>C.at(st+(1-st)*ct),r:ct=>.0024-.0017*ct},W),Z)}I===3&&dt.order===2&&s.twig(En(C,W),Z)}}return s.finish()}function er(e=0,t=0){const a=t>0,r=t>1,i=Ee(777+e*53),s=Jn(),d=.056+.01*i(),n=[];for(let u=0;u<9;u++){const f=u/8,g=d*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*f,.55)),.8),h=i()*6.283;n.push({c:[Math.cos(h)*g*.14,.1+.8*f,Math.sin(h)*g*.14],r:[g,.1,g]})}const l=Xn(n,.008);return Yn(s,{field:l,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:r?.075:a?.05:.033,taper:u=>1-.62*Math.max(0,(u[1]-.55)/.45),gap:r?.95:a?.74:.72,net:r?[5,5]:a?[7,6]:[14,9],inset:a?.05:.35,tone:(u,f)=>Math.max(0,Math.min(1,.3+.3*u[1]+.2*(f[1]+.2)+.12*Math.sin(u[1]*37+Math.atan2(u[2],u[0])*3))),species:Wo.cypress,tries:a?500:3e3,marks:()=>a?0:.12},i),s.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,i()),s.finish()}function Fo(e=0,t=!1,a=!1){const r=Ee(1777+e*71+(t?13:0)),i=Jn(),s=t?.42:0,d=1-s,n=t?.27:.5,l=[],m=t?7:6,u=r()*6.283;l.push({c:[0,s+d*.45,0],r:[n*.42,d*.36,n*.42]});for(let h=0;h<m;h++){const v=u+h*2.4,p=n*(.52+.22*r()),c=s+d*(.2+.42*r());l.push({c:[Math.cos(v)*p,c,Math.sin(v)*p],r:[n*(.2+.12*r()),d*(.13+.08*r()),n*(.2+.12*r())]})}l.push({c:[n*.2*(r()-.5),s+d*.82,0],r:[n*.18,d*.15,n*.18]});const f=Xn(l,.012),g=(h,v)=>Math.max(0,Math.min(1,.18+.62*(h[1]-s)/d+.26*v[1]));if(Yn(i,{field:f,centre:[0,s+d*.45,0],reach:1.1,size:(t?.075:.12)*(a?1.75:1),gap:a?1.1:.95,net:a?[4,6]:[8,12],tone:g,species:Wo.bush,tries:a?300:1800},r),t)for(let h=0;h<(a?1:4);h++){const v=u+h*1.6,p=[.01,.3,0];i.limb(h?Ps(p,[Math.cos(v)*.09,.36,Math.sin(v)*.09],[Math.cos(v)*.15,s+d*.3,Math.sin(v)*.15],.012,.004,4):Ps([0,-.03,0],[.015,.15,0],[0,s+d*.4,0],.018,.009,4),.55,r())}return i.finish()}const Po=1200,de=(e,t,a=0)=>{let r=Math.imul(e|0,374761393)+Math.imul(t|0,668265263)+Math.imul(a|0,2147483647)|0;return r=Math.imul(r^r>>>13,1274126177),((r^r>>>16)>>>0)/4294967296};function or(e){const t=[...e].sort((s,d)=>s[0]-d[0]||s[1]-d[1]),a=(s,d,n)=>(d[0]-s[0])*(n[1]-s[1])-(d[1]-s[1])*(n[0]-s[0]),r=[],i=[];for(const s of t){for(;r.length>=2&&a(r[r.length-2],r[r.length-1],s)<=0;)r.pop();r.push(s)}for(const s of t.reverse()){for(;i.length>=2&&a(i[i.length-2],i[i.length-1],s)<=0;)i.pop();i.push(s)}return r.slice(0,-1).concat(i.slice(0,-1))}function _n(e,t,a){let r=!0,i=1/0;for(let s=0;s<e.length;s++){const d=e[s],n=e[(s+1)%e.length],l=n[0]-d[0],m=n[1]-d[1];l*(a-d[1])-m*(t-d[0])<0&&(r=!1);const u=Math.max(0,Math.min(1,((t-d[0])*l+(a-d[1])*m)/(l*l+m*m||1)));i=Math.min(i,Math.hypot(t-d[0]-u*l,a-d[1]-u*m))}return r?-i:i}const Ls=(e,t,a)=>{const r=Math.floor(e),i=Math.floor(t);let s=e-r,d=t-i;s=s*s*(3-2*s),d=d*d*(3-2*d);const n=de(r,i,a),l=de(r+1,i,a),m=de(r,i+1,a),u=de(r+1,i+1,a);return n+(l-n)*s+(m-n)*d+(n-l-m+u)*s*d},uo=160;function nr(e,t,a={}){if(e.length<3)return[];const r=a.reach??Po,i=or(e);let s=1/0,d=-1/0,n=1/0,l=-1/0;for(const[y,b]of i)s=Math.min(s,y),d=Math.max(d,y),n=Math.min(n,b),l=Math.max(l,b);const m=Ro.map(y=>new yt(y)),u=Lo.map(y=>new yt(y)),f=a.field??null,g=f?(y,b)=>f.at(y,b):(y,b)=>_n(i,y,b);let h=0,v=0;for(const[y,b]of i)h+=y/i.length,v+=b/i.length;const p=[],c=uo/2;for(let y=Math.floor((s-r)/uo);y<=Math.ceil((d+r)/uo);y++)for(let b=Math.floor((n-r)/uo);b<=Math.ceil((l+r)/uo);b++){const S=(y+.5)*uo,k=(b+.5)*uo,P=f?g(S,k)-c*1.42:_n(i,S,k);if(P<-c*1.5||P>r+c*1.5)continue;const $=Math.atan2(k-v,S-h)+(de(y,b,18)-.5)*1.3,G=P<200?$:de(y,b,4)*Math.PI,E=Math.cos(G),I=Math.sin(G),C=30+10*de(y,b,12),dt=50+30*de(y,b,13),W=de(y,b,14)*C,Z=de(y,b,15)*dt,st=c*1.42;for(let ct=Math.floor((-st-W)/C);ct*C+W<=st;ct++){const bt=ct*C+W;for(const kt of[-1,1]){let $t=-st,xt=0;for(;$t<st;){xt++;const X=y*7919+b*104729+ct*31+kt*17,it=8+6*de(X,xt,5),Y=9+4*de(X,xt,6),Mt=$t+it/2;$t+=it+(de(X,xt,16)<.25?.8+2.5*de(X,xt,17):.15);const Nt=((Mt-Z)%dt+dt)%dt;if(Nt<3.5+it/2||Nt>dt-3.5-it/2)continue;const lt=bt+kt*(2.6+Y/2),at=S+E*Mt-I*lt,ft=k+I*Mt+E*lt,Bt=it/2,jt=Y/2,Lt=[[-Bt,-jt],[Bt,-jt],[Bt,jt],[-Bt,jt]].map(([Ot,tt])=>[at+E*Ot-I*tt,ft+I*Ot+E*tt]);if(Lt.some(([Ot,tt])=>Math.abs(Ot-S)>c-2||Math.abs(tt-k)>c-2))continue;const oe=g(at,ft),Ut=f?3+Math.max(it,Y)/2:14;if(oe<Ut||oe>r)continue;if(f){const Ot=_n(i,at,ft);if(Ot<0&&(oe<26||Ot<-160))continue}const wt=oe/r,A=.7*Ls(at/260,ft/260,21)+.3*Ls(at/90,ft/90,22),K=.38+.42*wt;if(A<(wt<.15?K*(wt/.15)**2:K)||de(X,xt,3)<.06+.25*wt||a.keepOut&&(a.keepOut(at,ft)||Lt.some(([Ot,tt])=>a.keepOut(Ot,tt))))continue;const j=t(at,ft);if(j===null||!Number.isFinite(j))continue;const Q=Lt.flatMap((Ot,tt)=>{const re=Lt[(tt+1)%4];return[Ot,[(Ot[0]+re[0])/2,(Ot[1]+re[1])/2]]}),qt=Math.min(j,...Q.map(([Ot,tt])=>t(Ot,tt)).filter(Number.isFinite)),ne=a.lowY?[[at,ft],...Q].map(([Ot,tt])=>a.lowY(Ot,tt)).filter(Number.isFinite):[],Gt=ne.length?Math.max(0,qt-Math.min(...ne)):0,ae=sr(at,ft,j,E,I,it,Y,de(X,xt,7),de(X,xt,8),de(X,xt,9),de(X,xt,10),de(X,xt,11),m,u,j-qt,Gt);ae.d=oe,p.push(ae)}}}}return p}function sr(e,t,a,r,i,s,d,n,l,m,u,f,g,h,v=0,p=0){const c=-Zn-v,y=3.2*(1+Math.floor(n*2.4)),b=2.4+1.2*l,S=g[Math.floor(m*g.length)],k=h[Math.floor(u*h.length)].clone().multiplyScalar(.94+.1*f),P=(lt,at,ft)=>[e+r*lt-i*at,a+ft,t+i*lt+r*at],$=[],G=[],E=[],I=[],C=[],dt=[],W=(lt,at,ft,Bt,jt,Lt=[[0,0],[0,0],[0,0]])=>{const oe=[at[0]-lt[0],at[1]-lt[1],at[2]-lt[2]],Ut=[ft[0]-lt[0],ft[1]-lt[1],ft[2]-lt[2]];let wt=[oe[1]*Ut[2]-oe[2]*Ut[1],oe[2]*Ut[0]-oe[0]*Ut[2],oe[0]*Ut[1]-oe[1]*Ut[0]];const A=(lt[0]+at[0]+ft[0])/3-e,K=(lt[2]+at[2]+ft[2])/3-t;wt[0]*A+wt[2]*K+wt[1]*4<0&&([at,ft]=[ft,at],Lt=[Lt[0],Lt[2],Lt[1]],wt=wt.map(Q=>-Q));const j=Math.hypot(...wt)||1;[lt,at,ft].forEach((Q,qt)=>{$.push(...Q),G.push(wt[0]/j,wt[1]/j,wt[2]/j),E.push(Bt.r,Bt.g,Bt.b),I.push(p>0&&Q[1]<a+c-1e-4?Q[1]-a-c:Math.max(0,Q[1]-a)),C.push(jt),dt.push(...Lt[qt])})},Z=s/2,st=d/2,ct=.4,bt=[[-Z,-st],[Z,-st],[Z,st],[-Z,st]];for(let lt=0;lt<4;lt++){const[at,ft]=[bt[lt],bt[(lt+1)%4]];W(P(at[0],at[1],c-p),P(ft[0],ft[1],c-p),P(ft[0],ft[1],y),S,Et.outline,[[0,0],[1,0],[1,1]]),W(P(at[0],at[1],c-p),P(ft[0],ft[1],y),P(at[0],at[1],y),S,Et.outline,[[0,0],[1,1],[0,1]])}const kt=P(-Z+st,0,y+b),$t=P(Z-st,0,y+b),xt=[P(-Z-ct,-st-ct,y-.1),P(Z+ct,-st-ct,y-.1),P(Z+ct,st+ct,y-.1),P(-Z-ct,st+ct,y-.1)],X=k.clone().multiplyScalar(.95),it=[[0,0],[1,0],[1,1]],Y=[[0,0],[1,1],[0,1]],Mt=[[1,0],[0,1],[0,0]];W(xt[0],xt[1],$t,k,Et.outline,it),W(xt[0],$t,kt,k,Et.outline,Y),W(xt[2],xt[3],kt,X,Et.outline,it),W(xt[2],kt,$t,X,Et.outline,Y),W(xt[1],xt[2],$t,X,Et.outlineTri,Mt),W(xt[3],xt[0],kt,k,Et.outlineTri,Mt);const Nt=$.length/3;return{positions:new Float32Array($),normals:new Float32Array(G),colors:new Float32Array(E),heights:new Float32Array(I),shades:new Float32Array(Nt),mats:new Float32Array(C),ruvs:new Float32Array(dt),triangles:Nt/3,cx:e,cz:t,g:a,foot:a+c,deep:p,corners:bt.map(([lt,at])=>{const ft=P(lt,at,0);return[ft[0],ft[2]]})}}const ar=8,In=new WeakMap;function rr(e){return e?Array.isArray(e)?[e]:e.type==="Polygon"?e.coordinates:e.type==="MultiPolygon"?e.coordinates.flat():[]:[]}function ir(e,t,a,r){let i=1/0,s=-1/0;for(const n of r)for(const l of n)i=Math.min(i,l[1]),s=Math.max(s,l[1]);i=Math.max(0,Math.floor(i)),s=Math.min(a-1,Math.ceil(s));const d=[];for(let n=i;n<=s;n++){const l=n+.5;d.length=0;for(const m of r)for(let u=0,f=m.length;u<f;u++){const g=m[u],h=m[(u+1)%f];g[1]<=l!=h[1]<=l&&d.push(g[0]+(l-g[1])/(h[1]-g[1])*(h[0]-g[0]))}d.sort((m,u)=>m-u);for(let m=0;m+1<d.length;m+=2){const u=Math.max(0,Math.round(d[m])),f=Math.min(t-1,Math.round(d[m+1])-1);for(let g=u;g<=f;g++)e[n*t+g]=1}}for(const n of r)for(const l of n){const m=Math.floor(l[0]),u=Math.floor(l[1]);m>=0&&u>=0&&m<t&&u<a&&(e[u*t+m]=1)}}function qs(e,t,a,r,i){let s=0;r[0]=0,i[0]=-1/0,i[1]=1/0;for(let d=1;d<t;d++){let n=(e[d]+d*d-(e[r[s]]+r[s]*r[s]))/(2*d-2*r[s]);for(;n<=i[s];)s--,n=(e[d]+d*d-(e[r[s]]+r[s]*r[s]))/(2*d-2*r[s]);s++,r[s]=d,i[s]=n,i[s+1]=1/0}s=0;for(let d=0;d<t;d++){for(;i[s+1]<d;)s++;a[d]=(d-r[s])*(d-r[s])+e[r[s]]}}function fa(e,t={}){const a=e.lots??e;if(In.has(a))return In.get(a);const r=t.pad??1500,[i,s]=e.origin,d=111320*Math.cos(s*Math.PI/180),n=110574,l=W=>[(W[0]-i)*d,-(W[1]-s)*n],m=[];for(const W of e.lots??[])m.push([W.polygon.map(l)]);for(const W of e.landmarks??[])W.polygon&&m.push(rr(W.polygon).map(Z=>Z.map(l)));for(const W of["street","squares","gardens","yard_gardens"]){const Z=e[W];if(!Z)continue;const st=Z.type==="Polygon"?[Z.coordinates]:Z.type==="MultiPolygon"?Z.coordinates:[];for(const ct of st)m.push(ct.map(bt=>bt.map(l)))}let u=1/0,f=1/0,g=-1/0,h=-1/0;for(const W of m)for(const Z of W[0]??[])u=Math.min(u,Z[0]),f=Math.min(f,Z[1]),g=Math.max(g,Z[0]),h=Math.max(h,Z[1]);Number.isFinite(u)||(u=-250,f=-250,g=250,h=250);const v=ar;u=Math.floor((u-r)/v)*v,f=Math.floor((f-r)/v)*v;const p=Math.ceil((g+r-u)/v)+1,c=Math.ceil((h+r-f)/v)+1,y=new Uint8Array(p*c);for(const W of m)ir(y,p,c,W.map(Z=>Z.map(st=>[(st[0]-u)/v,(st[1]-f)/v])));const b=1e12,S=Math.max(p,c),k=new Float64Array(S),P=new Float64Array(S),$=new Int32Array(S),G=new Float64Array(S+1),E=new Float64Array(p*c);for(let W=0;W<p*c;W++)E[W]=y[W]?0:b;for(let W=0;W<p;W++){for(let Z=0;Z<c;Z++)k[Z]=E[Z*p+W];qs(k,c,P,$,G);for(let Z=0;Z<c;Z++)E[Z*p+W]=P[Z]}for(let W=0;W<c;W++){for(let Z=0;Z<p;Z++)k[Z]=E[W*p+Z];qs(k,p,P,$,G);for(let Z=0;Z<p;Z++)E[W*p+Z]=P[Z]}const I=new Float32Array(p*c);for(let W=0;W<p*c;W++)I[W]=Math.sqrt(E[W])*v;const C=(W,Z)=>{const st=(W-u)/v-.5,ct=(Z-f)/v-.5,bt=Math.floor(st),kt=Math.floor(ct);if(bt<0||kt<0||bt>=p-1||kt>=c-1)return r*2;const $t=st-bt,xt=ct-kt,X=kt*p+bt;return(I[X]*(1-$t)+I[X+1]*$t)*(1-xt)+(I[X+p]*(1-$t)+I[X+p+1]*$t)*xt},dt={x0:u,z0:f,cell:v,w:p,h:c,dist:I,at:C,inside:(W,Z)=>C(W,Z)<v*.5,toLngLat:(W,Z)=>[i+W/d,s-Z/n]};return In.set(a,dt),dt}const lr=100,cr=72,fr=40,Tn=70,hr=600,ur=300,Fn=800,dr=170,pr=12,Cs=65,mr=120,Ws={pine:[3,3,1],cypress:[1,1,1]},gr=.26,vr=510,Pn=260,ha=6,yr=.5,Ns=30,Os=e=>e<0?0:e>1?1:e;function br(e,t,a=.56){let r=e;const i=r[0],s=r[r.length-1];i[0]===s[0]&&i[1]===s[1]&&(r=r.slice(0,-1));const d=r.length,n=r.map(t),l=[{polygon:e,shared:[]}];if(d<4||d>8)return l;let m=0;for(let y=0;y<d;y++){const b=n[y],S=n[(y+1)%d],k=n[(y+2)%d],P=Math.sign((S[0]-b[0])*(k[1]-S[1])-(S[1]-b[1])*(k[0]-S[0]));if(P&&m&&P!==m)return l;m=m||P}const u=n.reduce((y,b)=>[y[0]+b[0]/d,y[1]+b[1]/d],[0,0]);let f=1/0,g=0;for(let y=0;y<d;y++){const b=n[y],S=n[(y+1)%d],k=Math.hypot(S[0]-b[0],S[1]-b[1])||1,P=Math.abs((S[0]-b[0])*(u[1]-b[1])-(S[1]-b[1])*(u[0]-b[0]))/k;f=Math.min(f,P),g=Math.max(g,P)}if(f<20)return l;const h=r.reduce((y,b)=>[y[0]+b[0]/d,y[1]+b[1]/d],[0,0]),v=r.map(y=>[h[0]+(y[0]-h[0])*a,h[1]+(y[1]-h[1])*a]),p=r.map((y,b)=>({polygon:[y,r[(b+1)%d],v[(b+1)%d],v[b]],shared:[1,3]})),c=.41*((1-a)*g)/2;return[{polygon:v,shared:[],core:!0,lift:Math.max(1,Math.ceil(c/3.2))},...p].map(y=>({...y,lift:y.lift??Math.max(1,Math.ceil(c/3.2))}))}function Qo(e,t=null){let a=0;for(const h of e)a+=h.triangles*3;const r=new Float32Array(a*3),i=new Int8Array(a*3),s=new Uint8Array(a*3),d=new Float32Array(a),n=new Uint8Array(a),l=new Uint8Array(a),m=new Int16Array(a*2),u=t?new Uint16Array(a):null;let f=0;e.forEach((h,v)=>{const p=h.triangles*3;r.set(h.positions,f*3),d.set(h.heights,f);for(let c=0;c<p*3;c++)i[f*3+c]=Math.round(h.normals[c]*127),s[f*3+c]=Math.round(Os(h.colors[c])*255);for(let c=0;c<p;c++)n[f+c]=Math.round(Os(h.shades[c])*255),l[f+c]=h.mats[c],m[(f+c)*2]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[c*2]*qo))),m[(f+c)*2+1]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[c*2+1]*qo))),u&&(u[f+c]=t[v]);f+=p});const g=new Ye;return g.setAttribute("position",new Wt(r,3)),g.setAttribute("normal",new Wt(i,3,!0)),g.setAttribute("color",new Wt(s,3,!0)),g.setAttribute("height",new Wt(d,1)),g.setAttribute("shade",new Wt(n,1,!0)),g.setAttribute("mat",new Wt(l,1)),g.setAttribute("ruv",new Wt(m,2)),u&&g.setAttribute("hid",new Wt(u,1)),g.userData.triangles=a/3,g}const Hs=e=>{let t=0;for(const i of e)t+=i.edges.length;const a=new Float32Array(t*7);let r=0;for(const i of e)for(const s of i.edges)a[r++]=s[0],a[r++]=s[1],a[r++]=s[2],a[r++]=s[3],a[r++]=s[4],a[r++]=s[5],a[r++]=Hn[s[6]]??.5;return a};function Ds(e,t,a,r=22){const s=[],d=[],n=f=>f[0]>a[0]-500&&f[0]<a[2]+500&&f[1]>a[1]-500&&f[1]<a[3]+500;for(const f of e?.features??[]){const g=f.geometry;if(!g)continue;const h=f.properties?.kind,v=g.type==="Polygon"?[g.coordinates]:g.type==="MultiPolygon"?g.coordinates:[],p=g.type==="LineString"?[g.coordinates]:g.type==="MultiLineString"?g.coordinates:[];if(h==="area")for(const c of v)for(const y of c){const b=y.map(t);b.some(n)&&s.push(b)}for(const c of h==="river"?p:[]){const y=c.map(t);if(y.some(n))for(let b=1;b<y.length;b++)d.push([y[b-1],y[b],r+8])}}for(const f of s)for(let g=0;g<f.length;g++)d.push([f[g],f[(g+1)%f.length],r]);if(!d.length)return null;const l=new Map;for(const f of d){const[g,h,v]=f;for(let p=Math.floor((Math.min(g[0],h[0])-v)/100);p<=Math.floor((Math.max(g[0],h[0])+v)/100);p++)for(let c=Math.floor((Math.min(g[1],h[1])-v)/100);c<=Math.floor((Math.max(g[1],h[1])+v)/100);c++){const y=`${p},${c}`;l.has(y)||l.set(y,[]),l.get(y).push(f)}}const m=s.map(f=>[Math.min(...f.map(g=>g[0])),Math.min(...f.map(g=>g[1])),Math.max(...f.map(g=>g[0])),Math.max(...f.map(g=>g[1]))]),u=(f,g)=>{let h=!1;for(let v=0;v<s.length;v++){const p=s[v],c=m[v];if(!(f<c[0]||f>c[2]||g<c[1]||g>c[3]))for(let y=0,b=p.length-1;y<p.length;b=y++)p[y][1]>g!=p[b][1]>g&&f<(p[b][0]-p[y][0])*(g-p[y][1])/(p[b][1]-p[y][1])+p[y][0]&&(h=!h)}return h};return(f,g)=>{for(const[h,v,p]of l.get(`${Math.floor(f/100)},${Math.floor(g/100)}`)??[]){const c=v[0]-h[0],y=v[1]-h[1],b=Math.max(0,Math.min(1,((f-h[0])*c+(g-h[1])*y)/(c*c+y*y||1)));if(Math.hypot(f-h[0]-b*c,g-h[1]-b*y)<p)return!0}return s.length>0&&u(f,g)}}const Ko=9,xr=["box","amphora","dolium","bowl"];function wr(e,t,a=ha){const r=e.sides,i={...e.pieces};let s=e.edges;if(r&&r.length){const n=[];for(let l=0;l<r.length;l+=Ko){const m=r[l+5],u=r[l+6];n.push(!(m||u)||(t[0]-r[l+7])*m+(t[2]-r[l+8])*u>-(yr+a))}if(n.some(l=>!l)){const l=(m,u,f)=>{const g=[];g.push(m.slice(0,r[u]));for(let h=0,v=0;h<r.length;h+=Ko,v++){const p=r[h+u],c=h+Ko<r.length?r[h+Ko+u]:f;n[v]&&g.push(m.slice(p,c))}return g};for(const[m,u]of xr.entries()){const f=e.pieces[u];if(!f?.length)continue;const g=l(f,m,f.length),h=new Array(g.reduce((p,c)=>p+c.length,0));let v=0;for(const p of g)for(const c of p)h[v++]=c;i[u]=h}s=l(e.edges,4,e.edges.length).flat()}}const d=e.pieces.eave;if(d?.length){const n=[];for(let l=0;l<d.length;l+=19){const m=t[0]-d[l+12],u=t[1]-d[l+13],f=t[2]-d[l+14],g=Math.hypot(d[l+4],d[l+6]),h=Math.hypot(d[l+8],d[l+10]),v=m*d[l+4]+u*d[l+5]+f*d[l+6]+a*g,p=m*d[l+8]+f*d[l+10]+a*h,c=b=>b>=0&&b<d.length&&d[b]===d[l]&&d[b+2]===d[l+2]&&Math.abs(Math.hypot(d[b+12]-d[l+12],d[b+13]-d[l+13],d[b+14]-d[l+14])-Ue)<.02,y=!c(l-19)||!c(l+19);if(v>-.3||p>-.3||y)for(let b=0;b<19;b++)n.push(d[l+b])}i.eave=n}return{pieces:i,edges:s}}const Mr=4;function kr(e,t,a,r){const i=[];for(let s=0;s<e.length;s++){const d=e[s],n=e[(s+1)%e.length],l=Math.max(1,Math.ceil(Math.hypot((n[0]-d[0])*t,(n[1]-d[1])*a)/r));for(let m=0;m<l;m++)i.push([d[0]+(n[0]-d[0])*m/l,d[1]+(n[1]-d[1])*m/l])}return i}function zr(e,t=()=>0,a={}){const[r,i]=e.origin,s=111320*Math.cos(i*Math.PI/180),d=110574,n=([x,q])=>[(x-r)*s,-(q-i)*d],l=t(r,i),m=(e.landmarks??[]).filter(x=>x.build==="hall"&&x.polygon?.length>=4).flatMap((x,q)=>{const O=Math.max(2,Math.round(x.height_m*.72/3.2)),et={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(q+1),hall:!0};return br(x.polygon,n).map((B,N)=>({...et,id:N?`M${q+1}.${N}`:`M${q+1}`,polygon:B.polygon,shared:B.shared,floors:B.core||!B.lift?O:Math.max(2,O-B.lift),seed:et.seed+N*31,hallRing:x.polygon}))}),u=x=>{const q=x.polygon.map(N=>t(...N)),O=Math.min(...q),et=Math.max(...q),B=Math.max(O,et-.33*x.floors*3.2);return{y:B,podium:B-O}},f=a.lowAt??null,g=(x,q)=>{const O=kr(x.polygon,s,d,Mr),et=Math.min(q,...O.map(N=>t(...N)-l)),B=f?O.map(N=>f(...N)).filter(N=>Number.isFinite(N)):[];return{podium:q-et,deep:B.length?Math.max(0,et-(Math.min(...B)-l)):0}},h=[...e.lots??[],...m].map(x=>{const q=x.polygon.map(n),O=la({...x,polygon:q}),et=x.hall?u(x):null,B=(x.hall?et.y:x.court?Math.max(...x.polygon.map(zt=>t(...zt))):t(...x.front??x.polygon[0]))-l,N=g(x,B),gt=Math.max(et?.podium??0,N.podium);return{lot:{...x,polygon:q,front:x.front?n(x.front):void 0,balcony_at:x.balcony_at?n(x.balcony_at):void 0,...gt>0?{podium:gt}:{},...N.deep>0?{deep:N.deep}:{}},groundY:B,shade:e.wall_shade?.[x.id],cx:O.cx,cz:O.cz,r:Math.max(...q.map(zt=>Math.hypot(zt[0]-O.cx,zt[1]-O.cz)))}}),v=(x,q,O)=>{const et=h[x];return $0(et.lot,et.groundY,et.shade,Ee(et.lot.seed??1),{detail:q,eaves:O})},p=a.uniforms??vo(),c=new ao;c.name="street-scene";const y=new Uint8Array(Math.max(1,h.length)),b=new cs(y,y.length,1,fs,za);b.magFilter=b.minFilter=hs,b.needsUpdate=!0,p.uNearFlags.value=b;const S=new cs(Float32Array.from(h.length?h.map(x=>x.groundY):[0]),Math.max(1,h.length),1,fs,Aa);S.magFilter=S.minFilter=hs,S.needsUpdate=!0,p.uGroundY.value=S;let k=0,P=0,$=0;const G=[],E=new Sa,I=new Ea,C=new so,dt=(x,q=!0,O=!1,et=!0)=>{C.multiplyMatrices(x,c.matrixWorld),E.setFromProjectionMatrix(C);for(const N of[...G,...ct,...X])I.copy(N.geometry.boundingSphere),I.radius+=5,N.visible=[0,1,2,3].every(gt=>E.planes[gt].distanceToPoint(I.center)>=-I.radius);for(const N of[...G,...ct])N.geometry.userData.shown===0&&(N.visible=!1);if(!q&&!O)for(const N of X)N.visible=!1;if(q)for(const N of X)N.userData.edge&&(N.visible=!1);const B=X.filter(N=>N.visible).length;if(O&&!q&&B>pr){if(!Y&&it.length&&(Y=new Xe(Qo(it),st),Y.frustumCulled=!1,Y.name="far-roofs-all",c.add(Y)),Y){for(const N of X)N.visible=!1;Y.visible=!0}}else Y&&(Y.visible=!1);if(q||!et)for(const N of ct)N.visible=!1;bt&&(bt.visible=!q&&et)},W={mesh:null,all:null,hids:null,total:0},Z=Co(p,{hideNear:!0}),st=Co(p),ct=[];let bt=null,kt=0,$t=[];if(h.length){const x=h.map((pt,St)=>v(St,0,!1));$t=x.map(pt=>({bush:[...pt.pieces.bushA,...pt.pieces.bushB],smallTree:pt.pieces.smallTree}));const q=new Map,O=new Map;h.forEach((pt,St)=>{const Kt=!!pt.lot.back,te=Kt?Fn:ur,ut=Kt?O:q,Ft=`${Math.floor(pt.cx/te)},${Math.floor(pt.cz/te)}`;ut.has(Ft)||ut.set(Ft,[]),ut.get(Ft).push(St)});for(const[pt,St,Kt]of[[q,G,"houses"],[O,ct,"back-houses"]])for(const[te,ut]of pt){const Ft=Qo(ut.map(_e=>x[_e]),ut);Ft.computeBoundingSphere();const Zt=new Uint32Array(ut.length+1);ut.forEach((_e,Ve)=>{Zt[Ve+1]=Zt[Ve]+x[_e].triangles*3}),Ft.userData.ids=ut,Ft.userData.starts=Zt,k+=Ft.userData.triangles;const Qt=new Xe(Ft,Z);Qt.frustumCulled=!1,Qt.name=St.length||Kt!=="houses"?`${Kt}-${te}`:"houses",c.add(Qt),St.push(Qt)}$=k*3*Ns;const et=pt=>{const St=Hs(pt.map(ut=>x[ut])),Kt=new Uint16Array(St.length/7);let te=0;for(const ut of pt)for(let Ft=0;Ft<x[ut].edges.length;Ft++)Kt[te++]=ut;return{segs:St,hids:Kt}},B=h.map((pt,St)=>St),N=et(B.filter(pt=>!h[pt].lot.back)),gt=et(B.filter(pt=>h[pt].lot.back));P=N.segs.length/7,W.all=N.segs.slice(),W.hids=N.hids.slice(),W.total=P;const zt=nn(N.segs,p,{hids:N.hids});W.mesh=zt,zt.name="ink",c.add(zt),gt.segs.length&&(kt=gt.segs.length/7,bt=nn(gt.segs,p,{hids:gt.hids}),bt.name="ink-back",c.add(bt))}let xt=0;const X=[];let it=[],Y=null;if(h.length&&a.groundFar){const x=s,q=d;let O=1/0,et=1/0,B=-1/0,N=-1/0;for(const ut of h)O=Math.min(O,ut.cx),et=Math.min(et,ut.cz),B=Math.max(B,ut.cx),N=Math.max(N,ut.cz);const gt=[O-Po,et-Po,B+Po,N+Po],zt=a.water?Ds(a.water,n,gt):null,pt=e.roads?.coordinates?.length?Ds({features:[{properties:{kind:"river"},geometry:e.roads}]},n,gt,3):null,St=zt&&pt?(ut,Ft)=>zt(ut,Ft)||pt(ut,Ft):zt??pt,Kt=nr(h.map(ut=>[ut.cx,ut.cz]),(ut,Ft)=>{const Zt=a.groundFar(r+ut/x,i-Ft/q);return Zt===null||!(Zt>.5)?null:Zt-l},{keepOut:St,field:e.origin?fa(e):null,lowY:f?(ut,Ft)=>{const Zt=f(r+ut/x,i-Ft/q);return Number.isFinite(Zt)?Zt-l:null}:null});it=Kt;const te=new Map;for(const ut of Kt){const Ft=`${ut.d<dr?"edge-":""}${Math.floor(ut.cx/Fn)},${Math.floor(ut.cz/Fn)}`;te.has(Ft)||te.set(Ft,[]),te.get(Ft).push(ut)}for(const[ut,Ft]of te){const Zt=Qo(Ft);Zt.computeBoundingSphere(),xt+=Zt.userData.triangles;const Qt=new Xe(Zt,st);Qt.frustumCulled=!1,Qt.name=`far-roofs-${ut}`,c.add(Qt),Qt.userData.edge=ut.startsWith("edge-"),X.push(Qt)}}const Mt=20,Nt=Math.cos(20*Math.PI/180),lt=.42,at={eye:null,forward:null,on:!1},ft=(x,q)=>{if(y[x])return!1;if(!q)return!0;const O=h[x],et=O.cx-q.eye[0],B=O.cz-q.eye[1],N=et*q.forward[0]+B*q.forward[1],gt=Math.hypot(et,B);return N+O.r<-Mt?!1:!(gt>80&&N+O.r+Mt<(gt-O.r-Mt)*lt)},Bt=x=>{at.eye=x?.eye??null,at.forward=x?.forward??null,at.on=!0;for(const q of[...G,...ct]){const O=q.geometry,{ids:et,starts:B}=O.userData;if(!et)continue;let N=O.index;N||(N=new Wt(new Uint32Array(B[et.length]),1),O.setIndex(N));const gt=N.array;let zt=0;for(let pt=0;pt<et.length;pt++)if(ft(et[pt],x))for(let St=B[pt];St<B[pt+1];St++)gt[zt++]=St;O.setDrawRange(0,zt),O.userData.shown=zt/3,N.needsUpdate=!0}if(W.mesh){const q=W.mesh.geometry,O=W.all,et=W.hids,B=q.getAttribute("aStart").data,N=B.array,gt=q.getAttribute("aHid").array;let zt=0;for(let pt=0;pt<W.total;pt++)if(ft(et[pt],x)){for(let St=0;St<7;St++)N[zt*7+St]=O[pt*7+St];gt[zt++]=et[pt]}q.instanceCount=zt,B.needsUpdate=!0,q.getAttribute("aHid").needsUpdate=!0,W.shown=zt}},jt=x=>{if(!x){(!at.on||at.eye)&&Bt(null);return}const q=at.eye,O=at.forward;(!q||Math.hypot(x.eye[0]-q[0],x.eye[1]-q[1])>=Mt||x.forward[0]*O[0]+x.forward[1]*O[1]<Nt)&&Bt(x)},Lt={eave:po(y0(),st,"roof.eave.unit",2048),imbrex:po(b0(),st,"roof.imbrex",1024),antefix:po(x0(),st,"roof.antefix",256),box:po(z0(),st,"box",2048)},oe=J0(p),Ut=(x,q)=>{const O=po(x,oe,q,64);return O.object.renderOrder=1,O};Lt.bushA=Ut(Fo(0),"bush-a"),Lt.bushB=Ut(Fo(1),"bush-b"),Lt.smallTree=Ut(Fo(2,!0),"small-tree");for(const x of Object.values(Lt))c.add(x.object);const wt={bush:Ut(Fo(0,!1,!0),"bush-far"),smallTree:Ut(Fo(2,!0,!0),"small-tree-far")};for(const x of Object.values(wt))c.add(x.object);const A=(x=null)=>{const q=$t.filter((O,et)=>{if(y[et])return!1;const B=h[et].cx-(x?.eye[0]??0),N=h[et].cz-(x?.eye[1]??0);return!x||B*x.forward[0]+N*x.forward[1]>-40&&Math.hypot(B,N)<Pn});for(const O of Object.keys(wt))wt[O].fill(q.map(et=>et[O]))};A();const K=a.kit??null,j=["amphora","dolium","bowl"],Q={};let qt=!1;const ne={r:1,g:1,b:1},Gt=(x=null)=>{if(!qt)return;const q=Object.fromEntries(Object.keys(Q).map(O=>[O,[]]));_t.forEach((O,et)=>{if(x){const ut=O.x-x.eye[0],Ft=O.z-x.eye[1],Zt=ut*x.forward[0]+Ft*x.forward[1],Qt=Math.hypot(ut,Ft);if(Zt<-40||Qt>vr||Qt>Cs&&Zt<Qt*gr)return}if(x&&!O.set&&et%3!==0&&Math.hypot(O.x-x.eye[0],O.z-x.eye[1])>Pn)return;const B=O.species==="cypress"?"cypress":"pine",N=x?Math.hypot(O.x-x.eye[0],O.z-x.eye[1],p.uEye.value.y-O.y)*15/(O.height_m||10):1/0,gt=N<Cs?0:N<mr||x&&O.set&&N<Pn?1:2,zt=`${B}-${et%Ws[B][gt]}-${gt}`,pt=Math.max(1,O.height_m||10),St=et*2.399963,Kt=Math.cos(St)*pt,te=Math.sin(St)*pt;Be(q[zt],[O.x,O.y,O.z],[Kt,0,te],[0,pt,0],[-te,0,Kt],ne)});for(const O of Object.keys(q))Q[O].fill([q[O]])},ae=()=>{if(qt||!K?.ready)return!1;for(const x of j){const q=K.get(x,2)??K.get(x,1);q&&(Lt[x]=po(q,st,`kit.${x}`,128),c.add(Lt[x].object))}for(const[x,q]of[["pine",tr],["cypress",er]])for(const[O,et]of Ws[x].entries())for(let B=0;B<et;B++){const N=`${x}-${B}-${O}`;Q[N]=Ut(q(B,O),N),c.add(Q[N].object)}for(const x of to)c.remove(x),x.geometry.dispose();return to.length=0,qt=!0,Gt(),!0},Ot=new Map,tt={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null},re=()=>{tt.mesh&&(c.remove(tt.mesh),tt.mesh.geometry.dispose(),tt.mesh=null),tt.ink&&(c.remove(tt.ink),tt.ink.geometry.dispose(),tt.ink.material.dispose(),tt.ink=null);for(const x of Object.values(Lt))x.fill([]);y.fill(0),b.needsUpdate=!0,Object.assign(tt,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null})},Ce=({eye:x,forward:q,ahead:O=Tn,enabled:et=!0})=>{const B=ae();if(!et||!h.length)return tt.focus&&(re(),Gt(),A()),jt(null),!1;B&&(tt.focus=null);const N=[x[0]+q[0]*Math.min(O,Tn),x[1]+q[1]*Math.min(O,Tn)];if(tt.focus&&Math.hypot(N[0]-tt.focus[0],N[1]-tt.focus[1])<fr){jt({eye:x,forward:q});const pt=p.uEye.value;return tt.faceEye&&Math.hypot(pt.x-tt.faceEye[0],pt.y-tt.faceEye[1],pt.z-tt.faceEye[2])>=ha&&ro(),!1}re(),tt.focus=N;const gt=[];if(h.forEach((pt,St)=>{if(Math.hypot(pt.cx-N[0],pt.cz-N[1])>lr)return;const te=pt.cx-x[0],ut=pt.cz-x[1],Ft=Math.hypot(te,ut)<=cr&&te*q[0]+ut*q[1]>-15,Zt=`${St}:${Ft?1:0}`;let Qt=Ot.get(Zt);Qt||(Qt=v(St,1,Ft),Ot.set(Zt,Qt),Ot.size>hr&&Ot.delete(Ot.keys().next().value)),gt.push(Qt),y[St]=255,tt.windows+=Qt.windows,tt.shutters+=Qt.shutters,tt.balconies+=Qt.features.includes("balcony")?1:0}),b.needsUpdate=!0,Bt({eye:x,forward:q}),tt.houses=gt.length,Gt({eye:x,forward:q}),A({eye:x,forward:q}),!gt.length)return!0;const zt=Qo(gt);return tt.triangles=zt.userData.triangles,tt.mesh=new Xe(zt,st),tt.mesh.frustumCulled=!1,tt.mesh.name="houses-near",c.add(tt.mesh),tt.list=gt,tt.ink=nn([],p),tt.ink.name="ink-near",c.add(tt.ink),ro(),!0};function ro(){const x=p.uEye.value,q=[x.x,x.y,x.z];tt.faceEye=q;const O=tt.list.map(B=>wr(B,q)),et=Hs(O);tt.edges=et.length/7,tt.ink&&(tt.ink.geometry.dispose(),tt.ink.geometry=ca(et));for(const B of Object.keys(Lt))Lt[B].fill(O.map(N=>N.pieces[B]??[]))}const se=new Map,Ct=40;h.forEach((x,q)=>{const O=x.lot.polygon.map(B=>B[0]),et=x.lot.polygon.map(B=>B[1]);for(let B=Math.floor(Math.min(...O)/Ct);B<=Math.floor(Math.max(...O)/Ct);B++)for(let N=Math.floor(Math.min(...et)/Ct);N<=Math.floor(Math.max(...et)/Ct);N++){const gt=`${B},${N}`;se.has(gt)||se.set(gt,[]),se.get(gt).push(q)}});const io=(x,q,O)=>{for(const et of[Math.floor((x-O)/Ct),Math.floor((x+O)/Ct)])for(const B of[Math.floor((q-O)/Ct),Math.floor((q+O)/Ct)])for(const N of se.get(`${et},${B}`)??[]){const gt=h[N].lot.polygon;let zt=!1,pt=1/0;for(let St=0,Kt=gt.length-1;St<gt.length;Kt=St++){const[te,ut]=gt[St],[Ft,Zt]=gt[Kt];ut>q!=Zt>q&&x<(Ft-te)*(q-ut)/(Zt-ut)+te&&(zt=!zt);const Qt=Ft-te,_e=Zt-ut,Ve=Math.max(0,Math.min(1,((x-te)*Qt+(q-ut)*_e)/(Qt*Qt+_e*_e||1)));pt=Math.min(pt,Math.hypot(x-te-Ve*Qt,q-ut-Ve*_e))}if(zt||pt<O)return!0}return!1},_t=(e.trees??[]).map(x=>{const[q,O]=n([x.lng,x.lat]);return{x:q,z:O,y:t(x.lng,x.lat)-l,species:x.species,height_m:x.height_m,variant:x.variant,set:!!x.set}}).filter(x=>x.set||!io(x.x,x.z,(x.height_m||10)*(x.species==="cypress"?.08:.2))),{meshes:to,triangles:lo}=K0(_t,p);for(const x of to)c.add(x);const Ge=()=>qt?Object.values(Q).reduce((x,q)=>x+q.triangles(),0):lo,We=()=>[...G,...ct].reduce((x,q)=>x+(q.visible?q.geometry.userData.shown??q.geometry.userData.triangles:0),0),Ne=()=>Y?[...X,Y]:X,co=()=>Ne().reduce((x,q)=>x+(q.visible?q.geometry.userData.triangles:0),0),Rt=()=>{const x=Object.fromEntries(Object.entries(Lt).map(([N,gt])=>[N,gt.count])),q=[...Object.values(Lt),...Object.values(wt)].reduce((N,gt)=>N+gt.triangles(),0),O=[...Object.values(Lt),...Object.values(wt)].filter(N=>N.count>0).length,et=Ge(),B=qt?Object.values(Q).filter(N=>N.count>0).length:to.length;return{houses:h.length,nearHouses:tt.houses,triangles:We()+co()+tt.triangles+q+et+((W.shown??P)+(bt?.visible?kt:0)+tt.edges)*2,ringTriangles:xt,ringShown:co(),ringTiles:X.length,ringTilesShown:Ne().filter(N=>N.visible).length,farTriangles:k,farShown:We(),tiles:G.length+ct.length,tilesShown:[...G,...ct].filter(N=>N.visible).length,nearTriangles:tt.triangles,pieceTriangles:q,treeTriangles:et,trees:Object.fromEntries(Object.entries(Q).map(([N,gt])=>[N,gt.count])),inkEdges:(W.shown??P)+(bt?.visible?kt:0)+tt.edges,pieces:x,windows:tt.windows,shutters:tt.shutters,balconies:tt.balconies,drawCalls:[...G,...ct].filter(N=>N.visible).length+Ne().filter(N=>N.visible).length+(h.length?1:0)+(bt?.visible?1:0)+(tt.mesh?2:0)+O+B,vertexBytes:$+tt.triangles*3*Ns}};return c.userData={uniforms:p,stats:Rt,baseElevation:l,origin:e.origin,local:n,updateNear:Ce,cull:dt,grounds:()=>({lots:h.map(x=>({id:x.lot.id,polygon:x.lot.polygon,y:x.groundY,foot:x.groundY-Zn-(x.lot.podium??0),deep:x.lot.deep??0,hall:!!x.lot.hall,court:!!x.lot.court})),trees:_t.map(x=>({x:x.x,z:x.z,y:x.y})),far:it.map(x=>({cx:x.cx,cz:x.cz,y:x.g,foot:x.foot,deep:x.deep,corners:x.corners}))}),dispose(){re();for(const x of[...Object.values(Lt),...Object.values(wt)])x.dispose();for(const x of Object.values(Q))x.dispose();b.dispose(),S.dispose(),c.traverse(x=>{x.geometry?.dispose?.(),x.material?.dispose?.()})}},c}const je=e=>typeof e=="string"?e:`#${e.getHexString()}`,mo=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)];function Ar(e=512,t=20){let a=20261220;const r=()=>(a^=a<<13,a^=a>>>17,a^=a<<5,(a>>>0)%1e5/1e5),i=e/t,s=new Float32Array(t*t),d=new Float32Array(t*t),n=new Float32Array(t*t),l=new Float32Array(t*t);for(let v=0;v<t;v++)for(let p=0;p<t;p++){const c=v*t+p;s[c]=(p+.5+(r()-.5)*.9)*i,d[c]=(v+.5+(r()-.5)*.9)*i,n[c]=.94+r()*.06,l[c]=r()}const m=mo(rn),u=mo($e),f=Math.SQRT1_2,g=Math.SQRT1_2,h=new Uint8Array(e*e*4);for(let v=0;v<e;v++)for(let p=0;p<e;p++){const c=Math.floor(p/i),y=Math.floor(v/i);let b=1e9,S=1e9,k=0,P=0,$=0;for(let ct=-1;ct<=1;ct++)for(let bt=-1;bt<=1;bt++){const kt=(c+bt+t)%t,$t=(y+ct+t)%t,xt=$t*t+kt,X=s[xt]+(c+bt-kt)*i,it=d[xt]+(y+ct-$t)*i,Y=Math.hypot(p+.5-X,v+.5-it);Y<b?(S=b,b=Y,k=xt,P=X,$=it):Y<S&&(S=Y)}const G=(S-b)*.5,E=Math.max(0,1-G/.8)*.36,I=Math.max(0,1-G/5),C=((p+.5-P)*f+(v+.5-$)*g)/(b||1),dt=I*(C>0?-.06*C:-.03*C),W=n[k]*(1+dt),Z=l[k]<.45?[1,.975,.935]:l[k]>.85?[.965,.965,.96]:[.995,.985,.965],st=(v*e+p)*4;for(let ct=0;ct<3;ct++)h[st+ct]=Math.max(0,Math.min(255,Math.round(m[ct]*W*Z[ct]*(1-E)+u[ct]*E)));h[st+3]=255}return{width:e,height:e,data:h}}function Sr(e=256,t=4){let a=9071;const r=()=>(a^=a<<13,a^=a>>>17,a^=a<<5,(a>>>0)%1e5/1e5),i=mo(Mo),s=mo(ra),d=mo(Nn),n=mo($e),l=e/t,m=Array.from({length:t*t},()=>({dir:r()<.5,tone:r(),pitch:5+Math.floor(r()*3)})),u=new Uint8Array(e*e*4);for(let f=0;f<e;f++)for(let g=0;g<e;g++){const h=Math.floor(g/l),v=Math.floor(f/l),p=m[v*t+h],c=g-h*l,y=f-v*l,b=Math.min(c,y,l-1-c,l-1-y);let S;if(b<2)S=d;else{const $=(p.dir?c:y)%p.pitch<1?.35:0;S=i.map((E,I)=>E+(s[I]-E)*(.25+.6*p.tone)).map((E,I)=>E*(1-$)+n[I]*$*.25+E*$*.75)}const k=(f*e+g)*4;for(let P=0;P<3;P++)u[k+P]=Math.max(0,Math.min(255,Math.round(S[P])));u[k+3]=255}return{width:e,height:e,data:u}}const $s=e=>({type:"Feature",properties:{},geometry:e});function Er(e){if(typeof document>"u")return null;const t=fa(e),{w:a,h:r,cell:i,x0:s,z0:d,dist:n}=t,l=(g,h,v)=>{let p=Math.imul(g|0,374761393)+Math.imul(h|0,668265263)+Math.imul(v,2147483647)|0;return p=Math.imul(p^p>>>13,1274126177),((p^p>>>16)>>>0)/4294967296},m=(g,h,v)=>{const p=Math.floor(g),c=Math.floor(h);let y=g-p,b=h-c;y=y*y*(3-2*y),b=b*b*(3-2*b);const S=l(p,c,v),k=l(p+1,c,v),P=l(p,c+1,v),$=l(p+1,c+1,v);return S+(k-S)*y+(P-S)*b+(S-k-P+$)*y*b},u=(g,h,v)=>{const p=Math.max(0,Math.min(1,(v-g)/(h-g)));return p*p*(3-2*p)},f=[];for(const[g,h,v]of[[na,.76,750],[je(Lo[0]),.46,420]]){const p=document.createElement("canvas");p.width=a,p.height=r;const c=p.getContext("2d");if(!c)return null;const y=c.createImageData(a,r),[b,S,k]=mo(g);for(let G=0;G<r;G++)for(let E=0;E<a;E++){const I=s+(E+.5)*i,C=d+(G+.5)*i,dt=1+.35*(m(I/420,C/420,3)-.5)+.15*(m(I/140,C/140,4)-.5),W=1-u(-30,v*dt,n[G*a+E]),Z=(G*a+E)*4;y.data[Z]=b,y.data[Z+1]=S,y.data[Z+2]=k,y.data[Z+3]=Math.round(255*h*Math.pow(W,1.3))}c.putImageData(y,0,0);const P=s+a*i,$=d+r*i;f.push({url:p.toDataURL("image/png"),corners:[t.toLngLat(s,d),t.toLngLat(P,d),t.toLngLat(P,$),t.toLngLat(s,$)]})}return f}function _r(e,t,a,r={}){const i=[],s=a&&e.getLayer(a)?a:void 0,d=(c,y)=>{if(!t[c])return;const b=`m0-${c}`;e.getSource(b)||e.addSource(b,{type:"geojson",data:$s(t[c])});for(const S of[].concat(y)){const k=`${b}-${S.type}`;e.addLayer({id:k,source:b,minzoom:12.8,...S},s),i.push(k)}},n=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c],l=e.getStyle().layers.find(c=>c.type==="hillshade")?.id,m=t.origin?Er(t):null;if(m){const[c,y]=m;for(const[b,S,k]of[["paper",c,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",y,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!S)continue;const P=`m0-${b}`;e.getSource(P)||e.addSource(P,{type:"image",url:S.url,coordinates:S.corners}),e.addLayer({id:`${P}-fill`,source:P,type:"raster",minzoom:12.5,paint:{"raster-opacity":k,"raster-fade-duration":0,"raster-resampling":"linear"}},l||s),i.push(`${P}-fill`)}}const u=c=>["interpolate",["linear"],["zoom"],12.8,0,14,c*.2,15.8,c];d("yards",{type:"fill",paint:{"fill-color":Nn,"fill-opacity":u(.85),"fill-antialias":!1}});const f=c=>({type:"line",paint:{"line-color":Mo,"line-opacity":u(c),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});d("yard_gardens",[{type:"fill",paint:{"fill-color":Mo,"fill-opacity":u(.5),"fill-antialias":!1}},f(.3)]);try{t.yard_gardens&&!e.hasImage("m0-beds")&&e.addImage("m0-beds",Sr(),{pixelRatio:2}),e.getSource("m0-yard_gardens")&&(e.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},s),i.push("m0-yard_gardens-beds"))}catch{}if(t.edge_fade?.length&&!e.getSource("m0-edge-fade")){e.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:t.edge_fade.map(c=>({type:"Feature",properties:{key:c.key,fade:c.fade},geometry:c.geometry}))}});for(const[c,y,b]of[["yards",Nn,.85],["yard_gardens",Mo,.6]]){const S=`m0-edge-fade-${c}`;e.addLayer({id:S,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],c],paint:{"fill-color":y,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",b*.2,["get","fade"]],15.8,["*",b,["get","fade"]]]}},s),i.push(S)}}if(d("street",{type:"fill",paint:{"fill-color":je(rn),"fill-opacity":n(.96)}}),d("gardens",[{type:"fill",paint:{"fill-color":Mo,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},f(.3)]),e.getSource("m0-gardens"))for(const[c,y]of[["m0-gardens-wall",{"line-color":je(Ro[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":$e,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])e.addLayer({id:c,source:"m0-gardens",type:"line",minzoom:14.5,paint:y},s),i.push(c);if(d("rough",[{type:"fill",paint:{"fill-color":Mo,"fill-opacity":u(.85),"fill-antialias":!1}},f(.3)]),t.roads){const c=y=>["interpolate",["exponential",2],["zoom"],12.8,y*.122,19,y*9];d("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":$e,"line-opacity":n(.22),"line-width":c(7.2),"line-blur":.4}}]),e.getSource("m0-roads")&&(e.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":je(bs),"line-opacity":n(.9),"line-width":c(6),"line-blur":.3}},s),i.push("m0-roads-dust"))}d("squares",[{type:"fill",paint:{"fill-color":je(rn),"fill-opacity":n(.96)}},{type:"line",paint:{"line-color":$e,"line-opacity":n(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),d("worn",{type:"fill",paint:{"fill-color":je(ys),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),t.sidewalk||d("dirt",{type:"fill",paint:{"fill-color":je(bs),"fill-opacity":n(.45)}});try{e.hasImage("m0-paving")||e.addImage("m0-paving",Ar(),{pixelRatio:2});const c=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const y of["street","squares"])e.getSource(`m0-${y}`)&&(e.addLayer({id:`m0-${y}-stones`,source:`m0-${y}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":c}},s),i.push(`m0-${y}-stones`))}catch{}d("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":je(ys),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),d("carriageway",[{type:"line",minzoom:15,paint:{"line-color":$e,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const g=t.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(g==="m0-kerb"&&!e.getSource("m0-kerb")&&e.addSource("m0-kerb",{type:"geojson",data:$s(t.kerb)}),e.getSource(g)){const c=y=>["interpolate",["exponential",2],["zoom"],15,y*.5624,22,y*72];e.addLayer({id:"m0-kerb-joints",source:g,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":$e,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":c(.95),...g==="m0-kerb"?{}:{"line-offset":c(-.5)},"line-dasharray":[.12,1.6]}},s),i.push("m0-kerb-joints")}const h={type:"line",paint:{"line-color":je(xs),"line-opacity":n(.26),"line-width":2,"line-blur":2}};d("shadows",[{type:"fill",paint:{"fill-color":je(xs),"fill-opacity":n(.38),"fill-antialias":!1}},...t.shadow_edge?[]:[h]]),d("shadow_edge",h),e.getSource("m0-lots")||e.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(t.lots??[]).map(c=>({type:"Feature",properties:{id:c.id},geometry:{type:"Polygon",coordinates:[[...c.polygon,c.polygon[0]]]}}))}});const v=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c,15.2,c,16.2,0];e.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":Lo[0],"fill-opacity":v(.55),"fill-antialias":!1}},s),e.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":$e,"line-opacity":v(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},s),i.push("m0-lots-fill","m0-lots-ink"),t.street&&(e.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":$e,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},s),i.push("m0-street-ink"));let p=!1;return r.show&&r.referenceUrl&&fetch(r.referenceUrl).then(c=>c.ok?c.json():null).then(c=>{if(p||!c?.image||c.corners?.length!==4||e.getSource("m0-reference"))return;e.addSource("m0-reference",{type:"image",url:c.image,coordinates:c.corners});const y=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(b=>e.getLayer(b))??s;e.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},y),i.push("m0-reference-raster")}).catch(()=>{}),()=>{p=!0;for(const c of i)e.getLayer(c)&&e.removeLayer(c);for(const c of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])e.getSource(`m0-${c}`)&&e.removeSource(`m0-${c}`)}}const Zo=(e,t)=>(e+180)/360*t,Xo=(e,t)=>(1-Math.asinh(Math.tan(e*Math.PI/180))/Math.PI)/2*t;async function Ir(e){const t=await createImageBitmap(new Blob([e],{type:"image/webp"})),r=(typeof OffscreenCanvas<"u"?new OffscreenCanvas(t.width,t.height):Object.assign(document.createElement("canvas"),{width:t.width,height:t.height})).getContext("2d",{willReadFrequently:!0});r.drawImage(t,0,0);const{data:i,width:s,height:d}=r.getImageData(0,0,t.width,t.height),n=new Float32Array(s*d);for(let l=0;l<n.length;l++)n[l]=i[l*4]*256+i[l*4+1]+i[l*4+2]/256-32768;return{h:n,size:s}}async function Tr(e,t,a){const r=2**a,[i,s]=[Math.floor(Zo(t[0],r)),Math.floor(Zo(t[2],r))],[d,n]=[Math.floor(Xo(t[3],r)),Math.floor(Xo(t[1],r))],l=new Map,m=[];for(let v=i;v<=s;v++)for(let p=d;p<=n;p++){const c=()=>e.getZxy(a,v,p).then(y=>y?.data?Ir(y.data):null);m.push(c().catch(c).catch(()=>null).then(y=>{y&&l.set(`${v}/${p}`,y)}))}await Promise.all(m);const u=(v,p)=>{const c=Math.floor(v),y=Math.floor(p),b=l.get(`${c}/${y}`);if(!b)return null;const S=Math.min(b.size-1,Math.max(0,Math.floor((v-c)*b.size))),k=Math.min(b.size-1,Math.max(0,Math.floor((p-y)*b.size)));return b.h[k*b.size+S]},f=l.values().next().value?.size||256,g=(v,p)=>{const c=Math.floor(Zo(v,r)*f-.5),y=Math.floor(Xo(p,r)*f-.5),b=Math.floor(c/f),S=Math.floor(y/f),k=c-b*f,P=y-S*f,$=l.get(`${b}/${S}`);if($&&$.size===f&&k>=1&&P>=1&&k<=f-3&&P<=f-3){let E=1/0;for(let I=P-1;I<=P+2;I++)for(let C=k-1,dt=I*f;C<=k+2;C++)E=Math.min(E,$.h[dt+C]);return E}let G=null;for(let E=-1;E<=2;E++)for(let I=-1;I<=2;I++){const C=u((c+I+.5)/f,(y+E+.5)/f);C!==null&&(G===null||C<G)&&(G=C)}return G},h=(v,p)=>{const c=Zo(v,r)*f-.5,y=Xo(p,r)*f-.5,b=c-Math.floor(c),S=y-Math.floor(y),k=(I,C)=>u((Math.floor(c)+I+.5)/f,(Math.floor(y)+C+.5)/f),P=k(0,0),$=k(1,0),G=k(0,1),E=k(1,1);return P===null||$===null||G===null||E===null?P??$??G??E:(P*(1-b)+$*b)*(1-S)+(G*(1-b)+E*b)*S};return h.lowest=g,h}async function Fr(e,t,a=14,r=8){const i=new La(e),s=[];for(let m=a;m>=Math.max(0,a-r);m--)s.push(m);const d=await Promise.all(s.map(m=>Tr(i,t,m))),n=d[0],l=(m,u)=>n(m,u);return l.low=(m,u)=>{let f=null;for(const g of d){const h=g.lowest(m,u);h!==null&&(f===null||h<f)&&(f=h)}return f},l}const Pr=`
attribute float aTop;     // 0 on the horizon, 1 on the outline
attribute float aLayer;   // 0 the far range, 1 the near one
uniform float uHorizon;
uniform float uBearing;
uniform vec2 uTanHalf;
varying float vTop;
varying float vLayer;
varying float vRise;
varying float vAz;
float outline(float az, float layer) {
  // degrees of elevation: broad rolling hills (step 7: fewer, rounder humps, as the target's), each range its own,
  // the far one higher and smoother, the nearer ones lower and fuller
  float a = az + layer * 2.3;
  float h = 0.5 + 0.4 * sin(a * 8.0 + 0.4) + 0.2 * sin(a * 15.0 + 1.9 + layer) + 0.07 * sin(a * 31.0 + 0.7);
  return mix(2.3 * (0.45 + 0.7 * h), 1.25 * (0.1 + 0.9 * h), layer);
}
void main() {
  float az = uBearing + atan(position.x * uTanHalf.x);
  float axis = atan(uHorizon * uTanHalf.y);                              // the horizon's angle above the view axis
  float deg = aTop * outline(az, aLayer) - (1.0 - aTop) * 1.2;           // the foot dips under the horizon
  float y = tan(axis + radians(deg)) / uTanHalf.y;
  vTop = aTop;
  vAz = az;
  vLayer = aLayer;
  vRise = aTop * outline(az, aLayer);
  gl_Position = vec4(position.x, y, 0.99995, 1.0);
}`,Rr=`
uniform vec3 uNear;
uniform vec3 uFar;
uniform vec3 uFoot;
uniform float uShow;
varying float vTop;
varying float vLayer;
uniform vec3 uInk;
varying float vRise;
varying float vAz;
float hash2(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
float outline(float az, float layer) {
  float a = az + layer * 2.3;
  float h = 0.5 + 0.4 * sin(a * 8.0 + 0.4) + 0.2 * sin(a * 15.0 + 1.9 + layer) + 0.07 * sin(a * 31.0 + 0.7);
  return mix(2.3 * (0.45 + 0.7 * h), 1.25 * (0.1 + 0.9 * h), layer);
}
void main() {
  vec3 top = mix(uFar, uNear, vLayer);
  // step 7: painted in layers, as the target's hills: each range one soft wash, lit on the slopes that face the
  // afternoon sun (left), a shade side a step darker, the pigment pooling a little along its upper edge, and paling
  // into the haze at its foot; the ranges behind lighter and cooler. No dabs of wood: they read as camouflage.
  float slope = (outline(vAz + 0.01, vLayer) - outline(vAz - 0.01, vLayer)) / 0.02;
  float lit = smoothstep(-6.0, 6.0, -slope);
  float wash = vnoise(vec2(vAz * 18.0 + vLayer * 5.0, vTop * 1.5)) * 0.6 + vnoise(vec2(vAz * 55.0, vTop * 3.0 + vLayer)) * 0.4;
  vec3 body = top * mix(0.9, 1.05, lit) * (0.95 + 0.1 * wash);
  float px = (1.0 - vTop) / max(fwidth(vTop), 1e-5);
  body *= 1.0 - 0.1 * (1.0 - smoothstep(1.0, 7.0, px));                 // the wash's edge, where the pigment dries darker
  vec3 col = mix(mix(uFoot, top, 0.45), body, smoothstep(0.0, 0.6, vTop));
  // a thin pen line along the skyline, lighter on the far range
  float line = (1.0 - smoothstep(0.6, 1.8, px)) * mix(0.16, 0.34, vLayer);
  col = mix(col, uInk, line);
  gl_FragColor = vec4(mix(uFoot, col, uShow), 1.0);
  #include <colorspace_fragment>
}`;function Lr(e=96){const t=[],a=[],r=[],i=[];for(const l of[0,.5,1]){const m=t.length/3;for(let u=0;u<=e;u++){const f=-1+2*u/e;t.push(f,0,0,f,0,0),a.push(0,1),r.push(l,l)}for(let u=0;u<e;u++){const f=m+u*2;i.push(f,f+2,f+1,f+1,f+2,f+3)}}const s=new Ye;s.setAttribute("position",new go(t,3)),s.setAttribute("aTop",new go(a,1)),s.setAttribute("aLayer",new go(r,1)),s.setIndex(i);const d={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new ko(.59,1/3)},uShow:{value:1},uNear:{value:new yt($a)},uFar:{value:new yt(ja)},uFoot:{value:new yt(fn)},uInk:{value:new yt($e)}},n=new Xe(s,new Oo({uniforms:d,vertexShader:Pr,fragmentShader:Rr,transparent:!0,depthTest:!0,depthWrite:!1,side:No}));return n.frustumCulled=!1,n.renderOrder=-10,n.name="horizon-hills",n.userData.uniforms=d,n}const qr=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,Cr=`
uniform float uHorizon;
uniform float uBearing;
uniform vec2 uTanHalf;
uniform float uShow;
uniform vec3 uShade;
uniform vec3 uBlue;
uniform vec3 uPale;
uniform vec3 uWhite;
uniform vec3 uLine;
uniform vec3 uFar;
varying vec2 vNdc;
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
const float CELL = 15.0;                                       // degrees of sky to a heap: 24 round the compass, so it closes
// how far outside the clouds a point of the sky lies, degrees (negative inside); foot: the height of the nearest heap's foot
float clouds(vec2 q, out float foot) {
  float d = 1e3, c0 = floor(q.x / CELL);
  foot = 1.9;
  for (int i = -1; i <= 1; i++) {
    float c = c0 + float(i), id = mod(c, 24.0);
    float big = hash2(vec2(id, 3.0));
    if (big < 0.22) continue;                                   // an open stretch of sky
    vec2 at = vec2((c + 0.5 + 0.3 * (hash2(vec2(id, 5.0)) - 0.5)) * CELL, 1.5 + 0.9 * hash2(vec2(id, 7.0)));
    float size = 0.6 + 0.45 * big, body = 1e3, peak = 0.35 * (hash2(vec2(id, 9.0)) - 0.5);
    for (int k = 0; k < 8; k++) {
      float t = (float(k) + 0.5) / 4.0 - 1.0, r1 = hash2(vec2(id, 20.0 + float(k)));
      float hump = max(0.0, 1.0 - 1.15 * abs(t - peak));
      vec2 m = at + size * vec2(t * 6.4, 0.25 + 1.7 * hump * (0.7 + 0.5 * r1));
      float r = size * (0.95 + 1.05 * hump * (0.65 + 0.5 * r1));
      body = min(body, length((q - m) * vec2(0.92, 1.0)) - r);
    }
    body = max(body, at.y - q.y + 0.10 * sin(q.x * 1.7 + id) + 0.05 * sin(q.x * 5.3));     // cut off flat at the foot
    if (body < d) { d = body; foot = at.y; }
  }
  return d;
}
// round billows along the edge: the distance to the nearest of a loose field of points
float billow(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float d = 1.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), o = vec2(hash2(i + g), hash2(i + g + 17.0));
    d = min(d, length(g + o - f));
  }
  return d;
}
void main() {
  float az = degrees(uBearing + atan(vNdc.x * uTanHalf.x));
  float el = degrees(atan(vNdc.y * uTanHalf.y) - atan(uHorizon * uTanHalf.y));   // degrees above the horizon
  if (el < 0.0 || el > 40.0) discard;
  float px = 2.0 * degrees(uTanHalf.y) * fwidth(vNdc.y) * 0.5;                     // degrees to a pixel
  vec2 q = vec2(mod(az, 360.0), el);
  // the wash of the sky: paler to the horizon, run in blooms, the grain of the paper in it
  float bloom = vnoise(q * vec2(0.13, 0.30) + 2.0) * 0.6 + vnoise(q * vec2(0.5, 0.8) + 9.0) * 0.4;
  float grain = vnoise(q * 4.0) * 0.4 + vnoise(q * 9.0) * 0.35 + vnoise(q * 17.0) * 0.25 - 0.5;
  float deep = smoothstep(2.0, 14.0, el) * 0.40 + 1.3 * (bloom - 0.50) + 0.75 * grain;
  vec3 col = mix(mix(uFar, uPale, smoothstep(0.0, 5.0, el)), uBlue, clamp(deep, 0.0, 1.0));
  float foot;
  float edge = 0.50 * (billow(q * 1.0) - 0.45) + 0.14 * (billow(q * 2.6 + 5.0) - 0.45);
  float d = clouds(q, foot) + edge * smoothstep(foot + 0.1, foot + 0.9, el);
  // under a heap the air is a pale blue-grey
  col = mix(col, uShade, 0.75 * smoothstep(0.9, 0.0, d) * (1.0 - smoothstep(foot - 0.1, foot + 0.3, el)));
  float in_ = clamp(0.5 - d / px, 0.0, 1.0);
  vec3 white = mix(uShade, uWhite, smoothstep(foot - 0.1, foot + 0.7, el + 0.5 * (bloom - 0.5)));
  // the sky's pigment dries in a thin line against the white, and a breath of shade lies along the billows inside
  col *= 1.0 - (1.0 - uLine) * smoothstep(2.6, 0.6, abs(d) / px) * 0.6 * bloom * smoothstep(foot + 0.1, foot + 0.6, el);
  white = mix(white, uShade, 0.45 * smoothstep(0.16, 0.30, edge) * smoothstep(-0.1, -0.5, d));
  col = mix(col, white * (1.0 + 0.02 * grain), in_);
  gl_FragColor = vec4(col, uShow * smoothstep(0.0, 1.0, el) * (1.0 - smoothstep(28.0, 40.0, el)));
  #include <colorspace_fragment>
}`;function Wr(){const e=new Ye;e.setAttribute("position",new go([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]);const t={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new ko(.59,1/3)},uShow:{value:1},uShade:{value:new yt(Ua)},uBlue:{value:new yt(r0)},uPale:{value:new yt(sa)},uWhite:{value:new yt(i0)},uFar:{value:new yt(fn)},uLine:{value:new yt(l0)}},a=new Xe(e,new Oo({uniforms:t,vertexShader:qr,fragmentShader:Cr,transparent:!0,depthTest:!0,depthWrite:!1}));return a.frustumCulled=!1,a.renderOrder=-11,a.name="clouds",a.userData.uniforms=t,a}const ua=[0,10.5,22.3,33.9,48],Rn=6,js=.17,Ln=.55;function Us(e,t,a){const i=[0],s=u=>[t*Math.sin(u),e*Math.cos(u)];let d=s(0);for(let u=1;u<=4096;u++){const f=s(u/4096*Math.PI*2);i.push(i[u-1]+Math.hypot(f[0]-d[0],f[1]-d[1])),d=f}const n=i[4096],l=[];let m=0;for(let u=0;u<a;u++){const f=u/a*n;for(;i[m+1]<f;)m++;const g=(f-i[m])/(i[m+1]-i[m]||1);l.push(s((m+g)/4096*Math.PI*2))}return l}function Nr(e=6.7,t=ua){const a=Ho(Et.stone),r=[],i=[0,0,1],s=[0,1,0],d=[0,-1,0],n=e/2,l=e*.62/2,m=.48,u=(h,v,p,c,y=0,b=1)=>a.quad([h,p,y],[v,p,y],[v,c,y],[h,c,y],i,b);for(let h=0;h<3;h++){const v=t[h],p=t[h+1],c=1.5,y=h===0?0:1.1,b=p-c,S=Math.min(v+y+(h===0?4.9:4.1),b-l-.7),k=v+y;y&&u(-n,n,v,k),u(-n,-l,k,S),u(l,n,k,S);const P=[];for(let E=0;E<=Rn;E++){const I=Math.PI-E/Rn*Math.PI;P.push([Math.cos(I)*l,S+Math.sin(I)*l])}for(let E=0;E<Rn;E++){const[I,C]=[P[E],P[E+1]];a.quad([I[0],I[1],0],[C[0],C[1],0],[C[0],b,0],[I[0],b,0],i),a.quad([I[0],I[1],0],[C[0],C[1],0],[C[0],C[1],-1.5],[I[0],I[1],-1.5],[-(I[0]+C[0])/2,S-(I[1]+C[1])/2,0],Ln*.92),a.tri([I[0],I[1],-1.5],[C[0],C[1],-1.5],[0,S,-1.5],i,js),r.push([[I[0],I[1],.03],[C[0],C[1],.03],"arch"])}u(-n,-l,S,b),u(l,n,S,b),a.quad([-l,k,-1.5],[l,k,-1.5],[l,S,-1.5],[-l,S,-1.5],i,js),a.quad([-l,k,0],[-l,k,-1.5],[-l,S,-1.5],[-l,S,0],[1,0,0],Ln),a.quad([l,k,0],[l,k,-1.5],[l,S,-1.5],[l,S,0],[-1,0,0],Ln),a.quad([-l,k,0],[l,k,0],[l,k,-1.5],[-l,k,-1.5],s,1.02),r.push([[-l,k,.03],[-l,S,.03],"arch"],[[l,k,.03],[l,S,.03],"arch"]),y&&r.push([[-l,k,.03],[l,k,.03],"arch"]);for(const[E,I]of[[-l-.5,-l],[l,l+.5]])u(E,I,S-.3,S,.12,1.03);const $=.5;u(-n-m,-n+m,k,b-.6,$,1.03),a.quad([-n-m,k,0],[-n-m,k,$],[-n-m,b-.6,$],[-n-m,b-.6,0],[-1,0,0],.95),a.quad([-n+m,k,0],[-n+m,k,$],[-n+m,b-.6,$],[-n+m,b-.6,0],[1,0,0],.95),u(-n-m-.14,-n+m+.14,b-.6,b,$+.1,1.05),r.push([[-n-m,k,$],[-n-m,b-.6,$],"column"],[[-n+m,k,$],[-n+m,b-.6,$],"column"]);const G=.62;u(-n,n,b,p,G,1.04),a.quad([-n,b,0],[n,b,0],[n,b,G],[-n,b,G],d,.8),a.quad([-n,p,0],[n,p,0],[n,p,G],[-n,p,G],s,1.06),r.push([[-n,b,G],[n,b,G],"band"],[[-n,p,G],[n,p,G],"course"])}const f=t[3],g=t[4];return u(-n,n,f,g-1.4),u(-n-.42,-n+.42,f+1,g-1.4,.3,1.03),a.quad([-n-.42,f+1,0],[-n-.42,f+1,.3],[-n-.42,g-1.4,.3],[-n-.42,g-1.4,0],[-1,0,0],.95),a.quad([-n+.42,f+1,0],[-n+.42,f+1,.3],[-n+.42,g-1.4,.3],[-n+.42,g-1.4,0],[1,0,0],.95),r.push([[-n-.42,f+1,.3],[-n-.42,g-1.4,.3],"column"],[[-n+.42,f+1,.3],[-n+.42,g-1.4,.3],"column"]),u(-n,n,f,f+1,.3,1.03),a.quad([-n,f+1,0],[n,f+1,0],[n,f+1,.3],[-n,f+1,.3],s,1.06),r.push([[-n,f+1,.3],[n,f+1,.3],"band"]),u(-n,n,g-1.4,g,.7,1.05),a.quad([-n,g-1.4,0],[n,g-1.4,0],[n,g-1.4,.7],[-n,g-1.4,.7],d,.8),r.push([[-n,g-1.4,.7],[n,g-1.4,.7],"band"],[[-n,g,.7],[n,g,.7],"rim"]),{geometry:a.finish(),edges:r}}const Jo={rim:Hn.landmark*1.5,course:Hn.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function Or(e={},t=vo()){const a=(e.length_m??188)/2,r=(e.width_m??156)/2,i=e.height_m??48,s=e.bays??80,d=ua.map(X=>X*i/48),n=Us(a,r,s),l=Math.hypot(n[1][0]-n[0][0],n[1][1]-n[0][1]),{geometry:m,edges:u}=Nr(l,d),f=Co(t),g=new yt(an),h=new ao;h.name="amphitheatre";const v=[],p=[],c=[];for(let X=0;X<s;X++){const it=n[X],Y=n[(X+1)%s],Mt=Math.hypot(Y[0]-it[0],Y[1]-it[1]),Nt=(Y[0]-it[0])/Mt,lt=(Y[1]-it[1])/Mt,at=[(it[0]+Y[0])/2,(it[1]+Y[1])/2];let ft=[lt,-Nt];ft[0]*at[0]+ft[1]*at[1]<0&&(ft=[-ft[0],-ft[1]]);const Bt=[Nt,0,lt],jt=[ft[0],0,ft[1]],oe=Bt[2]*jt[0]-Bt[0]*jt[2]>0?-1:1,Ut=Mt/l*oe,wt={o:[at[0],0,at[1]],x:[Bt[0]*Ut,0,Bt[2]*Ut],z:jt};c.push(wt),Be(v,wt.o,wt.x,[0,1,0],wt.z,g);for(const[A,K,j]of u){const Q=Gt=>[wt.o[0]+wt.x[0]*Gt[0]+wt.z[0]*Gt[2],Gt[1],wt.o[2]+wt.x[2]*Gt[0]+wt.z[2]*Gt[2]],qt=Q(A),ne=Q(K);p.push(qt[0],qt[1],qt[2],ne[0],ne[1],ne[2],Jo[j]??1)}}const y=po(m,f,"arcade.bay",s);y.fill([v]),h.add(y.object);const b=[],S=[],k=[],P=[];let $=0;const G=new yt(aa),E=(X,it,Y,Mt,Nt)=>{const lt=[it[0]-X[0],it[1]-X[1],it[2]-X[2]],at=[Y[0]-X[0],Y[1]-X[1],Y[2]-X[2]];let ft=[lt[1]*at[2]-lt[2]*at[1],lt[2]*at[0]-lt[0]*at[2],lt[0]*at[1]-lt[1]*at[0]];ft[0]*Nt[0]+ft[1]*Nt[1]+ft[2]*Nt[2]<0&&([it,Y]=[Y,it],ft=ft.map(jt=>-jt));const Bt=Math.hypot(...ft)||1;for(const jt of[X,it,Y])b.push(...jt),S.push(ft[0]/Bt,ft[1]/Bt,ft[2]/Bt),k.push(Mt.r,Mt.g,Mt.b),P.push(Math.max(0,jt[1]));$++},I=X=>g.clone().multiplyScalar(X),C=Math.min(a,r)*.69,dt=1.5,W=[[0,i,null],[2.6,i,I(1.03)],[2.6,i*.86,I(.92)],[13,i*.74,I(.97)],[13,i*.66,I(.88)],[C*.55,i*.36,I(.99)],[C-4,i*.09,I(.95)],[C,i*.09,I(1)],[C,dt,I(.86)]],Z=(X,it)=>Us(a-X,r-X,s).map(Y=>[Y[0],it,Y[1]]);let st=Z(W[0][0],W[0][1]);for(let X=1;X<W.length;X++){const it=Z(W[X][0],W[X][1]);for(let Y=0;Y<s;Y++){const Mt=(Y+1)%s,lt=Math.abs(W[X][1]-W[X-1][1])<1e-6?[0,1,0]:[-st[Y][0],Math.abs(W[X][0]-W[X-1][0])>.1?Math.hypot(st[Y][0],st[Y][2]):0,-st[Y][2]];E(st[Y],st[Mt],it[Mt],W[X][2],lt),E(st[Y],it[Mt],it[Y],W[X][2],lt)}if(X===3||X===5||X===6)for(let Y=0;Y<s;Y++){const Mt=(Y+1)%s;p.push(...it[Y],...it[Mt],Jo.seat)}if(X===1)for(let Y=0;Y<s;Y++){const Mt=(Y+1)%s;p.push(...it[Y],...it[Mt],Jo.band)}st=it}for(let X=0;X<s;X++)E(st[X],st[(X+1)%s],[0,dt,0],G,[0,1,0]);const ct=I(.5);for(let X=0;X<s;X+=2){const it=c[X],Y=d[3]+(i-d[3])*.42,Mt=.75,Nt=(at,ft)=>[it.o[0]+it.x[0]*at+it.z[0]*.06,ft,it.o[2]+it.x[2]*at+it.z[2]*.06],lt=[Nt(-Mt,Y),Nt(Mt,Y),Nt(Mt,Y+1.7),Nt(-Mt,Y+1.7)];E(lt[0],lt[1],lt[2],ct,it.z),E(lt[0],lt[2],lt[3],ct,it.z);for(let at=0;at<4;at++)p.push(...lt[at],...lt[(at+1)%4],Jo.window)}const bt=new Ye,kt=b.length/3;bt.setAttribute("position",new Wt(new Float32Array(b),3)),bt.setAttribute("normal",new Wt(new Float32Array(S),3)),bt.setAttribute("color",new Wt(new Float32Array(k),3)),bt.setAttribute("height",new Wt(new Float32Array(P),1)),bt.setAttribute("mat",new Wt(new Float32Array(kt).fill(Et.stone),1)),bt.setAttribute("ruv",new Wt(new Float32Array(kt*2),2));const $t=new Xe(bt,f);$t.name="bowl",h.add($t);const xt=nn(new Float32Array(p),{...t,uInkFade:{value:new ko(2600,7e3)}},{opacity:.8});return xt.name="amphitheatre-ink",h.add(xt),h.traverse(X=>{X.frustumCulled=!1}),h.userData={triangles:s*m.userData.triangles+$+p.length/7*2,edges:p.length/7,dispose(){y.dispose(),bt.dispose(),f.dispose(),xt.geometry.dispose(),xt.material.dispose()}},h}function Hr(e){const t=e.geometry,a=new Ye,r=t.attributes.position.clone();e.updateMatrixWorld(!0),r.applyMatrix4(e.matrixWorld),a.setAttribute("position",r),t.index&&a.setIndex(t.index.clone());const i=r.count,s=t.attributes.color,d=new Float32Array(i*3);for(let n=0;n<i;n++)d[n*3]=s?s.getX(n):1,d[n*3+1]=s?s.getY(n):1,d[n*3+2]=s?s.getZ(n):1;return a.setAttribute("color",new Wt(d,3)),a.computeVertexNormals(),a.setAttribute("height",new Wt(new Float32Array(i).fill(10),1)),a.setAttribute("mat",new Wt(new Float32Array(i),1)),a.setAttribute("ruv",new Wt(new Float32Array(i*2),2)),a.computeBoundingBox(),a.userData.triangles=(t.index?t.index.count:i)/3,a.userData.height=a.boundingBox.max.y,a}function Dr(e){const t=e.attributes.position,a=e.attributes.color;let r=1/0,i=-1/0;for(let u=0;u<t.count;u++)a.getY(u)>a.getX(u)&&(r=Math.min(r,t.getY(u)),i=Math.max(i,t.getY(u)));const s=new yt(e0),d=new yt(On[0]),n=new yt(t0),l=new yt(Kn),m=new yt;for(let u=0;u<t.count;u++){if(a.getY(u)>a.getX(u)){const f=(t.getY(u)-r)/Math.max(1e-6,i-r);f<.5?m.copy(s).lerp(d,f*2):m.copy(d).lerp(n,(f-.5)*2)}else m.copy(l);a.setXYZ(u,m.r,m.g,m.b)}return a.needsUpdate=!0,e}function $r(e,t){const a=new Map,r={ready:!1,failed:!1,get(i,s=1){for(const d of[s,1,2,0])if(a.has(`${i}_LOD${d}`))return a.get(`${i}_LOD${d}`);return null}};return new oa().load(e,i=>{i.scene.traverse(s=>{if(!s.isMesh)return;const d=Hr(s);a.set(s.name,/^(pine|cypress)_/.test(s.name)?Dr(d):d)}),r.ready=!0,t?.()},void 0,()=>{r.failed=!0,console.warn("[city kit] failed to load",e)}),r}function jr(e,t){const a=[];for(const r of Object.values(e??{}))for(const i of t){const s=r?.[i];s?.author&&a.push(`${i}: ${s.author} (${String(s.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return a.length?`Kit models, made low poly: ${a.join(", ")}`:""}const Yo=Array.isArray(sn?.landmarks)?sn.landmarks:[],qn=Array.isArray(sn?.cities)?sn.cities:[],Re=10,Cn=2,Bs="#6babbc",Gs=13.5,Vn=90,Vs=0,Wn=16.6,Ur=55,Br=6e3,Gr=40075e3,Vr="#ecdcb8",Qr="#d8b26e",da="#4e3a2a",Kr=35,Qs=.35,pa=.7,Zr=e=>Qs+(pa-Qs)*Le(Vn,Vn*4,e),Xr=.07,Jr=.12,Le=(e,t,a)=>{const r=Math.min(1,Math.max(0,(a-e)/(t-e)));return r*r*(3-2*r)},Ks=(e,t)=>Gr*Math.cos(e*Math.PI/180)/(512*Math.pow(2,t)),Yr=(e,t)=>Math.max(1,Vn*t/(Number(e)||100)),ti=(e,t)=>!Number.isFinite(t)||(e.from??-1/0)<=t&&t<=(e.to??1/0),ei=(e,t,a)=>Math.sin(e*.045+Math.sin(a*.03)*2.1)*.5+Math.sin(a*.052+t*.04+1.7)*.35+Math.sin((e+a)*.11+.6)*.15,Qn=new Ys({color:da,transparent:!0,opacity:pa}),oi=(e,t,a,r=null,i=null)=>{const s=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();s.deleteAttribute("uv");const d=s.attributes.position,n=new yt(t),l=new Float32Array(d.count*3),m=new Float32Array(d.count),u=new qe;for(let h=0;h<d.count;h++){u.fromBufferAttribute(d,h).applyMatrix4(e.matrixWorld);const v=r&&i?i(u):0,p=r?1-.4*v:1+Xr*ei(u.x,u.y,u.z)-Jr*(1-Math.min(1,u.y/(a*.35)));l[h*3]=n.r*p,l[h*3+1]=n.g*(r?1-.46*v:p),l[h*3+2]=n.b*(r?1-.54*v:p),m[h]=Math.max(0,u.y)}s.setAttribute("color",new Wt(l,3)),s.computeVertexNormals(),e.geometry=s,r?(s.setAttribute("height",new Wt(m,1)),e.material=Co(r.uniforms)):e.material=new Zs({vertexColors:!0,flatShading:!0});const f=new Js(s,Kr);if(r){const h=f.attributes.position,v=[],p=new qe,c=new qe;for(let y=0;y<h.count;y+=2){p.fromBufferAttribute(h,y).applyMatrix4(e.matrixWorld),c.fromBufferAttribute(h,y+1).applyMatrix4(e.matrixWorld);const b=p.distanceTo(c);Math.max(p.y,c.y)>a*.8&&(b<2||Math.abs(p.y-c.y)>b*.7)||v.push(h.getX(y),h.getY(y),h.getZ(y),h.getX(y+1),h.getY(y+1),h.getZ(y+1))}f.setAttribute("position",new go(v,3))}const g=new Xs(f,Qn);e.add(g)},ni=(e,t,a=null)=>{const r=e.scene;r.updateMatrixWorld(!0);const i=new Ra().setFromObject(r),s=i.getSize(new qe),d=s.x>s.z?"x":"z",n=(Number(t.length_m)||100)/Math.max(s.x,s.z),l=i.getCenter(new qe),m=new ao;r.position.set(-l.x,-i.min.y,-l.z),m.add(r),m.scale.setScalar(n);const u=d==="x"?Math.PI/2:0;m.rotation.y=u-(Number(t.bearing)||0)*Math.PI/180,m.updateMatrixWorld(!0);const f=s.y*n,g=new Set(Array.isArray(t.ground)?t.ground:[]),h=[];m.traverse(c=>{c.isMesh&&h.push(c)});let v=null;if(a){const c=Math.max(s.x,s.z)*n/2,y=Math.min(s.x,s.z)*n/2,b=-m.rotation.y,S=Math.cos(b),k=Math.sin(b),P=I=>{const C=I.x*S+I.z*k,dt=-I.x*k+I.z*S;return d==="x"?Math.hypot(C/c,dt/y):Math.hypot(C/y,dt/c)},$=1.5,G=[],E=new qe;for(const I of h){const C=I.geometry.attributes.position;for(let dt=0;dt<C.count;dt++){E.fromBufferAttribute(C,dt).applyMatrix4(I.matrixWorld);const W=Math.max(0,Math.floor(E.y/$));G[W]=Math.max(G[W]??0,P(E))}}v=I=>{const C=Math.max(0,Math.floor(I.y/$)),dt=Math.max(G[C]??0,G[C+1]??0,G[C-1]??0)||1,W=(dt-P(I))/dt;return Le(.004,.02,W)*(1-Le(.1,.16,W))}}for(const c of h){const y=`${c.name} ${c.material?.name||""}`;oi(c,[...g].some(b=>y.includes(b))?a?aa:Qr:a?an:Vr,f,a,v)}m.traverse(c=>{c.frustumCulled=!1});const p=new ao;return p.add(m),p};function pi(e,{beforeId:t,year:a}={}){let r=Number(a);const i=new _a,s=new Ia;s.add(new Ta(16777215,1.9));const d=new Fa(16774102,1.6);d.position.set(-.6,1,-.5),s.add(d);let n=null;const l=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),m=l?vo():null,u=l?{uniforms:{...m,uFade:{value:1},uRise:{value:1}}}:null,f=l?new ao:null;if(f){f.name="horizon",f.add(Wr()),f.add(Lr()),f.visible=!1,s.add(f);const A=()=>{try{e.setSky({"sky-color":sa,"horizon-color":fn,"fog-color":na,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};e.isStyleLoaded?.()&&A(),e.once("load",A),e.once("idle",A);const K=()=>{const j=e.getZoom()>=15?"none":"visible";for(const Q of["mountains","forests","chart-ridges","chart-tufts"])try{e.getLayer(Q)&&(e.getLayoutProperty(Q,"visibility")??"visible")!==j&&e.setLayoutProperty(Q,"visibility",j)}catch{}};e.on("zoomend",K),e.on("idle",K)}const g=new Map,h=A=>{const K=g.get(A.id);if(K)return typeof K=="string"?null:K;if(u&&A.city_look?.kind==="amphitheatre"){const j=Or({length_m:A.length_m,...A.city_look},u.uniforms);j.rotation.y=-((Number(A.bearing)||0)*Math.PI)/180;const Q=new ao;return Q.add(j),Q.visible=!1,s.add(Q),g.set(A.id,Q),Q}return g.set(A.id,"pending"),new oa().load(A.model,j=>{const Q=ni(j,A,u);Q.visible=!1,s.add(Q),g.set(A.id,Q),e.triggerRepaint()},void 0,()=>{g.set(A.id,"failed"),console.warn("[map-landmarks] model failed to load",A.model)}),null},v="landmarks-credit",p=[...new Set(Yo.map(A=>A.attribution).filter(Boolean))].join(" · ");try{e.addSource(v,{type:"geojson",attribution:p,data:{type:"FeatureCollection",features:Yo.map(A=>({type:"Feature",properties:{id:A.id},geometry:{type:"Point",coordinates:[A.lng,A.lat]}}))}}),e.addLayer({id:v,type:"circle",source:v,minzoom:Vs,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const c=A=>({dem:`city-dem-${A.id}`,water:`city-water-${A.id}`});for(const A of qn){const{dem:K,water:j}=c(A);try{if(A.terrain&&!e.getSource(K)&&(e.addSource(K,{type:"raster-dem",url:`pmtiles://${location.origin}${A.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:A.terrain_maxzoom||12,attribution:A.attribution||""}),e.addSource(`${K}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${A.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:A.terrain_maxzoom||12}),e.addLayer({id:`${K}-shade`,type:"hillshade",source:`${K}-shade`,minzoom:Re-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],Re-1,0,Re+1,.5],"hillshade-illumination-direction":315}},t&&e.getLayer(t)?t:void 0)),A.water&&!e.getSource(j)){e.addSource(j,{type:"geojson",data:`${location.origin}${A.water}`});const Q=t&&e.getLayer(t)?t:void 0;e.addLayer({id:`${j}-area`,type:"fill",source:j,minzoom:Re-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":Bs,"fill-opacity":["interpolate",["linear"],["zoom"],Re-1,0,Re,1]}},Q),e.addLayer({id:`${j}-river`,type:"line",source:j,minzoom:Re-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":Bs,"line-width":["interpolate",["exponential",2],["zoom"],Re-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],Re-1,0,Re,1]}},Q),e.addLayer({id:`${j}-ink`,type:"line",source:j,minzoom:Re,filter:["==",["get","kind"],"area"],paint:{"line-color":da,"line-width":.8,"line-opacity":.6}},Q)}}catch(Q){console.warn("[map-landmarks] city pack left out",A.id,Q)}}let y=null;const b=()=>{if(e.getZoom()<Re)return null;const{lng:A,lat:K}=e.getCenter();return qn.find(j=>j.terrain&&A>=j.bbox[0]&&A<=j.bbox[2]&&K>=j.bbox[1]&&K<=j.bbox[3])||null},S=l&&/[?&]ref=1\b/.test(location.search),k=13.3,P=18.2,$=17,G=14.2,E=15.9,I=16.2,C=A=>{if(!l)return Cn;const K=Math.min(1,Math.max(0,(A-12)/(k-12)));return Math.round((Cn+(1-Cn)*K)*4)/4};let dt=null;const W=()=>{const A=b(),K=A?c(A).dem:null,j=K?C(e.getZoom()):null;if(!(K===y&&j===dt)){y=K,dt=j;try{e.setTerrain(K?{source:K,exaggeration:j}:null)}catch{}}};e.on("moveend",W),e.on("zoomend",W),l&&e.on("zoom",W),W();const Z=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),st=new Map,ct=A=>{if(!A.fabric||A.fabric_preview&&!Z)return null;const K=st.get(A.id);return K?K==="pending"?null:K:(st.set(A.id,"pending"),fetch(A.fabric).then(j=>j.json()).then(j=>{st.set(A.id,{boxes:j.boxes||[],group:null,grounded:!1,origin:{lng:A.fabric_origin[0],lat:A.fabric_origin[1]}}),e.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",A.id)),null)},bt=(A,K)=>{try{const j=e.queryTerrainElevation([A,K]);return Number.isFinite(j)?Math.max(0,j):null}catch{return null}},kt=A=>{const K=!!e.terrain&&bt(A.origin.lng,A.origin.lat)!==null;return A.group&&(A.grounded||!K)||(A.group&&(s.remove(A.group),A.group.traverse(j=>{j.geometry?.dispose?.(),j.material?.dispose?.()})),A.group=Ha(A.boxes,A.origin,K?(j,Q)=>bt(j,Q)??0:()=>0),A.grounded=K,A.group.visible=!1,s.add(A.group)),A.group},$t="/timemap/assets/kit/kit-roman.glb",xt=["amphora","dolium","bowl"],X=l?$r($t,()=>e.triggerRepaint()):null;l&&fetch("/timemap/assets/kit/credits.json").then(A=>A.ok?A.json():null).then(A=>{const K=jr(A,xt),j=qn.find(ae=>ae.plan||ae.street_m0);if(!K||!j||e.getSource("city-kit-credit"))return;const[Q,qt,ne,Gt]=j.bbox;e.addSource("city-kit-credit",{type:"geojson",attribution:K,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(Q+ne)/2,(qt+Gt)/2]}}}),e.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:P-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const it=new Map,Y=A=>{const K=A.plan||A.street_m0;if(!l||!K)return null;const j=it.get(A.id);return j?j==="pending"?null:j:(it.set(A.id,"pending"),fetch(K).then(Q=>Q.json()).then(Q=>{const qt={data:Q,dem:null,group:null,grounded:!1,retry:!0,removeGround:_r(e,Q,t,A.reference?{referenceUrl:A.reference,show:S}:void 0)};it.set(A.id,qt),e.triggerRepaint();const ne=Q.lots.flatMap(tt=>tt.polygon).concat([Q.origin]),Gt=ne.map(tt=>tt[0]),ae=ne.map(tt=>tt[1]),Ot=A.water?fetch(`${location.origin}${A.water}`).then(tt=>tt.json()).catch(()=>null):Promise.resolve(null);Promise.all([Fr(`${location.origin}${A.terrain}`,[Math.min(...Gt)-.019,Math.min(...ae)-.014,Math.max(...Gt)+.019,Math.max(...ae)+.014],A.terrain_maxzoom||12),Ot]).then(([tt,re])=>{qt.water=re,qt.dem=tt,qt.grounded=!1,qt.retry=!0,e.triggerRepaint()}).catch(tt=>console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",tt))}).catch(()=>console.warn("[map-landmarks] street failed to load",A.id)),null)};l&&typeof window<"u"&&(window.__m0=it);const Mt=A=>{const K=!!e.terrain&&dt===1&&(A.dem||(bt(...A.data.origin)??0)>.5);if(A.group&&(A.grounded||!K||!A.retry))return A.group;A.group&&(s.remove(A.group),A.group.userData.dispose());let j=0;const Q=A.dem?(Gt,ae)=>A.dem(Gt,ae):bt,qt=K?Q(...A.data.origin)??0:0,ne=(Gt,ae)=>{const Ot=Q(Gt,ae);return Ot===null||Ot<=.5?(j++,qt):Ot};return A.group=zr(A.data,K?ne:()=>0,{uniforms:m,kit:X,groundFar:K&&A.dem?A.dem:null,lowAt:K&&A.dem?.low?A.dem.low:null,water:A.water??null}),A.grounded=K&&j===0,A.retry=!1,A.group.visible=!1,s.add(A.group),A.group},Nt=()=>{for(const A of it.values())if(A!=="pending"&&(A.data.views?.hero||A.data.view))return A.data.views?.hero||A.data.view;return null};e.on("idle",()=>{for(const A of[...st.values(),...it.values()])A==="pending"||!A.group||A.grounded||!e.terrain||(A.retry=!0,e.triggerRepaint())});let lt=[];const at={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(A,K){n=new Pa({canvas:A.getCanvas(),context:K,antialias:!0}),n.autoClear=!1,n.info.autoReset=!1},render(A,K){if(!n)return;const j=e.getZoom();if(lt=[],j<Vs)return;n.info.reset();const Q=e.getCanvas(),qt=Q.clientWidth,ne=Q.clientHeight,Gt=e.getCenter(),ae=Ks(Gt.lat,j),Ot=e.transform?.cameraToCenterDistance||1.5*ne,tt=.5*ne/Ot,re=Ot*ae,Ce=e.getBearing()*Math.PI/180,ro=e.getPitch()*Math.PI/180,se=[Math.sin(Ce),-Math.cos(Ce)],Ct=re*Math.sin(ro),io=(x,q)=>{const O=(x-Gt.lng)*111320*Math.cos(Gt.lat*Math.PI/180)+se[0]*Ct,et=-(q-Gt.lat)*110574+se[1]*Ct;return Math.hypot(O,et,re*Math.cos(ro))};if(m){const x=m;x.uCenterW.value=Ot,x.uMPerW.value=ae;const q=u0(re);x.uHaze.value.set(q.haze[0],q.haze[1]),x.uInkFade.value.set(q.ink[0],q.ink[1]),x.uResolution.value.set(A.drawingBufferWidth,A.drawingBufferHeight),x.uPx.value=(1.5+.5*Le(17.5,19,j))*(window.devicePixelRatio||1)*(.27+.73*Le(14.5,17.5,j))*(1+.12*Le(18,19.2,j))}const _t=x=>{if(!e.terrain)return 0;const q=(Number(x.length_m)||100)*.9/111320;let O=1/0;for(let et=0;et<8;et++){const B=et/8*Math.PI*2;try{const N=e.queryTerrainElevation([x.lng+q*Math.cos(B)/Math.cos(x.lat*Math.PI/180),x.lat+q*Math.sin(B)]);Number.isFinite(N)&&(O=Math.min(O,N))}catch{}}return Number.isFinite(O)?Math.max(0,O):0},to=x=>{if(!l||!e.terrain||!x.city_look)return null;for(const q of it.values()){if(q==="pending"||!q.dem)continue;const O=q.dem(x.lng,x.lat);if(Number.isFinite(O)&&O>.5)return O*(dt??1)}return null},lo=K?.shaderData?.variantName==="globe",Ge=K&&K.defaultProjectionData?K.defaultProjectionData.mainMatrix:K;let We=!1,Ne=null;const co=l?b():null,Rt=co?Y(co):null;if(Rt&&j>=G){const x=Mt(Rt);s.children.forEach(ut=>{ut.isGroup&&ut!==f&&(ut.visible=ut===x)}),x.updateMatrixWorld(!0);const[q,O]=Rt.data.origin,et=x.userData.baseElevation;i.projectionMatrix=new so().fromArray(Ge).multiply(new so().fromArray(wn([q,O],et,lo)));const B=x.userData.uniforms,N=new us(0,0,1,0).applyMatrix4(i.projectionMatrix.clone().invert());Math.abs(N.w)>1e-12&&B.uEye.value.set(N.x/N.w,N.y/N.w,N.z/N.w);const gt=Le(14.5,17.5,j);B.uFade.value=Rt.grounded?1:0;const[zt,pt]=x.userData.local([Gt.lng,Gt.lat]);x.userData.updateNear({eye:[zt-se[0]*Ct,pt-se[1]*Ct],forward:se,ahead:Ct*.6,enabled:Rt.grounded&&j>=P});for(const ut of["ink","ink-near","ink-back"]){const Ft=x.getObjectByName(ut);Ft&&(Ft.material.uniforms.uOpacity.value=.25+.65*gt)}const St=new us(zt+se[0]*6e4,0,pt+se[1]*6e4,1).applyMatrix4(i.projectionMatrix);let Kt=null;for(const ut of f.children)Kt=ut.userData.uniforms,Kt.uHorizon.value=St.w>0?St.y/St.w:2,Kt.uBearing.value=Ce,Kt.uTanHalf.value.set(tt*(qt/ne),tt),Kt.uShow.value=Le(16,17.5,j);f.visible=St.w>0&&Kt.uHorizon.value<1.05&&j>=16;const te=Math.max(.02,Le(G,E,j));B.uRise.value=te,x.scale.set(1,1,1),x.updateMatrixWorld(!0),x.userData.cull(i.projectionMatrix,f.visible&&j>=17,j<$,j>=G+1.2),n.resetState(),j<I&&e.terrain&&n.clearDepth(),B.uDeep.value=j<I&&e.terrain?0:1,n.render(s,i),l&&typeof window<"u"&&(window.__cityCam=i.projectionMatrix.clone()),f.visible=!1,We=!0,Ne=x.userData.stats()}else if(j>=Gs&&!l){const x=b(),q=x?ct(x):null;if(q){const O=kt(q);s.children.forEach(B=>{B.isGroup&&(B.visible=B===O)}),O.userData.ink.opacity=.25+.3*Le(Gs,16.5,j),O.updateMatrixWorld(!0);const et=e.terrain?bt(q.origin.lng,q.origin.lat)??0:0;i.projectionMatrix=new so().fromArray(Ge).multiply(new so().fromArray(wn([q.origin.lng,q.origin.lat],et,lo))),n.resetState(),e.terrain&&n.clearDepth(),n.render(s,i),We=!0}}for(const x of Yo){if(!ti(x,r))continue;const q=Ks(x.lat,j),O=We&&x.city_look?1:Yr(x.length_m,q),et=(Number(x.length_m)||100)*O/q,B=e.project([x.lng,x.lat]);if(B.x<-et||B.x>qt+et||B.y<-et||B.y>ne+et)continue;const N=h(x);if(!N)continue;s.children.forEach(zt=>{zt.isGroup&&(zt.visible=zt===N)}),N.scale.setScalar(O),N.updateMatrixWorld(!0),Qn.opacity=Zr(et)*(l?.55+.45*(1-Le(150,450,io(x.lng,x.lat))):1);const gt=N.getObjectByName("amphitheatre-ink");if(gt){const zt=6.7*ne/(Math.max(1,io(x.lng,x.lat))*2*tt);gt.material.uniforms.uOpacity.value=(We?.3:.12)+(We?.5:.68)*Le(4,18,zt)}lt.push({lm:x,x:B.x,y:B.y,r:et*.55}),i.projectionMatrix=new so().fromArray(Ge).multiply(new so().fromArray(wn([x.lng,x.lat],to(x)??_t(x),lo))),n.resetState(),e.terrain&&!We&&n.clearDepth(),n.render(s,i)}n.resetState(),l&&typeof window<"u"&&(window.__cityStats={calls:n.info.render.calls,triangles:n.info.render.triangles,city:Ne})}};e.addLayer(at);const ft=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],Bt=()=>ft.some(A=>e[A]?.isEnabled?.()),jt=A=>lt.find(K=>Math.hypot(A.x-K.x,A.y-K.y)<=K.r);let Lt=!1;const oe=A=>{const K=ft.filter(qt=>e[qt]?.isEnabled?.());K.forEach(qt=>e[qt].disable()),Lt=!0;const j=()=>{Lt=!1,K.forEach(qt=>e[qt]?.enable?.())};e.once("moveend",j);const Q=l?Nt():null;if(Q){Q.fov&&e.setVerticalFieldOfView(Q.fov),e.flyTo({center:Q.center,zoom:Math.min(Q.zoom,e.getMaxZoom()),pitch:Q.pitch,bearing:Q.bearing,duration:7e3,essential:!0});return}e.flyTo({center:[A.lng,A.lat],zoom:Math.min(Wn,e.getMaxZoom()),pitch:Ur,bearing:e.getBearing(),duration:Br,essential:!0})},Ut=A=>{if(Lt||!Bt())return;const K=jt(A.point);K&&e.getZoom()<Wn-.5&&oe(K.lm)},wt=A=>{const K=!Lt&&Bt()&&jt(A.point)&&e.getZoom()<Wn-.5;e.getCanvas().style.cursor=K?"pointer":""};return e.on("click",Ut),e.on("mousemove",wt),{setYear(A){r=Number(A),e.triggerRepaint()},flyTo(A){const K=Yo.find(j=>j.id===A);K&&oe(K)},destroy(){e.off("click",Ut),e.off("mousemove",wt),e.off("moveend",W),e.off("zoomend",W),e.off("zoom",W);for(const A of it.values())A!=="pending"&&A.removeGround?.();try{y&&e.setTerrain(null)}catch{}try{e.getLayer("map-landmarks")&&e.removeLayer("map-landmarks")}catch{}try{e.getLayer(v)&&e.removeLayer(v),e.getSource(v)&&e.removeSource(v)}catch{}s.traverse(A=>{A.geometry?.dispose?.(),A.material!==Qn&&A.material?.dispose?.()})}}}export{qn as CITIES,Re as CITY_ZOOM,Gs as FABRIC_ZOOM,Vn as ICON_PX,Yo as LANDMARKS,pi as addMapLandmarks,Yr as iconScale,Zr as inkAt,Ks as metresPerPixel,ti as standsIn};
