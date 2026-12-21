import{Color as vt,BufferGeometry as Je,Float32BufferAttribute as ho,Mesh as Ze,MeshLambertMaterial as Us,DoubleSide as Wo,LineSegments as Bs,EdgesGeometry as Gs,LineBasicMaterial as Vs,Group as so,Vector3 as qe,Vector2 as xo,ShaderMaterial as No,InstancedMesh as Qs,InstancedBufferAttribute as Ks,BufferAttribute as Wt,InstancedBufferGeometry as ma,InstancedInterleavedBuffer as ga,InterleavedBufferAttribute as mn,Matrix4 as no,Quaternion as va,DataTexture as as,RedFormat as rs,UnsignedByteType as ya,NearestFilter as is,FloatType as ba,Frustum as xa,Sphere as wa,Camera as Ma,Scene as ka,AmbientLight as za,DirectionalLight as Aa,WebGLRenderer as Sa,Vector4 as ls,Box3 as Ea}from"./three.module-CpB-wl7P.js";import{G as Zs}from"./GLTFLoader-Cx-cYDhM.js";import{a as gn}from"./maplibre-compat-DILjYZnq.js";import{w as _a}from"./lesson-map-CY8zj_Eo.js";import"./vite-helpers-DqutJMZx.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const Ia=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],Ta=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],Yo={landmarks:Ia,cities:Ta},cs=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],fs=["#c8835f","#bf7756","#cf9068","#b86f4f"],Fa="#4e3a2a",hs=.4,Ra=.45,us=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},Pa=(e,t,s)=>{const i=s<8?2+Math.floor(e()*2):3+Math.floor(e()*3);return Math.min(i*3.3,6+Math.max(t,s))};function La(e,t,s=()=>0){const i=111320*Math.cos(t.lat*Math.PI/180),r=110574,a=s(t.lng,t.lat),d=us(e.length*7919),n=[],l=[],m=new vt,u=(T,C,J,tt)=>{n.push(...T,...C,...J);for(let q=0;q<3;q++)l.push(tt.r,tt.g,tt.b)},c=(T,C,J,tt,q)=>{u(T,C,J,q),u(T,J,tt,q)},g=T=>Math.hypot((T[0]-t.lng)*i,(T[1]-t.lat)*r),f=Math.min(...[0,1].map(T=>Math.max(...e.map(C=>Math.abs((C[T]-(T?t.lat:t.lng))*(T?r:i))))))||1,p=us(4243),v=e.filter(T=>{const C=g(T)/f;return C<.6||p()>(C-.6)/.4});for(const[T,C,J,tt,q,j]of v){const D=j&&j>3?Math.min(j,30):Pa(d,J,tt),$=(T-t.lng)*i,F=-(C-t.lat)*r,L=s(T,C)-a,rt=q*Math.PI/180,Et=[Math.sin(rt),-Math.cos(rt)],mt=[Math.cos(rt),Math.sin(rt)],_t=(ee,Ct,M)=>[$+Et[0]*ee+mt[0]*Ct,M,F+Et[1]*ee+mt[1]*Ct],Tt=J/2,zt=tt/2;m.set(cs[Math.floor(d()*cs.length)]).multiplyScalar(.94+d()*.1);const Q=m.clone().multiplyScalar(.9),nt=[[-Tt,-zt],[Tt,-zt],[Tt,zt],[-Tt,zt]];for(let ee=0;ee<4;ee++){const[Ct,M]=nt[ee],[H,K]=nt[(ee+1)%4],it=L+D*.3;c(_t(Ct,M,L),_t(H,K,L),_t(H,K,it),_t(Ct,M,it),Q),c(_t(Ct,M,it),_t(H,K,it),_t(H,K,L+D),_t(Ct,M,L+D),m)}const Z=new vt(fs[Math.floor(d()*fs.length)]).multiplyScalar(.95+d()*.1),ct=Z.clone().multiplyScalar(.82),pt=Tt+hs,bt=zt+hs,At=Math.min(bt*Ra,6),gt=Math.max(0,pt-bt),Mt=L+D+At,qt=[_t(-pt,-bt,L+D),_t(pt,-bt,L+D),_t(pt,bt,L+D),_t(-pt,bt,L+D)],Ut=_t(-gt,0,Mt),te=_t(gt,0,Mt);c(qt[0],qt[1],te,Ut,Z),c(qt[2],qt[3],Ut,te,ct),u(qt[1],qt[2],te,Z),u(qt[3],qt[0],Ut,ct)}const h=new Je;h.setAttribute("position",new ho(n,3)),h.setAttribute("color",new ho(l,3)),h.computeVertexNormals();const b=new Ze(h,new Us({vertexColors:!0,flatShading:!0,side:Wo})),y=new Bs(new Gs(h,30),new Vs({color:Fa,transparent:!0,opacity:.45})),z=new so;return z.add(b,y),z.traverse(T=>{T.frustumCulled=!1}),z.userData.ink=y.material,z}const qa="#eee0c6",Xs="#ead6b8",Js="#cbe4f8",sn="#f4f1e6",Ca="#b4c296",Wa="#c6d1bd",Na="#dfeaf2",He="#3a2a1e",Ro=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],ds=["#f2d7a8","#efcaa8"],Po=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],tn="#faebd3",Ys="#e6c88e",en="#fbf3e6",ps="#fff8ef",ms="#ecdcbc",bo="#d9e3bd",Ln="#eadcbd",gs="#7c7690",Oa="#fdf5e8",Ha="#8f7862",Da="#8f7862",$a="#6b5747",ja="#b98a5c",Ua="#9a6f47",Ba="#e2ab85",Ga="#efe2c6",vs=["#f6eeda","#edd9b8","#e6c4a2"],Va="#b9cfd2",ta="#c3d2a0",qn=["#999e50","#8a9248","#a3a657"],Qa="#c4c56f",Ka="#717a40",Bn="#a07c58",Za={azimuth:315,altitude:50},Xa=(e=Za)=>{const t=e.azimuth*Math.PI/180,s=e.altitude*Math.PI/180;return new qe(Math.sin(t)*Math.cos(s),Math.sin(s),-Math.cos(t)*Math.cos(s)).normalize()},Cn={landmark:1.6,eave:1.65,corner:1.3,side:1.4,ridge:1.1,frame:.85,fine:.7,scallop:.7},Ja=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],Ya="#2a1c11",t0="#a9d6f5",e0="#fdfbf6",o0="#9fbfd6",ys=.045,n0=.06,je=.48,s0=.42,vn=.52,Wn=.15,a0=.045,Lo=64,It={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},Nn=[650,3600],On=[500,1300],r0=e=>({haze:[Math.max(Nn[0],e*1.3),Math.max(Nn[1],e*3)],ink:[Math.max(On[0],e*1.2),Math.max(On[1],e*2.6)]}),po=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new xo(...Nn)},uInkFade:{value:new xo(...On)},uPx:{value:1},uResolution:{value:new xo(1,1)},uFade:{value:1},uSunDir:{value:Xa()},uHazeCol:{value:new vt(qa)},uShadeMul:{value:i0()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uEye:{value:new qe(0,1e6,0)}});function i0(e=Oa){const t=new vt(e);return new qe(t.r,t.g,t.b)}const l0=`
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
  vec2 uv2 = ruv / ${Lo.toFixed(1)};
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
}`,c0=`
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
const float ROUND = ${Wn.toFixed(3)};
const float LIP = ${a0.toFixed(3)};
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
  vec3 nT = normalize(vec3(ROUND * x2 / (0.47 * ${je.toFixed(2)} * sqrt(1.0 - x2 * x2)), LIP * perM.y, 1.0));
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
  vec2 gq0 = q * vec2(${je.toFixed(2)}, ${vn.toFixed(2)}) + id * 3.7;
  float mott = vnoise(gq0 * 9.0) * 0.6 + vnoise(gq0 * 23.0) * 0.4 - 0.5;
  clay *= 1.0 + 0.22 * mott;
  clay *= 1.0 - 0.16 * smoothstep(0.55, 1.0, q.y);                    // dirt washed down against the tile above

  float dark = 0.38 * (1.0 - smoothstep(0.30, 0.92, lit)) + 0.32 * shadow;
  vec3 c3 = clay * mix(vec3(1.0), vec3(0.58, 0.42, 0.36), clamp(dark * 1.7, 0.0, 1.0));
  c3 *= 1.0 + 0.16 * smoothstep(0.86, 0.99, lit) * (1.0 - shadow);     // the light on the round
  c3 = mix(c3, clay * vec3(0.30, 0.19, 0.15), 0.85 * smoothstep(0.62, 0.95, depth));   // the channel
  vec3 pen3 = vec3(0.075, 0.042, 0.028);
  float mPx = ${je.toFixed(2)} * fw.x;                                   // metres to a pixel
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

  vec3 col = vColor * (1.0 + ${ys.toFixed(3)} * drift(vWorld));

  if (abs(vMat - 1.0) < 0.5) {
    // The roof field, drawn as the target's pen draws a near roof: every curved tile a little barrel, lit on its round
    // and darker into the joints, its lower end a scalloped arc, and a fine pen line along that arc and up every joint
    // (the course lines the target inks one by one). Tile to tile the clay varies. Everything fades with the size of
    // a course on screen, so a far roof is a calm wash.
    vec2 t = vRuv / vec2(${je.toFixed(2)}, ${vn.toFixed(2)});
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
      vec2 perM = 1.0 / vec2(${je.toFixed(2)}, ${vn.toFixed(2)});
      vec3 V = normalize(vWorld - uEye);
      vec2 dir = vec2(dot(V, Eu), dot(V, Sv)) * perM / max(-dot(V, N), 0.2);   // tiles travelled per metre of depth
      vec3 sun = normalize(uSunDir);
      vec3 L = vec3(dot(sun, Eu), dot(sun, Sv), max(dot(sun, N), 0.25));
      vec3 base = vColor * (1.0 + ${ys.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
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
    float t = vRuv.y / ${s0.toFixed(2)};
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

  col *= 1.0 - ${n0.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
}`;function qo(e=po(),t={}){const s=new No({uniforms:e,vertexShader:l0,fragmentShader:c0,vertexColors:!0,side:Wo,transparent:!1,depthWrite:!0,depthTest:!0});return s.defines={},t.variants&&(s.defines.VARIANTS=""),t.hideNear&&(s.defines.HIDE_NEAR=""),s}const bs=19,xs=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],f0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],h0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function Oo(e=0){const t=[],s=[],i=[],r=[];let a=0;const d=(m,u,c,g,f=1,p=null)=>{let v=f0(xs(u,m),xs(c,m)),[h,b,y]=p??[[0,0],[0,0],[0,0]];const z=h0(v,g)<0;z&&([u,c]=[c,u],[b,y]=[y,b],v=v.map(q=>-q));const T=Math.hypot(...v);if(T<1e-12)return;let[C,J,tt]=Array.isArray(f)?f:[f,f,f];z&&([J,tt]=[tt,J]);for(const[q,j,D]of[[m,h,C],[u,b,J],[c,y,tt]])t.push(q[0],q[1],q[2]),s.push(v[0]/T,v[1]/T,v[2]/T),i.push(D,D,D),r.push(j[0],j[1]);a++};return{tri:d,quad:(m,u,c,g,f,p=1,v=null)=>{d(m,u,c,f,p,v&&[v[0],v[1],v[2]]),d(m,c,g,f,p,v&&[v[0],v[2],v[3]])},finish:()=>{const m=new Je,u=t.length/3;return m.setAttribute("position",new Wt(new Float32Array(t),3)),m.setAttribute("normal",new Wt(new Float32Array(s),3)),m.setAttribute("color",new Wt(new Float32Array(i),3)),m.setAttribute("height",new Wt(new Float32Array(u).fill(10),1)),m.setAttribute("mat",new Wt(new Float32Array(u).fill(e),1)),m.setAttribute("ruv",new Wt(new Float32Array(r),2)),m.userData.triangles=a,m},count:()=>a}}function Ue(e,t,s,i,r,a){e.push(s[0],s[1],s[2],0,i[0],i[1],i[2],0,r[0],r[1],r[2],0,t[0],t[1],t[2],1,a.r,a.g,a.b)}function co(e,t,s,i=256){let r=null;const a=new so;a.name=`piece-${s}`;const d=n=>{r&&(a.remove(r),r.dispose()),r=new Qs(e,t,n),r.instanceColor=new Ks(new Float32Array(n*3),3),r.frustumCulled=!1,r.name=s,r.count=0,a.add(r)};return d(i),{object:a,get mesh(){return r},get count(){return r.count},triangles:()=>r.count*(e.userData.triangles??0),fill(n){let l=0;for(const g of n)l+=g.length/bs;l>r.instanceMatrix.count&&d(Math.ceil(l*1.3));const m=r.instanceMatrix.array,u=r.instanceColor.array;let c=0;for(const g of n)for(let f=0;f<g.length;f+=bs,c++){for(let p=0;p<16;p++)m[c*16+p]=g[f+p];u[c*3]=g[f+16],u[c*3+1]=g[f+17],u[c*3+2]=g[f+18]}r.count=l,r.visible=l>0,r.instanceMatrix.needsUpdate=!0,r.instanceColor.needsUpdate=!0},dispose(){r.dispose(),e.dispose()}}}const Ko=.15,yn=.17,ea=(e,t)=>Array.from({length:t+1},(s,i)=>{const r=Math.PI*(1-i/t);return[Math.cos(r)*e,Math.sin(r)*e]});function u0(){const e=Oo(It.plaster),t=Wn+.004,s=-.1,i=.08,r=ea(1,4).map(([n,l])=>[n*je*.47,l*Wn-t]);for(let n=0;n<4;n++){const[l,m]=[r[n],r[n+1]],u=[(l[0]+m[0])/2,(l[1]+m[1])/2+t,0];e.quad([l[0],l[1],s],[m[0],m[1],s],[m[0],m[1],i],[l[0],l[1],i],u,1)}const a=[0,-t+.012,i];for(let n=0;n<4;n++)e.tri(a,[r[n][0],r[n][1],i],[r[n+1][0],r[n+1][1],i],[0,0,1],[.12,n===0?.3:.38,n===3?.3:.38]);const d=je/2;return e.quad([-d,-t,i+.01],[d,-t,i+.01],[d,-.004,-.06],[-d,-.004,-.06],[0,1,1],.6),e.finish()}function d0(){const e=Oo(It.cover),t=ea(1,4);for(let s=0;s<4;s++){const[i,r]=[t[s],t[s+1]],a=[(i[0]+r[0])/2,(i[1]+r[1])/2,0];e.quad([i[0],i[1],0],[r[0],r[1],0],[r[0],r[1],1],[i[0],i[1],1],a,1,[[0,0],[0,0],[0,Lo],[0,Lo]])}for(const[s,i]of[[0,-1],[1,1]])for(let r=1;r<4;r++)e.tri([t[0][0],t[0][1],s],[t[r][0],t[r][1],s],[t[r+1][0],t[r+1][1],s],[0,0,i],.9);return e.finish()}function p0(){const e=Oo(It.plaster),t=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],s=.06,i=.01;for(let r=0;r<t.length-1;r++){e.tri([0,0,s],[t[r][0],t[r][1],s],[t[r+1][0],t[r+1][1],s],[0,0,1],1);const a=[(t[r][0]+t[r+1][0])/2,(t[r][1]+t[r+1][1])/2-.12,0];e.quad([t[r][0],t[r][1],i],[t[r+1][0],t[r+1][1],i],[t[r+1][0],t[r+1][1],s],[t[r][0],t[r][1],s],a,.85)}return e.tri([t[0][0],0,i],[t[3][0],t[3][1],i],[t[6][0],0,i],[0,0,-1],.8),e.tri([t[1][0],t[1][1],i],[t[3][0],t[3][1],i],[t[5][0],t[5][1],i],[0,0,-1],.8),e.finish()}const wo=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Mo=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Zo=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],on=e=>{const t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function Xo(e,t,s){const i=wo(t,e),r=Math.hypot(...i)||1,a=[i[0]/r,i[1]/r,i[2]/r],d=wo(s,e),n=Zo(d,a),l=on([d[0]-a[0]*n,d[1]-a[1]*n,d[2]-a[2]*n]);let m=Mo(a,l);return m[1]<0&&(m=m.map(u=>-u)),{e:a,f:l,n:m,len:r,uv:u=>{const c=wo(u,e);return[Zo(c,a)-r/2,Zo(c,l)]}}}const m0=e=>e<.5?0:2*Math.floor((e/2-.16)/je)+1;function g0(e,t,s,i,r,a=null,d=r){const n=Xo(t,s,i),l=m0(n.len),m=n.f.map(v=>-v),u=n.n,c=Mo(u,m),g=[0,1,0],f=on([n.e[0],0,n.e[2]]);let p=Mo(f,g);Zo(p,m)<0&&(p=p.map(v=>-v));for(let v=-(l-1)/2;v<=(l-1)/2;v++){const h=n.len/2+v*je,b=[t[0]+n.e[0]*h,t[1]+n.e[1]*h,t[2]+n.e[2]*h];Ue(e,b,c,u,m,r),a&&Ue(a,[b[0]+u[0]*.02,b[1]+u[1]*.02,b[2]+u[2]*.02],Mo(g,p),g,p,d)}return l}function v0(e,t,s,i,r=Ko){const a=Math.hypot(...wo(s,t));if(a<.3)return;const d=.8*r/a,n=wo(s,t);t=[t[0]-n[0]*d,t[1]-n[1]*d,t[2]-n[2]*d],s=[s[0]+n[0]*d,s[1]+n[1]*d,s[2]+n[2]*d];const l=wo(s,t);let m=Mo([0,1,0],l);Math.hypot(...m)<1e-6&&(m=[1,0,0]),m=on(m);const u=on(Mo(l,m)),c=.25*r;Ue(e,[t[0]-u[0]*c,t[1]-u[1]*c,t[2]-u[2]*c],m.map(g=>g*r),u.map(g=>g*r),l,i)}function y0(){const e=Oo(It.timber),t=.5,s=[[[-t,-t,t],[t,-t,t],[t,t,t],[-t,t,t],[0,0,1],1],[[-t,-t,-t],[t,-t,-t],[t,t,-t],[-t,t,-t],[0,0,-1],1],[[t,-t,-t],[t,-t,t],[t,t,t],[t,t,-t],[1,0,0],1],[[-t,-t,-t],[-t,-t,t],[-t,t,t],[-t,t,-t],[-1,0,0],1],[[-t,t,-t],[t,t,-t],[t,t,t],[-t,t,t],[0,1,0],1.04],[[-t,-t,-t],[t,-t,-t],[t,-t,t],[-t,-t,t],[0,-1,0],.78]];for(const[i,r,a,d,n,l]of s)e.quad(i,r,a,d,n,l);return e.finish()}const nn=[0,1,0],Xe=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],Hn=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function we(e,t,s,i,r,a,d,n,l){Ue(e,t.at(s,i,r),Xe(t.dir,a),Xe(nn,d),Xe(t.out,n),l)}function io(e,t,s,i,r,a){const d=t.at(s[0],s[1],s[2]),n=t.at(i[0],i[1],i[2]),l=[n[0]-d[0],n[1]-d[1],n[2]-d[2]],m=Math.hypot(...l);if(m<1e-6)return;let u=Hn(l,Math.abs(l[1])/m>.99?t.out:nn);const c=Math.hypot(...u)||1;u=Xe(u,r/c);let g=Hn(u,l);const f=Math.hypot(...g)||1;g=Xe(g,r/f),Ue(e,[(d[0]+n[0])/2,(d[1]+n[1])/2,(d[2]+n[2])/2],l,g,u,a)}const Re={w:.36,h:1.15,t:.04},ws=[0,20,150,168];function b0(e,t,s,i,r,a,d,n){const l=d*Math.PI/180,m=-a*Math.cos(l),u=Math.sin(l),c=[s+a*r,.03],g=c[0]+m*Re.w/2,f=c[1]+u*Re.w/2,p=[t.dir[0]*m+t.out[0]*u,0,t.dir[2]*m+t.out[2]*u];let v=Hn(p,nn);v[0]*t.out[0]+v[2]*t.out[2]<0&&(v=Xe(v,-1)),Ue(e,t.at(g,i+Re.h/2,f),Xe(p,Re.w),Xe(nn,Re.h),Xe(v,Re.t),n);const h=[];for(const y of[.22,.78]){const z=i+Re.h*y,T=C=>{const J=t.at(c[0]+m*Re.w*C,z,c[1]+u*Re.w*C);return[J[0]+v[0]*.03,J[1],J[2]+v[2]*.03]};h.push([T(.08),T(.92)])}const b=y=>{const z=t.at(c[0]+m*Re.w*.5,y,c[1]+u*Re.w*.5);return[z[0]+v[0]*.03,z[1],z[2]+v[2]*.03]};return h.push([b(i+.04),b(i+Re.h-.04)]),h}function x0(e,t,s,i,r,a,d,n,l){const u=r+.14,c=i-s,g=(s+i)/2,f=[],p=c>3.6,v=p?.13:.08,h=p?.12:.08,b=p?.085:.05;we(e,t,g,r+.14/2+.02,a/2,c,.1,a,n);const y=p?Math.max(5,Math.round(c/.9)+1):c>2.8?4:3;for(let q=0;q<y;q++)we(e,t,s+.12+(c-.24)*q/(y-1),r-.05,(a+.12)/2,.12,.14,a+.12,l);p&&we(e,t,g,r-.02,a+.02,c+.1,.2,.1,l);const z=a-.05,T=p?Math.max(3,Math.round(c/1.25)):0,C=p?Array.from({length:T+1},(q,j)=>s+.06+(c-.12)*j/T):c>2.6?[s+.05,g,i-.05]:[s+.05,i-.05];for(const q of C)we(e,t,q,u+d/2+(p?.06:0),z,v,d+(p?.12:0),v,n);for(const q of[s+.05,i-.05])we(e,t,q,u+d/2,.05,v,d,v,l);for(const[q,j]of[[u+d,h],[u+.12,p?.09:.06]]){we(e,t,g,q,z,c,j,p?.11:.08,n);for(const D of[s+.05,i-.05])we(e,t,D,q,a/2,.07,j,a,l)}const J=u+.15,tt=u+d-.04;for(let q=0;q<C.length-1;q++){const[j,D]=[C[q]+v/2,C[q+1]-v/2];io(e,t,[j,J,z],[D,tt,z],b,n),io(e,t,[j,tt,z],[D,J,z],b,n),p||f.push([t.at(j,J,z+.04),t.at(D,tt,z+.04)],[t.at(j,tt,z+.04),t.at(D,J,z+.04)])}for(const q of[s+.05,i-.05])io(e,t,[q,J,.08],[q,tt,z-.04],b,l),io(e,t,[q,tt,.08],[q,J,z-.04],b,l);if(p){const q=C.filter((j,D)=>D===0||D===C.length-1||D%2===0);for(const j of q){const D=Math.min(Math.max(j,s+.25),i-.25);we(e,t,D,r-.55,.05,.16,.95,.1,l),io(e,t,[D,r-.92,.1],[D,r-.1,a*.78],.11,l),io(e,t,[D,r-.13,.08],[D,r-.13,a*.85],.1,l)}}else for(const q of[s+.3,i-.3])io(e,t,[q,r-.8,.04],[q,r-.1,a*.82],.1,l);return f}const Dn=1e-9,Ms=e=>{let t=0;for(let s=0;s<e.length;s++){const i=e[s],r=e[(s+1)%e.length];t+=i[0]*r[1]-r[0]*i[1]}return t};function w0(e){let t=e.map(n=>[n[0],n[1]]),s=e.map((n,l)=>l),i=e.map((n,l)=>l);if(Ms(t)<0){const n=t.length;t=t.slice().reverse(),s=t.map((l,m)=>(2*n-2-m)%n),i=i.slice().reverse()}const r=[],a=[{pts:t,src:s,vid:i}];let d=0;for(;a.length&&d++<40;){const n=a.pop(),l=n.pts.length;if(l<3)continue;let m=-1;for(let h=0;h<l&&m<0;h++){const b=n.pts[(h+l-1)%l],y=n.pts[h],z=n.pts[(h+1)%l],T=[y[0]-b[0],y[1]-b[1]],C=[z[0]-y[0],z[1]-y[1]],J=Math.hypot(...T)*Math.hypot(...C);J>Dn&&(T[0]*C[1]-T[1]*C[0])/J<-.1&&(m=h)}if(m<0||l<4){r.push(n);continue}const u=n.pts[m],c=n.pts[(m+l-1)%l],g=[u[0]-c[0],u[1]-c[1]];let f=null;for(let h=0;h<l;h++){if(h===m||h===(m+l-1)%l)continue;const b=n.pts[h],y=n.pts[(h+1)%l],z=[y[0]-b[0],y[1]-b[1]],T=g[0]*z[1]-g[1]*z[0];if(Math.abs(T)<Dn)continue;const C=((b[0]-u[0])*z[1]-(b[1]-u[1])*z[0])/T,J=((b[0]-u[0])*g[1]-(b[1]-u[1])*g[0])/T;C>1e-6&&J>=-1e-6&&J<=1+1e-6&&(!f||C<f.t)&&(f={t:C,m:h,s:J,at:[u[0]+g[0]*C,u[1]+g[1]*C]})}if(!f){r.push(n);continue}const p={pts:[],src:[],vid:[]},v={pts:[],src:[],vid:[]};for(let h=m;p.pts.push(n.pts[h]),p.src.push(n.src[h]),p.vid.push(n.vid[h]),h!==f.m;h=(h+1)%l);f.s<1-1e-6?(p.pts.push(f.at),p.src.push(-1),p.vid.push(-1)):p.src[p.src.length-1]=-1,f.s<1-1e-6&&(v.pts.push(f.at),v.src.push(n.src[f.m]),v.vid.push(-1));for(let h=(f.m+1)%l;h!==m;h=(h+1)%l)v.pts.push(n.pts[h]),v.src.push(n.src[h]),v.vid.push(n.vid[h]);v.pts.push(u),v.src.push(-1),v.vid.push(n.vid[m]),a.push(p,v)}return r.push(...a),r.filter(n=>n.pts.length>=3&&Math.abs(Ms(n.pts))>.02)}const bn=(e,t,s)=>{const i=[],r=e.length;for(let a=0;a<r;a++){const d=e[a],n=e[(a+1)%r],l=t(d),m=t(n),u=l<=1e-9,c=m<=1e-9;if(u&&i.push(d),u!==c){const g=l/(l-m),f={x:d.x+(n.x-d.x)*g,z:d.z+(n.z-d.z)*g,label:u?s:d.label};i.push(f)}}return i};function M0(e,t,s=null,i=null){const r=e.length,a=e.map((f,p)=>{const v=e[(p+1)%r],h=Math.hypot(v[0]-f[0],v[1]-f[1])||1,b=(v[0]-f[0])/h,y=(v[1]-f[1])/h;return{a:f,nx:-y,nz:b,len:h}}),d=(f,p,v)=>(p-a[f].a[0])*a[f].nx+(v-a[f].a[1])*a[f].nz,n=f=>a[f].len<1?0:t[f].over||0;let l=e.map((f,p)=>{const v=(p+r-1)%r,h=n(v),b=n(p);if(s?.has(p))return{x:f[0],z:f[1],label:`P${p}`};const y=a[v].nx*a[p].nz-a[v].nz*a[p].nx;if(Math.abs(y)<.2){const q=Math.min(h,b),j=a[v].nx+a[p].nx,D=a[v].nz+a[p].nz,$=Math.hypot(j,D)||1;return{x:f[0]-j/$*q,z:f[1]-D/$*q,label:`P${p}`}}const z=(-h*a[p].nz+b*a[v].nz)/y,T=(-b*a[v].nx+h*a[p].nx)/y,C=Math.hypot(z,T),J=1.5*Math.max(h,b,.01),tt=C>J?J/C:1;return{x:f[0]+z*tt,z:f[1]+T*tt,label:`P${p}`}});for(let f=0;f<r;f++)n(f)>0||a[f].len<.05||(l=bn(l,p=>-d(f,p.x,p.z),`P${f}`));for(const f of i??[])l=bn(l,p=>-((p.x-f.a[0])*f.n[0]+(p.z-f.a[1])*f.n[1]),`P${f.edge}`);const m=[],u=new Map;for(let f=0;f<r;f++){if(!t[f].eave||a[f].len<.05)continue;const p=m.find(v=>a[f].nx*a[v].nx+a[f].nz*a[v].nz>.9995&&Math.abs(d(v,a[f].a[0],a[f].a[1]))<.05);if(p!==void 0){u.get(p).push(f);continue}m.push(f),u.set(f,[f])}const c=[];let g=0;for(const f of m){let p=l;for(const v of m)if(v!==f&&(p=bn(p,h=>d(f,h.x,h.z)-d(v,h.x,h.z),`F${v}`),p.length<3))break;if(!(p.length<3)){p=p.map(v=>({...v,d:d(f,v.x,v.z)}));for(const v of p)g=Math.max(g,v.d);c.push({edge:f,group:u.get(f),ring:p})}}return{faces:c,maxD:g,dist:d,eaves:m}}function k0(e,t,s){const i=e.length,r=e[t],a=e[(t+1)%i];if(!s.eaves.length)return[{t:0,d:0},{t:1,d:0}];const d=m=>{const u=r[0]+(a[0]-r[0])*m,c=r[1]+(a[1]-r[1])*m;let g=1/0;for(const f of s.eaves)g=Math.min(g,s.dist(f,u,c));return Math.max(0,g)},n=[0,1],l=s.eaves.map(m=>[s.dist(m,r[0],r[1]),s.dist(m,a[0],a[1])]);for(let m=0;m<l.length;m++)for(let u=m+1;u<l.length;u++){const c=l[m][0]-l[u][0],g=l[m][1]-l[u][1];if(Math.abs(c-g)<Dn)continue;const f=c/(c-g);f>1e-4&&f<1-1e-4&&n.push(f)}return n.sort((m,u)=>m-u),n.filter((m,u)=>u===0||m-n[u-1]>1e-4).map(m=>({t:m,d:d(m)}))}const Ke=3.2,xn=.45,z0=.2,A0=.25,ks=Math.tan(15*Math.PI/180),S0=Math.tan(22*Math.PI/180),E0=1.5,_0=.5,I0=350,T0=["insula","domus","shop","warehouse"],zs=.12,As=.9,yo=1.4,Uo=2.7,F0=.1,Ss=1.3,R0=.45,ie=.04,ye=1,P0=3,Ae=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},_o=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],L0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],q0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Jt=(e,t,s)=>Math.max(t,Math.min(s,e)),ze=[0,1,0];function oa(e){const t=e.polygon.map(f=>[f[0],f[1]]);t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop();const s=t.length,i=new Set(e.shared??[]),r=t.reduce((f,p)=>f+p[0],0)/s,a=t.reduce((f,p)=>f+p[1],0)/s,d=e.front??[r,a],n=f=>{const p=t[f],v=t[(f+1)%s],h=v[0]-p[0],b=v[1]-p[1],y=h*h+b*b||1,z=Jt(((d[0]-p[0])*h+(d[1]-p[1])*b)/y,0,1);return Math.hypot(d[0]-(p[0]+z*h),d[1]-(p[1]+z*b))};let l=-1;for(let f=0;f<s;f++)!i.has(f)&&(l<0||n(f)<n(l))&&(l=f);l<0&&(l=0);let m=0;for(let f=0;f<s;f++)m+=t[f][0]*t[(f+1)%s][1]-t[(f+1)%s][0]*t[f][1];m=Math.abs(m)/2;const u=t[l],c=t[(l+1)%s],g=Math.hypot(c[0]-u[0],c[1]-u[1])||1;return{poly:t,n:s,street:l,cx:r,cz:a,area:m,width:g,depth:m/g}}function C0(e,t){if(Math.max(1,e.floors|0||2)>=3)return"insula";if(e.shops)return"shop";const i=((e.seed??1)>>>3)%10;return t.area>=150&&i<2?"warehouse":t.area>=95&&t.depth>=9?"domus":"shop"}function W0(e,t,s,i=Ae(e.seed??1),r={}){const a=r.detail?1:0,d=a===1&&r.eaves!==!1,n=Ae(((e.seed??1)>>>0^2654435769)>>>0),l=oa(e),{poly:m,n:u,street:c,cx:g,cz:f}=l,p=T0.includes(e.type)?e.type:C0(e,l),v=new Set(e.shared??[]),h=Math.max(1,e.floors|0||2),b=t-E0-(e.podium??0),y=t+h*Ke;e.front;const z=new vt(i()<.125?ds[Math.floor(i()*ds.length)]:Ro[Math.floor(i()*Ro.length)]),T=new vt(Po[Math.floor(i()*Po.length)]).multiplyScalar(.93+i()*.12),C=o=>({eave:o.clone().multiplyScalar(1.03),ridge:o.clone().multiplyScalar(.94)}),J=T.clone().multiplyScalar(.7),tt=C(T),q=C(T.clone().multiplyScalar(.94+i()*.1)),j=ks+i()*(S0-ks),D=new vt(Ba).multiplyScalar(.95+i()*.1),$=(p==="warehouse"?i()<.6:p==="insula"&&i()<.15)&&!e.monument;e.monument&&z.set(tn).lerp(new vt(Ro[0]),.4);const F=p==="warehouse"&&$?D:z,L=$?D:z,rt=F.clone().multiplyScalar(.76),Et=F.clone().multiplyScalar(.88),mt=L.clone().multiplyScalar(.88),_t=L.clone().multiplyScalar(.74),Tt=z.clone().multiplyScalar(1.05),zt=z.clone().multiplyScalar(.86),Q=new vt(Da),nt=new vt(Ha),Z=new vt(ja),ct=new vt(Ua),pt=new vt(tn);new vt(Bn);const bt=[],At=[],gt=[],Mt=[],qt=[],Ut=[],te=[],ee=[],Ct=[],M=[],H={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let K=0,it=0,Rt=0,Gt=0,Vt=0,at=0;const ne=Ae(((e.seed??1)>>>0^5370206)>>>0),se=Ae(((e.seed??1)>>>0^239589)>>>0),De=Ae(((e.seed??1)>>>0^41953)>>>0),ae=(o,x,w,R,W,P=0,_=It.plaster,O=null)=>{let[k,V,et]=Array.isArray(W)?W:[W,W,W],[ot,E,U]=O??[null,null,null],S=L0(_o(x,o),_o(w,o));q0(S,R)<0&&([x,w]=[w,x],[V,et]=[et,V],[E,U]=[U,E],S=[-S[0],-S[1],-S[2]]);const st=Math.hypot(...S);if(!(st<1e-9)){S=S.map(yt=>yt/st);for(const[yt,jt,Kt]of[[o,k,ot],[x,V,E],[w,et,U]])bt.push(yt[0],yt[1],yt[2]),At.push(S[0],S[1],S[2]),gt.push(jt.r,jt.g,jt.b),Mt.push(Math.max(0,yt[1]-t)),qt.push(P),Ut.push(_),te.push(Kt?Kt[0]:0,Kt?Kt[1]:0);K++}},Dt=(o,x,w,R,W,P,_,O)=>{ae(o,x,w,W,P,_,O),ae(o,w,R,W,P,_,O)},Se=(o,x,w,R,W)=>{const P=Xo(o,x,w);ae(o,x,w,ze,[W.eave,W.eave,W.ridge],0,It.roof,[P.uv(o),P.uv(x),P.uv(w)]),R&&ae(o,w,R,ze,[W.eave,W.ridge,W.ridge],0,It.roof,[P.uv(o),P.uv(w),P.uv(R)])},kt=(o,x,w)=>{w&&ee.push([o[0],o[1],o[2],x[0],x[1],x[2],w])},Be=T.clone().multiplyScalar(1.06),ko=(o,x,w,R,W=tt)=>{!d||!R||g0(H.eave,o,x,w,W.eave,R==="eave"&&p==="domus"&&!e.back&&!e.court?H.antefix:null,Be)},ao=(o,x,w,R,W=tt)=>{if(!R)return;if(!d){kt(o,x,R);return}ko(o,x,w,R,W);const P=Xo(o,x,w),_=P.f.map(et=>-et),O=P.n,k=[O[1]*_[2]-O[2]*_[1],O[2]*_[0]-O[0]*_[2],O[0]*_[1]-O[1]*_[0]],V=(et,ot,E,U)=>[et[0]+k[0]*ot+O[0]*E+_[0]*U,et[1]+k[1]*ot+O[1]*E+_[1]*U,et[2]+k[2]*ot+O[2]*E+_[2]*U];kt(V(o,0,-.155,.085),V(x,0,-.155,.085),R)},Ye=T.clone().multiplyScalar(.99),Ee=(o,x,w=Ko)=>{a&&v0(H.imbrex,o,x,Ye,w)},Ce=o=>{const x=m[o],w=m[(o+1)%u],R=Math.hypot(w[0]-x[0],w[1]-x[1]),W=(w[0]-x[0])/(R||1),P=(w[1]-x[1])/(R||1);let _=P,O=-W;return(g-(x[0]+w[0])/2)*_+(f-(x[1]+w[1])/2)*O>0&&(_=-_,O=-O),{len:R,out:[_,0,O],dir:[W,0,P],sh:s?.[o]??0,at:(V,et,ot=0)=>[x[0]+W*V+_*ot,et,x[1]+P*V+O*ot]}},Ht=(o,x,w,R,W,P,_=0,O=o.sh,k=It.plaster)=>Dt(o.at(x,R,_),o.at(w,R,_),o.at(w,W,_),o.at(x,W,_),o.out,P,O,k),A=(o,x,w,R,W,P,_=ie,O=It.window)=>{const k=o.at(x,R,_),V=o.at(w,R,_),et=o.at(w,W,_),ot=o.at(x,W,_);ae(k,V,et,o.out,P,o.sh,O,[[0,0],[1,0],[1,1]]),ae(k,et,ot,o.out,P,o.sh,O,[[0,0],[1,1],[0,1]])},B=o=>{const x=y-.05;if(!a){Ht(o,0,o.len,y-ye,x,rt,0,o.sh,It.band);return}Ht(o,0,o.len,y-ye,y-ye*.55,Et,0,o.sh,It.band),Ht(o,0,o.len,y-ye*.55,x,rt,0,o.sh,It.band)},I=(o,x,w,R,W,P,_)=>{const O=[...new Set([R,W,..._.flatMap(S=>[S.y0,S.y1])])].filter(S=>S>=R&&S<=W).sort((S,st)=>S-st);let k=null;for(let S=0;S<O.length-1;S++){const st=O[S],yt=O[S+1];if(yt-st<1e-6)continue;const jt=_.filter(lt=>lt.y0<=st+1e-6&&lt.y1>=yt-1e-6).sort((lt,Y)=>lt.s0-Y.s0);if(!jt.length){k??=st;continue}k!==null&&(Ht(o,x,w,k,st,P),k=null);let Kt=x;for(const lt of jt)lt.s0>Kt+1e-4&&Ht(o,Kt,lt.s0,st,yt,P),Kt=Math.max(Kt,lt.s1);Kt<w-1e-4&&Ht(o,Kt,w,st,yt,P)}k!==null&&Ht(o,x,w,k,W,P);const V=P.clone().multiplyScalar(.9),et=P.clone().multiplyScalar(.78),ot=P.clone().multiplyScalar(1.02),E=o.dir,U=[-E[0],0,-E[2]];for(const S of _){const st=-S.depth;S.bare?A(o,S.s0,S.s1,S.y0,S.y1,S.back,st):Ht(o,S.s0,S.s1,S.y0,S.y1,S.back,st,1,It.opening),Dt(o.at(S.s0,S.y0),o.at(S.s0,S.y0,st),o.at(S.s0,S.y1,st),o.at(S.s0,S.y1),E,V,o.sh),Dt(o.at(S.s1,S.y0),o.at(S.s1,S.y0,st),o.at(S.s1,S.y1,st),o.at(S.s1,S.y1),U,V,o.sh),Dt(o.at(S.s0,S.y1),o.at(S.s1,S.y1),o.at(S.s1,S.y1,st),o.at(S.s0,S.y1,st),[0,-1,0],et,1),Dt(o.at(S.s0,S.y0),o.at(S.s1,S.y0),o.at(S.s1,S.y0,st),o.at(S.s0,S.y0,st),ze,ot,o.sh);const yt=[o.at(S.s0,S.y0,.02),o.at(S.s1,S.y0,.02),o.at(S.s1,S.y1,.02),o.at(S.s0,S.y1,.02)];for(let jt=0;jt<4;jt++)kt(yt[jt],yt[(jt+1)%4],S.bare?"fine":"frame");S.frame&&(Ht(o,S.s0-.12,S.s0,S.y0,S.y1,xt,.012),Ht(o,S.s1,S.s1+.12,S.y0,S.y1,xt,.012),Ht(o,S.s0-.12-.05,S.s1+.12+.05,S.y1,S.y1+.16,xt,.012),kt(o.at(S.s0-.12-.05,S.y1+.16,.012+.01),o.at(S.s1+.12+.05,S.y1+.16,.012+.01),"frame"))}},X=(o,x,w,R,W,P,_=.95)=>{const O=Jt(Math.floor(o.len/Uo),1,6),k=Jt(P,2,o.len-1),V=Jt(o.len/O*(R+.5),k/2+.3,o.len-k/2-.3),et=V-k/2,ot=V+k/2,E=t+W*Ke+.25,U=.14,S=.95;if(x.push({s0:V-.5,s1:V+.5,y0:E+U,y1:Math.min(E+U+2,y-ye),depth:.25,back:Q}),a){for(const[st,yt]of x0(H.box,o,et,ot,E,_,S,Z,ct))kt(st,yt,"fine");kt(o.at(et,E+U+S+.04,_),o.at(ot,E+U+S+.04,_),"side"),kt(o.at(et,E-.02,_+.02),o.at(ot,E-.02,_+.02),"side")}else{Ht(o,V-.5,V+.5,E+U,E+U+2,Q,ie,1,It.opening),Dt(o.at(et,E+U,0),o.at(ot,E+U,0),o.at(ot,E+U,_),o.at(et,E+U,_),ze,Z,0,It.timber),Dt(o.at(et,E,0),o.at(ot,E,0),o.at(ot,E,_),o.at(et,E,_),[0,-1,0],ct,1,It.timber),Ht(o,et,ot,E,E+U+S,Z,_);for(const st of[et,ot]){const yt=st===et?[-1,1]:[1,-1],jt=_o(o.at(yt[0],0,0),o.at(0,0,0));Dt(o.at(st,E,0),o.at(st,E,_),o.at(st,E+U+S,_),o.at(st,E+U+S,0),jt,ct,o.sh,It.timber),ae(o.at(st+yt[1]*.25,E,0),o.at(st+yt[1]*.25,E,_*.9),o.at(st+yt[1]*.25,E-.75,0),jt,ct,1,It.timber)}kt(o.at(et,E+U+S,_),o.at(ot,E+U+S,_),"corner"),kt(o.at(et,E,_),o.at(ot,E,_),"corner"),kt(o.at(et,E,_),o.at(et,E+U+S,_),"corner"),kt(o.at(ot,E,_),o.at(ot,E+U+S,_),"corner")}w.push({f:W,k:R}),M.includes("balcony")||M.push("balcony")},G=As/2,N=(o,x,w,R=[],W=1,P=!1)=>{const _=Jt(Math.floor(o.len/Uo),1,6),O=o.len/_;let k=0;for(let V=W;V<h;V++)for(let et=0;et<_&&k<x;et++){if(w&&[].concat(w).some(lt=>lt.f===V&&lt.k===et)||i()<F0)continue;const ot=Jt(O*(et+.5)+(i()-.5)*.3,G+.6,Math.max(G+.6,o.len-G-.6)),E=t+V*Ke+.8,U=n()<R0,S=n()<.6,st=n()<.5?-1:1,yt=[ws[Math.floor(n()*4)],ws[Math.floor(n()*4)]],jt=U?S?[[-1,yt[0]],[1,yt[1]]]:[[st,yt[0]]]:[];if(ot-G>.3&&ot+G<o.len-.3&&!R.some(lt=>lt.s0<ot+G+.1&&lt.s1>ot-G-.1&&lt.y0<E+yo&&lt.y1>E))if(k++,it++,Rt+=jt.length,a){const lt=!P||d;if(R.push({s0:ot-G,s1:ot+G,y0:E,y1:E+yo,depth:zs,back:nt,bare:!lt,frame:lt}),P||(we(H.box,o,ot,E-.04,.05,As+.2,.08,.14,ft),Vt++),lt&&!jt.length){const Y=-zs+.015;for(const Ft of[-.5,0,.5])kt(o.at(ot+Ft*G,E,Y),o.at(ot+Ft*G,E+yo,Y),"fine")}for(const[Y,Ft]of lt?jt:[]){at++;for(const[Pt,Zt]of b0(H.box,o,ot,E,G,Y,Ft,o.sh>.5?ct:Z))kt(Pt,Zt,"fine")}}else{A(o,ot-G,ot+G,E,E+yo,nt);for(const[lt,Y]of P?[]:jt)Y>=90?Ht(o,ot+lt*(G+.04)+Math.min(0,lt)*.32,ot+lt*(G+.04)+Math.max(0,lt)*.32,E-.03,E+yo+.03,Z,ie,o.sh,It.timber):Ht(o,ot+Math.min(0,lt)*G,ot+Math.max(0,lt)*G,E,E+yo,Z,ie*1.5,o.sh,It.timber)}}return _},ft=pt.clone().lerp(z,.35).multiplyScalar(1.1),xt=pt.clone().lerp(z,.5).multiplyScalar(1.07),ht=pt.clone().multiplyScalar(1.02),wt=new vt($a),oe=wt.clone().multiplyScalar(1.12),Qt=wt.clone().multiplyScalar(1.2),ut=new vt(1,1,1),Nt={amphora:new vt(1.12,2.15,3.3),dolium:new vt(1.36,2.95,4.3),bowl:new vt(1.39,3.3,5)},$t=(o,x,w,R,W,P)=>{const _=ne()*Math.PI*2,O=Math.cos(_)*P,k=Math.sin(_)*P;Ue(H[o],x.at(w,R,W),[O,0,k],[0,P,0],[-k,0,O],se()<.7?Nt[o]:ut)},Bt=o=>{const x=p==="insula"||p==="shop",w=Math.min(t+(p==="warehouse"?3:x?2.75:2.5),y-ye-.05),R=[],W=(p==="warehouse"||x&&i()<.22)&&w+.45<=Math.min(t+Ke,y-ye)?.45:0;if(x){const k=o.len<3.4?1:Jt(Math.floor((o.len-.5)/3.5),1,4),V=o.len/k,et=e.shops?.92:p==="shop"?.6:.7;let ot=!1;for(let E=0;E<k;E++){const U=i()<et||E===k-1&&!ot,S=Jt(Math.min(3,V-.8)*(.9+i()*.1),1.1,3);if(!U||S>o.len-.5)continue;ot=!0;const st=V*(E+.5);R.push({s0:st-S/2,s1:st+S/2,kind:"taberna"})}}else if(p==="domus"){const k=Math.min(1.6,o.len-1);k>.8&&(e.shops&&o.len>=9.5&&R.push({s0:o.len*.2-1.3,s1:o.len*.2+1.3,kind:"taberna"}),R.push({s0:o.len/2-k/2,s1:o.len/2+k/2,kind:"door"}),e.shops&&o.len>=9.5&&R.push({s0:o.len*.8-1.3,s1:o.len*.8+1.3,kind:"taberna"}))}else{const k=Math.min(2.8,o.len-1.2),V=o.len>=14?[.28,.72]:[.5];if(k>1)for(const et of V)R.push({s0:o.len*et-k/2,s1:o.len*et+k/2,kind:"gate"})}Ht(o,0,o.len,b,t,L);let P=0;for(const k of R){k.s0>P+.01&&Ht(o,P,k.s0,t,w,L),P=k.s1;const V=a===1&&k.kind==="taberna",et=V?Ss:_0;if(Ht(o,k.s0,k.s1,t,w,V?wt:Q,-et,1,It.opening),Dt(o.at(k.s0,t),o.at(k.s0,t,-et),o.at(k.s0,w,-et),o.at(k.s0,w),o.at(1,0,0).map((E,U)=>E-o.at(0,0,0)[U]),V?oe:mt,V?.7:o.sh,V?It.opening:It.plaster),Dt(o.at(k.s1,t),o.at(k.s1,t,-et),o.at(k.s1,w,-et),o.at(k.s1,w),o.at(0,0,0).map((E,U)=>E-o.at(1,0,0)[U]),V?oe:mt,V?.7:o.sh,V?It.opening:It.plaster),Dt(o.at(k.s0,w),o.at(k.s1,w),o.at(k.s1,w,-et),o.at(k.s0,w,-et),[0,-1,0],_t,1),V){Dt(o.at(k.s0,t+.03),o.at(k.s1,t+.03),o.at(k.s1,t+.03,-et),o.at(k.s0,t+.03,-et),ze,Qt,.5);const E=(k.s0+k.s1)/2,U=k.s1-k.s0;if(!W){for(const lt of[k.s0-.11,k.s1+.11])we(H.box,o,lt,(t+w)/2,.03,.22,w-t,.1,ht);we(H.box,o,E,w+.13,.03,U+.44,.26,.12,ht),Gt+=3;for(const lt of[k.s0-.22,k.s1+.22])kt(o.at(lt,t,.09),o.at(lt,w+.26,.09),"frame");kt(o.at(k.s0-.22,w+.26,.1),o.at(k.s1+.22,w+.26,.1),"frame");for(const lt of[k.s0,k.s1])kt(o.at(lt,t,.02),o.at(lt,w,.02),"frame")}const S=ne()<.5?-1:1,st=ne()<(e.shops?.92:.6),yt=Math.min(1.7,U*.55),jt=E+S*(U/2-yt/2-.25),Kt=-.45;if(st&&U>=1.8){we(H.box,o,jt,t+.86,Kt,yt,.07,.62,Z);for(const lt of[-1,1])we(H.box,o,jt+lt*(yt/2-.12),t+.43,Kt,.08,.8,.5,ct);if(Gt+=3,kt(o.at(jt-yt/2,t+.9,Kt+.32),o.at(jt+yt/2,t+.9,Kt+.32),"fine"),d){const lt=1+Math.floor(ne()*2);for(let Y=0;Y<lt;Y++)$t("bowl",o,jt+(Y-(lt-1)/2)*.55,t+.9,Kt,1.25+ne()*.3)}}if(d&&U>=1.8&&se()<.75){const lt=t+1.45,Y=-Ss+.2,Ft=U-.4;we(H.box,o,E,lt,Y,Ft,.06,.34,ct),Gt++,kt(o.at(E-Ft/2,lt+.03,Y+.18),o.at(E+Ft/2,lt+.03,Y+.18),"fine");const Pt=Math.max(2,Math.floor(Ft/.5));for(let Zt=0;Zt<Pt;Zt++)se()<.75&&$t(se()<.5?"bowl":"amphora",o,E-Ft/2+(Zt+.5)*(Ft/Pt),lt+.03,Y,se()<.5?1.2:.55)}if(d){const lt=E-S*(U/2-.4),Y=1+Math.floor(ne()*2.6);for(let Ft=0;Ft<Y;Ft++){const Pt=Ft===0&&ne()<.35;$t(Pt?"dolium":"amphora",o,lt+S*Ft*(Pt?.7:.42),t+.03,-.2-.3*ne(),Pt?.85:1.1+ne()*.15)}}}if(W&&k.kind!=="door"){const E=(k.s1-k.s0)*.24,U=[o.at(k.s0,w,ie),o.at(k.s0+E,w+W,ie),o.at(k.s1-E,w+W,ie),o.at(k.s1,w,ie)];Dt(U[0],U[3],U[2],U[1],o.out,Q,1);for(let S=0;S<3;S++)kt(U[S],U[S+1],"corner")}else kt(o.at(k.s0,w,.02),o.at(k.s1,w,.02),"corner");Ct.push({center:o.at((k.s0+k.s1)/2,(t+w)/2),normal:o.out,width:k.s1-k.s0,kind:k.kind});const ot=k.kind==="taberna"&&i()<(e.shops?.28:.12)?vs[Math.floor(i()*vs.length)]:null;if(ot&&De()<.35){const E=new vt(ot),U=w+W+.3;Dt(o.at(k.s0-.1,U,.02),o.at(k.s1+.1,U,.02),o.at(k.s1+.1,U-.6,.8),o.at(k.s0-.1,U-.6,.8),ze,E,0,It.plaster),kt(o.at(k.s0-.1,U-.6,.8),o.at(k.s1+.1,U-.6,.8),"side");for(const S of[k.s0-.1,k.s1+.1])kt(o.at(S,U,.02),o.at(S,U-.6,.8),"fine");M.includes("awning")||M.push("awning")}}P<o.len-.01&&Ht(o,P,o.len,t,w,L);const _=y-ye,O=w;if(x&&h>=2){const k=t+Ke+.05;Ht(o,0,o.len,O,k,L),Ht(o,0,o.len,k,k+.2,Tt,.1),Dt(o.at(0,k+.2),o.at(o.len,k+.2),o.at(o.len,k+.2,.1),o.at(0,k+.2,.1),ze,Tt,0),Dt(o.at(0,k),o.at(o.len,k),o.at(o.len,k,.1),o.at(0,k,.1),[0,-1,0],Tt.clone().multiplyScalar(.8),1),Ht(o,0,o.len,k-.16,k,zt,ie*.5,1),kt(o.at(0,k+.2,.11),o.at(o.len,k+.2,.11),a?"fine":"ridge"),kt(o.at(0,k-.01,.11),o.at(o.len,k-.01,.11),"side"),M.push("course")}else Ht(o,0,o.len,O,_,F===L?L:F);if(B(o),x){const k=[],V=t+Ke+.05,et=[],ot=(E,U,S,st=.95)=>X(o,k,et,E,U,S,st);if(p==="insula"&&o.len>=4.5){const E=Ae(((e.seed??1)>>>0^762304)>>>0),U=i()<(e.shops?.5:.34),S=e.shops&&E()<.6,st=Jt(Math.floor(o.len/Uo),1,6);let yt=0,jt=1;const Kt=e.balcony==="big";if(Kt&&ot(Math.floor((st-1)/2),h>=4?2:1,Math.min(5,o.len-1.2),1.3),U||S){const lt=U?i:E;yt=Math.floor(lt()*st),jt=h>=4&&lt()<.4?2:1;const Y=2.2+lt()*1.2;Kt||ot(yt,jt,Y)}if((U||S)&&e.shops&&h>=3&&st>=4&&E()<.65){const lt=(yt+2+Math.floor(E()*(st-3)))%st,Y=jt===1?2:1,Ft=2+E()*.8;!Kt&&Math.abs(lt-yt)>=2&&ot(lt,Y,Ft)}}N(o,24,et,k),h>=2&&I(o,0,o.len,V,_,z,a?k:[])}else if(p==="domus"){if(h>=2)for(const k of o.len>8?[.25,.75]:[.3])A(o,o.len*k-.28,o.len*k+.28,y-2,y-1.35,nt)}else if(h>=2){const k=Jt(Math.floor(o.len/2.6),1,6);for(let V=0;V<k;V++)A(o,o.len/k*(V+.5)-.14,o.len/k*(V+.5)+.14,y-1.75,y-.9,nt)}};let _e=0;for(let o=0;o<u;o++){const x=m[o],w=m[(o+1)%u];_e+=x[0]*w[1]-w[0]*x[1]}const Ge=a?[]:null,Zn=(o,x,w)=>{if(!Ge)return;let R=o?o.out[0]:0,W=o?o.out[2]:0;if(o){const P=(w[1]-x[1])*Math.sign(_e),_=-(w[0]-x[0])*Math.sign(_e);P*R+_*W<=0&&(R=0,W=0)}Ge.push(H.box.length,H.amphora.length,H.dolium.length,H.bowl.length,ee.length,R,W,x?x[0]:0,x?x[1]:0)};let zo=-1;if(e.balcony==="big"&&e.balcony_at&&p==="insula"){let o=1/0;for(let x=0;x<u;x++){if(x===c)continue;const w=m[x],R=m[(x+1)%u];if(Math.hypot(R[0]-w[0],R[1]-w[1])<5)continue;const P=Math.hypot((w[0]+R[0])/2-e.balcony_at[0],(w[1]+R[1])/2-e.balcony_at[1]);P<o&&(o=P,zo=x)}}const Xn=(o,x,w,R)=>{const W=Jt(Math.floor(o.len/Uo),1,6),P=Math.min(h-1,Math.max(R+1,h>=4?2:1));P>=1&&P>R&&X(o,x,w,Math.floor((W-1)/2),P,Math.min(5,o.len-1.2),1.3)};for(let o=0;o<u;o++){const x=Ce(o);if(Zn(x.len<.05?null:x,m[o],m[(o+1)%u]),x.len<.05)continue;if(v.has(o)){const P=e.lower?.[o];if(P===void 0||!(P<h)||p==="warehouse"||!a){Ht(x,0,x.len,b,y,F,0,0);continue}const _=t+P*Ke;Ht(x,0,x.len,b,_,F,0,0),B(x);const O=[],k=[];o===zo&&Xn(x,O,k,P),x.len>=3&&p!=="domus"&&N(x,8,k,O,Math.max(1,P),o!==zo),O.length?I(x,0,x.len,_,y-ye,F,O):Ht(x,0,x.len,_,y-ye,F),kt(x.at(0,_+.02,.02),x.at(x.len,_+.02,.02),"side");continue}if(o===c&&x.len>2.2&&!e.monument){Bt(x);continue}B(x);const w=[],R=it,W=[];if(o===zo&&Xn(x,w,W,0),p==="insula"&&x.len>=3?N(x,10,W,w,1,o!==zo):p==="shop"&&x.len>=3&&h>=2?N(x,4,null,w,1,!0):p==="domus"&&x.len>=5&&h>=2&&x.len<40&&N(x,Jt(Math.floor(x.len/4),2,5),null,w,1,!0),a&&w.length?(Ht(x,0,x.len,b,t+Ke,F),I(x,0,x.len,t+Ke,y-ye,F,w)):Ht(x,0,x.len,b,y-ye,F),p!=="insula"){if(e.monument&&x.len>=6){const P=Jt(Math.floor(x.len/5.5),1,60),_=y-t>13?[.32,.68]:[.5];for(const O of _){const k=t+(y-ye-t)*O-1.8,V=k+3.4;for(let et=0;et<P;et++){const ot=x.len/P*(et+.5);if(Ht(x,ot-.9,ot+.9,k,V,Q,ie,x.sh,It.opening),a)for(const[E,U]of[[[ot-.9,k],[ot-.9,V]],[[ot+.9,k],[ot+.9,V]],[[ot-.9,V],[ot,V+.5]],[[ot,V+.5],[ot+.9,V]]])kt(x.at(E[0],E[1],ie+.01),x.at(U[0],U[1],ie+.01),"frame");else ae(x.at(ot-.9,V,ie),x.at(ot+.9,V,ie),x.at(ot,V+.6,ie),x.out,Q,1,It.opening)}}}else if(p==="warehouse"&&x.len>=5){const P=Jt(Math.floor(x.len/3.2),1,4);for(let _=0;_<P;_++)A(x,x.len/P*(_+.5)-.14,x.len/P*(_+.5)+.14,y-1.75,y-.9,nt)}else if(it===R&&x.len>=3){const P=Jt(Math.floor(x.len/3.6),1,8),_=y-ye-.25;for(let O=0;O<P;O++){const k=x.len/P*(O+.5);if(!(x.len>=7&&Math.abs(k-x.len/2)<1.2)&&(A(x,k-.26,k+.26,_-.62,_,nt),a))for(const[V,et]of[[[k-.26,_-.62],[k+.26,_-.62]],[[k-.26,_],[k+.26,_]]])kt(x.at(V[0],V[1],ie+.01),x.at(et[0],et[1],ie+.01),"fine")}if(x.len>=7){const O=Math.min(2.1,_-.8-t);if(O>1.6&&(Ht(x,x.len/2-.55,x.len/2+.55,t,t+O,Q,ie,x.sh,It.opening),a)){const k=[x.at(x.len/2-.55,t,ie+.01),x.at(x.len/2-.55,t+O,ie+.01),x.at(x.len/2+.55,t+O,ie+.01),x.at(x.len/2+.55,t,ie+.01)];for(let V=0;V<3;V++)kt(k[V],k[V+1],"frame")}}}}}Zn(null,null,null);const mo=m[c],Ho=m[(c+1)%u],an=Math.hypot(Ho[0]-mo[0],Ho[1]-mo[1]);if(an<.05)return ss();const Ie=[(Ho[0]-mo[0])/an,(Ho[1]-mo[1])/an];let Me=[-Ie[1],Ie[0]];(g-mo[0])*Me[0]+(f-mo[1])*Me[1]<0&&(Me=[-Me[0],-Me[1]]);let We=1/0,Ne=-1/0,de=1/0,me=-1/0;for(const o of m){const x=o[0]*Ie[0]+o[1]*Ie[1],w=o[0]*Me[0]+o[1]*Me[1];We=Math.min(We,x),Ne=Math.max(Ne,x),de=Math.min(de,w),me=Math.max(me,w)}let St=(o,x,w)=>[o*Ie[0]+x*Me[0],w,o*Ie[1]+x*Me[1]],Te=Ne-We,xe=me-de;const ca=new Set(e.tight??[]),rn=new Set(e.pins??[]),fa=new Set,go=m.map((o,x)=>{const w=m[(x+1)%u],R=Math.hypot(w[0]-o[0],w[1]-o[1])||1,W=Math.abs(((w[0]-o[0])*Ie[0]+(w[1]-o[1])*Ie[1])/R);return{exp:v.has(x)?!1:x===c?"eave":"side",kind:x===c?"street":W>.7?"back":"side",tight:ca.has(x),len:R}}),ln=o=>Math.hypot(m[(o+1)%u][0]-m[o][0],m[(o+1)%u][1]-m[o][1]);let to=u===4?[0,1,2,3]:null;if(u===5){const o=[0,1,2,3,4].filter(x=>ln(x)<1.2);if(o.length===1){const x=o[0],w=W=>{const P=m[(W+4)%5],_=m[W],O=m[(W+1)%5];return Math.abs((_[0]-P[0])*(O[1]-P[1])-(_[1]-P[1])*(O[0]-P[0]))/2},R=w(x)<=w((x+1)%5)?x:(x+1)%5;w(R)<.6&&(to=[0,1,2,3,4].filter(W=>W!==R))}}const eo=to?to.map(o=>m[o]):null,cn=to?to.map((o,x)=>{const w=to[(x+1)%4];let R=o,W=-1;for(let P=o;P!==w;P=(P+1)%u)ln(P)>W&&(W=ln(P),R=P);return R}):null,Jn=o=>{const x=eo[(o+3)%4],w=eo[o],R=eo[(o+1)%4];return(w[0]-x[0])*(R[1]-w[1])-(w[1]-x[1])*(R[0]-w[0])},ha=o=>{const x=eo[(o+3)%4],w=eo[o],R=eo[(o+1)%4],W=Math.hypot(w[0]-x[0],w[1]-x[1])*Math.hypot(R[0]-w[0],R[1]-w[1])||1;return Math.abs(((w[0]-x[0])*(R[0]-w[0])+(w[1]-x[1])*(R[1]-w[1]))/W)<.21},fn=cn?cn.indexOf(c):-1,Yn=!!eo&&fn>=0&&[0,1,2,3].every(o=>Jn(o)*Jn(0)>1e-6&&ha(o));let Oe={ua:!1,ub:!1,va:go[c].exp,vb:!1};if(Yn){const o=[0,1,2,3].map(R=>eo[(fn+R)%4]),x=(R,W)=>Math.hypot(W[0]-R[0],W[1]-R[1]);Te=(x(o[0],o[1])+x(o[3],o[2]))/2,xe=(x(o[0],o[3])+x(o[1],o[2]))/2,We=0,Ne=Te,de=0,me=xe,St=(R,W,P)=>{const _=R/Te,O=W/xe;return[(1-_)*(1-O)*o[0][0]+_*(1-O)*o[1][0]+_*O*o[2][0]+(1-_)*O*o[3][0],P,(1-_)*(1-O)*o[0][1]+_*(1-O)*o[1][1]+_*O*o[2][1]+(1-_)*O*o[3][1]]};const w=R=>{const W=(fn+R)%4,P=cn[W];return go[P].tight||rn.has(to[W])||rn.has(to[(W+1)%4])?!1:go[P].exp};Oe={va:w(0),ub:w(1),vb:w(2),ua:w(3)}}const Ao=o=>o?xn:0,ts={ua:[-Ie[0],0,-Ie[1]],ub:[Ie[0],0,Ie[1]],va:[-Me[0],0,-Me[1]],vb:[Me[0],0,Me[1]]},es=(o,x,w,R)=>{const W=E=>x.some(U=>U.kind===E);R==="cross"&&x.filter(E=>E.kind==="side").length<2&&(R="gable"),R==="gable"&&!W("back")&&(R=x.some(E=>E.kind==="side"&&E.exp)?"hip":"lean"),(R==="gable"||R==="cross")&&o.some((U,S)=>{const st=x[S],yt=o[(S+1)%o.length];return(R==="cross"?st.kind!=="side":st.kind==="side")&&Math.hypot(yt[0]-U[0],yt[1]-U[1])>(R==="cross"?7:5.5)})&&(R="hip");const P=E=>R==="cross"?E.kind==="side":E.kind==="street"||R!=="lean"&&E.kind==="back"||R==="hip"&&E.kind==="side"&&(!!E.exp||E.len>8),_=o===m?rn:fa,O=o.length,k=Math.sign(o.reduce((E,U,S)=>E+U[0]*o[(S+1)%O][1]-o[(S+1)%O][0]*U[1],0))||1,V=E=>{const U=o[E],S=o[(E+1)%O],st=Math.hypot(S[0]-U[0],S[1]-U[1]);return st>=.05&&(!x[E].exp||x[E].tight)?{a:U,n:[-(S[1]-U[1])/st*k,(S[0]-U[0])/st*k]}:null},et=E=>{const U=o[(E+O-1)%O],S=o[E],st=o[(E+1)%O];return((S[0]-U[0])*(st[1]-S[1])-(S[1]-U[1])*(st[0]-S[0]))*k>-1e-9},ot=E=>o.findIndex(U=>Math.abs(U[0]-E[0])<.001&&Math.abs(U[1]-E[1])<.001);for(const E of w0(o)){const U=E.src.map(Y=>Y<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:P(x[Y]),over:!x[Y].exp||x[Y].tight?A0:P(x[Y])?xn:z0,exp:x[Y].exp});if(!U.some(Y=>Y.eave)){let Y=-1,Ft=0;E.pts.forEach((Pt,Zt)=>{const ke=E.pts[(Zt+1)%E.pts.length],Yt=Math.hypot(ke[0]-Pt[0],ke[1]-Pt[1]);!U[Zt].cut&&Yt>Ft&&(Ft=Yt,Y=Zt)}),Y<0&&(Y=0),U[Y].eave=!0,U[Y].over=U[Y].exp&&!(E.src[Y]>=0&&x[E.src[Y]].tight)?xn:0}const S=new Set,st=[];E.pts.forEach((Y,Ft)=>{const Pt=ot(Y);if(!(Pt<0)&&(_.has(Pt)&&S.add(Ft),!!et(Pt)))for(const Zt of[(Pt+O-1)%O,Pt]){const ke=V(Zt);ke&&!E.src.includes(Zt)&&st.push({...ke,edge:E.pts.length})}}),U.push({eave:!1,over:0,exp:!1,cut:!0});const yt=M0(E.pts,U,S.size?S:null,st),Kt=yt.eaves.length===1?Math.min(j*.85,2.4/Math.max(yt.maxD,.1)):Math.min(j,P0/Math.max(yt.maxD,.1)),lt=Y=>[Y.x,w+Kt*Y.d,Y.z];yt.faces.forEach((Y,Ft)=>{const Pt=Ft%2?q:tt,Zt=Y.ring.length,ke=Y.ring.reduce((Ot,fe)=>fe.d>Ot.d?fe:Ot,Y.ring[0]),Yt=lt(ke),dt=Ot=>Ot[0]==="P"&&Y.group.includes(+Ot.slice(1));let Lt=null,Xt=0;for(let Ot=0;Ot<Zt;Ot++){const fe=Y.ring[Ot],oo=Y.ring[(Ot+1)%Zt],re=Math.hypot(oo.x-fe.x,oo.z-fe.z);dt(fe.label)&&re>Xt&&(Xt=re,Lt=[lt(fe),lt(oo)])}if(!Lt){const Ot=E.pts[Y.edge],fe=E.pts[(Y.edge+1)%E.pts.length];Lt=[[Ot[0],w,Ot[1]],[fe[0],w,fe[1]]]}const ce=Xo(Lt[0],Lt[1],Yt),ue=Math.max(ke.d,.1),Fe=Ot=>Pt.eave.clone().lerp(Pt.ridge,Jt(Ot.d/ue,0,1)),ge=Y.ring.map(lt),ro=Y.ring.map(Fe),So=ge.map(Ot=>ce.uv(Ot));for(let Ot=1;Ot<Zt-1;Ot++)ae(ge[0],ge[Ot],ge[Ot+1],ze,[ro[0],ro[Ot],ro[Ot+1]],0,It.roof,[So[0],So[Ot],So[Ot+1]]);for(let Ot=0;Ot<Zt;Ot++){const fe=Y.ring[Ot],oo=Y.ring[(Ot+1)%Zt],re=ge[Ot],le=ge[(Ot+1)%Zt];if(!(Math.hypot(oo.x-fe.x,oo.z-fe.z)<.02)){if(fe.label[0]==="P"){const ve=U[+fe.label.slice(1)];if(!ve.exp){a&&!ve.cut&&!dt(fe.label)&&!ve.eave&&Math.abs(re[1]-le[1])>.3&&kt(re,le,"ridge");continue}if(dt(fe.label))ao(re,le,Yt,ve.exp,Pt);else if(!ve.eave)if(Ee(re,le),a){const Ve=(re[0]+le[0])/2-Yt[0],Eo=(re[2]+le[2])/2-Yt[2];let Qe=le[2]-re[2],vo=-(le[0]-re[0]);const pa=Math.hypot(Qe,vo)||1;Qe*Ve+vo*Eo<0&&(Qe=-Qe,vo=-vo);const jo=Ko*1.05/pa;kt([re[0]+Qe*jo,re[1]-.03,re[2]+vo*jo],[le[0]+Qe*jo,le[1]-.03,le[2]+vo*jo],"side")}else kt(re,le,"side")}else if(+fe.label.slice(1)>Y.edge){const ve=Math.abs(re[1]-le[1])<.05,Ve=a&&ve?yn*.8:0;kt([re[0],re[1]+Ve,re[2]],[le[0],le[1]+Ve,le[2]],"ridge"),Ee(re,le,ve?yn:Ko)}}}}),E.pts.forEach((Y,Ft)=>{if(U[Ft].eave)return;const Pt=E.pts[(Ft+1)%E.pts.length],Zt=k0(E.pts,Ft,yt),ke=[Pt[1]-Y[1],0,-(Pt[0]-Y[0])],Yt=U[Ft].cut?J:F;for(let dt=0;dt<Zt.length-1;dt++){const Lt=Zt[dt],Xt=Zt[dt+1],ce=[Y[0]+(Pt[0]-Y[0])*Lt.t,w-.06,Y[1]+(Pt[1]-Y[1])*Lt.t],ue=[Y[0]+(Pt[0]-Y[0])*Xt.t,w-.06,Y[1]+(Pt[1]-Y[1])*Xt.t];(Lt.d>1e-4||Xt.d>1e-4)&&(ae(ce,ue,[ce[0],w+Kt*Lt.d,ce[2]],ke,Yt,0),ae(ue,[ue[0],w+Kt*Xt.d,ue[2]],[ce[0],w+Kt*Lt.d,ce[2]],ke,Yt,0))}})}},ua=(o,x,w,R,W,P)=>{const _=W/2,O=[[-_,-_],[_,-_],[_,_],[-_,_]];for(let k=0;k<4;k++){const[V,et]=[O[k],O[(k+1)%4]],ot=_o(St(o+(V[0]+et[0])/2,x+(V[1]+et[1])/2,0),St(o,x,0));Dt(St(o+V[0],x+V[1],w),St(o+et[0],x+et[1],w),St(o+et[0],x+et[1],R),St(o+V[0],x+V[1],R),ot,P,.25),a&&kt(St(o+V[0]*1.04,x+V[1]*1.04,w),St(o+V[0]*1.04,x+V[1]*1.04,R-.3),"fine")}},da=(o,x,w,R)=>{const W=R>w*3.2;i(),i();const P=Ae(Math.floor(Math.abs(o)*977+Math.abs(x)*131+w*7919)+17),_=P()*6.283,O=W?R:2*w,k=St(o,x,t-.05);Ue(H[W?"smallTree":P()<.5?"bushA":"bushB"],k,[Math.cos(_)*O,0,Math.sin(_)*O],[0,R,0],[-Math.sin(_)*O,0,Math.cos(_)*O],{r:1,g:1,b:1})},hn=(o,x,w,R,W,P)=>{const _={ua:w.ua-(R.ua?W:0),ub:w.ub+(R.ub?W:0),va:w.va-(R.va?W:0),vb:w.vb+(R.vb?W:0)},O={ua:R.ua?_.ua:(o.ua+w.ua)/2,ub:R.ub?_.ub:(o.ub+w.ub)/2,va:R.va?_.va:(o.va+w.va)/2,vb:R.vb?_.vb:(o.vb+w.vb)/2},k={ua:w.ua+.25,ub:w.ub-.25,va:w.va+.25,vb:w.vb-.25},V=Math.min(O.ua-o.ua,o.ub-O.ub,O.va-o.va,o.vb-O.vb),et=Jt(j*V,.35,2.4),ot=et/Math.max(V,.1),E=y+et,U=Math.max(k.ua-O.ua,O.ub-k.ub,k.va-O.va,O.vb-k.vb),S=Math.max(E-j*U,y-.5),st=dt=>[[dt.ua,dt.va],[dt.ub,dt.va],[dt.ub,dt.vb],[dt.ua,dt.vb]],yt=["va","ub","vb","ua"],jt=st(O),Kt=st(k),lt=st(o),Y=st(_),Ft=st(w),Pt=jt.map(([dt,Lt])=>St(dt,Lt,E)),Zt=Kt.map(([dt,Lt])=>St(dt,Lt,S)),ke=St((w.ua+w.ub)/2,(w.va+w.vb)/2,0);for(let dt=0;dt<4;dt++){const Lt=(dt+1)%4,Xt=yt[dt],ce=x[Xt],ue=le=>{const[ve,Ve]=lt[le];return St(ve+(ve===o.ua?-Ao(x.ua):Ao(x.ub)),Ve+(Ve===o.va?-Ao(x.va):Ao(x.vb)),y-ot*Ao(ce))},Fe=ue(dt),ge=ue(Lt);Se(Fe,ge,Pt[Lt],Pt[dt],dt%2?q:tt),Se(Zt[Lt],Zt[dt],Pt[dt],Pt[Lt],dt%2?tt:q),kt(Pt[dt],Pt[Lt],"ridge"),ao(Fe,ge,Pt[dt],ce,dt%2?q:tt),ao(Zt[Lt],Zt[dt],Pt[dt],"side",dt%2?tt:q),Ee(Pt[dt],Pt[Lt],yn),Ee(Fe,Pt[dt]);const ro=Math.abs((Xt[0]==="u",_[Xt]-O[Xt])),So=Math.abs(k[Xt]-O[Xt])||1,Ot=E-(E-S)*Jt(ro/So,0,1),fe=St(Y[dt][0],Y[dt][1],b),oo=St(Y[Lt][0],Y[Lt][1],b),re=_o(ke,St((Y[dt][0]+Y[Lt][0])/2,(Y[dt][1]+Y[Lt][1])/2,0));if(Dt(fe,oo,St(Y[Lt][0],Y[Lt][1],Ot),St(Y[dt][0],Y[dt][1],Ot),re,R[Xt]?P.walk??P.wall:P.wall,R[Xt]?.9:.5),R[Xt]){const le=Math.hypot(Ft[Lt][0]-Ft[dt][0],Ft[Lt][1]-Ft[dt][1]),ve=Jt(Math.round(le/P.spacing),1,P.maxGaps),Ve=R[yt[Lt]]?ve-1:ve;for(let Eo=0;Eo<=Ve;Eo++){const Qe=Eo/ve;ua(Ft[dt][0]+(Ft[Lt][0]-Ft[dt][0])*Qe,Ft[dt][1]+(Ft[Lt][1]-Ft[dt][1])*Qe,t,S-.04,P.colSize,pt)}}}Dt(St(_.ua,_.va,t+.04),St(_.ub,_.va,t+.04),St(_.ub,_.vb,t+.04),St(_.ua,_.vb,t+.04),ze,P.floor,.35);const Yt=P.inset;if(P.fill&&P.garden){const dt=(w.ua+w.ub)/2,Lt=(w.va+w.vb)/2,Xt=[[w.ua+Yt,w.va+Yt],[w.ub-Yt,w.va+Yt],[w.ub-Yt,w.vb-Yt],[w.ua+Yt,w.vb-Yt]],ce=Xt.map(([Fe,ge])=>St(Fe,ge,t+.1)),ue=Xt.map(([Fe,ge])=>[Fe-dt,ge-Lt]);ae(ce[0],ce[1],ce[2],ze,P.fill,.15,It.garden,[ue[0],ue[1],ue[2]]),ae(ce[0],ce[2],ce[3],ze,P.fill,.15,It.garden,[ue[0],ue[2],ue[3]])}else P.fill&&Dt(St(w.ua+Yt,w.va+Yt,t+.1),St(w.ub-Yt,w.va+Yt,t+.1),St(w.ub-Yt,w.vb-Yt,t+.1),St(w.ua+Yt,w.vb-Yt,t+.1),ze,P.fill,.15);if(P.shrubs){i();const dt=w.ub-w.ua,Lt=w.vb-w.va;for(let Xt=0;Xt<P.shrubs;Xt++){const ce=Math.min(.9+i()*.6,Math.min(dt,Lt)*.4),ue=Xt===0?(y-t)*(.85+i()*.4)*(P.tall?1.7:1):ce*(2+i())*(P.tall?1.3:1),Fe=P.shrubs>4,ge=w.ua+dt*(Fe?.12+.76*i():.3+.4*i()),ro=w.va+Lt*(Fe?.12+.76*i():.28+.44*(P.shrubs>1?Xt/(P.shrubs-1):.5));(a||Xt<2)&&da(ge,ro,ce,ue)}}},un=new vt(en),dn=z.clone().multiplyScalar(.93),os=(o,x)=>{const w=o.ub-o.ua,R=o.vb-o.va,W=Jt(Math.min(w,R)*.3,2,3.4),P=w>=R?W*1.3:W,_=w>=R?W:W*1.3,O=(o.ua+o.ub)/2,k=(o.va+o.vb)/2;hn(o,x,{ua:O-P/2,ub:O+P/2,va:k-_/2,vb:k+_/2},{},0,{wall:dn,floor:un,fill:new vt(Va),inset:.45,shrubs:0}),M.push("atrium")},pn=(o,x)=>{const w=Math.min(o.ub-o.ua,o.vb-o.va),R=e.court==="peristyle"&&w>=16,W=R?Jt(w*.16,3,3.8):e.court==="peristyle"?Jt(w*.3,2.2,4.2):Jt(w*.28,2.4,4.2),P=Jt(W-1.3,1,R?2.3:1.9),_=Math.max(0,(o.ub-o.ua-2*W)*(o.vb-o.va-2*W));hn(o,x,{ua:o.ua+W,ub:o.ub-W,va:o.va+W,vb:o.vb-W},{ua:!0,ub:!0,va:!0,vb:!0},P,{wall:dn,walk:z.clone().multiplyScalar(.78),floor:un,fill:new vt(ta),garden:!0,inset:.35,shrubs:R?Jt(Math.round(3+_/22),4,10):e.court==="peristyle"?Jt(Math.round(2+_/22),4,7):4,spacing:R?2.4:2.6,maxGaps:R?9:e.court==="peristyle"?12:4,colSize:R?.48:.42,tall:e.court==="peristyle"}),M.push("peristyle")},Do={ua:We,ub:Ne,va:de,vb:me},ns=go.some(o=>o.kind==="side"&&o.exp),$o=Yn&&l.area>=.8*Te*xe;if(p==="domus"){const o=Math.min(Te,xe);if(e.court==="peristyle"&&$o&&o>=8)pn(Do,Oe);else if(o<7.5||!$o)es(m,go,y,e.roof==="lean"&&xe<=10?"lean":ns&&e.roof==="hip"?"hip":"gable");else if(xe>=17&&Te>=8){const x=de+Jt(Te,7.5,xe*.45);os({ua:We,ub:Ne,va:de,vb:x},{...Oe,vb:!1}),pn({ua:We,ub:Ne,va:x,vb:me},{...Oe,va:!1})}else xe>=11&&o>=8.5?pn(Do,Oe):os(Do,Oe)}else if(p==="insula"&&$o&&l.area>I0&&Math.min(Te,xe)>=11){const o=Jt(Math.min(Te,xe)*.27,3,5);hn(Do,Oe,{ua:We+o,ub:Ne-o,va:de+o,vb:me-o},{vb:!0},Math.min(1.6,o-1.4),{wall:dn,floor:un,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),M.push("court")}else{let o=m,x=go,w=Te;if(p==="insula"&&Te>=9.5&&i()<.14&&$o){const W=i()<.5,P=Te*(.3+i()*.12),_=y-.85,O=W?We+P:Ne-P,k=W?{ua:We,ub:O,va:de,vb:me}:{ua:O,ub:Ne,va:de,vb:me};Dt(St(k.ua,k.va,_),St(k.ub,k.va,_),St(k.ub,k.vb,_),St(k.ua,k.vb,_),ze,new vt(Ga),.2),Dt(St(O,de,_),St(O,me,_),St(O,me,y),St(O,de,y),W?ts.ua:ts.ub,F,0);for(const E of["va","vb",W?"ua":"ub"]){if(!Oe[E])continue;const[U,S]=E==="va"?[St(k.ua,de,y),St(k.ub,de,y)]:E==="vb"?[St(k.ua,me,y),St(k.ub,me,y)]:[St(k[E],de,y),St(k[E],me,y)];kt(U,S,Oe[E])}const V=W?{ua:O,ub:Ne,va:de,vb:me}:{ua:We,ub:O,va:de,vb:me},et=W?{...Oe,ua:"side"}:{...Oe,ub:"side"},ot=(E,U)=>{const S=St(E,U,0);return[S[0],S[2]]};o=[ot(V.ua,V.va),ot(V.ub,V.va),ot(V.ub,V.vb),ot(V.ua,V.vb)],x=[{exp:et.va,kind:"street"},{exp:et.ub,kind:"side"},{exp:et.vb,kind:"back"},{exp:et.ua,kind:"side"}],w=V.ub-V.ua,M.push("terrace")}const R=e.roof==="lean"&&xe<=10&&!M.includes("terrace")?"lean":p==="warehouse"?w>=xe?"gable":"cross":e.roof==="hip"&&ns?"hip":e.roof==="hip"&&xe>w*1.3&&i()<.5?"cross":"gable";es(o,x,y,R)}for(let o=0;o<u;o++){const x=v.has(o),w=v.has((o+u-1)%u);if(x&&w||(x||w)&&!a)continue;const R=m[o];ee.push([R[0],t,R[1],R[0],y-ye,R[1],x||w?"side":"corner"])}return ss();function ss(){return{positions:new Float32Array(bt),normals:new Float32Array(At),colors:new Float32Array(gt),heights:new Float32Array(Mt),shades:new Float32Array(qt),mats:new Float32Array(Ut),ruvs:new Float32Array(te),pieces:H,sides:Ge,windows:it,shutters:Rt,fittings:Gt,sills:Vt,leaves:at,edges:ee,triangles:K,type:p,openings:Ct,features:M}}}const N0=`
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
}`,O0=`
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
}`;function na(e,t){const s=e instanceof Float32Array?e:Float32Array.from(e.flat()),i=Math.floor(s.length/7),r=new ma;r.setAttribute("position",new Wt(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),r.setIndex([0,1,2,0,2,3]);const a=new ga(s,7);return r.setAttribute("aStart",new mn(a,3,0)),r.setAttribute("aEnd",new mn(a,3,3)),r.setAttribute("aWeight",new mn(a,1,6)),t&&r.setAttribute("aHid",new Ks(t,1)),r.instanceCount=i,r}function Jo(e,t=po(),s={}){const i=new No({uniforms:{...t,uInk:{value:new vt(He)},uOpacity:{value:s.opacity??.85},uDepthBias:{value:s.depthBias??.003}},vertexShader:N0,fragmentShader:O0,transparent:!0,depthTest:!0,depthWrite:!1,side:Wo});s.hids&&(i.defines={HIDE_NEAR:""});const r=new Ze(na(e,s.hids),i);return r.frustumCulled=!1,r.renderOrder=2,r}const H0=14;function D0(){const e=[],t=[],s=[],i=[],r=[];let a=0;const d=(c,g,f,p,v,h)=>{const b=[g[0]-c[0],g[1]-c[1],g[2]-c[2]],y=[f[0]-c[0],f[1]-c[1],f[2]-c[2]];let z=[b[1]*y[2]-b[2]*y[1],b[2]*y[0]-b[0]*y[2],b[0]*y[1]-b[1]*y[0]];z[0]*h[0]+z[1]*h[1]+z[2]*h[2]<0&&([g,f]=[f,g],z=z.map(C=>-C));const T=Math.hypot(...z)||1;for(const C of[c,g,f])e.push(...C),t.push(z[0]/T,z[1]/T,z[2]/T),s.push(p.r,p.g,p.b),i.push(C[1]*H0),r.push(v);a++};return{tri:d,band:(c,g,f,p)=>{const v=c.length;for(let h=0;h<v;h++){const b=(h+1)%v,y=[(c[h][0]+g[b][0])/2,0,(c[h][2]+g[b][2])/2];d(c[h],c[b],g[b],f,p,y),d(c[h],g[b],g[h],f,p,y)}},ring:(c,g,f,p,v,h)=>Array.from({length:c},(b,y)=>{const z=p+y/c*Math.PI*2,T=g*(1+(h()-.5)*v);return[Math.cos(z)*T,f,Math.sin(z)*T]}),fan:(c,g,f,p)=>{const v=c.length;for(let h=0;h<v;h++)d(c[h],c[(h+1)%v],g,f,p,[g[0]-c[h][0],g[1]-c[h][1],g[2]-c[h][2]])},finish:()=>{const c=new Je;return c.setAttribute("position",new Wt(new Float32Array(e),3)),c.setAttribute("normal",new Wt(new Float32Array(t),3)),c.setAttribute("color",new Wt(new Float32Array(s),3)),c.setAttribute("height",new Wt(new Float32Array(i),1)),c.setAttribute("vid",new Wt(new Float32Array(r),1)),{geometry:c,triangles:a}},count:()=>a}}function $0(e,t,s){const i=Ae(1e3+s*77+(t==="pine"?0:500)),r=new vt(qn[s%qn.length]),a=r.clone().multiplyScalar(1.08),d=new vt(Bn);if(t==="pine"){const n=[.34,.42,.29][s%3],l=[.74,.7,.8][s%3],m=e.ring(5,.035,0,0,0,i),u=e.ring(5,.022,l,0,0,i);e.band(m,u,d,s);const c=e.ring(8,n*.55,l+.01,.2,.25,i),g=e.ring(8,n,l+.07,.2,.3,i),f=e.ring(8,n*.62,l+.12+s*.01,.2,.25,i);e.fan(c,[0,l-.03,0],r,s),e.band(c,g,r,s),e.band(g,f,a,s),e.fan(f,[0,l+.15+s*.01,0],a,s)}else{const n=[.07,.085,.06][s%3],l=[.5,.85,1,.7,.3],m=[.03,.2,.45,.72,.9],u=l.map((c,g)=>e.ring(6,n*c*(1+(s-1)*.06),m[g],g*.3+s,.18,i));e.fan(u[0],[0,0,0],d,s);for(let c=0;c<u.length-1;c++)e.band(u[c],u[c+1],c<1?d:r,s);e.fan(u[u.length-1],[0,1,0],a,s)}}function j0(e,t){const s=D0(),i=Number.isInteger(t)?[t]:[0,1,2];for(const d of i)$0(s,e,d);const{geometry:r,triangles:a}=s.finish();return i.length===1&&r.deleteAttribute("vid"),{geometry:r,triangles:a/i.length}}function U0(e,t=po()){const s=qo(t),i=[];let r=0;for(const[a,d]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const n=e.filter(h=>(h.species==="cypress"?"cypress":"pine")===a&&(h.variant??0)%3===d);if(!n.length)continue;const{geometry:l,triangles:m}=j0(a,d),u=new Qs(l,s,n.length),c=new no,g=new va,f=new qe,p=new qe,v=new qe(0,1,0);n.forEach((h,b)=>{const y=Math.max(1,h.height_m||10);g.setFromAxisAngle(v,h.rot??b*2.399963),c.compose(p.set(h.x,h.y,h.z),g,f.set(y,y,y)),u.setMatrixAt(b,c)}),u.instanceMatrix.needsUpdate=!0,u.frustumCulled=!1,u.name=`trees-${a}-${d}`,i.push(u),r+=m*n.length}return{meshes:i,triangles:r}}const pe={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},Co={pine:0,cypress:1,bush:2,bark:3},B0=`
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
    if (kind > 5.5) grow = 1.0 + (pen + 1.0) * mpp / r;
    p += side * q.x * r * grow;
    q.x *= grow;
    if (kind < 4.5) push = 0.03 * s;
    // a twig is drawn over the near side of the crown it runs into, as a pen would; not when the eye looks down on it
    if (kind > 5.5) push = -0.18 * s * (1.0 - smoothstep(0.1, 0.26, V.y));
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
}`,G0=`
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
}`;function V0(e=po(),t=.17){const s=Ja.flat().map(i=>new vt(i));return new No({uniforms:{...e,uRamp:{value:s},uInk:{value:new vt(Ya)},uPaper:{value:new vt(sn)}},defines:{PUSH:t.toFixed(3)},vertexShader:B0,fragmentShader:G0,side:Wo,transparent:!0,depthWrite:!0,depthTest:!0})}const be=(e,t,s=1)=>[e[0]+t[0]*s,e[1]+t[1]*s,e[2]+t[2]*s],Gn=(e,t,s)=>e.map((i,r)=>i+(t[r]-i)*s),uo=e=>{const t=Math.hypot(...e)||1;return e.map(s=>s/t)};function Vn(e,t){return s=>{let i=0;for(const{c:r,r:a}of e){const d=Math.hypot((s[0]-r[0])/a[0],(s[1]-r[1])/a[1],(s[2]-r[2])/a[2]);i+=Math.exp(-(d-1)*Math.min(a[0],a[1],a[2])/t)}return-Math.log(Math.max(i,1e-300))*t}}function wn(e,t,s,i){let r=0,a=i;if(e(be(t,s,a))<0)return be(t,s,a);const d=24;for(let n=d-1;n>=0;n--){const l=i*n/d;if(e(be(t,s,l))<0){r=l;break}a=l}for(let n=0;n<10;n++){const l=(r+a)/2;e(be(t,s,l))<0?r=l:a=l}return be(t,s,(r+a)/2)}const Es=(e,t,s=.004)=>uo([0,1,2].map(i=>{const r=[...t],a=[...t];return r[i]+=s,a[i]-=s,e(r)-e(a)}));function Qn(){const e=Object.fromEntries(Object.values(pe).map(n=>[n,{pos:[],nor:[],card:[],tone:[],idx:[]}])),t=(n,l,m,u,c)=>(n.pos.push(...l),n.nor.push(...m),n.card.push(...u),n.tone.push(...c),n.pos.length/3-1);return{card:(n,l,m,u,c,g,f)=>{const p=e[n],v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([h,b])=>t(p,l,m,[h,b,u,n],[c,g,f]));p.idx.push(v[0],v[1],v[2],v[0],v[2],v[3])},limb:(n,l,m)=>{for(const u of[pe.limbInk,pe.limb]){const c=e[u];let g=0,f=null;n.forEach(({p,r:v},h)=>{h&&(g+=Math.hypot(...be(p,n[h-1].p,-1)));const b=uo(be(n[Math.min(h+1,n.length-1)].p,n[Math.max(h-1,0)].p,-1)),y=[-1,1].map(z=>t(c,p,b,[z,g*40,v,u],[l,m,Co.bark]));f&&c.idx.push(f[0],f[1],y[1],f[0],y[1],y[0]),f=y})}},twig:(n,l)=>{const m=e[pe.twig];let u=null;n.forEach(({p:c,r:g},f)=>{const p=uo(be(n[Math.min(f+1,n.length-1)].p,n[Math.max(f-1,0)].p,-1)),v=[-1,1].map(h=>t(m,c,p,[h,0,g,pe.twig],[1-f/(n.length-1),l,Co.bark]));u&&m.idx.push(u[0],u[1],v[1],u[0],v[1],v[0]),u=v})},body:(n,l,m,u)=>{const c=e[pe.body],g=n.map(({p:f,n:p})=>t(c,f,p,[0,0,.01,pe.body],[m(f,p),0,u]));for(const f of l)c.idx.push(g[f[0]],g[f[1]],g[f[2]])},finish:()=>{const n=[pe.limbInk,pe.ink,pe.limb,pe.body,pe.wash,pe.twig,pe.mark].map(g=>e[g]),l=new Je,m=g=>new Float32Array(n.flatMap(f=>f[g]));l.setAttribute("position",new Wt(m("pos"),3)),l.setAttribute("normal",new Wt(m("nor"),3)),l.setAttribute("aCard",new Wt(m("card"),4)),l.setAttribute("aTone",new Wt(m("tone"),3));const u=[];let c=0;for(const g of n){for(const f of g.idx)u.push(c+f);c+=g.pos.length/3}return l.setIndex(u),l.userData.triangles=u.length/3,l.userData.height=1,l}}}function Kn(e,t,s){const[i,r]=t.net,a=[],d=[],n=t.flat??1;for(let u=0;u<=i;u++)for(let c=0;c<r;c++){const g=u/i,f=c/r*6.283,p=Math.cos(g*Math.PI),v=Math.sin(g*Math.PI)*n+1e-4,h=t.axis?wn(t.field,[0,t.axis[1]+(t.axis[0]-t.axis[1])*g,0],[Math.cos(f),0,Math.sin(f)],.2):wn(t.field,t.centre,uo([Math.cos(f)*v,p,Math.sin(f)*v]),t.reach),b=Es(t.field,h);if(a.push({p:be(h,b,-(t.inset??.75)*t.size),n:b}),u){const y=(u-1)*r,z=u*r,T=(c+1)%r;d.push([y+c,z+c,z+T],[y+c,z+T,y+T])}}e.body(a,d,t.tone,t.species);const l=t.tries??5e3,m=[];for(let u=0;u<l;u++){const c=1-2*s(),g=s()*6.283,f=Math.sqrt(1-c*c),p=t.axis?uo([Math.cos(g),.25,Math.sin(g)]):uo([Math.cos(g)*f*(t.flat??1),c,Math.sin(g)*f*(t.flat??1)]),v=wn(t.field,t.axis?[0,t.axis[0]+(t.axis[1]-t.axis[0])*(u?s():1),0]:t.centre,p,t.axis?.2:t.reach),h=t.size*(.65+.8*s()*s()+.15*s())*(t.taper?t.taper(v):1);if(m.some(y=>Math.hypot(y.p[0]-v[0],y.p[1]-v[1],y.p[2]-v[2])<(y.r+h)*.5*t.gap))continue;const b=Es(t.field,v);m.push({p:be(v,b,-(t.sink??0)),r:h,n:b,seed:s()})}for(const u of m){const c=t.tone(u.p,u.n);e.card(pe.ink,u.p,u.n,u.r,c,u.seed,t.species),e.card(pe.wash,u.p,u.n,u.r,c,u.seed,t.species)}if(t.marks)for(const u of m){const c=t.tone(u.p,u.n);s()>t.marks(c,u.p)||e.card(pe.mark,be(u.p,[s()-.5,s()-.5,s()-.5],u.r),u.n,u.r*(.25+.4*s()),c,s(),t.species)}return m.length}const $n=(e,t,s,i,r,a)=>Array.from({length:a+1},(d,n)=>{const l=n/a;return{p:[0,1,2].map(m=>(1-l)*(1-l)*e[m]+2*(1-l)*l*t[m]+l*l*s[m]),r:i+(r-i)*l}});function Io(e,t,s,i,r,a,d){const n=Math.hypot(...be(t,e,-1)),l=Gn(e,t,.45+.15*d());return e=be(e,uo(be(t,e,-1)),-.9*s),$n(e,[l[0],e[1]+(t[1]-e[1])*(.2+.5*d()),l[2]],t,s,i,r).map(({p:u,r:c},g)=>g===0||g===r?{p:u,r:g?c:c*1.15}:{p:be(u,[d()-.5,.7*(d()-.5),d()-.5],2*a*n),r:c*(.82+.36*d())})}const Q0=e=>[e[0],...e.slice(1).flatMap((t,s)=>[.25,.75].map(i=>({p:Gn(e[s].p,t.p,i),r:e[s].r+(t.r-e[s].r)*i}))),e[e.length-1]];function K0(e=0,t=0){const s=t>0,i=t>1,r=Ae(4242+e*101),a=Qn(),d=.44+.04*r(),n=.8,l=.03*(r()-.5),m=[{c:[l,n,0],r:[d*.72,.07,d*.72]}],u=8,c=r()*6.283;for(let $=0;$<u;$++){const F=c+($+.35*(r()-.5))/u*6.283,L=d*(.58+.12*r());m.push({c:[l+Math.cos(F)*L,n-.018-.025*r(),Math.sin(F)*L],r:[d*.33,.04+.018*r(),d*.33]})}for(let $=0;$<4;$++){const F=c+$*1.7+r(),L=d*.38*r();m.push({c:[l+Math.cos(F)*L,n+.056,Math.sin(F)*L],r:[d*.32,.052,d*.34]})}const g=Vn(m,.014),f=[l,n+.02,0],p=($,F)=>n-.012-.062*Math.pow(Math.hypot($-l,F)/d,2),v=$=>p($[0],$[2])+.012*Math.sin($[0]*23+e)*Math.sin($[2]*21+2*e)-$[1],h=$=>{const F=g($),L=v($),rt=Math.max(0,.03-Math.abs(F-L))/.03;return Math.max(F,L)+rt*rt*.0075},b=$=>Math.sin($[0]*15+e*2+3*$[2])*Math.sin($[2]*13+e+4*$[1])+.6*Math.sin($[0]*31+1)*Math.sin($[2]*34+9*$[1]+e);Kn(a,{field:h,centre:f,reach:.6,size:i?.095:s?.044:.031,sink:i?.03:s?.012:0,gap:i?1.2:s?1.05:.95,net:i?[4,8]:s?[6,10]:[10,20],tone:($,F)=>{const L=Math.max(0,($[1]-p($[0],$[2])+.02)/(n+.15-p($[0],$[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(L,.8)+.08*F[1]+.17*b($)))},species:Co.pine,tries:i?500:s?1500:5e3,flat:3,marks:s?null:$=>.3-.2*$},r);const z=Ae(9001+e*37),T=z()*6.283,C=e%2===1,J=($,F,L)=>[l+Math.cos($)*F,L,Math.sin($)*F],tt=($,F)=>a.limb(i?$.filter((L,rt)=>rt%3===0||rt===$.length-1):s?$:Q0($),F,z()),q=[];if(C)for(const $ of[0,Math.PI]){const F=J(T+$,.085+.02*z(),.47+.05*z()),L=Io(J(T+$,.04,-.03),F,.0225,.014,6,.02,z);q.push({from:F,a:T+$-.75,r:.013,stem:L},{from:F,a:T+$+.8,r:.0105})}else{const $=[.02,.42+.04*z(),.01],F=Io([0,-.03,0],$,.0255,.017,6,.02,z);for(let L=0;L<3;L++)q.push({from:$,a:T+L*2.09+.5*(z()-.5),r:.0145-.0018*L,stem:L?null:F})}const j=Math.PI/q.length,D=$=>{let F=$;for(let L=0;L<12&&h(F)>-.012;L++)F=Gn(F,[l,n+.01,0],.08);return F};for(const{from:$,a:F,r:L,stem:rt}of q){const Et=J(F,d*(.35+.15*z()),.56+.07*z()),mt=Io($,Et,L,L*.72,5,.06,z);if(!(i&&!rt&&q.length>3)){tt(rt?[...rt,...mt.slice(1)]:mt,.58);for(const[_t,Tt]of i?[[5,-.5],[5,.5]]:[[5,-.62],[5,.12],[3,.7]]){const zt=F+Tt*j*(.85+.3*z()),Q=d*(.46+.26*z()),nt=J(zt,Q,0);nt[1]=p(nt[0],nt[2])-.012-.035*z();const Z=Io(mt[_t].p,nt,mt[_t].r*.72,.0038,5,.07,z);if(tt(Z,.52),!i)for(const[ct,pt,bt]of[[5,-.36,.22],[5,-.08,.34],[5,.2,.28],[5,.44,.16],[4,-.46,.14],[4,.42,.12]]){const At=zt+pt*(.8+.4*z()),gt=Z[ct],Mt=D(J(At,Math.min(d*.9,Math.hypot(gt.p[0]-l,gt.p[2])+d*bt*(.7+.6*z())),n+.05*z()));a.twig(Io(gt.p,Mt,Math.min(gt.r*.7,.0025),7e-4,s?2:4,.06,z),z())}}}}return a.finish()}function Z0(e=0,t=0){const s=t>0,i=t>1,r=Ae(777+e*53),a=Qn(),d=.056+.01*r(),n=[];for(let u=0;u<9;u++){const c=u/8,g=d*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*c,.55)),.8),f=r()*6.283;n.push({c:[Math.cos(f)*g*.14,.1+.8*c,Math.sin(f)*g*.14],r:[g,.1,g]})}const l=Vn(n,.008);return Kn(a,{field:l,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:i?.075:s?.05:.033,taper:u=>1-.62*Math.max(0,(u[1]-.55)/.45),gap:i?.95:s?.74:.72,net:i?[5,5]:s?[7,6]:[14,9],inset:s?.05:.35,tone:(u,c)=>Math.max(0,Math.min(1,.3+.3*u[1]+.2*(c[1]+.2)+.12*Math.sin(u[1]*37+Math.atan2(u[2],u[0])*3))),species:Co.cypress,tries:s?500:3e3,marks:()=>s?0:.12},r),a.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,r()),a.finish()}function To(e=0,t=!1,s=!1){const i=Ae(1777+e*71+(t?13:0)),r=Qn(),a=t?.42:0,d=1-a,n=t?.27:.5,l=[],m=t?7:6,u=i()*6.283;l.push({c:[0,a+d*.45,0],r:[n*.42,d*.36,n*.42]});for(let f=0;f<m;f++){const p=u+f*2.4,v=n*(.52+.22*i()),h=a+d*(.2+.42*i());l.push({c:[Math.cos(p)*v,h,Math.sin(p)*v],r:[n*(.2+.12*i()),d*(.13+.08*i()),n*(.2+.12*i())]})}l.push({c:[n*.2*(i()-.5),a+d*.82,0],r:[n*.18,d*.15,n*.18]});const c=Vn(l,.012),g=(f,p)=>Math.max(0,Math.min(1,.18+.62*(f[1]-a)/d+.26*p[1]));if(Kn(r,{field:c,centre:[0,a+d*.45,0],reach:1.1,size:(t?.075:.12)*(s?1.75:1),gap:s?1.1:.95,net:s?[4,6]:[8,12],tone:g,species:Co.bush,tries:s?300:1800},i),t)for(let f=0;f<(s?1:4);f++){const p=u+f*1.6,v=[.01,.3,0];r.limb(f?$n(v,[Math.cos(p)*.09,.36,Math.sin(p)*.09],[Math.cos(p)*.15,a+d*.3,Math.sin(p)*.15],.012,.004,4):$n([0,-.03,0],[.015,.15,0],[0,a+d*.4,0],.018,.009,4),.55,i())}return r.finish()}const Fo=1200,he=(e,t,s=0)=>{let i=Math.imul(e|0,374761393)+Math.imul(t|0,668265263)+Math.imul(s|0,2147483647)|0;return i=Math.imul(i^i>>>13,1274126177),((i^i>>>16)>>>0)/4294967296};function X0(e){const t=[...e].sort((a,d)=>a[0]-d[0]||a[1]-d[1]),s=(a,d,n)=>(d[0]-a[0])*(n[1]-a[1])-(d[1]-a[1])*(n[0]-a[0]),i=[],r=[];for(const a of t){for(;i.length>=2&&s(i[i.length-2],i[i.length-1],a)<=0;)i.pop();i.push(a)}for(const a of t.reverse()){for(;r.length>=2&&s(r[r.length-2],r[r.length-1],a)<=0;)r.pop();r.push(a)}return i.slice(0,-1).concat(r.slice(0,-1))}function Mn(e,t,s){let i=!0,r=1/0;for(let a=0;a<e.length;a++){const d=e[a],n=e[(a+1)%e.length],l=n[0]-d[0],m=n[1]-d[1];l*(s-d[1])-m*(t-d[0])<0&&(i=!1);const u=Math.max(0,Math.min(1,((t-d[0])*l+(s-d[1])*m)/(l*l+m*m||1)));r=Math.min(r,Math.hypot(t-d[0]-u*l,s-d[1]-u*m))}return i?-r:r}const _s=(e,t,s)=>{const i=Math.floor(e),r=Math.floor(t);let a=e-i,d=t-r;a=a*a*(3-2*a),d=d*d*(3-2*d);const n=he(i,r,s),l=he(i+1,r,s),m=he(i,r+1,s),u=he(i+1,r+1,s);return n+(l-n)*a+(m-n)*d+(n-l-m+u)*a*d},lo=160;function J0(e,t,s={}){if(e.length<3)return[];const i=s.reach??Fo,r=X0(e);let a=1/0,d=-1/0,n=1/0,l=-1/0;for(const[b,y]of r)a=Math.min(a,b),d=Math.max(d,b),n=Math.min(n,y),l=Math.max(l,y);const m=Ro.map(b=>new vt(b)),u=Po.map(b=>new vt(b)),c=s.field??null,g=c?(b,y)=>c.at(b,y):(b,y)=>Mn(r,b,y);let f=0,p=0;for(const[b,y]of r)f+=b/r.length,p+=y/r.length;const v=[],h=lo/2;for(let b=Math.floor((a-i)/lo);b<=Math.ceil((d+i)/lo);b++)for(let y=Math.floor((n-i)/lo);y<=Math.ceil((l+i)/lo);y++){const z=(b+.5)*lo,T=(y+.5)*lo,C=c?g(z,T)-h*1.42:Mn(r,z,T);if(C<-h*1.5||C>i+h*1.5)continue;const J=Math.atan2(T-p,z-f)+(he(b,y,18)-.5)*1.3,tt=C<200?J:he(b,y,4)*Math.PI,q=Math.cos(tt),j=Math.sin(tt),D=30+10*he(b,y,12),$=50+30*he(b,y,13),F=he(b,y,14)*D,L=he(b,y,15)*$,rt=h*1.42;for(let Et=Math.floor((-rt-F)/D);Et*D+F<=rt;Et++){const mt=Et*D+F;for(const _t of[-1,1]){let Tt=-rt,zt=0;for(;Tt<rt;){zt++;const Q=b*7919+y*104729+Et*31+_t*17,nt=8+6*he(Q,zt,5),Z=9+4*he(Q,zt,6),ct=Tt+nt/2;Tt+=nt+(he(Q,zt,16)<.25?.8+2.5*he(Q,zt,17):.15);const pt=((ct-L)%$+$)%$;if(pt<3.5+nt/2||pt>$-3.5-nt/2)continue;const bt=mt+_t*(2.6+Z/2),At=z+q*ct-j*bt,gt=T+j*ct+q*bt,Mt=nt/2,qt=Z/2,Ut=[[-Mt,-qt],[Mt,-qt],[Mt,qt],[-Mt,qt]].map(([Rt,Gt])=>[At+q*Rt-j*Gt,gt+j*Rt+q*Gt]);if(Ut.some(([Rt,Gt])=>Math.abs(Rt-z)>h-2||Math.abs(Gt-T)>h-2))continue;const te=g(At,gt),ee=c?3+Math.max(nt,Z)/2:14;if(te<ee||te>i)continue;if(c){const Rt=Mn(r,At,gt);if(Rt<0&&(te<26||Rt<-160))continue}const Ct=te/i,M=.7*_s(At/260,gt/260,21)+.3*_s(At/90,gt/90,22),H=.38+.42*Ct;if(M<(Ct<.15?H*(Ct/.15)**2:H)||he(Q,zt,3)<.06+.25*Ct||s.keepOut&&(s.keepOut(At,gt)||Ut.some(([Rt,Gt])=>s.keepOut(Rt,Gt))))continue;const K=t(At,gt);if(K===null||!Number.isFinite(K))continue;const it=Y0(At,gt,K,q,j,nt,Z,he(Q,zt,7),he(Q,zt,8),he(Q,zt,9),he(Q,zt,10),he(Q,zt,11),m,u);it.d=te,v.push(it)}}}}return v}function Y0(e,t,s,i,r,a,d,n,l,m,u,c,g,f){const p=3.2*(1+Math.floor(n*2.4)),v=2.4+1.2*l,h=g[Math.floor(m*g.length)],b=f[Math.floor(u*f.length)].clone().multiplyScalar(.94+.1*c),y=(Z,ct,pt)=>[e+i*Z-r*ct,s+pt,t+r*Z+i*ct],z=[],T=[],C=[],J=[],tt=[],q=[],j=(Z,ct,pt,bt,At,gt=[[0,0],[0,0],[0,0]])=>{const Mt=[ct[0]-Z[0],ct[1]-Z[1],ct[2]-Z[2]],qt=[pt[0]-Z[0],pt[1]-Z[1],pt[2]-Z[2]];let Ut=[Mt[1]*qt[2]-Mt[2]*qt[1],Mt[2]*qt[0]-Mt[0]*qt[2],Mt[0]*qt[1]-Mt[1]*qt[0]];const te=(Z[0]+ct[0]+pt[0])/3-e,ee=(Z[2]+ct[2]+pt[2])/3-t;Ut[0]*te+Ut[2]*ee+Ut[1]*4<0&&([ct,pt]=[pt,ct],gt=[gt[0],gt[2],gt[1]],Ut=Ut.map(M=>-M));const Ct=Math.hypot(...Ut)||1;[Z,ct,pt].forEach((M,H)=>{z.push(...M),T.push(Ut[0]/Ct,Ut[1]/Ct,Ut[2]/Ct),C.push(bt.r,bt.g,bt.b),J.push(Math.max(0,M[1]-s)),tt.push(At),q.push(...gt[H])})},D=a/2,$=d/2,F=.4,L=[[-D,-$],[D,-$],[D,$],[-D,$]];for(let Z=0;Z<4;Z++){const[ct,pt]=[L[Z],L[(Z+1)%4]];j(y(ct[0],ct[1],-1.5),y(pt[0],pt[1],-1.5),y(pt[0],pt[1],p),h,It.outline,[[0,0],[1,0],[1,1]]),j(y(ct[0],ct[1],-1.5),y(pt[0],pt[1],p),y(ct[0],ct[1],p),h,It.outline,[[0,0],[1,1],[0,1]])}const rt=y(-D+$,0,p+v),Et=y(D-$,0,p+v),mt=[y(-D-F,-$-F,p-.1),y(D+F,-$-F,p-.1),y(D+F,$+F,p-.1),y(-D-F,$+F,p-.1)],_t=b.clone().multiplyScalar(.95),Tt=[[0,0],[1,0],[1,1]],zt=[[0,0],[1,1],[0,1]],Q=[[1,0],[0,1],[0,0]];j(mt[0],mt[1],Et,b,It.outline,Tt),j(mt[0],Et,rt,b,It.outline,zt),j(mt[2],mt[3],rt,_t,It.outline,Tt),j(mt[2],rt,Et,_t,It.outline,zt),j(mt[1],mt[2],Et,_t,It.outlineTri,Q),j(mt[3],mt[0],rt,b,It.outlineTri,Q);const nt=z.length/3;return{positions:new Float32Array(z),normals:new Float32Array(T),colors:new Float32Array(C),heights:new Float32Array(J),shades:new Float32Array(nt),mats:new Float32Array(tt),ruvs:new Float32Array(q),triangles:nt/3,cx:e,cz:t}}const tr=8,kn=new WeakMap;function er(e){return e?Array.isArray(e)?[e]:e.type==="Polygon"?e.coordinates:e.type==="MultiPolygon"?e.coordinates.flat():[]:[]}function or(e,t,s,i){let r=1/0,a=-1/0;for(const n of i)for(const l of n)r=Math.min(r,l[1]),a=Math.max(a,l[1]);r=Math.max(0,Math.floor(r)),a=Math.min(s-1,Math.ceil(a));const d=[];for(let n=r;n<=a;n++){const l=n+.5;d.length=0;for(const m of i)for(let u=0,c=m.length;u<c;u++){const g=m[u],f=m[(u+1)%c];g[1]<=l!=f[1]<=l&&d.push(g[0]+(l-g[1])/(f[1]-g[1])*(f[0]-g[0]))}d.sort((m,u)=>m-u);for(let m=0;m+1<d.length;m+=2){const u=Math.max(0,Math.round(d[m])),c=Math.min(t-1,Math.round(d[m+1])-1);for(let g=u;g<=c;g++)e[n*t+g]=1}}for(const n of i)for(const l of n){const m=Math.floor(l[0]),u=Math.floor(l[1]);m>=0&&u>=0&&m<t&&u<s&&(e[u*t+m]=1)}}function Is(e,t,s,i,r){let a=0;i[0]=0,r[0]=-1/0,r[1]=1/0;for(let d=1;d<t;d++){let n=(e[d]+d*d-(e[i[a]]+i[a]*i[a]))/(2*d-2*i[a]);for(;n<=r[a];)a--,n=(e[d]+d*d-(e[i[a]]+i[a]*i[a]))/(2*d-2*i[a]);a++,i[a]=d,r[a]=n,r[a+1]=1/0}a=0;for(let d=0;d<t;d++){for(;r[a+1]<d;)a++;s[d]=(d-i[a])*(d-i[a])+e[i[a]]}}function sa(e,t={}){const s=e.lots??e;if(kn.has(s))return kn.get(s);const i=t.pad??1500,[r,a]=e.origin,d=111320*Math.cos(a*Math.PI/180),n=110574,l=F=>[(F[0]-r)*d,-(F[1]-a)*n],m=[];for(const F of e.lots??[])m.push([F.polygon.map(l)]);for(const F of e.landmarks??[])F.polygon&&m.push(er(F.polygon).map(L=>L.map(l)));for(const F of["street","squares","gardens","yard_gardens"]){const L=e[F];if(!L)continue;const rt=L.type==="Polygon"?[L.coordinates]:L.type==="MultiPolygon"?L.coordinates:[];for(const Et of rt)m.push(Et.map(mt=>mt.map(l)))}let u=1/0,c=1/0,g=-1/0,f=-1/0;for(const F of m)for(const L of F[0]??[])u=Math.min(u,L[0]),c=Math.min(c,L[1]),g=Math.max(g,L[0]),f=Math.max(f,L[1]);Number.isFinite(u)||(u=-250,c=-250,g=250,f=250);const p=tr;u=Math.floor((u-i)/p)*p,c=Math.floor((c-i)/p)*p;const v=Math.ceil((g+i-u)/p)+1,h=Math.ceil((f+i-c)/p)+1,b=new Uint8Array(v*h);for(const F of m)or(b,v,h,F.map(L=>L.map(rt=>[(rt[0]-u)/p,(rt[1]-c)/p])));const y=1e12,z=Math.max(v,h),T=new Float64Array(z),C=new Float64Array(z),J=new Int32Array(z),tt=new Float64Array(z+1),q=new Float64Array(v*h);for(let F=0;F<v*h;F++)q[F]=b[F]?0:y;for(let F=0;F<v;F++){for(let L=0;L<h;L++)T[L]=q[L*v+F];Is(T,h,C,J,tt);for(let L=0;L<h;L++)q[L*v+F]=C[L]}for(let F=0;F<h;F++){for(let L=0;L<v;L++)T[L]=q[F*v+L];Is(T,v,C,J,tt);for(let L=0;L<v;L++)q[F*v+L]=C[L]}const j=new Float32Array(v*h);for(let F=0;F<v*h;F++)j[F]=Math.sqrt(q[F])*p;const D=(F,L)=>{const rt=(F-u)/p-.5,Et=(L-c)/p-.5,mt=Math.floor(rt),_t=Math.floor(Et);if(mt<0||_t<0||mt>=v-1||_t>=h-1)return i*2;const Tt=rt-mt,zt=Et-_t,Q=_t*v+mt;return(j[Q]*(1-Tt)+j[Q+1]*Tt)*(1-zt)+(j[Q+v]*(1-Tt)+j[Q+v+1]*Tt)*zt},$={x0:u,z0:c,cell:p,w:v,h,dist:j,at:D,inside:(F,L)=>D(F,L)<p*.5,toLngLat:(F,L)=>[r+F/d,a-L/n]};return kn.set(s,$),$}const nr=100,sr=72,ar=40,zn=70,rr=600,ir=300,An=800,lr=170,cr=12,Ts=65,fr=120,Fs={pine:[3,3,1],cypress:[1,1,1]},hr=.26,ur=510,Sn=260,aa=6,dr=.5,Rs=30,Ps=e=>e<0?0:e>1?1:e;function pr(e,t,s=.56){let i=e;const r=i[0],a=i[i.length-1];r[0]===a[0]&&r[1]===a[1]&&(i=i.slice(0,-1));const d=i.length,n=i.map(t),l=[{polygon:e,shared:[]}];if(d<4||d>8)return l;let m=0;for(let b=0;b<d;b++){const y=n[b],z=n[(b+1)%d],T=n[(b+2)%d],C=Math.sign((z[0]-y[0])*(T[1]-z[1])-(z[1]-y[1])*(T[0]-z[0]));if(C&&m&&C!==m)return l;m=m||C}const u=n.reduce((b,y)=>[b[0]+y[0]/d,b[1]+y[1]/d],[0,0]);let c=1/0,g=0;for(let b=0;b<d;b++){const y=n[b],z=n[(b+1)%d],T=Math.hypot(z[0]-y[0],z[1]-y[1])||1,C=Math.abs((z[0]-y[0])*(u[1]-y[1])-(z[1]-y[1])*(u[0]-y[0]))/T;c=Math.min(c,C),g=Math.max(g,C)}if(c<20)return l;const f=i.reduce((b,y)=>[b[0]+y[0]/d,b[1]+y[1]/d],[0,0]),p=i.map(b=>[f[0]+(b[0]-f[0])*s,f[1]+(b[1]-f[1])*s]),v=i.map((b,y)=>({polygon:[b,i[(y+1)%d],p[(y+1)%d],p[y]],shared:[1,3]})),h=.41*((1-s)*g)/2;return[{polygon:p,shared:[],core:!0,lift:Math.max(1,Math.ceil(h/3.2))},...v].map(b=>({...b,lift:b.lift??Math.max(1,Math.ceil(h/3.2))}))}function Bo(e,t=null){let s=0;for(const f of e)s+=f.triangles*3;const i=new Float32Array(s*3),r=new Int8Array(s*3),a=new Uint8Array(s*3),d=new Float32Array(s),n=new Uint8Array(s),l=new Uint8Array(s),m=new Int16Array(s*2),u=t?new Uint16Array(s):null;let c=0;e.forEach((f,p)=>{const v=f.triangles*3;i.set(f.positions,c*3),d.set(f.heights,c);for(let h=0;h<v*3;h++)r[c*3+h]=Math.round(f.normals[h]*127),a[c*3+h]=Math.round(Ps(f.colors[h])*255);for(let h=0;h<v;h++)n[c+h]=Math.round(Ps(f.shades[h])*255),l[c+h]=f.mats[h],m[(c+h)*2]=Math.max(-32767,Math.min(32767,Math.round(f.ruvs[h*2]*Lo))),m[(c+h)*2+1]=Math.max(-32767,Math.min(32767,Math.round(f.ruvs[h*2+1]*Lo))),u&&(u[c+h]=t[p]);c+=v});const g=new Je;return g.setAttribute("position",new Wt(i,3)),g.setAttribute("normal",new Wt(r,3,!0)),g.setAttribute("color",new Wt(a,3,!0)),g.setAttribute("height",new Wt(d,1)),g.setAttribute("shade",new Wt(n,1,!0)),g.setAttribute("mat",new Wt(l,1)),g.setAttribute("ruv",new Wt(m,2)),u&&g.setAttribute("hid",new Wt(u,1)),g.userData.triangles=s/3,g}const Ls=e=>{let t=0;for(const r of e)t+=r.edges.length;const s=new Float32Array(t*7);let i=0;for(const r of e)for(const a of r.edges)s[i++]=a[0],s[i++]=a[1],s[i++]=a[2],s[i++]=a[3],s[i++]=a[4],s[i++]=a[5],s[i++]=Cn[a[6]]??.5;return s};function qs(e,t,s,i=22){const a=[],d=[],n=c=>c[0]>s[0]-500&&c[0]<s[2]+500&&c[1]>s[1]-500&&c[1]<s[3]+500;for(const c of e?.features??[]){const g=c.geometry;if(!g)continue;const f=c.properties?.kind,p=g.type==="Polygon"?[g.coordinates]:g.type==="MultiPolygon"?g.coordinates:[],v=g.type==="LineString"?[g.coordinates]:g.type==="MultiLineString"?g.coordinates:[];if(f==="area")for(const h of p)for(const b of h){const y=b.map(t);y.some(n)&&a.push(y)}for(const h of f==="river"?v:[]){const b=h.map(t);if(b.some(n))for(let y=1;y<b.length;y++)d.push([b[y-1],b[y],i+8])}}for(const c of a)for(let g=0;g<c.length;g++)d.push([c[g],c[(g+1)%c.length],i]);if(!d.length)return null;const l=new Map;for(const c of d){const[g,f,p]=c;for(let v=Math.floor((Math.min(g[0],f[0])-p)/100);v<=Math.floor((Math.max(g[0],f[0])+p)/100);v++)for(let h=Math.floor((Math.min(g[1],f[1])-p)/100);h<=Math.floor((Math.max(g[1],f[1])+p)/100);h++){const b=`${v},${h}`;l.has(b)||l.set(b,[]),l.get(b).push(c)}}const m=a.map(c=>[Math.min(...c.map(g=>g[0])),Math.min(...c.map(g=>g[1])),Math.max(...c.map(g=>g[0])),Math.max(...c.map(g=>g[1]))]),u=(c,g)=>{let f=!1;for(let p=0;p<a.length;p++){const v=a[p],h=m[p];if(!(c<h[0]||c>h[2]||g<h[1]||g>h[3]))for(let b=0,y=v.length-1;b<v.length;y=b++)v[b][1]>g!=v[y][1]>g&&c<(v[y][0]-v[b][0])*(g-v[b][1])/(v[y][1]-v[b][1])+v[b][0]&&(f=!f)}return f};return(c,g)=>{for(const[f,p,v]of l.get(`${Math.floor(c/100)},${Math.floor(g/100)}`)??[]){const h=p[0]-f[0],b=p[1]-f[1],y=Math.max(0,Math.min(1,((c-f[0])*h+(g-f[1])*b)/(h*h+b*b||1)));if(Math.hypot(c-f[0]-y*h,g-f[1]-y*b)<v)return!0}return a.length>0&&u(c,g)}}const Go=9,mr=["box","amphora","dolium","bowl"];function gr(e,t,s=aa){const i=e.sides,r={...e.pieces};let a=e.edges;if(i&&i.length){const n=[];for(let l=0;l<i.length;l+=Go){const m=i[l+5],u=i[l+6];n.push(!(m||u)||(t[0]-i[l+7])*m+(t[2]-i[l+8])*u>-(dr+s))}if(n.some(l=>!l)){const l=(m,u,c)=>{const g=[];g.push(m.slice(0,i[u]));for(let f=0,p=0;f<i.length;f+=Go,p++){const v=i[f+u],h=f+Go<i.length?i[f+Go+u]:c;n[p]&&g.push(m.slice(v,h))}return g};for(const[m,u]of mr.entries()){const c=e.pieces[u];if(!c?.length)continue;const g=l(c,m,c.length),f=new Array(g.reduce((v,h)=>v+h.length,0));let p=0;for(const v of g)for(const h of v)f[p++]=h;r[u]=f}a=l(e.edges,4,e.edges.length).flat()}}const d=e.pieces.eave;if(d?.length){const n=[];for(let l=0;l<d.length;l+=19){const m=t[0]-d[l+12],u=t[1]-d[l+13],c=t[2]-d[l+14],g=Math.hypot(d[l+4],d[l+6]),f=Math.hypot(d[l+8],d[l+10]),p=m*d[l+4]+u*d[l+5]+c*d[l+6]+s*g,v=m*d[l+8]+c*d[l+10]+s*f,h=y=>y>=0&&y<d.length&&d[y]===d[l]&&d[y+2]===d[l+2]&&Math.abs(Math.hypot(d[y+12]-d[l+12],d[y+13]-d[l+13],d[y+14]-d[l+14])-je)<.02,b=!h(l-19)||!h(l+19);if(p>-.3||v>-.3||b)for(let y=0;y<19;y++)n.push(d[l+y])}r.eave=n}return{pieces:r,edges:a}}function vr(e,t=()=>0,s={}){const[i,r]=e.origin,a=111320*Math.cos(r*Math.PI/180),d=110574,n=([A,B])=>[(A-i)*a,-(B-r)*d],l=t(i,r),m=(e.landmarks??[]).filter(A=>A.build==="hall"&&A.polygon?.length>=4).flatMap((A,B)=>{const I=Math.max(2,Math.round(A.height_m*.72/3.2)),X={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(B+1),hall:!0};return pr(A.polygon,n).map((G,N)=>({...X,id:N?`M${B+1}.${N}`:`M${B+1}`,polygon:G.polygon,shared:G.shared,floors:G.core||!G.lift?I:Math.max(2,I-G.lift),seed:X.seed+N*31,hallRing:A.polygon}))}),u=A=>{const B=A.polygon.map(N=>t(...N)),I=Math.min(...B),X=Math.max(...B),G=Math.max(I,X-.33*A.floors*3.2);return{y:G,podium:G-I}},c=[...e.lots??[],...m].map(A=>{const B=A.polygon.map(n),I=oa({...A,polygon:B}),X=A.hall?u(A):null;return{lot:{...A,polygon:B,front:A.front?n(A.front):void 0,balcony_at:A.balcony_at?n(A.balcony_at):void 0,...X&&X.podium>0?{podium:X.podium}:{}},groundY:(A.hall?X.y:A.court?Math.max(...A.polygon.map(G=>t(...G))):t(...A.front??A.polygon[0]))-l,shade:e.wall_shade?.[A.id],cx:I.cx,cz:I.cz,r:Math.max(...B.map(G=>Math.hypot(G[0]-I.cx,G[1]-I.cz)))}}),g=(A,B,I)=>{const X=c[A];return W0(X.lot,X.groundY,X.shade,Ae(X.lot.seed??1),{detail:B,eaves:I})},f=s.uniforms??po(),p=new so;p.name="street-scene";const v=new Uint8Array(Math.max(1,c.length)),h=new as(v,v.length,1,rs,ya);h.magFilter=h.minFilter=is,h.needsUpdate=!0,f.uNearFlags.value=h;const b=new as(Float32Array.from(c.length?c.map(A=>A.groundY):[0]),Math.max(1,c.length),1,rs,ba);b.magFilter=b.minFilter=is,b.needsUpdate=!0,f.uGroundY.value=b;let y=0,z=0,T=0;const C=[],J=new xa,tt=new wa,q=new no,j=(A,B=!0,I=!1,X=!0)=>{q.multiplyMatrices(A,p.matrixWorld),J.setFromProjectionMatrix(q);for(const N of[...C,...L,...Tt])tt.copy(N.geometry.boundingSphere),tt.radius+=5,N.visible=[0,1,2,3].every(ft=>J.planes[ft].distanceToPoint(tt.center)>=-tt.radius);for(const N of[...C,...L])N.geometry.userData.shown===0&&(N.visible=!1);if(!B&&!I)for(const N of Tt)N.visible=!1;if(B)for(const N of Tt)N.userData.edge&&(N.visible=!1);const G=Tt.filter(N=>N.visible).length;if(I&&!B&&G>cr){if(!Q&&zt.length&&(Q=new Ze(Bo(zt),F),Q.frustumCulled=!1,Q.name="far-roofs-all",p.add(Q)),Q){for(const N of Tt)N.visible=!1;Q.visible=!0}}else Q&&(Q.visible=!1);if(B||!X)for(const N of L)N.visible=!1;rt&&(rt.visible=!B&&X)},D={mesh:null,all:null,hids:null,total:0},$=qo(f,{hideNear:!0}),F=qo(f),L=[];let rt=null,Et=0,mt=[];if(c.length){const A=c.map((ht,wt)=>g(wt,0,!1));mt=A.map(ht=>({bush:[...ht.pieces.bushA,...ht.pieces.bushB],smallTree:ht.pieces.smallTree}));const B=new Map,I=new Map;c.forEach((ht,wt)=>{const oe=!!ht.lot.back,Qt=oe?An:ir,ut=oe?I:B,Nt=`${Math.floor(ht.cx/Qt)},${Math.floor(ht.cz/Qt)}`;ut.has(Nt)||ut.set(Nt,[]),ut.get(Nt).push(wt)});for(const[ht,wt,oe]of[[B,C,"houses"],[I,L,"back-houses"]])for(const[Qt,ut]of ht){const Nt=Bo(ut.map(_e=>A[_e]),ut);Nt.computeBoundingSphere();const $t=new Uint32Array(ut.length+1);ut.forEach((_e,Ge)=>{$t[Ge+1]=$t[Ge]+A[_e].triangles*3}),Nt.userData.ids=ut,Nt.userData.starts=$t,y+=Nt.userData.triangles;const Bt=new Ze(Nt,$);Bt.frustumCulled=!1,Bt.name=wt.length||oe!=="houses"?`${oe}-${Qt}`:"houses",p.add(Bt),wt.push(Bt)}T=y*3*Rs;const X=ht=>{const wt=Ls(ht.map(ut=>A[ut])),oe=new Uint16Array(wt.length/7);let Qt=0;for(const ut of ht)for(let Nt=0;Nt<A[ut].edges.length;Nt++)oe[Qt++]=ut;return{segs:wt,hids:oe}},G=c.map((ht,wt)=>wt),N=X(G.filter(ht=>!c[ht].lot.back)),ft=X(G.filter(ht=>c[ht].lot.back));z=N.segs.length/7,D.all=N.segs.slice(),D.hids=N.hids.slice(),D.total=z;const xt=Jo(N.segs,f,{hids:N.hids});D.mesh=xt,xt.name="ink",p.add(xt),ft.segs.length&&(Et=ft.segs.length/7,rt=Jo(ft.segs,f,{hids:ft.hids}),rt.name="ink-back",p.add(rt))}let _t=0;const Tt=[];let zt=[],Q=null;if(c.length&&s.groundFar){const A=a,B=d;let I=1/0,X=1/0,G=-1/0,N=-1/0;for(const ut of c)I=Math.min(I,ut.cx),X=Math.min(X,ut.cz),G=Math.max(G,ut.cx),N=Math.max(N,ut.cz);const ft=[I-Fo,X-Fo,G+Fo,N+Fo],xt=s.water?qs(s.water,n,ft):null,ht=e.roads?.coordinates?.length?qs({features:[{properties:{kind:"river"},geometry:e.roads}]},n,ft,3):null,wt=xt&&ht?(ut,Nt)=>xt(ut,Nt)||ht(ut,Nt):xt??ht,oe=J0(c.map(ut=>[ut.cx,ut.cz]),(ut,Nt)=>{const $t=s.groundFar(i+ut/A,r-Nt/B);return $t===null||!($t>.5)?null:$t-l},{keepOut:wt,field:e.origin?sa(e):null});zt=oe;const Qt=new Map;for(const ut of oe){const Nt=`${ut.d<lr?"edge-":""}${Math.floor(ut.cx/An)},${Math.floor(ut.cz/An)}`;Qt.has(Nt)||Qt.set(Nt,[]),Qt.get(Nt).push(ut)}for(const[ut,Nt]of Qt){const $t=Bo(Nt);$t.computeBoundingSphere(),_t+=$t.userData.triangles;const Bt=new Ze($t,F);Bt.frustumCulled=!1,Bt.name=`far-roofs-${ut}`,p.add(Bt),Bt.userData.edge=ut.startsWith("edge-"),Tt.push(Bt)}}const nt=20,Z=Math.cos(20*Math.PI/180),ct=.42,pt={eye:null,forward:null,on:!1},bt=(A,B)=>{if(v[A])return!1;if(!B)return!0;const I=c[A],X=I.cx-B.eye[0],G=I.cz-B.eye[1],N=X*B.forward[0]+G*B.forward[1],ft=Math.hypot(X,G);return N+I.r<-nt?!1:!(ft>80&&N+I.r+nt<(ft-I.r-nt)*ct)},At=A=>{pt.eye=A?.eye??null,pt.forward=A?.forward??null,pt.on=!0;for(const B of[...C,...L]){const I=B.geometry,{ids:X,starts:G}=I.userData;if(!X)continue;let N=I.index;N||(N=new Wt(new Uint32Array(G[X.length]),1),I.setIndex(N));const ft=N.array;let xt=0;for(let ht=0;ht<X.length;ht++)if(bt(X[ht],A))for(let wt=G[ht];wt<G[ht+1];wt++)ft[xt++]=wt;I.setDrawRange(0,xt),I.userData.shown=xt/3,N.needsUpdate=!0}if(D.mesh){const B=D.mesh.geometry,I=D.all,X=D.hids,G=B.getAttribute("aStart").data,N=G.array,ft=B.getAttribute("aHid").array;let xt=0;for(let ht=0;ht<D.total;ht++)if(bt(X[ht],A)){for(let wt=0;wt<7;wt++)N[xt*7+wt]=I[ht*7+wt];ft[xt++]=X[ht]}B.instanceCount=xt,G.needsUpdate=!0,B.getAttribute("aHid").needsUpdate=!0,D.shown=xt}},gt=A=>{if(!A){(!pt.on||pt.eye)&&At(null);return}const B=pt.eye,I=pt.forward;(!B||Math.hypot(A.eye[0]-B[0],A.eye[1]-B[1])>=nt||A.forward[0]*I[0]+A.forward[1]*I[1]<Z)&&At(A)},Mt={eave:co(u0(),F,"roof.eave.unit",2048),imbrex:co(d0(),F,"roof.imbrex",1024),antefix:co(p0(),F,"roof.antefix",256),box:co(y0(),F,"box",2048)},qt=V0(f),Ut=(A,B)=>{const I=co(A,qt,B,64);return I.object.renderOrder=1,I};Mt.bushA=Ut(To(0),"bush-a"),Mt.bushB=Ut(To(1),"bush-b"),Mt.smallTree=Ut(To(2,!0),"small-tree");for(const A of Object.values(Mt))p.add(A.object);const te={bush:Ut(To(0,!1,!0),"bush-far"),smallTree:Ut(To(2,!0,!0),"small-tree-far")};for(const A of Object.values(te))p.add(A.object);const ee=(A=null)=>{const B=mt.filter((I,X)=>{if(v[X])return!1;const G=c[X].cx-(A?.eye[0]??0),N=c[X].cz-(A?.eye[1]??0);return!A||G*A.forward[0]+N*A.forward[1]>-40&&Math.hypot(G,N)<Sn});for(const I of Object.keys(te))te[I].fill(B.map(X=>X[I]))};ee();const Ct=s.kit??null,M=["amphora","dolium","bowl"],H={};let K=!1;const it={r:1,g:1,b:1},Rt=(A=null)=>{if(!K)return;const B=Object.fromEntries(Object.keys(H).map(I=>[I,[]]));kt.forEach((I,X)=>{if(A){const ut=I.x-A.eye[0],Nt=I.z-A.eye[1],$t=ut*A.forward[0]+Nt*A.forward[1],Bt=Math.hypot(ut,Nt);if($t<-40||Bt>ur||Bt>Ts&&$t<Bt*hr)return}if(A&&!I.set&&X%3!==0&&Math.hypot(I.x-A.eye[0],I.z-A.eye[1])>Sn)return;const G=I.species==="cypress"?"cypress":"pine",N=A?Math.hypot(I.x-A.eye[0],I.z-A.eye[1],f.uEye.value.y-I.y)*15/(I.height_m||10):1/0,ft=N<Ts?0:N<fr||A&&I.set&&N<Sn?1:2,xt=`${G}-${X%Fs[G][ft]}-${ft}`,ht=Math.max(1,I.height_m||10),wt=X*2.399963,oe=Math.cos(wt)*ht,Qt=Math.sin(wt)*ht;Ue(B[xt],[I.x,I.y,I.z],[oe,0,Qt],[0,ht,0],[-Qt,0,oe],it)});for(const I of Object.keys(B))H[I].fill([B[I]])},Gt=()=>{if(K||!Ct?.ready)return!1;for(const A of M){const B=Ct.get(A,2)??Ct.get(A,1);B&&(Mt[A]=co(B,F,`kit.${A}`,128),p.add(Mt[A].object))}for(const[A,B]of[["pine",K0],["cypress",Z0]])for(const[I,X]of Fs[A].entries())for(let G=0;G<X;G++){const N=`${A}-${G}-${I}`;H[N]=Ut(B(G,I),N),p.add(H[N].object)}for(const A of Be)p.remove(A),A.geometry.dispose();return Be.length=0,K=!0,Rt(),!0},Vt=new Map,at={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null},ne=()=>{at.mesh&&(p.remove(at.mesh),at.mesh.geometry.dispose(),at.mesh=null),at.ink&&(p.remove(at.ink),at.ink.geometry.dispose(),at.ink.material.dispose(),at.ink=null);for(const A of Object.values(Mt))A.fill([]);v.fill(0),h.needsUpdate=!0,Object.assign(at,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null})},se=({eye:A,forward:B,ahead:I=zn,enabled:X=!0})=>{const G=Gt();if(!X||!c.length)return at.focus&&(ne(),Rt(),ee()),gt(null),!1;G&&(at.focus=null);const N=[A[0]+B[0]*Math.min(I,zn),A[1]+B[1]*Math.min(I,zn)];if(at.focus&&Math.hypot(N[0]-at.focus[0],N[1]-at.focus[1])<ar){gt({eye:A,forward:B});const ht=f.uEye.value;return at.faceEye&&Math.hypot(ht.x-at.faceEye[0],ht.y-at.faceEye[1],ht.z-at.faceEye[2])>=aa&&De(),!1}ne(),at.focus=N;const ft=[];if(c.forEach((ht,wt)=>{if(Math.hypot(ht.cx-N[0],ht.cz-N[1])>nr)return;const Qt=ht.cx-A[0],ut=ht.cz-A[1],Nt=Math.hypot(Qt,ut)<=sr&&Qt*B[0]+ut*B[1]>-15,$t=`${wt}:${Nt?1:0}`;let Bt=Vt.get($t);Bt||(Bt=g(wt,1,Nt),Vt.set($t,Bt),Vt.size>rr&&Vt.delete(Vt.keys().next().value)),ft.push(Bt),v[wt]=255,at.windows+=Bt.windows,at.shutters+=Bt.shutters,at.balconies+=Bt.features.includes("balcony")?1:0}),h.needsUpdate=!0,At({eye:A,forward:B}),at.houses=ft.length,Rt({eye:A,forward:B}),ee({eye:A,forward:B}),!ft.length)return!0;const xt=Bo(ft);return at.triangles=xt.userData.triangles,at.mesh=new Ze(xt,F),at.mesh.frustumCulled=!1,at.mesh.name="houses-near",p.add(at.mesh),at.list=ft,at.ink=Jo([],f),at.ink.name="ink-near",p.add(at.ink),De(),!0};function De(){const A=f.uEye.value,B=[A.x,A.y,A.z];at.faceEye=B;const I=at.list.map(G=>gr(G,B)),X=Ls(I);at.edges=X.length/7,at.ink&&(at.ink.geometry.dispose(),at.ink.geometry=na(X));for(const G of Object.keys(Mt))Mt[G].fill(I.map(N=>N.pieces[G]??[]))}const ae=new Map,Dt=40;c.forEach((A,B)=>{const I=A.lot.polygon.map(G=>G[0]),X=A.lot.polygon.map(G=>G[1]);for(let G=Math.floor(Math.min(...I)/Dt);G<=Math.floor(Math.max(...I)/Dt);G++)for(let N=Math.floor(Math.min(...X)/Dt);N<=Math.floor(Math.max(...X)/Dt);N++){const ft=`${G},${N}`;ae.has(ft)||ae.set(ft,[]),ae.get(ft).push(B)}});const Se=(A,B,I)=>{for(const X of[Math.floor((A-I)/Dt),Math.floor((A+I)/Dt)])for(const G of[Math.floor((B-I)/Dt),Math.floor((B+I)/Dt)])for(const N of ae.get(`${X},${G}`)??[]){const ft=c[N].lot.polygon;let xt=!1,ht=1/0;for(let wt=0,oe=ft.length-1;wt<ft.length;oe=wt++){const[Qt,ut]=ft[wt],[Nt,$t]=ft[oe];ut>B!=$t>B&&A<(Nt-Qt)*(B-ut)/($t-ut)+Qt&&(xt=!xt);const Bt=Nt-Qt,_e=$t-ut,Ge=Math.max(0,Math.min(1,((A-Qt)*Bt+(B-ut)*_e)/(Bt*Bt+_e*_e||1)));ht=Math.min(ht,Math.hypot(A-Qt-Ge*Bt,B-ut-Ge*_e))}if(xt||ht<I)return!0}return!1},kt=(e.trees??[]).map(A=>{const[B,I]=n([A.lng,A.lat]);return{x:B,z:I,y:t(A.lng,A.lat)-l,species:A.species,height_m:A.height_m,variant:A.variant,set:!!A.set}}).filter(A=>A.set||!Se(A.x,A.z,(A.height_m||10)*(A.species==="cypress"?.08:.2))),{meshes:Be,triangles:ko}=U0(kt,f);for(const A of Be)p.add(A);const ao=()=>K?Object.values(H).reduce((A,B)=>A+B.triangles(),0):ko,Ye=()=>[...C,...L].reduce((A,B)=>A+(B.visible?B.geometry.userData.shown??B.geometry.userData.triangles:0),0),Ee=()=>Q?[...Tt,Q]:Tt,Ce=()=>Ee().reduce((A,B)=>A+(B.visible?B.geometry.userData.triangles:0),0),Ht=()=>{const A=Object.fromEntries(Object.entries(Mt).map(([N,ft])=>[N,ft.count])),B=[...Object.values(Mt),...Object.values(te)].reduce((N,ft)=>N+ft.triangles(),0),I=[...Object.values(Mt),...Object.values(te)].filter(N=>N.count>0).length,X=ao(),G=K?Object.values(H).filter(N=>N.count>0).length:Be.length;return{houses:c.length,nearHouses:at.houses,triangles:Ye()+Ce()+at.triangles+B+X+((D.shown??z)+(rt?.visible?Et:0)+at.edges)*2,ringTriangles:_t,ringShown:Ce(),ringTiles:Tt.length,ringTilesShown:Ee().filter(N=>N.visible).length,farTriangles:y,farShown:Ye(),tiles:C.length+L.length,tilesShown:[...C,...L].filter(N=>N.visible).length,nearTriangles:at.triangles,pieceTriangles:B,treeTriangles:X,trees:Object.fromEntries(Object.entries(H).map(([N,ft])=>[N,ft.count])),inkEdges:(D.shown??z)+(rt?.visible?Et:0)+at.edges,pieces:A,windows:at.windows,shutters:at.shutters,balconies:at.balconies,drawCalls:[...C,...L].filter(N=>N.visible).length+Ee().filter(N=>N.visible).length+(c.length?1:0)+(rt?.visible?1:0)+(at.mesh?2:0)+I+G,vertexBytes:T+at.triangles*3*Rs}};return p.userData={uniforms:f,stats:Ht,baseElevation:l,origin:e.origin,local:n,updateNear:se,cull:j,dispose(){ne();for(const A of[...Object.values(Mt),...Object.values(te)])A.dispose();for(const A of Object.values(H))A.dispose();h.dispose(),b.dispose(),p.traverse(A=>{A.geometry?.dispose?.(),A.material?.dispose?.()})}},p}const $e=e=>typeof e=="string"?e:`#${e.getHexString()}`,fo=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)];function yr(e=512,t=20){let s=20261220;const i=()=>(s^=s<<13,s^=s>>>17,s^=s<<5,(s>>>0)%1e5/1e5),r=e/t,a=new Float32Array(t*t),d=new Float32Array(t*t),n=new Float32Array(t*t),l=new Float32Array(t*t);for(let p=0;p<t;p++)for(let v=0;v<t;v++){const h=p*t+v;a[h]=(v+.5+(i()-.5)*.9)*r,d[h]=(p+.5+(i()-.5)*.9)*r,n[h]=.94+i()*.06,l[h]=i()}const m=fo(en),u=fo(He),c=Math.SQRT1_2,g=Math.SQRT1_2,f=new Uint8Array(e*e*4);for(let p=0;p<e;p++)for(let v=0;v<e;v++){const h=Math.floor(v/r),b=Math.floor(p/r);let y=1e9,z=1e9,T=0,C=0,J=0;for(let Et=-1;Et<=1;Et++)for(let mt=-1;mt<=1;mt++){const _t=(h+mt+t)%t,Tt=(b+Et+t)%t,zt=Tt*t+_t,Q=a[zt]+(h+mt-_t)*r,nt=d[zt]+(b+Et-Tt)*r,Z=Math.hypot(v+.5-Q,p+.5-nt);Z<y?(z=y,y=Z,T=zt,C=Q,J=nt):Z<z&&(z=Z)}const tt=(z-y)*.5,q=Math.max(0,1-tt/.8)*.36,j=Math.max(0,1-tt/5),D=((v+.5-C)*c+(p+.5-J)*g)/(y||1),$=j*(D>0?-.06*D:-.03*D),F=n[T]*(1+$),L=l[T]<.45?[1,.975,.935]:l[T]>.85?[.965,.965,.96]:[.995,.985,.965],rt=(p*e+v)*4;for(let Et=0;Et<3;Et++)f[rt+Et]=Math.max(0,Math.min(255,Math.round(m[Et]*F*L[Et]*(1-q)+u[Et]*q)));f[rt+3]=255}return{width:e,height:e,data:f}}function br(e=256,t=4){let s=9071;const i=()=>(s^=s<<13,s^=s>>>17,s^=s<<5,(s>>>0)%1e5/1e5),r=fo(bo),a=fo(ta),d=fo(Ln),n=fo(He),l=e/t,m=Array.from({length:t*t},()=>({dir:i()<.5,tone:i(),pitch:5+Math.floor(i()*3)})),u=new Uint8Array(e*e*4);for(let c=0;c<e;c++)for(let g=0;g<e;g++){const f=Math.floor(g/l),p=Math.floor(c/l),v=m[p*t+f],h=g-f*l,b=c-p*l,y=Math.min(h,b,l-1-h,l-1-b);let z;if(y<2)z=d;else{const J=(v.dir?h:b)%v.pitch<1?.35:0;z=r.map((q,j)=>q+(a[j]-q)*(.25+.6*v.tone)).map((q,j)=>q*(1-J)+n[j]*J*.25+q*J*.75)}const T=(c*e+g)*4;for(let C=0;C<3;C++)u[T+C]=Math.max(0,Math.min(255,Math.round(z[C])));u[T+3]=255}return{width:e,height:e,data:u}}const Cs=e=>({type:"Feature",properties:{},geometry:e});function xr(e){if(typeof document>"u")return null;const t=sa(e),{w:s,h:i,cell:r,x0:a,z0:d,dist:n}=t,l=(g,f,p)=>{let v=Math.imul(g|0,374761393)+Math.imul(f|0,668265263)+Math.imul(p,2147483647)|0;return v=Math.imul(v^v>>>13,1274126177),((v^v>>>16)>>>0)/4294967296},m=(g,f,p)=>{const v=Math.floor(g),h=Math.floor(f);let b=g-v,y=f-h;b=b*b*(3-2*b),y=y*y*(3-2*y);const z=l(v,h,p),T=l(v+1,h,p),C=l(v,h+1,p),J=l(v+1,h+1,p);return z+(T-z)*b+(C-z)*y+(z-T-C+J)*b*y},u=(g,f,p)=>{const v=Math.max(0,Math.min(1,(p-g)/(f-g)));return v*v*(3-2*v)},c=[];for(const[g,f,p]of[[Xs,.76,750],[$e(Po[0]),.46,420]]){const v=document.createElement("canvas");v.width=s,v.height=i;const h=v.getContext("2d");if(!h)return null;const b=h.createImageData(s,i),[y,z,T]=fo(g);for(let tt=0;tt<i;tt++)for(let q=0;q<s;q++){const j=a+(q+.5)*r,D=d+(tt+.5)*r,$=1+.35*(m(j/420,D/420,3)-.5)+.15*(m(j/140,D/140,4)-.5),F=1-u(-30,p*$,n[tt*s+q]),L=(tt*s+q)*4;b.data[L]=y,b.data[L+1]=z,b.data[L+2]=T,b.data[L+3]=Math.round(255*f*Math.pow(F,1.3))}h.putImageData(b,0,0);const C=a+s*r,J=d+i*r;c.push({url:v.toDataURL("image/png"),corners:[t.toLngLat(a,d),t.toLngLat(C,d),t.toLngLat(C,J),t.toLngLat(a,J)]})}return c}function wr(e,t,s,i={}){const r=[],a=s&&e.getLayer(s)?s:void 0,d=(h,b)=>{if(!t[h])return;const y=`m0-${h}`;e.getSource(y)||e.addSource(y,{type:"geojson",data:Cs(t[h])});for(const z of[].concat(b)){const T=`${y}-${z.type}`;e.addLayer({id:T,source:y,minzoom:12.8,...z},a),r.push(T)}},n=h=>["interpolate",["linear"],["zoom"],12.8,0,13.6,h],l=e.getStyle().layers.find(h=>h.type==="hillshade")?.id,m=t.origin?xr(t):null;if(m){const[h,b]=m;for(const[y,z,T]of[["paper",h,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",b,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!z)continue;const C=`m0-${y}`;e.getSource(C)||e.addSource(C,{type:"image",url:z.url,coordinates:z.corners}),e.addLayer({id:`${C}-fill`,source:C,type:"raster",minzoom:12.5,paint:{"raster-opacity":T,"raster-fade-duration":0,"raster-resampling":"linear"}},l||a),r.push(`${C}-fill`)}}const u=h=>["interpolate",["linear"],["zoom"],12.8,0,14,h*.2,15.8,h];d("yards",{type:"fill",paint:{"fill-color":Ln,"fill-opacity":u(.85),"fill-antialias":!1}});const c=h=>({type:"line",paint:{"line-color":bo,"line-opacity":u(h),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});d("yard_gardens",[{type:"fill",paint:{"fill-color":bo,"fill-opacity":u(.5),"fill-antialias":!1}},c(.3)]);try{t.yard_gardens&&!e.hasImage("m0-beds")&&e.addImage("m0-beds",br(),{pixelRatio:2}),e.getSource("m0-yard_gardens")&&(e.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},a),r.push("m0-yard_gardens-beds"))}catch{}if(t.edge_fade?.length&&!e.getSource("m0-edge-fade")){e.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:t.edge_fade.map(h=>({type:"Feature",properties:{key:h.key,fade:h.fade},geometry:h.geometry}))}});for(const[h,b,y]of[["yards",Ln,.85],["yard_gardens",bo,.6]]){const z=`m0-edge-fade-${h}`;e.addLayer({id:z,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],h],paint:{"fill-color":b,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",y*.2,["get","fade"]],15.8,["*",y,["get","fade"]]]}},a),r.push(z)}}if(d("street",{type:"fill",paint:{"fill-color":$e(en),"fill-opacity":n(.96)}}),d("gardens",[{type:"fill",paint:{"fill-color":bo,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},c(.3)]),e.getSource("m0-gardens"))for(const[h,b]of[["m0-gardens-wall",{"line-color":$e(Ro[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":He,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])e.addLayer({id:h,source:"m0-gardens",type:"line",minzoom:14.5,paint:b},a),r.push(h);if(d("rough",[{type:"fill",paint:{"fill-color":bo,"fill-opacity":u(.85),"fill-antialias":!1}},c(.3)]),t.roads){const h=b=>["interpolate",["exponential",2],["zoom"],12.8,b*.122,19,b*9];d("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":He,"line-opacity":n(.22),"line-width":h(7.2),"line-blur":.4}}]),e.getSource("m0-roads")&&(e.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":$e(ms),"line-opacity":n(.9),"line-width":h(6),"line-blur":.3}},a),r.push("m0-roads-dust"))}d("squares",[{type:"fill",paint:{"fill-color":$e(en),"fill-opacity":n(.96)}},{type:"line",paint:{"line-color":He,"line-opacity":n(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),d("worn",{type:"fill",paint:{"fill-color":$e(ps),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),t.sidewalk||d("dirt",{type:"fill",paint:{"fill-color":$e(ms),"fill-opacity":n(.45)}});try{e.hasImage("m0-paving")||e.addImage("m0-paving",yr(),{pixelRatio:2});const h=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const b of["street","squares"])e.getSource(`m0-${b}`)&&(e.addLayer({id:`m0-${b}-stones`,source:`m0-${b}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":h}},a),r.push(`m0-${b}-stones`))}catch{}d("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":$e(ps),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),d("carriageway",[{type:"line",minzoom:15,paint:{"line-color":He,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const g=t.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(g==="m0-kerb"&&!e.getSource("m0-kerb")&&e.addSource("m0-kerb",{type:"geojson",data:Cs(t.kerb)}),e.getSource(g)){const h=b=>["interpolate",["exponential",2],["zoom"],15,b*.5624,22,b*72];e.addLayer({id:"m0-kerb-joints",source:g,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":He,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":h(.95),...g==="m0-kerb"?{}:{"line-offset":h(-.5)},"line-dasharray":[.12,1.6]}},a),r.push("m0-kerb-joints")}const f={type:"line",paint:{"line-color":$e(gs),"line-opacity":n(.26),"line-width":2,"line-blur":2}};d("shadows",[{type:"fill",paint:{"fill-color":$e(gs),"fill-opacity":n(.38),"fill-antialias":!1}},...t.shadow_edge?[]:[f]]),d("shadow_edge",f),e.getSource("m0-lots")||e.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(t.lots??[]).map(h=>({type:"Feature",properties:{id:h.id},geometry:{type:"Polygon",coordinates:[[...h.polygon,h.polygon[0]]]}}))}});const p=h=>["interpolate",["linear"],["zoom"],12.8,0,13.6,h,15.2,h,16.2,0];e.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":Po[0],"fill-opacity":p(.55),"fill-antialias":!1}},a),e.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":He,"line-opacity":p(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},a),r.push("m0-lots-fill","m0-lots-ink"),t.street&&(e.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":He,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},a),r.push("m0-street-ink"));let v=!1;return i.show&&i.referenceUrl&&fetch(i.referenceUrl).then(h=>h.ok?h.json():null).then(h=>{if(v||!h?.image||h.corners?.length!==4||e.getSource("m0-reference"))return;e.addSource("m0-reference",{type:"image",url:h.image,coordinates:h.corners});const b=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(y=>e.getLayer(y))??a;e.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},b),r.push("m0-reference-raster")}).catch(()=>{}),()=>{v=!0;for(const h of r)e.getLayer(h)&&e.removeLayer(h);for(const h of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])e.getSource(`m0-${h}`)&&e.removeSource(`m0-${h}`)}}const En=(e,t)=>(e+180)/360*t,_n=(e,t)=>(1-Math.asinh(Math.tan(e*Math.PI/180))/Math.PI)/2*t;async function Mr(e){const t=await createImageBitmap(new Blob([e],{type:"image/webp"})),i=(typeof OffscreenCanvas<"u"?new OffscreenCanvas(t.width,t.height):Object.assign(document.createElement("canvas"),{width:t.width,height:t.height})).getContext("2d",{willReadFrequently:!0});i.drawImage(t,0,0);const{data:r,width:a,height:d}=i.getImageData(0,0,t.width,t.height),n=new Float32Array(a*d);for(let l=0;l<n.length;l++)n[l]=r[l*4]*256+r[l*4+1]+r[l*4+2]/256-32768;return{h:n,size:a}}async function kr(e,t,s=14){const i=new _a(e),r=2**s,[a,d]=[Math.floor(En(t[0],r)),Math.floor(En(t[2],r))],[n,l]=[Math.floor(_n(t[3],r)),Math.floor(_n(t[1],r))],m=new Map,u=[];for(let g=a;g<=d;g++)for(let f=n;f<=l;f++)u.push(i.getZxy(s,g,f).then(p=>p?.data?Mr(p.data):null).then(p=>{p&&m.set(`${g}/${f}`,p)}));await Promise.all(u);const c=(g,f)=>{const p=Math.floor(g),v=Math.floor(f),h=m.get(`${p}/${v}`);if(!h)return null;const b=Math.min(h.size-1,Math.max(0,Math.floor((g-p)*h.size))),y=Math.min(h.size-1,Math.max(0,Math.floor((f-v)*h.size)));return h.h[y*h.size+b]};return(g,f)=>{const p=m.values().next().value?.size||256,v=En(g,r)*p-.5,h=_n(f,r)*p-.5,b=v-Math.floor(v),y=h-Math.floor(h),z=(q,j)=>c((Math.floor(v)+q+.5)/p,(Math.floor(h)+j+.5)/p),T=z(0,0),C=z(1,0),J=z(0,1),tt=z(1,1);return T===null||C===null||J===null||tt===null?T??C??J??tt:(T*(1-b)+C*b)*(1-y)+(J*(1-b)+tt*b)*y}}const zr=`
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
}`,Ar=`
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
}`;function Sr(e=96){const t=[],s=[],i=[],r=[];for(const l of[0,.5,1]){const m=t.length/3;for(let u=0;u<=e;u++){const c=-1+2*u/e;t.push(c,0,0,c,0,0),s.push(0,1),i.push(l,l)}for(let u=0;u<e;u++){const c=m+u*2;r.push(c,c+2,c+1,c+1,c+2,c+3)}}const a=new Je;a.setAttribute("position",new ho(t,3)),a.setAttribute("aTop",new ho(s,1)),a.setAttribute("aLayer",new ho(i,1)),a.setIndex(r);const d={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new xo(.59,1/3)},uShow:{value:1},uNear:{value:new vt(Ca)},uFar:{value:new vt(Wa)},uFoot:{value:new vt(sn)},uInk:{value:new vt(He)}},n=new Ze(a,new No({uniforms:d,vertexShader:zr,fragmentShader:Ar,transparent:!0,depthTest:!0,depthWrite:!1,side:Wo}));return n.frustumCulled=!1,n.renderOrder=-10,n.name="horizon-hills",n.userData.uniforms=d,n}const Er=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,_r=`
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
}`;function Ir(){const e=new Je;e.setAttribute("position",new ho([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]);const t={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new xo(.59,1/3)},uShow:{value:1},uShade:{value:new vt(Na)},uBlue:{value:new vt(t0)},uPale:{value:new vt(Js)},uWhite:{value:new vt(e0)},uFar:{value:new vt(sn)},uLine:{value:new vt(o0)}},s=new Ze(e,new No({uniforms:t,vertexShader:Er,fragmentShader:_r,transparent:!0,depthTest:!0,depthWrite:!1}));return s.frustumCulled=!1,s.renderOrder=-11,s.name="clouds",s.userData.uniforms=t,s}const ra=[0,10.5,22.3,33.9,48],In=6,Ws=.17,Tn=.55;function Ns(e,t,s){const r=[0],a=u=>[t*Math.sin(u),e*Math.cos(u)];let d=a(0);for(let u=1;u<=4096;u++){const c=a(u/4096*Math.PI*2);r.push(r[u-1]+Math.hypot(c[0]-d[0],c[1]-d[1])),d=c}const n=r[4096],l=[];let m=0;for(let u=0;u<s;u++){const c=u/s*n;for(;r[m+1]<c;)m++;const g=(c-r[m])/(r[m+1]-r[m]||1);l.push(a((m+g)/4096*Math.PI*2))}return l}function Tr(e=6.7,t=ra){const s=Oo(It.stone),i=[],r=[0,0,1],a=[0,1,0],d=[0,-1,0],n=e/2,l=e*.62/2,m=.48,u=(f,p,v,h,b=0,y=1)=>s.quad([f,v,b],[p,v,b],[p,h,b],[f,h,b],r,y);for(let f=0;f<3;f++){const p=t[f],v=t[f+1],h=1.5,b=f===0?0:1.1,y=v-h,z=Math.min(p+b+(f===0?4.9:4.1),y-l-.7),T=p+b;b&&u(-n,n,p,T),u(-n,-l,T,z),u(l,n,T,z);const C=[];for(let q=0;q<=In;q++){const j=Math.PI-q/In*Math.PI;C.push([Math.cos(j)*l,z+Math.sin(j)*l])}for(let q=0;q<In;q++){const[j,D]=[C[q],C[q+1]];s.quad([j[0],j[1],0],[D[0],D[1],0],[D[0],y,0],[j[0],y,0],r),s.quad([j[0],j[1],0],[D[0],D[1],0],[D[0],D[1],-1.5],[j[0],j[1],-1.5],[-(j[0]+D[0])/2,z-(j[1]+D[1])/2,0],Tn*.92),s.tri([j[0],j[1],-1.5],[D[0],D[1],-1.5],[0,z,-1.5],r,Ws),i.push([[j[0],j[1],.03],[D[0],D[1],.03],"arch"])}u(-n,-l,z,y),u(l,n,z,y),s.quad([-l,T,-1.5],[l,T,-1.5],[l,z,-1.5],[-l,z,-1.5],r,Ws),s.quad([-l,T,0],[-l,T,-1.5],[-l,z,-1.5],[-l,z,0],[1,0,0],Tn),s.quad([l,T,0],[l,T,-1.5],[l,z,-1.5],[l,z,0],[-1,0,0],Tn),s.quad([-l,T,0],[l,T,0],[l,T,-1.5],[-l,T,-1.5],a,1.02),i.push([[-l,T,.03],[-l,z,.03],"arch"],[[l,T,.03],[l,z,.03],"arch"]),b&&i.push([[-l,T,.03],[l,T,.03],"arch"]);for(const[q,j]of[[-l-.5,-l],[l,l+.5]])u(q,j,z-.3,z,.12,1.03);const J=.5;u(-n-m,-n+m,T,y-.6,J,1.03),s.quad([-n-m,T,0],[-n-m,T,J],[-n-m,y-.6,J],[-n-m,y-.6,0],[-1,0,0],.95),s.quad([-n+m,T,0],[-n+m,T,J],[-n+m,y-.6,J],[-n+m,y-.6,0],[1,0,0],.95),u(-n-m-.14,-n+m+.14,y-.6,y,J+.1,1.05),i.push([[-n-m,T,J],[-n-m,y-.6,J],"column"],[[-n+m,T,J],[-n+m,y-.6,J],"column"]);const tt=.62;u(-n,n,y,v,tt,1.04),s.quad([-n,y,0],[n,y,0],[n,y,tt],[-n,y,tt],d,.8),s.quad([-n,v,0],[n,v,0],[n,v,tt],[-n,v,tt],a,1.06),i.push([[-n,y,tt],[n,y,tt],"band"],[[-n,v,tt],[n,v,tt],"course"])}const c=t[3],g=t[4];return u(-n,n,c,g-1.4),u(-n-.42,-n+.42,c+1,g-1.4,.3,1.03),s.quad([-n-.42,c+1,0],[-n-.42,c+1,.3],[-n-.42,g-1.4,.3],[-n-.42,g-1.4,0],[-1,0,0],.95),s.quad([-n+.42,c+1,0],[-n+.42,c+1,.3],[-n+.42,g-1.4,.3],[-n+.42,g-1.4,0],[1,0,0],.95),i.push([[-n-.42,c+1,.3],[-n-.42,g-1.4,.3],"column"],[[-n+.42,c+1,.3],[-n+.42,g-1.4,.3],"column"]),u(-n,n,c,c+1,.3,1.03),s.quad([-n,c+1,0],[n,c+1,0],[n,c+1,.3],[-n,c+1,.3],a,1.06),i.push([[-n,c+1,.3],[n,c+1,.3],"band"]),u(-n,n,g-1.4,g,.7,1.05),s.quad([-n,g-1.4,0],[n,g-1.4,0],[n,g-1.4,.7],[-n,g-1.4,.7],d,.8),i.push([[-n,g-1.4,.7],[n,g-1.4,.7],"band"],[[-n,g,.7],[n,g,.7],"rim"]),{geometry:s.finish(),edges:i}}const Vo={rim:Cn.landmark*1.5,course:Cn.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function Fr(e={},t=po()){const s=(e.length_m??188)/2,i=(e.width_m??156)/2,r=e.height_m??48,a=e.bays??80,d=ra.map(Q=>Q*r/48),n=Ns(s,i,a),l=Math.hypot(n[1][0]-n[0][0],n[1][1]-n[0][1]),{geometry:m,edges:u}=Tr(l,d),c=qo(t),g=new vt(tn),f=new so;f.name="amphitheatre";const p=[],v=[],h=[];for(let Q=0;Q<a;Q++){const nt=n[Q],Z=n[(Q+1)%a],ct=Math.hypot(Z[0]-nt[0],Z[1]-nt[1]),pt=(Z[0]-nt[0])/ct,bt=(Z[1]-nt[1])/ct,At=[(nt[0]+Z[0])/2,(nt[1]+Z[1])/2];let gt=[bt,-pt];gt[0]*At[0]+gt[1]*At[1]<0&&(gt=[-gt[0],-gt[1]]);const Mt=[pt,0,bt],qt=[gt[0],0,gt[1]],te=Mt[2]*qt[0]-Mt[0]*qt[2]>0?-1:1,ee=ct/l*te,Ct={o:[At[0],0,At[1]],x:[Mt[0]*ee,0,Mt[2]*ee],z:qt};h.push(Ct),Ue(p,Ct.o,Ct.x,[0,1,0],Ct.z,g);for(const[M,H,K]of u){const it=Vt=>[Ct.o[0]+Ct.x[0]*Vt[0]+Ct.z[0]*Vt[2],Vt[1],Ct.o[2]+Ct.x[2]*Vt[0]+Ct.z[2]*Vt[2]],Rt=it(M),Gt=it(H);v.push(Rt[0],Rt[1],Rt[2],Gt[0],Gt[1],Gt[2],Vo[K]??1)}}const b=co(m,c,"arcade.bay",a);b.fill([p]),f.add(b.object);const y=[],z=[],T=[],C=[];let J=0;const tt=new vt(Ys),q=(Q,nt,Z,ct,pt)=>{const bt=[nt[0]-Q[0],nt[1]-Q[1],nt[2]-Q[2]],At=[Z[0]-Q[0],Z[1]-Q[1],Z[2]-Q[2]];let gt=[bt[1]*At[2]-bt[2]*At[1],bt[2]*At[0]-bt[0]*At[2],bt[0]*At[1]-bt[1]*At[0]];gt[0]*pt[0]+gt[1]*pt[1]+gt[2]*pt[2]<0&&([nt,Z]=[Z,nt],gt=gt.map(qt=>-qt));const Mt=Math.hypot(...gt)||1;for(const qt of[Q,nt,Z])y.push(...qt),z.push(gt[0]/Mt,gt[1]/Mt,gt[2]/Mt),T.push(ct.r,ct.g,ct.b),C.push(Math.max(0,qt[1]));J++},j=Q=>g.clone().multiplyScalar(Q),D=Math.min(s,i)*.69,$=1.5,F=[[0,r,null],[2.6,r,j(1.03)],[2.6,r*.86,j(.92)],[13,r*.74,j(.97)],[13,r*.66,j(.88)],[D*.55,r*.36,j(.99)],[D-4,r*.09,j(.95)],[D,r*.09,j(1)],[D,$,j(.86)]],L=(Q,nt)=>Ns(s-Q,i-Q,a).map(Z=>[Z[0],nt,Z[1]]);let rt=L(F[0][0],F[0][1]);for(let Q=1;Q<F.length;Q++){const nt=L(F[Q][0],F[Q][1]);for(let Z=0;Z<a;Z++){const ct=(Z+1)%a,bt=Math.abs(F[Q][1]-F[Q-1][1])<1e-6?[0,1,0]:[-rt[Z][0],Math.abs(F[Q][0]-F[Q-1][0])>.1?Math.hypot(rt[Z][0],rt[Z][2]):0,-rt[Z][2]];q(rt[Z],rt[ct],nt[ct],F[Q][2],bt),q(rt[Z],nt[ct],nt[Z],F[Q][2],bt)}if(Q===3||Q===5||Q===6)for(let Z=0;Z<a;Z++){const ct=(Z+1)%a;v.push(...nt[Z],...nt[ct],Vo.seat)}if(Q===1)for(let Z=0;Z<a;Z++){const ct=(Z+1)%a;v.push(...nt[Z],...nt[ct],Vo.band)}rt=nt}for(let Q=0;Q<a;Q++)q(rt[Q],rt[(Q+1)%a],[0,$,0],tt,[0,1,0]);const Et=j(.5);for(let Q=0;Q<a;Q+=2){const nt=h[Q],Z=d[3]+(r-d[3])*.42,ct=.75,pt=(At,gt)=>[nt.o[0]+nt.x[0]*At+nt.z[0]*.06,gt,nt.o[2]+nt.x[2]*At+nt.z[2]*.06],bt=[pt(-ct,Z),pt(ct,Z),pt(ct,Z+1.7),pt(-ct,Z+1.7)];q(bt[0],bt[1],bt[2],Et,nt.z),q(bt[0],bt[2],bt[3],Et,nt.z);for(let At=0;At<4;At++)v.push(...bt[At],...bt[(At+1)%4],Vo.window)}const mt=new Je,_t=y.length/3;mt.setAttribute("position",new Wt(new Float32Array(y),3)),mt.setAttribute("normal",new Wt(new Float32Array(z),3)),mt.setAttribute("color",new Wt(new Float32Array(T),3)),mt.setAttribute("height",new Wt(new Float32Array(C),1)),mt.setAttribute("mat",new Wt(new Float32Array(_t).fill(It.stone),1)),mt.setAttribute("ruv",new Wt(new Float32Array(_t*2),2));const Tt=new Ze(mt,c);Tt.name="bowl",f.add(Tt);const zt=Jo(new Float32Array(v),{...t,uInkFade:{value:new xo(2600,7e3)}},{opacity:.8});return zt.name="amphitheatre-ink",f.add(zt),f.traverse(Q=>{Q.frustumCulled=!1}),f.userData={triangles:a*m.userData.triangles+J+v.length/7*2,edges:v.length/7,dispose(){b.dispose(),mt.dispose(),c.dispose(),zt.geometry.dispose(),zt.material.dispose()}},f}function Rr(e){const t=e.geometry,s=new Je,i=t.attributes.position.clone();e.updateMatrixWorld(!0),i.applyMatrix4(e.matrixWorld),s.setAttribute("position",i),t.index&&s.setIndex(t.index.clone());const r=i.count,a=t.attributes.color,d=new Float32Array(r*3);for(let n=0;n<r;n++)d[n*3]=a?a.getX(n):1,d[n*3+1]=a?a.getY(n):1,d[n*3+2]=a?a.getZ(n):1;return s.setAttribute("color",new Wt(d,3)),s.computeVertexNormals(),s.setAttribute("height",new Wt(new Float32Array(r).fill(10),1)),s.setAttribute("mat",new Wt(new Float32Array(r),1)),s.setAttribute("ruv",new Wt(new Float32Array(r*2),2)),s.computeBoundingBox(),s.userData.triangles=(t.index?t.index.count:r)/3,s.userData.height=s.boundingBox.max.y,s}function Pr(e){const t=e.attributes.position,s=e.attributes.color;let i=1/0,r=-1/0;for(let u=0;u<t.count;u++)s.getY(u)>s.getX(u)&&(i=Math.min(i,t.getY(u)),r=Math.max(r,t.getY(u)));const a=new vt(Ka),d=new vt(qn[0]),n=new vt(Qa),l=new vt(Bn),m=new vt;for(let u=0;u<t.count;u++){if(s.getY(u)>s.getX(u)){const c=(t.getY(u)-i)/Math.max(1e-6,r-i);c<.5?m.copy(a).lerp(d,c*2):m.copy(d).lerp(n,(c-.5)*2)}else m.copy(l);s.setXYZ(u,m.r,m.g,m.b)}return s.needsUpdate=!0,e}function Lr(e,t){const s=new Map,i={ready:!1,failed:!1,get(r,a=1){for(const d of[a,1,2,0])if(s.has(`${r}_LOD${d}`))return s.get(`${r}_LOD${d}`);return null}};return new Zs().load(e,r=>{r.scene.traverse(a=>{if(!a.isMesh)return;const d=Rr(a);s.set(a.name,/^(pine|cypress)_/.test(a.name)?Pr(d):d)}),i.ready=!0,t?.()},void 0,()=>{i.failed=!0,console.warn("[city kit] failed to load",e)}),i}function qr(e,t){const s=[];for(const i of Object.values(e??{}))for(const r of t){const a=i?.[r];a?.author&&s.push(`${r}: ${a.author} (${String(a.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return s.length?`Kit models, made low poly: ${s.join(", ")}`:""}const Qo=Array.isArray(Yo?.landmarks)?Yo.landmarks:[],Fn=Array.isArray(Yo?.cities)?Yo.cities:[],Pe=10,Rn=2,Os="#6babbc",Hs=13.5,jn=90,Ds=0,Pn=16.6,Cr=55,Wr=6e3,Nr=40075e3,Or="#ecdcb8",Hr="#d8b26e",ia="#4e3a2a",Dr=35,$s=.35,la=.7,$r=e=>$s+(la-$s)*Le(jn,jn*4,e),jr=.07,Ur=.12,Le=(e,t,s)=>{const i=Math.min(1,Math.max(0,(s-e)/(t-e)));return i*i*(3-2*i)},js=(e,t)=>Nr*Math.cos(e*Math.PI/180)/(512*Math.pow(2,t)),Br=(e,t)=>Math.max(1,jn*t/(Number(e)||100)),Gr=(e,t)=>!Number.isFinite(t)||(e.from??-1/0)<=t&&t<=(e.to??1/0),Vr=(e,t,s)=>Math.sin(e*.045+Math.sin(s*.03)*2.1)*.5+Math.sin(s*.052+t*.04+1.7)*.35+Math.sin((e+s)*.11+.6)*.15,Un=new Vs({color:ia,transparent:!0,opacity:la}),Qr=(e,t,s,i=null,r=null)=>{const a=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();a.deleteAttribute("uv");const d=a.attributes.position,n=new vt(t),l=new Float32Array(d.count*3),m=new Float32Array(d.count),u=new qe;for(let f=0;f<d.count;f++){u.fromBufferAttribute(d,f).applyMatrix4(e.matrixWorld);const p=i&&r?r(u):0,v=i?1-.4*p:1+jr*Vr(u.x,u.y,u.z)-Ur*(1-Math.min(1,u.y/(s*.35)));l[f*3]=n.r*v,l[f*3+1]=n.g*(i?1-.46*p:v),l[f*3+2]=n.b*(i?1-.54*p:v),m[f]=Math.max(0,u.y)}a.setAttribute("color",new Wt(l,3)),a.computeVertexNormals(),e.geometry=a,i?(a.setAttribute("height",new Wt(m,1)),e.material=qo(i.uniforms)):e.material=new Us({vertexColors:!0,flatShading:!0});const c=new Gs(a,Dr);if(i){const f=c.attributes.position,p=[],v=new qe,h=new qe;for(let b=0;b<f.count;b+=2){v.fromBufferAttribute(f,b).applyMatrix4(e.matrixWorld),h.fromBufferAttribute(f,b+1).applyMatrix4(e.matrixWorld);const y=v.distanceTo(h);Math.max(v.y,h.y)>s*.8&&(y<2||Math.abs(v.y-h.y)>y*.7)||p.push(f.getX(b),f.getY(b),f.getZ(b),f.getX(b+1),f.getY(b+1),f.getZ(b+1))}c.setAttribute("position",new ho(p,3))}const g=new Bs(c,Un);e.add(g)},Kr=(e,t,s=null)=>{const i=e.scene;i.updateMatrixWorld(!0);const r=new Ea().setFromObject(i),a=r.getSize(new qe),d=a.x>a.z?"x":"z",n=(Number(t.length_m)||100)/Math.max(a.x,a.z),l=r.getCenter(new qe),m=new so;i.position.set(-l.x,-r.min.y,-l.z),m.add(i),m.scale.setScalar(n);const u=d==="x"?Math.PI/2:0;m.rotation.y=u-(Number(t.bearing)||0)*Math.PI/180,m.updateMatrixWorld(!0);const c=a.y*n,g=new Set(Array.isArray(t.ground)?t.ground:[]),f=[];m.traverse(h=>{h.isMesh&&f.push(h)});let p=null;if(s){const h=Math.max(a.x,a.z)*n/2,b=Math.min(a.x,a.z)*n/2,y=-m.rotation.y,z=Math.cos(y),T=Math.sin(y),C=j=>{const D=j.x*z+j.z*T,$=-j.x*T+j.z*z;return d==="x"?Math.hypot(D/h,$/b):Math.hypot(D/b,$/h)},J=1.5,tt=[],q=new qe;for(const j of f){const D=j.geometry.attributes.position;for(let $=0;$<D.count;$++){q.fromBufferAttribute(D,$).applyMatrix4(j.matrixWorld);const F=Math.max(0,Math.floor(q.y/J));tt[F]=Math.max(tt[F]??0,C(q))}}p=j=>{const D=Math.max(0,Math.floor(j.y/J)),$=Math.max(tt[D]??0,tt[D+1]??0,tt[D-1]??0)||1,F=($-C(j))/$;return Le(.004,.02,F)*(1-Le(.1,.16,F))}}for(const h of f){const b=`${h.name} ${h.material?.name||""}`;Qr(h,[...g].some(y=>b.includes(y))?s?Ys:Hr:s?tn:Or,c,s,p)}m.traverse(h=>{h.frustumCulled=!1});const v=new so;return v.add(m),v};function ri(e,{beforeId:t,year:s}={}){let i=Number(s);const r=new Ma,a=new ka;a.add(new za(16777215,1.9));const d=new Aa(16774102,1.6);d.position.set(-.6,1,-.5),a.add(d);let n=null;const l=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),m=l?po():null,u=l?{uniforms:{...m,uFade:{value:1},uRise:{value:1}}}:null,c=l?new so:null;if(c){c.name="horizon",c.add(Ir()),c.add(Sr()),c.visible=!1,a.add(c);const M=()=>{try{e.setSky({"sky-color":Js,"horizon-color":sn,"fog-color":Xs,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};e.isStyleLoaded?.()&&M(),e.once("load",M),e.once("idle",M);const H=()=>{const K=e.getZoom()>=15?"none":"visible";for(const it of["mountains","forests","chart-ridges","chart-tufts"])try{e.getLayer(it)&&(e.getLayoutProperty(it,"visibility")??"visible")!==K&&e.setLayoutProperty(it,"visibility",K)}catch{}};e.on("zoomend",H),e.on("idle",H)}const g=new Map,f=M=>{const H=g.get(M.id);if(H)return typeof H=="string"?null:H;if(u&&M.city_look?.kind==="amphitheatre"){const K=Fr({length_m:M.length_m,...M.city_look},u.uniforms);K.rotation.y=-((Number(M.bearing)||0)*Math.PI)/180;const it=new so;return it.add(K),it.visible=!1,a.add(it),g.set(M.id,it),it}return g.set(M.id,"pending"),new Zs().load(M.model,K=>{const it=Kr(K,M,u);it.visible=!1,a.add(it),g.set(M.id,it),e.triggerRepaint()},void 0,()=>{g.set(M.id,"failed"),console.warn("[map-landmarks] model failed to load",M.model)}),null},p="landmarks-credit",v=[...new Set(Qo.map(M=>M.attribution).filter(Boolean))].join(" · ");try{e.addSource(p,{type:"geojson",attribution:v,data:{type:"FeatureCollection",features:Qo.map(M=>({type:"Feature",properties:{id:M.id},geometry:{type:"Point",coordinates:[M.lng,M.lat]}}))}}),e.addLayer({id:p,type:"circle",source:p,minzoom:Ds,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const h=M=>({dem:`city-dem-${M.id}`,water:`city-water-${M.id}`});for(const M of Fn){const{dem:H,water:K}=h(M);try{if(M.terrain&&!e.getSource(H)&&(e.addSource(H,{type:"raster-dem",url:`pmtiles://${location.origin}${M.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:M.terrain_maxzoom||12,attribution:M.attribution||""}),e.addSource(`${H}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${M.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:M.terrain_maxzoom||12}),e.addLayer({id:`${H}-shade`,type:"hillshade",source:`${H}-shade`,minzoom:Pe-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],Pe-1,0,Pe+1,.5],"hillshade-illumination-direction":315}},t&&e.getLayer(t)?t:void 0)),M.water&&!e.getSource(K)){e.addSource(K,{type:"geojson",data:`${location.origin}${M.water}`});const it=t&&e.getLayer(t)?t:void 0;e.addLayer({id:`${K}-area`,type:"fill",source:K,minzoom:Pe-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":Os,"fill-opacity":["interpolate",["linear"],["zoom"],Pe-1,0,Pe,1]}},it),e.addLayer({id:`${K}-river`,type:"line",source:K,minzoom:Pe-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":Os,"line-width":["interpolate",["exponential",2],["zoom"],Pe-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],Pe-1,0,Pe,1]}},it),e.addLayer({id:`${K}-ink`,type:"line",source:K,minzoom:Pe,filter:["==",["get","kind"],"area"],paint:{"line-color":ia,"line-width":.8,"line-opacity":.6}},it)}}catch(it){console.warn("[map-landmarks] city pack left out",M.id,it)}}let b=null;const y=()=>{if(e.getZoom()<Pe)return null;const{lng:M,lat:H}=e.getCenter();return Fn.find(K=>K.terrain&&M>=K.bbox[0]&&M<=K.bbox[2]&&H>=K.bbox[1]&&H<=K.bbox[3])||null},z=l&&/[?&]ref=1\b/.test(location.search),T=13.3,C=18.2,J=17,tt=14.2,q=15.9,j=16.2,D=M=>{if(!l)return Rn;const H=Math.min(1,Math.max(0,(M-12)/(T-12)));return Math.round((Rn+(1-Rn)*H)*4)/4};let $=null;const F=()=>{const M=y(),H=M?h(M).dem:null,K=H?D(e.getZoom()):null;if(!(H===b&&K===$)){b=H,$=K;try{e.setTerrain(H?{source:H,exaggeration:K}:null)}catch{}}};e.on("moveend",F),e.on("zoomend",F),l&&e.on("zoom",F),F();const L=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),rt=new Map,Et=M=>{if(!M.fabric||M.fabric_preview&&!L)return null;const H=rt.get(M.id);return H?H==="pending"?null:H:(rt.set(M.id,"pending"),fetch(M.fabric).then(K=>K.json()).then(K=>{rt.set(M.id,{boxes:K.boxes||[],group:null,grounded:!1,origin:{lng:M.fabric_origin[0],lat:M.fabric_origin[1]}}),e.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",M.id)),null)},mt=(M,H)=>{try{const K=e.queryTerrainElevation([M,H]);return Number.isFinite(K)?Math.max(0,K):null}catch{return null}},_t=M=>{const H=!!e.terrain&&mt(M.origin.lng,M.origin.lat)!==null;return M.group&&(M.grounded||!H)||(M.group&&(a.remove(M.group),M.group.traverse(K=>{K.geometry?.dispose?.(),K.material?.dispose?.()})),M.group=La(M.boxes,M.origin,H?(K,it)=>mt(K,it)??0:()=>0),M.grounded=H,M.group.visible=!1,a.add(M.group)),M.group},Tt="/timemap/assets/kit/kit-roman.glb",zt=["amphora","dolium","bowl"],Q=l?Lr(Tt,()=>e.triggerRepaint()):null;l&&fetch("/timemap/assets/kit/credits.json").then(M=>M.ok?M.json():null).then(M=>{const H=qr(M,zt),K=Fn.find(at=>at.plan||at.street_m0);if(!H||!K||e.getSource("city-kit-credit"))return;const[it,Rt,Gt,Vt]=K.bbox;e.addSource("city-kit-credit",{type:"geojson",attribution:H,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(it+Gt)/2,(Rt+Vt)/2]}}}),e.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:C-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const nt=new Map,Z=M=>{const H=M.plan||M.street_m0;if(!l||!H)return null;const K=nt.get(M.id);return K?K==="pending"?null:K:(nt.set(M.id,"pending"),fetch(H).then(it=>it.json()).then(it=>{const Rt={data:it,dem:null,group:null,grounded:!1,retry:!0,removeGround:wr(e,it,t,M.reference?{referenceUrl:M.reference,show:z}:void 0)};nt.set(M.id,Rt),e.triggerRepaint();const Gt=it.lots.flatMap(se=>se.polygon).concat([it.origin]),Vt=Gt.map(se=>se[0]),at=Gt.map(se=>se[1]),ne=M.water?fetch(`${location.origin}${M.water}`).then(se=>se.json()).catch(()=>null):Promise.resolve(null);Promise.all([kr(`${location.origin}${M.terrain}`,[Math.min(...Vt)-.019,Math.min(...at)-.014,Math.max(...Vt)+.019,Math.max(...at)+.014],M.terrain_maxzoom||12),ne]).then(([se,De])=>{Rt.water=De,Rt.dem=se,Rt.grounded=!1,Rt.retry=!0,e.triggerRepaint()}).catch(se=>console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",se))}).catch(()=>console.warn("[map-landmarks] street failed to load",M.id)),null)};l&&typeof window<"u"&&(window.__m0=nt);const ct=M=>{const H=!!e.terrain&&$===1&&(M.dem||(mt(...M.data.origin)??0)>.5);if(M.group&&(M.grounded||!H||!M.retry))return M.group;M.group&&(a.remove(M.group),M.group.userData.dispose());let K=0;const it=M.dem?(Vt,at)=>M.dem(Vt,at):mt,Rt=H?it(...M.data.origin)??0:0,Gt=(Vt,at)=>{const ne=it(Vt,at);return ne===null||ne<=.5?(K++,Rt):ne};return M.group=vr(M.data,H?Gt:()=>0,{uniforms:m,kit:Q,groundFar:H&&M.dem?M.dem:null,water:M.water??null}),M.grounded=H&&K===0,M.retry=!1,M.group.visible=!1,a.add(M.group),M.group},pt=()=>{for(const M of nt.values())if(M!=="pending"&&(M.data.views?.hero||M.data.view))return M.data.views?.hero||M.data.view;return null};e.on("idle",()=>{for(const M of[...rt.values(),...nt.values()])M==="pending"||!M.group||M.grounded||!e.terrain||(M.retry=!0,e.triggerRepaint())});let bt=[];const At={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(M,H){n=new Sa({canvas:M.getCanvas(),context:H,antialias:!0}),n.autoClear=!1,n.info.autoReset=!1},render(M,H){if(!n)return;const K=e.getZoom();if(bt=[],K<Ds)return;n.info.reset();const it=e.getCanvas(),Rt=it.clientWidth,Gt=it.clientHeight,Vt=e.getCenter(),at=js(Vt.lat,K),ne=e.transform?.cameraToCenterDistance||1.5*Gt,se=.5*Gt/ne,De=ne*at,ae=e.getBearing()*Math.PI/180,Dt=e.getPitch()*Math.PI/180,Se=[Math.sin(ae),-Math.cos(ae)],kt=De*Math.sin(Dt),Be=(I,X)=>{const G=(I-Vt.lng)*111320*Math.cos(Vt.lat*Math.PI/180)+Se[0]*kt,N=-(X-Vt.lat)*110574+Se[1]*kt;return Math.hypot(G,N,De*Math.cos(Dt))};if(m){const I=m;I.uCenterW.value=ne,I.uMPerW.value=at;const X=r0(De);I.uHaze.value.set(X.haze[0],X.haze[1]),I.uInkFade.value.set(X.ink[0],X.ink[1]),I.uResolution.value.set(M.drawingBufferWidth,M.drawingBufferHeight),I.uPx.value=(1.5+.5*Le(17.5,19,K))*(window.devicePixelRatio||1)*(.27+.73*Le(14.5,17.5,K))*(1+.12*Le(18,19.2,K))}const ko=I=>{if(!e.terrain)return 0;const X=(Number(I.length_m)||100)*.9/111320;let G=1/0;for(let N=0;N<8;N++){const ft=N/8*Math.PI*2;try{const xt=e.queryTerrainElevation([I.lng+X*Math.cos(ft)/Math.cos(I.lat*Math.PI/180),I.lat+X*Math.sin(ft)]);Number.isFinite(xt)&&(G=Math.min(G,xt))}catch{}}return Number.isFinite(G)?Math.max(0,G):0},ao=I=>{if(!l||!e.terrain||!I.city_look)return null;for(const X of nt.values()){if(X==="pending"||!X.dem)continue;const G=X.dem(I.lng,I.lat);if(Number.isFinite(G)&&G>.5)return G*($??1)}return null},Ye=H?.shaderData?.variantName==="globe",Ee=H&&H.defaultProjectionData?H.defaultProjectionData.mainMatrix:H;let Ce=!1,Ht=null;const A=l?y():null,B=A?Z(A):null;if(B&&K>=tt){const I=ct(B);a.children.forEach($t=>{$t.isGroup&&$t!==c&&($t.visible=$t===I)}),I.updateMatrixWorld(!0);const[X,G]=B.data.origin,N=I.userData.baseElevation;r.projectionMatrix=new no().fromArray(Ee).multiply(new no().fromArray(gn([X,G],N,Ye)));const ft=I.userData.uniforms,xt=new ls(0,0,1,0).applyMatrix4(r.projectionMatrix.clone().invert());Math.abs(xt.w)>1e-12&&ft.uEye.value.set(xt.x/xt.w,xt.y/xt.w,xt.z/xt.w);const ht=Le(14.5,17.5,K);ft.uFade.value=B.grounded?1:0;const[wt,oe]=I.userData.local([Vt.lng,Vt.lat]);I.userData.updateNear({eye:[wt-Se[0]*kt,oe-Se[1]*kt],forward:Se,ahead:kt*.6,enabled:B.grounded&&K>=C});for(const $t of["ink","ink-near","ink-back"]){const Bt=I.getObjectByName($t);Bt&&(Bt.material.uniforms.uOpacity.value=.25+.65*ht)}const Qt=new ls(wt+Se[0]*6e4,0,oe+Se[1]*6e4,1).applyMatrix4(r.projectionMatrix);let ut=null;for(const $t of c.children)ut=$t.userData.uniforms,ut.uHorizon.value=Qt.w>0?Qt.y/Qt.w:2,ut.uBearing.value=ae,ut.uTanHalf.value.set(se*(Rt/Gt),se),ut.uShow.value=Le(16,17.5,K);c.visible=Qt.w>0&&ut.uHorizon.value<1.05&&K>=16;const Nt=Math.max(.02,Le(tt,q,K));ft.uRise.value=Nt,I.scale.set(1,1,1),I.updateMatrixWorld(!0),I.userData.cull(r.projectionMatrix,c.visible&&K>=17,K<J,K>=tt+1.2),n.resetState(),K<j&&e.terrain&&n.clearDepth(),n.render(a,r),l&&typeof window<"u"&&(window.__cityCam=r.projectionMatrix.clone()),c.visible=!1,Ce=!0,Ht=I.userData.stats()}else if(K>=Hs&&!l){const I=y(),X=I?Et(I):null;if(X){const G=_t(X);a.children.forEach(ft=>{ft.isGroup&&(ft.visible=ft===G)}),G.userData.ink.opacity=.25+.3*Le(Hs,16.5,K),G.updateMatrixWorld(!0);const N=e.terrain?mt(X.origin.lng,X.origin.lat)??0:0;r.projectionMatrix=new no().fromArray(Ee).multiply(new no().fromArray(gn([X.origin.lng,X.origin.lat],N,Ye))),n.resetState(),e.terrain&&n.clearDepth(),n.render(a,r),Ce=!0}}for(const I of Qo){if(!Gr(I,i))continue;const X=js(I.lat,K),G=Ce&&I.city_look?1:Br(I.length_m,X),N=(Number(I.length_m)||100)*G/X,ft=e.project([I.lng,I.lat]);if(ft.x<-N||ft.x>Rt+N||ft.y<-N||ft.y>Gt+N)continue;const xt=f(I);if(!xt)continue;a.children.forEach(wt=>{wt.isGroup&&(wt.visible=wt===xt)}),xt.scale.setScalar(G),xt.updateMatrixWorld(!0),Un.opacity=$r(N)*(l?.55+.45*(1-Le(150,450,Be(I.lng,I.lat))):1);const ht=xt.getObjectByName("amphitheatre-ink");if(ht){const wt=6.7*Gt/(Math.max(1,Be(I.lng,I.lat))*2*se);ht.material.uniforms.uOpacity.value=(Ce?.3:.12)+(Ce?.5:.68)*Le(4,18,wt)}bt.push({lm:I,x:ft.x,y:ft.y,r:N*.55}),r.projectionMatrix=new no().fromArray(Ee).multiply(new no().fromArray(gn([I.lng,I.lat],ao(I)??ko(I),Ye))),n.resetState(),e.terrain&&!Ce&&n.clearDepth(),n.render(a,r)}n.resetState(),l&&typeof window<"u"&&(window.__cityStats={calls:n.info.render.calls,triangles:n.info.render.triangles,city:Ht})}};e.addLayer(At);const gt=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],Mt=()=>gt.some(M=>e[M]?.isEnabled?.()),qt=M=>bt.find(H=>Math.hypot(M.x-H.x,M.y-H.y)<=H.r);let Ut=!1;const te=M=>{const H=gt.filter(Rt=>e[Rt]?.isEnabled?.());H.forEach(Rt=>e[Rt].disable()),Ut=!0;const K=()=>{Ut=!1,H.forEach(Rt=>e[Rt]?.enable?.())};e.once("moveend",K);const it=l?pt():null;if(it){it.fov&&e.setVerticalFieldOfView(it.fov),e.flyTo({center:it.center,zoom:Math.min(it.zoom,e.getMaxZoom()),pitch:it.pitch,bearing:it.bearing,duration:7e3,essential:!0});return}e.flyTo({center:[M.lng,M.lat],zoom:Math.min(Pn,e.getMaxZoom()),pitch:Cr,bearing:e.getBearing(),duration:Wr,essential:!0})},ee=M=>{if(Ut||!Mt())return;const H=qt(M.point);H&&e.getZoom()<Pn-.5&&te(H.lm)},Ct=M=>{const H=!Ut&&Mt()&&qt(M.point)&&e.getZoom()<Pn-.5;e.getCanvas().style.cursor=H?"pointer":""};return e.on("click",ee),e.on("mousemove",Ct),{setYear(M){i=Number(M),e.triggerRepaint()},flyTo(M){const H=Qo.find(K=>K.id===M);H&&te(H)},destroy(){e.off("click",ee),e.off("mousemove",Ct),e.off("moveend",F),e.off("zoomend",F),e.off("zoom",F);for(const M of nt.values())M!=="pending"&&M.removeGround?.();try{b&&e.setTerrain(null)}catch{}try{e.getLayer("map-landmarks")&&e.removeLayer("map-landmarks")}catch{}try{e.getLayer(p)&&e.removeLayer(p),e.getSource(p)&&e.removeSource(p)}catch{}a.traverse(M=>{M.geometry?.dispose?.(),M.material!==Un&&M.material?.dispose?.()})}}}export{Fn as CITIES,Pe as CITY_ZOOM,Hs as FABRIC_ZOOM,jn as ICON_PX,Qo as LANDMARKS,ri as addMapLandmarks,Br as iconScale,$r as inkAt,js as metresPerPixel,Gr as standsIn};
