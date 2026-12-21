import{Color as gt,BufferGeometry as Ye,Float32BufferAttribute as uo,Mesh as Xe,MeshLambertMaterial as Vs,DoubleSide as Co,LineSegments as Qs,EdgesGeometry as Ks,LineBasicMaterial as Zs,Group as ao,Vector3 as Ce,Vector2 as xo,ShaderMaterial as Wo,InstancedMesh as Xs,InstancedBufferAttribute as Js,BufferAttribute as Wt,InstancedBufferGeometry as ya,InstancedInterleavedBuffer as ba,InterleavedBufferAttribute as gn,Matrix4 as so,Quaternion as xa,DataTexture as rs,RedFormat as is,UnsignedByteType as wa,NearestFilter as ls,FloatType as Ma,Frustum as ka,Sphere as za,Camera as Aa,Scene as Sa,AmbientLight as Ea,DirectionalLight as _a,WebGLRenderer as Ia,Vector4 as cs,Box3 as Ta}from"./three.module-CpB-wl7P.js";import{G as Ys}from"./GLTFLoader-Cx-cYDhM.js";import{a as vn}from"./maplibre-compat-DILjYZnq.js";import{w as Fa}from"./lesson-map-0jGFq98r.js";import"./vite-helpers-DqutJMZx.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const Pa=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],Ra=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],tn={landmarks:Pa,cities:Ra},fs=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],hs=["#c8835f","#bf7756","#cf9068","#b86f4f"],La="#4e3a2a",us=.4,qa=.45,ds=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},Ca=(e,t,a)=>{const i=a<8?2+Math.floor(e()*2):3+Math.floor(e()*3);return Math.min(i*3.3,6+Math.max(t,a))};function Wa(e,t,a=()=>0){const i=111320*Math.cos(t.lat*Math.PI/180),r=110574,s=a(t.lng,t.lat),d=ds(e.length*7919),n=[],c=[],g=new gt,u=(I,W,B,G)=>{n.push(...I,...W,...B);for(let A=0;A<3;A++)c.push(G.r,G.g,G.b)},l=(I,W,B,G,A)=>{u(I,W,B,A),u(I,B,G,A)},v=I=>Math.hypot((I[0]-t.lng)*i,(I[1]-t.lat)*r),h=Math.min(...[0,1].map(I=>Math.max(...e.map(W=>Math.abs((W[I]-(I?t.lat:t.lng))*(I?r:i))))))||1,p=ds(4243),m=e.filter(I=>{const W=v(I)/h;return W<.6||p()>(W-.6)/.4});for(const[I,W,B,G,A,T]of m){const L=T&&T>3?Math.min(T,30):Ca(d,B,G),rt=(I-t.lng)*i,q=-(W-t.lat)*r,Q=a(I,W)-s,ct=A*Math.PI/180,yt=[Math.sin(ct),-Math.cos(ct)],mt=[Math.cos(ct),Math.sin(ct)],Et=(ee,Ct,M)=>[rt+yt[0]*ee+mt[0]*Ct,M,q+yt[1]*ee+mt[1]*Ct],Rt=B/2,Tt=G/2;g.set(fs[Math.floor(d()*fs.length)]).multiplyScalar(.94+d()*.1);const Z=g.clone().multiplyScalar(.9),ot=[[-Rt,-Tt],[Rt,-Tt],[Rt,Tt],[-Rt,Tt]];for(let ee=0;ee<4;ee++){const[Ct,M]=ot[ee],[D,K]=ot[(ee+1)%4],at=Q+L*.3;l(Et(Ct,M,Q),Et(D,K,Q),Et(D,K,at),Et(Ct,M,at),Z),l(Et(Ct,M,at),Et(D,K,at),Et(D,K,Q+L),Et(Ct,M,Q+L),g)}const J=new gt(hs[Math.floor(d()*hs.length)]).multiplyScalar(.95+d()*.1),ht=J.clone().multiplyScalar(.82),pt=Rt+us,Mt=Tt+us,_t=Math.min(Mt*qa,6),xt=Math.max(0,pt-Mt),zt=Q+L+_t,qt=[Et(-pt,-Mt,Q+L),Et(pt,-Mt,Q+L),Et(pt,Mt,Q+L),Et(-pt,Mt,Q+L)],Ut=Et(-xt,0,zt),te=Et(xt,0,zt);l(qt[0],qt[1],te,Ut,J),l(qt[2],qt[3],Ut,te,ht),u(qt[1],qt[2],te,J),u(qt[3],qt[0],Ut,ht)}const f=new Ye;f.setAttribute("position",new uo(n,3)),f.setAttribute("color",new uo(c,3)),f.computeVertexNormals();const b=new Xe(f,new Vs({vertexColors:!0,flatShading:!0,side:Co})),y=new Qs(new Ks(f,30),new Zs({color:La,transparent:!0,opacity:.45})),z=new ao;return z.add(b,y),z.traverse(I=>{I.frustumCulled=!1}),z.userData.ink=y.material,z}const Na="#eee0c6",ta="#ead6b8",ea="#cbe4f8",an="#f4f1e6",Oa="#b4c296",Ha="#c6d1bd",Da="#dfeaf2",De="#3a2a1e",Fo=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],ps=["#f2d7a8","#efcaa8"],Po=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],en="#faebd3",oa="#e6c88e",on="#fbf3e6",ms="#fff8ef",gs="#ecdcbc",bo="#d9e3bd",Cn="#eadcbd",vs="#7c7690",$a="#fdf5e8",ja="#8f7862",Ua="#8f7862",Ba="#6b5747",Ga="#b98a5c",Va="#9a6f47",Qa="#e2ab85",Ka="#efe2c6",ys=["#f6eeda","#edd9b8","#e6c4a2"],Za="#b9cfd2",na="#c3d2a0",Wn=["#999e50","#8a9248","#a3a657"],Xa="#c4c56f",Ja="#717a40",Vn="#a07c58",Ya={azimuth:315,altitude:50},t0=(e=Ya)=>{const t=e.azimuth*Math.PI/180,a=e.altitude*Math.PI/180;return new Ce(Math.sin(t)*Math.cos(a),Math.sin(a),-Math.cos(t)*Math.cos(a)).normalize()},Nn={landmark:1.6,eave:1.65,corner:1.3,side:1.4,ridge:1.1,frame:.85,fine:.7,scallop:.7},e0=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],o0="#2a1c11",n0="#a9d6f5",s0="#fdfbf6",a0="#9fbfd6",bs=.045,r0=.06,Ue=.48,i0=.42,yn=.52,On=.15,l0=.045,Ro=64,St={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},Hn=[650,3600],Dn=[500,1300],c0=e=>({haze:[Math.max(Hn[0],e*1.3),Math.max(Hn[1],e*3)],ink:[Math.max(Dn[0],e*1.2),Math.max(Dn[1],e*2.6)]}),po=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new xo(...Hn)},uInkFade:{value:new xo(...Dn)},uPx:{value:1},uResolution:{value:new xo(1,1)},uFade:{value:1},uSunDir:{value:t0()},uHazeCol:{value:new gt(Na)},uShadeMul:{value:f0()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uEye:{value:new Ce(0,1e6,0)}});function f0(e=$a){const t=new gt(e);return new Ce(t.r,t.g,t.b)}const h0=`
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
void main() {
  vec3 p = position;
  vec3 n = normal;
  vec2 uv2 = ruv / ${Ro.toFixed(1)};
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
    float g0 = p.y - height;
  #endif
  if (uRise < 0.9999) p.y = g0 + (p.y - g0) * uRise;   // risen, the sum is left alone: its rounding put coplanar quads at odds
  vec4 wp = modelMatrix * vec4(p, 1.0);
  vWorld = wp.xyz;
  vHint = mat3(modelMatrix) * n;
  vHeight = height;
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
}`,u0=`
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
const float ROUND = ${On.toFixed(3)};
const float LIP = ${l0.toFixed(3)};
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
  vec2 gq0 = q * vec2(${Ue.toFixed(2)}, ${yn.toFixed(2)}) + id * 3.7;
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

  vec3 col = vColor * (1.0 + ${bs.toFixed(3)} * drift(vWorld));

  if (abs(vMat - 1.0) < 0.5) {
    // The roof field, drawn as the target's pen draws a near roof: every curved tile a little barrel, lit on its round
    // and darker into the joints, its lower end a scalloped arc, and a fine pen line along that arc and up every joint
    // (the course lines the target inks one by one). Tile to tile the clay varies. Everything fades with the size of
    // a course on screen, so a far roof is a calm wash.
    vec2 t = vRuv / vec2(${Ue.toFixed(2)}, ${yn.toFixed(2)});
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
      vec2 perM = 1.0 / vec2(${Ue.toFixed(2)}, ${yn.toFixed(2)});
      vec3 V = normalize(vWorld - uEye);
      vec2 dir = vec2(dot(V, Eu), dot(V, Sv)) * perM / max(-dot(V, N), 0.2);   // tiles travelled per metre of depth
      vec3 sun = normalize(uSunDir);
      vec3 L = vec3(dot(sun, Eu), dot(sun, Sv), max(dot(sun, N), 0.25));
      vec3 base = vColor * (1.0 + ${bs.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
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
    float t = vRuv.y / ${i0.toFixed(2)};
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

  col *= 1.0 - ${r0.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
}`;function Lo(e=po(),t={}){const a=new Wo({uniforms:e,vertexShader:h0,fragmentShader:u0,vertexColors:!0,side:Co,transparent:!1,depthWrite:!0,depthTest:!0});return a.defines={},t.variants&&(a.defines.VARIANTS=""),t.hideNear&&(a.defines.HIDE_NEAR=""),a}const xs=19,ws=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],d0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],p0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function No(e=0){const t=[],a=[],i=[],r=[];let s=0;const d=(g,u,l,v,h=1,p=null)=>{let m=d0(ws(u,g),ws(l,g)),[f,b,y]=p??[[0,0],[0,0],[0,0]];const z=p0(m,v)<0;z&&([u,l]=[l,u],[b,y]=[y,b],m=m.map(A=>-A));const I=Math.hypot(...m);if(I<1e-12)return;let[W,B,G]=Array.isArray(h)?h:[h,h,h];z&&([B,G]=[G,B]);for(const[A,T,L]of[[g,f,W],[u,b,B],[l,y,G]])t.push(A[0],A[1],A[2]),a.push(m[0]/I,m[1]/I,m[2]/I),i.push(L,L,L),r.push(T[0],T[1]);s++};return{tri:d,quad:(g,u,l,v,h,p=1,m=null)=>{d(g,u,l,h,p,m&&[m[0],m[1],m[2]]),d(g,l,v,h,p,m&&[m[0],m[2],m[3]])},finish:()=>{const g=new Ye,u=t.length/3;return g.setAttribute("position",new Wt(new Float32Array(t),3)),g.setAttribute("normal",new Wt(new Float32Array(a),3)),g.setAttribute("color",new Wt(new Float32Array(i),3)),g.setAttribute("height",new Wt(new Float32Array(u).fill(10),1)),g.setAttribute("mat",new Wt(new Float32Array(u).fill(e),1)),g.setAttribute("ruv",new Wt(new Float32Array(r),2)),g.userData.triangles=s,g},count:()=>s}}function Be(e,t,a,i,r,s){e.push(a[0],a[1],a[2],0,i[0],i[1],i[2],0,r[0],r[1],r[2],0,t[0],t[1],t[2],1,s.r,s.g,s.b)}function fo(e,t,a,i=256){let r=null;const s=new ao;s.name=`piece-${a}`;const d=n=>{r&&(s.remove(r),r.dispose()),r=new Xs(e,t,n),r.instanceColor=new Js(new Float32Array(n*3),3),r.frustumCulled=!1,r.name=a,r.count=0,s.add(r)};return d(i),{object:s,get mesh(){return r},get count(){return r.count},triangles:()=>r.count*(e.userData.triangles??0),fill(n){let c=0;for(const v of n)c+=v.length/xs;c>r.instanceMatrix.count&&d(Math.ceil(c*1.3));const g=r.instanceMatrix.array,u=r.instanceColor.array;let l=0;for(const v of n)for(let h=0;h<v.length;h+=xs,l++){for(let p=0;p<16;p++)g[l*16+p]=v[h+p];u[l*3]=v[h+16],u[l*3+1]=v[h+17],u[l*3+2]=v[h+18]}r.count=c,r.visible=c>0,r.instanceMatrix.needsUpdate=!0,r.instanceColor.needsUpdate=!0},dispose(){r.dispose(),e.dispose()}}}const Zo=.15,bn=.17,sa=(e,t)=>Array.from({length:t+1},(a,i)=>{const r=Math.PI*(1-i/t);return[Math.cos(r)*e,Math.sin(r)*e]});function m0(){const e=No(St.plaster),t=On+.004,a=-.1,i=.08,r=sa(1,4).map(([n,c])=>[n*Ue*.47,c*On-t]);for(let n=0;n<4;n++){const[c,g]=[r[n],r[n+1]],u=[(c[0]+g[0])/2,(c[1]+g[1])/2+t,0];e.quad([c[0],c[1],a],[g[0],g[1],a],[g[0],g[1],i],[c[0],c[1],i],u,1)}const s=[0,-t+.012,i];for(let n=0;n<4;n++)e.tri(s,[r[n][0],r[n][1],i],[r[n+1][0],r[n+1][1],i],[0,0,1],[.12,n===0?.3:.38,n===3?.3:.38]);const d=Ue/2;return e.quad([-d,-t,i+.01],[d,-t,i+.01],[d,-.004,-.06],[-d,-.004,-.06],[0,1,1],.6),e.finish()}function g0(){const e=No(St.cover),t=sa(1,4);for(let a=0;a<4;a++){const[i,r]=[t[a],t[a+1]],s=[(i[0]+r[0])/2,(i[1]+r[1])/2,0];e.quad([i[0],i[1],0],[r[0],r[1],0],[r[0],r[1],1],[i[0],i[1],1],s,1,[[0,0],[0,0],[0,Ro],[0,Ro]])}for(const[a,i]of[[0,-1],[1,1]])for(let r=1;r<4;r++)e.tri([t[0][0],t[0][1],a],[t[r][0],t[r][1],a],[t[r+1][0],t[r+1][1],a],[0,0,i],.9);return e.finish()}function v0(){const e=No(St.plaster),t=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],a=.06,i=.01;for(let r=0;r<t.length-1;r++){e.tri([0,0,a],[t[r][0],t[r][1],a],[t[r+1][0],t[r+1][1],a],[0,0,1],1);const s=[(t[r][0]+t[r+1][0])/2,(t[r][1]+t[r+1][1])/2-.12,0];e.quad([t[r][0],t[r][1],i],[t[r+1][0],t[r+1][1],i],[t[r+1][0],t[r+1][1],a],[t[r][0],t[r][1],a],s,.85)}return e.tri([t[0][0],0,i],[t[3][0],t[3][1],i],[t[6][0],0,i],[0,0,-1],.8),e.tri([t[1][0],t[1][1],i],[t[3][0],t[3][1],i],[t[5][0],t[5][1],i],[0,0,-1],.8),e.finish()}const wo=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Mo=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Xo=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],nn=e=>{const t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function Jo(e,t,a){const i=wo(t,e),r=Math.hypot(...i)||1,s=[i[0]/r,i[1]/r,i[2]/r],d=wo(a,e),n=Xo(d,s),c=nn([d[0]-s[0]*n,d[1]-s[1]*n,d[2]-s[2]*n]);let g=Mo(s,c);return g[1]<0&&(g=g.map(u=>-u)),{e:s,f:c,n:g,len:r,uv:u=>{const l=wo(u,e);return[Xo(l,s)-r/2,Xo(l,c)]}}}const y0=e=>e<.5?0:2*Math.floor((e/2-.16)/Ue)+1;function b0(e,t,a,i,r,s=null,d=r){const n=Jo(t,a,i),c=y0(n.len),g=n.f.map(m=>-m),u=n.n,l=Mo(u,g),v=[0,1,0],h=nn([n.e[0],0,n.e[2]]);let p=Mo(h,v);Xo(p,g)<0&&(p=p.map(m=>-m));for(let m=-(c-1)/2;m<=(c-1)/2;m++){const f=n.len/2+m*Ue,b=[t[0]+n.e[0]*f,t[1]+n.e[1]*f,t[2]+n.e[2]*f];Be(e,b,l,u,g,r),s&&Be(s,[b[0]+u[0]*.02,b[1]+u[1]*.02,b[2]+u[2]*.02],Mo(v,p),v,p,d)}return c}function x0(e,t,a,i,r=Zo){const s=Math.hypot(...wo(a,t));if(s<.3)return;const d=.8*r/s,n=wo(a,t);t=[t[0]-n[0]*d,t[1]-n[1]*d,t[2]-n[2]*d],a=[a[0]+n[0]*d,a[1]+n[1]*d,a[2]+n[2]*d];const c=wo(a,t);let g=Mo([0,1,0],c);Math.hypot(...g)<1e-6&&(g=[1,0,0]),g=nn(g);const u=nn(Mo(c,g)),l=.25*r;Be(e,[t[0]-u[0]*l,t[1]-u[1]*l,t[2]-u[2]*l],g.map(v=>v*r),u.map(v=>v*r),c,i)}function w0(){const e=No(St.timber),t=.5,a=[[[-t,-t,t],[t,-t,t],[t,t,t],[-t,t,t],[0,0,1],1],[[-t,-t,-t],[t,-t,-t],[t,t,-t],[-t,t,-t],[0,0,-1],1],[[t,-t,-t],[t,-t,t],[t,t,t],[t,t,-t],[1,0,0],1],[[-t,-t,-t],[-t,-t,t],[-t,t,t],[-t,t,-t],[-1,0,0],1],[[-t,t,-t],[t,t,-t],[t,t,t],[-t,t,t],[0,1,0],1.04],[[-t,-t,-t],[t,-t,-t],[t,-t,t],[-t,-t,t],[0,-1,0],.78]];for(const[i,r,s,d,n,c]of a)e.quad(i,r,s,d,n,c);return e.finish()}const sn=[0,1,0],Je=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],$n=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Me(e,t,a,i,r,s,d,n,c){Be(e,t.at(a,i,r),Je(t.dir,s),Je(sn,d),Je(t.out,n),c)}function lo(e,t,a,i,r,s){const d=t.at(a[0],a[1],a[2]),n=t.at(i[0],i[1],i[2]),c=[n[0]-d[0],n[1]-d[1],n[2]-d[2]],g=Math.hypot(...c);if(g<1e-6)return;let u=$n(c,Math.abs(c[1])/g>.99?t.out:sn);const l=Math.hypot(...u)||1;u=Je(u,r/l);let v=$n(u,c);const h=Math.hypot(...v)||1;v=Je(v,r/h),Be(e,[(d[0]+n[0])/2,(d[1]+n[1])/2,(d[2]+n[2])/2],c,v,u,s)}const Re={w:.36,h:1.15,t:.04},Ms=[0,20,150,168];function M0(e,t,a,i,r,s,d,n){const c=d*Math.PI/180,g=-s*Math.cos(c),u=Math.sin(c),l=[a+s*r,.03],v=l[0]+g*Re.w/2,h=l[1]+u*Re.w/2,p=[t.dir[0]*g+t.out[0]*u,0,t.dir[2]*g+t.out[2]*u];let m=$n(p,sn);m[0]*t.out[0]+m[2]*t.out[2]<0&&(m=Je(m,-1)),Be(e,t.at(v,i+Re.h/2,h),Je(p,Re.w),Je(sn,Re.h),Je(m,Re.t),n);const f=[];for(const y of[.22,.78]){const z=i+Re.h*y,I=W=>{const B=t.at(l[0]+g*Re.w*W,z,l[1]+u*Re.w*W);return[B[0]+m[0]*.03,B[1],B[2]+m[2]*.03]};f.push([I(.08),I(.92)])}const b=y=>{const z=t.at(l[0]+g*Re.w*.5,y,l[1]+u*Re.w*.5);return[z[0]+m[0]*.03,z[1],z[2]+m[2]*.03]};return f.push([b(i+.04),b(i+Re.h-.04)]),f}function k0(e,t,a,i,r,s,d,n,c){const u=r+.14,l=i-a,v=(a+i)/2,h=[],p=l>3.6,m=p?.13:.08,f=p?.12:.08,b=p?.085:.05;Me(e,t,v,r+.14/2+.02,s/2,l,.1,s,n);const y=p?Math.max(5,Math.round(l/.9)+1):l>2.8?4:3;for(let A=0;A<y;A++)Me(e,t,a+.12+(l-.24)*A/(y-1),r-.05,(s+.12)/2,.12,.14,s+.12,c);p&&Me(e,t,v,r-.02,s+.02,l+.1,.2,.1,c);const z=s-.05,I=p?Math.max(3,Math.round(l/1.25)):0,W=p?Array.from({length:I+1},(A,T)=>a+.06+(l-.12)*T/I):l>2.6?[a+.05,v,i-.05]:[a+.05,i-.05];for(const A of W)Me(e,t,A,u+d/2+(p?.06:0),z,m,d+(p?.12:0),m,n);for(const A of[a+.05,i-.05])Me(e,t,A,u+d/2,.05,m,d,m,c);for(const[A,T]of[[u+d,f],[u+.12,p?.09:.06]]){Me(e,t,v,A,z,l,T,p?.11:.08,n);for(const L of[a+.05,i-.05])Me(e,t,L,A,s/2,.07,T,s,c)}const B=u+.15,G=u+d-.04;for(let A=0;A<W.length-1;A++){const[T,L]=[W[A]+m/2,W[A+1]-m/2];lo(e,t,[T,B,z],[L,G,z],b,n),lo(e,t,[T,G,z],[L,B,z],b,n),p||h.push([t.at(T,B,z+.04),t.at(L,G,z+.04)],[t.at(T,G,z+.04),t.at(L,B,z+.04)])}for(const A of[a+.05,i-.05])lo(e,t,[A,B,.08],[A,G,z-.04],b,c),lo(e,t,[A,G,.08],[A,B,z-.04],b,c);if(p){const A=W.filter((T,L)=>L===0||L===W.length-1||L%2===0);for(const T of A){const L=Math.min(Math.max(T,a+.25),i-.25);Me(e,t,L,r-.55,.05,.16,.95,.1,c),lo(e,t,[L,r-.92,.1],[L,r-.1,s*.78],.11,c),lo(e,t,[L,r-.13,.08],[L,r-.13,s*.85],.1,c)}}else for(const A of[a+.3,i-.3])lo(e,t,[A,r-.8,.04],[A,r-.1,s*.82],.1,c);return h}const jn=1e-9,ks=e=>{let t=0;for(let a=0;a<e.length;a++){const i=e[a],r=e[(a+1)%e.length];t+=i[0]*r[1]-r[0]*i[1]}return t};function z0(e){let t=e.map(n=>[n[0],n[1]]),a=e.map((n,c)=>c),i=e.map((n,c)=>c);if(ks(t)<0){const n=t.length;t=t.slice().reverse(),a=t.map((c,g)=>(2*n-2-g)%n),i=i.slice().reverse()}const r=[],s=[{pts:t,src:a,vid:i}];let d=0;for(;s.length&&d++<40;){const n=s.pop(),c=n.pts.length;if(c<3)continue;let g=-1;for(let f=0;f<c&&g<0;f++){const b=n.pts[(f+c-1)%c],y=n.pts[f],z=n.pts[(f+1)%c],I=[y[0]-b[0],y[1]-b[1]],W=[z[0]-y[0],z[1]-y[1]],B=Math.hypot(...I)*Math.hypot(...W);B>jn&&(I[0]*W[1]-I[1]*W[0])/B<-.1&&(g=f)}if(g<0||c<4){r.push(n);continue}const u=n.pts[g],l=n.pts[(g+c-1)%c],v=[u[0]-l[0],u[1]-l[1]];let h=null;for(let f=0;f<c;f++){if(f===g||f===(g+c-1)%c)continue;const b=n.pts[f],y=n.pts[(f+1)%c],z=[y[0]-b[0],y[1]-b[1]],I=v[0]*z[1]-v[1]*z[0];if(Math.abs(I)<jn)continue;const W=((b[0]-u[0])*z[1]-(b[1]-u[1])*z[0])/I,B=((b[0]-u[0])*v[1]-(b[1]-u[1])*v[0])/I;W>1e-6&&B>=-1e-6&&B<=1+1e-6&&(!h||W<h.t)&&(h={t:W,m:f,s:B,at:[u[0]+v[0]*W,u[1]+v[1]*W]})}if(!h){r.push(n);continue}const p={pts:[],src:[],vid:[]},m={pts:[],src:[],vid:[]};for(let f=g;p.pts.push(n.pts[f]),p.src.push(n.src[f]),p.vid.push(n.vid[f]),f!==h.m;f=(f+1)%c);h.s<1-1e-6?(p.pts.push(h.at),p.src.push(-1),p.vid.push(-1)):p.src[p.src.length-1]=-1,h.s<1-1e-6&&(m.pts.push(h.at),m.src.push(n.src[h.m]),m.vid.push(-1));for(let f=(h.m+1)%c;f!==g;f=(f+1)%c)m.pts.push(n.pts[f]),m.src.push(n.src[f]),m.vid.push(n.vid[f]);m.pts.push(u),m.src.push(-1),m.vid.push(n.vid[g]),s.push(p,m)}return r.push(...s),r.filter(n=>n.pts.length>=3&&Math.abs(ks(n.pts))>.02)}const xn=(e,t,a)=>{const i=[],r=e.length;for(let s=0;s<r;s++){const d=e[s],n=e[(s+1)%r],c=t(d),g=t(n),u=c<=1e-9,l=g<=1e-9;if(u&&i.push(d),u!==l){const v=c/(c-g),h={x:d.x+(n.x-d.x)*v,z:d.z+(n.z-d.z)*v,label:u?a:d.label};i.push(h)}}return i};function A0(e,t,a=null,i=null){const r=e.length,s=e.map((h,p)=>{const m=e[(p+1)%r],f=Math.hypot(m[0]-h[0],m[1]-h[1])||1,b=(m[0]-h[0])/f,y=(m[1]-h[1])/f;return{a:h,nx:-y,nz:b,len:f}}),d=(h,p,m)=>(p-s[h].a[0])*s[h].nx+(m-s[h].a[1])*s[h].nz,n=h=>s[h].len<1?0:t[h].over||0;let c=e.map((h,p)=>{const m=(p+r-1)%r,f=n(m),b=n(p);if(a?.has(p))return{x:h[0],z:h[1],label:`P${p}`};const y=s[m].nx*s[p].nz-s[m].nz*s[p].nx;if(Math.abs(y)<.2){const A=Math.min(f,b),T=s[m].nx+s[p].nx,L=s[m].nz+s[p].nz,rt=Math.hypot(T,L)||1;return{x:h[0]-T/rt*A,z:h[1]-L/rt*A,label:`P${p}`}}const z=(-f*s[p].nz+b*s[m].nz)/y,I=(-b*s[m].nx+f*s[p].nx)/y,W=Math.hypot(z,I),B=1.5*Math.max(f,b,.01),G=W>B?B/W:1;return{x:h[0]+z*G,z:h[1]+I*G,label:`P${p}`}});for(let h=0;h<r;h++)n(h)>0||s[h].len<.05||(c=xn(c,p=>-d(h,p.x,p.z),`P${h}`));for(const h of i??[])c=xn(c,p=>-((p.x-h.a[0])*h.n[0]+(p.z-h.a[1])*h.n[1]),`P${h.edge}`);const g=[],u=new Map;for(let h=0;h<r;h++){if(!t[h].eave||s[h].len<.05)continue;const p=g.find(m=>s[h].nx*s[m].nx+s[h].nz*s[m].nz>.9995&&Math.abs(d(m,s[h].a[0],s[h].a[1]))<.05);if(p!==void 0){u.get(p).push(h);continue}g.push(h),u.set(h,[h])}const l=[];let v=0;for(const h of g){let p=c;for(const m of g)if(m!==h&&(p=xn(p,f=>d(h,f.x,f.z)-d(m,f.x,f.z),`F${m}`),p.length<3))break;if(!(p.length<3)){p=p.map(m=>({...m,d:d(h,m.x,m.z)}));for(const m of p)v=Math.max(v,m.d);l.push({edge:h,group:u.get(h),ring:p})}}return{faces:l,maxD:v,dist:d,eaves:g}}function S0(e,t,a){const i=e.length,r=e[t],s=e[(t+1)%i];if(!a.eaves.length)return[{t:0,d:0},{t:1,d:0}];const d=g=>{const u=r[0]+(s[0]-r[0])*g,l=r[1]+(s[1]-r[1])*g;let v=1/0;for(const h of a.eaves)v=Math.min(v,a.dist(h,u,l));return Math.max(0,v)},n=[0,1],c=a.eaves.map(g=>[a.dist(g,r[0],r[1]),a.dist(g,s[0],s[1])]);for(let g=0;g<c.length;g++)for(let u=g+1;u<c.length;u++){const l=c[g][0]-c[u][0],v=c[g][1]-c[u][1];if(Math.abs(l-v)<jn)continue;const h=l/(l-v);h>1e-4&&h<1-1e-4&&n.push(h)}return n.sort((g,u)=>g-u),n.filter((g,u)=>u===0||g-n[u-1]>1e-4).map(g=>({t:g,d:d(g)}))}const Ze=3.2,wn=.45,E0=.2,_0=.25,zs=Math.tan(15*Math.PI/180),I0=Math.tan(22*Math.PI/180),T0=1.5,F0=.5,P0=350,R0=["insula","domus","shop","warehouse"],As=.12,Ss=.9,yo=1.4,jo=2.7,L0=.1,Es=1.3,q0=.45,ie=.04,xe=1,C0=3,Se=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},_o=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],W0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],N0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Jt=(e,t,a)=>Math.max(t,Math.min(a,e)),Ae=[0,1,0];function aa(e){const t=e.polygon.map(h=>[h[0],h[1]]);t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop();const a=t.length,i=new Set(e.shared??[]),r=t.reduce((h,p)=>h+p[0],0)/a,s=t.reduce((h,p)=>h+p[1],0)/a,d=e.front??[r,s],n=h=>{const p=t[h],m=t[(h+1)%a],f=m[0]-p[0],b=m[1]-p[1],y=f*f+b*b||1,z=Jt(((d[0]-p[0])*f+(d[1]-p[1])*b)/y,0,1);return Math.hypot(d[0]-(p[0]+z*f),d[1]-(p[1]+z*b))};let c=-1;for(let h=0;h<a;h++)!i.has(h)&&(c<0||n(h)<n(c))&&(c=h);c<0&&(c=0);let g=0;for(let h=0;h<a;h++)g+=t[h][0]*t[(h+1)%a][1]-t[(h+1)%a][0]*t[h][1];g=Math.abs(g)/2;const u=t[c],l=t[(c+1)%a],v=Math.hypot(l[0]-u[0],l[1]-u[1])||1;return{poly:t,n:a,street:c,cx:r,cz:s,area:g,width:v,depth:g/v}}function O0(e,t){if(Math.max(1,e.floors|0||2)>=3)return"insula";if(e.shops)return"shop";const i=((e.seed??1)>>>3)%10;return t.area>=150&&i<2?"warehouse":t.area>=95&&t.depth>=9?"domus":"shop"}function H0(e,t,a,i=Se(e.seed??1),r={}){const s=r.detail?1:0,d=s===1&&r.eaves!==!1,n=Se(((e.seed??1)>>>0^2654435769)>>>0),c=aa(e),{poly:g,n:u,street:l,cx:v,cz:h}=c,p=R0.includes(e.type)?e.type:O0(e,c),m=new Set(e.shared??[]),f=Math.max(1,e.floors|0||2),b=t-T0-(e.podium??0),y=t+f*Ze;e.front;const z=new gt(i()<.125?ps[Math.floor(i()*ps.length)]:Fo[Math.floor(i()*Fo.length)]),I=new gt(Po[Math.floor(i()*Po.length)]).multiplyScalar(.93+i()*.12),W=o=>({eave:o.clone().multiplyScalar(1.03),ridge:o.clone().multiplyScalar(.94)}),B=I.clone().multiplyScalar(.7),G=W(I),A=W(I.clone().multiplyScalar(.94+i()*.1)),T=zs+i()*(I0-zs),L=new gt(Qa).multiplyScalar(.95+i()*.1),rt=(p==="warehouse"?i()<.6:p==="insula"&&i()<.15)&&!e.monument;e.monument&&z.set(en).lerp(new gt(Fo[0]),.4);const q=p==="warehouse"&&rt?L:z,Q=rt?L:z,ct=q.clone().multiplyScalar(.76),yt=q.clone().multiplyScalar(.88),mt=Q.clone().multiplyScalar(.88),Et=Q.clone().multiplyScalar(.74),Rt=z.clone().multiplyScalar(1.05),Tt=z.clone().multiplyScalar(.86),Z=new gt(Ua),ot=new gt(ja),J=new gt(Ga),ht=new gt(Va),pt=new gt(en);new gt(Vn);const Mt=[],_t=[],xt=[],zt=[],qt=[],Ut=[],te=[],ee=[],Ct=[],M=[],D={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let K=0,at=0,Ft=0,Gt=0,Vt=0,st=0;const ne=Se(((e.seed??1)>>>0^5370206)>>>0),se=Se(((e.seed??1)>>>0^239589)>>>0),$e=Se(((e.seed??1)>>>0^41953)>>>0),ae=(o,x,w,R,N,C=0,F=St.plaster,H=null)=>{let[k,V,tt]=Array.isArray(N)?N:[N,N,N],[et,_,$]=H??[null,null,null],E=W0(_o(x,o),_o(w,o));N0(E,R)<0&&([x,w]=[w,x],[V,tt]=[tt,V],[_,$]=[$,_],E=[-E[0],-E[1],-E[2]]);const nt=Math.hypot(...E);if(!(nt<1e-9)){E=E.map(vt=>vt/nt);for(const[vt,jt,Kt]of[[o,k,et],[x,V,_],[w,tt,$]])Mt.push(vt[0],vt[1],vt[2]),_t.push(E[0],E[1],E[2]),xt.push(jt.r,jt.g,jt.b),zt.push(Math.max(0,vt[1]-t)),qt.push(C),Ut.push(F),te.push(Kt?Kt[0]:0,Kt?Kt[1]:0);K++}},Dt=(o,x,w,R,N,C,F,H)=>{ae(o,x,w,N,C,F,H),ae(o,w,R,N,C,F,H)},Ee=(o,x,w,R,N)=>{const C=Jo(o,x,w);ae(o,x,w,Ae,[N.eave,N.eave,N.ridge],0,St.roof,[C.uv(o),C.uv(x),C.uv(w)]),R&&ae(o,w,R,Ae,[N.eave,N.ridge,N.ridge],0,St.roof,[C.uv(o),C.uv(w),C.uv(R)])},kt=(o,x,w)=>{w&&ee.push([o[0],o[1],o[2],x[0],x[1],x[2],w])},Ge=I.clone().multiplyScalar(1.06),ko=(o,x,w,R,N=G)=>{!d||!R||b0(D.eave,o,x,w,N.eave,R==="eave"&&p==="domus"&&!e.back&&!e.court?D.antefix:null,Ge)},ro=(o,x,w,R,N=G)=>{if(!R)return;if(!d){kt(o,x,R);return}ko(o,x,w,R,N);const C=Jo(o,x,w),F=C.f.map(tt=>-tt),H=C.n,k=[H[1]*F[2]-H[2]*F[1],H[2]*F[0]-H[0]*F[2],H[0]*F[1]-H[1]*F[0]],V=(tt,et,_,$)=>[tt[0]+k[0]*et+H[0]*_+F[0]*$,tt[1]+k[1]*et+H[1]*_+F[1]*$,tt[2]+k[2]*et+H[2]*_+F[2]*$];kt(V(o,0,-.155,.085),V(x,0,-.155,.085),R)},to=I.clone().multiplyScalar(.99),_e=(o,x,w=Zo)=>{s&&x0(D.imbrex,o,x,to,w)},We=o=>{const x=g[o],w=g[(o+1)%u],R=Math.hypot(w[0]-x[0],w[1]-x[1]),N=(w[0]-x[0])/(R||1),C=(w[1]-x[1])/(R||1);let F=C,H=-N;return(v-(x[0]+w[0])/2)*F+(h-(x[1]+w[1])/2)*H>0&&(F=-F,H=-H),{len:R,out:[F,0,H],dir:[N,0,C],sh:a?.[o]??0,at:(V,tt,et=0)=>[x[0]+N*V+F*et,tt,x[1]+C*V+H*et]}},Ht=(o,x,w,R,N,C,F=0,H=o.sh,k=St.plaster)=>Dt(o.at(x,R,F),o.at(w,R,F),o.at(w,N,F),o.at(x,N,F),o.out,C,H,k),S=(o,x,w,R,N,C,F=ie,H=St.window)=>{const k=o.at(x,R,F),V=o.at(w,R,F),tt=o.at(w,N,F),et=o.at(x,N,F);ae(k,V,tt,o.out,C,o.sh,H,[[0,0],[1,0],[1,1]]),ae(k,tt,et,o.out,C,o.sh,H,[[0,0],[1,1],[0,1]])},j=o=>{const x=y-.05;if(!s){Ht(o,0,o.len,y-xe,x,ct,0,o.sh,St.band);return}Ht(o,0,o.len,y-xe,y-xe*.55,yt,0,o.sh,St.band),Ht(o,0,o.len,y-xe*.55,x,ct,0,o.sh,St.band)},P=(o,x,w,R,N,C,F)=>{const H=[...new Set([R,N,...F.flatMap(E=>[E.y0,E.y1])])].filter(E=>E>=R&&E<=N).sort((E,nt)=>E-nt);let k=null;for(let E=0;E<H.length-1;E++){const nt=H[E],vt=H[E+1];if(vt-nt<1e-6)continue;const jt=F.filter(it=>it.y0<=nt+1e-6&&it.y1>=vt-1e-6).sort((it,Y)=>it.s0-Y.s0);if(!jt.length){k??=nt;continue}k!==null&&(Ht(o,x,w,k,nt,C),k=null);let Kt=x;for(const it of jt)it.s0>Kt+1e-4&&Ht(o,Kt,it.s0,nt,vt,C),Kt=Math.max(Kt,it.s1);Kt<w-1e-4&&Ht(o,Kt,w,nt,vt,C)}k!==null&&Ht(o,x,w,k,N,C);const V=C.clone().multiplyScalar(.9),tt=C.clone().multiplyScalar(.78),et=C.clone().multiplyScalar(1.02),_=o.dir,$=[-_[0],0,-_[2]];for(const E of F){const nt=-E.depth;E.bare?S(o,E.s0,E.s1,E.y0,E.y1,E.back,nt):Ht(o,E.s0,E.s1,E.y0,E.y1,E.back,nt,1,St.opening),Dt(o.at(E.s0,E.y0),o.at(E.s0,E.y0,nt),o.at(E.s0,E.y1,nt),o.at(E.s0,E.y1),_,V,o.sh),Dt(o.at(E.s1,E.y0),o.at(E.s1,E.y0,nt),o.at(E.s1,E.y1,nt),o.at(E.s1,E.y1),$,V,o.sh),Dt(o.at(E.s0,E.y1),o.at(E.s1,E.y1),o.at(E.s1,E.y1,nt),o.at(E.s0,E.y1,nt),[0,-1,0],tt,1),Dt(o.at(E.s0,E.y0),o.at(E.s1,E.y0),o.at(E.s1,E.y0,nt),o.at(E.s0,E.y0,nt),Ae,et,o.sh);const vt=[o.at(E.s0,E.y0,.02),o.at(E.s1,E.y0,.02),o.at(E.s1,E.y1,.02),o.at(E.s0,E.y1,.02)];for(let jt=0;jt<4;jt++)kt(vt[jt],vt[(jt+1)%4],E.bare?"fine":"frame");E.frame&&(Ht(o,E.s0-.12,E.s0,E.y0,E.y1,bt,.012),Ht(o,E.s1,E.s1+.12,E.y0,E.y1,bt,.012),Ht(o,E.s0-.12-.05,E.s1+.12+.05,E.y1,E.y1+.16,bt,.012),kt(o.at(E.s0-.12-.05,E.y1+.16,.012+.01),o.at(E.s1+.12+.05,E.y1+.16,.012+.01),"frame"))}},X=(o,x,w,R,N,C,F=.95)=>{const H=Jt(Math.floor(o.len/jo),1,6),k=Jt(C,2,o.len-1),V=Jt(o.len/H*(R+.5),k/2+.3,o.len-k/2-.3),tt=V-k/2,et=V+k/2,_=t+N*Ze+.25,$=.14,E=.95;if(x.push({s0:V-.5,s1:V+.5,y0:_+$,y1:Math.min(_+$+2,y-xe),depth:.25,back:Z}),s){for(const[nt,vt]of k0(D.box,o,tt,et,_,F,E,J,ht))kt(nt,vt,"fine");kt(o.at(tt,_+$+E+.04,F),o.at(et,_+$+E+.04,F),"side"),kt(o.at(tt,_-.02,F+.02),o.at(et,_-.02,F+.02),"side")}else{Ht(o,V-.5,V+.5,_+$,_+$+2,Z,ie,1,St.opening),Dt(o.at(tt,_+$,0),o.at(et,_+$,0),o.at(et,_+$,F),o.at(tt,_+$,F),Ae,J,0,St.timber),Dt(o.at(tt,_,0),o.at(et,_,0),o.at(et,_,F),o.at(tt,_,F),[0,-1,0],ht,1,St.timber),Ht(o,tt,et,_,_+$+E,J,F);for(const nt of[tt,et]){const vt=nt===tt?[-1,1]:[1,-1],jt=_o(o.at(vt[0],0,0),o.at(0,0,0));Dt(o.at(nt,_,0),o.at(nt,_,F),o.at(nt,_+$+E,F),o.at(nt,_+$+E,0),jt,ht,o.sh,St.timber),ae(o.at(nt+vt[1]*.25,_,0),o.at(nt+vt[1]*.25,_,F*.9),o.at(nt+vt[1]*.25,_-.75,0),jt,ht,1,St.timber)}kt(o.at(tt,_+$+E,F),o.at(et,_+$+E,F),"corner"),kt(o.at(tt,_,F),o.at(et,_,F),"corner"),kt(o.at(tt,_,F),o.at(tt,_+$+E,F),"corner"),kt(o.at(et,_,F),o.at(et,_+$+E,F),"corner")}w.push({f:N,k:R}),M.includes("balcony")||M.push("balcony")},U=Ss/2,O=(o,x,w,R=[],N=1,C=!1)=>{const F=Jt(Math.floor(o.len/jo),1,6),H=o.len/F;let k=0;for(let V=N;V<f;V++)for(let tt=0;tt<F&&k<x;tt++){if(w&&[].concat(w).some(it=>it.f===V&&it.k===tt)||i()<L0)continue;const et=Jt(H*(tt+.5)+(i()-.5)*.3,U+.6,Math.max(U+.6,o.len-U-.6)),_=t+V*Ze+.8,$=n()<q0,E=n()<.6,nt=n()<.5?-1:1,vt=[Ms[Math.floor(n()*4)],Ms[Math.floor(n()*4)]],jt=$?E?[[-1,vt[0]],[1,vt[1]]]:[[nt,vt[0]]]:[];if(et-U>.3&&et+U<o.len-.3&&!R.some(it=>it.s0<et+U+.1&&it.s1>et-U-.1&&it.y0<_+yo&&it.y1>_))if(k++,at++,Ft+=jt.length,s){const it=!C||d;if(R.push({s0:et-U,s1:et+U,y0:_,y1:_+yo,depth:As,back:ot,bare:!it,frame:it}),C||(Me(D.box,o,et,_-.04,.05,Ss+.2,.08,.14,lt),Vt++),it&&!jt.length){const Y=-As+.015;for(const It of[-.5,0,.5])kt(o.at(et+It*U,_,Y),o.at(et+It*U,_+yo,Y),"fine")}for(const[Y,It]of it?jt:[]){st++;for(const[Pt,Zt]of M0(D.box,o,et,_,U,Y,It,o.sh>.5?ht:J))kt(Pt,Zt,"fine")}}else{S(o,et-U,et+U,_,_+yo,ot);for(const[it,Y]of C?[]:jt)Y>=90?Ht(o,et+it*(U+.04)+Math.min(0,it)*.32,et+it*(U+.04)+Math.max(0,it)*.32,_-.03,_+yo+.03,J,ie,o.sh,St.timber):Ht(o,et+Math.min(0,it)*U,et+Math.max(0,it)*U,_,_+yo,J,ie*1.5,o.sh,St.timber)}}return F},lt=pt.clone().lerp(z,.35).multiplyScalar(1.1),bt=pt.clone().lerp(z,.5).multiplyScalar(1.07),ft=pt.clone().multiplyScalar(1.02),wt=new gt(Ba),oe=wt.clone().multiplyScalar(1.12),Qt=wt.clone().multiplyScalar(1.2),ut=new gt(1,1,1),Nt={amphora:new gt(1.12,2.15,3.3),dolium:new gt(1.36,2.95,4.3),bowl:new gt(1.39,3.3,5)},$t=(o,x,w,R,N,C)=>{const F=ne()*Math.PI*2,H=Math.cos(F)*C,k=Math.sin(F)*C;Be(D[o],x.at(w,R,N),[H,0,k],[0,C,0],[-k,0,H],se()<.7?Nt[o]:ut)},Bt=o=>{const x=p==="insula"||p==="shop",w=Math.min(t+(p==="warehouse"?3:x?2.75:2.5),y-xe-.05),R=[],N=(p==="warehouse"||x&&i()<.22)&&w+.45<=Math.min(t+Ze,y-xe)?.45:0;if(x){const k=o.len<3.4?1:Jt(Math.floor((o.len-.5)/3.5),1,4),V=o.len/k,tt=e.shops?.92:p==="shop"?.6:.7;let et=!1;for(let _=0;_<k;_++){const $=i()<tt||_===k-1&&!et,E=Jt(Math.min(3,V-.8)*(.9+i()*.1),1.1,3);if(!$||E>o.len-.5)continue;et=!0;const nt=V*(_+.5);R.push({s0:nt-E/2,s1:nt+E/2,kind:"taberna"})}}else if(p==="domus"){const k=Math.min(1.6,o.len-1);k>.8&&(e.shops&&o.len>=9.5&&R.push({s0:o.len*.2-1.3,s1:o.len*.2+1.3,kind:"taberna"}),R.push({s0:o.len/2-k/2,s1:o.len/2+k/2,kind:"door"}),e.shops&&o.len>=9.5&&R.push({s0:o.len*.8-1.3,s1:o.len*.8+1.3,kind:"taberna"}))}else{const k=Math.min(2.8,o.len-1.2),V=o.len>=14?[.28,.72]:[.5];if(k>1)for(const tt of V)R.push({s0:o.len*tt-k/2,s1:o.len*tt+k/2,kind:"gate"})}Ht(o,0,o.len,b,t,Q);let C=0;for(const k of R){k.s0>C+.01&&Ht(o,C,k.s0,t,w,Q),C=k.s1;const V=s===1&&k.kind==="taberna",tt=V?Es:F0;if(Ht(o,k.s0,k.s1,t,w,V?wt:Z,-tt,1,St.opening),Dt(o.at(k.s0,t),o.at(k.s0,t,-tt),o.at(k.s0,w,-tt),o.at(k.s0,w),o.at(1,0,0).map((_,$)=>_-o.at(0,0,0)[$]),V?oe:mt,V?.7:o.sh,V?St.opening:St.plaster),Dt(o.at(k.s1,t),o.at(k.s1,t,-tt),o.at(k.s1,w,-tt),o.at(k.s1,w),o.at(0,0,0).map((_,$)=>_-o.at(1,0,0)[$]),V?oe:mt,V?.7:o.sh,V?St.opening:St.plaster),Dt(o.at(k.s0,w),o.at(k.s1,w),o.at(k.s1,w,-tt),o.at(k.s0,w,-tt),[0,-1,0],Et,1),V){Dt(o.at(k.s0,t+.03),o.at(k.s1,t+.03),o.at(k.s1,t+.03,-tt),o.at(k.s0,t+.03,-tt),Ae,Qt,.5);const _=(k.s0+k.s1)/2,$=k.s1-k.s0;if(!N){for(const it of[k.s0-.11,k.s1+.11])Me(D.box,o,it,(t+w)/2,.03,.22,w-t,.1,ft);Me(D.box,o,_,w+.13,.03,$+.44,.26,.12,ft),Gt+=3;for(const it of[k.s0-.22,k.s1+.22])kt(o.at(it,t,.09),o.at(it,w+.26,.09),"frame");kt(o.at(k.s0-.22,w+.26,.1),o.at(k.s1+.22,w+.26,.1),"frame");for(const it of[k.s0,k.s1])kt(o.at(it,t,.02),o.at(it,w,.02),"frame")}const E=ne()<.5?-1:1,nt=ne()<(e.shops?.92:.6),vt=Math.min(1.7,$*.55),jt=_+E*($/2-vt/2-.25),Kt=-.45;if(nt&&$>=1.8){Me(D.box,o,jt,t+.86,Kt,vt,.07,.62,J);for(const it of[-1,1])Me(D.box,o,jt+it*(vt/2-.12),t+.43,Kt,.08,.8,.5,ht);if(Gt+=3,kt(o.at(jt-vt/2,t+.9,Kt+.32),o.at(jt+vt/2,t+.9,Kt+.32),"fine"),d){const it=1+Math.floor(ne()*2);for(let Y=0;Y<it;Y++)$t("bowl",o,jt+(Y-(it-1)/2)*.55,t+.9,Kt,1.25+ne()*.3)}}if(d&&$>=1.8&&se()<.75){const it=t+1.45,Y=-Es+.2,It=$-.4;Me(D.box,o,_,it,Y,It,.06,.34,ht),Gt++,kt(o.at(_-It/2,it+.03,Y+.18),o.at(_+It/2,it+.03,Y+.18),"fine");const Pt=Math.max(2,Math.floor(It/.5));for(let Zt=0;Zt<Pt;Zt++)se()<.75&&$t(se()<.5?"bowl":"amphora",o,_-It/2+(Zt+.5)*(It/Pt),it+.03,Y,se()<.5?1.2:.55)}if(d){const it=_-E*($/2-.4),Y=1+Math.floor(ne()*2.6);for(let It=0;It<Y;It++){const Pt=It===0&&ne()<.35;$t(Pt?"dolium":"amphora",o,it+E*It*(Pt?.7:.42),t+.03,-.2-.3*ne(),Pt?.85:1.1+ne()*.15)}}}if(N&&k.kind!=="door"){const _=(k.s1-k.s0)*.24,$=[o.at(k.s0,w,ie),o.at(k.s0+_,w+N,ie),o.at(k.s1-_,w+N,ie),o.at(k.s1,w,ie)];Dt($[0],$[3],$[2],$[1],o.out,Z,1);for(let E=0;E<3;E++)kt($[E],$[E+1],"corner")}else kt(o.at(k.s0,w,.02),o.at(k.s1,w,.02),"corner");Ct.push({center:o.at((k.s0+k.s1)/2,(t+w)/2),normal:o.out,width:k.s1-k.s0,kind:k.kind});const et=k.kind==="taberna"&&i()<(e.shops?.28:.12)?ys[Math.floor(i()*ys.length)]:null;if(et&&$e()<.35){const _=new gt(et),$=w+N+.3;Dt(o.at(k.s0-.1,$,.02),o.at(k.s1+.1,$,.02),o.at(k.s1+.1,$-.6,.8),o.at(k.s0-.1,$-.6,.8),Ae,_,0,St.plaster),kt(o.at(k.s0-.1,$-.6,.8),o.at(k.s1+.1,$-.6,.8),"side");for(const E of[k.s0-.1,k.s1+.1])kt(o.at(E,$,.02),o.at(E,$-.6,.8),"fine");M.includes("awning")||M.push("awning")}}C<o.len-.01&&Ht(o,C,o.len,t,w,Q);const F=y-xe,H=w;if(x&&f>=2){const k=t+Ze+.05;Ht(o,0,o.len,H,k,Q),Ht(o,0,o.len,k,k+.2,Rt,.1),Dt(o.at(0,k+.2),o.at(o.len,k+.2),o.at(o.len,k+.2,.1),o.at(0,k+.2,.1),Ae,Rt,0),Dt(o.at(0,k),o.at(o.len,k),o.at(o.len,k,.1),o.at(0,k,.1),[0,-1,0],Rt.clone().multiplyScalar(.8),1),Ht(o,0,o.len,k-.16,k,Tt,ie*.5,1),kt(o.at(0,k+.2,.11),o.at(o.len,k+.2,.11),s?"fine":"ridge"),kt(o.at(0,k-.01,.11),o.at(o.len,k-.01,.11),"side"),M.push("course")}else Ht(o,0,o.len,H,F,q===Q?Q:q);if(j(o),x){const k=[],V=t+Ze+.05,tt=[],et=(_,$,E,nt=.95)=>X(o,k,tt,_,$,E,nt);if(p==="insula"&&o.len>=4.5){const _=Se(((e.seed??1)>>>0^762304)>>>0),$=i()<(e.shops?.5:.34),E=e.shops&&_()<.6,nt=Jt(Math.floor(o.len/jo),1,6);let vt=0,jt=1;const Kt=e.balcony==="big";if(Kt&&et(Math.floor((nt-1)/2),f>=4?2:1,Math.min(5,o.len-1.2),1.3),$||E){const it=$?i:_;vt=Math.floor(it()*nt),jt=f>=4&&it()<.4?2:1;const Y=2.2+it()*1.2;Kt||et(vt,jt,Y)}if(($||E)&&e.shops&&f>=3&&nt>=4&&_()<.65){const it=(vt+2+Math.floor(_()*(nt-3)))%nt,Y=jt===1?2:1,It=2+_()*.8;!Kt&&Math.abs(it-vt)>=2&&et(it,Y,It)}}O(o,24,tt,k),f>=2&&P(o,0,o.len,V,F,z,s?k:[])}else if(p==="domus"){if(f>=2)for(const k of o.len>8?[.25,.75]:[.3])S(o,o.len*k-.28,o.len*k+.28,y-2,y-1.35,ot)}else if(f>=2){const k=Jt(Math.floor(o.len/2.6),1,6);for(let V=0;V<k;V++)S(o,o.len/k*(V+.5)-.14,o.len/k*(V+.5)+.14,y-1.75,y-.9,ot)}};let Ie=0;for(let o=0;o<u;o++){const x=g[o],w=g[(o+1)%u];Ie+=x[0]*w[1]-w[0]*x[1]}const Ve=s?[]:null,Xn=(o,x,w)=>{if(!Ve)return;let R=o?o.out[0]:0,N=o?o.out[2]:0;if(o){const C=(w[1]-x[1])*Math.sign(Ie),F=-(w[0]-x[0])*Math.sign(Ie);C*R+F*N<=0&&(R=0,N=0)}Ve.push(D.box.length,D.amphora.length,D.dolium.length,D.bowl.length,ee.length,R,N,x?x[0]:0,x?x[1]:0)};let zo=-1;if(e.balcony==="big"&&e.balcony_at&&p==="insula"){let o=1/0;for(let x=0;x<u;x++){if(x===l)continue;const w=g[x],R=g[(x+1)%u];if(Math.hypot(R[0]-w[0],R[1]-w[1])<5)continue;const C=Math.hypot((w[0]+R[0])/2-e.balcony_at[0],(w[1]+R[1])/2-e.balcony_at[1]);C<o&&(o=C,zo=x)}}const Jn=(o,x,w,R)=>{const N=Jt(Math.floor(o.len/jo),1,6),C=Math.min(f-1,Math.max(R+1,f>=4?2:1));C>=1&&C>R&&X(o,x,w,Math.floor((N-1)/2),C,Math.min(5,o.len-1.2),1.3)};for(let o=0;o<u;o++){const x=We(o);if(Xn(x.len<.05?null:x,g[o],g[(o+1)%u]),x.len<.05)continue;if(m.has(o)){const C=e.lower?.[o];if(C===void 0||!(C<f)||p==="warehouse"||!s){Ht(x,0,x.len,b,y,q,0,0);continue}const F=t+C*Ze;Ht(x,0,x.len,b,F,q,0,0),j(x);const H=[],k=[];o===zo&&Jn(x,H,k,C),x.len>=3&&p!=="domus"&&O(x,8,k,H,Math.max(1,C),o!==zo),H.length?P(x,0,x.len,F,y-xe,q,H):Ht(x,0,x.len,F,y-xe,q),kt(x.at(0,F+.02,.02),x.at(x.len,F+.02,.02),"side");continue}if(o===l&&x.len>2.2&&!e.monument){Bt(x);continue}j(x);const w=[],R=at,N=[];if(o===zo&&Jn(x,w,N,0),p==="insula"&&x.len>=3?O(x,10,N,w,1,o!==zo):p==="shop"&&x.len>=3&&f>=2?O(x,4,null,w,1,!0):p==="domus"&&x.len>=5&&f>=2&&x.len<40&&O(x,Jt(Math.floor(x.len/4),2,5),null,w,1,!0),s&&w.length?(Ht(x,0,x.len,b,t+Ze,q),P(x,0,x.len,t+Ze,y-xe,q,w)):Ht(x,0,x.len,b,y-xe,q),p!=="insula"){if(e.monument&&x.len>=6){const C=Jt(Math.floor(x.len/5.5),1,60),F=y-t>13?[.32,.68]:[.5];for(const H of F){const k=t+(y-xe-t)*H-1.8,V=k+3.4;for(let tt=0;tt<C;tt++){const et=x.len/C*(tt+.5);if(Ht(x,et-.9,et+.9,k,V,Z,ie,x.sh,St.opening),s)for(const[_,$]of[[[et-.9,k],[et-.9,V]],[[et+.9,k],[et+.9,V]],[[et-.9,V],[et,V+.5]],[[et,V+.5],[et+.9,V]]])kt(x.at(_[0],_[1],ie+.01),x.at($[0],$[1],ie+.01),"frame");else ae(x.at(et-.9,V,ie),x.at(et+.9,V,ie),x.at(et,V+.6,ie),x.out,Z,1,St.opening)}}}else if(p==="warehouse"&&x.len>=5){const C=Jt(Math.floor(x.len/3.2),1,4);for(let F=0;F<C;F++)S(x,x.len/C*(F+.5)-.14,x.len/C*(F+.5)+.14,y-1.75,y-.9,ot)}else if(at===R&&x.len>=3){const C=Jt(Math.floor(x.len/3.6),1,8),F=y-xe-.25;for(let H=0;H<C;H++){const k=x.len/C*(H+.5);if(!(x.len>=7&&Math.abs(k-x.len/2)<1.2)&&(S(x,k-.26,k+.26,F-.62,F,ot),s))for(const[V,tt]of[[[k-.26,F-.62],[k+.26,F-.62]],[[k-.26,F],[k+.26,F]]])kt(x.at(V[0],V[1],ie+.01),x.at(tt[0],tt[1],ie+.01),"fine")}if(x.len>=7){const H=Math.min(2.1,F-.8-t);if(H>1.6&&(Ht(x,x.len/2-.55,x.len/2+.55,t,t+H,Z,ie,x.sh,St.opening),s)){const k=[x.at(x.len/2-.55,t,ie+.01),x.at(x.len/2-.55,t+H,ie+.01),x.at(x.len/2+.55,t+H,ie+.01),x.at(x.len/2+.55,t,ie+.01)];for(let V=0;V<3;V++)kt(k[V],k[V+1],"frame")}}}}}Xn(null,null,null);const mo=g[l],Oo=g[(l+1)%u],rn=Math.hypot(Oo[0]-mo[0],Oo[1]-mo[1]);if(rn<.05)return as();const Te=[(Oo[0]-mo[0])/rn,(Oo[1]-mo[1])/rn];let ke=[-Te[1],Te[0]];(v-mo[0])*ke[0]+(h-mo[1])*ke[1]<0&&(ke=[-ke[0],-ke[1]]);let Ne=1/0,Oe=-1/0,pe=1/0,ve=-1/0;for(const o of g){const x=o[0]*Te[0]+o[1]*Te[1],w=o[0]*ke[0]+o[1]*ke[1];Ne=Math.min(Ne,x),Oe=Math.max(Oe,x),pe=Math.min(pe,w),ve=Math.max(ve,w)}let At=(o,x,w)=>[o*Te[0]+x*ke[0],w,o*Te[1]+x*ke[1]],Fe=Oe-Ne,we=ve-pe;const ua=new Set(e.tight??[]),ln=new Set(e.pins??[]),da=new Set,go=g.map((o,x)=>{const w=g[(x+1)%u],R=Math.hypot(w[0]-o[0],w[1]-o[1])||1,N=Math.abs(((w[0]-o[0])*Te[0]+(w[1]-o[1])*Te[1])/R);return{exp:m.has(x)?!1:x===l?"eave":"side",kind:x===l?"street":N>.7?"back":"side",tight:ua.has(x),len:R}}),cn=o=>Math.hypot(g[(o+1)%u][0]-g[o][0],g[(o+1)%u][1]-g[o][1]);let eo=u===4?[0,1,2,3]:null;if(u===5){const o=[0,1,2,3,4].filter(x=>cn(x)<1.2);if(o.length===1){const x=o[0],w=N=>{const C=g[(N+4)%5],F=g[N],H=g[(N+1)%5];return Math.abs((F[0]-C[0])*(H[1]-C[1])-(F[1]-C[1])*(H[0]-C[0]))/2},R=w(x)<=w((x+1)%5)?x:(x+1)%5;w(R)<.6&&(eo=[0,1,2,3,4].filter(N=>N!==R))}}const oo=eo?eo.map(o=>g[o]):null,fn=eo?eo.map((o,x)=>{const w=eo[(x+1)%4];let R=o,N=-1;for(let C=o;C!==w;C=(C+1)%u)cn(C)>N&&(N=cn(C),R=C);return R}):null,Yn=o=>{const x=oo[(o+3)%4],w=oo[o],R=oo[(o+1)%4];return(w[0]-x[0])*(R[1]-w[1])-(w[1]-x[1])*(R[0]-w[0])},pa=o=>{const x=oo[(o+3)%4],w=oo[o],R=oo[(o+1)%4],N=Math.hypot(w[0]-x[0],w[1]-x[1])*Math.hypot(R[0]-w[0],R[1]-w[1])||1;return Math.abs(((w[0]-x[0])*(R[0]-w[0])+(w[1]-x[1])*(R[1]-w[1]))/N)<.21},hn=fn?fn.indexOf(l):-1,ts=!!oo&&hn>=0&&[0,1,2,3].every(o=>Yn(o)*Yn(0)>1e-6&&pa(o));let He={ua:!1,ub:!1,va:go[l].exp,vb:!1};if(ts){const o=[0,1,2,3].map(R=>oo[(hn+R)%4]),x=(R,N)=>Math.hypot(N[0]-R[0],N[1]-R[1]);Fe=(x(o[0],o[1])+x(o[3],o[2]))/2,we=(x(o[0],o[3])+x(o[1],o[2]))/2,Ne=0,Oe=Fe,pe=0,ve=we,At=(R,N,C)=>{const F=R/Fe,H=N/we;return[(1-F)*(1-H)*o[0][0]+F*(1-H)*o[1][0]+F*H*o[2][0]+(1-F)*H*o[3][0],C,(1-F)*(1-H)*o[0][1]+F*(1-H)*o[1][1]+F*H*o[2][1]+(1-F)*H*o[3][1]]};const w=R=>{const N=(hn+R)%4,C=fn[N];return go[C].tight||ln.has(eo[N])||ln.has(eo[(N+1)%4])?!1:go[C].exp};He={va:w(0),ub:w(1),vb:w(2),ua:w(3)}}const Ao=o=>o?wn:0,es={ua:[-Te[0],0,-Te[1]],ub:[Te[0],0,Te[1]],va:[-ke[0],0,-ke[1]],vb:[ke[0],0,ke[1]]},os=(o,x,w,R)=>{const N=_=>x.some($=>$.kind===_);R==="cross"&&x.filter(_=>_.kind==="side").length<2&&(R="gable"),R==="gable"&&!N("back")&&(R=x.some(_=>_.kind==="side"&&_.exp)?"hip":"lean"),(R==="gable"||R==="cross")&&o.some(($,E)=>{const nt=x[E],vt=o[(E+1)%o.length];return(R==="cross"?nt.kind!=="side":nt.kind==="side")&&Math.hypot(vt[0]-$[0],vt[1]-$[1])>(R==="cross"?7:5.5)})&&(R="hip");const C=_=>R==="cross"?_.kind==="side":_.kind==="street"||R!=="lean"&&_.kind==="back"||R==="hip"&&_.kind==="side"&&(!!_.exp||_.len>8),F=o===g?ln:da,H=o.length,k=Math.sign(o.reduce((_,$,E)=>_+$[0]*o[(E+1)%H][1]-o[(E+1)%H][0]*$[1],0))||1,V=_=>{const $=o[_],E=o[(_+1)%H],nt=Math.hypot(E[0]-$[0],E[1]-$[1]);return nt>=.05&&(!x[_].exp||x[_].tight)?{a:$,n:[-(E[1]-$[1])/nt*k,(E[0]-$[0])/nt*k]}:null},tt=_=>{const $=o[(_+H-1)%H],E=o[_],nt=o[(_+1)%H];return((E[0]-$[0])*(nt[1]-E[1])-(E[1]-$[1])*(nt[0]-E[0]))*k>-1e-9},et=_=>o.findIndex($=>Math.abs($[0]-_[0])<.001&&Math.abs($[1]-_[1])<.001);for(const _ of z0(o)){const $=_.src.map(Y=>Y<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:C(x[Y]),over:!x[Y].exp||x[Y].tight?_0:C(x[Y])?wn:E0,exp:x[Y].exp});if(!$.some(Y=>Y.eave)){let Y=-1,It=0;_.pts.forEach((Pt,Zt)=>{const ze=_.pts[(Zt+1)%_.pts.length],Yt=Math.hypot(ze[0]-Pt[0],ze[1]-Pt[1]);!$[Zt].cut&&Yt>It&&(It=Yt,Y=Zt)}),Y<0&&(Y=0),$[Y].eave=!0,$[Y].over=$[Y].exp&&!(_.src[Y]>=0&&x[_.src[Y]].tight)?wn:0}const E=new Set,nt=[];_.pts.forEach((Y,It)=>{const Pt=et(Y);if(!(Pt<0)&&(F.has(Pt)&&E.add(It),!!tt(Pt)))for(const Zt of[(Pt+H-1)%H,Pt]){const ze=V(Zt);ze&&!_.src.includes(Zt)&&nt.push({...ze,edge:_.pts.length})}}),$.push({eave:!1,over:0,exp:!1,cut:!0});const vt=A0(_.pts,$,E.size?E:null,nt),Kt=vt.eaves.length===1?Math.min(T*.85,2.4/Math.max(vt.maxD,.1)):Math.min(T,C0/Math.max(vt.maxD,.1)),it=Y=>[Y.x,w+Kt*Y.d,Y.z];vt.faces.forEach((Y,It)=>{const Pt=It%2?A:G,Zt=Y.ring.length,ze=Y.ring.reduce((Ot,he)=>he.d>Ot.d?he:Ot,Y.ring[0]),Yt=it(ze),dt=Ot=>Ot[0]==="P"&&Y.group.includes(+Ot.slice(1));let Lt=null,Xt=0;for(let Ot=0;Ot<Zt;Ot++){const he=Y.ring[Ot],no=Y.ring[(Ot+1)%Zt],re=Math.hypot(no.x-he.x,no.z-he.z);dt(he.label)&&re>Xt&&(Xt=re,Lt=[it(he),it(no)])}if(!Lt){const Ot=_.pts[Y.edge],he=_.pts[(Y.edge+1)%_.pts.length];Lt=[[Ot[0],w,Ot[1]],[he[0],w,he[1]]]}const fe=Jo(Lt[0],Lt[1],Yt),de=Math.max(ze.d,.1),Pe=Ot=>Pt.eave.clone().lerp(Pt.ridge,Jt(Ot.d/de,0,1)),ye=Y.ring.map(it),io=Y.ring.map(Pe),So=ye.map(Ot=>fe.uv(Ot));for(let Ot=1;Ot<Zt-1;Ot++)ae(ye[0],ye[Ot],ye[Ot+1],Ae,[io[0],io[Ot],io[Ot+1]],0,St.roof,[So[0],So[Ot],So[Ot+1]]);for(let Ot=0;Ot<Zt;Ot++){const he=Y.ring[Ot],no=Y.ring[(Ot+1)%Zt],re=ye[Ot],ce=ye[(Ot+1)%Zt];if(!(Math.hypot(no.x-he.x,no.z-he.z)<.02)){if(he.label[0]==="P"){const be=$[+he.label.slice(1)];if(!be.exp){s&&!be.cut&&!dt(he.label)&&!be.eave&&Math.abs(re[1]-ce[1])>.3&&kt(re,ce,"ridge");continue}if(dt(he.label))ro(re,ce,Yt,be.exp,Pt);else if(!be.eave)if(_e(re,ce),s){const Qe=(re[0]+ce[0])/2-Yt[0],Eo=(re[2]+ce[2])/2-Yt[2];let Ke=ce[2]-re[2],vo=-(ce[0]-re[0]);const va=Math.hypot(Ke,vo)||1;Ke*Qe+vo*Eo<0&&(Ke=-Ke,vo=-vo);const $o=Zo*1.05/va;kt([re[0]+Ke*$o,re[1]-.03,re[2]+vo*$o],[ce[0]+Ke*$o,ce[1]-.03,ce[2]+vo*$o],"side")}else kt(re,ce,"side")}else if(+he.label.slice(1)>Y.edge){const be=Math.abs(re[1]-ce[1])<.05,Qe=s&&be?bn*.8:0;kt([re[0],re[1]+Qe,re[2]],[ce[0],ce[1]+Qe,ce[2]],"ridge"),_e(re,ce,be?bn:Zo)}}}}),_.pts.forEach((Y,It)=>{if($[It].eave)return;const Pt=_.pts[(It+1)%_.pts.length],Zt=S0(_.pts,It,vt),ze=[Pt[1]-Y[1],0,-(Pt[0]-Y[0])],Yt=$[It].cut?B:q;for(let dt=0;dt<Zt.length-1;dt++){const Lt=Zt[dt],Xt=Zt[dt+1],fe=[Y[0]+(Pt[0]-Y[0])*Lt.t,w-.06,Y[1]+(Pt[1]-Y[1])*Lt.t],de=[Y[0]+(Pt[0]-Y[0])*Xt.t,w-.06,Y[1]+(Pt[1]-Y[1])*Xt.t];(Lt.d>1e-4||Xt.d>1e-4)&&(ae(fe,de,[fe[0],w+Kt*Lt.d,fe[2]],ze,Yt,0),ae(de,[de[0],w+Kt*Xt.d,de[2]],[fe[0],w+Kt*Lt.d,fe[2]],ze,Yt,0))}})}},ma=(o,x,w,R,N,C)=>{const F=N/2,H=[[-F,-F],[F,-F],[F,F],[-F,F]];for(let k=0;k<4;k++){const[V,tt]=[H[k],H[(k+1)%4]],et=_o(At(o+(V[0]+tt[0])/2,x+(V[1]+tt[1])/2,0),At(o,x,0));Dt(At(o+V[0],x+V[1],w),At(o+tt[0],x+tt[1],w),At(o+tt[0],x+tt[1],R),At(o+V[0],x+V[1],R),et,C,.25),s&&kt(At(o+V[0]*1.04,x+V[1]*1.04,w),At(o+V[0]*1.04,x+V[1]*1.04,R-.3),"fine")}},ga=(o,x,w,R)=>{const N=R>w*3.2;i(),i();const C=Se(Math.floor(Math.abs(o)*977+Math.abs(x)*131+w*7919)+17),F=C()*6.283,H=N?R:2*w,k=At(o,x,t-.05);Be(D[N?"smallTree":C()<.5?"bushA":"bushB"],k,[Math.cos(F)*H,0,Math.sin(F)*H],[0,R,0],[-Math.sin(F)*H,0,Math.cos(F)*H],{r:1,g:1,b:1})},un=(o,x,w,R,N,C)=>{const F={ua:w.ua-(R.ua?N:0),ub:w.ub+(R.ub?N:0),va:w.va-(R.va?N:0),vb:w.vb+(R.vb?N:0)},H={ua:R.ua?F.ua:(o.ua+w.ua)/2,ub:R.ub?F.ub:(o.ub+w.ub)/2,va:R.va?F.va:(o.va+w.va)/2,vb:R.vb?F.vb:(o.vb+w.vb)/2},k={ua:w.ua+.25,ub:w.ub-.25,va:w.va+.25,vb:w.vb-.25},V=Math.min(H.ua-o.ua,o.ub-H.ub,H.va-o.va,o.vb-H.vb),tt=Jt(T*V,.35,2.4),et=tt/Math.max(V,.1),_=y+tt,$=Math.max(k.ua-H.ua,H.ub-k.ub,k.va-H.va,H.vb-k.vb),E=Math.max(_-T*$,y-.5),nt=dt=>[[dt.ua,dt.va],[dt.ub,dt.va],[dt.ub,dt.vb],[dt.ua,dt.vb]],vt=["va","ub","vb","ua"],jt=nt(H),Kt=nt(k),it=nt(o),Y=nt(F),It=nt(w),Pt=jt.map(([dt,Lt])=>At(dt,Lt,_)),Zt=Kt.map(([dt,Lt])=>At(dt,Lt,E)),ze=At((w.ua+w.ub)/2,(w.va+w.vb)/2,0);for(let dt=0;dt<4;dt++){const Lt=(dt+1)%4,Xt=vt[dt],fe=x[Xt],de=ce=>{const[be,Qe]=it[ce];return At(be+(be===o.ua?-Ao(x.ua):Ao(x.ub)),Qe+(Qe===o.va?-Ao(x.va):Ao(x.vb)),y-et*Ao(fe))},Pe=de(dt),ye=de(Lt);Ee(Pe,ye,Pt[Lt],Pt[dt],dt%2?A:G),Ee(Zt[Lt],Zt[dt],Pt[dt],Pt[Lt],dt%2?G:A),kt(Pt[dt],Pt[Lt],"ridge"),ro(Pe,ye,Pt[dt],fe,dt%2?A:G),ro(Zt[Lt],Zt[dt],Pt[dt],"side",dt%2?G:A),_e(Pt[dt],Pt[Lt],bn),_e(Pe,Pt[dt]);const io=Math.abs((Xt[0]==="u",F[Xt]-H[Xt])),So=Math.abs(k[Xt]-H[Xt])||1,Ot=_-(_-E)*Jt(io/So,0,1),he=At(Y[dt][0],Y[dt][1],b),no=At(Y[Lt][0],Y[Lt][1],b),re=_o(ze,At((Y[dt][0]+Y[Lt][0])/2,(Y[dt][1]+Y[Lt][1])/2,0));if(Dt(he,no,At(Y[Lt][0],Y[Lt][1],Ot),At(Y[dt][0],Y[dt][1],Ot),re,R[Xt]?C.walk??C.wall:C.wall,R[Xt]?.9:.5),R[Xt]){const ce=Math.hypot(It[Lt][0]-It[dt][0],It[Lt][1]-It[dt][1]),be=Jt(Math.round(ce/C.spacing),1,C.maxGaps),Qe=R[vt[Lt]]?be-1:be;for(let Eo=0;Eo<=Qe;Eo++){const Ke=Eo/be;ma(It[dt][0]+(It[Lt][0]-It[dt][0])*Ke,It[dt][1]+(It[Lt][1]-It[dt][1])*Ke,t,E-.04,C.colSize,pt)}}}Dt(At(F.ua,F.va,t+.04),At(F.ub,F.va,t+.04),At(F.ub,F.vb,t+.04),At(F.ua,F.vb,t+.04),Ae,C.floor,.35);const Yt=C.inset;if(C.fill&&C.garden){const dt=(w.ua+w.ub)/2,Lt=(w.va+w.vb)/2,Xt=[[w.ua+Yt,w.va+Yt],[w.ub-Yt,w.va+Yt],[w.ub-Yt,w.vb-Yt],[w.ua+Yt,w.vb-Yt]],fe=Xt.map(([Pe,ye])=>At(Pe,ye,t+.1)),de=Xt.map(([Pe,ye])=>[Pe-dt,ye-Lt]);ae(fe[0],fe[1],fe[2],Ae,C.fill,.15,St.garden,[de[0],de[1],de[2]]),ae(fe[0],fe[2],fe[3],Ae,C.fill,.15,St.garden,[de[0],de[2],de[3]])}else C.fill&&Dt(At(w.ua+Yt,w.va+Yt,t+.1),At(w.ub-Yt,w.va+Yt,t+.1),At(w.ub-Yt,w.vb-Yt,t+.1),At(w.ua+Yt,w.vb-Yt,t+.1),Ae,C.fill,.15);if(C.shrubs){i();const dt=w.ub-w.ua,Lt=w.vb-w.va;for(let Xt=0;Xt<C.shrubs;Xt++){const fe=Math.min(.9+i()*.6,Math.min(dt,Lt)*.4),de=Xt===0?(y-t)*(.85+i()*.4)*(C.tall?1.7:1):fe*(2+i())*(C.tall?1.3:1),Pe=C.shrubs>4,ye=w.ua+dt*(Pe?.12+.76*i():.3+.4*i()),io=w.va+Lt*(Pe?.12+.76*i():.28+.44*(C.shrubs>1?Xt/(C.shrubs-1):.5));(s||Xt<2)&&ga(ye,io,fe,de)}}},dn=new gt(on),pn=z.clone().multiplyScalar(.93),ns=(o,x)=>{const w=o.ub-o.ua,R=o.vb-o.va,N=Jt(Math.min(w,R)*.3,2,3.4),C=w>=R?N*1.3:N,F=w>=R?N:N*1.3,H=(o.ua+o.ub)/2,k=(o.va+o.vb)/2;un(o,x,{ua:H-C/2,ub:H+C/2,va:k-F/2,vb:k+F/2},{},0,{wall:pn,floor:dn,fill:new gt(Za),inset:.45,shrubs:0}),M.push("atrium")},mn=(o,x)=>{const w=Math.min(o.ub-o.ua,o.vb-o.va),R=e.court==="peristyle"&&w>=16,N=R?Jt(w*.16,3,3.8):e.court==="peristyle"?Jt(w*.3,2.2,4.2):Jt(w*.28,2.4,4.2),C=Jt(N-1.3,1,R?2.3:1.9),F=Math.max(0,(o.ub-o.ua-2*N)*(o.vb-o.va-2*N));un(o,x,{ua:o.ua+N,ub:o.ub-N,va:o.va+N,vb:o.vb-N},{ua:!0,ub:!0,va:!0,vb:!0},C,{wall:pn,walk:z.clone().multiplyScalar(.78),floor:dn,fill:new gt(na),garden:!0,inset:.35,shrubs:R?Jt(Math.round(3+F/22),4,10):e.court==="peristyle"?Jt(Math.round(2+F/22),4,7):4,spacing:R?2.4:2.6,maxGaps:R?9:e.court==="peristyle"?12:4,colSize:R?.48:.42,tall:e.court==="peristyle"}),M.push("peristyle")},Ho={ua:Ne,ub:Oe,va:pe,vb:ve},ss=go.some(o=>o.kind==="side"&&o.exp),Do=ts&&c.area>=.8*Fe*we;if(p==="domus"){const o=Math.min(Fe,we);if(e.court==="peristyle"&&Do&&o>=8)mn(Ho,He);else if(o<7.5||!Do)os(g,go,y,e.roof==="lean"&&we<=10?"lean":ss&&e.roof==="hip"?"hip":"gable");else if(we>=17&&Fe>=8){const x=pe+Jt(Fe,7.5,we*.45);ns({ua:Ne,ub:Oe,va:pe,vb:x},{...He,vb:!1}),mn({ua:Ne,ub:Oe,va:x,vb:ve},{...He,va:!1})}else we>=11&&o>=8.5?mn(Ho,He):ns(Ho,He)}else if(p==="insula"&&Do&&c.area>P0&&Math.min(Fe,we)>=11){const o=Jt(Math.min(Fe,we)*.27,3,5);un(Ho,He,{ua:Ne+o,ub:Oe-o,va:pe+o,vb:ve-o},{vb:!0},Math.min(1.6,o-1.4),{wall:pn,floor:dn,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),M.push("court")}else{let o=g,x=go,w=Fe;if(p==="insula"&&Fe>=9.5&&i()<.14&&Do){const N=i()<.5,C=Fe*(.3+i()*.12),F=y-.85,H=N?Ne+C:Oe-C,k=N?{ua:Ne,ub:H,va:pe,vb:ve}:{ua:H,ub:Oe,va:pe,vb:ve};Dt(At(k.ua,k.va,F),At(k.ub,k.va,F),At(k.ub,k.vb,F),At(k.ua,k.vb,F),Ae,new gt(Ka),.2),Dt(At(H,pe,F),At(H,ve,F),At(H,ve,y),At(H,pe,y),N?es.ua:es.ub,q,0);for(const _ of["va","vb",N?"ua":"ub"]){if(!He[_])continue;const[$,E]=_==="va"?[At(k.ua,pe,y),At(k.ub,pe,y)]:_==="vb"?[At(k.ua,ve,y),At(k.ub,ve,y)]:[At(k[_],pe,y),At(k[_],ve,y)];kt($,E,He[_])}const V=N?{ua:H,ub:Oe,va:pe,vb:ve}:{ua:Ne,ub:H,va:pe,vb:ve},tt=N?{...He,ua:"side"}:{...He,ub:"side"},et=(_,$)=>{const E=At(_,$,0);return[E[0],E[2]]};o=[et(V.ua,V.va),et(V.ub,V.va),et(V.ub,V.vb),et(V.ua,V.vb)],x=[{exp:tt.va,kind:"street"},{exp:tt.ub,kind:"side"},{exp:tt.vb,kind:"back"},{exp:tt.ua,kind:"side"}],w=V.ub-V.ua,M.push("terrace")}const R=e.roof==="lean"&&we<=10&&!M.includes("terrace")?"lean":p==="warehouse"?w>=we?"gable":"cross":e.roof==="hip"&&ss?"hip":e.roof==="hip"&&we>w*1.3&&i()<.5?"cross":"gable";os(o,x,y,R)}for(let o=0;o<u;o++){const x=m.has(o),w=m.has((o+u-1)%u);if(x&&w||(x||w)&&!s)continue;const R=g[o];ee.push([R[0],t,R[1],R[0],y-xe,R[1],x||w?"side":"corner"])}return as();function as(){return{positions:new Float32Array(Mt),normals:new Float32Array(_t),colors:new Float32Array(xt),heights:new Float32Array(zt),shades:new Float32Array(qt),mats:new Float32Array(Ut),ruvs:new Float32Array(te),pieces:D,sides:Ve,windows:at,shutters:Ft,fittings:Gt,sills:Vt,leaves:st,edges:ee,triangles:K,type:p,openings:Ct,features:M}}}const D0=`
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
}`,$0=`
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
}`;function ra(e,t){const a=e instanceof Float32Array?e:Float32Array.from(e.flat()),i=Math.floor(a.length/7),r=new ya;r.setAttribute("position",new Wt(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),r.setIndex([0,1,2,0,2,3]);const s=new ba(a,7);return r.setAttribute("aStart",new gn(s,3,0)),r.setAttribute("aEnd",new gn(s,3,3)),r.setAttribute("aWeight",new gn(s,1,6)),t&&r.setAttribute("aHid",new Js(t,1)),r.instanceCount=i,r}function Yo(e,t=po(),a={}){const i=new Wo({uniforms:{...t,uInk:{value:new gt(De)},uOpacity:{value:a.opacity??.85},uDepthBias:{value:a.depthBias??.003}},vertexShader:D0,fragmentShader:$0,transparent:!0,depthTest:!0,depthWrite:!1,side:Co});a.hids&&(i.defines={HIDE_NEAR:""});const r=new Xe(ra(e,a.hids),i);return r.frustumCulled=!1,r.renderOrder=2,r}const j0=14;function U0(){const e=[],t=[],a=[],i=[],r=[];let s=0;const d=(l,v,h,p,m,f)=>{const b=[v[0]-l[0],v[1]-l[1],v[2]-l[2]],y=[h[0]-l[0],h[1]-l[1],h[2]-l[2]];let z=[b[1]*y[2]-b[2]*y[1],b[2]*y[0]-b[0]*y[2],b[0]*y[1]-b[1]*y[0]];z[0]*f[0]+z[1]*f[1]+z[2]*f[2]<0&&([v,h]=[h,v],z=z.map(W=>-W));const I=Math.hypot(...z)||1;for(const W of[l,v,h])e.push(...W),t.push(z[0]/I,z[1]/I,z[2]/I),a.push(p.r,p.g,p.b),i.push(W[1]*j0),r.push(m);s++};return{tri:d,band:(l,v,h,p)=>{const m=l.length;for(let f=0;f<m;f++){const b=(f+1)%m,y=[(l[f][0]+v[b][0])/2,0,(l[f][2]+v[b][2])/2];d(l[f],l[b],v[b],h,p,y),d(l[f],v[b],v[f],h,p,y)}},ring:(l,v,h,p,m,f)=>Array.from({length:l},(b,y)=>{const z=p+y/l*Math.PI*2,I=v*(1+(f()-.5)*m);return[Math.cos(z)*I,h,Math.sin(z)*I]}),fan:(l,v,h,p)=>{const m=l.length;for(let f=0;f<m;f++)d(l[f],l[(f+1)%m],v,h,p,[v[0]-l[f][0],v[1]-l[f][1],v[2]-l[f][2]])},finish:()=>{const l=new Ye;return l.setAttribute("position",new Wt(new Float32Array(e),3)),l.setAttribute("normal",new Wt(new Float32Array(t),3)),l.setAttribute("color",new Wt(new Float32Array(a),3)),l.setAttribute("height",new Wt(new Float32Array(i),1)),l.setAttribute("vid",new Wt(new Float32Array(r),1)),{geometry:l,triangles:s}},count:()=>s}}function B0(e,t,a){const i=Se(1e3+a*77+(t==="pine"?0:500)),r=new gt(Wn[a%Wn.length]),s=r.clone().multiplyScalar(1.08),d=new gt(Vn);if(t==="pine"){const n=[.34,.42,.29][a%3],c=[.74,.7,.8][a%3],g=e.ring(5,.035,0,0,0,i),u=e.ring(5,.022,c,0,0,i);e.band(g,u,d,a);const l=e.ring(8,n*.55,c+.01,.2,.25,i),v=e.ring(8,n,c+.07,.2,.3,i),h=e.ring(8,n*.62,c+.12+a*.01,.2,.25,i);e.fan(l,[0,c-.03,0],r,a),e.band(l,v,r,a),e.band(v,h,s,a),e.fan(h,[0,c+.15+a*.01,0],s,a)}else{const n=[.07,.085,.06][a%3],c=[.5,.85,1,.7,.3],g=[.03,.2,.45,.72,.9],u=c.map((l,v)=>e.ring(6,n*l*(1+(a-1)*.06),g[v],v*.3+a,.18,i));e.fan(u[0],[0,0,0],d,a);for(let l=0;l<u.length-1;l++)e.band(u[l],u[l+1],l<1?d:r,a);e.fan(u[u.length-1],[0,1,0],s,a)}}function G0(e,t){const a=U0(),i=Number.isInteger(t)?[t]:[0,1,2];for(const d of i)B0(a,e,d);const{geometry:r,triangles:s}=a.finish();return i.length===1&&r.deleteAttribute("vid"),{geometry:r,triangles:s/i.length}}function V0(e,t=po()){const a=Lo(t),i=[];let r=0;for(const[s,d]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const n=e.filter(f=>(f.species==="cypress"?"cypress":"pine")===s&&(f.variant??0)%3===d);if(!n.length)continue;const{geometry:c,triangles:g}=G0(s,d),u=new Xs(c,a,n.length),l=new so,v=new xa,h=new Ce,p=new Ce,m=new Ce(0,1,0);n.forEach((f,b)=>{const y=Math.max(1,f.height_m||10);v.setFromAxisAngle(m,f.rot??b*2.399963),l.compose(p.set(f.x,f.y,f.z),v,h.set(y,y,y)),u.setMatrixAt(b,l)}),u.instanceMatrix.needsUpdate=!0,u.frustumCulled=!1,u.name=`trees-${s}-${d}`,i.push(u),r+=g*n.length}return{meshes:i,triangles:r}}const me={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},qo={pine:0,cypress:1,bush:2,bark:3},Q0=`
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
}`,K0=`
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
}`;function Z0(e=po(),t=.17){const a=e0.flat().map(i=>new gt(i));return new Wo({uniforms:{...e,uRamp:{value:a},uInk:{value:new gt(o0)},uPaper:{value:new gt(an)}},defines:{PUSH:t.toFixed(3)},vertexShader:Q0,fragmentShader:K0,side:Co,transparent:!0,depthWrite:!0,depthTest:!0})}const le=(e,t,a=1)=>[e[0]+t[0]*a,e[1]+t[1]*a,e[2]+t[2]*a],Un=(e,t,a)=>e.map((i,r)=>i+(t[r]-i)*a),ge=e=>{const t=Math.hypot(...e)||1;return e.map(a=>a/t)};function Qn(e,t){return a=>{let i=0;for(const{c:r,r:s}of e){const d=Math.hypot((a[0]-r[0])/s[0],(a[1]-r[1])/s[1],(a[2]-r[2])/s[2]);i+=Math.exp(-(d-1)*Math.min(s[0],s[1],s[2])/t)}return-Math.log(Math.max(i,1e-300))*t}}function Mn(e,t,a,i){let r=0,s=i;if(e(le(t,a,s))<0)return le(t,a,s);const d=24;for(let n=d-1;n>=0;n--){const c=i*n/d;if(e(le(t,a,c))<0){r=c;break}s=c}for(let n=0;n<10;n++){const c=(r+s)/2;e(le(t,a,c))<0?r=c:s=c}return le(t,a,(r+s)/2)}const _s=(e,t,a=.004)=>ge([0,1,2].map(i=>{const r=[...t],s=[...t];return r[i]+=a,s[i]-=a,e(r)-e(s)}));function Kn(){const e=Object.fromEntries(Object.values(me).map(n=>[n,{pos:[],nor:[],card:[],tone:[],idx:[]}])),t=(n,c,g,u,l)=>(n.pos.push(...c),n.nor.push(...g),n.card.push(...u),n.tone.push(...l),n.pos.length/3-1);return{card:(n,c,g,u,l,v,h)=>{const p=e[n],m=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([f,b])=>t(p,c,g,[f,b,u,n],[l,v,h]));p.idx.push(m[0],m[1],m[2],m[0],m[2],m[3])},limb:(n,c,g)=>{for(const u of[me.limbInk,me.limb]){const l=e[u];let v=0,h=null;n.forEach(({p,r:m},f)=>{f&&(v+=Math.hypot(...le(p,n[f-1].p,-1)));const b=ge(le(n[Math.min(f+1,n.length-1)].p,n[Math.max(f-1,0)].p,-1)),y=[-1,1].map(z=>t(l,p,b,[z,v*40,m,u],[c,g,qo.bark]));h&&l.idx.push(h[0],h[1],y[1],h[0],y[1],y[0]),h=y})}},twig:(n,c)=>{const g=e[me.twig];let u=null;n.forEach(({p:l,r:v},h)=>{const p=ge(le(n[Math.min(h+1,n.length-1)].p,n[Math.max(h-1,0)].p,-1)),m=[-1,1].map(f=>t(g,l,p,[f,0,v,me.twig],[1-h/(n.length-1),c,qo.bark]));u&&g.idx.push(u[0],u[1],m[1],u[0],m[1],m[0]),u=m})},body:(n,c,g,u)=>{const l=e[me.body],v=n.map(({p:h,n:p})=>t(l,h,p,[0,0,.01,me.body],[g(h,p),0,u]));for(const h of c)l.idx.push(v[h[0]],v[h[1]],v[h[2]])},finish:()=>{const n=[me.limbInk,me.ink,me.limb,me.body,me.wash,me.twig,me.mark].map(v=>e[v]),c=new Ye,g=v=>new Float32Array(n.flatMap(h=>h[v]));c.setAttribute("position",new Wt(g("pos"),3)),c.setAttribute("normal",new Wt(g("nor"),3)),c.setAttribute("aCard",new Wt(g("card"),4)),c.setAttribute("aTone",new Wt(g("tone"),3));const u=[];let l=0;for(const v of n){for(const h of v.idx)u.push(l+h);l+=v.pos.length/3}return c.setIndex(u),c.userData.triangles=u.length/3,c.userData.height=1,c}}}function Zn(e,t,a){const[i,r]=t.net,s=[],d=[],n=t.flat??1;for(let u=0;u<=i;u++)for(let l=0;l<r;l++){const v=u/i,h=l/r*6.283,p=Math.cos(v*Math.PI),m=Math.sin(v*Math.PI)*n+1e-4,f=t.axis?Mn(t.field,[0,t.axis[1]+(t.axis[0]-t.axis[1])*v,0],[Math.cos(h),0,Math.sin(h)],.2):Mn(t.field,t.centre,ge([Math.cos(h)*m,p,Math.sin(h)*m]),t.reach),b=_s(t.field,f);if(s.push({p:le(f,b,-(t.inset??.75)*t.size),n:b}),u){const y=(u-1)*r,z=u*r,I=(l+1)%r;d.push([y+l,z+l,z+I],[y+l,z+I,y+I])}}e.body(s,d,t.tone,t.species);const c=t.tries??5e3,g=[];for(let u=0;u<c;u++){const l=1-2*a(),v=a()*6.283,h=Math.sqrt(1-l*l),p=t.axis?ge([Math.cos(v),.25,Math.sin(v)]):ge([Math.cos(v)*h*(t.flat??1),l,Math.sin(v)*h*(t.flat??1)]),m=Mn(t.field,t.axis?[0,t.axis[0]+(t.axis[1]-t.axis[0])*(u?a():1),0]:t.centre,p,t.axis?.2:t.reach),f=t.size*(.65+.8*a()*a()+.15*a())*(t.taper?t.taper(m):1);if(g.some(y=>Math.hypot(y.p[0]-m[0],y.p[1]-m[1],y.p[2]-m[2])<(y.r+f)*.5*t.gap))continue;const b=_s(t.field,m);g.push({p:le(m,b,-(t.sink??0)),r:f,n:b,seed:a()})}for(const u of g){const l=t.tone(u.p,u.n);e.card(me.ink,u.p,u.n,u.r,l,u.seed,t.species),e.card(me.wash,u.p,u.n,u.r,l,u.seed,t.species)}if(t.marks)for(const u of g){const l=t.tone(u.p,u.n);a()>t.marks(l,u.p)||e.card(me.mark,le(u.p,[a()-.5,a()-.5,a()-.5],u.r),u.n,u.r*(.25+.4*a()),l,a(),t.species)}return g.length}const Is=(e,t,a,i,r,s)=>Array.from({length:s+1},(d,n)=>{const c=n/s;return{p:[0,1,2].map(g=>(1-c)*(1-c)*e[g]+2*(1-c)*c*t[g]+c*c*a[g]),r:i+(r-i)*c}}),Ts=(e,t,a)=>{const i=Math.cos(a),r=Math.sin(a),s=(t[0]*e[0]+t[1]*e[1]+t[2]*e[2])*(1-i);return[e[0]*i+(t[1]*e[2]-t[2]*e[1])*r+t[0]*s,e[1]*i+(t[2]*e[0]-t[0]*e[2])*r+t[1]*s,e[2]*i+(t[0]*e[1]-t[1]*e[0])*r+t[2]*s]},Uo=(e,t)=>[Math.cos(e)*Math.cos(t),Math.sin(t),Math.sin(e)*Math.cos(t)];function Bo(e,t,a,i,r,s,d=[0,0,0]){const n=.36*Math.hypot(...le(a,e,-1)),c=le(e,t,n),g=le(a,i,-n);return{r0:r,r1:s,at:u=>{const l=1-u,v=Math.sin(u*6.283)*(1-.4*u);return[0,1,2].map(h=>l*l*l*e[h]+3*l*l*u*c[h]+3*l*u*u*g[h]+u*u*u*a[h]+v*d[h])},along:u=>{const l=1-u;return ge([0,1,2].map(v=>l*l*(c[v]-e[v])+2*l*u*(g[v]-c[v])+u*u*(a[v]-g[v])))},r:u=>r+(s-r)*u}}const kn=(e,t)=>Array.from({length:t+1},(a,i)=>({p:e.at(i/t),r:e.r(i/t)}));function X0({R:e,lean:t,foot:a,inside:i,seed:r,rnd:s}){const d=[],n=m=>1+m*(2*s()-1),c=m=>{const f=s()*6.283;return[Math.cos(f)*m,.6*(s()-.5)*m,Math.sin(f)*m]},g=(m,f,b,y)=>{const z={order:m,from:f,t:b,wood:y};return d.push(z),z},u=s()*6.283,l=r%2===1,v=l?[u,u+Math.PI]:[u];for(const[m,f]of v.entries()){const b=[t+Math.cos(f)*e*(l?.36:.16),.775,Math.sin(f)*e*(l?.36:.16)],y=l?[Math.cos(f)*.045,-.03,Math.sin(f)*.045]:[0,-.03,0],z=g(0,null,0,Bo(y,Uo(f+2.2,1.45),b,Uo(f,1),l?.0225:.028,.0075,c(.022))),I=l?4:6;let W=f+(l?.5*(s()-.5):s()*6.283);for(let B=0;B<I;B++){const G=B/(I-1),A=.64+.025*m+(l?.23:.24)*G+.014*s(),T=z.wood.at(A),L=Math.sqrt(1-G),rt=e*(.42+.36*L)*n(.08),q=[t+Math.cos(W)*rt+(l?T[0]-t:0)*.55,0,Math.sin(W)*rt+(l?T[2]:0)*.55],Q=Math.hypot(q[0]-t,q[2]),ct=Math.min(1,e*.8/Q);q[0]=t+(q[0]-t)*ct,q[2]*=ct,q[1]=a(q[0],q[2])-.004;const yt=Math.atan2(q[2]-T[2],q[0]-T[0]),mt=z.wood.r(A),Et=g(1,z,A,Bo(T,Uo(yt+.5*(s()-.5),.72+.25*G),q,Uo(yt+.5*(s()-.5),.15+.35*G),mt*(.86-.12*G),.0042,c(.02*Math.hypot(...le(q,T,-1)))));h(Et,B<2?5:4),W+=2.44*n(.12)}h(z,3,.9)}function h(m,f,b=.4){let y=s()<.5?-1:1;for(let z=0;z<f;z++,y=-y){const I=b+(.97-b)*(z+.25*s())/(f-.4),W=m.wood.at(I),B=m.wood.along(I),G=ge(Ts([B[0],0,B[2]],[0,1,0],y*.72*n(.2))),A=e*(.34-.14*I)*n(.18),T=le(W,G,A);T[1]=a(T[0],T[2])+.012;const L=ge([G[0],.55,G[2]]),rt=i(T),q=g(2,m,I,Bo(W,ge(Un(B,L,.55)),rt,ge(le(ge(le(rt,W,-1)),[0,.35,0])),Math.min(m.wood.r(I)*.72,.0075),.002));p(q,4)}}function p(m,f,b=.38){let y=s()<.5?-1:1;for(let z=0;z<f;z++,y=-y){const I=b+(1-b)*z/(f-.6),W=m.wood.at(I),B=m.wood.along(I),G=ge(Ts([B[0],0,B[2]],[0,1,0],y*.6*n(.3))),A=i(le(W,[G[0],1*n(.3),G[2]],.062*n(.3)));g(3,m,I,Bo(W,ge(Un(B,ge(le(A,W,-1)),.6)),A,ge(le(ge(le(A,W,-1)),[0,.3,0])),Math.min(m.wood.r(I)*.7,.0018),6e-4))}}return d}function J0(e=0,t=0){const a=t>0,i=t>1,r=Se(4242+e*101),s=Kn(),d=.44+.04*r(),n=.8,c=.03*(r()-.5),g=[{c:[c,n,0],r:[d*.72,.07,d*.72]}],u=8,l=r()*6.283;for(let A=0;A<u;A++){const T=l+(A+.35*(r()-.5))/u*6.283,L=d*(.58+.12*r());g.push({c:[c+Math.cos(T)*L,n-.018-.025*r(),Math.sin(T)*L],r:[d*.33,.04+.018*r(),d*.33]})}for(let A=0;A<4;A++){const T=l+A*1.7+r(),L=d*.38*r();g.push({c:[c+Math.cos(T)*L,n+.056,Math.sin(T)*L],r:[d*.32,.052,d*.34]})}const v=Qn(g,.014),h=[c,n+.02,0],p=(A,T)=>n-.012-.062*Math.pow(Math.hypot(A-c,T)/d,2),m=A=>p(A[0],A[2])+.012*Math.sin(A[0]*23+e)*Math.sin(A[2]*21+2*e)-A[1],f=A=>{const T=v(A),L=m(A),rt=Math.max(0,.03-Math.abs(T-L))/.03;return Math.max(T,L)+rt*rt*.0075},b=A=>Math.sin(A[0]*15+e*2+3*A[2])*Math.sin(A[2]*13+e+4*A[1])+.6*Math.sin(A[0]*31+1)*Math.sin(A[2]*34+9*A[1]+e);Zn(s,{field:f,centre:h,reach:.6,size:i?.095:a?.044:.031,sink:i?.03:a?.012:0,gap:i?1.2:a?1.05:.95,net:i?[4,8]:a?[6,10]:[10,20],tone:(A,T)=>{const L=Math.max(0,(A[1]-p(A[0],A[2])+.02)/(n+.15-p(A[0],A[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(L,.8)+.08*T[1]+.17*b(A)))},species:qo.pine,tries:i?500:a?1500:5e3,flat:3,marks:a?null:A=>.3-.2*A},r);const z=A=>{let T=[A[0],Math.min(A[1],n+.055),A[2]];for(let L=0;L<14&&f(T)>-.01;L++)T=Un(T,[c,n+.01,0],.07);return T},I=Se(9001+e*37),W=[[9,7,4,3],[6,5,3,0],[3,2,0,0]][t],B=X0({R:d,lean:c,foot:p,inside:z,seed:e,rnd:I}),G=new Map(B.filter(A=>A.order===2).map(A=>{let T=0;for(;T<1&&A.wood.at(T)[1]<p(A.wood.at(T)[0],A.wood.at(T)[2])-.004;)T+=.05;return[A,Math.min(1,T)]}));for(const A of B){const{order:T,wood:L,from:rt}=A,q=W[T],Q=L.r0*977%1;if(q){if(T<3&&s.limb(kn(L,q),T?.54:.58,Q),!a&&T===2&&G.get(A)<.95){const ct=G.get(A);s.twig(kn({at:yt=>L.at(ct+(1-ct)*yt),r:yt=>.0024-.0017*yt},q),Q)}T===3&&rt.order===2&&s.twig(kn(L,q),Q)}}return s.finish()}function Y0(e=0,t=0){const a=t>0,i=t>1,r=Se(777+e*53),s=Kn(),d=.056+.01*r(),n=[];for(let u=0;u<9;u++){const l=u/8,v=d*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*l,.55)),.8),h=r()*6.283;n.push({c:[Math.cos(h)*v*.14,.1+.8*l,Math.sin(h)*v*.14],r:[v,.1,v]})}const c=Qn(n,.008);return Zn(s,{field:c,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:i?.075:a?.05:.033,taper:u=>1-.62*Math.max(0,(u[1]-.55)/.45),gap:i?.95:a?.74:.72,net:i?[5,5]:a?[7,6]:[14,9],inset:a?.05:.35,tone:(u,l)=>Math.max(0,Math.min(1,.3+.3*u[1]+.2*(l[1]+.2)+.12*Math.sin(u[1]*37+Math.atan2(u[2],u[0])*3))),species:qo.cypress,tries:a?500:3e3,marks:()=>a?0:.12},r),s.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,r()),s.finish()}function Io(e=0,t=!1,a=!1){const i=Se(1777+e*71+(t?13:0)),r=Kn(),s=t?.42:0,d=1-s,n=t?.27:.5,c=[],g=t?7:6,u=i()*6.283;c.push({c:[0,s+d*.45,0],r:[n*.42,d*.36,n*.42]});for(let h=0;h<g;h++){const p=u+h*2.4,m=n*(.52+.22*i()),f=s+d*(.2+.42*i());c.push({c:[Math.cos(p)*m,f,Math.sin(p)*m],r:[n*(.2+.12*i()),d*(.13+.08*i()),n*(.2+.12*i())]})}c.push({c:[n*.2*(i()-.5),s+d*.82,0],r:[n*.18,d*.15,n*.18]});const l=Qn(c,.012),v=(h,p)=>Math.max(0,Math.min(1,.18+.62*(h[1]-s)/d+.26*p[1]));if(Zn(r,{field:l,centre:[0,s+d*.45,0],reach:1.1,size:(t?.075:.12)*(a?1.75:1),gap:a?1.1:.95,net:a?[4,6]:[8,12],tone:v,species:qo.bush,tries:a?300:1800},i),t)for(let h=0;h<(a?1:4);h++){const p=u+h*1.6,m=[.01,.3,0];r.limb(h?Is(m,[Math.cos(p)*.09,.36,Math.sin(p)*.09],[Math.cos(p)*.15,s+d*.3,Math.sin(p)*.15],.012,.004,4):Is([0,-.03,0],[.015,.15,0],[0,s+d*.4,0],.018,.009,4),.55,i())}return r.finish()}const To=1200,ue=(e,t,a=0)=>{let i=Math.imul(e|0,374761393)+Math.imul(t|0,668265263)+Math.imul(a|0,2147483647)|0;return i=Math.imul(i^i>>>13,1274126177),((i^i>>>16)>>>0)/4294967296};function tr(e){const t=[...e].sort((s,d)=>s[0]-d[0]||s[1]-d[1]),a=(s,d,n)=>(d[0]-s[0])*(n[1]-s[1])-(d[1]-s[1])*(n[0]-s[0]),i=[],r=[];for(const s of t){for(;i.length>=2&&a(i[i.length-2],i[i.length-1],s)<=0;)i.pop();i.push(s)}for(const s of t.reverse()){for(;r.length>=2&&a(r[r.length-2],r[r.length-1],s)<=0;)r.pop();r.push(s)}return i.slice(0,-1).concat(r.slice(0,-1))}function zn(e,t,a){let i=!0,r=1/0;for(let s=0;s<e.length;s++){const d=e[s],n=e[(s+1)%e.length],c=n[0]-d[0],g=n[1]-d[1];c*(a-d[1])-g*(t-d[0])<0&&(i=!1);const u=Math.max(0,Math.min(1,((t-d[0])*c+(a-d[1])*g)/(c*c+g*g||1)));r=Math.min(r,Math.hypot(t-d[0]-u*c,a-d[1]-u*g))}return i?-r:r}const Fs=(e,t,a)=>{const i=Math.floor(e),r=Math.floor(t);let s=e-i,d=t-r;s=s*s*(3-2*s),d=d*d*(3-2*d);const n=ue(i,r,a),c=ue(i+1,r,a),g=ue(i,r+1,a),u=ue(i+1,r+1,a);return n+(c-n)*s+(g-n)*d+(n-c-g+u)*s*d},co=160;function er(e,t,a={}){if(e.length<3)return[];const i=a.reach??To,r=tr(e);let s=1/0,d=-1/0,n=1/0,c=-1/0;for(const[b,y]of r)s=Math.min(s,b),d=Math.max(d,b),n=Math.min(n,y),c=Math.max(c,y);const g=Fo.map(b=>new gt(b)),u=Po.map(b=>new gt(b)),l=a.field??null,v=l?(b,y)=>l.at(b,y):(b,y)=>zn(r,b,y);let h=0,p=0;for(const[b,y]of r)h+=b/r.length,p+=y/r.length;const m=[],f=co/2;for(let b=Math.floor((s-i)/co);b<=Math.ceil((d+i)/co);b++)for(let y=Math.floor((n-i)/co);y<=Math.ceil((c+i)/co);y++){const z=(b+.5)*co,I=(y+.5)*co,W=l?v(z,I)-f*1.42:zn(r,z,I);if(W<-f*1.5||W>i+f*1.5)continue;const B=Math.atan2(I-p,z-h)+(ue(b,y,18)-.5)*1.3,G=W<200?B:ue(b,y,4)*Math.PI,A=Math.cos(G),T=Math.sin(G),L=30+10*ue(b,y,12),rt=50+30*ue(b,y,13),q=ue(b,y,14)*L,Q=ue(b,y,15)*rt,ct=f*1.42;for(let yt=Math.floor((-ct-q)/L);yt*L+q<=ct;yt++){const mt=yt*L+q;for(const Et of[-1,1]){let Rt=-ct,Tt=0;for(;Rt<ct;){Tt++;const Z=b*7919+y*104729+yt*31+Et*17,ot=8+6*ue(Z,Tt,5),J=9+4*ue(Z,Tt,6),ht=Rt+ot/2;Rt+=ot+(ue(Z,Tt,16)<.25?.8+2.5*ue(Z,Tt,17):.15);const pt=((ht-Q)%rt+rt)%rt;if(pt<3.5+ot/2||pt>rt-3.5-ot/2)continue;const Mt=mt+Et*(2.6+J/2),_t=z+A*ht-T*Mt,xt=I+T*ht+A*Mt,zt=ot/2,qt=J/2,Ut=[[-zt,-qt],[zt,-qt],[zt,qt],[-zt,qt]].map(([Ft,Gt])=>[_t+A*Ft-T*Gt,xt+T*Ft+A*Gt]);if(Ut.some(([Ft,Gt])=>Math.abs(Ft-z)>f-2||Math.abs(Gt-I)>f-2))continue;const te=v(_t,xt),ee=l?3+Math.max(ot,J)/2:14;if(te<ee||te>i)continue;if(l){const Ft=zn(r,_t,xt);if(Ft<0&&(te<26||Ft<-160))continue}const Ct=te/i,M=.7*Fs(_t/260,xt/260,21)+.3*Fs(_t/90,xt/90,22),D=.38+.42*Ct;if(M<(Ct<.15?D*(Ct/.15)**2:D)||ue(Z,Tt,3)<.06+.25*Ct||a.keepOut&&(a.keepOut(_t,xt)||Ut.some(([Ft,Gt])=>a.keepOut(Ft,Gt))))continue;const K=t(_t,xt);if(K===null||!Number.isFinite(K))continue;const at=or(_t,xt,K,A,T,ot,J,ue(Z,Tt,7),ue(Z,Tt,8),ue(Z,Tt,9),ue(Z,Tt,10),ue(Z,Tt,11),g,u);at.d=te,m.push(at)}}}}return m}function or(e,t,a,i,r,s,d,n,c,g,u,l,v,h){const p=3.2*(1+Math.floor(n*2.4)),m=2.4+1.2*c,f=v[Math.floor(g*v.length)],b=h[Math.floor(u*h.length)].clone().multiplyScalar(.94+.1*l),y=(J,ht,pt)=>[e+i*J-r*ht,a+pt,t+r*J+i*ht],z=[],I=[],W=[],B=[],G=[],A=[],T=(J,ht,pt,Mt,_t,xt=[[0,0],[0,0],[0,0]])=>{const zt=[ht[0]-J[0],ht[1]-J[1],ht[2]-J[2]],qt=[pt[0]-J[0],pt[1]-J[1],pt[2]-J[2]];let Ut=[zt[1]*qt[2]-zt[2]*qt[1],zt[2]*qt[0]-zt[0]*qt[2],zt[0]*qt[1]-zt[1]*qt[0]];const te=(J[0]+ht[0]+pt[0])/3-e,ee=(J[2]+ht[2]+pt[2])/3-t;Ut[0]*te+Ut[2]*ee+Ut[1]*4<0&&([ht,pt]=[pt,ht],xt=[xt[0],xt[2],xt[1]],Ut=Ut.map(M=>-M));const Ct=Math.hypot(...Ut)||1;[J,ht,pt].forEach((M,D)=>{z.push(...M),I.push(Ut[0]/Ct,Ut[1]/Ct,Ut[2]/Ct),W.push(Mt.r,Mt.g,Mt.b),B.push(Math.max(0,M[1]-a)),G.push(_t),A.push(...xt[D])})},L=s/2,rt=d/2,q=.4,Q=[[-L,-rt],[L,-rt],[L,rt],[-L,rt]];for(let J=0;J<4;J++){const[ht,pt]=[Q[J],Q[(J+1)%4]];T(y(ht[0],ht[1],-1.5),y(pt[0],pt[1],-1.5),y(pt[0],pt[1],p),f,St.outline,[[0,0],[1,0],[1,1]]),T(y(ht[0],ht[1],-1.5),y(pt[0],pt[1],p),y(ht[0],ht[1],p),f,St.outline,[[0,0],[1,1],[0,1]])}const ct=y(-L+rt,0,p+m),yt=y(L-rt,0,p+m),mt=[y(-L-q,-rt-q,p-.1),y(L+q,-rt-q,p-.1),y(L+q,rt+q,p-.1),y(-L-q,rt+q,p-.1)],Et=b.clone().multiplyScalar(.95),Rt=[[0,0],[1,0],[1,1]],Tt=[[0,0],[1,1],[0,1]],Z=[[1,0],[0,1],[0,0]];T(mt[0],mt[1],yt,b,St.outline,Rt),T(mt[0],yt,ct,b,St.outline,Tt),T(mt[2],mt[3],ct,Et,St.outline,Rt),T(mt[2],ct,yt,Et,St.outline,Tt),T(mt[1],mt[2],yt,Et,St.outlineTri,Z),T(mt[3],mt[0],ct,b,St.outlineTri,Z);const ot=z.length/3;return{positions:new Float32Array(z),normals:new Float32Array(I),colors:new Float32Array(W),heights:new Float32Array(B),shades:new Float32Array(ot),mats:new Float32Array(G),ruvs:new Float32Array(A),triangles:ot/3,cx:e,cz:t}}const nr=8,An=new WeakMap;function sr(e){return e?Array.isArray(e)?[e]:e.type==="Polygon"?e.coordinates:e.type==="MultiPolygon"?e.coordinates.flat():[]:[]}function ar(e,t,a,i){let r=1/0,s=-1/0;for(const n of i)for(const c of n)r=Math.min(r,c[1]),s=Math.max(s,c[1]);r=Math.max(0,Math.floor(r)),s=Math.min(a-1,Math.ceil(s));const d=[];for(let n=r;n<=s;n++){const c=n+.5;d.length=0;for(const g of i)for(let u=0,l=g.length;u<l;u++){const v=g[u],h=g[(u+1)%l];v[1]<=c!=h[1]<=c&&d.push(v[0]+(c-v[1])/(h[1]-v[1])*(h[0]-v[0]))}d.sort((g,u)=>g-u);for(let g=0;g+1<d.length;g+=2){const u=Math.max(0,Math.round(d[g])),l=Math.min(t-1,Math.round(d[g+1])-1);for(let v=u;v<=l;v++)e[n*t+v]=1}}for(const n of i)for(const c of n){const g=Math.floor(c[0]),u=Math.floor(c[1]);g>=0&&u>=0&&g<t&&u<a&&(e[u*t+g]=1)}}function Ps(e,t,a,i,r){let s=0;i[0]=0,r[0]=-1/0,r[1]=1/0;for(let d=1;d<t;d++){let n=(e[d]+d*d-(e[i[s]]+i[s]*i[s]))/(2*d-2*i[s]);for(;n<=r[s];)s--,n=(e[d]+d*d-(e[i[s]]+i[s]*i[s]))/(2*d-2*i[s]);s++,i[s]=d,r[s]=n,r[s+1]=1/0}s=0;for(let d=0;d<t;d++){for(;r[s+1]<d;)s++;a[d]=(d-i[s])*(d-i[s])+e[i[s]]}}function ia(e,t={}){const a=e.lots??e;if(An.has(a))return An.get(a);const i=t.pad??1500,[r,s]=e.origin,d=111320*Math.cos(s*Math.PI/180),n=110574,c=q=>[(q[0]-r)*d,-(q[1]-s)*n],g=[];for(const q of e.lots??[])g.push([q.polygon.map(c)]);for(const q of e.landmarks??[])q.polygon&&g.push(sr(q.polygon).map(Q=>Q.map(c)));for(const q of["street","squares","gardens","yard_gardens"]){const Q=e[q];if(!Q)continue;const ct=Q.type==="Polygon"?[Q.coordinates]:Q.type==="MultiPolygon"?Q.coordinates:[];for(const yt of ct)g.push(yt.map(mt=>mt.map(c)))}let u=1/0,l=1/0,v=-1/0,h=-1/0;for(const q of g)for(const Q of q[0]??[])u=Math.min(u,Q[0]),l=Math.min(l,Q[1]),v=Math.max(v,Q[0]),h=Math.max(h,Q[1]);Number.isFinite(u)||(u=-250,l=-250,v=250,h=250);const p=nr;u=Math.floor((u-i)/p)*p,l=Math.floor((l-i)/p)*p;const m=Math.ceil((v+i-u)/p)+1,f=Math.ceil((h+i-l)/p)+1,b=new Uint8Array(m*f);for(const q of g)ar(b,m,f,q.map(Q=>Q.map(ct=>[(ct[0]-u)/p,(ct[1]-l)/p])));const y=1e12,z=Math.max(m,f),I=new Float64Array(z),W=new Float64Array(z),B=new Int32Array(z),G=new Float64Array(z+1),A=new Float64Array(m*f);for(let q=0;q<m*f;q++)A[q]=b[q]?0:y;for(let q=0;q<m;q++){for(let Q=0;Q<f;Q++)I[Q]=A[Q*m+q];Ps(I,f,W,B,G);for(let Q=0;Q<f;Q++)A[Q*m+q]=W[Q]}for(let q=0;q<f;q++){for(let Q=0;Q<m;Q++)I[Q]=A[q*m+Q];Ps(I,m,W,B,G);for(let Q=0;Q<m;Q++)A[q*m+Q]=W[Q]}const T=new Float32Array(m*f);for(let q=0;q<m*f;q++)T[q]=Math.sqrt(A[q])*p;const L=(q,Q)=>{const ct=(q-u)/p-.5,yt=(Q-l)/p-.5,mt=Math.floor(ct),Et=Math.floor(yt);if(mt<0||Et<0||mt>=m-1||Et>=f-1)return i*2;const Rt=ct-mt,Tt=yt-Et,Z=Et*m+mt;return(T[Z]*(1-Rt)+T[Z+1]*Rt)*(1-Tt)+(T[Z+m]*(1-Rt)+T[Z+m+1]*Rt)*Tt},rt={x0:u,z0:l,cell:p,w:m,h:f,dist:T,at:L,inside:(q,Q)=>L(q,Q)<p*.5,toLngLat:(q,Q)=>[r+q/d,s-Q/n]};return An.set(a,rt),rt}const rr=100,ir=72,lr=40,Sn=70,cr=600,fr=300,En=800,hr=170,ur=12,Rs=65,dr=120,Ls={pine:[3,3,1],cypress:[1,1,1]},pr=.26,mr=510,_n=260,la=6,gr=.5,qs=30,Cs=e=>e<0?0:e>1?1:e;function vr(e,t,a=.56){let i=e;const r=i[0],s=i[i.length-1];r[0]===s[0]&&r[1]===s[1]&&(i=i.slice(0,-1));const d=i.length,n=i.map(t),c=[{polygon:e,shared:[]}];if(d<4||d>8)return c;let g=0;for(let b=0;b<d;b++){const y=n[b],z=n[(b+1)%d],I=n[(b+2)%d],W=Math.sign((z[0]-y[0])*(I[1]-z[1])-(z[1]-y[1])*(I[0]-z[0]));if(W&&g&&W!==g)return c;g=g||W}const u=n.reduce((b,y)=>[b[0]+y[0]/d,b[1]+y[1]/d],[0,0]);let l=1/0,v=0;for(let b=0;b<d;b++){const y=n[b],z=n[(b+1)%d],I=Math.hypot(z[0]-y[0],z[1]-y[1])||1,W=Math.abs((z[0]-y[0])*(u[1]-y[1])-(z[1]-y[1])*(u[0]-y[0]))/I;l=Math.min(l,W),v=Math.max(v,W)}if(l<20)return c;const h=i.reduce((b,y)=>[b[0]+y[0]/d,b[1]+y[1]/d],[0,0]),p=i.map(b=>[h[0]+(b[0]-h[0])*a,h[1]+(b[1]-h[1])*a]),m=i.map((b,y)=>({polygon:[b,i[(y+1)%d],p[(y+1)%d],p[y]],shared:[1,3]})),f=.41*((1-a)*v)/2;return[{polygon:p,shared:[],core:!0,lift:Math.max(1,Math.ceil(f/3.2))},...m].map(b=>({...b,lift:b.lift??Math.max(1,Math.ceil(f/3.2))}))}function Go(e,t=null){let a=0;for(const h of e)a+=h.triangles*3;const i=new Float32Array(a*3),r=new Int8Array(a*3),s=new Uint8Array(a*3),d=new Float32Array(a),n=new Uint8Array(a),c=new Uint8Array(a),g=new Int16Array(a*2),u=t?new Uint16Array(a):null;let l=0;e.forEach((h,p)=>{const m=h.triangles*3;i.set(h.positions,l*3),d.set(h.heights,l);for(let f=0;f<m*3;f++)r[l*3+f]=Math.round(h.normals[f]*127),s[l*3+f]=Math.round(Cs(h.colors[f])*255);for(let f=0;f<m;f++)n[l+f]=Math.round(Cs(h.shades[f])*255),c[l+f]=h.mats[f],g[(l+f)*2]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[f*2]*Ro))),g[(l+f)*2+1]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[f*2+1]*Ro))),u&&(u[l+f]=t[p]);l+=m});const v=new Ye;return v.setAttribute("position",new Wt(i,3)),v.setAttribute("normal",new Wt(r,3,!0)),v.setAttribute("color",new Wt(s,3,!0)),v.setAttribute("height",new Wt(d,1)),v.setAttribute("shade",new Wt(n,1,!0)),v.setAttribute("mat",new Wt(c,1)),v.setAttribute("ruv",new Wt(g,2)),u&&v.setAttribute("hid",new Wt(u,1)),v.userData.triangles=a/3,v}const Ws=e=>{let t=0;for(const r of e)t+=r.edges.length;const a=new Float32Array(t*7);let i=0;for(const r of e)for(const s of r.edges)a[i++]=s[0],a[i++]=s[1],a[i++]=s[2],a[i++]=s[3],a[i++]=s[4],a[i++]=s[5],a[i++]=Nn[s[6]]??.5;return a};function Ns(e,t,a,i=22){const s=[],d=[],n=l=>l[0]>a[0]-500&&l[0]<a[2]+500&&l[1]>a[1]-500&&l[1]<a[3]+500;for(const l of e?.features??[]){const v=l.geometry;if(!v)continue;const h=l.properties?.kind,p=v.type==="Polygon"?[v.coordinates]:v.type==="MultiPolygon"?v.coordinates:[],m=v.type==="LineString"?[v.coordinates]:v.type==="MultiLineString"?v.coordinates:[];if(h==="area")for(const f of p)for(const b of f){const y=b.map(t);y.some(n)&&s.push(y)}for(const f of h==="river"?m:[]){const b=f.map(t);if(b.some(n))for(let y=1;y<b.length;y++)d.push([b[y-1],b[y],i+8])}}for(const l of s)for(let v=0;v<l.length;v++)d.push([l[v],l[(v+1)%l.length],i]);if(!d.length)return null;const c=new Map;for(const l of d){const[v,h,p]=l;for(let m=Math.floor((Math.min(v[0],h[0])-p)/100);m<=Math.floor((Math.max(v[0],h[0])+p)/100);m++)for(let f=Math.floor((Math.min(v[1],h[1])-p)/100);f<=Math.floor((Math.max(v[1],h[1])+p)/100);f++){const b=`${m},${f}`;c.has(b)||c.set(b,[]),c.get(b).push(l)}}const g=s.map(l=>[Math.min(...l.map(v=>v[0])),Math.min(...l.map(v=>v[1])),Math.max(...l.map(v=>v[0])),Math.max(...l.map(v=>v[1]))]),u=(l,v)=>{let h=!1;for(let p=0;p<s.length;p++){const m=s[p],f=g[p];if(!(l<f[0]||l>f[2]||v<f[1]||v>f[3]))for(let b=0,y=m.length-1;b<m.length;y=b++)m[b][1]>v!=m[y][1]>v&&l<(m[y][0]-m[b][0])*(v-m[b][1])/(m[y][1]-m[b][1])+m[b][0]&&(h=!h)}return h};return(l,v)=>{for(const[h,p,m]of c.get(`${Math.floor(l/100)},${Math.floor(v/100)}`)??[]){const f=p[0]-h[0],b=p[1]-h[1],y=Math.max(0,Math.min(1,((l-h[0])*f+(v-h[1])*b)/(f*f+b*b||1)));if(Math.hypot(l-h[0]-y*f,v-h[1]-y*b)<m)return!0}return s.length>0&&u(l,v)}}const Vo=9,yr=["box","amphora","dolium","bowl"];function br(e,t,a=la){const i=e.sides,r={...e.pieces};let s=e.edges;if(i&&i.length){const n=[];for(let c=0;c<i.length;c+=Vo){const g=i[c+5],u=i[c+6];n.push(!(g||u)||(t[0]-i[c+7])*g+(t[2]-i[c+8])*u>-(gr+a))}if(n.some(c=>!c)){const c=(g,u,l)=>{const v=[];v.push(g.slice(0,i[u]));for(let h=0,p=0;h<i.length;h+=Vo,p++){const m=i[h+u],f=h+Vo<i.length?i[h+Vo+u]:l;n[p]&&v.push(g.slice(m,f))}return v};for(const[g,u]of yr.entries()){const l=e.pieces[u];if(!l?.length)continue;const v=c(l,g,l.length),h=new Array(v.reduce((m,f)=>m+f.length,0));let p=0;for(const m of v)for(const f of m)h[p++]=f;r[u]=h}s=c(e.edges,4,e.edges.length).flat()}}const d=e.pieces.eave;if(d?.length){const n=[];for(let c=0;c<d.length;c+=19){const g=t[0]-d[c+12],u=t[1]-d[c+13],l=t[2]-d[c+14],v=Math.hypot(d[c+4],d[c+6]),h=Math.hypot(d[c+8],d[c+10]),p=g*d[c+4]+u*d[c+5]+l*d[c+6]+a*v,m=g*d[c+8]+l*d[c+10]+a*h,f=y=>y>=0&&y<d.length&&d[y]===d[c]&&d[y+2]===d[c+2]&&Math.abs(Math.hypot(d[y+12]-d[c+12],d[y+13]-d[c+13],d[y+14]-d[c+14])-Ue)<.02,b=!f(c-19)||!f(c+19);if(p>-.3||m>-.3||b)for(let y=0;y<19;y++)n.push(d[c+y])}r.eave=n}return{pieces:r,edges:s}}function xr(e,t=()=>0,a={}){const[i,r]=e.origin,s=111320*Math.cos(r*Math.PI/180),d=110574,n=([S,j])=>[(S-i)*s,-(j-r)*d],c=t(i,r),g=(e.landmarks??[]).filter(S=>S.build==="hall"&&S.polygon?.length>=4).flatMap((S,j)=>{const P=Math.max(2,Math.round(S.height_m*.72/3.2)),X={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(j+1),hall:!0};return vr(S.polygon,n).map((U,O)=>({...X,id:O?`M${j+1}.${O}`:`M${j+1}`,polygon:U.polygon,shared:U.shared,floors:U.core||!U.lift?P:Math.max(2,P-U.lift),seed:X.seed+O*31,hallRing:S.polygon}))}),u=S=>{const j=S.polygon.map(O=>t(...O)),P=Math.min(...j),X=Math.max(...j),U=Math.max(P,X-.33*S.floors*3.2);return{y:U,podium:U-P}},l=[...e.lots??[],...g].map(S=>{const j=S.polygon.map(n),P=aa({...S,polygon:j}),X=S.hall?u(S):null;return{lot:{...S,polygon:j,front:S.front?n(S.front):void 0,balcony_at:S.balcony_at?n(S.balcony_at):void 0,...X&&X.podium>0?{podium:X.podium}:{}},groundY:(S.hall?X.y:S.court?Math.max(...S.polygon.map(U=>t(...U))):t(...S.front??S.polygon[0]))-c,shade:e.wall_shade?.[S.id],cx:P.cx,cz:P.cz,r:Math.max(...j.map(U=>Math.hypot(U[0]-P.cx,U[1]-P.cz)))}}),v=(S,j,P)=>{const X=l[S];return H0(X.lot,X.groundY,X.shade,Se(X.lot.seed??1),{detail:j,eaves:P})},h=a.uniforms??po(),p=new ao;p.name="street-scene";const m=new Uint8Array(Math.max(1,l.length)),f=new rs(m,m.length,1,is,wa);f.magFilter=f.minFilter=ls,f.needsUpdate=!0,h.uNearFlags.value=f;const b=new rs(Float32Array.from(l.length?l.map(S=>S.groundY):[0]),Math.max(1,l.length),1,is,Ma);b.magFilter=b.minFilter=ls,b.needsUpdate=!0,h.uGroundY.value=b;let y=0,z=0,I=0;const W=[],B=new ka,G=new za,A=new so,T=(S,j=!0,P=!1,X=!0)=>{A.multiplyMatrices(S,p.matrixWorld),B.setFromProjectionMatrix(A);for(const O of[...W,...Q,...Rt])G.copy(O.geometry.boundingSphere),G.radius+=5,O.visible=[0,1,2,3].every(lt=>B.planes[lt].distanceToPoint(G.center)>=-G.radius);for(const O of[...W,...Q])O.geometry.userData.shown===0&&(O.visible=!1);if(!j&&!P)for(const O of Rt)O.visible=!1;if(j)for(const O of Rt)O.userData.edge&&(O.visible=!1);const U=Rt.filter(O=>O.visible).length;if(P&&!j&&U>ur){if(!Z&&Tt.length&&(Z=new Xe(Go(Tt),q),Z.frustumCulled=!1,Z.name="far-roofs-all",p.add(Z)),Z){for(const O of Rt)O.visible=!1;Z.visible=!0}}else Z&&(Z.visible=!1);if(j||!X)for(const O of Q)O.visible=!1;ct&&(ct.visible=!j&&X)},L={mesh:null,all:null,hids:null,total:0},rt=Lo(h,{hideNear:!0}),q=Lo(h),Q=[];let ct=null,yt=0,mt=[];if(l.length){const S=l.map((ft,wt)=>v(wt,0,!1));mt=S.map(ft=>({bush:[...ft.pieces.bushA,...ft.pieces.bushB],smallTree:ft.pieces.smallTree}));const j=new Map,P=new Map;l.forEach((ft,wt)=>{const oe=!!ft.lot.back,Qt=oe?En:fr,ut=oe?P:j,Nt=`${Math.floor(ft.cx/Qt)},${Math.floor(ft.cz/Qt)}`;ut.has(Nt)||ut.set(Nt,[]),ut.get(Nt).push(wt)});for(const[ft,wt,oe]of[[j,W,"houses"],[P,Q,"back-houses"]])for(const[Qt,ut]of ft){const Nt=Go(ut.map(Ie=>S[Ie]),ut);Nt.computeBoundingSphere();const $t=new Uint32Array(ut.length+1);ut.forEach((Ie,Ve)=>{$t[Ve+1]=$t[Ve]+S[Ie].triangles*3}),Nt.userData.ids=ut,Nt.userData.starts=$t,y+=Nt.userData.triangles;const Bt=new Xe(Nt,rt);Bt.frustumCulled=!1,Bt.name=wt.length||oe!=="houses"?`${oe}-${Qt}`:"houses",p.add(Bt),wt.push(Bt)}I=y*3*qs;const X=ft=>{const wt=Ws(ft.map(ut=>S[ut])),oe=new Uint16Array(wt.length/7);let Qt=0;for(const ut of ft)for(let Nt=0;Nt<S[ut].edges.length;Nt++)oe[Qt++]=ut;return{segs:wt,hids:oe}},U=l.map((ft,wt)=>wt),O=X(U.filter(ft=>!l[ft].lot.back)),lt=X(U.filter(ft=>l[ft].lot.back));z=O.segs.length/7,L.all=O.segs.slice(),L.hids=O.hids.slice(),L.total=z;const bt=Yo(O.segs,h,{hids:O.hids});L.mesh=bt,bt.name="ink",p.add(bt),lt.segs.length&&(yt=lt.segs.length/7,ct=Yo(lt.segs,h,{hids:lt.hids}),ct.name="ink-back",p.add(ct))}let Et=0;const Rt=[];let Tt=[],Z=null;if(l.length&&a.groundFar){const S=s,j=d;let P=1/0,X=1/0,U=-1/0,O=-1/0;for(const ut of l)P=Math.min(P,ut.cx),X=Math.min(X,ut.cz),U=Math.max(U,ut.cx),O=Math.max(O,ut.cz);const lt=[P-To,X-To,U+To,O+To],bt=a.water?Ns(a.water,n,lt):null,ft=e.roads?.coordinates?.length?Ns({features:[{properties:{kind:"river"},geometry:e.roads}]},n,lt,3):null,wt=bt&&ft?(ut,Nt)=>bt(ut,Nt)||ft(ut,Nt):bt??ft,oe=er(l.map(ut=>[ut.cx,ut.cz]),(ut,Nt)=>{const $t=a.groundFar(i+ut/S,r-Nt/j);return $t===null||!($t>.5)?null:$t-c},{keepOut:wt,field:e.origin?ia(e):null});Tt=oe;const Qt=new Map;for(const ut of oe){const Nt=`${ut.d<hr?"edge-":""}${Math.floor(ut.cx/En)},${Math.floor(ut.cz/En)}`;Qt.has(Nt)||Qt.set(Nt,[]),Qt.get(Nt).push(ut)}for(const[ut,Nt]of Qt){const $t=Go(Nt);$t.computeBoundingSphere(),Et+=$t.userData.triangles;const Bt=new Xe($t,q);Bt.frustumCulled=!1,Bt.name=`far-roofs-${ut}`,p.add(Bt),Bt.userData.edge=ut.startsWith("edge-"),Rt.push(Bt)}}const ot=20,J=Math.cos(20*Math.PI/180),ht=.42,pt={eye:null,forward:null,on:!1},Mt=(S,j)=>{if(m[S])return!1;if(!j)return!0;const P=l[S],X=P.cx-j.eye[0],U=P.cz-j.eye[1],O=X*j.forward[0]+U*j.forward[1],lt=Math.hypot(X,U);return O+P.r<-ot?!1:!(lt>80&&O+P.r+ot<(lt-P.r-ot)*ht)},_t=S=>{pt.eye=S?.eye??null,pt.forward=S?.forward??null,pt.on=!0;for(const j of[...W,...Q]){const P=j.geometry,{ids:X,starts:U}=P.userData;if(!X)continue;let O=P.index;O||(O=new Wt(new Uint32Array(U[X.length]),1),P.setIndex(O));const lt=O.array;let bt=0;for(let ft=0;ft<X.length;ft++)if(Mt(X[ft],S))for(let wt=U[ft];wt<U[ft+1];wt++)lt[bt++]=wt;P.setDrawRange(0,bt),P.userData.shown=bt/3,O.needsUpdate=!0}if(L.mesh){const j=L.mesh.geometry,P=L.all,X=L.hids,U=j.getAttribute("aStart").data,O=U.array,lt=j.getAttribute("aHid").array;let bt=0;for(let ft=0;ft<L.total;ft++)if(Mt(X[ft],S)){for(let wt=0;wt<7;wt++)O[bt*7+wt]=P[ft*7+wt];lt[bt++]=X[ft]}j.instanceCount=bt,U.needsUpdate=!0,j.getAttribute("aHid").needsUpdate=!0,L.shown=bt}},xt=S=>{if(!S){(!pt.on||pt.eye)&&_t(null);return}const j=pt.eye,P=pt.forward;(!j||Math.hypot(S.eye[0]-j[0],S.eye[1]-j[1])>=ot||S.forward[0]*P[0]+S.forward[1]*P[1]<J)&&_t(S)},zt={eave:fo(m0(),q,"roof.eave.unit",2048),imbrex:fo(g0(),q,"roof.imbrex",1024),antefix:fo(v0(),q,"roof.antefix",256),box:fo(w0(),q,"box",2048)},qt=Z0(h),Ut=(S,j)=>{const P=fo(S,qt,j,64);return P.object.renderOrder=1,P};zt.bushA=Ut(Io(0),"bush-a"),zt.bushB=Ut(Io(1),"bush-b"),zt.smallTree=Ut(Io(2,!0),"small-tree");for(const S of Object.values(zt))p.add(S.object);const te={bush:Ut(Io(0,!1,!0),"bush-far"),smallTree:Ut(Io(2,!0,!0),"small-tree-far")};for(const S of Object.values(te))p.add(S.object);const ee=(S=null)=>{const j=mt.filter((P,X)=>{if(m[X])return!1;const U=l[X].cx-(S?.eye[0]??0),O=l[X].cz-(S?.eye[1]??0);return!S||U*S.forward[0]+O*S.forward[1]>-40&&Math.hypot(U,O)<_n});for(const P of Object.keys(te))te[P].fill(j.map(X=>X[P]))};ee();const Ct=a.kit??null,M=["amphora","dolium","bowl"],D={};let K=!1;const at={r:1,g:1,b:1},Ft=(S=null)=>{if(!K)return;const j=Object.fromEntries(Object.keys(D).map(P=>[P,[]]));kt.forEach((P,X)=>{if(S){const ut=P.x-S.eye[0],Nt=P.z-S.eye[1],$t=ut*S.forward[0]+Nt*S.forward[1],Bt=Math.hypot(ut,Nt);if($t<-40||Bt>mr||Bt>Rs&&$t<Bt*pr)return}if(S&&!P.set&&X%3!==0&&Math.hypot(P.x-S.eye[0],P.z-S.eye[1])>_n)return;const U=P.species==="cypress"?"cypress":"pine",O=S?Math.hypot(P.x-S.eye[0],P.z-S.eye[1],h.uEye.value.y-P.y)*15/(P.height_m||10):1/0,lt=O<Rs?0:O<dr||S&&P.set&&O<_n?1:2,bt=`${U}-${X%Ls[U][lt]}-${lt}`,ft=Math.max(1,P.height_m||10),wt=X*2.399963,oe=Math.cos(wt)*ft,Qt=Math.sin(wt)*ft;Be(j[bt],[P.x,P.y,P.z],[oe,0,Qt],[0,ft,0],[-Qt,0,oe],at)});for(const P of Object.keys(j))D[P].fill([j[P]])},Gt=()=>{if(K||!Ct?.ready)return!1;for(const S of M){const j=Ct.get(S,2)??Ct.get(S,1);j&&(zt[S]=fo(j,q,`kit.${S}`,128),p.add(zt[S].object))}for(const[S,j]of[["pine",J0],["cypress",Y0]])for(const[P,X]of Ls[S].entries())for(let U=0;U<X;U++){const O=`${S}-${U}-${P}`;D[O]=Ut(j(U,P),O),p.add(D[O].object)}for(const S of Ge)p.remove(S),S.geometry.dispose();return Ge.length=0,K=!0,Ft(),!0},Vt=new Map,st={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null},ne=()=>{st.mesh&&(p.remove(st.mesh),st.mesh.geometry.dispose(),st.mesh=null),st.ink&&(p.remove(st.ink),st.ink.geometry.dispose(),st.ink.material.dispose(),st.ink=null);for(const S of Object.values(zt))S.fill([]);m.fill(0),f.needsUpdate=!0,Object.assign(st,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null})},se=({eye:S,forward:j,ahead:P=Sn,enabled:X=!0})=>{const U=Gt();if(!X||!l.length)return st.focus&&(ne(),Ft(),ee()),xt(null),!1;U&&(st.focus=null);const O=[S[0]+j[0]*Math.min(P,Sn),S[1]+j[1]*Math.min(P,Sn)];if(st.focus&&Math.hypot(O[0]-st.focus[0],O[1]-st.focus[1])<lr){xt({eye:S,forward:j});const ft=h.uEye.value;return st.faceEye&&Math.hypot(ft.x-st.faceEye[0],ft.y-st.faceEye[1],ft.z-st.faceEye[2])>=la&&$e(),!1}ne(),st.focus=O;const lt=[];if(l.forEach((ft,wt)=>{if(Math.hypot(ft.cx-O[0],ft.cz-O[1])>rr)return;const Qt=ft.cx-S[0],ut=ft.cz-S[1],Nt=Math.hypot(Qt,ut)<=ir&&Qt*j[0]+ut*j[1]>-15,$t=`${wt}:${Nt?1:0}`;let Bt=Vt.get($t);Bt||(Bt=v(wt,1,Nt),Vt.set($t,Bt),Vt.size>cr&&Vt.delete(Vt.keys().next().value)),lt.push(Bt),m[wt]=255,st.windows+=Bt.windows,st.shutters+=Bt.shutters,st.balconies+=Bt.features.includes("balcony")?1:0}),f.needsUpdate=!0,_t({eye:S,forward:j}),st.houses=lt.length,Ft({eye:S,forward:j}),ee({eye:S,forward:j}),!lt.length)return!0;const bt=Go(lt);return st.triangles=bt.userData.triangles,st.mesh=new Xe(bt,q),st.mesh.frustumCulled=!1,st.mesh.name="houses-near",p.add(st.mesh),st.list=lt,st.ink=Yo([],h),st.ink.name="ink-near",p.add(st.ink),$e(),!0};function $e(){const S=h.uEye.value,j=[S.x,S.y,S.z];st.faceEye=j;const P=st.list.map(U=>br(U,j)),X=Ws(P);st.edges=X.length/7,st.ink&&(st.ink.geometry.dispose(),st.ink.geometry=ra(X));for(const U of Object.keys(zt))zt[U].fill(P.map(O=>O.pieces[U]??[]))}const ae=new Map,Dt=40;l.forEach((S,j)=>{const P=S.lot.polygon.map(U=>U[0]),X=S.lot.polygon.map(U=>U[1]);for(let U=Math.floor(Math.min(...P)/Dt);U<=Math.floor(Math.max(...P)/Dt);U++)for(let O=Math.floor(Math.min(...X)/Dt);O<=Math.floor(Math.max(...X)/Dt);O++){const lt=`${U},${O}`;ae.has(lt)||ae.set(lt,[]),ae.get(lt).push(j)}});const Ee=(S,j,P)=>{for(const X of[Math.floor((S-P)/Dt),Math.floor((S+P)/Dt)])for(const U of[Math.floor((j-P)/Dt),Math.floor((j+P)/Dt)])for(const O of ae.get(`${X},${U}`)??[]){const lt=l[O].lot.polygon;let bt=!1,ft=1/0;for(let wt=0,oe=lt.length-1;wt<lt.length;oe=wt++){const[Qt,ut]=lt[wt],[Nt,$t]=lt[oe];ut>j!=$t>j&&S<(Nt-Qt)*(j-ut)/($t-ut)+Qt&&(bt=!bt);const Bt=Nt-Qt,Ie=$t-ut,Ve=Math.max(0,Math.min(1,((S-Qt)*Bt+(j-ut)*Ie)/(Bt*Bt+Ie*Ie||1)));ft=Math.min(ft,Math.hypot(S-Qt-Ve*Bt,j-ut-Ve*Ie))}if(bt||ft<P)return!0}return!1},kt=(e.trees??[]).map(S=>{const[j,P]=n([S.lng,S.lat]);return{x:j,z:P,y:t(S.lng,S.lat)-c,species:S.species,height_m:S.height_m,variant:S.variant,set:!!S.set}}).filter(S=>S.set||!Ee(S.x,S.z,(S.height_m||10)*(S.species==="cypress"?.08:.2))),{meshes:Ge,triangles:ko}=V0(kt,h);for(const S of Ge)p.add(S);const ro=()=>K?Object.values(D).reduce((S,j)=>S+j.triangles(),0):ko,to=()=>[...W,...Q].reduce((S,j)=>S+(j.visible?j.geometry.userData.shown??j.geometry.userData.triangles:0),0),_e=()=>Z?[...Rt,Z]:Rt,We=()=>_e().reduce((S,j)=>S+(j.visible?j.geometry.userData.triangles:0),0),Ht=()=>{const S=Object.fromEntries(Object.entries(zt).map(([O,lt])=>[O,lt.count])),j=[...Object.values(zt),...Object.values(te)].reduce((O,lt)=>O+lt.triangles(),0),P=[...Object.values(zt),...Object.values(te)].filter(O=>O.count>0).length,X=ro(),U=K?Object.values(D).filter(O=>O.count>0).length:Ge.length;return{houses:l.length,nearHouses:st.houses,triangles:to()+We()+st.triangles+j+X+((L.shown??z)+(ct?.visible?yt:0)+st.edges)*2,ringTriangles:Et,ringShown:We(),ringTiles:Rt.length,ringTilesShown:_e().filter(O=>O.visible).length,farTriangles:y,farShown:to(),tiles:W.length+Q.length,tilesShown:[...W,...Q].filter(O=>O.visible).length,nearTriangles:st.triangles,pieceTriangles:j,treeTriangles:X,trees:Object.fromEntries(Object.entries(D).map(([O,lt])=>[O,lt.count])),inkEdges:(L.shown??z)+(ct?.visible?yt:0)+st.edges,pieces:S,windows:st.windows,shutters:st.shutters,balconies:st.balconies,drawCalls:[...W,...Q].filter(O=>O.visible).length+_e().filter(O=>O.visible).length+(l.length?1:0)+(ct?.visible?1:0)+(st.mesh?2:0)+P+U,vertexBytes:I+st.triangles*3*qs}};return p.userData={uniforms:h,stats:Ht,baseElevation:c,origin:e.origin,local:n,updateNear:se,cull:T,dispose(){ne();for(const S of[...Object.values(zt),...Object.values(te)])S.dispose();for(const S of Object.values(D))S.dispose();f.dispose(),b.dispose(),p.traverse(S=>{S.geometry?.dispose?.(),S.material?.dispose?.()})}},p}const je=e=>typeof e=="string"?e:`#${e.getHexString()}`,ho=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)];function wr(e=512,t=20){let a=20261220;const i=()=>(a^=a<<13,a^=a>>>17,a^=a<<5,(a>>>0)%1e5/1e5),r=e/t,s=new Float32Array(t*t),d=new Float32Array(t*t),n=new Float32Array(t*t),c=new Float32Array(t*t);for(let p=0;p<t;p++)for(let m=0;m<t;m++){const f=p*t+m;s[f]=(m+.5+(i()-.5)*.9)*r,d[f]=(p+.5+(i()-.5)*.9)*r,n[f]=.94+i()*.06,c[f]=i()}const g=ho(on),u=ho(De),l=Math.SQRT1_2,v=Math.SQRT1_2,h=new Uint8Array(e*e*4);for(let p=0;p<e;p++)for(let m=0;m<e;m++){const f=Math.floor(m/r),b=Math.floor(p/r);let y=1e9,z=1e9,I=0,W=0,B=0;for(let yt=-1;yt<=1;yt++)for(let mt=-1;mt<=1;mt++){const Et=(f+mt+t)%t,Rt=(b+yt+t)%t,Tt=Rt*t+Et,Z=s[Tt]+(f+mt-Et)*r,ot=d[Tt]+(b+yt-Rt)*r,J=Math.hypot(m+.5-Z,p+.5-ot);J<y?(z=y,y=J,I=Tt,W=Z,B=ot):J<z&&(z=J)}const G=(z-y)*.5,A=Math.max(0,1-G/.8)*.36,T=Math.max(0,1-G/5),L=((m+.5-W)*l+(p+.5-B)*v)/(y||1),rt=T*(L>0?-.06*L:-.03*L),q=n[I]*(1+rt),Q=c[I]<.45?[1,.975,.935]:c[I]>.85?[.965,.965,.96]:[.995,.985,.965],ct=(p*e+m)*4;for(let yt=0;yt<3;yt++)h[ct+yt]=Math.max(0,Math.min(255,Math.round(g[yt]*q*Q[yt]*(1-A)+u[yt]*A)));h[ct+3]=255}return{width:e,height:e,data:h}}function Mr(e=256,t=4){let a=9071;const i=()=>(a^=a<<13,a^=a>>>17,a^=a<<5,(a>>>0)%1e5/1e5),r=ho(bo),s=ho(na),d=ho(Cn),n=ho(De),c=e/t,g=Array.from({length:t*t},()=>({dir:i()<.5,tone:i(),pitch:5+Math.floor(i()*3)})),u=new Uint8Array(e*e*4);for(let l=0;l<e;l++)for(let v=0;v<e;v++){const h=Math.floor(v/c),p=Math.floor(l/c),m=g[p*t+h],f=v-h*c,b=l-p*c,y=Math.min(f,b,c-1-f,c-1-b);let z;if(y<2)z=d;else{const B=(m.dir?f:b)%m.pitch<1?.35:0;z=r.map((A,T)=>A+(s[T]-A)*(.25+.6*m.tone)).map((A,T)=>A*(1-B)+n[T]*B*.25+A*B*.75)}const I=(l*e+v)*4;for(let W=0;W<3;W++)u[I+W]=Math.max(0,Math.min(255,Math.round(z[W])));u[I+3]=255}return{width:e,height:e,data:u}}const Os=e=>({type:"Feature",properties:{},geometry:e});function kr(e){if(typeof document>"u")return null;const t=ia(e),{w:a,h:i,cell:r,x0:s,z0:d,dist:n}=t,c=(v,h,p)=>{let m=Math.imul(v|0,374761393)+Math.imul(h|0,668265263)+Math.imul(p,2147483647)|0;return m=Math.imul(m^m>>>13,1274126177),((m^m>>>16)>>>0)/4294967296},g=(v,h,p)=>{const m=Math.floor(v),f=Math.floor(h);let b=v-m,y=h-f;b=b*b*(3-2*b),y=y*y*(3-2*y);const z=c(m,f,p),I=c(m+1,f,p),W=c(m,f+1,p),B=c(m+1,f+1,p);return z+(I-z)*b+(W-z)*y+(z-I-W+B)*b*y},u=(v,h,p)=>{const m=Math.max(0,Math.min(1,(p-v)/(h-v)));return m*m*(3-2*m)},l=[];for(const[v,h,p]of[[ta,.76,750],[je(Po[0]),.46,420]]){const m=document.createElement("canvas");m.width=a,m.height=i;const f=m.getContext("2d");if(!f)return null;const b=f.createImageData(a,i),[y,z,I]=ho(v);for(let G=0;G<i;G++)for(let A=0;A<a;A++){const T=s+(A+.5)*r,L=d+(G+.5)*r,rt=1+.35*(g(T/420,L/420,3)-.5)+.15*(g(T/140,L/140,4)-.5),q=1-u(-30,p*rt,n[G*a+A]),Q=(G*a+A)*4;b.data[Q]=y,b.data[Q+1]=z,b.data[Q+2]=I,b.data[Q+3]=Math.round(255*h*Math.pow(q,1.3))}f.putImageData(b,0,0);const W=s+a*r,B=d+i*r;l.push({url:m.toDataURL("image/png"),corners:[t.toLngLat(s,d),t.toLngLat(W,d),t.toLngLat(W,B),t.toLngLat(s,B)]})}return l}function zr(e,t,a,i={}){const r=[],s=a&&e.getLayer(a)?a:void 0,d=(f,b)=>{if(!t[f])return;const y=`m0-${f}`;e.getSource(y)||e.addSource(y,{type:"geojson",data:Os(t[f])});for(const z of[].concat(b)){const I=`${y}-${z.type}`;e.addLayer({id:I,source:y,minzoom:12.8,...z},s),r.push(I)}},n=f=>["interpolate",["linear"],["zoom"],12.8,0,13.6,f],c=e.getStyle().layers.find(f=>f.type==="hillshade")?.id,g=t.origin?kr(t):null;if(g){const[f,b]=g;for(const[y,z,I]of[["paper",f,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",b,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!z)continue;const W=`m0-${y}`;e.getSource(W)||e.addSource(W,{type:"image",url:z.url,coordinates:z.corners}),e.addLayer({id:`${W}-fill`,source:W,type:"raster",minzoom:12.5,paint:{"raster-opacity":I,"raster-fade-duration":0,"raster-resampling":"linear"}},c||s),r.push(`${W}-fill`)}}const u=f=>["interpolate",["linear"],["zoom"],12.8,0,14,f*.2,15.8,f];d("yards",{type:"fill",paint:{"fill-color":Cn,"fill-opacity":u(.85),"fill-antialias":!1}});const l=f=>({type:"line",paint:{"line-color":bo,"line-opacity":u(f),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});d("yard_gardens",[{type:"fill",paint:{"fill-color":bo,"fill-opacity":u(.5),"fill-antialias":!1}},l(.3)]);try{t.yard_gardens&&!e.hasImage("m0-beds")&&e.addImage("m0-beds",Mr(),{pixelRatio:2}),e.getSource("m0-yard_gardens")&&(e.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},s),r.push("m0-yard_gardens-beds"))}catch{}if(t.edge_fade?.length&&!e.getSource("m0-edge-fade")){e.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:t.edge_fade.map(f=>({type:"Feature",properties:{key:f.key,fade:f.fade},geometry:f.geometry}))}});for(const[f,b,y]of[["yards",Cn,.85],["yard_gardens",bo,.6]]){const z=`m0-edge-fade-${f}`;e.addLayer({id:z,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],f],paint:{"fill-color":b,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",y*.2,["get","fade"]],15.8,["*",y,["get","fade"]]]}},s),r.push(z)}}if(d("street",{type:"fill",paint:{"fill-color":je(on),"fill-opacity":n(.96)}}),d("gardens",[{type:"fill",paint:{"fill-color":bo,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},l(.3)]),e.getSource("m0-gardens"))for(const[f,b]of[["m0-gardens-wall",{"line-color":je(Fo[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":De,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])e.addLayer({id:f,source:"m0-gardens",type:"line",minzoom:14.5,paint:b},s),r.push(f);if(d("rough",[{type:"fill",paint:{"fill-color":bo,"fill-opacity":u(.85),"fill-antialias":!1}},l(.3)]),t.roads){const f=b=>["interpolate",["exponential",2],["zoom"],12.8,b*.122,19,b*9];d("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":De,"line-opacity":n(.22),"line-width":f(7.2),"line-blur":.4}}]),e.getSource("m0-roads")&&(e.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":je(gs),"line-opacity":n(.9),"line-width":f(6),"line-blur":.3}},s),r.push("m0-roads-dust"))}d("squares",[{type:"fill",paint:{"fill-color":je(on),"fill-opacity":n(.96)}},{type:"line",paint:{"line-color":De,"line-opacity":n(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),d("worn",{type:"fill",paint:{"fill-color":je(ms),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),t.sidewalk||d("dirt",{type:"fill",paint:{"fill-color":je(gs),"fill-opacity":n(.45)}});try{e.hasImage("m0-paving")||e.addImage("m0-paving",wr(),{pixelRatio:2});const f=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const b of["street","squares"])e.getSource(`m0-${b}`)&&(e.addLayer({id:`m0-${b}-stones`,source:`m0-${b}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":f}},s),r.push(`m0-${b}-stones`))}catch{}d("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":je(ms),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),d("carriageway",[{type:"line",minzoom:15,paint:{"line-color":De,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const v=t.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(v==="m0-kerb"&&!e.getSource("m0-kerb")&&e.addSource("m0-kerb",{type:"geojson",data:Os(t.kerb)}),e.getSource(v)){const f=b=>["interpolate",["exponential",2],["zoom"],15,b*.5624,22,b*72];e.addLayer({id:"m0-kerb-joints",source:v,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":De,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":f(.95),...v==="m0-kerb"?{}:{"line-offset":f(-.5)},"line-dasharray":[.12,1.6]}},s),r.push("m0-kerb-joints")}const h={type:"line",paint:{"line-color":je(vs),"line-opacity":n(.26),"line-width":2,"line-blur":2}};d("shadows",[{type:"fill",paint:{"fill-color":je(vs),"fill-opacity":n(.38),"fill-antialias":!1}},...t.shadow_edge?[]:[h]]),d("shadow_edge",h),e.getSource("m0-lots")||e.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(t.lots??[]).map(f=>({type:"Feature",properties:{id:f.id},geometry:{type:"Polygon",coordinates:[[...f.polygon,f.polygon[0]]]}}))}});const p=f=>["interpolate",["linear"],["zoom"],12.8,0,13.6,f,15.2,f,16.2,0];e.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":Po[0],"fill-opacity":p(.55),"fill-antialias":!1}},s),e.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":De,"line-opacity":p(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},s),r.push("m0-lots-fill","m0-lots-ink"),t.street&&(e.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":De,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},s),r.push("m0-street-ink"));let m=!1;return i.show&&i.referenceUrl&&fetch(i.referenceUrl).then(f=>f.ok?f.json():null).then(f=>{if(m||!f?.image||f.corners?.length!==4||e.getSource("m0-reference"))return;e.addSource("m0-reference",{type:"image",url:f.image,coordinates:f.corners});const b=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(y=>e.getLayer(y))??s;e.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},b),r.push("m0-reference-raster")}).catch(()=>{}),()=>{m=!0;for(const f of r)e.getLayer(f)&&e.removeLayer(f);for(const f of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])e.getSource(`m0-${f}`)&&e.removeSource(`m0-${f}`)}}const In=(e,t)=>(e+180)/360*t,Tn=(e,t)=>(1-Math.asinh(Math.tan(e*Math.PI/180))/Math.PI)/2*t;async function Ar(e){const t=await createImageBitmap(new Blob([e],{type:"image/webp"})),i=(typeof OffscreenCanvas<"u"?new OffscreenCanvas(t.width,t.height):Object.assign(document.createElement("canvas"),{width:t.width,height:t.height})).getContext("2d",{willReadFrequently:!0});i.drawImage(t,0,0);const{data:r,width:s,height:d}=i.getImageData(0,0,t.width,t.height),n=new Float32Array(s*d);for(let c=0;c<n.length;c++)n[c]=r[c*4]*256+r[c*4+1]+r[c*4+2]/256-32768;return{h:n,size:s}}async function Sr(e,t,a=14){const i=new Fa(e),r=2**a,[s,d]=[Math.floor(In(t[0],r)),Math.floor(In(t[2],r))],[n,c]=[Math.floor(Tn(t[3],r)),Math.floor(Tn(t[1],r))],g=new Map,u=[];for(let v=s;v<=d;v++)for(let h=n;h<=c;h++)u.push(i.getZxy(a,v,h).then(p=>p?.data?Ar(p.data):null).then(p=>{p&&g.set(`${v}/${h}`,p)}));await Promise.all(u);const l=(v,h)=>{const p=Math.floor(v),m=Math.floor(h),f=g.get(`${p}/${m}`);if(!f)return null;const b=Math.min(f.size-1,Math.max(0,Math.floor((v-p)*f.size))),y=Math.min(f.size-1,Math.max(0,Math.floor((h-m)*f.size)));return f.h[y*f.size+b]};return(v,h)=>{const p=g.values().next().value?.size||256,m=In(v,r)*p-.5,f=Tn(h,r)*p-.5,b=m-Math.floor(m),y=f-Math.floor(f),z=(A,T)=>l((Math.floor(m)+A+.5)/p,(Math.floor(f)+T+.5)/p),I=z(0,0),W=z(1,0),B=z(0,1),G=z(1,1);return I===null||W===null||B===null||G===null?I??W??B??G:(I*(1-b)+W*b)*(1-y)+(B*(1-b)+G*b)*y}}const Er=`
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
}`,_r=`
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
}`;function Ir(e=96){const t=[],a=[],i=[],r=[];for(const c of[0,.5,1]){const g=t.length/3;for(let u=0;u<=e;u++){const l=-1+2*u/e;t.push(l,0,0,l,0,0),a.push(0,1),i.push(c,c)}for(let u=0;u<e;u++){const l=g+u*2;r.push(l,l+2,l+1,l+1,l+2,l+3)}}const s=new Ye;s.setAttribute("position",new uo(t,3)),s.setAttribute("aTop",new uo(a,1)),s.setAttribute("aLayer",new uo(i,1)),s.setIndex(r);const d={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new xo(.59,1/3)},uShow:{value:1},uNear:{value:new gt(Oa)},uFar:{value:new gt(Ha)},uFoot:{value:new gt(an)},uInk:{value:new gt(De)}},n=new Xe(s,new Wo({uniforms:d,vertexShader:Er,fragmentShader:_r,transparent:!0,depthTest:!0,depthWrite:!1,side:Co}));return n.frustumCulled=!1,n.renderOrder=-10,n.name="horizon-hills",n.userData.uniforms=d,n}const Tr=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,Fr=`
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
}`;function Pr(){const e=new Ye;e.setAttribute("position",new uo([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]);const t={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new xo(.59,1/3)},uShow:{value:1},uShade:{value:new gt(Da)},uBlue:{value:new gt(n0)},uPale:{value:new gt(ea)},uWhite:{value:new gt(s0)},uFar:{value:new gt(an)},uLine:{value:new gt(a0)}},a=new Xe(e,new Wo({uniforms:t,vertexShader:Tr,fragmentShader:Fr,transparent:!0,depthTest:!0,depthWrite:!1}));return a.frustumCulled=!1,a.renderOrder=-11,a.name="clouds",a.userData.uniforms=t,a}const ca=[0,10.5,22.3,33.9,48],Fn=6,Hs=.17,Pn=.55;function Ds(e,t,a){const r=[0],s=u=>[t*Math.sin(u),e*Math.cos(u)];let d=s(0);for(let u=1;u<=4096;u++){const l=s(u/4096*Math.PI*2);r.push(r[u-1]+Math.hypot(l[0]-d[0],l[1]-d[1])),d=l}const n=r[4096],c=[];let g=0;for(let u=0;u<a;u++){const l=u/a*n;for(;r[g+1]<l;)g++;const v=(l-r[g])/(r[g+1]-r[g]||1);c.push(s((g+v)/4096*Math.PI*2))}return c}function Rr(e=6.7,t=ca){const a=No(St.stone),i=[],r=[0,0,1],s=[0,1,0],d=[0,-1,0],n=e/2,c=e*.62/2,g=.48,u=(h,p,m,f,b=0,y=1)=>a.quad([h,m,b],[p,m,b],[p,f,b],[h,f,b],r,y);for(let h=0;h<3;h++){const p=t[h],m=t[h+1],f=1.5,b=h===0?0:1.1,y=m-f,z=Math.min(p+b+(h===0?4.9:4.1),y-c-.7),I=p+b;b&&u(-n,n,p,I),u(-n,-c,I,z),u(c,n,I,z);const W=[];for(let A=0;A<=Fn;A++){const T=Math.PI-A/Fn*Math.PI;W.push([Math.cos(T)*c,z+Math.sin(T)*c])}for(let A=0;A<Fn;A++){const[T,L]=[W[A],W[A+1]];a.quad([T[0],T[1],0],[L[0],L[1],0],[L[0],y,0],[T[0],y,0],r),a.quad([T[0],T[1],0],[L[0],L[1],0],[L[0],L[1],-1.5],[T[0],T[1],-1.5],[-(T[0]+L[0])/2,z-(T[1]+L[1])/2,0],Pn*.92),a.tri([T[0],T[1],-1.5],[L[0],L[1],-1.5],[0,z,-1.5],r,Hs),i.push([[T[0],T[1],.03],[L[0],L[1],.03],"arch"])}u(-n,-c,z,y),u(c,n,z,y),a.quad([-c,I,-1.5],[c,I,-1.5],[c,z,-1.5],[-c,z,-1.5],r,Hs),a.quad([-c,I,0],[-c,I,-1.5],[-c,z,-1.5],[-c,z,0],[1,0,0],Pn),a.quad([c,I,0],[c,I,-1.5],[c,z,-1.5],[c,z,0],[-1,0,0],Pn),a.quad([-c,I,0],[c,I,0],[c,I,-1.5],[-c,I,-1.5],s,1.02),i.push([[-c,I,.03],[-c,z,.03],"arch"],[[c,I,.03],[c,z,.03],"arch"]),b&&i.push([[-c,I,.03],[c,I,.03],"arch"]);for(const[A,T]of[[-c-.5,-c],[c,c+.5]])u(A,T,z-.3,z,.12,1.03);const B=.5;u(-n-g,-n+g,I,y-.6,B,1.03),a.quad([-n-g,I,0],[-n-g,I,B],[-n-g,y-.6,B],[-n-g,y-.6,0],[-1,0,0],.95),a.quad([-n+g,I,0],[-n+g,I,B],[-n+g,y-.6,B],[-n+g,y-.6,0],[1,0,0],.95),u(-n-g-.14,-n+g+.14,y-.6,y,B+.1,1.05),i.push([[-n-g,I,B],[-n-g,y-.6,B],"column"],[[-n+g,I,B],[-n+g,y-.6,B],"column"]);const G=.62;u(-n,n,y,m,G,1.04),a.quad([-n,y,0],[n,y,0],[n,y,G],[-n,y,G],d,.8),a.quad([-n,m,0],[n,m,0],[n,m,G],[-n,m,G],s,1.06),i.push([[-n,y,G],[n,y,G],"band"],[[-n,m,G],[n,m,G],"course"])}const l=t[3],v=t[4];return u(-n,n,l,v-1.4),u(-n-.42,-n+.42,l+1,v-1.4,.3,1.03),a.quad([-n-.42,l+1,0],[-n-.42,l+1,.3],[-n-.42,v-1.4,.3],[-n-.42,v-1.4,0],[-1,0,0],.95),a.quad([-n+.42,l+1,0],[-n+.42,l+1,.3],[-n+.42,v-1.4,.3],[-n+.42,v-1.4,0],[1,0,0],.95),i.push([[-n-.42,l+1,.3],[-n-.42,v-1.4,.3],"column"],[[-n+.42,l+1,.3],[-n+.42,v-1.4,.3],"column"]),u(-n,n,l,l+1,.3,1.03),a.quad([-n,l+1,0],[n,l+1,0],[n,l+1,.3],[-n,l+1,.3],s,1.06),i.push([[-n,l+1,.3],[n,l+1,.3],"band"]),u(-n,n,v-1.4,v,.7,1.05),a.quad([-n,v-1.4,0],[n,v-1.4,0],[n,v-1.4,.7],[-n,v-1.4,.7],d,.8),i.push([[-n,v-1.4,.7],[n,v-1.4,.7],"band"],[[-n,v,.7],[n,v,.7],"rim"]),{geometry:a.finish(),edges:i}}const Qo={rim:Nn.landmark*1.5,course:Nn.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function Lr(e={},t=po()){const a=(e.length_m??188)/2,i=(e.width_m??156)/2,r=e.height_m??48,s=e.bays??80,d=ca.map(Z=>Z*r/48),n=Ds(a,i,s),c=Math.hypot(n[1][0]-n[0][0],n[1][1]-n[0][1]),{geometry:g,edges:u}=Rr(c,d),l=Lo(t),v=new gt(en),h=new ao;h.name="amphitheatre";const p=[],m=[],f=[];for(let Z=0;Z<s;Z++){const ot=n[Z],J=n[(Z+1)%s],ht=Math.hypot(J[0]-ot[0],J[1]-ot[1]),pt=(J[0]-ot[0])/ht,Mt=(J[1]-ot[1])/ht,_t=[(ot[0]+J[0])/2,(ot[1]+J[1])/2];let xt=[Mt,-pt];xt[0]*_t[0]+xt[1]*_t[1]<0&&(xt=[-xt[0],-xt[1]]);const zt=[pt,0,Mt],qt=[xt[0],0,xt[1]],te=zt[2]*qt[0]-zt[0]*qt[2]>0?-1:1,ee=ht/c*te,Ct={o:[_t[0],0,_t[1]],x:[zt[0]*ee,0,zt[2]*ee],z:qt};f.push(Ct),Be(p,Ct.o,Ct.x,[0,1,0],Ct.z,v);for(const[M,D,K]of u){const at=Vt=>[Ct.o[0]+Ct.x[0]*Vt[0]+Ct.z[0]*Vt[2],Vt[1],Ct.o[2]+Ct.x[2]*Vt[0]+Ct.z[2]*Vt[2]],Ft=at(M),Gt=at(D);m.push(Ft[0],Ft[1],Ft[2],Gt[0],Gt[1],Gt[2],Qo[K]??1)}}const b=fo(g,l,"arcade.bay",s);b.fill([p]),h.add(b.object);const y=[],z=[],I=[],W=[];let B=0;const G=new gt(oa),A=(Z,ot,J,ht,pt)=>{const Mt=[ot[0]-Z[0],ot[1]-Z[1],ot[2]-Z[2]],_t=[J[0]-Z[0],J[1]-Z[1],J[2]-Z[2]];let xt=[Mt[1]*_t[2]-Mt[2]*_t[1],Mt[2]*_t[0]-Mt[0]*_t[2],Mt[0]*_t[1]-Mt[1]*_t[0]];xt[0]*pt[0]+xt[1]*pt[1]+xt[2]*pt[2]<0&&([ot,J]=[J,ot],xt=xt.map(qt=>-qt));const zt=Math.hypot(...xt)||1;for(const qt of[Z,ot,J])y.push(...qt),z.push(xt[0]/zt,xt[1]/zt,xt[2]/zt),I.push(ht.r,ht.g,ht.b),W.push(Math.max(0,qt[1]));B++},T=Z=>v.clone().multiplyScalar(Z),L=Math.min(a,i)*.69,rt=1.5,q=[[0,r,null],[2.6,r,T(1.03)],[2.6,r*.86,T(.92)],[13,r*.74,T(.97)],[13,r*.66,T(.88)],[L*.55,r*.36,T(.99)],[L-4,r*.09,T(.95)],[L,r*.09,T(1)],[L,rt,T(.86)]],Q=(Z,ot)=>Ds(a-Z,i-Z,s).map(J=>[J[0],ot,J[1]]);let ct=Q(q[0][0],q[0][1]);for(let Z=1;Z<q.length;Z++){const ot=Q(q[Z][0],q[Z][1]);for(let J=0;J<s;J++){const ht=(J+1)%s,Mt=Math.abs(q[Z][1]-q[Z-1][1])<1e-6?[0,1,0]:[-ct[J][0],Math.abs(q[Z][0]-q[Z-1][0])>.1?Math.hypot(ct[J][0],ct[J][2]):0,-ct[J][2]];A(ct[J],ct[ht],ot[ht],q[Z][2],Mt),A(ct[J],ot[ht],ot[J],q[Z][2],Mt)}if(Z===3||Z===5||Z===6)for(let J=0;J<s;J++){const ht=(J+1)%s;m.push(...ot[J],...ot[ht],Qo.seat)}if(Z===1)for(let J=0;J<s;J++){const ht=(J+1)%s;m.push(...ot[J],...ot[ht],Qo.band)}ct=ot}for(let Z=0;Z<s;Z++)A(ct[Z],ct[(Z+1)%s],[0,rt,0],G,[0,1,0]);const yt=T(.5);for(let Z=0;Z<s;Z+=2){const ot=f[Z],J=d[3]+(r-d[3])*.42,ht=.75,pt=(_t,xt)=>[ot.o[0]+ot.x[0]*_t+ot.z[0]*.06,xt,ot.o[2]+ot.x[2]*_t+ot.z[2]*.06],Mt=[pt(-ht,J),pt(ht,J),pt(ht,J+1.7),pt(-ht,J+1.7)];A(Mt[0],Mt[1],Mt[2],yt,ot.z),A(Mt[0],Mt[2],Mt[3],yt,ot.z);for(let _t=0;_t<4;_t++)m.push(...Mt[_t],...Mt[(_t+1)%4],Qo.window)}const mt=new Ye,Et=y.length/3;mt.setAttribute("position",new Wt(new Float32Array(y),3)),mt.setAttribute("normal",new Wt(new Float32Array(z),3)),mt.setAttribute("color",new Wt(new Float32Array(I),3)),mt.setAttribute("height",new Wt(new Float32Array(W),1)),mt.setAttribute("mat",new Wt(new Float32Array(Et).fill(St.stone),1)),mt.setAttribute("ruv",new Wt(new Float32Array(Et*2),2));const Rt=new Xe(mt,l);Rt.name="bowl",h.add(Rt);const Tt=Yo(new Float32Array(m),{...t,uInkFade:{value:new xo(2600,7e3)}},{opacity:.8});return Tt.name="amphitheatre-ink",h.add(Tt),h.traverse(Z=>{Z.frustumCulled=!1}),h.userData={triangles:s*g.userData.triangles+B+m.length/7*2,edges:m.length/7,dispose(){b.dispose(),mt.dispose(),l.dispose(),Tt.geometry.dispose(),Tt.material.dispose()}},h}function qr(e){const t=e.geometry,a=new Ye,i=t.attributes.position.clone();e.updateMatrixWorld(!0),i.applyMatrix4(e.matrixWorld),a.setAttribute("position",i),t.index&&a.setIndex(t.index.clone());const r=i.count,s=t.attributes.color,d=new Float32Array(r*3);for(let n=0;n<r;n++)d[n*3]=s?s.getX(n):1,d[n*3+1]=s?s.getY(n):1,d[n*3+2]=s?s.getZ(n):1;return a.setAttribute("color",new Wt(d,3)),a.computeVertexNormals(),a.setAttribute("height",new Wt(new Float32Array(r).fill(10),1)),a.setAttribute("mat",new Wt(new Float32Array(r),1)),a.setAttribute("ruv",new Wt(new Float32Array(r*2),2)),a.computeBoundingBox(),a.userData.triangles=(t.index?t.index.count:r)/3,a.userData.height=a.boundingBox.max.y,a}function Cr(e){const t=e.attributes.position,a=e.attributes.color;let i=1/0,r=-1/0;for(let u=0;u<t.count;u++)a.getY(u)>a.getX(u)&&(i=Math.min(i,t.getY(u)),r=Math.max(r,t.getY(u)));const s=new gt(Ja),d=new gt(Wn[0]),n=new gt(Xa),c=new gt(Vn),g=new gt;for(let u=0;u<t.count;u++){if(a.getY(u)>a.getX(u)){const l=(t.getY(u)-i)/Math.max(1e-6,r-i);l<.5?g.copy(s).lerp(d,l*2):g.copy(d).lerp(n,(l-.5)*2)}else g.copy(c);a.setXYZ(u,g.r,g.g,g.b)}return a.needsUpdate=!0,e}function Wr(e,t){const a=new Map,i={ready:!1,failed:!1,get(r,s=1){for(const d of[s,1,2,0])if(a.has(`${r}_LOD${d}`))return a.get(`${r}_LOD${d}`);return null}};return new Ys().load(e,r=>{r.scene.traverse(s=>{if(!s.isMesh)return;const d=qr(s);a.set(s.name,/^(pine|cypress)_/.test(s.name)?Cr(d):d)}),i.ready=!0,t?.()},void 0,()=>{i.failed=!0,console.warn("[city kit] failed to load",e)}),i}function Nr(e,t){const a=[];for(const i of Object.values(e??{}))for(const r of t){const s=i?.[r];s?.author&&a.push(`${r}: ${s.author} (${String(s.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return a.length?`Kit models, made low poly: ${a.join(", ")}`:""}const Ko=Array.isArray(tn?.landmarks)?tn.landmarks:[],Rn=Array.isArray(tn?.cities)?tn.cities:[],Le=10,Ln=2,$s="#6babbc",js=13.5,Bn=90,Us=0,qn=16.6,Or=55,Hr=6e3,Dr=40075e3,$r="#ecdcb8",jr="#d8b26e",fa="#4e3a2a",Ur=35,Bs=.35,ha=.7,Br=e=>Bs+(ha-Bs)*qe(Bn,Bn*4,e),Gr=.07,Vr=.12,qe=(e,t,a)=>{const i=Math.min(1,Math.max(0,(a-e)/(t-e)));return i*i*(3-2*i)},Gs=(e,t)=>Dr*Math.cos(e*Math.PI/180)/(512*Math.pow(2,t)),Qr=(e,t)=>Math.max(1,Bn*t/(Number(e)||100)),Kr=(e,t)=>!Number.isFinite(t)||(e.from??-1/0)<=t&&t<=(e.to??1/0),Zr=(e,t,a)=>Math.sin(e*.045+Math.sin(a*.03)*2.1)*.5+Math.sin(a*.052+t*.04+1.7)*.35+Math.sin((e+a)*.11+.6)*.15,Gn=new Zs({color:fa,transparent:!0,opacity:ha}),Xr=(e,t,a,i=null,r=null)=>{const s=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();s.deleteAttribute("uv");const d=s.attributes.position,n=new gt(t),c=new Float32Array(d.count*3),g=new Float32Array(d.count),u=new Ce;for(let h=0;h<d.count;h++){u.fromBufferAttribute(d,h).applyMatrix4(e.matrixWorld);const p=i&&r?r(u):0,m=i?1-.4*p:1+Gr*Zr(u.x,u.y,u.z)-Vr*(1-Math.min(1,u.y/(a*.35)));c[h*3]=n.r*m,c[h*3+1]=n.g*(i?1-.46*p:m),c[h*3+2]=n.b*(i?1-.54*p:m),g[h]=Math.max(0,u.y)}s.setAttribute("color",new Wt(c,3)),s.computeVertexNormals(),e.geometry=s,i?(s.setAttribute("height",new Wt(g,1)),e.material=Lo(i.uniforms)):e.material=new Vs({vertexColors:!0,flatShading:!0});const l=new Ks(s,Ur);if(i){const h=l.attributes.position,p=[],m=new Ce,f=new Ce;for(let b=0;b<h.count;b+=2){m.fromBufferAttribute(h,b).applyMatrix4(e.matrixWorld),f.fromBufferAttribute(h,b+1).applyMatrix4(e.matrixWorld);const y=m.distanceTo(f);Math.max(m.y,f.y)>a*.8&&(y<2||Math.abs(m.y-f.y)>y*.7)||p.push(h.getX(b),h.getY(b),h.getZ(b),h.getX(b+1),h.getY(b+1),h.getZ(b+1))}l.setAttribute("position",new uo(p,3))}const v=new Qs(l,Gn);e.add(v)},Jr=(e,t,a=null)=>{const i=e.scene;i.updateMatrixWorld(!0);const r=new Ta().setFromObject(i),s=r.getSize(new Ce),d=s.x>s.z?"x":"z",n=(Number(t.length_m)||100)/Math.max(s.x,s.z),c=r.getCenter(new Ce),g=new ao;i.position.set(-c.x,-r.min.y,-c.z),g.add(i),g.scale.setScalar(n);const u=d==="x"?Math.PI/2:0;g.rotation.y=u-(Number(t.bearing)||0)*Math.PI/180,g.updateMatrixWorld(!0);const l=s.y*n,v=new Set(Array.isArray(t.ground)?t.ground:[]),h=[];g.traverse(f=>{f.isMesh&&h.push(f)});let p=null;if(a){const f=Math.max(s.x,s.z)*n/2,b=Math.min(s.x,s.z)*n/2,y=-g.rotation.y,z=Math.cos(y),I=Math.sin(y),W=T=>{const L=T.x*z+T.z*I,rt=-T.x*I+T.z*z;return d==="x"?Math.hypot(L/f,rt/b):Math.hypot(L/b,rt/f)},B=1.5,G=[],A=new Ce;for(const T of h){const L=T.geometry.attributes.position;for(let rt=0;rt<L.count;rt++){A.fromBufferAttribute(L,rt).applyMatrix4(T.matrixWorld);const q=Math.max(0,Math.floor(A.y/B));G[q]=Math.max(G[q]??0,W(A))}}p=T=>{const L=Math.max(0,Math.floor(T.y/B)),rt=Math.max(G[L]??0,G[L+1]??0,G[L-1]??0)||1,q=(rt-W(T))/rt;return qe(.004,.02,q)*(1-qe(.1,.16,q))}}for(const f of h){const b=`${f.name} ${f.material?.name||""}`;Xr(f,[...v].some(y=>b.includes(y))?a?oa:jr:a?en:$r,l,a,p)}g.traverse(f=>{f.frustumCulled=!1});const m=new ao;return m.add(g),m};function ci(e,{beforeId:t,year:a}={}){let i=Number(a);const r=new Aa,s=new Sa;s.add(new Ea(16777215,1.9));const d=new _a(16774102,1.6);d.position.set(-.6,1,-.5),s.add(d);let n=null;const c=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),g=c?po():null,u=c?{uniforms:{...g,uFade:{value:1},uRise:{value:1}}}:null,l=c?new ao:null;if(l){l.name="horizon",l.add(Pr()),l.add(Ir()),l.visible=!1,s.add(l);const M=()=>{try{e.setSky({"sky-color":ea,"horizon-color":an,"fog-color":ta,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};e.isStyleLoaded?.()&&M(),e.once("load",M),e.once("idle",M);const D=()=>{const K=e.getZoom()>=15?"none":"visible";for(const at of["mountains","forests","chart-ridges","chart-tufts"])try{e.getLayer(at)&&(e.getLayoutProperty(at,"visibility")??"visible")!==K&&e.setLayoutProperty(at,"visibility",K)}catch{}};e.on("zoomend",D),e.on("idle",D)}const v=new Map,h=M=>{const D=v.get(M.id);if(D)return typeof D=="string"?null:D;if(u&&M.city_look?.kind==="amphitheatre"){const K=Lr({length_m:M.length_m,...M.city_look},u.uniforms);K.rotation.y=-((Number(M.bearing)||0)*Math.PI)/180;const at=new ao;return at.add(K),at.visible=!1,s.add(at),v.set(M.id,at),at}return v.set(M.id,"pending"),new Ys().load(M.model,K=>{const at=Jr(K,M,u);at.visible=!1,s.add(at),v.set(M.id,at),e.triggerRepaint()},void 0,()=>{v.set(M.id,"failed"),console.warn("[map-landmarks] model failed to load",M.model)}),null},p="landmarks-credit",m=[...new Set(Ko.map(M=>M.attribution).filter(Boolean))].join(" · ");try{e.addSource(p,{type:"geojson",attribution:m,data:{type:"FeatureCollection",features:Ko.map(M=>({type:"Feature",properties:{id:M.id},geometry:{type:"Point",coordinates:[M.lng,M.lat]}}))}}),e.addLayer({id:p,type:"circle",source:p,minzoom:Us,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const f=M=>({dem:`city-dem-${M.id}`,water:`city-water-${M.id}`});for(const M of Rn){const{dem:D,water:K}=f(M);try{if(M.terrain&&!e.getSource(D)&&(e.addSource(D,{type:"raster-dem",url:`pmtiles://${location.origin}${M.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:M.terrain_maxzoom||12,attribution:M.attribution||""}),e.addSource(`${D}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${M.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:M.terrain_maxzoom||12}),e.addLayer({id:`${D}-shade`,type:"hillshade",source:`${D}-shade`,minzoom:Le-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],Le-1,0,Le+1,.5],"hillshade-illumination-direction":315}},t&&e.getLayer(t)?t:void 0)),M.water&&!e.getSource(K)){e.addSource(K,{type:"geojson",data:`${location.origin}${M.water}`});const at=t&&e.getLayer(t)?t:void 0;e.addLayer({id:`${K}-area`,type:"fill",source:K,minzoom:Le-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":$s,"fill-opacity":["interpolate",["linear"],["zoom"],Le-1,0,Le,1]}},at),e.addLayer({id:`${K}-river`,type:"line",source:K,minzoom:Le-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":$s,"line-width":["interpolate",["exponential",2],["zoom"],Le-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],Le-1,0,Le,1]}},at),e.addLayer({id:`${K}-ink`,type:"line",source:K,minzoom:Le,filter:["==",["get","kind"],"area"],paint:{"line-color":fa,"line-width":.8,"line-opacity":.6}},at)}}catch(at){console.warn("[map-landmarks] city pack left out",M.id,at)}}let b=null;const y=()=>{if(e.getZoom()<Le)return null;const{lng:M,lat:D}=e.getCenter();return Rn.find(K=>K.terrain&&M>=K.bbox[0]&&M<=K.bbox[2]&&D>=K.bbox[1]&&D<=K.bbox[3])||null},z=c&&/[?&]ref=1\b/.test(location.search),I=13.3,W=18.2,B=17,G=14.2,A=15.9,T=16.2,L=M=>{if(!c)return Ln;const D=Math.min(1,Math.max(0,(M-12)/(I-12)));return Math.round((Ln+(1-Ln)*D)*4)/4};let rt=null;const q=()=>{const M=y(),D=M?f(M).dem:null,K=D?L(e.getZoom()):null;if(!(D===b&&K===rt)){b=D,rt=K;try{e.setTerrain(D?{source:D,exaggeration:K}:null)}catch{}}};e.on("moveend",q),e.on("zoomend",q),c&&e.on("zoom",q),q();const Q=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),ct=new Map,yt=M=>{if(!M.fabric||M.fabric_preview&&!Q)return null;const D=ct.get(M.id);return D?D==="pending"?null:D:(ct.set(M.id,"pending"),fetch(M.fabric).then(K=>K.json()).then(K=>{ct.set(M.id,{boxes:K.boxes||[],group:null,grounded:!1,origin:{lng:M.fabric_origin[0],lat:M.fabric_origin[1]}}),e.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",M.id)),null)},mt=(M,D)=>{try{const K=e.queryTerrainElevation([M,D]);return Number.isFinite(K)?Math.max(0,K):null}catch{return null}},Et=M=>{const D=!!e.terrain&&mt(M.origin.lng,M.origin.lat)!==null;return M.group&&(M.grounded||!D)||(M.group&&(s.remove(M.group),M.group.traverse(K=>{K.geometry?.dispose?.(),K.material?.dispose?.()})),M.group=Wa(M.boxes,M.origin,D?(K,at)=>mt(K,at)??0:()=>0),M.grounded=D,M.group.visible=!1,s.add(M.group)),M.group},Rt="/timemap/assets/kit/kit-roman.glb",Tt=["amphora","dolium","bowl"],Z=c?Wr(Rt,()=>e.triggerRepaint()):null;c&&fetch("/timemap/assets/kit/credits.json").then(M=>M.ok?M.json():null).then(M=>{const D=Nr(M,Tt),K=Rn.find(st=>st.plan||st.street_m0);if(!D||!K||e.getSource("city-kit-credit"))return;const[at,Ft,Gt,Vt]=K.bbox;e.addSource("city-kit-credit",{type:"geojson",attribution:D,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(at+Gt)/2,(Ft+Vt)/2]}}}),e.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:W-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const ot=new Map,J=M=>{const D=M.plan||M.street_m0;if(!c||!D)return null;const K=ot.get(M.id);return K?K==="pending"?null:K:(ot.set(M.id,"pending"),fetch(D).then(at=>at.json()).then(at=>{const Ft={data:at,dem:null,group:null,grounded:!1,retry:!0,removeGround:zr(e,at,t,M.reference?{referenceUrl:M.reference,show:z}:void 0)};ot.set(M.id,Ft),e.triggerRepaint();const Gt=at.lots.flatMap(se=>se.polygon).concat([at.origin]),Vt=Gt.map(se=>se[0]),st=Gt.map(se=>se[1]),ne=M.water?fetch(`${location.origin}${M.water}`).then(se=>se.json()).catch(()=>null):Promise.resolve(null);Promise.all([Sr(`${location.origin}${M.terrain}`,[Math.min(...Vt)-.019,Math.min(...st)-.014,Math.max(...Vt)+.019,Math.max(...st)+.014],M.terrain_maxzoom||12),ne]).then(([se,$e])=>{Ft.water=$e,Ft.dem=se,Ft.grounded=!1,Ft.retry=!0,e.triggerRepaint()}).catch(se=>console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",se))}).catch(()=>console.warn("[map-landmarks] street failed to load",M.id)),null)};c&&typeof window<"u"&&(window.__m0=ot);const ht=M=>{const D=!!e.terrain&&rt===1&&(M.dem||(mt(...M.data.origin)??0)>.5);if(M.group&&(M.grounded||!D||!M.retry))return M.group;M.group&&(s.remove(M.group),M.group.userData.dispose());let K=0;const at=M.dem?(Vt,st)=>M.dem(Vt,st):mt,Ft=D?at(...M.data.origin)??0:0,Gt=(Vt,st)=>{const ne=at(Vt,st);return ne===null||ne<=.5?(K++,Ft):ne};return M.group=xr(M.data,D?Gt:()=>0,{uniforms:g,kit:Z,groundFar:D&&M.dem?M.dem:null,water:M.water??null}),M.grounded=D&&K===0,M.retry=!1,M.group.visible=!1,s.add(M.group),M.group},pt=()=>{for(const M of ot.values())if(M!=="pending"&&(M.data.views?.hero||M.data.view))return M.data.views?.hero||M.data.view;return null};e.on("idle",()=>{for(const M of[...ct.values(),...ot.values()])M==="pending"||!M.group||M.grounded||!e.terrain||(M.retry=!0,e.triggerRepaint())});let Mt=[];const _t={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(M,D){n=new Ia({canvas:M.getCanvas(),context:D,antialias:!0}),n.autoClear=!1,n.info.autoReset=!1},render(M,D){if(!n)return;const K=e.getZoom();if(Mt=[],K<Us)return;n.info.reset();const at=e.getCanvas(),Ft=at.clientWidth,Gt=at.clientHeight,Vt=e.getCenter(),st=Gs(Vt.lat,K),ne=e.transform?.cameraToCenterDistance||1.5*Gt,se=.5*Gt/ne,$e=ne*st,ae=e.getBearing()*Math.PI/180,Dt=e.getPitch()*Math.PI/180,Ee=[Math.sin(ae),-Math.cos(ae)],kt=$e*Math.sin(Dt),Ge=(P,X)=>{const U=(P-Vt.lng)*111320*Math.cos(Vt.lat*Math.PI/180)+Ee[0]*kt,O=-(X-Vt.lat)*110574+Ee[1]*kt;return Math.hypot(U,O,$e*Math.cos(Dt))};if(g){const P=g;P.uCenterW.value=ne,P.uMPerW.value=st;const X=c0($e);P.uHaze.value.set(X.haze[0],X.haze[1]),P.uInkFade.value.set(X.ink[0],X.ink[1]),P.uResolution.value.set(M.drawingBufferWidth,M.drawingBufferHeight),P.uPx.value=(1.5+.5*qe(17.5,19,K))*(window.devicePixelRatio||1)*(.27+.73*qe(14.5,17.5,K))*(1+.12*qe(18,19.2,K))}const ko=P=>{if(!e.terrain)return 0;const X=(Number(P.length_m)||100)*.9/111320;let U=1/0;for(let O=0;O<8;O++){const lt=O/8*Math.PI*2;try{const bt=e.queryTerrainElevation([P.lng+X*Math.cos(lt)/Math.cos(P.lat*Math.PI/180),P.lat+X*Math.sin(lt)]);Number.isFinite(bt)&&(U=Math.min(U,bt))}catch{}}return Number.isFinite(U)?Math.max(0,U):0},ro=P=>{if(!c||!e.terrain||!P.city_look)return null;for(const X of ot.values()){if(X==="pending"||!X.dem)continue;const U=X.dem(P.lng,P.lat);if(Number.isFinite(U)&&U>.5)return U*(rt??1)}return null},to=D?.shaderData?.variantName==="globe",_e=D&&D.defaultProjectionData?D.defaultProjectionData.mainMatrix:D;let We=!1,Ht=null;const S=c?y():null,j=S?J(S):null;if(j&&K>=G){const P=ht(j);s.children.forEach($t=>{$t.isGroup&&$t!==l&&($t.visible=$t===P)}),P.updateMatrixWorld(!0);const[X,U]=j.data.origin,O=P.userData.baseElevation;r.projectionMatrix=new so().fromArray(_e).multiply(new so().fromArray(vn([X,U],O,to)));const lt=P.userData.uniforms,bt=new cs(0,0,1,0).applyMatrix4(r.projectionMatrix.clone().invert());Math.abs(bt.w)>1e-12&&lt.uEye.value.set(bt.x/bt.w,bt.y/bt.w,bt.z/bt.w);const ft=qe(14.5,17.5,K);lt.uFade.value=j.grounded?1:0;const[wt,oe]=P.userData.local([Vt.lng,Vt.lat]);P.userData.updateNear({eye:[wt-Ee[0]*kt,oe-Ee[1]*kt],forward:Ee,ahead:kt*.6,enabled:j.grounded&&K>=W});for(const $t of["ink","ink-near","ink-back"]){const Bt=P.getObjectByName($t);Bt&&(Bt.material.uniforms.uOpacity.value=.25+.65*ft)}const Qt=new cs(wt+Ee[0]*6e4,0,oe+Ee[1]*6e4,1).applyMatrix4(r.projectionMatrix);let ut=null;for(const $t of l.children)ut=$t.userData.uniforms,ut.uHorizon.value=Qt.w>0?Qt.y/Qt.w:2,ut.uBearing.value=ae,ut.uTanHalf.value.set(se*(Ft/Gt),se),ut.uShow.value=qe(16,17.5,K);l.visible=Qt.w>0&&ut.uHorizon.value<1.05&&K>=16;const Nt=Math.max(.02,qe(G,A,K));lt.uRise.value=Nt,P.scale.set(1,1,1),P.updateMatrixWorld(!0),P.userData.cull(r.projectionMatrix,l.visible&&K>=17,K<B,K>=G+1.2),n.resetState(),K<T&&e.terrain&&n.clearDepth(),n.render(s,r),c&&typeof window<"u"&&(window.__cityCam=r.projectionMatrix.clone()),l.visible=!1,We=!0,Ht=P.userData.stats()}else if(K>=js&&!c){const P=y(),X=P?yt(P):null;if(X){const U=Et(X);s.children.forEach(lt=>{lt.isGroup&&(lt.visible=lt===U)}),U.userData.ink.opacity=.25+.3*qe(js,16.5,K),U.updateMatrixWorld(!0);const O=e.terrain?mt(X.origin.lng,X.origin.lat)??0:0;r.projectionMatrix=new so().fromArray(_e).multiply(new so().fromArray(vn([X.origin.lng,X.origin.lat],O,to))),n.resetState(),e.terrain&&n.clearDepth(),n.render(s,r),We=!0}}for(const P of Ko){if(!Kr(P,i))continue;const X=Gs(P.lat,K),U=We&&P.city_look?1:Qr(P.length_m,X),O=(Number(P.length_m)||100)*U/X,lt=e.project([P.lng,P.lat]);if(lt.x<-O||lt.x>Ft+O||lt.y<-O||lt.y>Gt+O)continue;const bt=h(P);if(!bt)continue;s.children.forEach(wt=>{wt.isGroup&&(wt.visible=wt===bt)}),bt.scale.setScalar(U),bt.updateMatrixWorld(!0),Gn.opacity=Br(O)*(c?.55+.45*(1-qe(150,450,Ge(P.lng,P.lat))):1);const ft=bt.getObjectByName("amphitheatre-ink");if(ft){const wt=6.7*Gt/(Math.max(1,Ge(P.lng,P.lat))*2*se);ft.material.uniforms.uOpacity.value=(We?.3:.12)+(We?.5:.68)*qe(4,18,wt)}Mt.push({lm:P,x:lt.x,y:lt.y,r:O*.55}),r.projectionMatrix=new so().fromArray(_e).multiply(new so().fromArray(vn([P.lng,P.lat],ro(P)??ko(P),to))),n.resetState(),e.terrain&&!We&&n.clearDepth(),n.render(s,r)}n.resetState(),c&&typeof window<"u"&&(window.__cityStats={calls:n.info.render.calls,triangles:n.info.render.triangles,city:Ht})}};e.addLayer(_t);const xt=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],zt=()=>xt.some(M=>e[M]?.isEnabled?.()),qt=M=>Mt.find(D=>Math.hypot(M.x-D.x,M.y-D.y)<=D.r);let Ut=!1;const te=M=>{const D=xt.filter(Ft=>e[Ft]?.isEnabled?.());D.forEach(Ft=>e[Ft].disable()),Ut=!0;const K=()=>{Ut=!1,D.forEach(Ft=>e[Ft]?.enable?.())};e.once("moveend",K);const at=c?pt():null;if(at){at.fov&&e.setVerticalFieldOfView(at.fov),e.flyTo({center:at.center,zoom:Math.min(at.zoom,e.getMaxZoom()),pitch:at.pitch,bearing:at.bearing,duration:7e3,essential:!0});return}e.flyTo({center:[M.lng,M.lat],zoom:Math.min(qn,e.getMaxZoom()),pitch:Or,bearing:e.getBearing(),duration:Hr,essential:!0})},ee=M=>{if(Ut||!zt())return;const D=qt(M.point);D&&e.getZoom()<qn-.5&&te(D.lm)},Ct=M=>{const D=!Ut&&zt()&&qt(M.point)&&e.getZoom()<qn-.5;e.getCanvas().style.cursor=D?"pointer":""};return e.on("click",ee),e.on("mousemove",Ct),{setYear(M){i=Number(M),e.triggerRepaint()},flyTo(M){const D=Ko.find(K=>K.id===M);D&&te(D)},destroy(){e.off("click",ee),e.off("mousemove",Ct),e.off("moveend",q),e.off("zoomend",q),e.off("zoom",q);for(const M of ot.values())M!=="pending"&&M.removeGround?.();try{b&&e.setTerrain(null)}catch{}try{e.getLayer("map-landmarks")&&e.removeLayer("map-landmarks")}catch{}try{e.getLayer(p)&&e.removeLayer(p),e.getSource(p)&&e.removeSource(p)}catch{}s.traverse(M=>{M.geometry?.dispose?.(),M.material!==Gn&&M.material?.dispose?.()})}}}export{Rn as CITIES,Le as CITY_ZOOM,js as FABRIC_ZOOM,Bn as ICON_PX,Ko as LANDMARKS,ci as addMapLandmarks,Qr as iconScale,Br as inkAt,Gs as metresPerPixel,Kr as standsIn};
