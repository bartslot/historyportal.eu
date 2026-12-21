import{Color as Se,BufferGeometry as Xt,Float32BufferAttribute as _o,Mesh as eo,MeshLambertMaterial as ms,DoubleSide as en,LineSegments as gs,EdgesGeometry as ys,LineBasicMaterial as vs,Group as fo,Vector3 as jt,Vector2 as zo,ShaderMaterial as Co,InstancedMesh as ws,InstancedBufferAttribute as bs,BufferAttribute as We,InstancedBufferGeometry as $s,InstancedInterleavedBuffer as Hs,InterleavedBufferAttribute as Tn,Matrix4 as oo,Quaternion as js,DataTexture as Ma,RedFormat as ka,UnsignedByteType as Bs,NearestFilter as Aa,FloatType as Us,Frustum as Gs,Sphere as Vs,BackSide as Ks,Camera as za,Scene as Qs,AmbientLight as Zs,DirectionalLight as Xs,WebGLRenderer as Js,Vector4 as _a,Box3 as Ys}from"./three.module-CpB-wl7P.js";import{G as xs}from"./GLTFLoader-Cx-cYDhM.js";import{a as Rn}from"./maplibre-compat-DILjYZnq.js";import{_ as Sa}from"./vite-helpers-DqutJMZx.js";import{w as er}from"./lesson-map-DtJVQN0h.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const tr=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],or=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],vn={landmarks:tr,cities:or},Ea=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],Fa=["#c8835f","#bf7756","#cf9068","#b86f4f"],nr="#4e3a2a",Ia=.4,ar=.45,Pa=t=>{let e=t>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)%1e5/1e5)},sr=(t,e,o)=>{const r=o<8?2+Math.floor(t()*2):3+Math.floor(t()*3);return Math.min(r*3.3,6+Math.max(e,o))};function rr(t,e,o=()=>0){const r=111320*Math.cos(e.lat*Math.PI/180),i=110574,n=o(e.lng,e.lat),u=Pa(t.length*7919),s=[],l=[],p=new Se,d=(M,E,q,V)=>{s.push(...M,...E,...q);for(let _=0;_<3;_++)l.push(V.r,V.g,V.b)},f=(M,E,q,V,_)=>{d(M,E,q,_),d(M,q,V,_)},y=M=>Math.hypot((M[0]-e.lng)*r,(M[1]-e.lat)*i),h=Math.min(...[0,1].map(M=>Math.max(...t.map(E=>Math.abs((E[M]-(M?e.lat:e.lng))*(M?i:r))))))||1,g=Pa(4243),m=t.filter(M=>{const E=y(M)/h;return E<.6||g()>(E-.6)/.4});for(const[M,E,q,V,_,P]of m){const L=P&&P>3?Math.min(P,30):sr(u,q,V),se=(M-e.lng)*r,O=-(E-e.lat)*i,H=o(M,E)-n,re=_*Math.PI/180,ce=[Math.sin(re),-Math.cos(re)],Ee=[Math.cos(re),Math.sin(re)],Te=(Ie,ee,je)=>[se+ce[0]*Ie+Ee[0]*ee,je,O+ce[1]*Ie+Ee[1]*ee],_e=q/2,Re=V/2;p.set(Ea[Math.floor(u()*Ea.length)]).multiplyScalar(.94+u()*.1);const X=p.clone().multiplyScalar(.9),ge=[[-_e,-Re],[_e,-Re],[_e,Re],[-_e,Re]];for(let Ie=0;Ie<4;Ie++){const[ee,je]=ge[Ie],[Xe,Oe]=ge[(Ie+1)%4],Fe=H+L*.3;f(Te(ee,je,H),Te(Xe,Oe,H),Te(Xe,Oe,Fe),Te(ee,je,Fe),X),f(Te(ee,je,Fe),Te(Xe,Oe,Fe),Te(Xe,Oe,H+L),Te(ee,je,H+L),p)}const Y=new Se(Fa[Math.floor(u()*Fa.length)]).multiplyScalar(.95+u()*.1),Ce=Y.clone().multiplyScalar(.82),Be=_e+Ia,ue=Re+Ia,W=Math.min(ue*ar,6),D=Math.max(0,Be-ue),ae=H+L+W,be=[Te(-Be,-ue,H+L),Te(Be,-ue,H+L),Te(Be,ue,H+L),Te(-Be,ue,H+L)],He=Te(-D,0,ae),xe=Te(D,0,ae);f(be[0],be[1],xe,He,Y),f(be[2],be[3],He,xe,Ce),d(be[1],be[2],xe,Y),d(be[3],be[0],He,Ce)}const c=new Xt;c.setAttribute("position",new _o(s,3)),c.setAttribute("color",new _o(l,3)),c.computeVertexNormals();const v=new eo(c,new ms({vertexColors:!0,flatShading:!0,side:en})),w=new gs(new ys(c,30),new vs({color:nr,transparent:!0,opacity:.45})),A=new fo;return A.add(v,w),A.traverse(M=>{M.frustumCulled=!1}),A.userData.ink=w.material,A}const ir="#eee0c6",Ms="#ead6b8",ks="#cbe4f8",kn="#f4f1e6",lr="#b4c296",cr="#c6d1bd",fr="#dfeaf2",Gt="#3a2a1e",Ko=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],Ta=["#f2d7a8","#efcaa8"],Zo=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],Xo="#faebd3",la="#e6c88e",wn="#fbf3e6",Ra="#fff8ef",La="#ecdcbc",To="#d9e3bd",Zn="#eadcbd",Wa="#7c7690",hr="#fdf5e8",ur=.3,Ho={size:5,lift:.1,deep:.1,toneWall:.08,toneRoof:.12},Oa={lift:.3,sat:1.05},dr="#8f7862",pr="#8f7862",mr="#6b5747",gr="#b98a5c",yr="#9a6f47",vr="#e2ab85",wr="#efe2c6",Ca=["#f6eeda","#edd9b8","#e6c4a2"],br="#b9cfd2",As="#c3d2a0",Xn=["#999e50","#8a9248","#a3a657"],xr="#c4c56f",Mr="#717a40",ca="#a07c58",kr={azimuth:315,altitude:50},Ar=(t=kr)=>{const e=t.azimuth*Math.PI/180,o=t.altitude*Math.PI/180;return new jt(Math.sin(e)*Math.cos(o),Math.sin(o),-Math.cos(e)*Math.cos(o)).normalize()},Jn={landmark:1.8,eave:1.8,corner:1.05,side:1.3,ridge:.95,frame:.75,fine:.6,scallop:.7},zr=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],_r="#2a1c11",Sr="#a9d6f5",Er="#fdfbf6",Fr="#9fbfd6",Na=.045,Ir=.06,no=.48,Pr=.42,Ln=.52,Yn=.15,Tr=.045,Jo=64,Ue={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},ea=[650,3600],ta=[500,1300],Rr=t=>({haze:[Math.max(ea[0],t*1.3),Math.max(ea[1],t*3)],ink:[Math.max(ta[0],t*1.2),Math.max(ta[1],t*2.6)]}),ho=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new zo(...ea)},uInkFade:{value:new zo(...ta)},uPx:{value:1},uResolution:{value:new zo(1,1)},uFade:{value:1},uSunDir:{value:Ar()},uHazeCol:{value:new Se(ir)},uShadeMul:{value:zs()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uDeep:{value:0},uFlat:{value:new zo(Oa.lift,Oa.sat)},uEye:{value:new jt(0,1e6,0)}});function zs(t=hr){const e=new Se(t);return new jt(e.r,e.g,e.b)}const Lr=`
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
  vec2 uv2 = ruv / ${Jo.toFixed(1)};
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
}`,Wr=`
uniform float uMPerW;
uniform vec2 uHaze;
uniform float uFade;
uniform vec3 uSunDir;
uniform vec3 uHazeCol;
uniform vec3 uShadeMul;
uniform vec3 uEye;
uniform vec2 uFlat;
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
const float POOL_M = ${Ho.size.toFixed(2)};   // pigment pooling (palette.js)
const float POOL_LIFT = ${Ho.lift.toFixed(3)};
const float POOL_TONE_WALL = ${Ho.toneWall.toFixed(3)};
const float POOL_TONE_ROOF = ${Ho.toneRoof.toFixed(3)};
const float POOL_DEEP = ${Ho.deep.toFixed(3)};
const float ROUND = ${Yn.toFixed(3)};
const float LIP = ${Tr.toFixed(3)};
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
  vec3 nT = normalize(vec3(ROUND * x2 / (0.47 * ${no.toFixed(2)} * sqrt(1.0 - x2 * x2)), LIP * perM.y, 1.0));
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
  vec2 gq0 = q * vec2(${no.toFixed(2)}, ${Ln.toFixed(2)}) + id * 3.7;
  float mott = vnoise(gq0 * 9.0) * 0.6 + vnoise(gq0 * 23.0) * 0.4 - 0.5;
  clay *= 1.0 + 0.22 * mott;
  clay *= 1.0 - 0.16 * smoothstep(0.55, 1.0, q.y);                    // dirt washed down against the tile above

  // 12-21 flat look (Astra: "each tile catches light like a little plastic cylinder"): about half the light and shade on the
  // rounds it had, so the pen's arcs and the clay's firing carry the tiles, not the light (Bart 12-21 still wants each tile to read)
  float dark = 0.2 * (1.0 - smoothstep(0.30, 0.92, lit)) + 0.24 * shadow;
  vec3 c3 = clay * mix(vec3(1.0), vec3(0.58, 0.42, 0.36), clamp(dark * 1.7, 0.0, 1.0));
  c3 *= 1.0 + 0.04 * smoothstep(0.86, 0.99, lit) * (1.0 - shadow);     // the light on the round
  c3 = mix(c3, clay * vec3(0.30, 0.19, 0.15), 0.6 * smoothstep(0.62, 0.95, depth));   // the channel
  vec3 pen3 = vec3(0.075, 0.042, 0.028);
  float mPx = ${no.toFixed(2)} * fw.x;                                   // metres to a pixel
  float edge = 1.0 - smoothstep(0.6 * mPx, 1.9 * mPx, graze);        // just past the back of a round: its outline
  float penSee = smoothstep(5.0, 12.0, min(1.0 / fw.x, 1.4 / fw.y));
  c3 = mix(c3, pen3, mix(0.82, 0.96, penSee) * max(cliff, 0.9 * edge));   // the arc of each lower end, in ink (12-21 flat look: the pen draws the tiles now the light does less, 0.55)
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

  vec3 col = vColor * (1.0 + ${Na.toFixed(3)} * drift(vWorld));

  if (abs(vMat - 1.0) < 0.5) {
    // The roof field, drawn as the target's pen draws a near roof: every curved tile a little barrel, lit on its round
    // and darker into the joints, its lower end a scalloped arc, and a fine pen line along that arc and up every joint
    // (the course lines the target inks one by one). Tile to tile the clay varies. Everything fades with the size of
    // a course on screen, so a far roof is a calm wash.
    vec2 t = vRuv / vec2(${no.toFixed(2)}, ${Ln.toFixed(2)});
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
    col *= 1.0 + seeU * (0.12 * barrel - 0.06) + see * 0.24 * tint;   // 12-21 flat look: a flatter barrel (0.26)
    col *= 1.0 + 0.16 * tilePatch;
    col *= 1.0 + see * 0.02 * rise * barrel;                                      // a glint on the round
    // the fired clay: some tiles a deeper red, some paler and yellower
    col *= mix(vec3(1.0), vec3(1.0 + 0.12 * tint2, 1.0 - 0.15 * tint2, 1.0 - 0.21 * tint2), see);
    col *= mix(vec3(1.0), vec3(1.0 + 0.06 * tilePatch, 1.0 - 0.05 * tilePatch, 1.0 - 0.12 * tilePatch), 1.0);
    col *= 1.0 - see * 0.4 * under;
    // the pen: dark sepia, a hair under a pixel and a half
    vec3 pen = col * vec3(0.30, 0.20, 0.15);
    col = mix(col, col * vec3(0.55, 0.40, 0.33), see * (1.0 - inkSee) * 0.7 * max(stroke, joint * 0.9));
    col = mix(col, pen, inkSee * 0.78 * stroke);
    // 12-21 (Bart: tiles on every roof slope): where a tile is too small for its arc (under 6-12 px), the pen still draws
    // the courses as fine lines along the slope while a course is 2.5 px or more, and the joints while a tile is 3 px or
    // more, as the target draws a roof across the street: a grid of rows, never a flat peach panel. Each by its own size on
    // screen, with a hair-wide smoothstep, so it fades out before it could shimmer.
    float courseSee = smoothstep(2.5, 5.0, 1.0 / fw.y) * (1.0 - inkSee);
    float jointSee = smoothstep(3.0, 7.0, 1.0 / fw.x) * (1.0 - inkSee);
    col = mix(col, col * vec3(0.5, 0.36, 0.3), courseSee * 0.5 * stroke);
    col = mix(col, col * vec3(0.55, 0.4, 0.33), jointSee * 0.35 * joint);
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
      vec2 perM = 1.0 / vec2(${no.toFixed(2)}, ${Ln.toFixed(2)});
      vec3 V = normalize(vWorld - uEye);
      vec2 dir = vec2(dot(V, Eu), dot(V, Sv)) * perM / max(-dot(V, N), 0.2);   // tiles travelled per metre of depth
      vec3 sun = normalize(uSunDir);
      vec3 L = vec3(dot(sun, Eu), dot(sun, Sv), max(dot(sun, N), 0.25));
      vec3 base = vColor * (1.0 + ${Na.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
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
    float t = vRuv.y / ${Pr.toFixed(2)};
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

  float farPen = 0.0;
  if (vMat > 8.5 && vMat < 10.5) {
    // the far town's blocks (far-roofs.js): the pen round each face, a hair wide, fading as a face gets small
    vec3 b = abs(vMat - 9.0) < 0.5 ? vec3(min(vRuv.x, 1.0 - vRuv.x), min(vRuv.y, 1.0 - vRuv.y), 1e3) : vec3(vRuv, 1.0 - vRuv.x - vRuv.y);
    vec3 fwb = max(fwidth(b), vec3(1e-5));
    vec3 dpx = b / fwb;
    float pe = 1.0 - smoothstep(0.55, 1.35, min(dpx.x, min(dpx.y, dpx.z)));   // 12-21: a firmer hair (0.3-1.0 px), as the town inside the plan
    float big = smoothstep(0.7, 3.5, 1.0 / max(fwb.x, fwb.y));   // 12-21 (Astra round 3, 6): the pen stays on the far blocks longer (2.5-7, then 1.5-5), so the town beyond the plan is drawn as the town inside it, fading out gradually
    farPen = 0.85 * pe * big;   // laid on after the haze (below): under it the far town's pen faded to nothing   // 12-21 flat look: lighter (0.75 of a darker pen): from the mid view the town beyond read as a wire net (Astra)
  }

  col *= 1.0 - ${Ir.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
  // 12-21 flat look: a wall in shade is a light step under the lit one (Astra: 91-94 %), as the target leaves its walls paper
  col *= mix(vec3(1.0), wall ? vec3(0.95, 0.9, 0.82) : uShadeMul, wall ? sh * 0.5 : sh);   // step 8: a lighter shade side (the target's walls stay paper-pale, Astra: excess yellow)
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
      col *= mix(vec3(1.0), vec3(0.88, 0.81, 0.71), 0.4 * plasterish);   // Astra round 5: the soft band 60 % lighter, the strokes carry it
      float bsp = 0.36 * exp2(floor(log2(max(dist, 8.0) / 16.0)));   // 12-21 (Astra round 7): denser (0.5)
      float bc = (along * 0.8 + vWorld.y) / bsp;
      float bw = max(fwidth(bc), 1e-5);
      float bpx = (0.5 - abs(fract(bc) - 0.5)) / bw;                  // pixels to the stroke's middle
      float bline = 1.0 - smoothstep(0.7, 1.6, bpx);                   // a stroke a good 2 px wide: whole, never a row of dots
      float sid = floor(bc + 0.5);
      float keep = step(0.18, hash(vec2(sid, 5.7)));                    // most strokes (one in two was too sparse once short)
      // 12-21 (Astra round 4, contact hatching): short strokes, each its own length (6-18 px near), set off along the band
      // like a hand's, rather than one ruled line the whole width of the wall
      float sAlong = (along - 0.8 * vWorld.y) / (bsp * 3.2) + hash(vec2(sid, 9.1)) * 7.0;
      keep *= step(fract(sAlong), 0.45 + 0.4 * hash(vec2(sid, floor(sAlong) + 3.3)));
      float bsee = smoothstep(6.0, 10.0, 1.0 / bw) * (1.0 - smoothstep(90.0, 160.0, dist));
      col = mix(col, col * vec3(0.62, 0.52, 0.42), 0.55 * bline * keep * bsee * plasterish);   // 12-21 (Astra round 3): the hatching under the eaves from further off (14-20 px a stroke) and darker (0.22)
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

  // 12-21 (Astra round 3, look-shaders.js stains + dark pigment, ported per material): the wash is not even. In patches of a
  // few metres it ran thinner (paper shows through) or went on thicker (the same hue deeper and a little richer), anchored on
  // the face's own plane so it stays put as the camera moves; gone where a patch would be under a few pixels (far: calm tone)
  if (!leaf) {
    vec2 pq = (abs(fn.y) > 0.5 ? vWorld.xz : vec2(alongW, vWorld.y)) / POOL_M;
    float psee = smoothstep(3.0, 9.0, 1.0 / max(length(fwidth(pq)), 1e-5));
    float pn = vnoise(pq + 17.0) * 0.65 + vnoise(pq * 2.3 + 4.1) * 0.35 - 0.5;
    // Astra round 4, "make watercolour visibly uneven": two finer layers over the 5 m patches (1.5 m and 0.3 m, each only
    // while it is a few pixels), and the wash's tone itself varies with them, +-8 % on a wall, +-12 % on a roof
    vec2 pq2 = pq * (POOL_M / 1.5), pq3 = pq * (POOL_M / 0.3);
    float s2 = smoothstep(3.0, 9.0, 1.0 / max(length(fwidth(pq2)), 1e-5)), s3 = smoothstep(3.0, 9.0, 1.0 / max(length(fwidth(pq3)), 1e-5));
    float tone = 0.55 * pn + 0.3 * s2 * (vnoise(pq2 + 41.0) - 0.5) + 0.15 * s3 * (vnoise(pq3 + 7.7) - 0.5);
    col *= 1.0 + psee * (wall ? POOL_TONE_WALL : POOL_TONE_ROOF) * 2.4 * tone;
    col += (1.0 - col) * psee * POOL_LIFT * smoothstep(0.04, 0.3, pn);
    vec3 deeper = mix(vec3(dot(col, vec3(0.3, 0.5, 0.2))), col, 1.25) * 0.8;
    col = mix(col, clamp(deeper, 0.0, 1.0), psee * POOL_DEEP * smoothstep(0.04, 0.3, -pn) * 4.0);
  }

  // Bart 12-21, "the preferred flat look": a transparent wash on white paper. The colour loses a little of its strength and
  // the paper shows through the lights (not the pen and the deep shade: a dark stays a dark), so the town reads as the
  // target's pale cream and peach instead of a rendered beige and brick.
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(lum), col, uFlat.y);
  col += (1.0 - col) * uFlat.x * smoothstep(0.04, 0.35, lum) * (0.35 + 0.65 * smoothstep(0.35, 0.7, lum));   // the paler a wash, the more paper: the walls go to cream, the roofs keep their clay
  float haze = uMPerW > 0.0 ? smoothstep(uHaze.x, uHaze.y, vW * uMPerW) : 0.0;
  col = mix(col, uHazeCol, haze * 0.85);
  // 12-21 (Astra round 6): the far town's pen over the haze, only a little lighter in it, so the town beyond the plan stays
  // drawn and fades out gradually instead of turning into pale boxes at the plan's edge
  col = mix(col, col * vec3(0.5, 0.4, 0.33), farPen * (1.0 - 0.45 * haze));
  // and the paper itself: a fine tooth and a softer cloud, fixed to the sheet (the screen), as a painting's paper is
  vec2 sp = gl_FragCoord.xy;
  col *= 1.0 + 0.012 * (vnoise(sp * 0.4) - 0.5) + 0.025 * (vnoise(sp * 0.06 + 11.0) - 0.5);   // step 10: a finer tooth (0.03 read as stipple)

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;function Oo(t=ho(),e={}){const o=new Co({uniforms:t,vertexShader:Lr,fragmentShader:Wr,vertexColors:!0,side:en,transparent:!1,depthWrite:!0,depthTest:!0});return o.defines={},e.variants&&(o.defines.VARIANTS=""),e.hideNear&&(o.defines.HIDE_NEAR=""),o}const qa=19,Da=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],Or=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],Cr=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2];function tn(t=0){const e=[],o=[],r=[],i=[];let n=0;const u=(p,d,f,y,h=1,g=null)=>{let m=Or(Da(d,p),Da(f,p)),[c,v,w]=g??[[0,0],[0,0],[0,0]];const A=Cr(m,y)<0;A&&([d,f]=[f,d],[v,w]=[w,v],m=m.map(_=>-_));const M=Math.hypot(...m);if(M<1e-12)return;let[E,q,V]=Array.isArray(h)?h:[h,h,h];A&&([q,V]=[V,q]);for(const[_,P,L]of[[p,c,E],[d,v,q],[f,w,V]])e.push(_[0],_[1],_[2]),o.push(m[0]/M,m[1]/M,m[2]/M),r.push(L,L,L),i.push(P[0],P[1]);n++};return{tri:u,quad:(p,d,f,y,h,g=1,m=null)=>{u(p,d,f,h,g,m&&[m[0],m[1],m[2]]),u(p,f,y,h,g,m&&[m[0],m[2],m[3]])},finish:()=>{const p=new Xt,d=e.length/3;return p.setAttribute("position",new We(new Float32Array(e),3)),p.setAttribute("normal",new We(new Float32Array(o),3)),p.setAttribute("color",new We(new Float32Array(r),3)),p.setAttribute("height",new We(new Float32Array(d).fill(10),1)),p.setAttribute("mat",new We(new Float32Array(d).fill(t),1)),p.setAttribute("ruv",new We(new Float32Array(i),2)),p.userData.triangles=n,p},count:()=>n}}function ao(t,e,o,r,i,n){t.push(o[0],o[1],o[2],0,r[0],r[1],r[2],0,i[0],i[1],i[2],0,e[0],e[1],e[2],1,n.r,n.g,n.b)}function ko(t,e,o,r=256){let i=null;const n=new fo;n.name=`piece-${o}`;const u=s=>{i&&(n.remove(i),i.dispose()),i=new ws(t,e,s),i.instanceColor=new bs(new Float32Array(s*3),3),i.frustumCulled=!1,i.name=o,i.count=0,n.add(i)};return u(r),{object:n,get mesh(){return i},get count(){return i.count},triangles:()=>i.count*(t.userData.triangles??0),fill(s){let l=0;for(const y of s)l+=y.length/qa;l>i.instanceMatrix.count&&u(Math.ceil(l*1.3));const p=i.instanceMatrix.array,d=i.instanceColor.array;let f=0;for(const y of s)for(let h=0;h<y.length;h+=qa,f++){for(let g=0;g<16;g++)p[f*16+g]=y[h+g];d[f*3]=y[h+16],d[f*3+1]=y[h+17],d[f*3+2]=y[h+18]}i.count=l,i.visible=l>0,i.instanceMatrix.needsUpdate=!0,i.instanceColor.needsUpdate=!0},dispose(){i.dispose(),t.dispose()}}}const mn=.15,Wn=.17,_s=(t,e)=>Array.from({length:e+1},(o,r)=>{const i=Math.PI*(1-r/e);return[Math.cos(i)*t,Math.sin(i)*t]});function Nr(){const t=tn(Ue.plaster),e=Yn+.004,o=-.1,r=.08,i=_s(1,4).map(([s,l])=>[s*no*.47,l*Yn-e]);for(let s=0;s<4;s++){const[l,p]=[i[s],i[s+1]],d=[(l[0]+p[0])/2,(l[1]+p[1])/2+e,0];t.quad([l[0],l[1],o],[p[0],p[1],o],[p[0],p[1],r],[l[0],l[1],r],d,1)}const n=[0,-e+.012,r];for(let s=0;s<4;s++)t.tri(n,[i[s][0],i[s][1],r],[i[s+1][0],i[s+1][1],r],[0,0,1],[.12,s===0?.3:.38,s===3?.3:.38]);const u=no/2;return t.quad([-u,-e,r+.01],[u,-e,r+.01],[u,-.004,-.06],[-u,-.004,-.06],[0,1,1],.6),t.finish()}function qr(){const t=tn(Ue.cover),e=_s(1,4);for(let o=0;o<4;o++){const[r,i]=[e[o],e[o+1]],n=[(r[0]+i[0])/2,(r[1]+i[1])/2,0];t.quad([r[0],r[1],0],[i[0],i[1],0],[i[0],i[1],1],[r[0],r[1],1],n,1,[[0,0],[0,0],[0,Jo],[0,Jo]])}for(const[o,r]of[[0,-1],[1,1]])for(let i=1;i<4;i++)t.tri([e[0][0],e[0][1],o],[e[i][0],e[i][1],o],[e[i+1][0],e[i+1][1],o],[0,0,r],.9);return t.finish()}function Dr(){const t=tn(Ue.plaster),e=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],o=.06,r=.01;for(let i=0;i<e.length-1;i++){t.tri([0,0,o],[e[i][0],e[i][1],o],[e[i+1][0],e[i+1][1],o],[0,0,1],1);const n=[(e[i][0]+e[i+1][0])/2,(e[i][1]+e[i+1][1])/2-.12,0];t.quad([e[i][0],e[i][1],r],[e[i+1][0],e[i+1][1],r],[e[i+1][0],e[i+1][1],o],[e[i][0],e[i][1],o],n,.85)}return t.tri([e[0][0],0,r],[e[3][0],e[3][1],r],[e[6][0],0,r],[0,0,-1],.8),t.tri([e[1][0],e[1][1],r],[e[3][0],e[3][1],r],[e[5][0],e[5][1],r],[0,0,-1],.8),t.finish()}const Ro=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],Lo=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],gn=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2],bn=t=>{const e=Math.hypot(...t)||1;return[t[0]/e,t[1]/e,t[2]/e]};function yn(t,e,o){const r=Ro(e,t),i=Math.hypot(...r)||1,n=[r[0]/i,r[1]/i,r[2]/i],u=Ro(o,t),s=gn(u,n),l=bn([u[0]-n[0]*s,u[1]-n[1]*s,u[2]-n[2]*s]);let p=Lo(n,l);return p[1]<0&&(p=p.map(d=>-d)),{e:n,f:l,n:p,len:i,uv:d=>{const f=Ro(d,t);return[gn(f,n)-i/2,gn(f,l)]}}}const $r=t=>t<.5?0:2*Math.floor((t/2-.16)/no)+1;function Hr(t,e,o,r,i,n=null,u=i){const s=yn(e,o,r),l=$r(s.len),p=s.f.map(m=>-m),d=s.n,f=Lo(d,p),y=[0,1,0],h=bn([s.e[0],0,s.e[2]]);let g=Lo(h,y);gn(g,p)<0&&(g=g.map(m=>-m));for(let m=-(l-1)/2;m<=(l-1)/2;m++){const c=s.len/2+m*no,v=[e[0]+s.e[0]*c,e[1]+s.e[1]*c,e[2]+s.e[2]*c];ao(t,v,f,d,p,i),n&&ao(n,[v[0]+d[0]*.02,v[1]+d[1]*.02,v[2]+d[2]*.02],Lo(y,g),y,g,u)}return l}function jr(t,e,o,r,i=mn){const n=Math.hypot(...Ro(o,e));if(n<.3)return;const u=.8*i/n,s=Ro(o,e);e=[e[0]-s[0]*u,e[1]-s[1]*u,e[2]-s[2]*u],o=[o[0]+s[0]*u,o[1]+s[1]*u,o[2]+s[2]*u];const l=Ro(o,e);let p=Lo([0,1,0],l);Math.hypot(...p)<1e-6&&(p=[1,0,0]),p=bn(p);const d=bn(Lo(l,p)),f=.25*i;ao(t,[e[0]-d[0]*f,e[1]-d[1]*f,e[2]-d[2]*f],p.map(y=>y*i),d.map(y=>y*i),l,r)}function Br(){const t=tn(Ue.timber),e=.5,o=[[[-e,-e,e],[e,-e,e],[e,e,e],[-e,e,e],[0,0,1],1],[[-e,-e,-e],[e,-e,-e],[e,e,-e],[-e,e,-e],[0,0,-1],1],[[e,-e,-e],[e,-e,e],[e,e,e],[e,e,-e],[1,0,0],1],[[-e,-e,-e],[-e,-e,e],[-e,e,e],[-e,e,-e],[-1,0,0],1],[[-e,e,-e],[e,e,-e],[e,e,e],[-e,e,e],[0,1,0],1.04],[[-e,-e,-e],[e,-e,-e],[e,-e,e],[-e,-e,e],[0,-1,0],.78]];for(const[r,i,n,u,s,l]of o)t.quad(r,i,n,u,s,l);return t.finish()}const xn=[0,1,0],co=(t,e)=>[t[0]*e,t[1]*e,t[2]*e],oa=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];function Ht(t,e,o,r,i,n,u,s,l){ao(t,e.at(o,r,i),co(e.dir,n),co(xn,u),co(e.out,s),l)}function bo(t,e,o,r,i,n){const u=e.at(o[0],o[1],o[2]),s=e.at(r[0],r[1],r[2]),l=[s[0]-u[0],s[1]-u[1],s[2]-u[2]],p=Math.hypot(...l);if(p<1e-6)return;let d=oa(l,Math.abs(l[1])/p>.99?e.out:xn);const f=Math.hypot(...d)||1;d=co(d,i/f);let y=oa(d,l);const h=Math.hypot(...y)||1;y=co(y,i/h),ao(t,[(u[0]+s[0])/2,(u[1]+s[1])/2,(u[2]+s[2])/2],l,y,d,n)}const Qt={w:.36,h:1.15,t:.04},$a=[0,20,150,168];function Ur(t,e,o,r,i,n,u,s){const l=u*Math.PI/180,p=-n*Math.cos(l),d=Math.sin(l),f=[o+n*i,.03],y=f[0]+p*Qt.w/2,h=f[1]+d*Qt.w/2,g=[e.dir[0]*p+e.out[0]*d,0,e.dir[2]*p+e.out[2]*d];let m=oa(g,xn);m[0]*e.out[0]+m[2]*e.out[2]<0&&(m=co(m,-1)),ao(t,e.at(y,r+Qt.h/2,h),co(g,Qt.w),co(xn,Qt.h),co(m,Qt.t),s);const c=[];for(const w of[.22,.78]){const A=r+Qt.h*w,M=E=>{const q=e.at(f[0]+p*Qt.w*E,A,f[1]+d*Qt.w*E);return[q[0]+m[0]*.03,q[1],q[2]+m[2]*.03]};c.push([M(.08),M(.92)])}const v=w=>{const A=e.at(f[0]+p*Qt.w*.5,w,f[1]+d*Qt.w*.5);return[A[0]+m[0]*.03,A[1],A[2]+m[2]*.03]};return c.push([v(r+.04),v(r+Qt.h-.04)]),c}function Gr(t,e,o,r,i,n,u,s,l){const d=i+.14,f=r-o,y=(o+r)/2,h=[],g=f>3.6,m=g?.13:.08,c=g?.12:.08,v=g?.085:.05;Ht(t,e,y,i+.14/2+.02,n/2,f,.1,n,s);const w=g?Math.max(5,Math.round(f/.9)+1):f>2.8?4:3;for(let _=0;_<w;_++)Ht(t,e,o+.12+(f-.24)*_/(w-1),i-.05,(n+.12)/2,.12,.14,n+.12,l);g&&Ht(t,e,y,i-.02,n+.02,f+.1,.2,.1,l);const A=n-.05,M=g?Math.max(3,Math.round(f/1.25)):0,E=g?Array.from({length:M+1},(_,P)=>o+.06+(f-.12)*P/M):f>2.6?[o+.05,y,r-.05]:[o+.05,r-.05];for(const _ of E)Ht(t,e,_,d+u/2+(g?.06:0),A,m,u+(g?.12:0),m,s);for(const _ of[o+.05,r-.05])Ht(t,e,_,d+u/2,.05,m,u,m,l);for(const[_,P]of[[d+u,c],[d+.12,g?.09:.06]]){Ht(t,e,y,_,A,f,P,g?.11:.08,s);for(const L of[o+.05,r-.05])Ht(t,e,L,_,n/2,.07,P,n,l)}const q=d+.15,V=d+u-.04;for(let _=0;_<E.length-1;_++){const[P,L]=[E[_]+m/2,E[_+1]-m/2];bo(t,e,[P,q,A],[L,V,A],v,s),bo(t,e,[P,V,A],[L,q,A],v,s),g||h.push([e.at(P,q,A+.04),e.at(L,V,A+.04)],[e.at(P,V,A+.04),e.at(L,q,A+.04)])}for(const _ of[o+.05,r-.05])bo(t,e,[_,q,.08],[_,V,A-.04],v,l),bo(t,e,[_,V,.08],[_,q,A-.04],v,l);if(g){const _=E.filter((P,L)=>L===0||L===E.length-1||L%2===0);for(const P of _){const L=Math.min(Math.max(P,o+.25),r-.25);Ht(t,e,L,i-.55,.05,.16,.95,.1,l),bo(t,e,[L,i-.92,.1],[L,i-.1,n*.78],.11,l),bo(t,e,[L,i-.13,.08],[L,i-.13,n*.85],.1,l)}}else for(const _ of[o+.3,r-.3])bo(t,e,[_,i-.8,.04],[_,i-.1,n*.82],.1,l);return h}const na=1e-9,Ha=t=>{let e=0;for(let o=0;o<t.length;o++){const r=t[o],i=t[(o+1)%t.length];e+=r[0]*i[1]-i[0]*r[1]}return e};function Vr(t){let e=t.map(s=>[s[0],s[1]]),o=t.map((s,l)=>l),r=t.map((s,l)=>l);if(Ha(e)<0){const s=e.length;e=e.slice().reverse(),o=e.map((l,p)=>(2*s-2-p)%s),r=r.slice().reverse()}const i=[],n=[{pts:e,src:o,vid:r}];let u=0;for(;n.length&&u++<40;){const s=n.pop(),l=s.pts.length;if(l<3)continue;let p=-1;for(let c=0;c<l&&p<0;c++){const v=s.pts[(c+l-1)%l],w=s.pts[c],A=s.pts[(c+1)%l],M=[w[0]-v[0],w[1]-v[1]],E=[A[0]-w[0],A[1]-w[1]],q=Math.hypot(...M)*Math.hypot(...E);q>na&&(M[0]*E[1]-M[1]*E[0])/q<-.1&&(p=c)}if(p<0||l<4){i.push(s);continue}const d=s.pts[p],f=s.pts[(p+l-1)%l],y=[d[0]-f[0],d[1]-f[1]];let h=null;for(let c=0;c<l;c++){if(c===p||c===(p+l-1)%l)continue;const v=s.pts[c],w=s.pts[(c+1)%l],A=[w[0]-v[0],w[1]-v[1]],M=y[0]*A[1]-y[1]*A[0];if(Math.abs(M)<na)continue;const E=((v[0]-d[0])*A[1]-(v[1]-d[1])*A[0])/M,q=((v[0]-d[0])*y[1]-(v[1]-d[1])*y[0])/M;E>1e-6&&q>=-1e-6&&q<=1+1e-6&&(!h||E<h.t)&&(h={t:E,m:c,s:q,at:[d[0]+y[0]*E,d[1]+y[1]*E]})}if(!h){i.push(s);continue}const g={pts:[],src:[],vid:[]},m={pts:[],src:[],vid:[]};for(let c=p;g.pts.push(s.pts[c]),g.src.push(s.src[c]),g.vid.push(s.vid[c]),c!==h.m;c=(c+1)%l);h.s<1-1e-6?(g.pts.push(h.at),g.src.push(-1),g.vid.push(-1)):g.src[g.src.length-1]=-1,h.s<1-1e-6&&(m.pts.push(h.at),m.src.push(s.src[h.m]),m.vid.push(-1));for(let c=(h.m+1)%l;c!==p;c=(c+1)%l)m.pts.push(s.pts[c]),m.src.push(s.src[c]),m.vid.push(s.vid[c]);m.pts.push(d),m.src.push(-1),m.vid.push(s.vid[p]),n.push(g,m)}return i.push(...n),i.filter(s=>s.pts.length>=3&&Math.abs(Ha(s.pts))>.02)}const On=(t,e,o)=>{const r=[],i=t.length;for(let n=0;n<i;n++){const u=t[n],s=t[(n+1)%i],l=e(u),p=e(s),d=l<=1e-9,f=p<=1e-9;if(d&&r.push(u),d!==f){const y=l/(l-p),h={x:u.x+(s.x-u.x)*y,z:u.z+(s.z-u.z)*y,label:d?o:u.label};r.push(h)}}return r};function Kr(t,e,o=null,r=null){const i=t.length,n=t.map((h,g)=>{const m=t[(g+1)%i],c=Math.hypot(m[0]-h[0],m[1]-h[1])||1,v=(m[0]-h[0])/c,w=(m[1]-h[1])/c;return{a:h,nx:-w,nz:v,len:c}}),u=(h,g,m)=>(g-n[h].a[0])*n[h].nx+(m-n[h].a[1])*n[h].nz,s=h=>n[h].len<1?0:e[h].over||0;let l=t.map((h,g)=>{const m=(g+i-1)%i,c=s(m),v=s(g);if(o?.has(g))return{x:h[0],z:h[1],label:`P${g}`};const w=n[m].nx*n[g].nz-n[m].nz*n[g].nx;if(Math.abs(w)<.2){const _=Math.min(c,v),P=n[m].nx+n[g].nx,L=n[m].nz+n[g].nz,se=Math.hypot(P,L)||1;return{x:h[0]-P/se*_,z:h[1]-L/se*_,label:`P${g}`}}const A=(-c*n[g].nz+v*n[m].nz)/w,M=(-v*n[m].nx+c*n[g].nx)/w,E=Math.hypot(A,M),q=1.5*Math.max(c,v,.01),V=E>q?q/E:1;return{x:h[0]+A*V,z:h[1]+M*V,label:`P${g}`}});for(let h=0;h<i;h++)s(h)>0||n[h].len<.05||(l=On(l,g=>-u(h,g.x,g.z),`P${h}`));for(const h of r??[])l=On(l,g=>-((g.x-h.a[0])*h.n[0]+(g.z-h.a[1])*h.n[1]),`P${h.edge}`);const p=[],d=new Map;for(let h=0;h<i;h++){if(!e[h].eave||n[h].len<.05)continue;const g=p.find(m=>n[h].nx*n[m].nx+n[h].nz*n[m].nz>.9995&&Math.abs(u(m,n[h].a[0],n[h].a[1]))<.05);if(g!==void 0){d.get(g).push(h);continue}p.push(h),d.set(h,[h])}const f=[];let y=0;for(const h of p){let g=l;for(const m of p)if(m!==h&&(g=On(g,c=>u(h,c.x,c.z)-u(m,c.x,c.z),`F${m}`),g.length<3))break;if(!(g.length<3)){g=g.map(m=>({...m,d:u(h,m.x,m.z)}));for(const m of g)y=Math.max(y,m.d);f.push({edge:h,group:d.get(h),ring:g})}}return{faces:f,maxD:y,dist:u,eaves:p}}function Qr(t,e,o){const r=t.length,i=t[e],n=t[(e+1)%r];if(!o.eaves.length)return[{t:0,d:0},{t:1,d:0}];const u=p=>{const d=i[0]+(n[0]-i[0])*p,f=i[1]+(n[1]-i[1])*p;let y=1/0;for(const h of o.eaves)y=Math.min(y,o.dist(h,d,f));return Math.max(0,y)},s=[0,1],l=o.eaves.map(p=>[o.dist(p,i[0],i[1]),o.dist(p,n[0],n[1])]);for(let p=0;p<l.length;p++)for(let d=p+1;d<l.length;d++){const f=l[p][0]-l[d][0],y=l[p][1]-l[d][1];if(Math.abs(f-y)<na)continue;const h=f/(f-y);h>1e-4&&h<1-1e-4&&s.push(h)}return s.sort((p,d)=>p-d),s.filter((p,d)=>d===0||p-s[d-1]>1e-4).map(p=>({t:p,d:u(p)}))}const lo=3.2,Cn=.45,Zr=.2,Xr=.25,ja=Math.tan(15*Math.PI/180),Jr=Math.tan(22*Math.PI/180),fa=1.5,Yr=12,e0=60;let Ba=0;function Ss(t,e,o="house"){const r=Math.min(Number.isFinite(t)?Math.max(0,t):0,Yr),i=Math.min(Number.isFinite(e)?Math.max(0,e):0,e0);return(r!==t&&t>0||i!==e&&e>0)&&(!Ba&&typeof console<"u"&&console.warn(`[city] ${o}: walls ${t?.toFixed?.(1)} m + ${e?.toFixed?.(1)} m under the ground cut to ${r.toFixed(1)} + ${i.toFixed(1)} (a bad ground height; more may follow unlogged)`),Ba++),{podium:r,deep:i}}const t0=.5,o0=350,n0=["insula","domus","shop","warehouse"],Ua=.12,Ga=.9,Io=1.4,sn=2.7,a0=.1,Va=1.3,s0=.45,bt=.04,$t=1,r0=3,Vt=t=>{let e=t>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)%1e5/1e5)},jo=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],i0=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],l0=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2],ft=(t,e,o)=>Math.max(e,Math.min(o,t)),Ut=[0,1,0];function Es(t){const e=t.polygon.map(h=>[h[0],h[1]]);e.length>1&&e[0][0]===e[e.length-1][0]&&e[0][1]===e[e.length-1][1]&&e.pop();const o=e.length,r=new Set(t.shared??[]),i=e.reduce((h,g)=>h+g[0],0)/o,n=e.reduce((h,g)=>h+g[1],0)/o,u=t.front??[i,n],s=h=>{const g=e[h],m=e[(h+1)%o],c=m[0]-g[0],v=m[1]-g[1],w=c*c+v*v||1,A=ft(((u[0]-g[0])*c+(u[1]-g[1])*v)/w,0,1);return Math.hypot(u[0]-(g[0]+A*c),u[1]-(g[1]+A*v))};let l=-1;for(let h=0;h<o;h++)!r.has(h)&&(l<0||s(h)<s(l))&&(l=h);l<0&&(l=0);let p=0;for(let h=0;h<o;h++)p+=e[h][0]*e[(h+1)%o][1]-e[(h+1)%o][0]*e[h][1];p=Math.abs(p)/2;const d=e[l],f=e[(l+1)%o],y=Math.hypot(f[0]-d[0],f[1]-d[1])||1;return{poly:e,n:o,street:l,cx:i,cz:n,area:p,width:y,depth:p/y}}function c0(t,e){if(Math.max(1,t.floors|0||2)>=3)return"insula";if(t.shops)return"shop";const r=((t.seed??1)>>>3)%10;return e.area>=150&&r<2?"warehouse":e.area>=95&&e.depth>=9?"domus":"shop"}function f0(t,e,o,r=Vt(t.seed??1),i={}){const n=i.detail?1:0,u=n===1&&i.eaves!==!1,s=Vt(((t.seed??1)>>>0^2654435769)>>>0),l=Es(t),{poly:p,n:d,street:f,cx:y,cz:h}=l,g=n0.includes(t.type)?t.type:c0(t,l),m=new Set(t.shared??[]),c=Math.max(1,t.floors|0||2),v=e-fa-(t.podium??0),w=Math.max(0,t.deep??0),A=v-w,M=e+c*lo;t.front;const E=new Se(r()<.125?Ta[Math.floor(r()*Ta.length)]:Ko[Math.floor(r()*Ko.length)]),q=new Se(Zo[Math.floor(r()*Zo.length)]).multiplyScalar(.93+r()*.12),V=a=>({eave:a.clone().multiplyScalar(1.03),ridge:a.clone().multiplyScalar(.94)}),_=q.clone().multiplyScalar(.7),P=V(q),L=V(q.clone().multiplyScalar(.94+r()*.1)),se=ja+r()*(Jr-ja),O=new Se(vr).multiplyScalar(.95+r()*.1),H=(g==="warehouse"?r()<.6:g==="insula"&&r()<.15)&&!t.monument;t.monument&&E.set(Xo).lerp(new Se(Ko[0]),.4);const re=g==="warehouse"&&H?O:E,ce=H?O:E,Ee=re.clone().multiplyScalar(.76),Te=re.clone().multiplyScalar(.88),_e=ce.clone().multiplyScalar(.88),Re=ce.clone().multiplyScalar(.74),X=E.clone().multiplyScalar(1.05),ge=E.clone().multiplyScalar(.86),Y=new Se(pr),Ce=new Se(dr),Be=new Se(gr),ue=new Se(yr),W=new Se(Xo);new Se(ca);const D=[],ae=[],be=[],He=[],xe=[],Ie=[],ee=[],je=[],Xe=[],Oe=[],Fe={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let Mt=0,yt=0,At=0,ht=0,tt=0,mt=0;const gt=Vt(((t.seed??1)>>>0^5370206)>>>0),zt=Vt(((t.seed??1)>>>0^239589)>>>0),Wt=Vt(((t.seed??1)>>>0^41953)>>>0),fe=(a,b,k,R,$,N=0,T=Ue.plaster,j=null)=>{let[S,Z,ie]=Array.isArray($)?$:[$,$,$],[le,I,G]=j??[null,null,null],F=i0(jo(b,a),jo(k,a));l0(F,R)<0&&([b,k]=[k,b],[Z,ie]=[ie,Z],[I,G]=[G,I],F=[-F[0],-F[1],-F[2]]);const me=Math.hypot(...F);if(!(me<1e-9)){F=F.map(Le=>Le/me);for(const[Le,Ye,nt]of[[a,S,le],[b,Z,I],[k,ie,G]])D.push(Le[0],Le[1],Le[2]),ae.push(F[0],F[1],F[2]),be.push(Ye.r,Ye.g,Ye.b),He.push(w>0&&Le[1]<v-1e-4?Le[1]-v:Math.max(0,Le[1]-e)),xe.push(N),Ie.push(T),ee.push(nt?nt[0]:0,nt?nt[1]:0);Mt++}},Ne=(a,b,k,R,$,N,T,j)=>{fe(a,b,k,$,N,T,j),fe(a,k,R,$,N,T,j)},x=(a,b,k,R,$)=>{const N=yn(a,b,k);fe(a,b,k,Ut,[$.eave,$.eave,$.ridge],0,Ue.roof,[N.uv(a),N.uv(b),N.uv(k)]),R&&fe(a,k,R,Ut,[$.eave,$.ridge,$.ridge],0,Ue.roof,[N.uv(a),N.uv(k),N.uv(R)])},C=(a,b,k)=>{k&&je.push([a[0],a[1],a[2],b[0],b[1],b[2],k])},Q=q.clone().multiplyScalar(1.06),ye=(a,b,k,R,$=P)=>{!u||!R||Hr(Fe.eave,a,b,k,$.eave,R==="eave"&&g==="domus"&&!t.back&&!t.court?Fe.antefix:null,Q)},Ae=(a,b,k,R,$=P)=>{if(!R)return;if(!u){C(a,b,R);return}ye(a,b,k,R,$);const N=yn(a,b,k),T=N.f.map(ie=>-ie),j=N.n,S=[j[1]*T[2]-j[2]*T[1],j[2]*T[0]-j[0]*T[2],j[0]*T[1]-j[1]*T[0]],Z=(ie,le,I,G)=>[ie[0]+S[0]*le+j[0]*I+T[0]*G,ie[1]+S[1]*le+j[1]*I+T[1]*G,ie[2]+S[2]*le+j[2]*I+T[2]*G];C(Z(a,0,-.155,.085),Z(b,0,-.155,.085),R)},at=q.clone().multiplyScalar(.99),Ke=(a,b,k=mn)=>{n&&jr(Fe.imbrex,a,b,at,k)},Pt=a=>{const b=p[a],k=p[(a+1)%d],R=Math.hypot(k[0]-b[0],k[1]-b[1]),$=(k[0]-b[0])/(R||1),N=(k[1]-b[1])/(R||1);let T=N,j=-$;return(y-(b[0]+k[0])/2)*T+(h-(b[1]+k[1])/2)*j>0&&(T=-T,j=-j),{len:R,out:[T,0,j],dir:[$,0,N],sh:o?.[a]??0,at:(Z,ie,le=0)=>[b[0]+$*Z+T*le,ie,b[1]+N*Z+j*le]}},De=(a,b,k,R,$,N,T=0,j=a.sh,S=Ue.plaster)=>Ne(a.at(b,R,T),a.at(k,R,T),a.at(k,$,T),a.at(b,$,T),a.out,N,j,S),ut=(a,b,k,R,$,N,T=bt,j=Ue.window)=>{const S=a.at(b,R,T),Z=a.at(k,R,T),ie=a.at(k,$,T),le=a.at(b,$,T);fe(S,Z,ie,a.out,N,a.sh,j,[[0,0],[1,0],[1,1]]),fe(S,ie,le,a.out,N,a.sh,j,[[0,0],[1,1],[0,1]])},Jt=a=>{const b=M-.05;if(!n){De(a,0,a.len,M-$t,b,Ee,0,a.sh,Ue.band);return}De(a,0,a.len,M-$t,M-$t*.55,Te,0,a.sh,Ue.band),De(a,0,a.len,M-$t*.55,b,Ee,0,a.sh,Ue.band)},so=(a,b,k,R,$,N,T)=>{const j=[...new Set([R,$,...T.flatMap(F=>[F.y0,F.y1])])].filter(F=>F>=R&&F<=$).sort((F,me)=>F-me);let S=null;for(let F=0;F<j.length-1;F++){const me=j[F],Le=j[F+1];if(Le-me<1e-6)continue;const Ye=T.filter(ve=>ve.y0<=me+1e-6&&ve.y1>=Le-1e-6).sort((ve,te)=>ve.s0-te.s0);if(!Ye.length){S??=me;continue}S!==null&&(De(a,b,k,S,me,N),S=null);let nt=b;for(const ve of Ye)ve.s0>nt+1e-4&&De(a,nt,ve.s0,me,Le,N),nt=Math.max(nt,ve.s1);nt<k-1e-4&&De(a,nt,k,me,Le,N)}S!==null&&De(a,b,k,S,$,N);const Z=N.clone().multiplyScalar(.9),ie=N.clone().multiplyScalar(.78),le=N.clone().multiplyScalar(1.02),I=a.dir,G=[-I[0],0,-I[2]];for(const F of T){const me=-F.depth;F.bare?ut(a,F.s0,F.s1,F.y0,F.y1,F.back,me):De(a,F.s0,F.s1,F.y0,F.y1,F.back,me,1,Ue.opening),Ne(a.at(F.s0,F.y0),a.at(F.s0,F.y0,me),a.at(F.s0,F.y1,me),a.at(F.s0,F.y1),I,Z,a.sh),Ne(a.at(F.s1,F.y0),a.at(F.s1,F.y0,me),a.at(F.s1,F.y1,me),a.at(F.s1,F.y1),G,Z,a.sh),Ne(a.at(F.s0,F.y1),a.at(F.s1,F.y1),a.at(F.s1,F.y1,me),a.at(F.s0,F.y1,me),[0,-1,0],ie,1),Ne(a.at(F.s0,F.y0),a.at(F.s1,F.y0),a.at(F.s1,F.y0,me),a.at(F.s0,F.y0,me),Ut,le,a.sh);const Le=[a.at(F.s0,F.y0,.02),a.at(F.s1,F.y0,.02),a.at(F.s1,F.y1,.02),a.at(F.s0,F.y1,.02)];for(let Ye=0;Ye<4;Ye++)C(Le[Ye],Le[(Ye+1)%4],F.bare?"fine":"frame");F.frame&&(De(a,F.s0-.12,F.s0,F.y0,F.y1,z,.012),De(a,F.s1,F.s1+.12,F.y0,F.y1,z,.012),De(a,F.s0-.12-.05,F.s1+.12+.05,F.y1,F.y1+.16,z,.012),C(a.at(F.s0-.12-.05,F.y1+.16,.012+.01),a.at(F.s1+.12+.05,F.y1+.16,.012+.01),"frame"))}},uo=(a,b,k,R,$,N,T=.95)=>{const j=ft(Math.floor(a.len/sn),1,6),S=ft(N,2,a.len-1),Z=ft(a.len/j*(R+.5),S/2+.3,a.len-S/2-.3),ie=Z-S/2,le=Z+S/2,I=e+$*lo+.25,G=.14,F=.95;if(b.push({s0:Z-.5,s1:Z+.5,y0:I+G,y1:Math.min(I+G+2,M-$t),depth:.25,back:Y}),n){for(const[me,Le]of Gr(Fe.box,a,ie,le,I,T,F,Be,ue))C(me,Le,"fine");C(a.at(ie,I+G+F+.04,T),a.at(le,I+G+F+.04,T),"side"),C(a.at(ie,I-.02,T+.02),a.at(le,I-.02,T+.02),"side")}else{De(a,Z-.5,Z+.5,I+G,I+G+2,Y,bt,1,Ue.opening),Ne(a.at(ie,I+G,0),a.at(le,I+G,0),a.at(le,I+G,T),a.at(ie,I+G,T),Ut,Be,0,Ue.timber),Ne(a.at(ie,I,0),a.at(le,I,0),a.at(le,I,T),a.at(ie,I,T),[0,-1,0],ue,1,Ue.timber),De(a,ie,le,I,I+G+F,Be,T);for(const me of[ie,le]){const Le=me===ie?[-1,1]:[1,-1],Ye=jo(a.at(Le[0],0,0),a.at(0,0,0));Ne(a.at(me,I,0),a.at(me,I,T),a.at(me,I+G+F,T),a.at(me,I+G+F,0),Ye,ue,a.sh,Ue.timber),fe(a.at(me+Le[1]*.25,I,0),a.at(me+Le[1]*.25,I,T*.9),a.at(me+Le[1]*.25,I-.75,0),Ye,ue,1,Ue.timber)}C(a.at(ie,I+G+F,T),a.at(le,I+G+F,T),"corner"),C(a.at(ie,I,T),a.at(le,I,T),"corner"),C(a.at(ie,I,T),a.at(ie,I+G+F,T),"corner"),C(a.at(le,I,T),a.at(le,I+G+F,T),"corner")}k.push({f:$,k:R}),Oe.includes("balcony")||Oe.push("balcony")},et=Ga/2,Ct=(a,b,k,R=[],$=1,N=!1)=>{const T=ft(Math.floor(a.len/sn),1,6),j=a.len/T;let S=0;for(let Z=$;Z<c;Z++)for(let ie=0;ie<T&&S<b;ie++){if(k&&[].concat(k).some(ve=>ve.f===Z&&ve.k===ie)||r()<a0)continue;const le=ft(j*(ie+.5)+(r()-.5)*.3,et+.6,Math.max(et+.6,a.len-et-.6)),I=e+Z*lo+.8,G=s()<s0,F=s()<.6,me=s()<.5?-1:1,Le=[$a[Math.floor(s()*4)],$a[Math.floor(s()*4)]],Ye=G?F?[[-1,Le[0]],[1,Le[1]]]:[[me,Le[0]]]:[];if(le-et>.3&&le+et<a.len-.3&&!R.some(ve=>ve.s0<le+et+.1&&ve.s1>le-et-.1&&ve.y0<I+Io&&ve.y1>I))if(S++,yt++,At+=Ye.length,n){const ve=!N||u;if(R.push({s0:le-et,s1:le+et,y0:I,y1:I+Io,depth:Ua,back:Ce,bare:!ve,frame:ve}),N||(Ht(Fe.box,a,le,I-.04,.05,Ga+.2,.08,.14,So),tt++),ve&&!Ye.length){const te=-Ua+.015;for(const Ve of[-.5,0,.5])C(a.at(le+Ve*et,I,te),a.at(le+Ve*et,I+Io,te),"fine")}for(const[te,Ve]of ve?Ye:[]){mt++;for(const[Qe,lt]of Ur(Fe.box,a,le,I,et,te,Ve,a.sh>.5?ue:Be))C(Qe,lt,"fine")}}else{ut(a,le-et,le+et,I,I+Io,Ce);for(const[ve,te]of N?[]:Ye)te>=90?De(a,le+ve*(et+.04)+Math.min(0,ve)*.32,le+ve*(et+.04)+Math.max(0,ve)*.32,I-.03,I+Io+.03,Be,bt,a.sh,Ue.timber):De(a,le+Math.min(0,ve)*et,le+Math.max(0,ve)*et,I,I+Io,Be,bt*1.5,a.sh,Ue.timber)}}return T},So=W.clone().lerp(E,.35).multiplyScalar(1.1),z=W.clone().lerp(E,.5).multiplyScalar(1.07),B=W.clone().multiplyScalar(1.02),U=new Se(mr),J=U.clone().multiplyScalar(1.12),oe=U.clone().multiplyScalar(1.2),K=new Se(1,1,1),ze={amphora:new Se(1.12,2.15,3.3),dolium:new Se(1.36,2.95,4.3),bowl:new Se(1.39,3.3,5)},Pe=(a,b,k,R,$,N)=>{const T=gt()*Math.PI*2,j=Math.cos(T)*N,S=Math.sin(T)*N;ao(Fe[a],b.at(k,R,$),[j,0,S],[0,N,0],[-S,0,j],zt()<.7?ze[a]:K)},de=a=>{const b=g==="insula"||g==="shop",k=Math.min(e+(g==="warehouse"?3:b?2.75:2.5),M-$t-.05),R=[],$=(g==="warehouse"||b&&r()<.22)&&k+.45<=Math.min(e+lo,M-$t)?.45:0;if(b){const S=a.len<3.4?1:ft(Math.floor((a.len-.5)/3.5),1,4),Z=a.len/S,ie=t.shops?.92:g==="shop"?.6:.7;let le=!1;for(let I=0;I<S;I++){const G=r()<ie||I===S-1&&!le,F=ft(Math.min(3,Z-.8)*(.9+r()*.1),1.1,3);if(!G||F>a.len-.5)continue;le=!0;const me=Z*(I+.5);R.push({s0:me-F/2,s1:me+F/2,kind:"taberna"})}}else if(g==="domus"){const S=Math.min(1.6,a.len-1);S>.8&&(t.shops&&a.len>=9.5&&R.push({s0:a.len*.2-1.3,s1:a.len*.2+1.3,kind:"taberna"}),R.push({s0:a.len/2-S/2,s1:a.len/2+S/2,kind:"door"}),t.shops&&a.len>=9.5&&R.push({s0:a.len*.8-1.3,s1:a.len*.8+1.3,kind:"taberna"}))}else{const S=Math.min(2.8,a.len-1.2),Z=a.len>=14?[.28,.72]:[.5];if(S>1)for(const ie of Z)R.push({s0:a.len*ie-S/2,s1:a.len*ie+S/2,kind:"gate"})}De(a,0,a.len,A,e,ce);let N=0;for(const S of R){S.s0>N+.01&&De(a,N,S.s0,e,k,ce),N=S.s1;const Z=n===1&&S.kind==="taberna",ie=Z?Va:t0;if(De(a,S.s0,S.s1,e,k,Z?U:Y,-ie,1,Ue.opening),Ne(a.at(S.s0,e),a.at(S.s0,e,-ie),a.at(S.s0,k,-ie),a.at(S.s0,k),a.at(1,0,0).map((I,G)=>I-a.at(0,0,0)[G]),Z?J:_e,Z?.7:a.sh,Z?Ue.opening:Ue.plaster),Ne(a.at(S.s1,e),a.at(S.s1,e,-ie),a.at(S.s1,k,-ie),a.at(S.s1,k),a.at(0,0,0).map((I,G)=>I-a.at(1,0,0)[G]),Z?J:_e,Z?.7:a.sh,Z?Ue.opening:Ue.plaster),Ne(a.at(S.s0,k),a.at(S.s1,k),a.at(S.s1,k,-ie),a.at(S.s0,k,-ie),[0,-1,0],Re,1),Z){Ne(a.at(S.s0,e+.03),a.at(S.s1,e+.03),a.at(S.s1,e+.03,-ie),a.at(S.s0,e+.03,-ie),Ut,oe,.5);const I=(S.s0+S.s1)/2,G=S.s1-S.s0;if(!$){for(const ve of[S.s0-.11,S.s1+.11])Ht(Fe.box,a,ve,(e+k)/2,.03,.22,k-e,.1,B);Ht(Fe.box,a,I,k+.13,.03,G+.44,.26,.12,B),ht+=3;for(const ve of[S.s0-.22,S.s1+.22])C(a.at(ve,e,.09),a.at(ve,k+.26,.09),"frame");C(a.at(S.s0-.22,k+.26,.1),a.at(S.s1+.22,k+.26,.1),"frame");for(const ve of[S.s0,S.s1])C(a.at(ve,e,.02),a.at(ve,k,.02),"frame")}const F=gt()<.5?-1:1,me=gt()<(t.shops?.92:.6),Le=Math.min(1.7,G*.55),Ye=I+F*(G/2-Le/2-.25),nt=-.45;if(me&&G>=1.8){Ht(Fe.box,a,Ye,e+.86,nt,Le,.07,.62,Be);for(const ve of[-1,1])Ht(Fe.box,a,Ye+ve*(Le/2-.12),e+.43,nt,.08,.8,.5,ue);if(ht+=3,C(a.at(Ye-Le/2,e+.9,nt+.32),a.at(Ye+Le/2,e+.9,nt+.32),"fine"),u){const ve=1+Math.floor(gt()*2);for(let te=0;te<ve;te++)Pe("bowl",a,Ye+(te-(ve-1)/2)*.55,e+.9,nt,1.25+gt()*.3)}}if(u&&G>=1.8&&zt()<.75){const ve=e+1.45,te=-Va+.2,Ve=G-.4;Ht(Fe.box,a,I,ve,te,Ve,.06,.34,ue),ht++,C(a.at(I-Ve/2,ve+.03,te+.18),a.at(I+Ve/2,ve+.03,te+.18),"fine");const Qe=Math.max(2,Math.floor(Ve/.5));for(let lt=0;lt<Qe;lt++)zt()<.75&&Pe(zt()<.5?"bowl":"amphora",a,I-Ve/2+(lt+.5)*(Ve/Qe),ve+.03,te,zt()<.5?1.2:.55)}if(u){const ve=I-F*(G/2-.4),te=1+Math.floor(gt()*2.6);for(let Ve=0;Ve<te;Ve++){const Qe=Ve===0&&gt()<.35;Pe(Qe?"dolium":"amphora",a,ve+F*Ve*(Qe?.7:.42),e+.03,-.2-.3*gt(),Qe?.85:1.1+gt()*.15)}}}if($&&S.kind!=="door"){const I=(S.s1-S.s0)*.24,G=[a.at(S.s0,k,bt),a.at(S.s0+I,k+$,bt),a.at(S.s1-I,k+$,bt),a.at(S.s1,k,bt)];Ne(G[0],G[3],G[2],G[1],a.out,Y,1);for(let F=0;F<3;F++)C(G[F],G[F+1],"corner")}else C(a.at(S.s0,k,.02),a.at(S.s1,k,.02),"corner");Xe.push({center:a.at((S.s0+S.s1)/2,(e+k)/2),normal:a.out,width:S.s1-S.s0,kind:S.kind});const le=S.kind==="taberna"&&r()<(t.shops?.28:.12)?Ca[Math.floor(r()*Ca.length)]:null;if(le&&Wt()<.35){const I=new Se(le),G=k+$+.3;Ne(a.at(S.s0-.1,G,.02),a.at(S.s1+.1,G,.02),a.at(S.s1+.1,G-.6,.8),a.at(S.s0-.1,G-.6,.8),Ut,I,0,Ue.plaster),C(a.at(S.s0-.1,G-.6,.8),a.at(S.s1+.1,G-.6,.8),"side");for(const F of[S.s0-.1,S.s1+.1])C(a.at(F,G,.02),a.at(F,G-.6,.8),"fine");Oe.includes("awning")||Oe.push("awning")}}N<a.len-.01&&De(a,N,a.len,e,k,ce);const T=M-$t,j=k;if(b&&c>=2){const S=e+lo+.05;De(a,0,a.len,j,S,ce),De(a,0,a.len,S,S+.2,X,.1),Ne(a.at(0,S+.2),a.at(a.len,S+.2),a.at(a.len,S+.2,.1),a.at(0,S+.2,.1),Ut,X,0),Ne(a.at(0,S),a.at(a.len,S),a.at(a.len,S,.1),a.at(0,S,.1),[0,-1,0],X.clone().multiplyScalar(.8),1),De(a,0,a.len,S-.16,S,ge,bt*.5,1),C(a.at(0,S+.2,.11),a.at(a.len,S+.2,.11),n?"fine":"ridge"),C(a.at(0,S-.01,.11),a.at(a.len,S-.01,.11),"side"),Oe.push("course")}else De(a,0,a.len,j,T,re===ce?ce:re);if(Jt(a),b){const S=[],Z=e+lo+.05,ie=[],le=(I,G,F,me=.95)=>uo(a,S,ie,I,G,F,me);if(g==="insula"&&a.len>=4.5){const I=Vt(((t.seed??1)>>>0^762304)>>>0),G=r()<(t.shops?.5:.34),F=t.shops&&I()<.6,me=ft(Math.floor(a.len/sn),1,6);let Le=0,Ye=1;const nt=t.balcony==="big";if(nt&&le(Math.floor((me-1)/2),c>=4?2:1,Math.min(5,a.len-1.2),1.3),G||F){const ve=G?r:I;Le=Math.floor(ve()*me),Ye=c>=4&&ve()<.4?2:1;const te=2.2+ve()*1.2;nt||le(Le,Ye,te)}if((G||F)&&t.shops&&c>=3&&me>=4&&I()<.65){const ve=(Le+2+Math.floor(I()*(me-3)))%me,te=Ye===1?2:1,Ve=2+I()*.8;!nt&&Math.abs(ve-Le)>=2&&le(ve,te,Ve)}}Ct(a,24,ie,S),c>=2&&so(a,0,a.len,Z,T,E,n?S:[])}else if(g==="domus"){if(c>=2)for(const S of a.len>8?[.25,.75]:[.3])ut(a,a.len*S-.28,a.len*S+.28,M-2,M-1.35,Ce)}else if(c>=2){const S=ft(Math.floor(a.len/2.6),1,6);for(let Z=0;Z<S;Z++)ut(a,a.len/S*(Z+.5)-.14,a.len/S*(Z+.5)+.14,M-1.75,M-.9,Ce)}};let ne=0;for(let a=0;a<d;a++){const b=p[a],k=p[(a+1)%d];ne+=b[0]*k[1]-k[0]*b[1]}const he=n?[]:null,Me=(a,b,k)=>{if(!he)return;let R=a?a.out[0]:0,$=a?a.out[2]:0;if(a){const N=(k[1]-b[1])*Math.sign(ne),T=-(k[0]-b[0])*Math.sign(ne);N*R+T*$<=0&&(R=0,$=0)}he.push(Fe.box.length,Fe.amphora.length,Fe.dolium.length,Fe.bowl.length,je.length,R,$,b?b[0]:0,b?b[1]:0)};let we=-1;if(t.balcony==="big"&&t.balcony_at&&g==="insula"){let a=1/0;for(let b=0;b<d;b++){if(b===f)continue;const k=p[b],R=p[(b+1)%d];if(Math.hypot(R[0]-k[0],R[1]-k[1])<5)continue;const N=Math.hypot((k[0]+R[0])/2-t.balcony_at[0],(k[1]+R[1])/2-t.balcony_at[1]);N<a&&(a=N,we=b)}}const pe=(a,b,k,R)=>{const $=ft(Math.floor(a.len/sn),1,6),N=Math.min(c-1,Math.max(R+1,c>=4?2:1));N>=1&&N>R&&uo(a,b,k,Math.floor(($-1)/2),N,Math.min(5,a.len-1.2),1.3)};for(let a=0;a<d;a++){const b=Pt(a);if(Me(b.len<.05?null:b,p[a],p[(a+1)%d]),b.len<.05)continue;if(m.has(a)){const N=t.lower?.[a];if(N===void 0||!(N<c)||g==="warehouse"||!n){De(b,0,b.len,A,M,re,0,0);continue}const T=e+N*lo;De(b,0,b.len,A,T,re,0,0),Jt(b);const j=[],S=[];a===we&&pe(b,j,S,N),b.len>=3&&g!=="domus"&&Ct(b,8,S,j,Math.max(1,N),a!==we),j.length?so(b,0,b.len,T,M-$t,re,j):De(b,0,b.len,T,M-$t,re),C(b.at(0,T+.02,.02),b.at(b.len,T+.02,.02),"side");continue}if(a===f&&b.len>2.2&&!t.monument){de(b);continue}Jt(b);const k=[],R=yt,$=[];if(a===we&&pe(b,k,$,0),g==="insula"&&b.len>=3?Ct(b,10,$,k,1,a!==we):g==="shop"&&b.len>=3&&c>=2?Ct(b,4,null,k,1,!0):g==="domus"&&b.len>=5&&c>=2&&b.len<40&&Ct(b,ft(Math.floor(b.len/4),2,5),null,k,1,!0),n&&k.length?(De(b,0,b.len,A,e+lo,re),so(b,0,b.len,e+lo,M-$t,re,k)):De(b,0,b.len,A,M-$t,re),g!=="insula"){if(t.monument&&b.len>=6){const N=ft(Math.floor(b.len/5.5),1,60),T=M-e>13?[.32,.68]:[.5];for(const j of T){const S=e+(M-$t-e)*j-1.8,Z=S+3.4;for(let ie=0;ie<N;ie++){const le=b.len/N*(ie+.5);if(De(b,le-.9,le+.9,S,Z,Y,bt,b.sh,Ue.opening),n)for(const[I,G]of[[[le-.9,S],[le-.9,Z]],[[le+.9,S],[le+.9,Z]],[[le-.9,Z],[le,Z+.5]],[[le,Z+.5],[le+.9,Z]]])C(b.at(I[0],I[1],bt+.01),b.at(G[0],G[1],bt+.01),"frame");else fe(b.at(le-.9,Z,bt),b.at(le+.9,Z,bt),b.at(le,Z+.6,bt),b.out,Y,1,Ue.opening)}}}else if(g==="warehouse"&&b.len>=5){const N=ft(Math.floor(b.len/3.2),1,4);for(let T=0;T<N;T++)ut(b,b.len/N*(T+.5)-.14,b.len/N*(T+.5)+.14,M-1.75,M-.9,Ce)}else if(yt===R&&b.len>=3){const N=ft(Math.floor(b.len/3.6),1,8),T=M-$t-.25;for(let j=0;j<N;j++){const S=b.len/N*(j+.5);if(!(b.len>=7&&Math.abs(S-b.len/2)<1.2)&&(ut(b,S-.26,S+.26,T-.62,T,Ce),n))for(const[Z,ie]of[[[S-.26,T-.62],[S+.26,T-.62]],[[S-.26,T],[S+.26,T]]])C(b.at(Z[0],Z[1],bt+.01),b.at(ie[0],ie[1],bt+.01),"fine")}if(b.len>=7){const j=Math.min(2.1,T-.8-e);if(j>1.6&&(De(b,b.len/2-.55,b.len/2+.55,e,e+j,Y,bt,b.sh,Ue.opening),n)){const S=[b.at(b.len/2-.55,e,bt+.01),b.at(b.len/2-.55,e+j,bt+.01),b.at(b.len/2+.55,e+j,bt+.01),b.at(b.len/2+.55,e,bt+.01)];for(let Z=0;Z<3;Z++)C(S[Z],S[Z+1],"frame")}}}}}Me(null,null,null);const qe=p[f],Ge=p[(f+1)%d],st=Math.hypot(Ge[0]-qe[0],Ge[1]-qe[1]);if(st<.05)return xa();const ot=[(Ge[0]-qe[0])/st,(Ge[1]-qe[1])/st];let rt=[-ot[1],ot[0]];(y-qe[0])*rt[0]+(h-qe[1])*rt[1]<0&&(rt=[-rt[0],-rt[1]]);let vt=1/0,dt=-1/0,it=1/0,Ft=-1/0;for(const a of p){const b=a[0]*ot[0]+a[1]*ot[1],k=a[0]*rt[0]+a[1]*rt[1];vt=Math.min(vt,b),dt=Math.max(dt,b),it=Math.min(it,k),Ft=Math.max(Ft,k)}let $e=(a,b,k)=>[a*ot[0]+b*rt[0],k,a*ot[1]+b*rt[1]],Nt=dt-vt,Tt=Ft-it;const No=new Set(t.tight??[]),An=new Set(t.pins??[]),Os=new Set,Eo=p.map((a,b)=>{const k=p[(b+1)%d],R=Math.hypot(k[0]-a[0],k[1]-a[1])||1,$=Math.abs(((k[0]-a[0])*ot[0]+(k[1]-a[1])*ot[1])/R);return{exp:m.has(b)?!1:b===f?"eave":"side",kind:b===f?"street":$>.7?"back":"side",tight:No.has(b),len:R}}),zn=a=>Math.hypot(p[(a+1)%d][0]-p[a][0],p[(a+1)%d][1]-p[a][1]);let po=d===4?[0,1,2,3]:null;if(d===5){const a=[0,1,2,3,4].filter(b=>zn(b)<1.2);if(a.length===1){const b=a[0],k=$=>{const N=p[($+4)%5],T=p[$],j=p[($+1)%5];return Math.abs((T[0]-N[0])*(j[1]-N[1])-(T[1]-N[1])*(j[0]-N[0]))/2},R=k(b)<=k((b+1)%5)?b:(b+1)%5;k(R)<.6&&(po=[0,1,2,3,4].filter($=>$!==R))}}const mo=po?po.map(a=>p[a]):null,_n=po?po.map((a,b)=>{const k=po[(b+1)%4];let R=a,$=-1;for(let N=a;N!==k;N=(N+1)%d)zn(N)>$&&($=zn(N),R=N);return R}):null,ma=a=>{const b=mo[(a+3)%4],k=mo[a],R=mo[(a+1)%4];return(k[0]-b[0])*(R[1]-k[1])-(k[1]-b[1])*(R[0]-k[0])},Cs=a=>{const b=mo[(a+3)%4],k=mo[a],R=mo[(a+1)%4],$=Math.hypot(k[0]-b[0],k[1]-b[1])*Math.hypot(R[0]-k[0],R[1]-k[1])||1;return Math.abs(((k[0]-b[0])*(R[0]-k[0])+(k[1]-b[1])*(R[1]-k[1]))/$)<.21},Sn=_n?_n.indexOf(f):-1,ga=!!mo&&Sn>=0&&[0,1,2,3].every(a=>ma(a)*ma(0)>1e-6&&Cs(a));let Yt={ua:!1,ub:!1,va:Eo[f].exp,vb:!1};if(ga){const a=[0,1,2,3].map(R=>mo[(Sn+R)%4]),b=(R,$)=>Math.hypot($[0]-R[0],$[1]-R[1]);Nt=(b(a[0],a[1])+b(a[3],a[2]))/2,Tt=(b(a[0],a[3])+b(a[1],a[2]))/2,vt=0,dt=Nt,it=0,Ft=Tt,$e=(R,$,N)=>{const T=R/Nt,j=$/Tt;return[(1-T)*(1-j)*a[0][0]+T*(1-j)*a[1][0]+T*j*a[2][0]+(1-T)*j*a[3][0],N,(1-T)*(1-j)*a[0][1]+T*(1-j)*a[1][1]+T*j*a[2][1]+(1-T)*j*a[3][1]]};const k=R=>{const $=(Sn+R)%4,N=_n[$];return Eo[N].tight||An.has(po[$])||An.has(po[($+1)%4])?!1:Eo[N].exp};Yt={va:k(0),ub:k(1),vb:k(2),ua:k(3)}}const qo=a=>a?Cn:0,ya={ua:[-ot[0],0,-ot[1]],ub:[ot[0],0,ot[1]],va:[-rt[0],0,-rt[1]],vb:[rt[0],0,rt[1]]},va=(a,b,k,R)=>{const $=I=>b.some(G=>G.kind===I);R==="cross"&&b.filter(I=>I.kind==="side").length<2&&(R="gable"),R==="gable"&&!$("back")&&(R=b.some(I=>I.kind==="side"&&I.exp)?"hip":"lean"),(R==="gable"||R==="cross")&&a.some((G,F)=>{const me=b[F],Le=a[(F+1)%a.length];return(R==="cross"?me.kind!=="side":me.kind==="side")&&Math.hypot(Le[0]-G[0],Le[1]-G[1])>(R==="cross"?7:5.5)})&&(R="hip");const N=I=>R==="cross"?I.kind==="side":I.kind==="street"||R!=="lean"&&I.kind==="back"||R==="hip"&&I.kind==="side"&&(!!I.exp||I.len>8),T=a===p?An:Os,j=a.length,S=Math.sign(a.reduce((I,G,F)=>I+G[0]*a[(F+1)%j][1]-a[(F+1)%j][0]*G[1],0))||1,Z=I=>{const G=a[I],F=a[(I+1)%j],me=Math.hypot(F[0]-G[0],F[1]-G[1]);return me>=.05&&(!b[I].exp||b[I].tight)?{a:G,n:[-(F[1]-G[1])/me*S,(F[0]-G[0])/me*S]}:null},ie=I=>{const G=a[(I+j-1)%j],F=a[I],me=a[(I+1)%j];return((F[0]-G[0])*(me[1]-F[1])-(F[1]-G[1])*(me[0]-F[0]))*S>-1e-9},le=I=>a.findIndex(G=>Math.abs(G[0]-I[0])<.001&&Math.abs(G[1]-I[1])<.001);for(const I of Vr(a)){const G=I.src.map(te=>te<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:N(b[te]),over:!b[te].exp||b[te].tight?Xr:N(b[te])?Cn:Zr,exp:b[te].exp});if(!G.some(te=>te.eave)){let te=-1,Ve=0;I.pts.forEach((Qe,lt)=>{const Bt=I.pts[(lt+1)%I.pts.length],pt=Math.hypot(Bt[0]-Qe[0],Bt[1]-Qe[1]);!G[lt].cut&&pt>Ve&&(Ve=pt,te=lt)}),te<0&&(te=0),G[te].eave=!0,G[te].over=G[te].exp&&!(I.src[te]>=0&&b[I.src[te]].tight)?Cn:0}const F=new Set,me=[];I.pts.forEach((te,Ve)=>{const Qe=le(te);if(!(Qe<0)&&(T.has(Qe)&&F.add(Ve),!!ie(Qe)))for(const lt of[(Qe+j-1)%j,Qe]){const Bt=Z(lt);Bt&&!I.src.includes(lt)&&me.push({...Bt,edge:I.pts.length})}}),G.push({eave:!1,over:0,exp:!1,cut:!0});const Le=Kr(I.pts,G,F.size?F:null,me),nt=Le.eaves.length===1?Math.min(se*.85,2.4/Math.max(Le.maxD,.1)):Math.min(se,r0/Math.max(Le.maxD,.1)),ve=te=>[te.x,k+nt*te.d,te.z];Le.faces.forEach((te,Ve)=>{const Qe=Ve%2?L:P,lt=te.ring.length,Bt=te.ring.reduce((Je,St)=>St.d>Je.d?St:Je,te.ring[0]),pt=ve(Bt),ke=Je=>Je[0]==="P"&&te.group.includes(+Je.slice(1));let Ze=null,ct=0;for(let Je=0;Je<lt;Je++){const St=te.ring[Je],go=te.ring[(Je+1)%lt],wt=Math.hypot(go.x-St.x,go.z-St.z);ke(St.label)&&wt>ct&&(ct=wt,Ze=[ve(St),ve(go)])}if(!Ze){const Je=I.pts[te.edge],St=I.pts[(te.edge+1)%I.pts.length];Ze=[[Je[0],k,Je[1]],[St[0],k,St[1]]]}const _t=yn(Ze[0],Ze[1],pt),It=Math.max(Bt.d,.1),Kt=Je=>Qe.eave.clone().lerp(Qe.ridge,ft(Je.d/It,0,1)),qt=te.ring.map(ve),wo=te.ring.map(Kt),Do=qt.map(Je=>_t.uv(Je));for(let Je=1;Je<lt-1;Je++)fe(qt[0],qt[Je],qt[Je+1],Ut,[wo[0],wo[Je],wo[Je+1]],0,Ue.roof,[Do[0],Do[Je],Do[Je+1]]);for(let Je=0;Je<lt;Je++){const St=te.ring[Je],go=te.ring[(Je+1)%lt],wt=qt[Je],kt=qt[(Je+1)%lt];if(!(Math.hypot(go.x-St.x,go.z-St.z)<.02)){if(St.label[0]==="P"){const Dt=G[+St.label.slice(1)];if(!Dt.exp){n&&!Dt.cut&&!ke(St.label)&&!Dt.eave&&Math.abs(wt[1]-kt[1])>.3&&C(wt,kt,"ridge");continue}if(ke(St.label))Ae(wt,kt,pt,Dt.exp,Qe);else if(!Dt.eave)if(Ke(wt,kt),n){const ro=(wt[0]+kt[0])/2-pt[0],$o=(wt[2]+kt[2])/2-pt[2];let io=kt[2]-wt[2],Fo=-(kt[0]-wt[0]);const Ds=Math.hypot(io,Fo)||1;io*ro+Fo*$o<0&&(io=-io,Fo=-Fo);const an=mn*1.05/Ds;C([wt[0]+io*an,wt[1]-.03,wt[2]+Fo*an],[kt[0]+io*an,kt[1]-.03,kt[2]+Fo*an],"side")}else C(wt,kt,"side")}else if(+St.label.slice(1)>te.edge){const Dt=Math.abs(wt[1]-kt[1])<.05,ro=n&&Dt?Wn*.8:0;C([wt[0],wt[1]+ro,wt[2]],[kt[0],kt[1]+ro,kt[2]],"ridge"),Ke(wt,kt,Dt?Wn:mn)}}}}),I.pts.forEach((te,Ve)=>{if(G[Ve].eave)return;const Qe=I.pts[(Ve+1)%I.pts.length],lt=Qr(I.pts,Ve,Le),Bt=[Qe[1]-te[1],0,-(Qe[0]-te[0])],pt=G[Ve].cut?_:re;for(let ke=0;ke<lt.length-1;ke++){const Ze=lt[ke],ct=lt[ke+1],_t=[te[0]+(Qe[0]-te[0])*Ze.t,k-.06,te[1]+(Qe[1]-te[1])*Ze.t],It=[te[0]+(Qe[0]-te[0])*ct.t,k-.06,te[1]+(Qe[1]-te[1])*ct.t];(Ze.d>1e-4||ct.d>1e-4)&&(fe(_t,It,[_t[0],k+nt*Ze.d,_t[2]],Bt,pt,0),fe(It,[It[0],k+nt*ct.d,It[2]],[_t[0],k+nt*Ze.d,_t[2]],Bt,pt,0))}})}},Ns=(a,b,k,R,$,N)=>{const T=$/2,j=[[-T,-T],[T,-T],[T,T],[-T,T]];for(let S=0;S<4;S++){const[Z,ie]=[j[S],j[(S+1)%4]],le=jo($e(a+(Z[0]+ie[0])/2,b+(Z[1]+ie[1])/2,0),$e(a,b,0));Ne($e(a+Z[0],b+Z[1],k),$e(a+ie[0],b+ie[1],k),$e(a+ie[0],b+ie[1],R),$e(a+Z[0],b+Z[1],R),le,N,.25),n&&C($e(a+Z[0]*1.04,b+Z[1]*1.04,k),$e(a+Z[0]*1.04,b+Z[1]*1.04,R-.3),"fine")}},qs=(a,b,k,R)=>{const $=R>k*3.2;r(),r();const N=Vt(Math.floor(Math.abs(a)*977+Math.abs(b)*131+k*7919)+17),T=N()*6.283,j=$?R:2*k,S=$e(a,b,e-.05);ao(Fe[$?"smallTree":N()<.5?"bushA":"bushB"],S,[Math.cos(T)*j,0,Math.sin(T)*j],[0,R,0],[-Math.sin(T)*j,0,Math.cos(T)*j],{r:1,g:1,b:1})},En=(a,b,k,R,$,N)=>{const T={ua:k.ua-(R.ua?$:0),ub:k.ub+(R.ub?$:0),va:k.va-(R.va?$:0),vb:k.vb+(R.vb?$:0)},j={ua:R.ua?T.ua:(a.ua+k.ua)/2,ub:R.ub?T.ub:(a.ub+k.ub)/2,va:R.va?T.va:(a.va+k.va)/2,vb:R.vb?T.vb:(a.vb+k.vb)/2},S={ua:k.ua+.25,ub:k.ub-.25,va:k.va+.25,vb:k.vb-.25},Z=Math.min(j.ua-a.ua,a.ub-j.ub,j.va-a.va,a.vb-j.vb),ie=ft(se*Z,.35,2.4),le=ie/Math.max(Z,.1),I=M+ie,G=Math.max(S.ua-j.ua,j.ub-S.ub,S.va-j.va,j.vb-S.vb),F=Math.max(I-se*G,M-.5),me=ke=>[[ke.ua,ke.va],[ke.ub,ke.va],[ke.ub,ke.vb],[ke.ua,ke.vb]],Le=["va","ub","vb","ua"],Ye=me(j),nt=me(S),ve=me(a),te=me(T),Ve=me(k),Qe=Ye.map(([ke,Ze])=>$e(ke,Ze,I)),lt=nt.map(([ke,Ze])=>$e(ke,Ze,F)),Bt=$e((k.ua+k.ub)/2,(k.va+k.vb)/2,0);for(let ke=0;ke<4;ke++){const Ze=(ke+1)%4,ct=Le[ke],_t=b[ct],It=kt=>{const[Dt,ro]=ve[kt];return $e(Dt+(Dt===a.ua?-qo(b.ua):qo(b.ub)),ro+(ro===a.va?-qo(b.va):qo(b.vb)),M-le*qo(_t))},Kt=It(ke),qt=It(Ze);x(Kt,qt,Qe[Ze],Qe[ke],ke%2?L:P),x(lt[Ze],lt[ke],Qe[ke],Qe[Ze],ke%2?P:L),C(Qe[ke],Qe[Ze],"ridge"),Ae(Kt,qt,Qe[ke],_t,ke%2?L:P),Ae(lt[Ze],lt[ke],Qe[ke],"side",ke%2?P:L),Ke(Qe[ke],Qe[Ze],Wn),Ke(Kt,Qe[ke]);const wo=Math.abs((ct[0]==="u",T[ct]-j[ct])),Do=Math.abs(S[ct]-j[ct])||1,Je=I-(I-F)*ft(wo/Do,0,1),St=$e(te[ke][0],te[ke][1],A),go=$e(te[Ze][0],te[Ze][1],A),wt=jo(Bt,$e((te[ke][0]+te[Ze][0])/2,(te[ke][1]+te[Ze][1])/2,0));if(Ne(St,go,$e(te[Ze][0],te[Ze][1],Je),$e(te[ke][0],te[ke][1],Je),wt,R[ct]?N.walk??N.wall:N.wall,R[ct]?.9:.5),R[ct]){const kt=Math.hypot(Ve[Ze][0]-Ve[ke][0],Ve[Ze][1]-Ve[ke][1]),Dt=ft(Math.round(kt/N.spacing),1,N.maxGaps),ro=R[Le[Ze]]?Dt-1:Dt;for(let $o=0;$o<=ro;$o++){const io=$o/Dt;Ns(Ve[ke][0]+(Ve[Ze][0]-Ve[ke][0])*io,Ve[ke][1]+(Ve[Ze][1]-Ve[ke][1])*io,e,F-.04,N.colSize,W)}}}Ne($e(T.ua,T.va,e+.04),$e(T.ub,T.va,e+.04),$e(T.ub,T.vb,e+.04),$e(T.ua,T.vb,e+.04),Ut,N.floor,.35);const pt=N.inset;if(N.fill&&N.garden){const ke=(k.ua+k.ub)/2,Ze=(k.va+k.vb)/2,ct=[[k.ua+pt,k.va+pt],[k.ub-pt,k.va+pt],[k.ub-pt,k.vb-pt],[k.ua+pt,k.vb-pt]],_t=ct.map(([Kt,qt])=>$e(Kt,qt,e+.1)),It=ct.map(([Kt,qt])=>[Kt-ke,qt-Ze]);fe(_t[0],_t[1],_t[2],Ut,N.fill,.15,Ue.garden,[It[0],It[1],It[2]]),fe(_t[0],_t[2],_t[3],Ut,N.fill,.15,Ue.garden,[It[0],It[2],It[3]])}else N.fill&&Ne($e(k.ua+pt,k.va+pt,e+.1),$e(k.ub-pt,k.va+pt,e+.1),$e(k.ub-pt,k.vb-pt,e+.1),$e(k.ua+pt,k.vb-pt,e+.1),Ut,N.fill,.15);if(N.shrubs){r();const ke=k.ub-k.ua,Ze=k.vb-k.va;for(let ct=0;ct<N.shrubs;ct++){const _t=Math.min(.9+r()*.6,Math.min(ke,Ze)*.4),It=ct===0?(M-e)*(.85+r()*.4)*(N.tall?1.7:1):_t*(2+r())*(N.tall?1.3:1),Kt=N.shrubs>4,qt=k.ua+ke*(Kt?.12+.76*r():.3+.4*r()),wo=k.va+Ze*(Kt?.12+.76*r():.28+.44*(N.shrubs>1?ct/(N.shrubs-1):.5));(n||ct<2)&&qs(qt,wo,_t,It)}}},Fn=new Se(wn),In=E.clone().multiplyScalar(.93),wa=(a,b)=>{const k=a.ub-a.ua,R=a.vb-a.va,$=ft(Math.min(k,R)*.3,2,3.4),N=k>=R?$*1.3:$,T=k>=R?$:$*1.3,j=(a.ua+a.ub)/2,S=(a.va+a.vb)/2;En(a,b,{ua:j-N/2,ub:j+N/2,va:S-T/2,vb:S+T/2},{},0,{wall:In,floor:Fn,fill:new Se(br),inset:.45,shrubs:0}),Oe.push("atrium")},Pn=(a,b)=>{const k=Math.min(a.ub-a.ua,a.vb-a.va),R=t.court==="peristyle"&&k>=16,$=R?ft(k*.16,3,3.8):t.court==="peristyle"?ft(k*.3,2.2,4.2):ft(k*.28,2.4,4.2),N=ft($-1.3,1,R?2.3:1.9),T=Math.max(0,(a.ub-a.ua-2*$)*(a.vb-a.va-2*$));En(a,b,{ua:a.ua+$,ub:a.ub-$,va:a.va+$,vb:a.vb-$},{ua:!0,ub:!0,va:!0,vb:!0},N,{wall:In,walk:E.clone().multiplyScalar(.78),floor:Fn,fill:new Se(As),garden:!0,inset:.35,shrubs:R?ft(Math.round(3+T/22),4,10):t.court==="peristyle"?ft(Math.round(2+T/22),4,7):4,spacing:R?2.4:2.6,maxGaps:R?9:t.court==="peristyle"?12:4,colSize:R?.48:.42,tall:t.court==="peristyle"}),Oe.push("peristyle")},on={ua:vt,ub:dt,va:it,vb:Ft},ba=Eo.some(a=>a.kind==="side"&&a.exp),nn=ga&&l.area>=.8*Nt*Tt;if(g==="domus"){const a=Math.min(Nt,Tt);if(t.court==="peristyle"&&nn&&a>=8)Pn(on,Yt);else if(a<7.5||!nn)va(p,Eo,M,t.roof==="lean"&&Tt<=10?"lean":ba&&t.roof==="hip"?"hip":"gable");else if(Tt>=17&&Nt>=8){const b=it+ft(Nt,7.5,Tt*.45);wa({ua:vt,ub:dt,va:it,vb:b},{...Yt,vb:!1}),Pn({ua:vt,ub:dt,va:b,vb:Ft},{...Yt,va:!1})}else Tt>=11&&a>=8.5?Pn(on,Yt):wa(on,Yt)}else if(g==="insula"&&nn&&l.area>o0&&Math.min(Nt,Tt)>=11){const a=ft(Math.min(Nt,Tt)*.27,3,5);En(on,Yt,{ua:vt+a,ub:dt-a,va:it+a,vb:Ft-a},{vb:!0},Math.min(1.6,a-1.4),{wall:In,floor:Fn,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),Oe.push("court")}else{let a=p,b=Eo,k=Nt;if(g==="insula"&&Nt>=9.5&&r()<.14&&nn){const $=r()<.5,N=Nt*(.3+r()*.12),T=M-.85,j=$?vt+N:dt-N,S=$?{ua:vt,ub:j,va:it,vb:Ft}:{ua:j,ub:dt,va:it,vb:Ft};Ne($e(S.ua,S.va,T),$e(S.ub,S.va,T),$e(S.ub,S.vb,T),$e(S.ua,S.vb,T),Ut,new Se(wr),.2),Ne($e(j,it,T),$e(j,Ft,T),$e(j,Ft,M),$e(j,it,M),$?ya.ua:ya.ub,re,0);for(const I of["va","vb",$?"ua":"ub"]){if(!Yt[I])continue;const[G,F]=I==="va"?[$e(S.ua,it,M),$e(S.ub,it,M)]:I==="vb"?[$e(S.ua,Ft,M),$e(S.ub,Ft,M)]:[$e(S[I],it,M),$e(S[I],Ft,M)];C(G,F,Yt[I])}const Z=$?{ua:j,ub:dt,va:it,vb:Ft}:{ua:vt,ub:j,va:it,vb:Ft},ie=$?{...Yt,ua:"side"}:{...Yt,ub:"side"},le=(I,G)=>{const F=$e(I,G,0);return[F[0],F[2]]};a=[le(Z.ua,Z.va),le(Z.ub,Z.va),le(Z.ub,Z.vb),le(Z.ua,Z.vb)],b=[{exp:ie.va,kind:"street"},{exp:ie.ub,kind:"side"},{exp:ie.vb,kind:"back"},{exp:ie.ua,kind:"side"}],k=Z.ub-Z.ua,Oe.push("terrace")}const R=t.roof==="lean"&&Tt<=10&&!Oe.includes("terrace")?"lean":g==="warehouse"?k>=Tt?"gable":"cross":t.roof==="hip"&&ba?"hip":t.roof==="hip"&&Tt>k*1.3&&r()<.5?"cross":"gable";va(a,b,M,R)}for(let a=0;a<d;a++){const b=m.has(a),k=m.has((a+d-1)%d);if(b&&k||(b||k)&&!n)continue;const R=p[a];je.push([R[0],e,R[1],R[0],M-$t,R[1],b||k?"side":"corner"])}return xa();function xa(){return{positions:new Float32Array(D),normals:new Float32Array(ae),colors:new Float32Array(be),heights:new Float32Array(He),shades:new Float32Array(xe),mats:new Float32Array(Ie),ruvs:new Float32Array(ee),pieces:Fe,sides:he,windows:yt,shutters:At,fittings:ht,sills:tt,leaves:mt,edges:je,triangles:Mt,type:g,openings:Xe,features:Oe}}}const h0=`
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
varying float vWob;      // how far the line may wander, pixels
varying float vWt;       // the edge class's weight (INK_WEIGHTS): under 1, a secondary stroke the pen may lift off
void main() {
  vAcross = 0.0; vHalf = 1.0; vT = 0.0; vLenW = 1.0; vLenPx = 1.0; vSeed = 0.0; vWob = 0.0; vWt = aWeight;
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
  // 12-21 (Ink Lab pen, InkDrawEngine.js: wobble 0.8-1.4 px): about a pixel of wander at every distance (was near only)
  // Astra round 5: on small buildings far off the wobble serrated the roofs: it now goes with the edge's length on screen
  // (0.2 px on a short one, about 0.9 px on a long one)
  float wob = mix(0.2, 0.9, smoothstep(15.0, 120.0, len)) * mix(0.8, 1.0, nearK);
  float halfQ = width * 1.35 * 0.5 + wob + 1.0;   // room for the pen's swell (+35 %)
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
}`,u0=`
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
varying float vWt;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;
  float ph = vT * vLenW;                                   // metres along the edge
  // 12-21, the Ink Lab pen (InkDrawEngine.js _makeStroke) laid along the edge in metres, so it holds still as the eye moves:
  // the width jitters +-35 % (two waves, as its nW), the pen comes down firm and lifts lighter (startW 90 %, endW 55 %; which
  // end is the start is the stroke's own), the ends taper to a point, and a secondary stroke sometimes lifts off mid-way
  float nW = (sin(ph * 1.7 + vSeed * 6.283) + 0.5 * sin(ph * 4.3 + vSeed * 19.0)) / 1.5;
  float pr = 1.0 + mix(0.1, 0.3, smoothstep(15.0, 120.0, vLenPx)) * nW;   // jitter +-10 % short, +-30 % long (Astra round 5)
  float dirT = vSeed > 0.5 ? vT : 1.0 - vT;
  float prof = mix(0.95, vWt < 0.99 ? 0.62 : 0.82, smoothstep(0.0, 1.0, dirT));   // the silhouettes keep more of their weight (a roof sits on its wall)
  float endPx = min(vT, 1.0 - vT) * vLenPx;
  float taper = mix(0.3, 1.0, smoothstep(0.0, 7.0, endPx));
  float hw = max(0.35, vHalf * pr * prof * taper);
  float wander = vWob * (0.7 * sin(ph * 0.8 + vSeed * 31.0) + 0.3 * sin(ph * 2.3 + vSeed * 7.0));
  // a pen lift: on about a third of the secondary strokes, a short gap (5-7 % of their length) away from the ends, so
  // corners stay joined (Astra round 4: "randomly interrupt 4-7 % of secondary strokes, keep corners connected")
  if (vWt < 0.99 && fract(vSeed * 7.31) < 0.35) {
    float gc = fract(vSeed * 3.77) * 0.5 + 0.25;
    if (abs(vT - gc) < 0.03 && endPx > 6.0) discard;
  }
  float cov = 1.0 - smoothstep(hw - 0.55, hw + 0.55, abs(vAcross - wander));
  float a = uOpacity * vFade * cov * (0.86 + 0.14 * clamp(pr, 0.0, 1.0));
  if (a <= 0.003) discard;
  gl_FragColor = vec4(uInk, a);
  #include <colorspace_fragment>
}`;function Fs(t,e){const o=t instanceof Float32Array?t:Float32Array.from(t.flat()),r=Math.floor(o.length/7),i=new $s;i.setAttribute("position",new We(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),i.setIndex([0,1,2,0,2,3]);const n=new Hs(o,7);return i.setAttribute("aStart",new Tn(n,3,0)),i.setAttribute("aEnd",new Tn(n,3,3)),i.setAttribute("aWeight",new Tn(n,1,6)),e&&i.setAttribute("aHid",new bs(e,1)),i.instanceCount=r,i}function Wo(t,e=ho(),o={}){const r=new Co({uniforms:{...e,uInk:{value:new Se(Gt)},uOpacity:{value:o.opacity??.85},uDepthBias:{value:o.depthBias??.003}},vertexShader:h0,fragmentShader:u0,transparent:!0,depthTest:!0,depthWrite:!1,side:en});o.hids&&(r.defines={HIDE_NEAR:""});const i=new eo(Fs(t,o.hids),r);return i.frustumCulled=!1,i.renderOrder=2,i}const d0=14;function p0(){const t=[],e=[],o=[],r=[],i=[];let n=0;const u=(f,y,h,g,m,c)=>{const v=[y[0]-f[0],y[1]-f[1],y[2]-f[2]],w=[h[0]-f[0],h[1]-f[1],h[2]-f[2]];let A=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]];A[0]*c[0]+A[1]*c[1]+A[2]*c[2]<0&&([y,h]=[h,y],A=A.map(E=>-E));const M=Math.hypot(...A)||1;for(const E of[f,y,h])t.push(...E),e.push(A[0]/M,A[1]/M,A[2]/M),o.push(g.r,g.g,g.b),r.push(E[1]*d0),i.push(m);n++};return{tri:u,band:(f,y,h,g)=>{const m=f.length;for(let c=0;c<m;c++){const v=(c+1)%m,w=[(f[c][0]+y[v][0])/2,0,(f[c][2]+y[v][2])/2];u(f[c],f[v],y[v],h,g,w),u(f[c],y[v],y[c],h,g,w)}},ring:(f,y,h,g,m,c)=>Array.from({length:f},(v,w)=>{const A=g+w/f*Math.PI*2,M=y*(1+(c()-.5)*m);return[Math.cos(A)*M,h,Math.sin(A)*M]}),fan:(f,y,h,g)=>{const m=f.length;for(let c=0;c<m;c++)u(f[c],f[(c+1)%m],y,h,g,[y[0]-f[c][0],y[1]-f[c][1],y[2]-f[c][2]])},finish:()=>{const f=new Xt;return f.setAttribute("position",new We(new Float32Array(t),3)),f.setAttribute("normal",new We(new Float32Array(e),3)),f.setAttribute("color",new We(new Float32Array(o),3)),f.setAttribute("height",new We(new Float32Array(r),1)),f.setAttribute("vid",new We(new Float32Array(i),1)),{geometry:f,triangles:n}},count:()=>n}}function m0(t,e,o){const r=Vt(1e3+o*77+(e==="pine"?0:500)),i=new Se(Xn[o%Xn.length]),n=i.clone().multiplyScalar(1.08),u=new Se(ca);if(e==="pine"){const s=[.34,.42,.29][o%3],l=[.74,.7,.8][o%3],p=t.ring(5,.035,0,0,0,r),d=t.ring(5,.022,l,0,0,r);t.band(p,d,u,o);const f=t.ring(8,s*.55,l+.01,.2,.25,r),y=t.ring(8,s,l+.07,.2,.3,r),h=t.ring(8,s*.62,l+.12+o*.01,.2,.25,r);t.fan(f,[0,l-.03,0],i,o),t.band(f,y,i,o),t.band(y,h,n,o),t.fan(h,[0,l+.15+o*.01,0],n,o)}else{const s=[.07,.085,.06][o%3],l=[.5,.85,1,.7,.3],p=[.03,.2,.45,.72,.9],d=l.map((f,y)=>t.ring(6,s*f*(1+(o-1)*.06),p[y],y*.3+o,.18,r));t.fan(d[0],[0,0,0],u,o);for(let f=0;f<d.length-1;f++)t.band(d[f],d[f+1],f<1?u:i,o);t.fan(d[d.length-1],[0,1,0],n,o)}}function g0(t,e){const o=p0(),r=Number.isInteger(e)?[e]:[0,1,2];for(const u of r)m0(o,t,u);const{geometry:i,triangles:n}=o.finish();return r.length===1&&i.deleteAttribute("vid"),{geometry:i,triangles:n/r.length}}function y0(t,e=ho()){const o=Oo(e),r=[];let i=0;for(const[n,u]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const s=t.filter(c=>(c.species==="cypress"?"cypress":"pine")===n&&(c.variant??0)%3===u);if(!s.length)continue;const{geometry:l,triangles:p}=g0(n,u),d=new ws(l,o,s.length),f=new oo,y=new js,h=new jt,g=new jt,m=new jt(0,1,0);s.forEach((c,v)=>{const w=Math.max(1,c.height_m||10);y.setFromAxisAngle(m,c.rot??v*2.399963),f.compose(g.set(c.x,c.y,c.z),y,h.set(w,w,w)),d.setMatrixAt(v,f)}),d.instanceMatrix.needsUpdate=!0,d.frustumCulled=!1,d.name=`trees-${n}-${u}`,r.push(d),i+=p*s.length}return{meshes:r,triangles:i}}const Rt={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},Yo={pine:0,cypress:1,bush:2,bark:3},v0=`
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
}`,w0=`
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
}`;function b0(t=ho(),e=.17){const o=zr.flat().map(r=>new Se(r));return new Co({uniforms:{...t,uRamp:{value:o},uInk:{value:new Se(_r)},uPaper:{value:new Se(kn)}},defines:{PUSH:e.toFixed(3)},vertexShader:v0,fragmentShader:w0,side:en,transparent:!0,depthWrite:!0,depthTest:!0})}const xt=(t,e,o=1)=>[t[0]+e[0]*o,t[1]+e[1]*o,t[2]+e[2]*o],aa=(t,e,o)=>t.map((r,i)=>r+(e[i]-r)*o),Lt=t=>{const e=Math.hypot(...t)||1;return t.map(o=>o/e)};function ha(t,e){return o=>{let r=0;for(const{c:i,r:n}of t){const u=Math.hypot((o[0]-i[0])/n[0],(o[1]-i[1])/n[1],(o[2]-i[2])/n[2]);r+=Math.exp(-(u-1)*Math.min(n[0],n[1],n[2])/e)}return-Math.log(Math.max(r,1e-300))*e}}function Nn(t,e,o,r){let i=0,n=r;if(t(xt(e,o,n))<0)return xt(e,o,n);const u=24;for(let s=u-1;s>=0;s--){const l=r*s/u;if(t(xt(e,o,l))<0){i=l;break}n=l}for(let s=0;s<10;s++){const l=(i+n)/2;t(xt(e,o,l))<0?i=l:n=l}return xt(e,o,(i+n)/2)}const Ka=(t,e,o=.004)=>Lt([0,1,2].map(r=>{const i=[...e],n=[...e];return i[r]+=o,n[r]-=o,t(i)-t(n)}));function ua(){const t=Object.fromEntries(Object.values(Rt).map(s=>[s,{pos:[],nor:[],card:[],tone:[],idx:[]}])),e=(s,l,p,d,f)=>(s.pos.push(...l),s.nor.push(...p),s.card.push(...d),s.tone.push(...f),s.pos.length/3-1);return{card:(s,l,p,d,f,y,h)=>{const g=t[s],m=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([c,v])=>e(g,l,p,[c,v,d,s],[f,y,h]));g.idx.push(m[0],m[1],m[2],m[0],m[2],m[3])},limb:(s,l,p)=>{for(const d of[Rt.limbInk,Rt.limb]){const f=t[d];let y=0,h=null;s.forEach(({p:g,r:m},c)=>{c&&(y+=Math.hypot(...xt(g,s[c-1].p,-1)));const v=Lt(xt(s[Math.min(c+1,s.length-1)].p,s[Math.max(c-1,0)].p,-1)),w=[-1,1].map(A=>e(f,g,v,[A,y*40,m,d],[l,p,Yo.bark]));h&&f.idx.push(h[0],h[1],w[1],h[0],w[1],w[0]),h=w})}},twig:(s,l)=>{const p=t[Rt.twig];let d=null;s.forEach(({p:f,r:y},h)=>{const g=Lt(xt(s[Math.min(h+1,s.length-1)].p,s[Math.max(h-1,0)].p,-1)),m=[-1,1].map(c=>e(p,f,g,[c,0,y,Rt.twig],[1-h/(s.length-1),l,Yo.bark]));d&&p.idx.push(d[0],d[1],m[1],d[0],m[1],m[0]),d=m})},body:(s,l,p,d)=>{const f=t[Rt.body],y=s.map(({p:h,n:g})=>e(f,h,g,[0,0,.01,Rt.body],[p(h,g),0,d]));for(const h of l)f.idx.push(y[h[0]],y[h[1]],y[h[2]])},finish:()=>{const s=[Rt.limbInk,Rt.ink,Rt.limb,Rt.body,Rt.wash,Rt.twig,Rt.mark].map(y=>t[y]),l=new Xt,p=y=>new Float32Array(s.flatMap(h=>h[y]));l.setAttribute("position",new We(p("pos"),3)),l.setAttribute("normal",new We(p("nor"),3)),l.setAttribute("aCard",new We(p("card"),4)),l.setAttribute("aTone",new We(p("tone"),3));const d=[];let f=0;for(const y of s){for(const h of y.idx)d.push(f+h);f+=y.pos.length/3}return l.setIndex(d),l.userData.triangles=d.length/3,l.userData.height=1,l}}}function da(t,e,o){const[r,i]=e.net,n=[],u=[],s=e.flat??1;for(let d=0;d<=r;d++)for(let f=0;f<i;f++){const y=d/r,h=f/i*6.283,g=Math.cos(y*Math.PI),m=Math.sin(y*Math.PI)*s+1e-4,c=e.axis?Nn(e.field,[0,e.axis[1]+(e.axis[0]-e.axis[1])*y,0],[Math.cos(h),0,Math.sin(h)],.2):Nn(e.field,e.centre,Lt([Math.cos(h)*m,g,Math.sin(h)*m]),e.reach),v=Ka(e.field,c);if(n.push({p:xt(c,v,-(e.inset??.75)*e.size),n:v}),d){const w=(d-1)*i,A=d*i,M=(f+1)%i;u.push([w+f,A+f,A+M],[w+f,A+M,w+M])}}t.body(n,u,e.tone,e.species);const l=e.tries??5e3,p=[];for(let d=0;d<l;d++){const f=1-2*o(),y=o()*6.283,h=Math.sqrt(1-f*f),g=e.axis?Lt([Math.cos(y),.25,Math.sin(y)]):Lt([Math.cos(y)*h*(e.flat??1),f,Math.sin(y)*h*(e.flat??1)]),m=Nn(e.field,e.axis?[0,e.axis[0]+(e.axis[1]-e.axis[0])*(d?o():1),0]:e.centre,g,e.axis?.2:e.reach),c=e.size*(.65+.8*o()*o()+.15*o())*(e.taper?e.taper(m):1);if(p.some(w=>Math.hypot(w.p[0]-m[0],w.p[1]-m[1],w.p[2]-m[2])<(w.r+c)*.5*e.gap))continue;const v=Ka(e.field,m);p.push({p:xt(m,v,-(e.sink??0)),r:c,n:v,seed:o()})}for(const d of p){const f=e.tone(d.p,d.n);t.card(Rt.ink,d.p,d.n,d.r,f,d.seed,e.species),t.card(Rt.wash,d.p,d.n,d.r,f,d.seed,e.species)}if(e.marks)for(const d of p){const f=e.tone(d.p,d.n);o()>e.marks(f,d.p)||t.card(Rt.mark,xt(d.p,[o()-.5,o()-.5,o()-.5],d.r),d.n,d.r*(.25+.4*o()),f,o(),e.species)}return p.length}const Qa=(t,e,o,r,i,n)=>Array.from({length:n+1},(u,s)=>{const l=s/n;return{p:[0,1,2].map(p=>(1-l)*(1-l)*t[p]+2*(1-l)*l*e[p]+l*l*o[p]),r:r+(i-r)*l}}),Za=(t,e,o)=>{const r=Math.cos(o),i=Math.sin(o),n=(e[0]*t[0]+e[1]*t[1]+e[2]*t[2])*(1-r);return[t[0]*r+(e[1]*t[2]-e[2]*t[1])*i+e[0]*n,t[1]*r+(e[2]*t[0]-e[0]*t[2])*i+e[1]*n,t[2]*r+(e[0]*t[1]-e[1]*t[0])*i+e[2]*n]},rn=(t,e)=>[Math.cos(t)*Math.cos(e),Math.sin(e),Math.sin(t)*Math.cos(e)];function ln(t,e,o,r,i,n,u=[0,0,0]){const s=.36*Math.hypot(...xt(o,t,-1)),l=xt(t,e,s),p=xt(o,r,-s);return{r0:i,r1:n,at:d=>{const f=1-d,y=Math.sin(d*6.283)*(1-.4*d);return[0,1,2].map(h=>f*f*f*t[h]+3*f*f*d*l[h]+3*f*d*d*p[h]+d*d*d*o[h]+y*u[h])},along:d=>{const f=1-d;return Lt([0,1,2].map(y=>f*f*(l[y]-t[y])+2*f*d*(p[y]-l[y])+d*d*(o[y]-p[y])))},r:d=>i+(n-i)*d}}const qn=(t,e)=>Array.from({length:e+1},(o,r)=>({p:t.at(r/e),r:t.r(r/e)}));function x0({R:t,lean:e,foot:o,inside:r,seed:i,rnd:n}){const u=[],s=m=>1+m*(2*n()-1),l=m=>{const c=n()*6.283;return[Math.cos(c)*m,.6*(n()-.5)*m,Math.sin(c)*m]},p=(m,c,v,w)=>{const A={order:m,from:c,t:v,wood:w};return u.push(A),A},d=n()*6.283,f=i%2===1,y=f?[d,d+Math.PI]:[d];for(const[m,c]of y.entries()){const v=[e+Math.cos(c)*t*(f?.36:.16),.775,Math.sin(c)*t*(f?.36:.16)],w=f?[Math.cos(c)*.045,-.03,Math.sin(c)*.045]:[0,-.03,0],A=p(0,null,0,ln(w,rn(c+2.2,1.45),v,rn(c,1),f?.0225:.028,.0075,l(.022))),M=f?4:6;let E=c+(f?.5*(n()-.5):n()*6.283);for(let q=0;q<M;q++){const V=q/(M-1),_=.64+.025*m+(f?.23:.24)*V+.014*n(),P=A.wood.at(_),L=Math.sqrt(1-V),se=t*(.42+.36*L)*s(.08),O=[e+Math.cos(E)*se+(f?P[0]-e:0)*.55,0,Math.sin(E)*se+(f?P[2]:0)*.55],H=Math.hypot(O[0]-e,O[2]),re=Math.min(1,t*.8/H);O[0]=e+(O[0]-e)*re,O[2]*=re,O[1]=o(O[0],O[2])-.004;const ce=Math.atan2(O[2]-P[2],O[0]-P[0]),Ee=A.wood.r(_),Te=p(1,A,_,ln(P,rn(ce+.5*(n()-.5),.72+.25*V),O,rn(ce+.5*(n()-.5),.15+.35*V),Ee*(.86-.12*V),.0042,l(.02*Math.hypot(...xt(O,P,-1)))));h(Te,q<2?5:4),E+=2.44*s(.12)}h(A,3,.9)}function h(m,c,v=.4){let w=n()<.5?-1:1;for(let A=0;A<c;A++,w=-w){const M=v+(.97-v)*(A+.25*n())/(c-.4),E=m.wood.at(M),q=m.wood.along(M),V=Lt(Za([q[0],0,q[2]],[0,1,0],w*.72*s(.2))),_=t*(.34-.14*M)*s(.18),P=xt(E,V,_);P[1]=o(P[0],P[2])+.012;const L=Lt([V[0],.55,V[2]]),se=r(P),O=p(2,m,M,ln(E,Lt(aa(q,L,.55)),se,Lt(xt(Lt(xt(se,E,-1)),[0,.35,0])),Math.min(m.wood.r(M)*.72,.0075),.002));g(O,4)}}function g(m,c,v=.38){let w=n()<.5?-1:1;for(let A=0;A<c;A++,w=-w){const M=v+(1-v)*A/(c-.6),E=m.wood.at(M),q=m.wood.along(M),V=Lt(Za([q[0],0,q[2]],[0,1,0],w*.6*s(.3))),_=r(xt(E,[V[0],1*s(.3),V[2]],.062*s(.3)));p(3,m,M,ln(E,Lt(aa(q,Lt(xt(_,E,-1)),.6)),_,Lt(xt(Lt(xt(_,E,-1)),[0,.3,0])),Math.min(m.wood.r(M)*.7,.0018),6e-4))}}return u}function M0(t=0,e=0){const o=e>0,r=e>1,i=Vt(4242+t*101),n=ua(),u=.44+.04*i(),s=.8,l=.03*(i()-.5),p=[{c:[l,s,0],r:[u*.72,.07,u*.72]}],d=8,f=i()*6.283;for(let _=0;_<d;_++){const P=f+(_+.35*(i()-.5))/d*6.283,L=u*(.58+.12*i());p.push({c:[l+Math.cos(P)*L,s-.018-.025*i(),Math.sin(P)*L],r:[u*.33,.04+.018*i(),u*.33]})}for(let _=0;_<4;_++){const P=f+_*1.7+i(),L=u*.38*i();p.push({c:[l+Math.cos(P)*L,s+.056,Math.sin(P)*L],r:[u*.32,.052,u*.34]})}const y=ha(p,.014),h=[l,s+.02,0],g=(_,P)=>s-.012-.062*Math.pow(Math.hypot(_-l,P)/u,2),m=_=>g(_[0],_[2])+.012*Math.sin(_[0]*23+t)*Math.sin(_[2]*21+2*t)-_[1],c=_=>{const P=y(_),L=m(_),se=Math.max(0,.03-Math.abs(P-L))/.03;return Math.max(P,L)+se*se*.0075},v=_=>Math.sin(_[0]*15+t*2+3*_[2])*Math.sin(_[2]*13+t+4*_[1])+.6*Math.sin(_[0]*31+1)*Math.sin(_[2]*34+9*_[1]+t);da(n,{field:c,centre:h,reach:.6,size:r?.095:o?.044:.031,sink:r?.03:o?.012:0,gap:r?1.2:o?1.05:.95,net:r?[4,8]:o?[6,10]:[10,20],tone:(_,P)=>{const L=Math.max(0,(_[1]-g(_[0],_[2])+.02)/(s+.15-g(_[0],_[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(L,.8)+.08*P[1]+.17*v(_)))},species:Yo.pine,tries:r?500:o?1500:5e3,flat:3,marks:o?null:_=>.3-.2*_},i);const A=_=>{let P=[_[0],Math.min(_[1],s+.055),_[2]];for(let L=0;L<14&&c(P)>-.01;L++)P=aa(P,[l,s+.01,0],.07);return P},M=Vt(9001+t*37),E=[[9,7,4,3],[6,5,3,0],[3,2,0,0]][e],q=x0({R:u,lean:l,foot:g,inside:A,seed:t,rnd:M}),V=new Map(q.filter(_=>_.order===2).map(_=>{let P=0;for(;P<1&&_.wood.at(P)[1]<g(_.wood.at(P)[0],_.wood.at(P)[2])-.004;)P+=.05;return[_,Math.min(1,P)]}));for(const _ of q){const{order:P,wood:L,from:se}=_,O=E[P],H=L.r0*977%1;if(O){if(P<3&&n.limb(qn(L,O),P?.54:.58,H),!o&&P===2&&V.get(_)<.95){const re=V.get(_);n.twig(qn({at:ce=>L.at(re+(1-re)*ce),r:ce=>.0024-.0017*ce},O),H)}P===3&&se.order===2&&n.twig(qn(L,O),H)}}return n.finish()}function k0(t=0,e=0){const o=e>0,r=e>1,i=Vt(777+t*53),n=ua(),u=.056+.01*i(),s=[];for(let d=0;d<9;d++){const f=d/8,y=u*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*f,.55)),.8),h=i()*6.283;s.push({c:[Math.cos(h)*y*.14,.1+.8*f,Math.sin(h)*y*.14],r:[y,.1,y]})}const l=ha(s,.008);return da(n,{field:l,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:r?.075:o?.05:.033,taper:d=>1-.62*Math.max(0,(d[1]-.55)/.45),gap:r?.95:o?.74:.72,net:r?[5,5]:o?[7,6]:[14,9],inset:o?.05:.35,tone:(d,f)=>Math.max(0,Math.min(1,.3+.3*d[1]+.2*(f[1]+.2)+.12*Math.sin(d[1]*37+Math.atan2(d[2],d[0])*3))),species:Yo.cypress,tries:o?500:3e3,marks:()=>o?0:.12},i),n.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,i()),n.finish()}function A0(t=0,e=!1,o=!1){const r=Vt(1777+t*71+(e?13:0)),i=ua(),n=e?.42:0,u=1-n,s=e?.27:.5,l=[],p=e?7:6,d=r()*6.283;l.push({c:[0,n+u*.45,0],r:[s*.42,u*.36,s*.42]});for(let h=0;h<p;h++){const g=d+h*2.4,m=s*(.52+.22*r()),c=n+u*(.2+.42*r());l.push({c:[Math.cos(g)*m,c,Math.sin(g)*m],r:[s*(.2+.12*r()),u*(.13+.08*r()),s*(.2+.12*r())]})}l.push({c:[s*.2*(r()-.5),n+u*.82,0],r:[s*.18,u*.15,s*.18]});const f=ha(l,.012),y=(h,g)=>Math.max(0,Math.min(1,.18+.62*(h[1]-n)/u+.26*g[1]));if(da(i,{field:f,centre:[0,n+u*.45,0],reach:1.1,size:(e?.075:.12)*(o?1.75:1),gap:o?1.1:.95,net:o?[4,6]:[8,12],tone:y,species:Yo.bush,tries:o?300:1800},r),e)for(let h=0;h<(o?1:4);h++){const g=d+h*1.6,m=[.01,.3,0];i.limb(h?Qa(m,[Math.cos(g)*.09,.36,Math.sin(g)*.09],[Math.cos(g)*.15,n+u*.3,Math.sin(g)*.15],.012,.004,4):Qa([0,-.03,0],[.015,.15,0],[0,n+u*.4,0],.018,.009,4),.55,r())}return i.finish()}const sa={pine:[3,3,1],cypress:[1,1,1]},z0={pine:M0,cypress:k0,bush:A0};function Is(){const t=[["bush-0","bush",[0]],["bush-1","bush",[1]],["small-tree","bush",[2,!0]],["bush-far","bush",[0,!1,!0]],["small-tree-far","bush",[2,!0,!0]]];for(const e of["pine","cypress"])for(const[o,r]of sa[e].entries())for(let i=0;i<r;i++)t.push([`${e}-${i}-${o}`,e,[i,o]]);return t}const ra=(t,e)=>z0[t](...e);function _0(t){const e=new Xt;return e.setAttribute("position",new We(t.position,3)),e.setAttribute("normal",new We(t.normal,3)),e.setAttribute("aCard",new We(t.aCard,4)),e.setAttribute("aTone",new We(t.aTone,3)),e.setIndex(new We(t.index,1)),Object.assign(e.userData,t.userData),e}let cn=null;const Ao=new Map,S0=()=>Ao;function E0(){if(cn)return cn;const t=Is();return cn=new Promise(e=>{const o=n=>{let u=n;const s=()=>{for(;u<t.length&&Ao.has(t[u][0]);)u++;if(u>=t.length){e(Ao);return}const[l,p,d]=t[u++];Ao.set(l,ra(p,d)),setTimeout(s,0)};s()};let r=null;try{r=typeof Worker<"u"?new Worker(new URL("/build/assets/plant-worker-DLH5Ql4z.js",import.meta.url),{type:"module"}):null}catch{r=null}if(!r){o(0);return}let i=t.length;r.onmessage=({data:n})=>{if(Ao.has(n.key))return;const u=t.find(s=>s[0]===n.key);Ao.set(n.key,n.error?ra(u[1],u[2]):_0(n.plant)),--i===0&&(r.terminate(),e(Ao))},r.onerror=()=>{r.terminate(),o(0)},r.postMessage({list:t})}),cn}const Vo=1200,Et=(t,e,o=0)=>{let r=Math.imul(t|0,374761393)+Math.imul(e|0,668265263)+Math.imul(o|0,2147483647)|0;return r=Math.imul(r^r>>>13,1274126177),((r^r>>>16)>>>0)/4294967296};function F0(t){const e=[...t].sort((n,u)=>n[0]-u[0]||n[1]-u[1]),o=(n,u,s)=>(u[0]-n[0])*(s[1]-n[1])-(u[1]-n[1])*(s[0]-n[0]),r=[],i=[];for(const n of e){for(;r.length>=2&&o(r[r.length-2],r[r.length-1],n)<=0;)r.pop();r.push(n)}for(const n of e.reverse()){for(;i.length>=2&&o(i[i.length-2],i[i.length-1],n)<=0;)i.pop();i.push(n)}return r.slice(0,-1).concat(i.slice(0,-1))}function Dn(t,e,o){let r=!0,i=1/0;for(let n=0;n<t.length;n++){const u=t[n],s=t[(n+1)%t.length],l=s[0]-u[0],p=s[1]-u[1];l*(o-u[1])-p*(e-u[0])<0&&(r=!1);const d=Math.max(0,Math.min(1,((e-u[0])*l+(o-u[1])*p)/(l*l+p*p||1)));i=Math.min(i,Math.hypot(e-u[0]-d*l,o-u[1]-d*p))}return r?-i:i}const Xa=(t,e,o)=>{const r=Math.floor(t),i=Math.floor(e);let n=t-r,u=e-i;n=n*n*(3-2*n),u=u*u*(3-2*u);const s=Et(r,i,o),l=Et(r+1,i,o),p=Et(r,i+1,o),d=Et(r+1,i+1,o);return s+(l-s)*n+(p-s)*u+(s-l-p+d)*n*u},xo=160;function*I0(t,e,o={}){if(t.length<3)return[];const r=o.reach??Vo,i=F0(t);let n=1/0,u=-1/0,s=1/0,l=-1/0;for(const[v,w]of i)n=Math.min(n,v),u=Math.max(u,v),s=Math.min(s,w),l=Math.max(l,w);const p=Ko.map(v=>new Se(v)),d=Zo.map(v=>new Se(v)),f=o.field??null,y=f?(v,w)=>f.at(v,w):(v,w)=>Dn(i,v,w);let h=0,g=0;for(const[v,w]of i)h+=v/i.length,g+=w/i.length;const m=[],c=xo/2;for(let v=Math.floor((n-r)/xo);v<=Math.ceil((u+r)/xo);v++)for(let w=Math.floor((s-r)/xo);w<=Math.ceil((l+r)/xo);w++){const A=(v+.5)*xo,M=(w+.5)*xo,E=f?y(A,M)-c*1.42:Dn(i,A,M);if(E<-c*1.5||E>r+c*1.5)continue;yield;const q=Math.atan2(M-g,A-h)+(Et(v,w,18)-.5)*1.3,V=E<200?q:Et(v,w,4)*Math.PI,_=Math.cos(V),P=Math.sin(V),L=30+10*Et(v,w,12),se=50+30*Et(v,w,13),O=Et(v,w,14)*L,H=Et(v,w,15)*se,re=c*1.42;for(let ce=Math.floor((-re-O)/L);ce*L+O<=re;ce++){const Ee=ce*L+O;for(const Te of[-1,1]){let _e=-re,Re=0;for(;_e<re;){Re++;const X=v*7919+w*104729+ce*31+Te*17,ge=8+6*Et(X,Re,5),Y=9+4*Et(X,Re,6),Ce=_e+ge/2;_e+=ge+(Et(X,Re,16)<.25?.8+2.5*Et(X,Re,17):.15);const Be=((Ce-H)%se+se)%se;if(Be<3.5+ge/2||Be>se-3.5-ge/2)continue;const ue=Ee+Te*(2.6+Y/2),W=A+_*Ce-P*ue,D=M+P*Ce+_*ue,ae=ge/2,be=Y/2,He=[[-ae,-be],[ae,-be],[ae,be],[-ae,be]].map(([tt,mt])=>[W+_*tt-P*mt,D+P*tt+_*mt]);if(He.some(([tt,mt])=>Math.abs(tt-A)>c-2||Math.abs(mt-M)>c-2))continue;const xe=y(W,D),Ie=f?3+Math.max(ge,Y)/2:14;if(xe<Ie||xe>r)continue;if(f){const tt=Dn(i,W,D);if(tt<0&&(xe<26||tt<-160))continue}const ee=xe/r,je=.7*Xa(W/260,D/260,21)+.3*Xa(W/90,D/90,22),Xe=.38+.42*ee;if(je<(ee<.15?Xe*(ee/.15)**2:Xe)||Et(X,Re,3)<.06+.25*ee||o.keepOut&&(o.keepOut(W,D)||He.some(([tt,mt])=>o.keepOut(tt,mt))))continue;const Oe=e(W,D);if(Oe===null||!Number.isFinite(Oe))continue;const Fe=He.flatMap((tt,mt)=>{const gt=He[(mt+1)%4];return[tt,[(tt[0]+gt[0])/2,(tt[1]+gt[1])/2]]}),Mt=Math.min(Oe,...Fe.map(([tt,mt])=>e(tt,mt)).filter(Number.isFinite)),yt=o.lowY?[[W,D],...Fe].map(([tt,mt])=>o.lowY(tt,mt)).filter(Number.isFinite):[],At=Ss(Oe-Mt,yt.length?Math.max(0,Mt-Math.min(...yt)):0,"far roof"),ht=P0(W,D,Oe,_,P,ge,Y,Et(X,Re,7),Et(X,Re,8),Et(X,Re,9),Et(X,Re,10),Et(X,Re,11),p,d,At.podium,At.deep);ht.d=xe,m.push(ht)}}}}return m}function P0(t,e,o,r,i,n,u,s,l,p,d,f,y,h,g=0,m=0){const c=-fa-g,v=3.2*(1+Math.floor(s*2.4)),w=2.4+1.2*l,A=y[Math.floor(p*y.length)],M=h[Math.floor(d*h.length)].clone().multiplyScalar(.94+.1*f),E=(ue,W,D)=>[t+r*ue-i*W,o+D,e+i*ue+r*W],q=[],V=[],_=[],P=[],L=[],se=[],O=(ue,W,D,ae,be,He=[[0,0],[0,0],[0,0]])=>{const xe=[W[0]-ue[0],W[1]-ue[1],W[2]-ue[2]],Ie=[D[0]-ue[0],D[1]-ue[1],D[2]-ue[2]];let ee=[xe[1]*Ie[2]-xe[2]*Ie[1],xe[2]*Ie[0]-xe[0]*Ie[2],xe[0]*Ie[1]-xe[1]*Ie[0]];const je=(ue[0]+W[0]+D[0])/3-t,Xe=(ue[2]+W[2]+D[2])/3-e;ee[0]*je+ee[2]*Xe+ee[1]*4<0&&([W,D]=[D,W],He=[He[0],He[2],He[1]],ee=ee.map(Fe=>-Fe));const Oe=Math.hypot(...ee)||1;[ue,W,D].forEach((Fe,Mt)=>{q.push(...Fe),V.push(ee[0]/Oe,ee[1]/Oe,ee[2]/Oe),_.push(ae.r,ae.g,ae.b),P.push(m>0&&Fe[1]<o+c-1e-4?Fe[1]-o-c:Math.max(0,Fe[1]-o)),L.push(be),se.push(...He[Mt])})},H=n/2,re=u/2,ce=.4,Ee=[[-H,-re],[H,-re],[H,re],[-H,re]];for(let ue=0;ue<4;ue++){const[W,D]=[Ee[ue],Ee[(ue+1)%4]];O(E(W[0],W[1],c-m),E(D[0],D[1],c-m),E(D[0],D[1],v),A,Ue.outline,[[0,0],[1,0],[1,1]]),O(E(W[0],W[1],c-m),E(D[0],D[1],v),E(W[0],W[1],v),A,Ue.outline,[[0,0],[1,1],[0,1]])}const Te=E(-H+re,0,v+w),_e=E(H-re,0,v+w),Re=[E(-H-ce,-re-ce,v-.1),E(H+ce,-re-ce,v-.1),E(H+ce,re+ce,v-.1),E(-H-ce,re+ce,v-.1)],X=M.clone().multiplyScalar(.95),ge=[[0,0],[1,0],[1,1]],Y=[[0,0],[1,1],[0,1]],Ce=[[1,0],[0,1],[0,0]];O(Re[0],Re[1],_e,M,Ue.outline,ge),O(Re[0],_e,Te,M,Ue.outline,Y),O(Re[2],Re[3],Te,X,Ue.outline,ge),O(Re[2],Te,_e,X,Ue.outline,Y),O(Re[1],Re[2],_e,X,Ue.outlineTri,Ce),O(Re[3],Re[0],Te,M,Ue.outlineTri,Ce);const Be=q.length/3;return{positions:new Float32Array(q),normals:new Float32Array(V),colors:new Float32Array(_),heights:new Float32Array(P),shades:new Float32Array(Be),mats:new Float32Array(L),ruvs:new Float32Array(se),triangles:Be/3,cx:t,cz:e,g:o,foot:o+c,deep:m,corners:Ee.map(([ue,W])=>{const D=E(ue,W,0);return[D[0],D[2]]})}}const T0=8,$n=new WeakMap;function R0(t){return t?Array.isArray(t)?[t]:t.type==="Polygon"?t.coordinates:t.type==="MultiPolygon"?t.coordinates.flat():[]:[]}function L0(t,e,o,r){let i=1/0,n=-1/0;for(const s of r)for(const l of s)i=Math.min(i,l[1]),n=Math.max(n,l[1]);i=Math.max(0,Math.floor(i)),n=Math.min(o-1,Math.ceil(n));const u=[];for(let s=i;s<=n;s++){const l=s+.5;u.length=0;for(const p of r)for(let d=0,f=p.length;d<f;d++){const y=p[d],h=p[(d+1)%f];y[1]<=l!=h[1]<=l&&u.push(y[0]+(l-y[1])/(h[1]-y[1])*(h[0]-y[0]))}u.sort((p,d)=>p-d);for(let p=0;p+1<u.length;p+=2){const d=Math.max(0,Math.round(u[p])),f=Math.min(e-1,Math.round(u[p+1])-1);for(let y=d;y<=f;y++)t[s*e+y]=1}}for(const s of r)for(const l of s){const p=Math.floor(l[0]),d=Math.floor(l[1]);p>=0&&d>=0&&p<e&&d<o&&(t[d*e+p]=1)}}function Ja(t,e,o,r,i){let n=0;r[0]=0,i[0]=-1/0,i[1]=1/0;for(let u=1;u<e;u++){let s=(t[u]+u*u-(t[r[n]]+r[n]*r[n]))/(2*u-2*r[n]);for(;s<=i[n];)n--,s=(t[u]+u*u-(t[r[n]]+r[n]*r[n]))/(2*u-2*r[n]);n++,r[n]=u,i[n]=s,i[n+1]=1/0}n=0;for(let u=0;u<e;u++){for(;i[n+1]<u;)n++;o[u]=(u-r[n])*(u-r[n])+t[r[n]]}}function Ps(t,e={}){const o=t.lots??t;if($n.has(o))return $n.get(o);const r=e.pad??1500,[i,n]=t.origin,u=111320*Math.cos(n*Math.PI/180),s=110574,l=O=>[(O[0]-i)*u,-(O[1]-n)*s],p=[];for(const O of t.lots??[])p.push([O.polygon.map(l)]);for(const O of t.landmarks??[])O.polygon&&p.push(R0(O.polygon).map(H=>H.map(l)));for(const O of["street","squares","gardens","yard_gardens"]){const H=t[O];if(!H)continue;const re=H.type==="Polygon"?[H.coordinates]:H.type==="MultiPolygon"?H.coordinates:[];for(const ce of re)p.push(ce.map(Ee=>Ee.map(l)))}let d=1/0,f=1/0,y=-1/0,h=-1/0;for(const O of p)for(const H of O[0]??[])d=Math.min(d,H[0]),f=Math.min(f,H[1]),y=Math.max(y,H[0]),h=Math.max(h,H[1]);Number.isFinite(d)||(d=-250,f=-250,y=250,h=250);const g=T0;d=Math.floor((d-r)/g)*g,f=Math.floor((f-r)/g)*g;const m=Math.ceil((y+r-d)/g)+1,c=Math.ceil((h+r-f)/g)+1,v=new Uint8Array(m*c);for(const O of p)L0(v,m,c,O.map(H=>H.map(re=>[(re[0]-d)/g,(re[1]-f)/g])));const w=1e12,A=Math.max(m,c),M=new Float64Array(A),E=new Float64Array(A),q=new Int32Array(A),V=new Float64Array(A+1),_=new Float64Array(m*c);for(let O=0;O<m*c;O++)_[O]=v[O]?0:w;for(let O=0;O<m;O++){for(let H=0;H<c;H++)M[H]=_[H*m+O];Ja(M,c,E,q,V);for(let H=0;H<c;H++)_[H*m+O]=E[H]}for(let O=0;O<c;O++){for(let H=0;H<m;H++)M[H]=_[O*m+H];Ja(M,m,E,q,V);for(let H=0;H<m;H++)_[O*m+H]=E[H]}const P=new Float32Array(m*c);for(let O=0;O<m*c;O++)P[O]=Math.sqrt(_[O])*g;const L=(O,H)=>{const re=(O-d)/g-.5,ce=(H-f)/g-.5,Ee=Math.floor(re),Te=Math.floor(ce);if(Ee<0||Te<0||Ee>=m-1||Te>=c-1)return r*2;const _e=re-Ee,Re=ce-Te,X=Te*m+Ee;return(P[X]*(1-_e)+P[X+1]*_e)*(1-Re)+(P[X+m]*(1-_e)+P[X+m+1]*_e)*Re},se={x0:d,z0:f,cell:g,w:m,h:c,dist:P,at:L,inside:(O,H)=>L(O,H)<g*.5,toLngLat:(O,H)=>[i+O/u,n-H/s]};return $n.set(o,se),se}const W0=100,O0=72,C0=40,Po=70,N0=600,q0=300,Hn=800,D0=170,$0=12,Ya=65,H0=120,j0=.26,B0=510,jn=260,Ts=6,U0=.5,es=30,ts=t=>t<0?0:t>1?1:t;function G0(t,e,o=.56){let r=t;const i=r[0],n=r[r.length-1];i[0]===n[0]&&i[1]===n[1]&&(r=r.slice(0,-1));const u=r.length,s=r.map(e),l=[{polygon:t,shared:[]}];if(u<4||u>8)return l;let p=0;for(let v=0;v<u;v++){const w=s[v],A=s[(v+1)%u],M=s[(v+2)%u],E=Math.sign((A[0]-w[0])*(M[1]-A[1])-(A[1]-w[1])*(M[0]-A[0]));if(E&&p&&E!==p)return l;p=p||E}const d=s.reduce((v,w)=>[v[0]+w[0]/u,v[1]+w[1]/u],[0,0]);let f=1/0,y=0;for(let v=0;v<u;v++){const w=s[v],A=s[(v+1)%u],M=Math.hypot(A[0]-w[0],A[1]-w[1])||1,E=Math.abs((A[0]-w[0])*(d[1]-w[1])-(A[1]-w[1])*(d[0]-w[0]))/M;f=Math.min(f,E),y=Math.max(y,E)}if(f<20)return l;const h=r.reduce((v,w)=>[v[0]+w[0]/u,v[1]+w[1]/u],[0,0]),g=r.map(v=>[h[0]+(v[0]-h[0])*o,h[1]+(v[1]-h[1])*o]),m=r.map((v,w)=>({polygon:[v,r[(w+1)%u],g[(w+1)%u],g[w]],shared:[1,3]})),c=.41*((1-o)*y)/2;return[{polygon:g,shared:[],core:!0,lift:Math.max(1,Math.ceil(c/3.2))},...m].map(v=>({...v,lift:v.lift??Math.max(1,Math.ceil(c/3.2))}))}function fn(t,e=null){let o=0;for(const h of t)o+=h.triangles*3;const r=new Float32Array(o*3),i=new Int8Array(o*3),n=new Uint8Array(o*3),u=new Float32Array(o),s=new Uint8Array(o),l=new Uint8Array(o),p=new Int16Array(o*2),d=e?new Uint16Array(o):null;let f=0;t.forEach((h,g)=>{const m=h.triangles*3;r.set(h.positions,f*3),u.set(h.heights,f);for(let c=0;c<m*3;c++)i[f*3+c]=Math.round(h.normals[c]*127),n[f*3+c]=Math.round(ts(h.colors[c])*255);for(let c=0;c<m;c++)s[f+c]=Math.round(ts(h.shades[c])*255),l[f+c]=h.mats[c],p[(f+c)*2]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[c*2]*Jo))),p[(f+c)*2+1]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[c*2+1]*Jo))),d&&(d[f+c]=e[g]);f+=m});const y=new Xt;return y.setAttribute("position",new We(r,3)),y.setAttribute("normal",new We(i,3,!0)),y.setAttribute("color",new We(n,3,!0)),y.setAttribute("height",new We(u,1)),y.setAttribute("shade",new We(s,1,!0)),y.setAttribute("mat",new We(l,1)),y.setAttribute("ruv",new We(p,2)),d&&y.setAttribute("hid",new We(d,1)),y.userData.triangles=o/3,y}const os=t=>{let e=0;for(const i of t)e+=i.edges.length;const o=new Float32Array(e*7);let r=0;for(const i of t)for(const n of i.edges)o[r++]=n[0],o[r++]=n[1],o[r++]=n[2],o[r++]=n[3],o[r++]=n[4],o[r++]=n[5],o[r++]=Jn[n[6]]??.5;return o};function ns(t,e,o,r=22){const n=[],u=[],s=f=>f[0]>o[0]-500&&f[0]<o[2]+500&&f[1]>o[1]-500&&f[1]<o[3]+500;for(const f of t?.features??[]){const y=f.geometry;if(!y)continue;const h=f.properties?.kind,g=y.type==="Polygon"?[y.coordinates]:y.type==="MultiPolygon"?y.coordinates:[],m=y.type==="LineString"?[y.coordinates]:y.type==="MultiLineString"?y.coordinates:[];if(h==="area")for(const c of g)for(const v of c){const w=v.map(e);w.some(s)&&n.push(w)}for(const c of h==="river"?m:[]){const v=c.map(e);if(v.some(s))for(let w=1;w<v.length;w++)u.push([v[w-1],v[w],r+8])}}for(const f of n)for(let y=0;y<f.length;y++)u.push([f[y],f[(y+1)%f.length],r]);if(!u.length)return null;const l=new Map;for(const f of u){const[y,h,g]=f;for(let m=Math.floor((Math.min(y[0],h[0])-g)/100);m<=Math.floor((Math.max(y[0],h[0])+g)/100);m++)for(let c=Math.floor((Math.min(y[1],h[1])-g)/100);c<=Math.floor((Math.max(y[1],h[1])+g)/100);c++){const v=`${m},${c}`;l.has(v)||l.set(v,[]),l.get(v).push(f)}}const p=n.map(f=>[Math.min(...f.map(y=>y[0])),Math.min(...f.map(y=>y[1])),Math.max(...f.map(y=>y[0])),Math.max(...f.map(y=>y[1]))]),d=(f,y)=>{let h=!1;for(let g=0;g<n.length;g++){const m=n[g],c=p[g];if(!(f<c[0]||f>c[2]||y<c[1]||y>c[3]))for(let v=0,w=m.length-1;v<m.length;w=v++)m[v][1]>y!=m[w][1]>y&&f<(m[w][0]-m[v][0])*(y-m[v][1])/(m[w][1]-m[v][1])+m[v][0]&&(h=!h)}return h};return(f,y)=>{for(const[h,g,m]of l.get(`${Math.floor(f/100)},${Math.floor(y/100)}`)??[]){const c=g[0]-h[0],v=g[1]-h[1],w=Math.max(0,Math.min(1,((f-h[0])*c+(y-h[1])*v)/(c*c+v*v||1)));if(Math.hypot(f-h[0]-w*c,y-h[1]-w*v)<m)return!0}return n.length>0&&d(f,y)}}const hn=9,V0=["box","amphora","dolium","bowl"];function K0(t,e,o=Ts){const r=t.sides,i={...t.pieces};let n=t.edges;if(r&&r.length){const s=[];for(let l=0;l<r.length;l+=hn){const p=r[l+5],d=r[l+6];s.push(!(p||d)||(e[0]-r[l+7])*p+(e[2]-r[l+8])*d>-(U0+o))}if(s.some(l=>!l)){const l=(p,d,f)=>{const y=[];y.push(p.slice(0,r[d]));for(let h=0,g=0;h<r.length;h+=hn,g++){const m=r[h+d],c=h+hn<r.length?r[h+hn+d]:f;s[g]&&y.push(p.slice(m,c))}return y};for(const[p,d]of V0.entries()){const f=t.pieces[d];if(!f?.length)continue;const y=l(f,p,f.length),h=new Array(y.reduce((m,c)=>m+c.length,0));let g=0;for(const m of y)for(const c of m)h[g++]=c;i[d]=h}n=l(t.edges,4,t.edges.length).flat()}}const u=t.pieces.eave;if(u?.length){const s=[];for(let l=0;l<u.length;l+=19){const p=e[0]-u[l+12],d=e[1]-u[l+13],f=e[2]-u[l+14],y=Math.hypot(u[l+4],u[l+6]),h=Math.hypot(u[l+8],u[l+10]),g=p*u[l+4]+d*u[l+5]+f*u[l+6]+o*y,m=p*u[l+8]+f*u[l+10]+o*h,c=w=>w>=0&&w<u.length&&u[w]===u[l]&&u[w+2]===u[l+2]&&Math.abs(Math.hypot(u[w+12]-u[l+12],u[w+13]-u[l+13],u[w+14]-u[l+14])-no)<.02,v=!c(l-19)||!c(l+19);if(g>-.3||m>-.3||v)for(let w=0;w<19;w++)s.push(u[l+w])}i.eave=s}return{pieces:i,edges:n}}const Q0=4;function Z0(t,e,o,r){const i=[];for(let n=0;n<t.length;n++){const u=t[n],s=t[(n+1)%t.length],l=Math.max(1,Math.ceil(Math.hypot((s[0]-u[0])*e,(s[1]-u[1])*o)/r));for(let p=0;p<l;p++)i.push([u[0]+(s[0]-u[0])*p/l,u[1]+(s[1]-u[1])*p/l])}return i}function X0(t,e=()=>0,o={}){const r=Rs(t,e,o);let i=r.next();for(;!i.done;)i=r.next();return i.value}function*Rs(t,e=()=>0,o={}){const[r,i]=t.origin,n=111320*Math.cos(i*Math.PI/180),u=110574,s=([z,B])=>[(z-r)*n,-(B-i)*u],l=e(r,i),p=(t.landmarks??[]).filter(z=>z.build==="hall"&&z.polygon?.length>=4).flatMap((z,B)=>{const U=Math.max(2,Math.round(z.height_m*.72/3.2)),J={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(B+1),hall:!0};return G0(z.polygon,s).map((oe,K)=>({...J,id:K?`M${B+1}.${K}`:`M${B+1}`,polygon:oe.polygon,shared:oe.shared,floors:oe.core||!oe.lift?U:Math.max(2,U-oe.lift),seed:J.seed+K*31,hallRing:z.polygon}))}),d=z=>{const B=z.polygon.map(K=>e(...K)),U=Math.min(...B),J=Math.max(...B),oe=Math.max(U,J-.33*z.floors*3.2);return{y:oe,podium:oe-U}},f=o.lowAt??null,y=(z,B)=>{const U=Z0(z.polygon,n,u,Q0),J=Math.min(B,...U.map(K=>e(...K)-l)),oe=f?U.map(K=>f(...K)).filter(K=>Number.isFinite(K)):[];return{podium:B-J,deep:oe.length?Math.max(0,J-(Math.min(...oe)-l)):0}},h=[];for(const z of[...t.lots??[],...p]){yield;const B=z.polygon.map(s),U=Es({...z,polygon:B}),J=z.hall?d(z):null,oe=(z.hall?J.y:z.court?Math.max(...z.polygon.map(de=>e(...de))):e(...z.front??z.polygon[0]))-l,K=y(z,oe),{podium:ze,deep:Pe}=Ss(Math.max(J?.podium??0,K.podium),K.deep,`lot ${z.id}`);h.push({lot:{...z,polygon:B,front:z.front?s(z.front):void 0,balcony_at:z.balcony_at?s(z.balcony_at):void 0,...ze>0?{podium:ze}:{},...Pe>0?{deep:Pe}:{}},groundY:oe,shade:t.wall_shade?.[z.id],cx:U.cx,cz:U.cz,r:Math.max(...B.map(de=>Math.hypot(de[0]-U.cx,de[1]-U.cz)))})}const g=(z,B,U)=>{const J=h[z];return f0(J.lot,J.groundY,J.shade,Vt(J.lot.seed??1),{detail:B,eaves:U})},m=o.uniforms??ho(),c=new fo;c.name="street-scene";const v=new Uint8Array(Math.max(1,h.length)),w=new Ma(v,v.length,1,ka,Bs);w.magFilter=w.minFilter=Aa,w.needsUpdate=!0,m.uNearFlags.value=w;const A=new Ma(Float32Array.from(h.length?h.map(z=>z.groundY):[0]),Math.max(1,h.length),1,ka,Us);A.magFilter=A.minFilter=Aa,A.needsUpdate=!0,m.uGroundY.value=A;let M=0,E=0,q=0;const V=[],_=new Gs,P=new Vs,L=new oo,se=(z,B=!0,U=!1,J=!0)=>{L.multiplyMatrices(z,c.matrixWorld),_.setFromProjectionMatrix(L);for(const K of[...V,...ce,...X])P.copy(K.geometry.boundingSphere),P.radius+=5,K.visible=[0,1,2,3].every(ze=>_.planes[ze].distanceToPoint(P.center)>=-P.radius);for(const K of[...V,...ce])K.geometry.userData.shown===0&&(K.visible=!1);if(!B&&!U)for(const K of X)K.visible=!1;if(B)for(const K of X)K.userData.edge&&(K.visible=!1);const oe=X.filter(K=>K.visible).length;if(U&&!B&&oe>$0){if(!Y&&ge.length&&(Y=new eo(fn(ge),re),Y.frustumCulled=!1,Y.name="far-roofs-all",c.add(Y)),Y){for(const K of X)K.visible=!1;Y.visible=!0}}else Y&&(Y.visible=!1);if(B||!J)for(const K of ce)K.visible=!1;Ee&&(Ee.visible=!B&&J)},O={mesh:null,all:null,hids:null,total:0},H=Oo(m,{hideNear:!0}),re=Oo(m),ce=[];let Ee=null,Te=0,_e=[];if(h.length){const z=[];for(let de=0;de<h.length;de++)z.push(g(de,0,!1)),yield;_e=z.map(de=>({bush:[...de.pieces.bushA,...de.pieces.bushB],smallTree:de.pieces.smallTree}));const B=new Map,U=new Map;h.forEach((de,ne)=>{const he=!!de.lot.back,Me=he?Hn:q0,we=he?U:B,pe=`${Math.floor(de.cx/Me)},${Math.floor(de.cz/Me)}`;we.has(pe)||we.set(pe,[]),we.get(pe).push(ne)});for(const[de,ne,he]of[[B,V,"houses"],[U,ce,"back-houses"]])for(const[Me,we]of de){const pe=fn(we.map(st=>z[st]),we);pe.computeBoundingSphere();const qe=new Uint32Array(we.length+1);we.forEach((st,ot)=>{qe[ot+1]=qe[ot]+z[st].triangles*3}),pe.userData.ids=we,pe.userData.starts=qe,M+=pe.userData.triangles;const Ge=new eo(pe,H);Ge.frustumCulled=!1,Ge.name=ne.length||he!=="houses"?`${he}-${Me}`:"houses",c.add(Ge),ne.push(Ge),yield}q=M*3*es;const J=de=>{const ne=os(de.map(we=>z[we])),he=new Uint16Array(ne.length/7);let Me=0;for(const we of de)for(let pe=0;pe<z[we].edges.length;pe++)he[Me++]=we;return{segs:ne,hids:he}},oe=h.map((de,ne)=>ne),K=J(oe.filter(de=>!h[de].lot.back));yield;const ze=J(oe.filter(de=>h[de].lot.back));yield,E=K.segs.length/7,O.all=K.segs.slice(),O.hids=K.hids.slice(),O.total=E;const Pe=Wo(K.segs,m,{hids:K.hids});yield,O.mesh=Pe,Pe.name="ink",c.add(Pe),ze.segs.length&&(Te=ze.segs.length/7,Ee=Wo(ze.segs,m,{hids:ze.hids}),Ee.name="ink-back",c.add(Ee))}let Re=0;const X=[];let ge=[],Y=null;if(h.length&&o.groundFar){const z=n,B=u;let U=1/0,J=1/0,oe=-1/0,K=-1/0;for(const pe of h)U=Math.min(U,pe.cx),J=Math.min(J,pe.cz),oe=Math.max(oe,pe.cx),K=Math.max(K,pe.cz);const ze=[U-Vo,J-Vo,oe+Vo,K+Vo],Pe=o.water?ns(o.water,s,ze):null;yield;const de=t.roads?.coordinates?.length?ns({features:[{properties:{kind:"river"},geometry:t.roads}]},s,ze,3):null,ne=Pe&&de?(pe,qe)=>Pe(pe,qe)||de(pe,qe):Pe??de;yield;const he=t.origin?Ps(t):null;yield;const Me=yield*I0(h.map(pe=>[pe.cx,pe.cz]),(pe,qe)=>{const Ge=o.groundFar(r+pe/z,i-qe/B);return Ge===null||!(Ge>.5)?null:Ge-l},{keepOut:ne,field:he,lowY:f?(pe,qe)=>{const Ge=f(r+pe/z,i-qe/B);return Number.isFinite(Ge)?Ge-l:null}:null});ge=Me;const we=new Map;for(const pe of Me){const qe=`${pe.d<D0?"edge-":""}${Math.floor(pe.cx/Hn)},${Math.floor(pe.cz/Hn)}`;we.has(qe)||we.set(qe,[]),we.get(qe).push(pe)}for(const[pe,qe]of we){const Ge=fn(qe);Ge.computeBoundingSphere(),Re+=Ge.userData.triangles;const st=new eo(Ge,re);st.frustumCulled=!1,st.name=`far-roofs-${pe}`,c.add(st),st.userData.edge=pe.startsWith("edge-"),X.push(st),yield}}const Ce=20,Be=Math.cos(20*Math.PI/180),ue=.42,W={eye:null,forward:null,on:!1},D=(z,B)=>{if(v[z])return!1;if(!B)return!0;const U=h[z],J=U.cx-B.eye[0],oe=U.cz-B.eye[1],K=J*B.forward[0]+oe*B.forward[1],ze=Math.hypot(J,oe);return K+U.r<-Ce?!1:!(ze>80&&K+U.r+Ce<(ze-U.r-Ce)*ue)},ae=new Uint8Array(h.length),be=new Uint8Array(h.length);let He=!1;const xe=z=>{W.eye=z?.eye??null,W.forward=z?.forward??null,W.on=!0,be.set(ae);for(let J=0;J<h.length;J++)ae[J]=D(J,z)?1:0;const B=!He;He=!0;let U=B;for(const J of[...V,...ce]){const oe=J.geometry,{ids:K,starts:ze}=oe.userData;if(!K||!B&&oe.index&&!K.some(he=>ae[he]!==be[he]))continue;U=!0;let Pe=oe.index;Pe||(Pe=new We(new Uint32Array(ze[K.length]),1),oe.setIndex(Pe));const de=Pe.array;let ne=0;for(let he=0;he<K.length;he++)if(ae[K[he]])for(let Me=ze[he];Me<ze[he+1];Me++)de[ne++]=Me;oe.setDrawRange(0,ne),oe.userData.shown=ne/3,Pe.needsUpdate=!0}if(O.mesh&&U){const J=O.mesh.geometry,oe=O.all,K=O.hids,ze=J.getAttribute("aStart").data,Pe=ze.array,de=J.getAttribute("aHid").array;let ne=0;for(let he=0;he<O.total;he++)if(ae[K[he]]){for(let Me=0;Me<7;Me++)Pe[ne*7+Me]=oe[he*7+Me];de[ne++]=K[he]}J.instanceCount=ne,ze.needsUpdate=!0,J.getAttribute("aHid").needsUpdate=!0,O.shown=ne}},Ie=z=>{if(!z){(!W.on||W.eye)&&xe(null);return}const B=W.eye,U=W.forward;(!B||Math.hypot(z.eye[0]-B[0],z.eye[1]-B[1])>=Ce||z.forward[0]*U[0]+z.forward[1]*U[1]<Be)&&xe(z)},ee={eave:ko(Nr(),re,"roof.eave.unit",2048),imbrex:ko(qr(),re,"roof.imbrex",1024),antefix:ko(Dr(),re,"roof.antefix",256),box:ko(Br(),re,"box",2048)},je=new Map;for(const[z,B,U]of Is()){for(;!o.plants?.has(z)&&o.plantsPending?.();)yield"wait";if(o.plants?.has(z)){je.set(z,o.plants.get(z));continue}je.set(z,ra(B,U)),yield}const Xe=b0(m),Oe=(z,B)=>{const U=ko(z,Xe,B,64);return U.object.renderOrder=1,U};ee.bushA=Oe(je.get("bush-0"),"bush-a"),ee.bushB=Oe(je.get("bush-1"),"bush-b"),ee.smallTree=Oe(je.get("small-tree"),"small-tree");for(const z of Object.values(ee))c.add(z.object);const Fe={bush:Oe(je.get("bush-far"),"bush-far"),smallTree:Oe(je.get("small-tree-far"),"small-tree-far")};for(const z of Object.values(Fe))c.add(z.object);const Mt=(z=null)=>{const B=_e.filter((U,J)=>{if(v[J])return!1;const oe=h[J].cx-(z?.eye[0]??0),K=h[J].cz-(z?.eye[1]??0);return!z||oe*z.forward[0]+K*z.forward[1]>-40&&Math.hypot(oe,K)<jn});for(const U of Object.keys(Fe))Fe[U].fill(B.map(J=>J[U]))};Mt();const yt=o.kit??null,At=["amphora","dolium","bowl"],ht={};let tt=!1;const mt={r:1,g:1,b:1},gt=(z=null)=>{if(!tt)return;const B=Object.fromEntries(Object.keys(ht).map(U=>[U,[]]));De.forEach((U,J)=>{if(z){const we=U.x-z.eye[0],pe=U.z-z.eye[1],qe=we*z.forward[0]+pe*z.forward[1],Ge=Math.hypot(we,pe);if(qe<-40||Ge>B0||Ge>Ya&&qe<Ge*j0)return}if(z&&!U.set&&J%3!==0&&Math.hypot(U.x-z.eye[0],U.z-z.eye[1])>jn)return;const oe=U.species==="cypress"?"cypress":"pine",K=z?Math.hypot(U.x-z.eye[0],U.z-z.eye[1],m.uEye.value.y-U.y)*15/(U.height_m||10):1/0,ze=K<Ya?0:K<H0||z&&U.set&&K<jn?1:2,Pe=`${oe}-${J%sa[oe][ze]}-${ze}`,de=Math.max(1,U.height_m||10),ne=J*2.399963,he=Math.cos(ne)*de,Me=Math.sin(ne)*de;ao(B[Pe],[U.x,U.y,U.z],[he,0,Me],[0,de,0],[-Me,0,he],mt)});for(const U of Object.keys(B))ht[U].fill([B[U]])},zt=()=>{if(tt||!yt?.ready)return!1;for(const z of At){const B=yt.get(z,2)??yt.get(z,1);B&&(ee[z]=ko(B,re,`kit.${z}`,128),c.add(ee[z].object))}for(const z of["pine","cypress"])for(const[B,U]of sa[z].entries())for(let J=0;J<U;J++){const oe=`${z}-${J}-${B}`;ht[oe]=Oe(je.get(oe),oe),c.add(ht[oe].object)}for(const z of ut)c.remove(z),z.geometry.dispose();return ut.length=0,tt=!0,gt(),!0},Wt=new Map,fe={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null},Ne=()=>{fe.mesh&&(c.remove(fe.mesh),fe.mesh.geometry.dispose(),fe.mesh=null),fe.ink&&(c.remove(fe.ink),fe.ink.geometry.dispose(),fe.ink.material.dispose(),fe.ink=null);for(const z of Object.values(ee))z.fill([]);v.fill(0),w.needsUpdate=!0,Object.assign(fe,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null})},x=(z,B,U)=>{const J=[];return h.forEach((oe,K)=>{if(Math.hypot(oe.cx-U[0],oe.cz-U[1])>W0)return;const Pe=oe.cx-z[0],de=oe.cz-z[1];J.push([K,Math.hypot(Pe,de)<=O0&&Pe*B[0]+de*B[1]>-15])}),J},C=(z,B)=>{const U=`${z}:${B?1:0}`;let J=Wt.get(U);return J||(J=g(z,1,B),Wt.set(U,J),Wt.size>N0&&Wt.delete(Wt.keys().next().value)),J},Q=({eye:z,forward:B,ahead:U=Po},J=1/0)=>{if(!h.length)return!0;const oe=[z[0]+B[0]*Math.min(U,Po),z[1]+B[1]*Math.min(U,Po)];for(const[K,ze]of x(z,B,oe))if(!Wt.has(`${K}:${ze?1:0}`)){if(performance.now()>J)return!1;C(K,ze)}return!0},ye=({eye:z,forward:B,ahead:U=Po,enabled:J=!0,budget:oe=1/0})=>{const K=zt();if(!J||!h.length)return fe.focus&&(Ne(),gt(),Mt()),Ie(null),!1;K&&(fe.focus=null);const ze=[z[0]+B[0]*Math.min(U,Po),z[1]+B[1]*Math.min(U,Po)];if(fe.focus&&Math.hypot(ze[0]-fe.focus[0],ze[1]-fe.focus[1])<C0){Ie({eye:z,forward:B});const he=m.uEye.value;return fe.faceEye&&Math.hypot(he.x-fe.faceEye[0],he.y-fe.faceEye[1],he.z-fe.faceEye[2])>=Ts&&Ae(),!1}const Pe=x(z,B,ze);if(oe<1/0){const he=performance.now()+oe;for(const[Me,we]of Pe)if(!Wt.has(`${Me}:${we?1:0}`)){if(performance.now()>he)return Ie({eye:z,forward:B}),c.userData.nearPending=!0,!1;C(Me,we)}}c.userData.nearPending=!1,Ne(),fe.focus=ze;const de=[];for(const[he,Me]of Pe){const we=C(he,Me);de.push(we),v[he]=255,fe.windows+=we.windows,fe.shutters+=we.shutters,fe.balconies+=we.features.includes("balcony")?1:0}if(w.needsUpdate=!0,xe({eye:z,forward:B}),fe.houses=de.length,gt({eye:z,forward:B}),Mt({eye:z,forward:B}),!de.length)return!0;const ne=fn(de);return fe.triangles=ne.userData.triangles,fe.mesh=new eo(ne,re),fe.mesh.frustumCulled=!1,fe.mesh.name="houses-near",c.add(fe.mesh),fe.list=de,fe.ink=Wo([],m),fe.ink.name="ink-near",c.add(fe.ink),Ae(),!0};function Ae(){const z=m.uEye.value,B=[z.x,z.y,z.z];fe.faceEye=B;const U=fe.list.map(oe=>K0(oe,B)),J=os(U);fe.edges=J.length/7,fe.ink&&(fe.ink.geometry.dispose(),fe.ink.geometry=Fs(J));for(const oe of Object.keys(ee))ee[oe].fill(U.map(K=>K.pieces[oe]??[]))}const at=new Map,Ke=40;h.forEach((z,B)=>{const U=z.lot.polygon.map(oe=>oe[0]),J=z.lot.polygon.map(oe=>oe[1]);for(let oe=Math.floor(Math.min(...U)/Ke);oe<=Math.floor(Math.max(...U)/Ke);oe++)for(let K=Math.floor(Math.min(...J)/Ke);K<=Math.floor(Math.max(...J)/Ke);K++){const ze=`${oe},${K}`;at.has(ze)||at.set(ze,[]),at.get(ze).push(B)}});const Pt=(z,B,U)=>{for(const J of[Math.floor((z-U)/Ke),Math.floor((z+U)/Ke)])for(const oe of[Math.floor((B-U)/Ke),Math.floor((B+U)/Ke)])for(const K of at.get(`${J},${oe}`)??[]){const ze=h[K].lot.polygon;let Pe=!1,de=1/0;for(let ne=0,he=ze.length-1;ne<ze.length;he=ne++){const[Me,we]=ze[ne],[pe,qe]=ze[he];we>B!=qe>B&&z<(pe-Me)*(B-we)/(qe-we)+Me&&(Pe=!Pe);const Ge=pe-Me,st=qe-we,ot=Math.max(0,Math.min(1,((z-Me)*Ge+(B-we)*st)/(Ge*Ge+st*st||1)));de=Math.min(de,Math.hypot(z-Me-ot*Ge,B-we-ot*st))}if(Pe||de<U)return!0}return!1},De=[];for(const z of t.trees??[]){const[B,U]=s([z.lng,z.lat]),J={x:B,z:U,y:e(z.lng,z.lat)-l,species:z.species,height_m:z.height_m,variant:z.variant,set:!!z.set};(J.set||!Pt(J.x,J.z,(J.height_m||10)*(J.species==="cypress"?.08:.2)))&&De.push(J),De.length%16===0&&(yield)}const{meshes:ut,triangles:Jt}=y0(De,m);for(const z of ut)c.add(z);const so=()=>tt?Object.values(ht).reduce((z,B)=>z+B.triangles(),0):Jt,uo=()=>[...V,...ce].reduce((z,B)=>z+(B.visible?B.geometry.userData.shown??B.geometry.userData.triangles:0),0),et=()=>Y?[...X,Y]:X,Ct=()=>et().reduce((z,B)=>z+(B.visible?B.geometry.userData.triangles:0),0),So=()=>{const z=Object.fromEntries(Object.entries(ee).map(([K,ze])=>[K,ze.count])),B=[...Object.values(ee),...Object.values(Fe)].reduce((K,ze)=>K+ze.triangles(),0),U=[...Object.values(ee),...Object.values(Fe)].filter(K=>K.count>0).length,J=so(),oe=tt?Object.values(ht).filter(K=>K.count>0).length:ut.length;return{houses:h.length,nearHouses:fe.houses,triangles:uo()+Ct()+fe.triangles+B+J+((O.shown??E)+(Ee?.visible?Te:0)+fe.edges)*2,ringTriangles:Re,ringShown:Ct(),ringTiles:X.length,ringTilesShown:et().filter(K=>K.visible).length,farTriangles:M,farShown:uo(),tiles:V.length+ce.length,tilesShown:[...V,...ce].filter(K=>K.visible).length,nearTriangles:fe.triangles,pieceTriangles:B,treeTriangles:J,trees:Object.fromEntries(Object.entries(ht).map(([K,ze])=>[K,ze.count])),inkEdges:(O.shown??E)+(Ee?.visible?Te:0)+fe.edges,pieces:z,windows:fe.windows,shutters:fe.shutters,balconies:fe.balconies,drawCalls:[...V,...ce].filter(K=>K.visible).length+et().filter(K=>K.visible).length+(h.length?1:0)+(Ee?.visible?1:0)+(fe.mesh?2:0)+U+oe,vertexBytes:q+fe.triangles*3*es}};return c.userData={uniforms:m,stats:So,baseElevation:l,origin:t.origin,local:s,updateNear:ye,nearPending:!1,prepareNear:Q,cull:se,grounds:()=>({lots:h.map(z=>({id:z.lot.id,polygon:z.lot.polygon,y:z.groundY,foot:z.groundY-fa-(z.lot.podium??0),deep:z.lot.deep??0,hall:!!z.lot.hall,court:!!z.lot.court})),trees:De.map(z=>({x:z.x,z:z.z,y:z.y})),far:ge.map(z=>({cx:z.cx,cz:z.cz,y:z.g,foot:z.foot,deep:z.deep,corners:z.corners}))}),dispose(){Ne();for(const z of[...Object.values(ee),...Object.values(Fe)])z.dispose();for(const z of Object.values(ht))z.dispose();w.dispose(),A.dispose(),c.traverse(z=>{z.geometry?.dispose?.(),z.material?.dispose?.()})}},c}const J0=12;function Y0(t,e,o,r){const i=e/110574,n=e/(111320*Math.cos(t.lat*Math.PI/180));let u=0,s=0;for(let l=0;l<9;l++){const p=l/8*Math.PI*2,d=l===8?0:1,f=t.lng+d*Math.cos(p)*n,y=t.lat+d*Math.sin(p)*i,h=o?o(f,y):null;if(o&&!(h>.5))continue;u++;const g=r(f,y);g>.5&&(h===null||Math.abs(g-h)<=J0)&&s++}return s>=u*.75}const to=t=>typeof t=="string"?t:`#${t.getHexString()}`,vo=t=>[parseInt(t.slice(1,3),16),parseInt(t.slice(3,5),16),parseInt(t.slice(5,7),16)];function ei(t=512,e=20){let o=20261220;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=t/e,n=new Float32Array(e*e),u=new Float32Array(e*e),s=new Float32Array(e*e),l=new Float32Array(e*e);for(let g=0;g<e;g++)for(let m=0;m<e;m++){const c=g*e+m;n[c]=(m+.5+(r()-.5)*.9)*i,u[c]=(g+.5+(r()-.5)*.9)*i,s[c]=.94+r()*.06,l[c]=r()}const p=vo(wn),d=vo(Gt),f=Math.SQRT1_2,y=Math.SQRT1_2,h=new Uint8Array(t*t*4);for(let g=0;g<t;g++)for(let m=0;m<t;m++){const c=Math.floor(m/i),v=Math.floor(g/i);let w=1e9,A=1e9,M=0,E=0,q=0;for(let ce=-1;ce<=1;ce++)for(let Ee=-1;Ee<=1;Ee++){const Te=(c+Ee+e)%e,_e=(v+ce+e)%e,Re=_e*e+Te,X=n[Re]+(c+Ee-Te)*i,ge=u[Re]+(v+ce-_e)*i,Y=Math.hypot(m+.5-X,g+.5-ge);Y<w?(A=w,w=Y,M=Re,E=X,q=ge):Y<A&&(A=Y)}const V=(A-w)*.5,_=Math.max(0,1-V/.8)*.36,P=Math.max(0,1-V/5),L=((m+.5-E)*f+(g+.5-q)*y)/(w||1),se=P*(L>0?-.06*L:-.03*L),O=s[M]*(1+se),H=l[M]<.45?[1,.975,.935]:l[M]>.85?[.965,.965,.96]:[.995,.985,.965],re=(g*t+m)*4;for(let ce=0;ce<3;ce++)h[re+ce]=Math.max(0,Math.min(255,Math.round(p[ce]*O*H[ce]*(1-_)+d[ce]*_)));h[re+3]=255}return{width:t,height:t,data:h}}function ti(t=128,e=8){let o=4211;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=2*t/e,n=Array.from({length:i},()=>({shift:(r()-.5)*2.4,wave:.6+r()*.9,ph:r()*6.283,w:.6+r()*.55,gap:r()<.45?r()*t:-1,gapLen:6+r()*14})),u=vo(Gt),s=new Uint8Array(t*t*4);for(let l=0;l<t;l++)for(let p=0;p<t;p++){const d=(p+l)%(2*t),f=Math.floor(d/e)%i,y=n[f],h=(p-l+t)%t,g=y.shift+.9*Math.sin(h/t*6.283*2+y.ph)*y.wave,m=d%e-1-g,c=y.gap>=0&&(h-y.gap+t)%t<y.gapLen,v=y.w*(.75+.25*Math.sin(h/t*6.283*3+y.ph*2)),w=c?0:Math.max(0,1-Math.abs(m)/1.1)*v,A=(l*t+p)*4;for(let M=0;M<3;M++)s[A+M]=u[M];s[A+3]=Math.round(255*Math.min(1,w))}return{width:t,height:t,data:s}}function oi(t=256,e=4){let o=9071;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=vo(To),n=vo(As),u=vo(Zn),s=vo(Gt),l=t/e,p=Array.from({length:e*e},()=>({dir:r()<.5,tone:r(),pitch:5+Math.floor(r()*3)})),d=new Uint8Array(t*t*4);for(let f=0;f<t;f++)for(let y=0;y<t;y++){const h=Math.floor(y/l),g=Math.floor(f/l),m=p[g*e+h],c=y-h*l,v=f-g*l,w=Math.min(c,v,l-1-c,l-1-v);let A;if(w<2)A=u;else{const q=(m.dir?c:v)%m.pitch<1?.35:0;A=i.map((_,P)=>_+(n[P]-_)*(.25+.6*m.tone)).map((_,P)=>_*(1-q)+s[P]*q*.25+_*q*.75)}const M=(f*t+y)*4;for(let E=0;E<3;E++)d[M+E]=Math.max(0,Math.min(255,Math.round(A[E])));d[M+3]=255}return{width:t,height:t,data:d}}const as=t=>({type:"Feature",properties:{},geometry:t});function ni(t){if(typeof document>"u")return null;const e=Ps(t),{w:o,h:r,cell:i,x0:n,z0:u,dist:s}=e,l=(y,h,g)=>{let m=Math.imul(y|0,374761393)+Math.imul(h|0,668265263)+Math.imul(g,2147483647)|0;return m=Math.imul(m^m>>>13,1274126177),((m^m>>>16)>>>0)/4294967296},p=(y,h,g)=>{const m=Math.floor(y),c=Math.floor(h);let v=y-m,w=h-c;v=v*v*(3-2*v),w=w*w*(3-2*w);const A=l(m,c,g),M=l(m+1,c,g),E=l(m,c+1,g),q=l(m+1,c+1,g);return A+(M-A)*v+(E-A)*w+(A-M-E+q)*v*w},d=(y,h,g)=>{const m=Math.max(0,Math.min(1,(g-y)/(h-y)));return m*m*(3-2*m)},f=[];for(const[y,h,g]of[[Ms,.76,750],[to(Zo[0]),.46,420]]){const m=document.createElement("canvas");m.width=o,m.height=r;const c=m.getContext("2d");if(!c)return null;const v=c.createImageData(o,r),[w,A,M]=vo(y);for(let V=0;V<r;V++)for(let _=0;_<o;_++){const P=n+(_+.5)*i,L=u+(V+.5)*i,se=1+.35*(p(P/420,L/420,3)-.5)+.15*(p(P/140,L/140,4)-.5),O=1-d(-30,g*se,s[V*o+_]),H=(V*o+_)*4;v.data[H]=w,v.data[H+1]=A,v.data[H+2]=M,v.data[H+3]=Math.round(255*h*Math.pow(O,1.3))}c.putImageData(v,0,0);const E=n+o*i,q=u+r*i;f.push({url:m.toDataURL("image/png"),corners:[e.toLngLat(n,u),e.toLngLat(E,u),e.toLngLat(E,q),e.toLngLat(n,q)]})}return f}function ai(t,e,o,r={}){const i=[],n=o&&t.getLayer(o)?o:void 0,u=(c,v)=>{if(!e[c])return;const w=`m0-${c}`;t.getSource(w)||t.addSource(w,{type:"geojson",data:as(e[c])});for(const A of[].concat(v)){const M=`${w}-${A.type}`;t.addLayer({id:M,source:w,minzoom:12.8,...A},n),i.push(M)}},s=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c],l=t.getStyle().layers.find(c=>c.type==="hillshade")?.id,p=e.origin?ni(e):null;if(p){const[c,v]=p;for(const[w,A,M]of[["paper",c,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",v,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!A)continue;const E=`m0-${w}`;t.getSource(E)||t.addSource(E,{type:"image",url:A.url,coordinates:A.corners}),t.addLayer({id:`${E}-fill`,source:E,type:"raster",minzoom:12.5,paint:{"raster-opacity":M,"raster-fade-duration":0,"raster-resampling":"linear"}},l||n),i.push(`${E}-fill`)}}const d=c=>["interpolate",["linear"],["zoom"],12.8,0,14,c*.2,15.8,c];u("yards",{type:"fill",paint:{"fill-color":Zn,"fill-opacity":d(.85),"fill-antialias":!1}});const f=c=>({type:"line",paint:{"line-color":To,"line-opacity":d(c),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});u("yard_gardens",[{type:"fill",paint:{"fill-color":To,"fill-opacity":d(.5),"fill-antialias":!1}},f(.3)]);try{e.yard_gardens&&!t.hasImage("m0-beds")&&t.addImage("m0-beds",oi(),{pixelRatio:2}),t.getSource("m0-yard_gardens")&&(t.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},n),i.push("m0-yard_gardens-beds"))}catch{}if(e.edge_fade?.length&&!t.getSource("m0-edge-fade")){t.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:e.edge_fade.map(c=>({type:"Feature",properties:{key:c.key,fade:c.fade},geometry:c.geometry}))}});for(const[c,v,w]of[["yards",Zn,.85],["yard_gardens",To,.6]]){const A=`m0-edge-fade-${c}`;t.addLayer({id:A,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],c],paint:{"fill-color":v,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",w*.2,["get","fade"]],15.8,["*",w,["get","fade"]]]}},n),i.push(A)}}if(u("street",{type:"fill",paint:{"fill-color":to(wn),"fill-opacity":s(.96)}}),u("gardens",[{type:"fill",paint:{"fill-color":To,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},f(.3)]),t.getSource("m0-gardens"))for(const[c,v]of[["m0-gardens-wall",{"line-color":to(Ko[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":Gt,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])t.addLayer({id:c,source:"m0-gardens",type:"line",minzoom:14.5,paint:v},n),i.push(c);if(u("rough",[{type:"fill",paint:{"fill-color":To,"fill-opacity":d(.85),"fill-antialias":!1}},f(.3)]),e.roads){const c=v=>["interpolate",["exponential",2],["zoom"],12.8,v*.122,19,v*9];u("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Gt,"line-opacity":s(.22),"line-width":c(7.2),"line-blur":.4}}]),t.getSource("m0-roads")&&(t.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":to(La),"line-opacity":s(.9),"line-width":c(6),"line-blur":.3}},n),i.push("m0-roads-dust"))}u("squares",[{type:"fill",paint:{"fill-color":to(wn),"fill-opacity":s(.96)}},{type:"line",paint:{"line-color":Gt,"line-opacity":s(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),u("worn",{type:"fill",paint:{"fill-color":to(Ra),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),e.sidewalk||u("dirt",{type:"fill",paint:{"fill-color":to(La),"fill-opacity":s(.45)}});try{t.hasImage("m0-paving")||t.addImage("m0-paving",ei(),{pixelRatio:2});const c=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const v of["street","squares"])t.getSource(`m0-${v}`)&&(t.addLayer({id:`m0-${v}-stones`,source:`m0-${v}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":c}},n),i.push(`m0-${v}-stones`))}catch{}u("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":to(Ra),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),u("carriageway",[{type:"line",minzoom:15,paint:{"line-color":Gt,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const y=e.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(y==="m0-kerb"&&!t.getSource("m0-kerb")&&t.addSource("m0-kerb",{type:"geojson",data:as(e.kerb)}),t.getSource(y)){const c=v=>["interpolate",["exponential",2],["zoom"],15,v*.5624,22,v*72];t.addLayer({id:"m0-kerb-joints",source:y,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":Gt,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":c(.95),...y==="m0-kerb"?{}:{"line-offset":c(-.5)},"line-dasharray":[.12,1.6]}},n),i.push("m0-kerb-joints")}const h={type:"line",paint:{"line-color":to(Wa),"line-opacity":s(.26),"line-width":2,"line-blur":2}};u("shadows",[{type:"fill",paint:{"fill-color":to(Wa),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.38,16,.38,17,.28],"fill-antialias":!1}},...e.shadow_edge?[]:[h]]),u("shadow_edge",h),e.shadows&&(t.hasImage("m0-hatch")||t.addImage("m0-hatch",ti(),{pixelRatio:2}),t.addLayer({id:"m0-shadows-hatch",source:"m0-shadows",type:"fill",minzoom:16,paint:{"fill-pattern":"m0-hatch","fill-opacity":["interpolate",["linear"],["zoom"],16,0,17,ur],"fill-antialias":!1}},n),i.push("m0-shadows-hatch")),t.getSource("m0-lots")||t.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(e.lots??[]).map(c=>({type:"Feature",properties:{id:c.id},geometry:{type:"Polygon",coordinates:[[...c.polygon,c.polygon[0]]]}}))}});const g=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c,15.2,c,16.2,0];t.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":Zo[0],"fill-opacity":g(.55),"fill-antialias":!1}},n),t.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":Gt,"line-opacity":g(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},n),i.push("m0-lots-fill","m0-lots-ink"),e.street&&(t.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":Gt,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},n),i.push("m0-street-ink"));let m=!1;return r.show&&r.referenceUrl&&fetch(r.referenceUrl).then(c=>c.ok?c.json():null).then(c=>{if(m||!c?.image||c.corners?.length!==4||t.getSource("m0-reference"))return;t.addSource("m0-reference",{type:"image",url:c.image,coordinates:c.corners});const v=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(w=>t.getLayer(w))??n;t.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},v),i.push("m0-reference-raster")}).catch(()=>{}),()=>{m=!0;for(const c of i)t.getLayer(c)&&t.removeLayer(c);for(const c of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])t.getSource(`m0-${c}`)&&t.removeSource(`m0-${c}`)}}const un=(t,e)=>(t+180)/360*e,dn=(t,e)=>(1-Math.asinh(Math.tan(t*Math.PI/180))/Math.PI)/2*e;let yo=null,Bn=!1,si=1;const Bo=new Map,ri=(t,e)=>{if(!yo&&!Bn)try{yo=new Worker(new URL("/build/assets/dem-worker-C755rLOv.js",import.meta.url),{type:"module"}),yo.onmessage=({data:r})=>{const i=Bo.get(r.id);i&&(Bo.delete(r.id),r.error?i.reject(new Error(r.error)):i.resolve({h:r.h,size:r.size,dropped:r.dropped}))},yo.onerror=r=>{Bn=!0,yo=null;for(const i of Bo.values())i.reject(r instanceof Error?r:new Error("dem worker failed"));Bo.clear()}}catch{Bn=!0,yo=null}if(!yo)return null;const o=si++;return new Promise((r,i)=>{Bo.set(o,{resolve:r,reject:i}),yo.postMessage({id:o,bytes:t,...e},[t])})};async function ii(t,e={}){if(typeof Worker<"u"){const i=t.slice(0),n=ri(i,e);if(n)try{return await n}catch{}}const[{decodeTerrarium:o},{default:r}]=await Promise.all([Sa(()=>import("./terrarium-decode-DWDIj_3B.js"),[]),Sa(()=>import("./webp_dec-CsSnlxvL.js"),[])]);return o(t,{...e,wasm:r})}const Uo=new Map,li=256,ci=(t,e,o,r,i,n)=>{const u=`${e}|${o}/${r}/${i}`;let s=Uo.get(u);if(!s){const l=()=>t.getZxy(o,r,i).then(p=>p?.data?n(p.data,{z:o,y:i}):null);s=l().catch(l).catch(()=>null),Uo.set(u,s),Uo.size>li&&Uo.delete(Uo.keys().next().value)}return s};async function fi(t,e,o,r,i,n){const u=2**o,[s,l]=[Math.floor(un(e[0],u)),Math.floor(un(e[2],u))],[p,d]=[Math.floor(dn(e[3],u)),Math.floor(dn(e[1],u))],f=new Map,y=[];for(let v=s;v<=l;v++)for(let w=p;w<=d;w++)y.push(ci(t,r,o,v,w,i).then(A=>{A&&(f.set(`${v}/${w}`,A),A.dropped&&n(o,v,w,A.dropped))}));await Promise.all(y);const h=(v,w)=>{const A=Math.floor(v),M=Math.floor(w),E=f.get(`${A}/${M}`);if(!E)return null;const q=Math.min(E.size-1,Math.max(0,Math.floor((v-A)*E.size))),V=Math.min(E.size-1,Math.max(0,Math.floor((w-M)*E.size))),_=E.h[V*E.size+q];return Number.isNaN(_)?null:_},g=f.values().next().value?.size||256,m=(v,w)=>{const A=Math.floor(un(v,u)*g-.5),M=Math.floor(dn(w,u)*g-.5),E=Math.floor(A/g),q=Math.floor(M/g),V=A-E*g,_=M-q*g,P=f.get(`${E}/${q}`);if(P&&P.size===g&&V>=1&&_>=1&&V<=g-3&&_<=g-3){let se=1/0;for(let O=_-1;O<=_+2;O++)for(let H=V-1,re=O*g;H<=V+2;H++){const ce=P.h[re+H];ce<se&&(se=ce)}return se===1/0?null:se}let L=null;for(let se=-1;se<=2;se++)for(let O=-1;O<=2;O++){const H=h((A+O+.5)/g,(M+se+.5)/g);H!==null&&(L===null||H<L)&&(L=H)}return L},c=(v,w)=>{const A=un(v,u)*g-.5,M=dn(w,u)*g-.5,E=A-Math.floor(A),q=M-Math.floor(M),V=(O,H)=>h((Math.floor(A)+O+.5)/g,(Math.floor(M)+H+.5)/g),_=V(0,0),P=V(1,0),L=V(0,1),se=V(1,1);return _===null||P===null||L===null||se===null?_??P??L??se:(_*(1-E)+P*E)*(1-q)+(L*(1-E)+se*E)*q};return c.lowest=m,c}async function hi(t,e,o=14,r=8,{source:i=null,decode:n=ii}={}){const u=new er(i??t),s=[];for(let g=o;g>=Math.max(0,o-r);g--)s.push(g);let l=0;const p=(g,m,c,v)=>{l||console.warn(`[dem-sampler] ${v} impossible heights dropped in tile ${g}/${m}/${c} (and any more below)`),l+=v},d=typeof t=="string"?t:i?.getKey?.()??"dem",f=await Promise.all(s.map(g=>fi(u,e,g,d,n,p))),y=f[0],h=(g,m)=>y(g,m);return h.low=(g,m)=>{let c=null;for(const v of f){const w=v.lowest(g,m);w!==null&&(c===null||w<c)&&(c=w)}return c},h.dropped=()=>l,h}const ui=`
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
}`,di=`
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
}`;function pi(t=96){const e=[],o=[],r=[],i=[];for(const l of[0,.5,1]){const p=e.length/3;for(let d=0;d<=t;d++){const f=-1+2*d/t;e.push(f,0,0,f,0,0),o.push(0,1),r.push(l,l)}for(let d=0;d<t;d++){const f=p+d*2;i.push(f,f+2,f+1,f+1,f+2,f+3)}}const n=new Xt;n.setAttribute("position",new _o(e,3)),n.setAttribute("aTop",new _o(o,1)),n.setAttribute("aLayer",new _o(r,1)),n.setIndex(i);const u={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new zo(.59,1/3)},uShow:{value:1},uNear:{value:new Se(lr)},uFar:{value:new Se(cr)},uFoot:{value:new Se(kn)},uInk:{value:new Se(Gt)}},s=new eo(n,new Co({uniforms:u,vertexShader:ui,fragmentShader:di,transparent:!0,depthTest:!0,depthWrite:!1,side:en}));return s.frustumCulled=!1,s.renderOrder=-10,s.name="horizon-hills",s.userData.uniforms=u,s}const mi=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,gi=`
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
}`;function yi(){const t=new Xt;t.setAttribute("position",new _o([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),t.setIndex([0,1,2,0,2,3]);const e={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new zo(.59,1/3)},uShow:{value:1},uShade:{value:new Se(fr)},uBlue:{value:new Se(Sr)},uPale:{value:new Se(ks)},uWhite:{value:new Se(Er)},uFar:{value:new Se(kn)},uLine:{value:new Se(Fr)}},o=new eo(t,new Co({uniforms:e,vertexShader:mi,fragmentShader:gi,transparent:!0,depthTest:!0,depthWrite:!1}));return o.frustumCulled=!1,o.renderOrder=-11,o.name="clouds",o.userData.uniforms=e,o}const pa=[0,10.5,22.3,33.9,48],Un=6,ss=.17,Gn=.55;function Qo(t,e,o){const i=[0],n=d=>[e*Math.sin(d),t*Math.cos(d)];let u=n(0);for(let d=1;d<=4096;d++){const f=n(d/4096*Math.PI*2);i.push(i[d-1]+Math.hypot(f[0]-u[0],f[1]-u[1])),u=f}const s=i[4096],l=[];let p=0;for(let d=0;d<o;d++){const f=d/o*s;for(;i[p+1]<f;)p++;const y=(f-i[p])/(i[p+1]-i[p]||1);l.push(n((p+y)/4096*Math.PI*2))}return l}function vi(t=6.7,e=pa){const o=tn(Ue.stone),r=[],i=[0,0,1],n=[0,1,0],u=[0,-1,0],s=t/2,l=t*.62/2,p=.48,d=(h,g,m,c,v=0,w=1)=>o.quad([h,m,v],[g,m,v],[g,c,v],[h,c,v],i,w);for(let h=0;h<3;h++){const g=e[h],m=e[h+1],c=1.5,v=h===0?0:1.1,w=m-c,A=Math.min(g+v+(h===0?4.9:4.1),w-l-.7),M=g+v;v&&d(-s,s,g,M),d(-s,-l,M,A),d(l,s,M,A);const E=[];for(let _=0;_<=Un;_++){const P=Math.PI-_/Un*Math.PI;E.push([Math.cos(P)*l,A+Math.sin(P)*l])}for(let _=0;_<Un;_++){const[P,L]=[E[_],E[_+1]];o.quad([P[0],P[1],0],[L[0],L[1],0],[L[0],w,0],[P[0],w,0],i),o.quad([P[0],P[1],0],[L[0],L[1],0],[L[0],L[1],-1.5],[P[0],P[1],-1.5],[-(P[0]+L[0])/2,A-(P[1]+L[1])/2,0],Gn*.92),o.tri([P[0],P[1],-1.5],[L[0],L[1],-1.5],[0,A,-1.5],i,ss),r.push([[P[0],P[1],.03],[L[0],L[1],.03],"arch"])}d(-s,-l,A,w),d(l,s,A,w),o.quad([-l,M,-1.5],[l,M,-1.5],[l,A,-1.5],[-l,A,-1.5],i,ss),o.quad([-l,M,0],[-l,M,-1.5],[-l,A,-1.5],[-l,A,0],[1,0,0],Gn),o.quad([l,M,0],[l,M,-1.5],[l,A,-1.5],[l,A,0],[-1,0,0],Gn),o.quad([-l,M,0],[l,M,0],[l,M,-1.5],[-l,M,-1.5],n,1.02),r.push([[-l,M,.03],[-l,A,.03],"arch"],[[l,M,.03],[l,A,.03],"arch"]),v&&r.push([[-l,M,.03],[l,M,.03],"arch"]);for(const[_,P]of[[-l-.5,-l],[l,l+.5]])d(_,P,A-.3,A,.12,1.03);const q=.5;d(-s-p,-s+p,M,w-.6,q,1.03),o.quad([-s-p,M,0],[-s-p,M,q],[-s-p,w-.6,q],[-s-p,w-.6,0],[-1,0,0],.95),o.quad([-s+p,M,0],[-s+p,M,q],[-s+p,w-.6,q],[-s+p,w-.6,0],[1,0,0],.95),d(-s-p-.14,-s+p+.14,w-.6,w,q+.1,1.05),r.push([[-s-p,M,q],[-s-p,w-.6,q],"column"],[[-s+p,M,q],[-s+p,w-.6,q],"column"]);const V=.62;d(-s,s,w,m,V,1.04),o.quad([-s,w,0],[s,w,0],[s,w,V],[-s,w,V],u,.8),o.quad([-s,m,0],[s,m,0],[s,m,V],[-s,m,V],n,1.06),r.push([[-s,w,V],[s,w,V],"band"],[[-s,m,V],[s,m,V],"course"])}const f=e[3],y=e[4];return d(-s,s,f,y-1.4),d(-s-.42,-s+.42,f+1,y-1.4,.3,1.03),o.quad([-s-.42,f+1,0],[-s-.42,f+1,.3],[-s-.42,y-1.4,.3],[-s-.42,y-1.4,0],[-1,0,0],.95),o.quad([-s+.42,f+1,0],[-s+.42,f+1,.3],[-s+.42,y-1.4,.3],[-s+.42,y-1.4,0],[1,0,0],.95),r.push([[-s-.42,f+1,.3],[-s-.42,y-1.4,.3],"column"],[[-s+.42,f+1,.3],[-s+.42,y-1.4,.3],"column"]),d(-s,s,f,f+1,.3,1.03),o.quad([-s,f+1,0],[s,f+1,0],[s,f+1,.3],[-s,f+1,.3],n,1.06),r.push([[-s,f+1,.3],[s,f+1,.3],"band"]),d(-s,s,y-1.4,y,.7,1.05),o.quad([-s,y-1.4,0],[s,y-1.4,0],[s,y-1.4,.7],[-s,y-1.4,.7],u,.8),r.push([[-s,y-1.4,.7],[s,y-1.4,.7],"band"],[[-s,y,.7],[s,y,.7],"rim"]),{geometry:o.finish(),edges:r}}const pn={rim:Jn.landmark*1.5,course:Jn.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function wi(t={},e=ho()){const o=(t.length_m??188)/2,r=(t.width_m??156)/2,i=t.height_m??48,n=t.bays??80,u=pa.map(X=>X*i/48),s=Qo(o,r,n),l=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]),{geometry:p,edges:d}=vi(l,u),f=Oo(e),y=new Se(Xo),h=new fo;h.name="amphitheatre";const g=[],m=[],c=[];for(let X=0;X<n;X++){const ge=s[X],Y=s[(X+1)%n],Ce=Math.hypot(Y[0]-ge[0],Y[1]-ge[1]),Be=(Y[0]-ge[0])/Ce,ue=(Y[1]-ge[1])/Ce,W=[(ge[0]+Y[0])/2,(ge[1]+Y[1])/2];let D=[ue,-Be];D[0]*W[0]+D[1]*W[1]<0&&(D=[-D[0],-D[1]]);const ae=[Be,0,ue],be=[D[0],0,D[1]],xe=ae[2]*be[0]-ae[0]*be[2]>0?-1:1,Ie=Ce/l*xe,ee={o:[W[0],0,W[1]],x:[ae[0]*Ie,0,ae[2]*Ie],z:be};c.push(ee),ao(g,ee.o,ee.x,[0,1,0],ee.z,y);for(const[je,Xe,Oe]of d){const Fe=At=>[ee.o[0]+ee.x[0]*At[0]+ee.z[0]*At[2],At[1],ee.o[2]+ee.x[2]*At[0]+ee.z[2]*At[2]],Mt=Fe(je),yt=Fe(Xe);m.push(Mt[0],Mt[1],Mt[2],yt[0],yt[1],yt[2],pn[Oe]??1)}}const v=ko(p,f,"arcade.bay",n);v.fill([g]),h.add(v.object);const w=[],A=[],M=[],E=[];let q=0;const V=new Se(la),_=(X,ge,Y,Ce,Be)=>{const ue=[ge[0]-X[0],ge[1]-X[1],ge[2]-X[2]],W=[Y[0]-X[0],Y[1]-X[1],Y[2]-X[2]];let D=[ue[1]*W[2]-ue[2]*W[1],ue[2]*W[0]-ue[0]*W[2],ue[0]*W[1]-ue[1]*W[0]];D[0]*Be[0]+D[1]*Be[1]+D[2]*Be[2]<0&&([ge,Y]=[Y,ge],D=D.map(be=>-be));const ae=Math.hypot(...D)||1;for(const be of[X,ge,Y])w.push(...be),A.push(D[0]/ae,D[1]/ae,D[2]/ae),M.push(Ce.r,Ce.g,Ce.b),E.push(Math.max(0,be[1]));q++},P=X=>y.clone().multiplyScalar(X),L=Math.min(o,r)*.69,se=1.5,O=[[0,i,null],[2.6,i,P(1.03)],[2.6,i*.86,P(.92)],[13,i*.74,P(.97)],[13,i*.66,P(.88)],[L*.55,i*.36,P(.99)],[L-4,i*.09,P(.95)],[L,i*.09,P(1)],[L,se,P(.86)]],H=(X,ge)=>Qo(o-X,r-X,n).map(Y=>[Y[0],ge,Y[1]]);let re=H(O[0][0],O[0][1]);for(let X=1;X<O.length;X++){const ge=H(O[X][0],O[X][1]);for(let Y=0;Y<n;Y++){const Ce=(Y+1)%n,ue=Math.abs(O[X][1]-O[X-1][1])<1e-6?[0,1,0]:[-re[Y][0],Math.abs(O[X][0]-O[X-1][0])>.1?Math.hypot(re[Y][0],re[Y][2]):0,-re[Y][2]];_(re[Y],re[Ce],ge[Ce],O[X][2],ue),_(re[Y],ge[Ce],ge[Y],O[X][2],ue)}if(X===3||X===5||X===6)for(let Y=0;Y<n;Y++){const Ce=(Y+1)%n;m.push(...ge[Y],...ge[Ce],pn.seat)}if(X===1)for(let Y=0;Y<n;Y++){const Ce=(Y+1)%n;m.push(...ge[Y],...ge[Ce],pn.band)}re=ge}for(let X=0;X<n;X++)_(re[X],re[(X+1)%n],[0,se,0],V,[0,1,0]);const ce=P(.5);for(let X=0;X<n;X+=2){const ge=c[X],Y=u[3]+(i-u[3])*.42,Ce=.75,Be=(W,D)=>[ge.o[0]+ge.x[0]*W+ge.z[0]*.06,D,ge.o[2]+ge.x[2]*W+ge.z[2]*.06],ue=[Be(-Ce,Y),Be(Ce,Y),Be(Ce,Y+1.7),Be(-Ce,Y+1.7)];_(ue[0],ue[1],ue[2],ce,ge.z),_(ue[0],ue[2],ue[3],ce,ge.z);for(let W=0;W<4;W++)m.push(...ue[W],...ue[(W+1)%4],pn.window)}const Ee=new Xt,Te=w.length/3;Ee.setAttribute("position",new We(new Float32Array(w),3)),Ee.setAttribute("normal",new We(new Float32Array(A),3)),Ee.setAttribute("color",new We(new Float32Array(M),3)),Ee.setAttribute("height",new We(new Float32Array(E),1)),Ee.setAttribute("mat",new We(new Float32Array(Te).fill(Ue.stone),1)),Ee.setAttribute("ruv",new We(new Float32Array(Te*2),2));const _e=new eo(Ee,f);_e.name="bowl",h.add(_e);const Re=Wo(new Float32Array(m),{...e,uInkFade:{value:new zo(2600,7e3)}},{opacity:.8});return Re.name="amphitheatre-ink",h.add(Re),h.traverse(X=>{X.frustumCulled=!1}),h.userData={triangles:n*p.userData.triangles+q+m.length/7*2,edges:m.length/7,dispose(){v.dispose(),Ee.dispose(),f.dispose(),Re.geometry.dispose(),Re.material.dispose()}},h}const bi=t=>(t.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;")},t.customProgramCacheKey=()=>"far-icon-fade",t),xi="#a68a6c";function Mi(t={},e=ho()){const o=(t.length_m??188)/2,r=(t.width_m??156)/2,i=t.heightScale??2.1,n=(t.height_m??48)*i,u=t.bays??16,s=pa.map(W=>W*n/48),l=Qo(o,r,u),p=new Se(Xo),d=new Se(la),f=new Se(xi),y=[],h=[],g=[],m=[],c=[];let v=0;const w=(W,D,ae,be,He)=>{const xe=[D[0]-W[0],D[1]-W[1],D[2]-W[2]],Ie=[ae[0]-W[0],ae[1]-W[1],ae[2]-W[2]];let ee=[xe[1]*Ie[2]-xe[2]*Ie[1],xe[2]*Ie[0]-xe[0]*Ie[2],xe[0]*Ie[1]-xe[1]*Ie[0]];ee[0]*He[0]+ee[1]*He[1]+ee[2]*He[2]<0&&([D,ae]=[ae,D],ee=ee.map(Xe=>-Xe));const je=Math.hypot(...ee)||1;for(const Xe of[W,D,ae])y.push(...Xe),h.push(ee[0]/je,ee[1]/je,ee[2]/je),g.push(be.r,be.g,be.b),m.push(Math.max(0,Xe[1]));v++},A=(W,D,ae,be,He,xe)=>{w(W,D,ae,He,xe),w(W,ae,be,He,xe)},M=(W,D,ae)=>c.push(W[0],W[1],W[2],D[0],D[1],D[2],ae),E=W=>p.clone().multiplyScalar(W);for(let W=0;W<u;W++){const D=l[W],ae=l[(W+1)%u],be=Math.hypot(ae[0]-D[0],ae[1]-D[1]),He=[(D[0]+ae[0])/2,(D[1]+ae[1])/2];let xe=[(ae[1]-D[1])/be,-(ae[0]-D[0])/be];xe[0]*He[0]+xe[1]*He[1]<0&&(xe=[-xe[0],-xe[1]]);const Ie=[xe[0],0,xe[1]],ee=(Xe,Oe,Fe=0)=>[D[0]+(ae[0]-D[0])*Xe+xe[0]*Fe,Oe,D[1]+(ae[1]-D[1])*Xe+xe[1]*Fe];A(ee(0,0),ee(1,0),ee(1,n),ee(0,n),p,Ie);const je=.6;for(let Xe=0;Xe<3;Xe++){const Oe=s[Xe],Fe=s[Xe+1],Mt=Fe-Oe,yt=Oe+(Xe===0?0:.12*Mt),At=Fe-.14*Mt,ht=.27,tt=ht*be,mt=Math.max(yt+.2*Mt,At-tt),gt=[],zt=.35;A(ee(.5-ht,yt,zt),ee(.5+ht,yt,zt),ee(.5+ht,mt,zt),ee(.5-ht,mt,zt),f,Ie);const Wt=5;for(let Ne=0;Ne<=Wt;Ne++){const x=Math.PI-Ne/Wt*Math.PI;gt.push([.5+Math.cos(x)*ht,mt+Math.sin(x)*(At-mt)])}for(let Ne=0;Ne<Wt;Ne++)w(ee(.5,mt,zt),ee(gt[Ne][0],gt[Ne][1],zt),ee(gt[Ne+1][0],gt[Ne+1][1],zt),f,Ie);const fe=[[.5-ht,yt],...gt,[.5+ht,yt]];for(let Ne=0;Ne+1<fe.length;Ne++)M(ee(fe[Ne][0],fe[Ne][1],je),ee(fe[Ne+1][0],fe[Ne+1][1],je),Mo.arch);Xe>0&&M(ee(0,yt,je),ee(1,yt,je),Mo.sill),M(ee(0,Fe,je),ee(1,Fe,je),Mo.course)}if(W%2===0){const Xe=s[3]+(n-s[3])*.38,Oe=(n-s[3])*.24;A(ee(.42,Xe,.35),ee(.58,Xe,.35),ee(.58,Xe+Oe,.35),ee(.42,Xe+Oe,.35),f,Ie)}M(ee(0,n,je),ee(1,n,je),Mo.rim),M(ee(0,0,je),ee(1,0,je),Mo.rim)}const q=u*2,V=Math.min(o,r)*.69,_=[[0,n,null],[3,n,E(1.03)],[4.5,n*.92,E(.78)],[16,n*.84,E(.95)],[V*.6,n*.68,E(.9)],[V-3,n*.6,E(.86)],[V,n*.56,E(.74)]],P=(W,D)=>Qo(o-W,r-W,q).map(ae=>[ae[0],D,ae[1]]);let L=P(_[0][0],_[0][1]);for(let W=1;W<_.length;W++){const D=P(_[W][0],_[W][1]);for(let ae=0;ae<q;ae++){const be=(ae+1)%q,xe=Math.abs(_[W][1]-_[W-1][1])<1e-6?[0,1,0]:[-L[ae][0],Math.hypot(L[ae][0],L[ae][2])*.3,-L[ae][2]];A(L[ae],L[be],D[be],D[ae],_[W][2],xe)}if(W===1||W===3||W===_.length-1)for(let ae=0;ae<q;ae++)M(D[ae],D[(ae+1)%q],W===1?Mo.course:Mo.seat);L=D}for(let W=0;W<q;W++)w(L[W],L[(W+1)%q],[0,n*.56,0],d,[0,1,0]);const se=new Xt,O=y.length/3;se.setAttribute("position",new We(new Float32Array(y),3)),se.setAttribute("normal",new We(new Float32Array(h),3)),se.setAttribute("color",new We(new Float32Array(g),3)),se.setAttribute("height",new We(new Float32Array(m),1)),se.setAttribute("mat",new We(new Float32Array(O).fill(Ue.stone),1)),se.setAttribute("ruv",new We(new Float32Array(O*2),2));const H=bi(Oo(e)),re=new eo(se,H);re.name="amphitheatre-far-wash";const ce=Qo(o,r,q),Ee=[],Te=[],_e=[];for(const[W,D]of ce){const ae=Math.hypot(W/(r*r),D/(o*o))||1,be=W/(r*r)/ae,He=D/(o*o)/ae;Ee.push(W,0,D,W,n,D),Te.push(be*.7,-.7,He*.7,be*.7,.7,He*.7)}const Re=Ee.length/3,X=Re+1;Ee.push(0,n,0,0,0,0),Te.push(0,1,0,0,-1,0);for(let W=0;W<q;W++){const D=(W+1)%q,[ae,be,He,xe]=[2*W,2*W+1,2*D,2*D+1];_e.push(ae,He,xe,ae,xe,be,be,xe,Re,He,ae,X)}const ge=new Xt;ge.setAttribute("position",new We(new Float32Array(Ee),3)),ge.setAttribute("normal",new We(new Float32Array(Te),3)),ge.setIndex(_e);{const W=Ie=>new jt(Ee[3*Ie],Ee[3*Ie+1],Ee[3*Ie+2]),[D,ae,be]=[W(_e[0]),W(_e[1]),W(_e[2])],He=ae.clone().sub(D).cross(be.clone().sub(D)),xe=D.clone().add(ae).add(be);if(He.x*xe.x+He.z*xe.z<0){for(let Ie=0;Ie<_e.length;Ie+=3)[_e[Ie+1],_e[Ie+2]]=[_e[Ie+2],_e[Ie+1]];ge.setIndex(_e)}}const Y=new Co({uniforms:{uResolution:e.uResolution,uFade:e.uFade,uOpacity:{value:1},uOutlinePx:{value:2.2},uInk:{value:new Se(Gt)}},vertexShader:`
      uniform vec2 uResolution;
      uniform float uOutlinePx;
      void main() {
        vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        vec4 d = projectionMatrix * vec4(mat3(modelViewMatrix) * normal, 0.0);
        vec2 px = d.xy * uResolution;
        if (dot(px, px) > 1e-12) c.xy += normalize(px) * uOutlinePx * 2.0 / uResolution * c.w;
        gl_Position = c;
      }`,fragmentShader:`
      uniform vec3 uInk;
      uniform float uOpacity;
      uniform float uFade;
      // the wash's hash: where the wash leaves a pixel to the building, the hull's far faces behind it must not show
      float hash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
      void main() {
        if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;
        gl_FragColor = vec4(uInk, uOpacity);
        #include <colorspace_fragment>
      }`,side:Ks,transparent:!0,depthWrite:!1}),Ce=new eo(ge,Y);Ce.name="amphitheatre-far-outline";const Be=Wo(new Float32Array(c),e,{opacity:.92,depthBias:.02});Be.material.onBeforeCompile=W=>{W.fragmentShader=W.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","vec3 p3 = fract(floor(gl_FragCoord.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); if (fract((p3.x + p3.y) * p3.z) < 1.0 - uFade) discard;")},Be.material.customProgramCacheKey=()=>"far-icon-ink",Be.name="amphitheatre-far-ink";const ue=new fo;return ue.name="amphitheatre-far",ue.add(re,Ce,Be),ue.traverse(W=>{W.frustumCulled=!1}),ue.userData={triangles:v+_e.length/3+c.length/7*2,edges:c.length/7,heightScale:i,dispose(){se.dispose(),H.dispose(),ge.dispose(),Y.dispose(),Be.geometry.dispose(),Be.material.dispose()}},ue}const Mo={rim:1.5,course:.75,sill:.5,arch:.55,seat:.7};function ki(t){const e=t.geometry,o=new Xt,r=e.attributes.position.clone();t.updateMatrixWorld(!0),r.applyMatrix4(t.matrixWorld),o.setAttribute("position",r),e.index&&o.setIndex(e.index.clone());const i=r.count,n=e.attributes.color,u=new Float32Array(i*3);for(let s=0;s<i;s++)u[s*3]=n?n.getX(s):1,u[s*3+1]=n?n.getY(s):1,u[s*3+2]=n?n.getZ(s):1;return o.setAttribute("color",new We(u,3)),o.computeVertexNormals(),o.setAttribute("height",new We(new Float32Array(i).fill(10),1)),o.setAttribute("mat",new We(new Float32Array(i),1)),o.setAttribute("ruv",new We(new Float32Array(i*2),2)),o.computeBoundingBox(),o.userData.triangles=(e.index?e.index.count:i)/3,o.userData.height=o.boundingBox.max.y,o}function Ai(t){const e=t.attributes.position,o=t.attributes.color;let r=1/0,i=-1/0;for(let d=0;d<e.count;d++)o.getY(d)>o.getX(d)&&(r=Math.min(r,e.getY(d)),i=Math.max(i,e.getY(d)));const n=new Se(Mr),u=new Se(Xn[0]),s=new Se(xr),l=new Se(ca),p=new Se;for(let d=0;d<e.count;d++){if(o.getY(d)>o.getX(d)){const f=(e.getY(d)-r)/Math.max(1e-6,i-r);f<.5?p.copy(n).lerp(u,f*2):p.copy(u).lerp(s,(f-.5)*2)}else p.copy(l);o.setXYZ(d,p.r,p.g,p.b)}return o.needsUpdate=!0,t}function zi(t,e){const o=new Map,r={ready:!1,failed:!1,get(i,n=1){for(const u of[n,1,2,0])if(o.has(`${i}_LOD${u}`))return o.get(`${i}_LOD${u}`);return null}};return new xs().load(t,i=>{i.scene.traverse(n=>{if(!n.isMesh)return;const u=ki(n);o.set(n.name,/^(pine|cypress)_/.test(n.name)?Ai(u):u)}),r.ready=!0,e?.()},void 0,()=>{r.failed=!0,console.warn("[city kit] failed to load",t)}),r}function _i(t,e){const o=[];for(const r of Object.values(t??{}))for(const i of e){const n=r?.[i];n?.author&&o.push(`${i}: ${n.author} (${String(n.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return o.length?`Kit models, made low poly: ${o.join(", ")}`:""}const Go=Array.isArray(vn?.landmarks)?vn.landmarks:[],Vn=Array.isArray(vn?.cities)?vn.cities:[],Zt=10,Kn=2,rs="#6babbc",is=13.5,ls=28,Mn=40,Si=t=>ls+(Mn-ls)*Ot(4,10,t),Ei=32,cs=[11.5,13.3],fs=[13.2,13.7],Fi=t=>1-Ot(fs[0],fs[1],t),hs=0,Qn=16.6,Ii=55,Pi=6e3,Ti=40075e3;function Ot(t,e,o){const r=Math.min(1,Math.max(0,(o-t)/(e-t)));return r*r*(3-2*r)}const Ri="#ecdcb8",Li="#d8b26e",Ls="#4e3a2a",Wi=35,us=.35,Ws=.7,Oi=t=>us+(Ws-us)*Ot(Mn,Mn*4,t),Ci=.07,Ni=.12,ds=(t,e)=>Ti*Math.cos(t*Math.PI/180)/(512*Math.pow(2,e)),qi=(t,e,o=Mn)=>Math.max(1,o*e/(Number(t)||100)),ps=(t,e)=>!Number.isFinite(e)||(t.from??-1/0)<=e&&e<=(t.to??1/0),Di=(t,e,o)=>Math.sin(t*.045+Math.sin(o*.03)*2.1)*.5+Math.sin(o*.052+e*.04+1.7)*.35+Math.sin((t+o)*.11+.6)*.15,ia=new vs({color:Ls,transparent:!0,opacity:Ws}),$i=(t,e)=>{t.onBeforeCompile=o=>{o.uniforms.uFade=e,o.fragmentShader=o.fragmentShader.replace("void main() {",`uniform float uFade;
float fadeHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  if (fadeHash(floor(gl_FragCoord.xy)) >= uFade) discard;`)},t.customProgramCacheKey=()=>"landmark-dither"},Hi=(t,e,o,r=null,i=null,n=null)=>{const u=t.geometry.index?t.geometry.toNonIndexed():t.geometry.clone();u.deleteAttribute("uv");const s=u.attributes.position,l=new Se(e),p=new Float32Array(s.count*3),d=new Float32Array(s.count),f=new jt;for(let g=0;g<s.count;g++){f.fromBufferAttribute(s,g).applyMatrix4(t.matrixWorld);const m=r&&i?i(f):0,c=r?1-.4*m:1+Ci*Di(f.x,f.y,f.z)-Ni*(1-Math.min(1,f.y/(o*.35)));p[g*3]=l.r*c,p[g*3+1]=l.g*(r?1-.46*m:c),p[g*3+2]=l.b*(r?1-.54*m:c),d[g]=Math.max(0,f.y)}u.setAttribute("color",new We(p,3)),u.computeVertexNormals(),t.geometry=u,r?(u.setAttribute("height",new We(d,1)),t.material=Oo(r.uniforms)):(t.material=new ms({vertexColors:!0,flatShading:!0}),n&&$i(t.material,n));const y=new ys(u,Wi);if(r){const g=y.attributes.position,m=[],c=new jt,v=new jt;for(let w=0;w<g.count;w+=2){c.fromBufferAttribute(g,w).applyMatrix4(t.matrixWorld),v.fromBufferAttribute(g,w+1).applyMatrix4(t.matrixWorld);const A=c.distanceTo(v);Math.max(c.y,v.y)>o*.8&&(A<2||Math.abs(c.y-v.y)>A*.7)||m.push(g.getX(w),g.getY(w),g.getZ(w),g.getX(w+1),g.getY(w+1),g.getZ(w+1))}y.setAttribute("position",new _o(m,3))}const h=new gs(y,ia);t.add(h)},ji=(t,e,o=null)=>{const r=t.scene;r.updateMatrixWorld(!0);const i=new Ys().setFromObject(r),n=i.getSize(new jt),u=n.x>n.z?"x":"z",s=(Number(e.length_m)||100)/Math.max(n.x,n.z),l=i.getCenter(new jt),p=new fo;r.position.set(-l.x,-i.min.y,-l.z),p.add(r),p.scale.setScalar(s);const d=u==="x"?Math.PI/2:0;p.rotation.y=d-(Number(e.bearing)||0)*Math.PI/180,p.updateMatrixWorld(!0);const f=n.y*s,y=new Set(Array.isArray(e.ground)?e.ground:[]),h={value:1},g=[];p.traverse(v=>{v.isMesh&&g.push(v)});let m=null;if(o){const v=Math.max(n.x,n.z)*s/2,w=Math.min(n.x,n.z)*s/2,A=-p.rotation.y,M=Math.cos(A),E=Math.sin(A),q=L=>{const se=L.x*M+L.z*E,O=-L.x*E+L.z*M;return u==="x"?Math.hypot(se/v,O/w):Math.hypot(se/w,O/v)},V=1.5,_=[],P=new jt;for(const L of g){const se=L.geometry.attributes.position;for(let O=0;O<se.count;O++){P.fromBufferAttribute(se,O).applyMatrix4(L.matrixWorld);const H=Math.max(0,Math.floor(P.y/V));_[H]=Math.max(_[H]??0,q(P))}}m=L=>{const se=Math.max(0,Math.floor(L.y/V)),O=Math.max(_[se]??0,_[se+1]??0,_[se-1]??0)||1,H=(O-q(L))/O;return Ot(.004,.02,H)*(1-Ot(.1,.16,H))}}for(const v of g){const w=`${v.name} ${v.material?.name||""}`;Hi(v,[...y].some(A=>w.includes(A))?o?la:Li:o?Xo:Ri,f,o,m,h)}p.traverse(v=>{v.frustumCulled=!1});const c=new fo;return c.add(p),c.userData.fade=o?o.uniforms.uFade:h,c};function el(t,{beforeId:e,year:o}={}){let r=Number(o);const i=new za,n=new Qs;n.add(new Zs(16777215,1.9));const u=new Xs(16774102,1.6);u.position.set(-.6,1,-.5),n.add(u);let s=null;const l=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),p=l?ho():null,d=l?{uniforms:{...p,uFade:{value:1},uRise:{value:1}}}:null,f=l?new fo:null;if(f){f.name="horizon",f.add(yi()),f.add(pi()),f.visible=!1,n.add(f);const x=()=>{try{t.setSky({"sky-color":ks,"horizon-color":kn,"fog-color":Ms,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};t.isStyleLoaded?.()&&x(),t.once("load",x),t.once("idle",x);const C=()=>{const Q=t.getZoom()>=15?"none":"visible";for(const ye of["mountains","forests","chart-ridges","chart-tufts"])try{t.getLayer(ye)&&(t.getLayoutProperty(ye,"visibility")??"visible")!==Q&&t.setLayoutProperty(ye,"visibility",Q)}catch{}};t.on("zoomend",C),t.on("idle",C)}const y=new Map,h=x=>{const C=y.get(x.id);if(C)return typeof C=="string"?null:C;if(d&&x.city_look?.kind==="amphitheatre"){const Q=wi({length_m:x.length_m,...x.city_look},d.uniforms);Q.rotation.y=-((Number(x.bearing)||0)*Math.PI)/180;const ye=new fo;return ye.add(Q),ye.userData.fade=d.uniforms.uFade,ye.visible=!1,n.add(ye),y.set(x.id,ye),ye}return y.set(x.id,"pending"),new xs().load(x.model,Q=>{const ye=ji(Q,x,d);ye.visible=!1,n.add(ye),y.set(x.id,ye),t.triggerRepaint()},void 0,()=>{y.set(x.id,"failed"),console.warn("[map-landmarks] model failed to load",x.model)}),null},g=new za,m=ho();m.uMPerW.value=0,m.uCenterW.value=1,m.uSunDir.value=new jt(-.8,.45,.4).normalize(),m.uShadeMul.value=zs("#d2b088");const c=new Map,v=x=>{if(x.city_look?.kind!=="amphitheatre")return null;let C=c.get(x.id);return C||(C=Mi({length_m:x.length_m,width_m:x.city_look.width_m,height_m:x.city_look.height_m,bays:x.city_look.far_bays??16},m),C.matrixAutoUpdate=!1,C.visible=!1,n.add(C),c.set(x.id,C)),C},w=new oo,A=new oo,M="landmarks-credit",E=[...new Set(Go.map(x=>x.attribution).filter(Boolean))].join(" · ");try{t.addSource(M,{type:"geojson",attribution:E,data:{type:"FeatureCollection",features:Go.map(x=>({type:"Feature",properties:{id:x.id},geometry:{type:"Point",coordinates:[x.lng,x.lat]}}))}}),t.addLayer({id:M,type:"circle",source:M,minzoom:hs,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const q=x=>({dem:`city-dem-${x.id}`,water:`city-water-${x.id}`});for(const x of Vn){const{dem:C,water:Q}=q(x);try{if(x.terrain&&!t.getSource(C)&&(t.addSource(C,{type:"raster-dem",url:`pmtiles://${location.origin}${x.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:x.terrain_maxzoom||12,attribution:x.attribution||""}),t.addSource(`${C}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${x.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:x.terrain_maxzoom||12}),t.addLayer({id:`${C}-shade`,type:"hillshade",source:`${C}-shade`,minzoom:Zt-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],Zt-1,0,Zt+1,.5],"hillshade-illumination-direction":315}},e&&t.getLayer(e)?e:void 0)),x.water&&!t.getSource(Q)){t.addSource(Q,{type:"geojson",data:`${location.origin}${x.water}`});const ye=e&&t.getLayer(e)?e:void 0;t.addLayer({id:`${Q}-area`,type:"fill",source:Q,minzoom:Zt-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":rs,"fill-opacity":["interpolate",["linear"],["zoom"],Zt-1,0,Zt,1]}},ye),t.addLayer({id:`${Q}-river`,type:"line",source:Q,minzoom:Zt-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":rs,"line-width":["interpolate",["exponential",2],["zoom"],Zt-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],Zt-1,0,Zt,1]}},ye),t.addLayer({id:`${Q}-ink`,type:"line",source:Q,minzoom:Zt,filter:["==",["get","kind"],"area"],paint:{"line-color":Ls,"line-width":.8,"line-opacity":.6}},ye)}}catch(ye){console.warn("[map-landmarks] city pack left out",x.id,ye)}}let V=null;const _=()=>{if(t.getZoom()<Zt)return null;const{lng:x,lat:C}=t.getCenter();return Vn.find(Q=>Q.terrain&&x>=Q.bbox[0]&&x<=Q.bbox[2]&&C>=Q.bbox[1]&&C<=Q.bbox[3])||null},P=l&&/[?&]ref=1\b/.test(location.search),L=13.3,se=18.2,O=17,H=14.2,re=15.9,ce=16.2,Ee=x=>{if(!l)return Kn;const C=Math.min(1,Math.max(0,(x-12)/(L-12)));return Math.round((Kn+(1-Kn)*C)*4)/4};let Te=null;const _e=()=>{const x=_(),C=x?q(x).dem:null,Q=C?Ee(t.getZoom()):null;if(!(C===V&&Q===Te)){V=C,Te=Q;try{t.setTerrain(C?{source:C,exaggeration:Q}:null)}catch{}}};t.on("moveend",_e),t.on("zoomend",_e),l&&(t.on("zoom",_e),t.on("move",_e)),_e();const Re=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),X=new Map,ge=x=>{if(!x.fabric||x.fabric_preview&&!Re)return null;const C=X.get(x.id);return C?C==="pending"?null:C:(X.set(x.id,"pending"),fetch(x.fabric).then(Q=>Q.json()).then(Q=>{X.set(x.id,{boxes:Q.boxes||[],group:null,grounded:!1,origin:{lng:x.fabric_origin[0],lat:x.fabric_origin[1]}}),t.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",x.id)),null)},Y=(x,C)=>{try{const Q=t.queryTerrainElevation([x,C]);return Number.isFinite(Q)?Math.max(0,Q):null}catch{return null}},Ce=x=>{const C=!!t.terrain&&Y(x.origin.lng,x.origin.lat)!==null;return x.group&&(x.grounded||!C)||(x.group&&(n.remove(x.group),x.group.traverse(Q=>{Q.geometry?.dispose?.(),Q.material?.dispose?.()})),x.group=rr(x.boxes,x.origin,C?(Q,ye)=>Y(Q,ye)??0:()=>0),x.grounded=C,x.group.visible=!1,n.add(x.group)),x.group},Be="/timemap/assets/kit/kit-roman.glb",ue=["amphora","dolium","bowl"],W=l?zi(Be,()=>t.triggerRepaint()):null;l&&fetch("/timemap/assets/kit/credits.json").then(x=>x.ok?x.json():null).then(x=>{const C=_i(x,ue),Q=Vn.find(Pt=>Pt.plan||Pt.street_m0);if(!C||!Q||t.getSource("city-kit-credit"))return;const[ye,Ae,at,Ke]=Q.bbox;t.addSource("city-kit-credit",{type:"geojson",attribution:C,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(ye+at)/2,(Ae+Ke)/2]}}}),t.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:se-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const D=new Map,ae=x=>{const C=x.plan||x.street_m0;if(!l||!C)return null;const Q=D.get(x.id);if(Q)return Q==="pending"?null:Q;D.set(x.id,"pending");for(const ye of Go)if(ye.city_look&&ps(ye,r)){const Ae=h(ye);Ae&&(Ae.visible=!1)}return fetch(C).then(ye=>ye.json()).then(ye=>{const Ae={data:ye,dem:null,group:null,grounded:!1,retry:!0,removeGround:ai(t,ye,e,x.reference?{referenceUrl:x.reference,show:P}:void 0)};D.set(x.id,Ae),t.triggerRepaint();const at=ye.lots.flatMap(ut=>ut.polygon).concat([ye.origin]),Ke=at.map(ut=>ut[0]),Pt=at.map(ut=>ut[1]),De=x.water?fetch(`${location.origin}${x.water}`).then(ut=>ut.json()).catch(()=>null):Promise.resolve(null);Ae.demWait=!0,E0().then(()=>{Ae.plantsIn=!0},()=>{Ae.plantsIn=!0}),Promise.all([hi(`${location.origin}${x.terrain}`,[Math.min(...Ke)-.019,Math.min(...Pt)-.014,Math.max(...Ke)+.019,Math.max(...Pt)+.014],x.terrain_maxzoom||12),De]).then(([ut,Jt])=>{Ae.water=Jt,Ae.dem=ut,Ae.demWait=!1,Ae.grounded=!1,Ae.retry=!0,Ie(Ae),t.triggerRepaint()}).catch(ut=>{Ae.demWait=!1,t.triggerRepaint(),console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",ut)})}).catch(()=>console.warn("[map-landmarks] street failed to load",x.id)),null};l&&typeof window<"u"&&(window.__m0=D);const be=6,He=(x,C)=>typeof requestIdleCallback=="function"&&!C?requestIdleCallback(x,{timeout:100}):setTimeout(x,C),xe=(x,C)=>{if(!x.steps)return!0;const Q=performance.now(),ye=Q+C;let Ae;do Ae=x.steps.next();while(!Ae.done&&Ae.value!=="wait"&&performance.now()<ye);return typeof window<"u"&&(window.__citySlices??=[]).push(performance.now()-Q),Ae.done?(x.steps=null,x.group=Ae.value,x.grounded=!0,x.retry=!1,x.group.visible=!1,n.add(x.group),t.triggerRepaint(),!0):!1},Ie=x=>{if(x.group||x.steps||!x.dem)return;const C=x.dem(...x.data.origin)??0,Q=(Ae,at)=>{const Ke=x.dem(Ae,at);return Ke===null||Ke<=.5?C:Ke};x.steps=Rs(x.data,Q,{uniforms:p,kit:W,groundFar:x.dem,lowAt:x.dem.low??null,water:x.water??null,plants:S0(),plantsPending:()=>!x.plantsIn});const ye=Ae=>{if(!x.steps)return;const at=Ae&&!Ae.didTimeout?Math.min(12,Math.max(be,Ae.timeRemaining())):be;xe(x,at)||He(ye,x.plantsIn?0:16)};He(ye,0)};let ee=null,je=-1;const Xe=x=>{ee??=Wo([],p);const C=new Set([...s.compile(x,i),...s.compile(ee,i,n)]),Q=()=>[...C].map(Ke=>s.properties.get(Ke)?.currentProgram).filter(Boolean),ye=()=>{for(const Ke of Q())Ke.getUniforms?.()};if(!s.extensions.has("KHR_parallel_shader_compile")){setTimeout(ye,0);return}let Ae=0;const at=()=>{Q().every(Ke=>Ke.isReady?.()!==!1)||++Ae>200?ye():setTimeout(at,10)};setTimeout(at,10)};let Oe=null;const Fe=(x,C)=>{const Q=!Oe;if(Oe={group:x,view:C},!Q)return;const ye=()=>{const Ae=Oe;if(Ae){if(Ae.group.userData.prepareNear(Ae.view,performance.now()+be)){Oe=null;return}setTimeout(ye,0)}};setTimeout(ye,0)},Mt=x=>{if(x.demWait)return null;if(x.dem)return Ie(x),xe(x,3*be)?x.group:(t.triggerRepaint(),null);const C=!!t.terrain&&Te===1&&(x.dem||(Y(...x.data.origin)??0)>.5);if(x.group&&(x.grounded||!C||!x.retry))return x.group;x.group&&(n.remove(x.group),x.group.userData.dispose());let Q=0;const ye=x.dem?(Ke,Pt)=>x.dem(Ke,Pt):Y,Ae=C?ye(...x.data.origin)??0:0,at=(Ke,Pt)=>{const De=ye(Ke,Pt);return De===null||De<=.5?(Q++,Ae):De};return x.group=X0(x.data,C?at:()=>0,{uniforms:p,kit:W,groundFar:C&&x.dem?x.dem:null,lowAt:C&&x.dem?.low?x.dem.low:null,water:x.water??null}),x.grounded=C&&Q===0,x.retry=!1,x.group.visible=!1,n.add(x.group),x.group},yt=()=>{for(const x of D.values())if(x!=="pending"&&(x.data.views?.hero||x.data.view))return x.data.views?.hero||x.data.view;return null};t.on("idle",()=>{for(const x of[...X.values(),...D.values()])x==="pending"||!x.group||x.grounded||!t.terrain||(x.retry=!0,t.triggerRepaint())});let At=[];const ht={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(x,C){s=new Js({canvas:x.getCanvas(),context:C,antialias:!0}),s.autoClear=!1,s.info.autoReset=!1,l&&typeof window<"u"&&(window.__cityRenderer=s)},render(x,C){if(!s)return;const Q=t.getZoom();if(At=[],Q<hs)return;s.info.reset();const ye=t.getCanvas(),Ae=ye.clientWidth,at=ye.clientHeight,Ke=t.getCenter(),Pt=ds(Ke.lat,Q),De=t.transform?.cameraToCenterDistance||1.5*at,ut=.5*at/De,Jt=De*Pt,so=t.getBearing()*Math.PI/180,uo=t.getPitch()*Math.PI/180,et=[Math.sin(so),-Math.cos(so)],Ct=Jt*Math.sin(uo),So=(ne,he)=>{const Me=(ne-Ke.lng)*111320*Math.cos(Ke.lat*Math.PI/180)+et[0]*Ct,we=-(he-Ke.lat)*110574+et[1]*Ct;return Math.hypot(Me,we,Jt*Math.cos(uo))};if(p){const ne=p;ne.uCenterW.value=De,ne.uMPerW.value=Pt;const he=Rr(Jt);ne.uHaze.value.set(he.haze[0],he.haze[1]),ne.uInkFade.value.set(he.ink[0],he.ink[1]),ne.uResolution.value.set(x.drawingBufferWidth,x.drawingBufferHeight),ne.uPx.value=(1.5+.5*Ot(17.5,19,Q))*(window.devicePixelRatio||1)*(.27+.73*Ot(14.5,17.5,Q))*(1+.12*Ot(18,19.2,Q))}const z=ne=>{if(!t.terrain)return 0;const he=(Number(ne.length_m)||100)*.9/111320;let Me=1/0;for(let we=0;we<8;we++){const pe=we/8*Math.PI*2;try{const qe=t.queryTerrainElevation([ne.lng+he*Math.cos(pe)/Math.cos(ne.lat*Math.PI/180),ne.lat+he*Math.sin(pe)]);Number.isFinite(qe)&&(Me=Math.min(Me,qe))}catch{}}return Number.isFinite(Me)?Math.max(0,Me):0},B=ne=>{if(!l||!t.terrain||!ne.city_look)return null;for(const he of D.values()){if(he==="pending"||!he.dem)continue;const Me=he.dem(ne.lng,ne.lat);if(Number.isFinite(Me)&&Me>.5)return Me*(Te??1)}return null},U=C?.shaderData?.variantName==="globe",J=C&&C.defaultProjectionData?C.defaultProjectionData.mainMatrix:C;let oe=!1,K=null;const ze=l?_():null,Pe=ze?ae(ze):null;for(const ne of D.values())ne!=="pending"&&(ne!==Pe||Q<ce||!t.terrain)&&(ne.drawn=!1);if(Pe&&je!==n.children.length){je=n.children.length;try{Xe(n)}catch{}s.resetState()}Pe&&Pe.steps&&Q<H&&xe(Pe,be);const de=Pe&&Q>=H?Mt(Pe):null;if(de){n.children.forEach(dt=>{dt.isGroup&&dt!==f&&(dt.visible=dt===de)}),de.updateMatrixWorld(!0);const[ne,he]=Pe.data.origin,Me=de.userData.baseElevation;i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Rn([ne,he],Me,U)));const we=de.userData.uniforms,pe=new _a(0,0,1,0).applyMatrix4(i.projectionMatrix.clone().invert());Math.abs(pe.w)>1e-12&&we.uEye.value.set(pe.x/pe.w,pe.y/pe.w,pe.z/pe.w),we.uFade.value=Pe.grounded?1:0;const[qe,Ge]=de.userData.local([Ke.lng,Ke.lat]),st={eye:[qe-et[0]*Ct,Ge-et[1]*Ct],forward:et,ahead:Ct*.6,enabled:Pe.grounded&&Q>=se,budget:8};if(Pe.grounded&&Q<se&&de.userData.prepareNear){const dt=Math.pow(2,Q-se),it=Ct*dt;Fe(de,{eye:[qe-et[0]*it,Ge-et[1]*it],forward:et,ahead:it*.6})}de.userData.updateNear(st),de.userData.nearPending&&t.triggerRepaint();for(const dt of["ink","ink-near","ink-back"]){const it=de.getObjectByName(dt);it&&(it.material.uniforms.uOpacity.value=.3+.6*Ot(14.8,17.5,Q))}const ot=new _a(qe+et[0]*6e4,0,Ge+et[1]*6e4,1).applyMatrix4(i.projectionMatrix);let rt=null;for(const dt of f.children)rt=dt.userData.uniforms,rt.uHorizon.value=ot.w>0?ot.y/ot.w:2,rt.uBearing.value=so,rt.uTanHalf.value.set(ut*(Ae/at),ut),rt.uShow.value=Ot(16,17.5,Q);f.visible=ot.w>0&&rt.uHorizon.value<1.05&&Q>=16;const vt=Math.max(.02,Ot(H,re,Q));if(we.uRise.value=vt,de.scale.set(1,1,1),de.updateMatrixWorld(!0),de.userData.cull(i.projectionMatrix,f.visible&&Q>=17,Q<O,Q>=H+1.2),s.resetState(),Q<ce&&t.terrain&&s.clearDepth(),Q>=ce&&t.terrain&&!Pe.drawn){const dt=q(ze).dem;let it=!1;try{it=t.isSourceLoaded(dt)}catch{}Pe.drawn=it&&Y0(Ke,Math.min(400,.3*at*Pt),Pe.dem,Y)}!Pe.drawn&&Q>=ce&&t.triggerRepaint(),we.uDeep.value=Q>=ce&&t.terrain&&Te===1&&Pe.grounded&&Pe.drawn?1:0,s.render(n,i),l&&typeof window<"u"&&(window.__cityCam=i.projectionMatrix.clone()),f.visible=!1,oe=!0,K=de.userData.stats()}else if(Q>=is&&!l){const ne=_(),he=ne?ge(ne):null;if(he){const Me=Ce(he);n.children.forEach(pe=>{pe.isGroup&&(pe.visible=pe===Me)}),Me.userData.ink.opacity=.25+.3*Ot(is,16.5,Q),Me.updateMatrixWorld(!0);const we=t.terrain?Y(he.origin.lng,he.origin.lat)??0:0;i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Rn([he.origin.lng,he.origin.lat],we,U))),s.resetState(),t.terrain&&s.clearDepth(),s.render(n,i),oe=!0}}for(const ne of Go){if(!ps(ne,r))continue;const he=ds(ne.lat,Q),Me=Number(ne.length_m)||100,we=oe&&ne.city_look?1:qi(Me,he,Si(Q)),pe=Me*we/he,qe=t.project([ne.lng,ne.lat]);if(qe.x<-pe||qe.x>Ae+pe||qe.y<-pe||qe.y>at+pe)continue;const Ge=oe?null:v(ne),st=Ge?Fi(Q):0;At.push({lm:ne,x:qe.x,y:qe.y,r:Math.max(pe*.55,14)});const ot=st<1?h(ne):null;if(ot){n.children.forEach(vt=>{vt.isGroup&&(vt.visible=vt===ot)}),ot.scale.setScalar(we),ot.updateMatrixWorld(!0),ot.userData.fade&&(ot.userData.fade.value=1-st),ia.opacity=(1-st)*Oi(pe)*(l?.55+.45*(1-Ot(150,450,So(ne.lng,ne.lat))):1);const rt=ot.getObjectByName("amphitheatre-ink");if(rt){const vt=6.7*at/(Math.max(1,So(ne.lng,ne.lat))*2*ut);rt.userData.ownFade||(rt.material.uniforms.uFade={value:1},rt.userData.ownFade=!0),rt.material.uniforms.uOpacity.value=(1-st)*(.3+.5*Ot(4,18,vt))}i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Rn([ne.lng,ne.lat],B(ne)??z(ne),U))),s.resetState(),t.terrain&&!oe&&s.clearDepth(),s.render(n,i)}if(st>0){const rt=Ot(cs[0],cs[1],Q),vt=90-t.getPitch(),dt=Math.min(vt,Ei),it=(dt+(vt-dt)*rt)*Math.PI/180,Ft=1+(1/Ge.userData.heightScale-1)*rt;w.makeRotationY((t.getBearing()-(Number(ne.bearing)||0))*Math.PI/180),A.makeScale(1,Ft,1),Ge.matrix.makeRotationX(it).multiply(w).multiply(A),Ge.matrixWorldNeedsUpdate=!0,Ge.updateMatrixWorld(!0);const $e=pe/Me;g.projectionMatrix.set(2*$e/Ae,0,0,2*qe.x/Ae-1,0,2*$e/at,0,1-2*qe.y/at,0,0,-1/(2*Me),.3,0,0,0,1);const Nt=typeof window<"u"&&window.devicePixelRatio||1;m.uFade.value=st,m.uResolution.value.set(x.drawingBufferWidth,x.drawingBufferHeight),m.uPx.value=Nt*(.85+.35*Ot(30,90,pe));const Tt=Ge.getObjectByName("amphitheatre-far-outline").material.uniforms;Tt.uOutlinePx.value=Nt*1.4,Tt.uOpacity.value=st,Ge.getObjectByName("amphitheatre-far-ink").material.uniforms.uOpacity.value=.92*st,n.children.forEach(No=>{No.isGroup&&(No.visible=No===Ge)}),s.resetState(),s.clearDepth(),s.render(n,g)}}s.resetState(),l&&typeof window<"u"&&(window.__cityStats={calls:s.info.render.calls,triangles:s.info.render.triangles,city:K})}};t.addLayer(ht);const tt=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],mt=()=>tt.some(x=>t[x]?.isEnabled?.()),gt=x=>At.find(C=>Math.hypot(x.x-C.x,x.y-C.y)<=C.r);let zt=!1;const Wt=x=>{const C=tt.filter(Ae=>t[Ae]?.isEnabled?.());C.forEach(Ae=>t[Ae].disable()),zt=!0;const Q=()=>{zt=!1,C.forEach(Ae=>t[Ae]?.enable?.())};t.once("moveend",Q);const ye=l?yt():null;if(ye){ye.fov&&t.setVerticalFieldOfView(ye.fov),t.flyTo({center:ye.center,zoom:Math.min(ye.zoom,t.getMaxZoom()),pitch:ye.pitch,bearing:ye.bearing,duration:7e3,essential:!0});return}t.flyTo({center:[x.lng,x.lat],zoom:Math.min(Qn,t.getMaxZoom()),pitch:Ii,bearing:t.getBearing(),duration:Pi,essential:!0})},fe=x=>{if(zt||!mt())return;const C=gt(x.point);C&&t.getZoom()<Qn-.5&&Wt(C.lm)},Ne=x=>{const C=!zt&&mt()&&gt(x.point)&&t.getZoom()<Qn-.5;t.getCanvas().style.cursor=C?"pointer":""};return t.on("click",fe),t.on("mousemove",Ne),{setYear(x){r=Number(x),t.triggerRepaint()},flyTo(x){const C=Go.find(Q=>Q.id===x);C&&Wt(C)},destroy(){t.off("click",fe),t.off("mousemove",Ne),t.off("moveend",_e),t.off("zoomend",_e),t.off("zoom",_e),t.off("move",_e);for(const x of D.values())x!=="pending"&&x.removeGround?.();try{V&&t.setTerrain(null)}catch{}try{t.getLayer("map-landmarks")&&t.removeLayer("map-landmarks")}catch{}try{t.getLayer(M)&&t.removeLayer(M),t.getSource(M)&&t.removeSource(M)}catch{}n.traverse(x=>{x.geometry?.dispose?.(),x.material!==ia&&x.material?.dispose?.()})}}}export{Vn as CITIES,Zt as CITY_ZOOM,is as FABRIC_ZOOM,Ei as FAR_ELEV,fs as FAR_FADE,cs as FAR_MORPH,ls as ICON_MIN_PX,Mn as ICON_PX,Go as LANDMARKS,el as addMapLandmarks,Fi as farShare,Si as iconPx,qi as iconScale,Oi as inkAt,ds as metresPerPixel,ps as standsIn};
