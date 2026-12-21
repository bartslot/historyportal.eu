import{Color as St,BufferGeometry as Xe,Float32BufferAttribute as _o,Mesh as to,MeshLambertMaterial as ms,DoubleSide as tn,LineSegments as gs,EdgesGeometry as ys,LineBasicMaterial as vs,Group as fo,Vector3 as je,Vector2 as zo,ShaderMaterial as Co,InstancedMesh as ws,InstancedBufferAttribute as bs,BufferAttribute as Wt,InstancedBufferGeometry as $s,InstancedInterleavedBuffer as Hs,InterleavedBufferAttribute as Tn,Matrix4 as oo,Quaternion as js,DataTexture as Ma,RedFormat as ka,UnsignedByteType as Us,NearestFilter as Aa,FloatType as Bs,Frustum as Gs,Sphere as Vs,BackSide as Ks,Camera as za,Scene as Qs,AmbientLight as Zs,DirectionalLight as Xs,WebGLRenderer as Js,Vector4 as _a,Box3 as Ys}from"./three.module-CpB-wl7P.js";import{G as xs}from"./GLTFLoader-Cx-cYDhM.js";import{a as Rn}from"./maplibre-compat-DILjYZnq.js";import{_ as Sa}from"./vite-helpers-DqutJMZx.js";import{w as t0}from"./lesson-map-6GBA7u6W.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const e0=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],o0=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],vn={landmarks:e0,cities:o0},Ea=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],Fa=["#c8835f","#bf7756","#cf9068","#b86f4f"],n0="#4e3a2a",Ia=.4,a0=.45,Pa=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},s0=(e,t,o)=>{const r=o<8?2+Math.floor(e()*2):3+Math.floor(e()*3);return Math.min(r*3.3,6+Math.max(t,o))};function r0(e,t,o=()=>0){const r=111320*Math.cos(t.lat*Math.PI/180),i=110574,n=o(t.lng,t.lat),u=Pa(e.length*7919),s=[],l=[],p=new St,d=(M,E,q,V)=>{s.push(...M,...E,...q);for(let _=0;_<3;_++)l.push(V.r,V.g,V.b)},f=(M,E,q,V,_)=>{d(M,E,q,_),d(M,q,V,_)},y=M=>Math.hypot((M[0]-t.lng)*r,(M[1]-t.lat)*i),h=Math.min(...[0,1].map(M=>Math.max(...e.map(E=>Math.abs((E[M]-(M?t.lat:t.lng))*(M?i:r))))))||1,g=Pa(4243),m=e.filter(M=>{const E=y(M)/h;return E<.6||g()>(E-.6)/.4});for(const[M,E,q,V,_,P]of m){const L=P&&P>3?Math.min(P,30):s0(u,q,V),st=(M-t.lng)*r,O=-(E-t.lat)*i,H=o(M,E)-n,rt=_*Math.PI/180,ct=[Math.sin(rt),-Math.cos(rt)],Et=[Math.cos(rt),Math.sin(rt)],Tt=(It,tt,jt)=>[st+ct[0]*It+Et[0]*tt,jt,O+ct[1]*It+Et[1]*tt],_t=q/2,Rt=V/2;p.set(Ea[Math.floor(u()*Ea.length)]).multiplyScalar(.94+u()*.1);const X=p.clone().multiplyScalar(.9),gt=[[-_t,-Rt],[_t,-Rt],[_t,Rt],[-_t,Rt]];for(let It=0;It<4;It++){const[tt,jt]=gt[It],[Xt,Ot]=gt[(It+1)%4],Ft=H+L*.3;f(Tt(tt,jt,H),Tt(Xt,Ot,H),Tt(Xt,Ot,Ft),Tt(tt,jt,Ft),X),f(Tt(tt,jt,Ft),Tt(Xt,Ot,Ft),Tt(Xt,Ot,H+L),Tt(tt,jt,H+L),p)}const Y=new St(Fa[Math.floor(u()*Fa.length)]).multiplyScalar(.95+u()*.1),Ct=Y.clone().multiplyScalar(.82),Ut=_t+Ia,ut=Rt+Ia,W=Math.min(ut*a0,6),D=Math.max(0,Ut-ut),at=H+L+W,bt=[Tt(-Ut,-ut,H+L),Tt(Ut,-ut,H+L),Tt(Ut,ut,H+L),Tt(-Ut,ut,H+L)],Ht=Tt(-D,0,at),xt=Tt(D,0,at);f(bt[0],bt[1],xt,Ht,Y),f(bt[2],bt[3],Ht,xt,Ct),d(bt[1],bt[2],xt,Y),d(bt[3],bt[0],Ht,Ct)}const c=new Xe;c.setAttribute("position",new _o(s,3)),c.setAttribute("color",new _o(l,3)),c.computeVertexNormals();const v=new to(c,new ms({vertexColors:!0,flatShading:!0,side:tn})),w=new gs(new ys(c,30),new vs({color:n0,transparent:!0,opacity:.45})),A=new fo;return A.add(v,w),A.traverse(M=>{M.frustumCulled=!1}),A.userData.ink=w.material,A}const i0="#eee0c6",Ms="#ead6b8",ks="#cbe4f8",kn="#f4f1e6",l0="#b4c296",c0="#c6d1bd",f0="#dfeaf2",Ge="#3a2a1e",Ko=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],Ta=["#f2d7a8","#efcaa8"],Zo=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],Xo="#faebd3",la="#e6c88e",wn="#fbf3e6",Ra="#fff8ef",La="#ecdcbc",To="#d9e3bd",Zn="#eadcbd",Wa="#7c7690",h0="#fdf5e8",u0=.3,Ho={size:5,lift:.1,deep:.1,toneWall:.08,toneRoof:.12},Oa={lift:.3,sat:1.05},d0="#8f7862",p0="#8f7862",m0="#6b5747",g0="#b98a5c",y0="#9a6f47",v0="#e2ab85",w0="#efe2c6",Ca=["#f6eeda","#edd9b8","#e6c4a2"],b0="#b9cfd2",As="#c3d2a0",Xn=["#999e50","#8a9248","#a3a657"],x0="#c4c56f",M0="#717a40",ca="#a07c58",k0={azimuth:315,altitude:50},A0=(e=k0)=>{const t=e.azimuth*Math.PI/180,o=e.altitude*Math.PI/180;return new je(Math.sin(t)*Math.cos(o),Math.sin(o),-Math.cos(t)*Math.cos(o)).normalize()},Jn={landmark:1.8,eave:1.8,corner:1.05,side:1.3,ridge:.95,frame:.75,fine:.6,scallop:.7},z0=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],_0="#2a1c11",S0="#a9d6f5",E0="#fdfbf6",F0="#9fbfd6",Na=.045,I0=.06,no=.48,P0=.42,Ln=.52,Yn=.15,T0=.045,Jo=64,Bt={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},ta=[650,3600],ea=[500,1300],R0=e=>({haze:[Math.max(ta[0],e*1.3),Math.max(ta[1],e*3)],ink:[Math.max(ea[0],e*1.2),Math.max(ea[1],e*2.6)]}),ho=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new zo(...ta)},uInkFade:{value:new zo(...ea)},uPx:{value:1},uResolution:{value:new zo(1,1)},uFade:{value:1},uSunDir:{value:A0()},uHazeCol:{value:new St(i0)},uShadeMul:{value:zs()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uDeep:{value:0},uFlat:{value:new zo(Oa.lift,Oa.sat)},uEye:{value:new je(0,1e6,0)}});function zs(e=h0){const t=new St(e);return new je(t.r,t.g,t.b)}const L0=`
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
}`,W0=`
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
const float LIP = ${T0.toFixed(3)};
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
    float t = vRuv.y / ${P0.toFixed(2)};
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

  col *= 1.0 - ${I0.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
}`;function Oo(e=ho(),t={}){const o=new Co({uniforms:e,vertexShader:L0,fragmentShader:W0,vertexColors:!0,side:tn,transparent:!1,depthWrite:!0,depthTest:!0});return o.defines={},t.variants&&(o.defines.VARIANTS=""),t.hideNear&&(o.defines.HIDE_NEAR=""),o}const qa=19,Da=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],O0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],C0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function en(e=0){const t=[],o=[],r=[],i=[];let n=0;const u=(p,d,f,y,h=1,g=null)=>{let m=O0(Da(d,p),Da(f,p)),[c,v,w]=g??[[0,0],[0,0],[0,0]];const A=C0(m,y)<0;A&&([d,f]=[f,d],[v,w]=[w,v],m=m.map(_=>-_));const M=Math.hypot(...m);if(M<1e-12)return;let[E,q,V]=Array.isArray(h)?h:[h,h,h];A&&([q,V]=[V,q]);for(const[_,P,L]of[[p,c,E],[d,v,q],[f,w,V]])t.push(_[0],_[1],_[2]),o.push(m[0]/M,m[1]/M,m[2]/M),r.push(L,L,L),i.push(P[0],P[1]);n++};return{tri:u,quad:(p,d,f,y,h,g=1,m=null)=>{u(p,d,f,h,g,m&&[m[0],m[1],m[2]]),u(p,f,y,h,g,m&&[m[0],m[2],m[3]])},finish:()=>{const p=new Xe,d=t.length/3;return p.setAttribute("position",new Wt(new Float32Array(t),3)),p.setAttribute("normal",new Wt(new Float32Array(o),3)),p.setAttribute("color",new Wt(new Float32Array(r),3)),p.setAttribute("height",new Wt(new Float32Array(d).fill(10),1)),p.setAttribute("mat",new Wt(new Float32Array(d).fill(e),1)),p.setAttribute("ruv",new Wt(new Float32Array(i),2)),p.userData.triangles=n,p},count:()=>n}}function ao(e,t,o,r,i,n){e.push(o[0],o[1],o[2],0,r[0],r[1],r[2],0,i[0],i[1],i[2],0,t[0],t[1],t[2],1,n.r,n.g,n.b)}function ko(e,t,o,r=256){let i=null;const n=new fo;n.name=`piece-${o}`;const u=s=>{i&&(n.remove(i),i.dispose()),i=new ws(e,t,s),i.instanceColor=new bs(new Float32Array(s*3),3),i.frustumCulled=!1,i.name=o,i.count=0,n.add(i)};return u(r),{object:n,get mesh(){return i},get count(){return i.count},triangles:()=>i.count*(e.userData.triangles??0),fill(s){let l=0;for(const y of s)l+=y.length/qa;l>i.instanceMatrix.count&&u(Math.ceil(l*1.3));const p=i.instanceMatrix.array,d=i.instanceColor.array;let f=0;for(const y of s)for(let h=0;h<y.length;h+=qa,f++){for(let g=0;g<16;g++)p[f*16+g]=y[h+g];d[f*3]=y[h+16],d[f*3+1]=y[h+17],d[f*3+2]=y[h+18]}i.count=l,i.visible=l>0,i.instanceMatrix.needsUpdate=!0,i.instanceColor.needsUpdate=!0},dispose(){i.dispose(),e.dispose()}}}const mn=.15,Wn=.17,_s=(e,t)=>Array.from({length:t+1},(o,r)=>{const i=Math.PI*(1-r/t);return[Math.cos(i)*e,Math.sin(i)*e]});function N0(){const e=en(Bt.plaster),t=Yn+.004,o=-.1,r=.08,i=_s(1,4).map(([s,l])=>[s*no*.47,l*Yn-t]);for(let s=0;s<4;s++){const[l,p]=[i[s],i[s+1]],d=[(l[0]+p[0])/2,(l[1]+p[1])/2+t,0];e.quad([l[0],l[1],o],[p[0],p[1],o],[p[0],p[1],r],[l[0],l[1],r],d,1)}const n=[0,-t+.012,r];for(let s=0;s<4;s++)e.tri(n,[i[s][0],i[s][1],r],[i[s+1][0],i[s+1][1],r],[0,0,1],[.12,s===0?.3:.38,s===3?.3:.38]);const u=no/2;return e.quad([-u,-t,r+.01],[u,-t,r+.01],[u,-.004,-.06],[-u,-.004,-.06],[0,1,1],.6),e.finish()}function q0(){const e=en(Bt.cover),t=_s(1,4);for(let o=0;o<4;o++){const[r,i]=[t[o],t[o+1]],n=[(r[0]+i[0])/2,(r[1]+i[1])/2,0];e.quad([r[0],r[1],0],[i[0],i[1],0],[i[0],i[1],1],[r[0],r[1],1],n,1,[[0,0],[0,0],[0,Jo],[0,Jo]])}for(const[o,r]of[[0,-1],[1,1]])for(let i=1;i<4;i++)e.tri([t[0][0],t[0][1],o],[t[i][0],t[i][1],o],[t[i+1][0],t[i+1][1],o],[0,0,r],.9);return e.finish()}function D0(){const e=en(Bt.plaster),t=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],o=.06,r=.01;for(let i=0;i<t.length-1;i++){e.tri([0,0,o],[t[i][0],t[i][1],o],[t[i+1][0],t[i+1][1],o],[0,0,1],1);const n=[(t[i][0]+t[i+1][0])/2,(t[i][1]+t[i+1][1])/2-.12,0];e.quad([t[i][0],t[i][1],r],[t[i+1][0],t[i+1][1],r],[t[i+1][0],t[i+1][1],o],[t[i][0],t[i][1],o],n,.85)}return e.tri([t[0][0],0,r],[t[3][0],t[3][1],r],[t[6][0],0,r],[0,0,-1],.8),e.tri([t[1][0],t[1][1],r],[t[3][0],t[3][1],r],[t[5][0],t[5][1],r],[0,0,-1],.8),e.finish()}const Ro=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Lo=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],gn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],bn=e=>{const t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function yn(e,t,o){const r=Ro(t,e),i=Math.hypot(...r)||1,n=[r[0]/i,r[1]/i,r[2]/i],u=Ro(o,e),s=gn(u,n),l=bn([u[0]-n[0]*s,u[1]-n[1]*s,u[2]-n[2]*s]);let p=Lo(n,l);return p[1]<0&&(p=p.map(d=>-d)),{e:n,f:l,n:p,len:i,uv:d=>{const f=Ro(d,e);return[gn(f,n)-i/2,gn(f,l)]}}}const $0=e=>e<.5?0:2*Math.floor((e/2-.16)/no)+1;function H0(e,t,o,r,i,n=null,u=i){const s=yn(t,o,r),l=$0(s.len),p=s.f.map(m=>-m),d=s.n,f=Lo(d,p),y=[0,1,0],h=bn([s.e[0],0,s.e[2]]);let g=Lo(h,y);gn(g,p)<0&&(g=g.map(m=>-m));for(let m=-(l-1)/2;m<=(l-1)/2;m++){const c=s.len/2+m*no,v=[t[0]+s.e[0]*c,t[1]+s.e[1]*c,t[2]+s.e[2]*c];ao(e,v,f,d,p,i),n&&ao(n,[v[0]+d[0]*.02,v[1]+d[1]*.02,v[2]+d[2]*.02],Lo(y,g),y,g,u)}return l}function j0(e,t,o,r,i=mn){const n=Math.hypot(...Ro(o,t));if(n<.3)return;const u=.8*i/n,s=Ro(o,t);t=[t[0]-s[0]*u,t[1]-s[1]*u,t[2]-s[2]*u],o=[o[0]+s[0]*u,o[1]+s[1]*u,o[2]+s[2]*u];const l=Ro(o,t);let p=Lo([0,1,0],l);Math.hypot(...p)<1e-6&&(p=[1,0,0]),p=bn(p);const d=bn(Lo(l,p)),f=.25*i;ao(e,[t[0]-d[0]*f,t[1]-d[1]*f,t[2]-d[2]*f],p.map(y=>y*i),d.map(y=>y*i),l,r)}function U0(){const e=en(Bt.timber),t=.5,o=[[[-t,-t,t],[t,-t,t],[t,t,t],[-t,t,t],[0,0,1],1],[[-t,-t,-t],[t,-t,-t],[t,t,-t],[-t,t,-t],[0,0,-1],1],[[t,-t,-t],[t,-t,t],[t,t,t],[t,t,-t],[1,0,0],1],[[-t,-t,-t],[-t,-t,t],[-t,t,t],[-t,t,-t],[-1,0,0],1],[[-t,t,-t],[t,t,-t],[t,t,t],[-t,t,t],[0,1,0],1.04],[[-t,-t,-t],[t,-t,-t],[t,-t,t],[-t,-t,t],[0,-1,0],.78]];for(const[r,i,n,u,s,l]of o)e.quad(r,i,n,u,s,l);return e.finish()}const xn=[0,1,0],co=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],oa=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function He(e,t,o,r,i,n,u,s,l){ao(e,t.at(o,r,i),co(t.dir,n),co(xn,u),co(t.out,s),l)}function bo(e,t,o,r,i,n){const u=t.at(o[0],o[1],o[2]),s=t.at(r[0],r[1],r[2]),l=[s[0]-u[0],s[1]-u[1],s[2]-u[2]],p=Math.hypot(...l);if(p<1e-6)return;let d=oa(l,Math.abs(l[1])/p>.99?t.out:xn);const f=Math.hypot(...d)||1;d=co(d,i/f);let y=oa(d,l);const h=Math.hypot(...y)||1;y=co(y,i/h),ao(e,[(u[0]+s[0])/2,(u[1]+s[1])/2,(u[2]+s[2])/2],l,y,d,n)}const Qe={w:.36,h:1.15,t:.04},$a=[0,20,150,168];function B0(e,t,o,r,i,n,u,s){const l=u*Math.PI/180,p=-n*Math.cos(l),d=Math.sin(l),f=[o+n*i,.03],y=f[0]+p*Qe.w/2,h=f[1]+d*Qe.w/2,g=[t.dir[0]*p+t.out[0]*d,0,t.dir[2]*p+t.out[2]*d];let m=oa(g,xn);m[0]*t.out[0]+m[2]*t.out[2]<0&&(m=co(m,-1)),ao(e,t.at(y,r+Qe.h/2,h),co(g,Qe.w),co(xn,Qe.h),co(m,Qe.t),s);const c=[];for(const w of[.22,.78]){const A=r+Qe.h*w,M=E=>{const q=t.at(f[0]+p*Qe.w*E,A,f[1]+d*Qe.w*E);return[q[0]+m[0]*.03,q[1],q[2]+m[2]*.03]};c.push([M(.08),M(.92)])}const v=w=>{const A=t.at(f[0]+p*Qe.w*.5,w,f[1]+d*Qe.w*.5);return[A[0]+m[0]*.03,A[1],A[2]+m[2]*.03]};return c.push([v(r+.04),v(r+Qe.h-.04)]),c}function G0(e,t,o,r,i,n,u,s,l){const d=i+.14,f=r-o,y=(o+r)/2,h=[],g=f>3.6,m=g?.13:.08,c=g?.12:.08,v=g?.085:.05;He(e,t,y,i+.14/2+.02,n/2,f,.1,n,s);const w=g?Math.max(5,Math.round(f/.9)+1):f>2.8?4:3;for(let _=0;_<w;_++)He(e,t,o+.12+(f-.24)*_/(w-1),i-.05,(n+.12)/2,.12,.14,n+.12,l);g&&He(e,t,y,i-.02,n+.02,f+.1,.2,.1,l);const A=n-.05,M=g?Math.max(3,Math.round(f/1.25)):0,E=g?Array.from({length:M+1},(_,P)=>o+.06+(f-.12)*P/M):f>2.6?[o+.05,y,r-.05]:[o+.05,r-.05];for(const _ of E)He(e,t,_,d+u/2+(g?.06:0),A,m,u+(g?.12:0),m,s);for(const _ of[o+.05,r-.05])He(e,t,_,d+u/2,.05,m,u,m,l);for(const[_,P]of[[d+u,c],[d+.12,g?.09:.06]]){He(e,t,y,_,A,f,P,g?.11:.08,s);for(const L of[o+.05,r-.05])He(e,t,L,_,n/2,.07,P,n,l)}const q=d+.15,V=d+u-.04;for(let _=0;_<E.length-1;_++){const[P,L]=[E[_]+m/2,E[_+1]-m/2];bo(e,t,[P,q,A],[L,V,A],v,s),bo(e,t,[P,V,A],[L,q,A],v,s),g||h.push([t.at(P,q,A+.04),t.at(L,V,A+.04)],[t.at(P,V,A+.04),t.at(L,q,A+.04)])}for(const _ of[o+.05,r-.05])bo(e,t,[_,q,.08],[_,V,A-.04],v,l),bo(e,t,[_,V,.08],[_,q,A-.04],v,l);if(g){const _=E.filter((P,L)=>L===0||L===E.length-1||L%2===0);for(const P of _){const L=Math.min(Math.max(P,o+.25),r-.25);He(e,t,L,i-.55,.05,.16,.95,.1,l),bo(e,t,[L,i-.92,.1],[L,i-.1,n*.78],.11,l),bo(e,t,[L,i-.13,.08],[L,i-.13,n*.85],.1,l)}}else for(const _ of[o+.3,r-.3])bo(e,t,[_,i-.8,.04],[_,i-.1,n*.82],.1,l);return h}const na=1e-9,Ha=e=>{let t=0;for(let o=0;o<e.length;o++){const r=e[o],i=e[(o+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t};function V0(e){let t=e.map(s=>[s[0],s[1]]),o=e.map((s,l)=>l),r=e.map((s,l)=>l);if(Ha(t)<0){const s=t.length;t=t.slice().reverse(),o=t.map((l,p)=>(2*s-2-p)%s),r=r.slice().reverse()}const i=[],n=[{pts:t,src:o,vid:r}];let u=0;for(;n.length&&u++<40;){const s=n.pop(),l=s.pts.length;if(l<3)continue;let p=-1;for(let c=0;c<l&&p<0;c++){const v=s.pts[(c+l-1)%l],w=s.pts[c],A=s.pts[(c+1)%l],M=[w[0]-v[0],w[1]-v[1]],E=[A[0]-w[0],A[1]-w[1]],q=Math.hypot(...M)*Math.hypot(...E);q>na&&(M[0]*E[1]-M[1]*E[0])/q<-.1&&(p=c)}if(p<0||l<4){i.push(s);continue}const d=s.pts[p],f=s.pts[(p+l-1)%l],y=[d[0]-f[0],d[1]-f[1]];let h=null;for(let c=0;c<l;c++){if(c===p||c===(p+l-1)%l)continue;const v=s.pts[c],w=s.pts[(c+1)%l],A=[w[0]-v[0],w[1]-v[1]],M=y[0]*A[1]-y[1]*A[0];if(Math.abs(M)<na)continue;const E=((v[0]-d[0])*A[1]-(v[1]-d[1])*A[0])/M,q=((v[0]-d[0])*y[1]-(v[1]-d[1])*y[0])/M;E>1e-6&&q>=-1e-6&&q<=1+1e-6&&(!h||E<h.t)&&(h={t:E,m:c,s:q,at:[d[0]+y[0]*E,d[1]+y[1]*E]})}if(!h){i.push(s);continue}const g={pts:[],src:[],vid:[]},m={pts:[],src:[],vid:[]};for(let c=p;g.pts.push(s.pts[c]),g.src.push(s.src[c]),g.vid.push(s.vid[c]),c!==h.m;c=(c+1)%l);h.s<1-1e-6?(g.pts.push(h.at),g.src.push(-1),g.vid.push(-1)):g.src[g.src.length-1]=-1,h.s<1-1e-6&&(m.pts.push(h.at),m.src.push(s.src[h.m]),m.vid.push(-1));for(let c=(h.m+1)%l;c!==p;c=(c+1)%l)m.pts.push(s.pts[c]),m.src.push(s.src[c]),m.vid.push(s.vid[c]);m.pts.push(d),m.src.push(-1),m.vid.push(s.vid[p]),n.push(g,m)}return i.push(...n),i.filter(s=>s.pts.length>=3&&Math.abs(Ha(s.pts))>.02)}const On=(e,t,o)=>{const r=[],i=e.length;for(let n=0;n<i;n++){const u=e[n],s=e[(n+1)%i],l=t(u),p=t(s),d=l<=1e-9,f=p<=1e-9;if(d&&r.push(u),d!==f){const y=l/(l-p),h={x:u.x+(s.x-u.x)*y,z:u.z+(s.z-u.z)*y,label:d?o:u.label};r.push(h)}}return r};function K0(e,t,o=null,r=null){const i=e.length,n=e.map((h,g)=>{const m=e[(g+1)%i],c=Math.hypot(m[0]-h[0],m[1]-h[1])||1,v=(m[0]-h[0])/c,w=(m[1]-h[1])/c;return{a:h,nx:-w,nz:v,len:c}}),u=(h,g,m)=>(g-n[h].a[0])*n[h].nx+(m-n[h].a[1])*n[h].nz,s=h=>n[h].len<1?0:t[h].over||0;let l=e.map((h,g)=>{const m=(g+i-1)%i,c=s(m),v=s(g);if(o?.has(g))return{x:h[0],z:h[1],label:`P${g}`};const w=n[m].nx*n[g].nz-n[m].nz*n[g].nx;if(Math.abs(w)<.2){const _=Math.min(c,v),P=n[m].nx+n[g].nx,L=n[m].nz+n[g].nz,st=Math.hypot(P,L)||1;return{x:h[0]-P/st*_,z:h[1]-L/st*_,label:`P${g}`}}const A=(-c*n[g].nz+v*n[m].nz)/w,M=(-v*n[m].nx+c*n[g].nx)/w,E=Math.hypot(A,M),q=1.5*Math.max(c,v,.01),V=E>q?q/E:1;return{x:h[0]+A*V,z:h[1]+M*V,label:`P${g}`}});for(let h=0;h<i;h++)s(h)>0||n[h].len<.05||(l=On(l,g=>-u(h,g.x,g.z),`P${h}`));for(const h of r??[])l=On(l,g=>-((g.x-h.a[0])*h.n[0]+(g.z-h.a[1])*h.n[1]),`P${h.edge}`);const p=[],d=new Map;for(let h=0;h<i;h++){if(!t[h].eave||n[h].len<.05)continue;const g=p.find(m=>n[h].nx*n[m].nx+n[h].nz*n[m].nz>.9995&&Math.abs(u(m,n[h].a[0],n[h].a[1]))<.05);if(g!==void 0){d.get(g).push(h);continue}p.push(h),d.set(h,[h])}const f=[];let y=0;for(const h of p){let g=l;for(const m of p)if(m!==h&&(g=On(g,c=>u(h,c.x,c.z)-u(m,c.x,c.z),`F${m}`),g.length<3))break;if(!(g.length<3)){g=g.map(m=>({...m,d:u(h,m.x,m.z)}));for(const m of g)y=Math.max(y,m.d);f.push({edge:h,group:d.get(h),ring:g})}}return{faces:f,maxD:y,dist:u,eaves:p}}function Q0(e,t,o){const r=e.length,i=e[t],n=e[(t+1)%r];if(!o.eaves.length)return[{t:0,d:0},{t:1,d:0}];const u=p=>{const d=i[0]+(n[0]-i[0])*p,f=i[1]+(n[1]-i[1])*p;let y=1/0;for(const h of o.eaves)y=Math.min(y,o.dist(h,d,f));return Math.max(0,y)},s=[0,1],l=o.eaves.map(p=>[o.dist(p,i[0],i[1]),o.dist(p,n[0],n[1])]);for(let p=0;p<l.length;p++)for(let d=p+1;d<l.length;d++){const f=l[p][0]-l[d][0],y=l[p][1]-l[d][1];if(Math.abs(f-y)<na)continue;const h=f/(f-y);h>1e-4&&h<1-1e-4&&s.push(h)}return s.sort((p,d)=>p-d),s.filter((p,d)=>d===0||p-s[d-1]>1e-4).map(p=>({t:p,d:u(p)}))}const lo=3.2,Cn=.45,Z0=.2,X0=.25,ja=Math.tan(15*Math.PI/180),J0=Math.tan(22*Math.PI/180),fa=1.5,Y0=12,tr=60;let Ua=0;function Ss(e,t,o="house"){const r=Math.min(Number.isFinite(e)?Math.max(0,e):0,Y0),i=Math.min(Number.isFinite(t)?Math.max(0,t):0,tr);return(r!==e&&e>0||i!==t&&t>0)&&(!Ua&&typeof console<"u"&&console.warn(`[city] ${o}: walls ${e?.toFixed?.(1)} m + ${t?.toFixed?.(1)} m under the ground cut to ${r.toFixed(1)} + ${i.toFixed(1)} (a bad ground height; more may follow unlogged)`),Ua++),{podium:r,deep:i}}const er=.5,or=350,nr=["insula","domus","shop","warehouse"],Ba=.12,Ga=.9,Io=1.4,sn=2.7,ar=.1,Va=1.3,sr=.45,be=.04,$e=1,rr=3,Ve=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},jo=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],ir=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],lr=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],fe=(e,t,o)=>Math.max(t,Math.min(o,e)),Be=[0,1,0];function Es(e){const t=e.polygon.map(h=>[h[0],h[1]]);t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop();const o=t.length,r=new Set(e.shared??[]),i=t.reduce((h,g)=>h+g[0],0)/o,n=t.reduce((h,g)=>h+g[1],0)/o,u=e.front??[i,n],s=h=>{const g=t[h],m=t[(h+1)%o],c=m[0]-g[0],v=m[1]-g[1],w=c*c+v*v||1,A=fe(((u[0]-g[0])*c+(u[1]-g[1])*v)/w,0,1);return Math.hypot(u[0]-(g[0]+A*c),u[1]-(g[1]+A*v))};let l=-1;for(let h=0;h<o;h++)!r.has(h)&&(l<0||s(h)<s(l))&&(l=h);l<0&&(l=0);let p=0;for(let h=0;h<o;h++)p+=t[h][0]*t[(h+1)%o][1]-t[(h+1)%o][0]*t[h][1];p=Math.abs(p)/2;const d=t[l],f=t[(l+1)%o],y=Math.hypot(f[0]-d[0],f[1]-d[1])||1;return{poly:t,n:o,street:l,cx:i,cz:n,area:p,width:y,depth:p/y}}function cr(e,t){if(Math.max(1,e.floors|0||2)>=3)return"insula";if(e.shops)return"shop";const r=((e.seed??1)>>>3)%10;return t.area>=150&&r<2?"warehouse":t.area>=95&&t.depth>=9?"domus":"shop"}function fr(e,t,o,r=Ve(e.seed??1),i={}){const n=i.detail?1:0,u=n===1&&i.eaves!==!1,s=Ve(((e.seed??1)>>>0^2654435769)>>>0),l=Es(e),{poly:p,n:d,street:f,cx:y,cz:h}=l,g=nr.includes(e.type)?e.type:cr(e,l),m=new Set(e.shared??[]),c=Math.max(1,e.floors|0||2),v=t-fa-(e.podium??0),w=Math.max(0,e.deep??0),A=v-w,M=t+c*lo;e.front;const E=new St(r()<.125?Ta[Math.floor(r()*Ta.length)]:Ko[Math.floor(r()*Ko.length)]),q=new St(Zo[Math.floor(r()*Zo.length)]).multiplyScalar(.93+r()*.12),V=a=>({eave:a.clone().multiplyScalar(1.03),ridge:a.clone().multiplyScalar(.94)}),_=q.clone().multiplyScalar(.7),P=V(q),L=V(q.clone().multiplyScalar(.94+r()*.1)),st=ja+r()*(J0-ja),O=new St(v0).multiplyScalar(.95+r()*.1),H=(g==="warehouse"?r()<.6:g==="insula"&&r()<.15)&&!e.monument;e.monument&&E.set(Xo).lerp(new St(Ko[0]),.4);const rt=g==="warehouse"&&H?O:E,ct=H?O:E,Et=rt.clone().multiplyScalar(.76),Tt=rt.clone().multiplyScalar(.88),_t=ct.clone().multiplyScalar(.88),Rt=ct.clone().multiplyScalar(.74),X=E.clone().multiplyScalar(1.05),gt=E.clone().multiplyScalar(.86),Y=new St(p0),Ct=new St(d0),Ut=new St(g0),ut=new St(y0),W=new St(Xo);new St(ca);const D=[],at=[],bt=[],Ht=[],xt=[],It=[],tt=[],jt=[],Xt=[],Ot=[],Ft={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let Me=0,ye=0,Ae=0,he=0,ee=0,me=0;const ge=Ve(((e.seed??1)>>>0^5370206)>>>0),ze=Ve(((e.seed??1)>>>0^239589)>>>0),We=Ve(((e.seed??1)>>>0^41953)>>>0),ft=(a,b,k,R,$,N=0,T=Bt.plaster,j=null)=>{let[S,Z,it]=Array.isArray($)?$:[$,$,$],[lt,I,G]=j??[null,null,null],F=ir(jo(b,a),jo(k,a));lr(F,R)<0&&([b,k]=[k,b],[Z,it]=[it,Z],[I,G]=[G,I],F=[-F[0],-F[1],-F[2]]);const mt=Math.hypot(...F);if(!(mt<1e-9)){F=F.map(Lt=>Lt/mt);for(const[Lt,Yt,ne]of[[a,S,lt],[b,Z,I],[k,it,G]])D.push(Lt[0],Lt[1],Lt[2]),at.push(F[0],F[1],F[2]),bt.push(Yt.r,Yt.g,Yt.b),Ht.push(w>0&&Lt[1]<v-1e-4?Lt[1]-v:Math.max(0,Lt[1]-t)),xt.push(N),It.push(T),tt.push(ne?ne[0]:0,ne?ne[1]:0);Me++}},Nt=(a,b,k,R,$,N,T,j)=>{ft(a,b,k,$,N,T,j),ft(a,k,R,$,N,T,j)},x=(a,b,k,R,$)=>{const N=yn(a,b,k);ft(a,b,k,Be,[$.eave,$.eave,$.ridge],0,Bt.roof,[N.uv(a),N.uv(b),N.uv(k)]),R&&ft(a,k,R,Be,[$.eave,$.ridge,$.ridge],0,Bt.roof,[N.uv(a),N.uv(k),N.uv(R)])},C=(a,b,k)=>{k&&jt.push([a[0],a[1],a[2],b[0],b[1],b[2],k])},Q=q.clone().multiplyScalar(1.06),yt=(a,b,k,R,$=P)=>{!u||!R||H0(Ft.eave,a,b,k,$.eave,R==="eave"&&g==="domus"&&!e.back&&!e.court?Ft.antefix:null,Q)},At=(a,b,k,R,$=P)=>{if(!R)return;if(!u){C(a,b,R);return}yt(a,b,k,R,$);const N=yn(a,b,k),T=N.f.map(it=>-it),j=N.n,S=[j[1]*T[2]-j[2]*T[1],j[2]*T[0]-j[0]*T[2],j[0]*T[1]-j[1]*T[0]],Z=(it,lt,I,G)=>[it[0]+S[0]*lt+j[0]*I+T[0]*G,it[1]+S[1]*lt+j[1]*I+T[1]*G,it[2]+S[2]*lt+j[2]*I+T[2]*G];C(Z(a,0,-.155,.085),Z(b,0,-.155,.085),R)},ae=q.clone().multiplyScalar(.99),Kt=(a,b,k=mn)=>{n&&j0(Ft.imbrex,a,b,ae,k)},Pe=a=>{const b=p[a],k=p[(a+1)%d],R=Math.hypot(k[0]-b[0],k[1]-b[1]),$=(k[0]-b[0])/(R||1),N=(k[1]-b[1])/(R||1);let T=N,j=-$;return(y-(b[0]+k[0])/2)*T+(h-(b[1]+k[1])/2)*j>0&&(T=-T,j=-j),{len:R,out:[T,0,j],dir:[$,0,N],sh:o?.[a]??0,at:(Z,it,lt=0)=>[b[0]+$*Z+T*lt,it,b[1]+N*Z+j*lt]}},Dt=(a,b,k,R,$,N,T=0,j=a.sh,S=Bt.plaster)=>Nt(a.at(b,R,T),a.at(k,R,T),a.at(k,$,T),a.at(b,$,T),a.out,N,j,S),ue=(a,b,k,R,$,N,T=be,j=Bt.window)=>{const S=a.at(b,R,T),Z=a.at(k,R,T),it=a.at(k,$,T),lt=a.at(b,$,T);ft(S,Z,it,a.out,N,a.sh,j,[[0,0],[1,0],[1,1]]),ft(S,it,lt,a.out,N,a.sh,j,[[0,0],[1,1],[0,1]])},Je=a=>{const b=M-.05;if(!n){Dt(a,0,a.len,M-$e,b,Et,0,a.sh,Bt.band);return}Dt(a,0,a.len,M-$e,M-$e*.55,Tt,0,a.sh,Bt.band),Dt(a,0,a.len,M-$e*.55,b,Et,0,a.sh,Bt.band)},so=(a,b,k,R,$,N,T)=>{const j=[...new Set([R,$,...T.flatMap(F=>[F.y0,F.y1])])].filter(F=>F>=R&&F<=$).sort((F,mt)=>F-mt);let S=null;for(let F=0;F<j.length-1;F++){const mt=j[F],Lt=j[F+1];if(Lt-mt<1e-6)continue;const Yt=T.filter(vt=>vt.y0<=mt+1e-6&&vt.y1>=Lt-1e-6).sort((vt,et)=>vt.s0-et.s0);if(!Yt.length){S??=mt;continue}S!==null&&(Dt(a,b,k,S,mt,N),S=null);let ne=b;for(const vt of Yt)vt.s0>ne+1e-4&&Dt(a,ne,vt.s0,mt,Lt,N),ne=Math.max(ne,vt.s1);ne<k-1e-4&&Dt(a,ne,k,mt,Lt,N)}S!==null&&Dt(a,b,k,S,$,N);const Z=N.clone().multiplyScalar(.9),it=N.clone().multiplyScalar(.78),lt=N.clone().multiplyScalar(1.02),I=a.dir,G=[-I[0],0,-I[2]];for(const F of T){const mt=-F.depth;F.bare?ue(a,F.s0,F.s1,F.y0,F.y1,F.back,mt):Dt(a,F.s0,F.s1,F.y0,F.y1,F.back,mt,1,Bt.opening),Nt(a.at(F.s0,F.y0),a.at(F.s0,F.y0,mt),a.at(F.s0,F.y1,mt),a.at(F.s0,F.y1),I,Z,a.sh),Nt(a.at(F.s1,F.y0),a.at(F.s1,F.y0,mt),a.at(F.s1,F.y1,mt),a.at(F.s1,F.y1),G,Z,a.sh),Nt(a.at(F.s0,F.y1),a.at(F.s1,F.y1),a.at(F.s1,F.y1,mt),a.at(F.s0,F.y1,mt),[0,-1,0],it,1),Nt(a.at(F.s0,F.y0),a.at(F.s1,F.y0),a.at(F.s1,F.y0,mt),a.at(F.s0,F.y0,mt),Be,lt,a.sh);const Lt=[a.at(F.s0,F.y0,.02),a.at(F.s1,F.y0,.02),a.at(F.s1,F.y1,.02),a.at(F.s0,F.y1,.02)];for(let Yt=0;Yt<4;Yt++)C(Lt[Yt],Lt[(Yt+1)%4],F.bare?"fine":"frame");F.frame&&(Dt(a,F.s0-.12,F.s0,F.y0,F.y1,z,.012),Dt(a,F.s1,F.s1+.12,F.y0,F.y1,z,.012),Dt(a,F.s0-.12-.05,F.s1+.12+.05,F.y1,F.y1+.16,z,.012),C(a.at(F.s0-.12-.05,F.y1+.16,.012+.01),a.at(F.s1+.12+.05,F.y1+.16,.012+.01),"frame"))}},uo=(a,b,k,R,$,N,T=.95)=>{const j=fe(Math.floor(a.len/sn),1,6),S=fe(N,2,a.len-1),Z=fe(a.len/j*(R+.5),S/2+.3,a.len-S/2-.3),it=Z-S/2,lt=Z+S/2,I=t+$*lo+.25,G=.14,F=.95;if(b.push({s0:Z-.5,s1:Z+.5,y0:I+G,y1:Math.min(I+G+2,M-$e),depth:.25,back:Y}),n){for(const[mt,Lt]of G0(Ft.box,a,it,lt,I,T,F,Ut,ut))C(mt,Lt,"fine");C(a.at(it,I+G+F+.04,T),a.at(lt,I+G+F+.04,T),"side"),C(a.at(it,I-.02,T+.02),a.at(lt,I-.02,T+.02),"side")}else{Dt(a,Z-.5,Z+.5,I+G,I+G+2,Y,be,1,Bt.opening),Nt(a.at(it,I+G,0),a.at(lt,I+G,0),a.at(lt,I+G,T),a.at(it,I+G,T),Be,Ut,0,Bt.timber),Nt(a.at(it,I,0),a.at(lt,I,0),a.at(lt,I,T),a.at(it,I,T),[0,-1,0],ut,1,Bt.timber),Dt(a,it,lt,I,I+G+F,Ut,T);for(const mt of[it,lt]){const Lt=mt===it?[-1,1]:[1,-1],Yt=jo(a.at(Lt[0],0,0),a.at(0,0,0));Nt(a.at(mt,I,0),a.at(mt,I,T),a.at(mt,I+G+F,T),a.at(mt,I+G+F,0),Yt,ut,a.sh,Bt.timber),ft(a.at(mt+Lt[1]*.25,I,0),a.at(mt+Lt[1]*.25,I,T*.9),a.at(mt+Lt[1]*.25,I-.75,0),Yt,ut,1,Bt.timber)}C(a.at(it,I+G+F,T),a.at(lt,I+G+F,T),"corner"),C(a.at(it,I,T),a.at(lt,I,T),"corner"),C(a.at(it,I,T),a.at(it,I+G+F,T),"corner"),C(a.at(lt,I,T),a.at(lt,I+G+F,T),"corner")}k.push({f:$,k:R}),Ot.includes("balcony")||Ot.push("balcony")},te=Ga/2,Ce=(a,b,k,R=[],$=1,N=!1)=>{const T=fe(Math.floor(a.len/sn),1,6),j=a.len/T;let S=0;for(let Z=$;Z<c;Z++)for(let it=0;it<T&&S<b;it++){if(k&&[].concat(k).some(vt=>vt.f===Z&&vt.k===it)||r()<ar)continue;const lt=fe(j*(it+.5)+(r()-.5)*.3,te+.6,Math.max(te+.6,a.len-te-.6)),I=t+Z*lo+.8,G=s()<sr,F=s()<.6,mt=s()<.5?-1:1,Lt=[$a[Math.floor(s()*4)],$a[Math.floor(s()*4)]],Yt=G?F?[[-1,Lt[0]],[1,Lt[1]]]:[[mt,Lt[0]]]:[];if(lt-te>.3&&lt+te<a.len-.3&&!R.some(vt=>vt.s0<lt+te+.1&&vt.s1>lt-te-.1&&vt.y0<I+Io&&vt.y1>I))if(S++,ye++,Ae+=Yt.length,n){const vt=!N||u;if(R.push({s0:lt-te,s1:lt+te,y0:I,y1:I+Io,depth:Ba,back:Ct,bare:!vt,frame:vt}),N||(He(Ft.box,a,lt,I-.04,.05,Ga+.2,.08,.14,So),ee++),vt&&!Yt.length){const et=-Ba+.015;for(const Vt of[-.5,0,.5])C(a.at(lt+Vt*te,I,et),a.at(lt+Vt*te,I+Io,et),"fine")}for(const[et,Vt]of vt?Yt:[]){me++;for(const[Qt,le]of B0(Ft.box,a,lt,I,te,et,Vt,a.sh>.5?ut:Ut))C(Qt,le,"fine")}}else{ue(a,lt-te,lt+te,I,I+Io,Ct);for(const[vt,et]of N?[]:Yt)et>=90?Dt(a,lt+vt*(te+.04)+Math.min(0,vt)*.32,lt+vt*(te+.04)+Math.max(0,vt)*.32,I-.03,I+Io+.03,Ut,be,a.sh,Bt.timber):Dt(a,lt+Math.min(0,vt)*te,lt+Math.max(0,vt)*te,I,I+Io,Ut,be*1.5,a.sh,Bt.timber)}}return T},So=W.clone().lerp(E,.35).multiplyScalar(1.1),z=W.clone().lerp(E,.5).multiplyScalar(1.07),U=W.clone().multiplyScalar(1.02),B=new St(m0),J=B.clone().multiplyScalar(1.12),ot=B.clone().multiplyScalar(1.2),K=new St(1,1,1),zt={amphora:new St(1.12,2.15,3.3),dolium:new St(1.36,2.95,4.3),bowl:new St(1.39,3.3,5)},Pt=(a,b,k,R,$,N)=>{const T=ge()*Math.PI*2,j=Math.cos(T)*N,S=Math.sin(T)*N;ao(Ft[a],b.at(k,R,$),[j,0,S],[0,N,0],[-S,0,j],ze()<.7?zt[a]:K)},dt=a=>{const b=g==="insula"||g==="shop",k=Math.min(t+(g==="warehouse"?3:b?2.75:2.5),M-$e-.05),R=[],$=(g==="warehouse"||b&&r()<.22)&&k+.45<=Math.min(t+lo,M-$e)?.45:0;if(b){const S=a.len<3.4?1:fe(Math.floor((a.len-.5)/3.5),1,4),Z=a.len/S,it=e.shops?.92:g==="shop"?.6:.7;let lt=!1;for(let I=0;I<S;I++){const G=r()<it||I===S-1&&!lt,F=fe(Math.min(3,Z-.8)*(.9+r()*.1),1.1,3);if(!G||F>a.len-.5)continue;lt=!0;const mt=Z*(I+.5);R.push({s0:mt-F/2,s1:mt+F/2,kind:"taberna"})}}else if(g==="domus"){const S=Math.min(1.6,a.len-1);S>.8&&(e.shops&&a.len>=9.5&&R.push({s0:a.len*.2-1.3,s1:a.len*.2+1.3,kind:"taberna"}),R.push({s0:a.len/2-S/2,s1:a.len/2+S/2,kind:"door"}),e.shops&&a.len>=9.5&&R.push({s0:a.len*.8-1.3,s1:a.len*.8+1.3,kind:"taberna"}))}else{const S=Math.min(2.8,a.len-1.2),Z=a.len>=14?[.28,.72]:[.5];if(S>1)for(const it of Z)R.push({s0:a.len*it-S/2,s1:a.len*it+S/2,kind:"gate"})}Dt(a,0,a.len,A,t,ct);let N=0;for(const S of R){S.s0>N+.01&&Dt(a,N,S.s0,t,k,ct),N=S.s1;const Z=n===1&&S.kind==="taberna",it=Z?Va:er;if(Dt(a,S.s0,S.s1,t,k,Z?B:Y,-it,1,Bt.opening),Nt(a.at(S.s0,t),a.at(S.s0,t,-it),a.at(S.s0,k,-it),a.at(S.s0,k),a.at(1,0,0).map((I,G)=>I-a.at(0,0,0)[G]),Z?J:_t,Z?.7:a.sh,Z?Bt.opening:Bt.plaster),Nt(a.at(S.s1,t),a.at(S.s1,t,-it),a.at(S.s1,k,-it),a.at(S.s1,k),a.at(0,0,0).map((I,G)=>I-a.at(1,0,0)[G]),Z?J:_t,Z?.7:a.sh,Z?Bt.opening:Bt.plaster),Nt(a.at(S.s0,k),a.at(S.s1,k),a.at(S.s1,k,-it),a.at(S.s0,k,-it),[0,-1,0],Rt,1),Z){Nt(a.at(S.s0,t+.03),a.at(S.s1,t+.03),a.at(S.s1,t+.03,-it),a.at(S.s0,t+.03,-it),Be,ot,.5);const I=(S.s0+S.s1)/2,G=S.s1-S.s0;if(!$){for(const vt of[S.s0-.11,S.s1+.11])He(Ft.box,a,vt,(t+k)/2,.03,.22,k-t,.1,U);He(Ft.box,a,I,k+.13,.03,G+.44,.26,.12,U),he+=3;for(const vt of[S.s0-.22,S.s1+.22])C(a.at(vt,t,.09),a.at(vt,k+.26,.09),"frame");C(a.at(S.s0-.22,k+.26,.1),a.at(S.s1+.22,k+.26,.1),"frame");for(const vt of[S.s0,S.s1])C(a.at(vt,t,.02),a.at(vt,k,.02),"frame")}const F=ge()<.5?-1:1,mt=ge()<(e.shops?.92:.6),Lt=Math.min(1.7,G*.55),Yt=I+F*(G/2-Lt/2-.25),ne=-.45;if(mt&&G>=1.8){He(Ft.box,a,Yt,t+.86,ne,Lt,.07,.62,Ut);for(const vt of[-1,1])He(Ft.box,a,Yt+vt*(Lt/2-.12),t+.43,ne,.08,.8,.5,ut);if(he+=3,C(a.at(Yt-Lt/2,t+.9,ne+.32),a.at(Yt+Lt/2,t+.9,ne+.32),"fine"),u){const vt=1+Math.floor(ge()*2);for(let et=0;et<vt;et++)Pt("bowl",a,Yt+(et-(vt-1)/2)*.55,t+.9,ne,1.25+ge()*.3)}}if(u&&G>=1.8&&ze()<.75){const vt=t+1.45,et=-Va+.2,Vt=G-.4;He(Ft.box,a,I,vt,et,Vt,.06,.34,ut),he++,C(a.at(I-Vt/2,vt+.03,et+.18),a.at(I+Vt/2,vt+.03,et+.18),"fine");const Qt=Math.max(2,Math.floor(Vt/.5));for(let le=0;le<Qt;le++)ze()<.75&&Pt(ze()<.5?"bowl":"amphora",a,I-Vt/2+(le+.5)*(Vt/Qt),vt+.03,et,ze()<.5?1.2:.55)}if(u){const vt=I-F*(G/2-.4),et=1+Math.floor(ge()*2.6);for(let Vt=0;Vt<et;Vt++){const Qt=Vt===0&&ge()<.35;Pt(Qt?"dolium":"amphora",a,vt+F*Vt*(Qt?.7:.42),t+.03,-.2-.3*ge(),Qt?.85:1.1+ge()*.15)}}}if($&&S.kind!=="door"){const I=(S.s1-S.s0)*.24,G=[a.at(S.s0,k,be),a.at(S.s0+I,k+$,be),a.at(S.s1-I,k+$,be),a.at(S.s1,k,be)];Nt(G[0],G[3],G[2],G[1],a.out,Y,1);for(let F=0;F<3;F++)C(G[F],G[F+1],"corner")}else C(a.at(S.s0,k,.02),a.at(S.s1,k,.02),"corner");Xt.push({center:a.at((S.s0+S.s1)/2,(t+k)/2),normal:a.out,width:S.s1-S.s0,kind:S.kind});const lt=S.kind==="taberna"&&r()<(e.shops?.28:.12)?Ca[Math.floor(r()*Ca.length)]:null;if(lt&&We()<.35){const I=new St(lt),G=k+$+.3;Nt(a.at(S.s0-.1,G,.02),a.at(S.s1+.1,G,.02),a.at(S.s1+.1,G-.6,.8),a.at(S.s0-.1,G-.6,.8),Be,I,0,Bt.plaster),C(a.at(S.s0-.1,G-.6,.8),a.at(S.s1+.1,G-.6,.8),"side");for(const F of[S.s0-.1,S.s1+.1])C(a.at(F,G,.02),a.at(F,G-.6,.8),"fine");Ot.includes("awning")||Ot.push("awning")}}N<a.len-.01&&Dt(a,N,a.len,t,k,ct);const T=M-$e,j=k;if(b&&c>=2){const S=t+lo+.05;Dt(a,0,a.len,j,S,ct),Dt(a,0,a.len,S,S+.2,X,.1),Nt(a.at(0,S+.2),a.at(a.len,S+.2),a.at(a.len,S+.2,.1),a.at(0,S+.2,.1),Be,X,0),Nt(a.at(0,S),a.at(a.len,S),a.at(a.len,S,.1),a.at(0,S,.1),[0,-1,0],X.clone().multiplyScalar(.8),1),Dt(a,0,a.len,S-.16,S,gt,be*.5,1),C(a.at(0,S+.2,.11),a.at(a.len,S+.2,.11),n?"fine":"ridge"),C(a.at(0,S-.01,.11),a.at(a.len,S-.01,.11),"side"),Ot.push("course")}else Dt(a,0,a.len,j,T,rt===ct?ct:rt);if(Je(a),b){const S=[],Z=t+lo+.05,it=[],lt=(I,G,F,mt=.95)=>uo(a,S,it,I,G,F,mt);if(g==="insula"&&a.len>=4.5){const I=Ve(((e.seed??1)>>>0^762304)>>>0),G=r()<(e.shops?.5:.34),F=e.shops&&I()<.6,mt=fe(Math.floor(a.len/sn),1,6);let Lt=0,Yt=1;const ne=e.balcony==="big";if(ne&&lt(Math.floor((mt-1)/2),c>=4?2:1,Math.min(5,a.len-1.2),1.3),G||F){const vt=G?r:I;Lt=Math.floor(vt()*mt),Yt=c>=4&&vt()<.4?2:1;const et=2.2+vt()*1.2;ne||lt(Lt,Yt,et)}if((G||F)&&e.shops&&c>=3&&mt>=4&&I()<.65){const vt=(Lt+2+Math.floor(I()*(mt-3)))%mt,et=Yt===1?2:1,Vt=2+I()*.8;!ne&&Math.abs(vt-Lt)>=2&&lt(vt,et,Vt)}}Ce(a,24,it,S),c>=2&&so(a,0,a.len,Z,T,E,n?S:[])}else if(g==="domus"){if(c>=2)for(const S of a.len>8?[.25,.75]:[.3])ue(a,a.len*S-.28,a.len*S+.28,M-2,M-1.35,Ct)}else if(c>=2){const S=fe(Math.floor(a.len/2.6),1,6);for(let Z=0;Z<S;Z++)ue(a,a.len/S*(Z+.5)-.14,a.len/S*(Z+.5)+.14,M-1.75,M-.9,Ct)}};let nt=0;for(let a=0;a<d;a++){const b=p[a],k=p[(a+1)%d];nt+=b[0]*k[1]-k[0]*b[1]}const ht=n?[]:null,Mt=(a,b,k)=>{if(!ht)return;let R=a?a.out[0]:0,$=a?a.out[2]:0;if(a){const N=(k[1]-b[1])*Math.sign(nt),T=-(k[0]-b[0])*Math.sign(nt);N*R+T*$<=0&&(R=0,$=0)}ht.push(Ft.box.length,Ft.amphora.length,Ft.dolium.length,Ft.bowl.length,jt.length,R,$,b?b[0]:0,b?b[1]:0)};let wt=-1;if(e.balcony==="big"&&e.balcony_at&&g==="insula"){let a=1/0;for(let b=0;b<d;b++){if(b===f)continue;const k=p[b],R=p[(b+1)%d];if(Math.hypot(R[0]-k[0],R[1]-k[1])<5)continue;const N=Math.hypot((k[0]+R[0])/2-e.balcony_at[0],(k[1]+R[1])/2-e.balcony_at[1]);N<a&&(a=N,wt=b)}}const pt=(a,b,k,R)=>{const $=fe(Math.floor(a.len/sn),1,6),N=Math.min(c-1,Math.max(R+1,c>=4?2:1));N>=1&&N>R&&uo(a,b,k,Math.floor(($-1)/2),N,Math.min(5,a.len-1.2),1.3)};for(let a=0;a<d;a++){const b=Pe(a);if(Mt(b.len<.05?null:b,p[a],p[(a+1)%d]),b.len<.05)continue;if(m.has(a)){const N=e.lower?.[a];if(N===void 0||!(N<c)||g==="warehouse"||!n){Dt(b,0,b.len,A,M,rt,0,0);continue}const T=t+N*lo;Dt(b,0,b.len,A,T,rt,0,0),Je(b);const j=[],S=[];a===wt&&pt(b,j,S,N),b.len>=3&&g!=="domus"&&Ce(b,8,S,j,Math.max(1,N),a!==wt),j.length?so(b,0,b.len,T,M-$e,rt,j):Dt(b,0,b.len,T,M-$e,rt),C(b.at(0,T+.02,.02),b.at(b.len,T+.02,.02),"side");continue}if(a===f&&b.len>2.2&&!e.monument){dt(b);continue}Je(b);const k=[],R=ye,$=[];if(a===wt&&pt(b,k,$,0),g==="insula"&&b.len>=3?Ce(b,10,$,k,1,a!==wt):g==="shop"&&b.len>=3&&c>=2?Ce(b,4,null,k,1,!0):g==="domus"&&b.len>=5&&c>=2&&b.len<40&&Ce(b,fe(Math.floor(b.len/4),2,5),null,k,1,!0),n&&k.length?(Dt(b,0,b.len,A,t+lo,rt),so(b,0,b.len,t+lo,M-$e,rt,k)):Dt(b,0,b.len,A,M-$e,rt),g!=="insula"){if(e.monument&&b.len>=6){const N=fe(Math.floor(b.len/5.5),1,60),T=M-t>13?[.32,.68]:[.5];for(const j of T){const S=t+(M-$e-t)*j-1.8,Z=S+3.4;for(let it=0;it<N;it++){const lt=b.len/N*(it+.5);if(Dt(b,lt-.9,lt+.9,S,Z,Y,be,b.sh,Bt.opening),n)for(const[I,G]of[[[lt-.9,S],[lt-.9,Z]],[[lt+.9,S],[lt+.9,Z]],[[lt-.9,Z],[lt,Z+.5]],[[lt,Z+.5],[lt+.9,Z]]])C(b.at(I[0],I[1],be+.01),b.at(G[0],G[1],be+.01),"frame");else ft(b.at(lt-.9,Z,be),b.at(lt+.9,Z,be),b.at(lt,Z+.6,be),b.out,Y,1,Bt.opening)}}}else if(g==="warehouse"&&b.len>=5){const N=fe(Math.floor(b.len/3.2),1,4);for(let T=0;T<N;T++)ue(b,b.len/N*(T+.5)-.14,b.len/N*(T+.5)+.14,M-1.75,M-.9,Ct)}else if(ye===R&&b.len>=3){const N=fe(Math.floor(b.len/3.6),1,8),T=M-$e-.25;for(let j=0;j<N;j++){const S=b.len/N*(j+.5);if(!(b.len>=7&&Math.abs(S-b.len/2)<1.2)&&(ue(b,S-.26,S+.26,T-.62,T,Ct),n))for(const[Z,it]of[[[S-.26,T-.62],[S+.26,T-.62]],[[S-.26,T],[S+.26,T]]])C(b.at(Z[0],Z[1],be+.01),b.at(it[0],it[1],be+.01),"fine")}if(b.len>=7){const j=Math.min(2.1,T-.8-t);if(j>1.6&&(Dt(b,b.len/2-.55,b.len/2+.55,t,t+j,Y,be,b.sh,Bt.opening),n)){const S=[b.at(b.len/2-.55,t,be+.01),b.at(b.len/2-.55,t+j,be+.01),b.at(b.len/2+.55,t+j,be+.01),b.at(b.len/2+.55,t,be+.01)];for(let Z=0;Z<3;Z++)C(S[Z],S[Z+1],"frame")}}}}}Mt(null,null,null);const qt=p[f],Gt=p[(f+1)%d],se=Math.hypot(Gt[0]-qt[0],Gt[1]-qt[1]);if(se<.05)return xa();const oe=[(Gt[0]-qt[0])/se,(Gt[1]-qt[1])/se];let re=[-oe[1],oe[0]];(y-qt[0])*re[0]+(h-qt[1])*re[1]<0&&(re=[-re[0],-re[1]]);let ve=1/0,de=-1/0,ie=1/0,Fe=-1/0;for(const a of p){const b=a[0]*oe[0]+a[1]*oe[1],k=a[0]*re[0]+a[1]*re[1];ve=Math.min(ve,b),de=Math.max(de,b),ie=Math.min(ie,k),Fe=Math.max(Fe,k)}let $t=(a,b,k)=>[a*oe[0]+b*re[0],k,a*oe[1]+b*re[1]],Ne=de-ve,Te=Fe-ie;const No=new Set(e.tight??[]),An=new Set(e.pins??[]),Os=new Set,Eo=p.map((a,b)=>{const k=p[(b+1)%d],R=Math.hypot(k[0]-a[0],k[1]-a[1])||1,$=Math.abs(((k[0]-a[0])*oe[0]+(k[1]-a[1])*oe[1])/R);return{exp:m.has(b)?!1:b===f?"eave":"side",kind:b===f?"street":$>.7?"back":"side",tight:No.has(b),len:R}}),zn=a=>Math.hypot(p[(a+1)%d][0]-p[a][0],p[(a+1)%d][1]-p[a][1]);let po=d===4?[0,1,2,3]:null;if(d===5){const a=[0,1,2,3,4].filter(b=>zn(b)<1.2);if(a.length===1){const b=a[0],k=$=>{const N=p[($+4)%5],T=p[$],j=p[($+1)%5];return Math.abs((T[0]-N[0])*(j[1]-N[1])-(T[1]-N[1])*(j[0]-N[0]))/2},R=k(b)<=k((b+1)%5)?b:(b+1)%5;k(R)<.6&&(po=[0,1,2,3,4].filter($=>$!==R))}}const mo=po?po.map(a=>p[a]):null,_n=po?po.map((a,b)=>{const k=po[(b+1)%4];let R=a,$=-1;for(let N=a;N!==k;N=(N+1)%d)zn(N)>$&&($=zn(N),R=N);return R}):null,ma=a=>{const b=mo[(a+3)%4],k=mo[a],R=mo[(a+1)%4];return(k[0]-b[0])*(R[1]-k[1])-(k[1]-b[1])*(R[0]-k[0])},Cs=a=>{const b=mo[(a+3)%4],k=mo[a],R=mo[(a+1)%4],$=Math.hypot(k[0]-b[0],k[1]-b[1])*Math.hypot(R[0]-k[0],R[1]-k[1])||1;return Math.abs(((k[0]-b[0])*(R[0]-k[0])+(k[1]-b[1])*(R[1]-k[1]))/$)<.21},Sn=_n?_n.indexOf(f):-1,ga=!!mo&&Sn>=0&&[0,1,2,3].every(a=>ma(a)*ma(0)>1e-6&&Cs(a));let Ye={ua:!1,ub:!1,va:Eo[f].exp,vb:!1};if(ga){const a=[0,1,2,3].map(R=>mo[(Sn+R)%4]),b=(R,$)=>Math.hypot($[0]-R[0],$[1]-R[1]);Ne=(b(a[0],a[1])+b(a[3],a[2]))/2,Te=(b(a[0],a[3])+b(a[1],a[2]))/2,ve=0,de=Ne,ie=0,Fe=Te,$t=(R,$,N)=>{const T=R/Ne,j=$/Te;return[(1-T)*(1-j)*a[0][0]+T*(1-j)*a[1][0]+T*j*a[2][0]+(1-T)*j*a[3][0],N,(1-T)*(1-j)*a[0][1]+T*(1-j)*a[1][1]+T*j*a[2][1]+(1-T)*j*a[3][1]]};const k=R=>{const $=(Sn+R)%4,N=_n[$];return Eo[N].tight||An.has(po[$])||An.has(po[($+1)%4])?!1:Eo[N].exp};Ye={va:k(0),ub:k(1),vb:k(2),ua:k(3)}}const qo=a=>a?Cn:0,ya={ua:[-oe[0],0,-oe[1]],ub:[oe[0],0,oe[1]],va:[-re[0],0,-re[1]],vb:[re[0],0,re[1]]},va=(a,b,k,R)=>{const $=I=>b.some(G=>G.kind===I);R==="cross"&&b.filter(I=>I.kind==="side").length<2&&(R="gable"),R==="gable"&&!$("back")&&(R=b.some(I=>I.kind==="side"&&I.exp)?"hip":"lean"),(R==="gable"||R==="cross")&&a.some((G,F)=>{const mt=b[F],Lt=a[(F+1)%a.length];return(R==="cross"?mt.kind!=="side":mt.kind==="side")&&Math.hypot(Lt[0]-G[0],Lt[1]-G[1])>(R==="cross"?7:5.5)})&&(R="hip");const N=I=>R==="cross"?I.kind==="side":I.kind==="street"||R!=="lean"&&I.kind==="back"||R==="hip"&&I.kind==="side"&&(!!I.exp||I.len>8),T=a===p?An:Os,j=a.length,S=Math.sign(a.reduce((I,G,F)=>I+G[0]*a[(F+1)%j][1]-a[(F+1)%j][0]*G[1],0))||1,Z=I=>{const G=a[I],F=a[(I+1)%j],mt=Math.hypot(F[0]-G[0],F[1]-G[1]);return mt>=.05&&(!b[I].exp||b[I].tight)?{a:G,n:[-(F[1]-G[1])/mt*S,(F[0]-G[0])/mt*S]}:null},it=I=>{const G=a[(I+j-1)%j],F=a[I],mt=a[(I+1)%j];return((F[0]-G[0])*(mt[1]-F[1])-(F[1]-G[1])*(mt[0]-F[0]))*S>-1e-9},lt=I=>a.findIndex(G=>Math.abs(G[0]-I[0])<.001&&Math.abs(G[1]-I[1])<.001);for(const I of V0(a)){const G=I.src.map(et=>et<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:N(b[et]),over:!b[et].exp||b[et].tight?X0:N(b[et])?Cn:Z0,exp:b[et].exp});if(!G.some(et=>et.eave)){let et=-1,Vt=0;I.pts.forEach((Qt,le)=>{const Ue=I.pts[(le+1)%I.pts.length],pe=Math.hypot(Ue[0]-Qt[0],Ue[1]-Qt[1]);!G[le].cut&&pe>Vt&&(Vt=pe,et=le)}),et<0&&(et=0),G[et].eave=!0,G[et].over=G[et].exp&&!(I.src[et]>=0&&b[I.src[et]].tight)?Cn:0}const F=new Set,mt=[];I.pts.forEach((et,Vt)=>{const Qt=lt(et);if(!(Qt<0)&&(T.has(Qt)&&F.add(Vt),!!it(Qt)))for(const le of[(Qt+j-1)%j,Qt]){const Ue=Z(le);Ue&&!I.src.includes(le)&&mt.push({...Ue,edge:I.pts.length})}}),G.push({eave:!1,over:0,exp:!1,cut:!0});const Lt=K0(I.pts,G,F.size?F:null,mt),ne=Lt.eaves.length===1?Math.min(st*.85,2.4/Math.max(Lt.maxD,.1)):Math.min(st,rr/Math.max(Lt.maxD,.1)),vt=et=>[et.x,k+ne*et.d,et.z];Lt.faces.forEach((et,Vt)=>{const Qt=Vt%2?L:P,le=et.ring.length,Ue=et.ring.reduce((Jt,Se)=>Se.d>Jt.d?Se:Jt,et.ring[0]),pe=vt(Ue),kt=Jt=>Jt[0]==="P"&&et.group.includes(+Jt.slice(1));let Zt=null,ce=0;for(let Jt=0;Jt<le;Jt++){const Se=et.ring[Jt],go=et.ring[(Jt+1)%le],we=Math.hypot(go.x-Se.x,go.z-Se.z);kt(Se.label)&&we>ce&&(ce=we,Zt=[vt(Se),vt(go)])}if(!Zt){const Jt=I.pts[et.edge],Se=I.pts[(et.edge+1)%I.pts.length];Zt=[[Jt[0],k,Jt[1]],[Se[0],k,Se[1]]]}const _e=yn(Zt[0],Zt[1],pe),Ie=Math.max(Ue.d,.1),Ke=Jt=>Qt.eave.clone().lerp(Qt.ridge,fe(Jt.d/Ie,0,1)),qe=et.ring.map(vt),wo=et.ring.map(Ke),Do=qe.map(Jt=>_e.uv(Jt));for(let Jt=1;Jt<le-1;Jt++)ft(qe[0],qe[Jt],qe[Jt+1],Be,[wo[0],wo[Jt],wo[Jt+1]],0,Bt.roof,[Do[0],Do[Jt],Do[Jt+1]]);for(let Jt=0;Jt<le;Jt++){const Se=et.ring[Jt],go=et.ring[(Jt+1)%le],we=qe[Jt],ke=qe[(Jt+1)%le];if(!(Math.hypot(go.x-Se.x,go.z-Se.z)<.02)){if(Se.label[0]==="P"){const De=G[+Se.label.slice(1)];if(!De.exp){n&&!De.cut&&!kt(Se.label)&&!De.eave&&Math.abs(we[1]-ke[1])>.3&&C(we,ke,"ridge");continue}if(kt(Se.label))At(we,ke,pe,De.exp,Qt);else if(!De.eave)if(Kt(we,ke),n){const ro=(we[0]+ke[0])/2-pe[0],$o=(we[2]+ke[2])/2-pe[2];let io=ke[2]-we[2],Fo=-(ke[0]-we[0]);const Ds=Math.hypot(io,Fo)||1;io*ro+Fo*$o<0&&(io=-io,Fo=-Fo);const an=mn*1.05/Ds;C([we[0]+io*an,we[1]-.03,we[2]+Fo*an],[ke[0]+io*an,ke[1]-.03,ke[2]+Fo*an],"side")}else C(we,ke,"side")}else if(+Se.label.slice(1)>et.edge){const De=Math.abs(we[1]-ke[1])<.05,ro=n&&De?Wn*.8:0;C([we[0],we[1]+ro,we[2]],[ke[0],ke[1]+ro,ke[2]],"ridge"),Kt(we,ke,De?Wn:mn)}}}}),I.pts.forEach((et,Vt)=>{if(G[Vt].eave)return;const Qt=I.pts[(Vt+1)%I.pts.length],le=Q0(I.pts,Vt,Lt),Ue=[Qt[1]-et[1],0,-(Qt[0]-et[0])],pe=G[Vt].cut?_:rt;for(let kt=0;kt<le.length-1;kt++){const Zt=le[kt],ce=le[kt+1],_e=[et[0]+(Qt[0]-et[0])*Zt.t,k-.06,et[1]+(Qt[1]-et[1])*Zt.t],Ie=[et[0]+(Qt[0]-et[0])*ce.t,k-.06,et[1]+(Qt[1]-et[1])*ce.t];(Zt.d>1e-4||ce.d>1e-4)&&(ft(_e,Ie,[_e[0],k+ne*Zt.d,_e[2]],Ue,pe,0),ft(Ie,[Ie[0],k+ne*ce.d,Ie[2]],[_e[0],k+ne*Zt.d,_e[2]],Ue,pe,0))}})}},Ns=(a,b,k,R,$,N)=>{const T=$/2,j=[[-T,-T],[T,-T],[T,T],[-T,T]];for(let S=0;S<4;S++){const[Z,it]=[j[S],j[(S+1)%4]],lt=jo($t(a+(Z[0]+it[0])/2,b+(Z[1]+it[1])/2,0),$t(a,b,0));Nt($t(a+Z[0],b+Z[1],k),$t(a+it[0],b+it[1],k),$t(a+it[0],b+it[1],R),$t(a+Z[0],b+Z[1],R),lt,N,.25),n&&C($t(a+Z[0]*1.04,b+Z[1]*1.04,k),$t(a+Z[0]*1.04,b+Z[1]*1.04,R-.3),"fine")}},qs=(a,b,k,R)=>{const $=R>k*3.2;r(),r();const N=Ve(Math.floor(Math.abs(a)*977+Math.abs(b)*131+k*7919)+17),T=N()*6.283,j=$?R:2*k,S=$t(a,b,t-.05);ao(Ft[$?"smallTree":N()<.5?"bushA":"bushB"],S,[Math.cos(T)*j,0,Math.sin(T)*j],[0,R,0],[-Math.sin(T)*j,0,Math.cos(T)*j],{r:1,g:1,b:1})},En=(a,b,k,R,$,N)=>{const T={ua:k.ua-(R.ua?$:0),ub:k.ub+(R.ub?$:0),va:k.va-(R.va?$:0),vb:k.vb+(R.vb?$:0)},j={ua:R.ua?T.ua:(a.ua+k.ua)/2,ub:R.ub?T.ub:(a.ub+k.ub)/2,va:R.va?T.va:(a.va+k.va)/2,vb:R.vb?T.vb:(a.vb+k.vb)/2},S={ua:k.ua+.25,ub:k.ub-.25,va:k.va+.25,vb:k.vb-.25},Z=Math.min(j.ua-a.ua,a.ub-j.ub,j.va-a.va,a.vb-j.vb),it=fe(st*Z,.35,2.4),lt=it/Math.max(Z,.1),I=M+it,G=Math.max(S.ua-j.ua,j.ub-S.ub,S.va-j.va,j.vb-S.vb),F=Math.max(I-st*G,M-.5),mt=kt=>[[kt.ua,kt.va],[kt.ub,kt.va],[kt.ub,kt.vb],[kt.ua,kt.vb]],Lt=["va","ub","vb","ua"],Yt=mt(j),ne=mt(S),vt=mt(a),et=mt(T),Vt=mt(k),Qt=Yt.map(([kt,Zt])=>$t(kt,Zt,I)),le=ne.map(([kt,Zt])=>$t(kt,Zt,F)),Ue=$t((k.ua+k.ub)/2,(k.va+k.vb)/2,0);for(let kt=0;kt<4;kt++){const Zt=(kt+1)%4,ce=Lt[kt],_e=b[ce],Ie=ke=>{const[De,ro]=vt[ke];return $t(De+(De===a.ua?-qo(b.ua):qo(b.ub)),ro+(ro===a.va?-qo(b.va):qo(b.vb)),M-lt*qo(_e))},Ke=Ie(kt),qe=Ie(Zt);x(Ke,qe,Qt[Zt],Qt[kt],kt%2?L:P),x(le[Zt],le[kt],Qt[kt],Qt[Zt],kt%2?P:L),C(Qt[kt],Qt[Zt],"ridge"),At(Ke,qe,Qt[kt],_e,kt%2?L:P),At(le[Zt],le[kt],Qt[kt],"side",kt%2?P:L),Kt(Qt[kt],Qt[Zt],Wn),Kt(Ke,Qt[kt]);const wo=Math.abs((ce[0]==="u",T[ce]-j[ce])),Do=Math.abs(S[ce]-j[ce])||1,Jt=I-(I-F)*fe(wo/Do,0,1),Se=$t(et[kt][0],et[kt][1],A),go=$t(et[Zt][0],et[Zt][1],A),we=jo(Ue,$t((et[kt][0]+et[Zt][0])/2,(et[kt][1]+et[Zt][1])/2,0));if(Nt(Se,go,$t(et[Zt][0],et[Zt][1],Jt),$t(et[kt][0],et[kt][1],Jt),we,R[ce]?N.walk??N.wall:N.wall,R[ce]?.9:.5),R[ce]){const ke=Math.hypot(Vt[Zt][0]-Vt[kt][0],Vt[Zt][1]-Vt[kt][1]),De=fe(Math.round(ke/N.spacing),1,N.maxGaps),ro=R[Lt[Zt]]?De-1:De;for(let $o=0;$o<=ro;$o++){const io=$o/De;Ns(Vt[kt][0]+(Vt[Zt][0]-Vt[kt][0])*io,Vt[kt][1]+(Vt[Zt][1]-Vt[kt][1])*io,t,F-.04,N.colSize,W)}}}Nt($t(T.ua,T.va,t+.04),$t(T.ub,T.va,t+.04),$t(T.ub,T.vb,t+.04),$t(T.ua,T.vb,t+.04),Be,N.floor,.35);const pe=N.inset;if(N.fill&&N.garden){const kt=(k.ua+k.ub)/2,Zt=(k.va+k.vb)/2,ce=[[k.ua+pe,k.va+pe],[k.ub-pe,k.va+pe],[k.ub-pe,k.vb-pe],[k.ua+pe,k.vb-pe]],_e=ce.map(([Ke,qe])=>$t(Ke,qe,t+.1)),Ie=ce.map(([Ke,qe])=>[Ke-kt,qe-Zt]);ft(_e[0],_e[1],_e[2],Be,N.fill,.15,Bt.garden,[Ie[0],Ie[1],Ie[2]]),ft(_e[0],_e[2],_e[3],Be,N.fill,.15,Bt.garden,[Ie[0],Ie[2],Ie[3]])}else N.fill&&Nt($t(k.ua+pe,k.va+pe,t+.1),$t(k.ub-pe,k.va+pe,t+.1),$t(k.ub-pe,k.vb-pe,t+.1),$t(k.ua+pe,k.vb-pe,t+.1),Be,N.fill,.15);if(N.shrubs){r();const kt=k.ub-k.ua,Zt=k.vb-k.va;for(let ce=0;ce<N.shrubs;ce++){const _e=Math.min(.9+r()*.6,Math.min(kt,Zt)*.4),Ie=ce===0?(M-t)*(.85+r()*.4)*(N.tall?1.7:1):_e*(2+r())*(N.tall?1.3:1),Ke=N.shrubs>4,qe=k.ua+kt*(Ke?.12+.76*r():.3+.4*r()),wo=k.va+Zt*(Ke?.12+.76*r():.28+.44*(N.shrubs>1?ce/(N.shrubs-1):.5));(n||ce<2)&&qs(qe,wo,_e,Ie)}}},Fn=new St(wn),In=E.clone().multiplyScalar(.93),wa=(a,b)=>{const k=a.ub-a.ua,R=a.vb-a.va,$=fe(Math.min(k,R)*.3,2,3.4),N=k>=R?$*1.3:$,T=k>=R?$:$*1.3,j=(a.ua+a.ub)/2,S=(a.va+a.vb)/2;En(a,b,{ua:j-N/2,ub:j+N/2,va:S-T/2,vb:S+T/2},{},0,{wall:In,floor:Fn,fill:new St(b0),inset:.45,shrubs:0}),Ot.push("atrium")},Pn=(a,b)=>{const k=Math.min(a.ub-a.ua,a.vb-a.va),R=e.court==="peristyle"&&k>=16,$=R?fe(k*.16,3,3.8):e.court==="peristyle"?fe(k*.3,2.2,4.2):fe(k*.28,2.4,4.2),N=fe($-1.3,1,R?2.3:1.9),T=Math.max(0,(a.ub-a.ua-2*$)*(a.vb-a.va-2*$));En(a,b,{ua:a.ua+$,ub:a.ub-$,va:a.va+$,vb:a.vb-$},{ua:!0,ub:!0,va:!0,vb:!0},N,{wall:In,walk:E.clone().multiplyScalar(.78),floor:Fn,fill:new St(As),garden:!0,inset:.35,shrubs:R?fe(Math.round(3+T/22),4,10):e.court==="peristyle"?fe(Math.round(2+T/22),4,7):4,spacing:R?2.4:2.6,maxGaps:R?9:e.court==="peristyle"?12:4,colSize:R?.48:.42,tall:e.court==="peristyle"}),Ot.push("peristyle")},on={ua:ve,ub:de,va:ie,vb:Fe},ba=Eo.some(a=>a.kind==="side"&&a.exp),nn=ga&&l.area>=.8*Ne*Te;if(g==="domus"){const a=Math.min(Ne,Te);if(e.court==="peristyle"&&nn&&a>=8)Pn(on,Ye);else if(a<7.5||!nn)va(p,Eo,M,e.roof==="lean"&&Te<=10?"lean":ba&&e.roof==="hip"?"hip":"gable");else if(Te>=17&&Ne>=8){const b=ie+fe(Ne,7.5,Te*.45);wa({ua:ve,ub:de,va:ie,vb:b},{...Ye,vb:!1}),Pn({ua:ve,ub:de,va:b,vb:Fe},{...Ye,va:!1})}else Te>=11&&a>=8.5?Pn(on,Ye):wa(on,Ye)}else if(g==="insula"&&nn&&l.area>or&&Math.min(Ne,Te)>=11){const a=fe(Math.min(Ne,Te)*.27,3,5);En(on,Ye,{ua:ve+a,ub:de-a,va:ie+a,vb:Fe-a},{vb:!0},Math.min(1.6,a-1.4),{wall:In,floor:Fn,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),Ot.push("court")}else{let a=p,b=Eo,k=Ne;if(g==="insula"&&Ne>=9.5&&r()<.14&&nn){const $=r()<.5,N=Ne*(.3+r()*.12),T=M-.85,j=$?ve+N:de-N,S=$?{ua:ve,ub:j,va:ie,vb:Fe}:{ua:j,ub:de,va:ie,vb:Fe};Nt($t(S.ua,S.va,T),$t(S.ub,S.va,T),$t(S.ub,S.vb,T),$t(S.ua,S.vb,T),Be,new St(w0),.2),Nt($t(j,ie,T),$t(j,Fe,T),$t(j,Fe,M),$t(j,ie,M),$?ya.ua:ya.ub,rt,0);for(const I of["va","vb",$?"ua":"ub"]){if(!Ye[I])continue;const[G,F]=I==="va"?[$t(S.ua,ie,M),$t(S.ub,ie,M)]:I==="vb"?[$t(S.ua,Fe,M),$t(S.ub,Fe,M)]:[$t(S[I],ie,M),$t(S[I],Fe,M)];C(G,F,Ye[I])}const Z=$?{ua:j,ub:de,va:ie,vb:Fe}:{ua:ve,ub:j,va:ie,vb:Fe},it=$?{...Ye,ua:"side"}:{...Ye,ub:"side"},lt=(I,G)=>{const F=$t(I,G,0);return[F[0],F[2]]};a=[lt(Z.ua,Z.va),lt(Z.ub,Z.va),lt(Z.ub,Z.vb),lt(Z.ua,Z.vb)],b=[{exp:it.va,kind:"street"},{exp:it.ub,kind:"side"},{exp:it.vb,kind:"back"},{exp:it.ua,kind:"side"}],k=Z.ub-Z.ua,Ot.push("terrace")}const R=e.roof==="lean"&&Te<=10&&!Ot.includes("terrace")?"lean":g==="warehouse"?k>=Te?"gable":"cross":e.roof==="hip"&&ba?"hip":e.roof==="hip"&&Te>k*1.3&&r()<.5?"cross":"gable";va(a,b,M,R)}for(let a=0;a<d;a++){const b=m.has(a),k=m.has((a+d-1)%d);if(b&&k||(b||k)&&!n)continue;const R=p[a];jt.push([R[0],t,R[1],R[0],M-$e,R[1],b||k?"side":"corner"])}return xa();function xa(){return{positions:new Float32Array(D),normals:new Float32Array(at),colors:new Float32Array(bt),heights:new Float32Array(Ht),shades:new Float32Array(xt),mats:new Float32Array(It),ruvs:new Float32Array(tt),pieces:Ft,sides:ht,windows:ye,shutters:Ae,fittings:he,sills:ee,leaves:me,edges:jt,triangles:Me,type:g,openings:Xt,features:Ot}}}const hr=`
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
}`,ur=`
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
}`;function Fs(e,t){const o=e instanceof Float32Array?e:Float32Array.from(e.flat()),r=Math.floor(o.length/7),i=new $s;i.setAttribute("position",new Wt(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),i.setIndex([0,1,2,0,2,3]);const n=new Hs(o,7);return i.setAttribute("aStart",new Tn(n,3,0)),i.setAttribute("aEnd",new Tn(n,3,3)),i.setAttribute("aWeight",new Tn(n,1,6)),t&&i.setAttribute("aHid",new bs(t,1)),i.instanceCount=r,i}function Wo(e,t=ho(),o={}){const r=new Co({uniforms:{...t,uInk:{value:new St(Ge)},uOpacity:{value:o.opacity??.85},uDepthBias:{value:o.depthBias??.003}},vertexShader:hr,fragmentShader:ur,transparent:!0,depthTest:!0,depthWrite:!1,side:tn});o.hids&&(r.defines={HIDE_NEAR:""});const i=new to(Fs(e,o.hids),r);return i.frustumCulled=!1,i.renderOrder=2,i}const dr=14;function pr(){const e=[],t=[],o=[],r=[],i=[];let n=0;const u=(f,y,h,g,m,c)=>{const v=[y[0]-f[0],y[1]-f[1],y[2]-f[2]],w=[h[0]-f[0],h[1]-f[1],h[2]-f[2]];let A=[v[1]*w[2]-v[2]*w[1],v[2]*w[0]-v[0]*w[2],v[0]*w[1]-v[1]*w[0]];A[0]*c[0]+A[1]*c[1]+A[2]*c[2]<0&&([y,h]=[h,y],A=A.map(E=>-E));const M=Math.hypot(...A)||1;for(const E of[f,y,h])e.push(...E),t.push(A[0]/M,A[1]/M,A[2]/M),o.push(g.r,g.g,g.b),r.push(E[1]*dr),i.push(m);n++};return{tri:u,band:(f,y,h,g)=>{const m=f.length;for(let c=0;c<m;c++){const v=(c+1)%m,w=[(f[c][0]+y[v][0])/2,0,(f[c][2]+y[v][2])/2];u(f[c],f[v],y[v],h,g,w),u(f[c],y[v],y[c],h,g,w)}},ring:(f,y,h,g,m,c)=>Array.from({length:f},(v,w)=>{const A=g+w/f*Math.PI*2,M=y*(1+(c()-.5)*m);return[Math.cos(A)*M,h,Math.sin(A)*M]}),fan:(f,y,h,g)=>{const m=f.length;for(let c=0;c<m;c++)u(f[c],f[(c+1)%m],y,h,g,[y[0]-f[c][0],y[1]-f[c][1],y[2]-f[c][2]])},finish:()=>{const f=new Xe;return f.setAttribute("position",new Wt(new Float32Array(e),3)),f.setAttribute("normal",new Wt(new Float32Array(t),3)),f.setAttribute("color",new Wt(new Float32Array(o),3)),f.setAttribute("height",new Wt(new Float32Array(r),1)),f.setAttribute("vid",new Wt(new Float32Array(i),1)),{geometry:f,triangles:n}},count:()=>n}}function mr(e,t,o){const r=Ve(1e3+o*77+(t==="pine"?0:500)),i=new St(Xn[o%Xn.length]),n=i.clone().multiplyScalar(1.08),u=new St(ca);if(t==="pine"){const s=[.34,.42,.29][o%3],l=[.74,.7,.8][o%3],p=e.ring(5,.035,0,0,0,r),d=e.ring(5,.022,l,0,0,r);e.band(p,d,u,o);const f=e.ring(8,s*.55,l+.01,.2,.25,r),y=e.ring(8,s,l+.07,.2,.3,r),h=e.ring(8,s*.62,l+.12+o*.01,.2,.25,r);e.fan(f,[0,l-.03,0],i,o),e.band(f,y,i,o),e.band(y,h,n,o),e.fan(h,[0,l+.15+o*.01,0],n,o)}else{const s=[.07,.085,.06][o%3],l=[.5,.85,1,.7,.3],p=[.03,.2,.45,.72,.9],d=l.map((f,y)=>e.ring(6,s*f*(1+(o-1)*.06),p[y],y*.3+o,.18,r));e.fan(d[0],[0,0,0],u,o);for(let f=0;f<d.length-1;f++)e.band(d[f],d[f+1],f<1?u:i,o);e.fan(d[d.length-1],[0,1,0],n,o)}}function gr(e,t){const o=pr(),r=Number.isInteger(t)?[t]:[0,1,2];for(const u of r)mr(o,e,u);const{geometry:i,triangles:n}=o.finish();return r.length===1&&i.deleteAttribute("vid"),{geometry:i,triangles:n/r.length}}function yr(e,t=ho()){const o=Oo(t),r=[];let i=0;for(const[n,u]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const s=e.filter(c=>(c.species==="cypress"?"cypress":"pine")===n&&(c.variant??0)%3===u);if(!s.length)continue;const{geometry:l,triangles:p}=gr(n,u),d=new ws(l,o,s.length),f=new oo,y=new js,h=new je,g=new je,m=new je(0,1,0);s.forEach((c,v)=>{const w=Math.max(1,c.height_m||10);y.setFromAxisAngle(m,c.rot??v*2.399963),f.compose(g.set(c.x,c.y,c.z),y,h.set(w,w,w)),d.setMatrixAt(v,f)}),d.instanceMatrix.needsUpdate=!0,d.frustumCulled=!1,d.name=`trees-${n}-${u}`,r.push(d),i+=p*s.length}return{meshes:r,triangles:i}}const Re={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},Yo={pine:0,cypress:1,bush:2,bark:3},vr=`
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
}`,wr=`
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
}`;function br(e=ho(),t=.17){const o=z0.flat().map(r=>new St(r));return new Co({uniforms:{...e,uRamp:{value:o},uInk:{value:new St(_0)},uPaper:{value:new St(kn)}},defines:{PUSH:t.toFixed(3)},vertexShader:vr,fragmentShader:wr,side:tn,transparent:!0,depthWrite:!0,depthTest:!0})}const xe=(e,t,o=1)=>[e[0]+t[0]*o,e[1]+t[1]*o,e[2]+t[2]*o],aa=(e,t,o)=>e.map((r,i)=>r+(t[i]-r)*o),Le=e=>{const t=Math.hypot(...e)||1;return e.map(o=>o/t)};function ha(e,t){return o=>{let r=0;for(const{c:i,r:n}of e){const u=Math.hypot((o[0]-i[0])/n[0],(o[1]-i[1])/n[1],(o[2]-i[2])/n[2]);r+=Math.exp(-(u-1)*Math.min(n[0],n[1],n[2])/t)}return-Math.log(Math.max(r,1e-300))*t}}function Nn(e,t,o,r){let i=0,n=r;if(e(xe(t,o,n))<0)return xe(t,o,n);const u=24;for(let s=u-1;s>=0;s--){const l=r*s/u;if(e(xe(t,o,l))<0){i=l;break}n=l}for(let s=0;s<10;s++){const l=(i+n)/2;e(xe(t,o,l))<0?i=l:n=l}return xe(t,o,(i+n)/2)}const Ka=(e,t,o=.004)=>Le([0,1,2].map(r=>{const i=[...t],n=[...t];return i[r]+=o,n[r]-=o,e(i)-e(n)}));function ua(){const e=Object.fromEntries(Object.values(Re).map(s=>[s,{pos:[],nor:[],card:[],tone:[],idx:[]}])),t=(s,l,p,d,f)=>(s.pos.push(...l),s.nor.push(...p),s.card.push(...d),s.tone.push(...f),s.pos.length/3-1);return{card:(s,l,p,d,f,y,h)=>{const g=e[s],m=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([c,v])=>t(g,l,p,[c,v,d,s],[f,y,h]));g.idx.push(m[0],m[1],m[2],m[0],m[2],m[3])},limb:(s,l,p)=>{for(const d of[Re.limbInk,Re.limb]){const f=e[d];let y=0,h=null;s.forEach(({p:g,r:m},c)=>{c&&(y+=Math.hypot(...xe(g,s[c-1].p,-1)));const v=Le(xe(s[Math.min(c+1,s.length-1)].p,s[Math.max(c-1,0)].p,-1)),w=[-1,1].map(A=>t(f,g,v,[A,y*40,m,d],[l,p,Yo.bark]));h&&f.idx.push(h[0],h[1],w[1],h[0],w[1],w[0]),h=w})}},twig:(s,l)=>{const p=e[Re.twig];let d=null;s.forEach(({p:f,r:y},h)=>{const g=Le(xe(s[Math.min(h+1,s.length-1)].p,s[Math.max(h-1,0)].p,-1)),m=[-1,1].map(c=>t(p,f,g,[c,0,y,Re.twig],[1-h/(s.length-1),l,Yo.bark]));d&&p.idx.push(d[0],d[1],m[1],d[0],m[1],m[0]),d=m})},body:(s,l,p,d)=>{const f=e[Re.body],y=s.map(({p:h,n:g})=>t(f,h,g,[0,0,.01,Re.body],[p(h,g),0,d]));for(const h of l)f.idx.push(y[h[0]],y[h[1]],y[h[2]])},finish:()=>{const s=[Re.limbInk,Re.ink,Re.limb,Re.body,Re.wash,Re.twig,Re.mark].map(y=>e[y]),l=new Xe,p=y=>new Float32Array(s.flatMap(h=>h[y]));l.setAttribute("position",new Wt(p("pos"),3)),l.setAttribute("normal",new Wt(p("nor"),3)),l.setAttribute("aCard",new Wt(p("card"),4)),l.setAttribute("aTone",new Wt(p("tone"),3));const d=[];let f=0;for(const y of s){for(const h of y.idx)d.push(f+h);f+=y.pos.length/3}return l.setIndex(d),l.userData.triangles=d.length/3,l.userData.height=1,l}}}function da(e,t,o){const[r,i]=t.net,n=[],u=[],s=t.flat??1;for(let d=0;d<=r;d++)for(let f=0;f<i;f++){const y=d/r,h=f/i*6.283,g=Math.cos(y*Math.PI),m=Math.sin(y*Math.PI)*s+1e-4,c=t.axis?Nn(t.field,[0,t.axis[1]+(t.axis[0]-t.axis[1])*y,0],[Math.cos(h),0,Math.sin(h)],.2):Nn(t.field,t.centre,Le([Math.cos(h)*m,g,Math.sin(h)*m]),t.reach),v=Ka(t.field,c);if(n.push({p:xe(c,v,-(t.inset??.75)*t.size),n:v}),d){const w=(d-1)*i,A=d*i,M=(f+1)%i;u.push([w+f,A+f,A+M],[w+f,A+M,w+M])}}e.body(n,u,t.tone,t.species);const l=t.tries??5e3,p=[];for(let d=0;d<l;d++){const f=1-2*o(),y=o()*6.283,h=Math.sqrt(1-f*f),g=t.axis?Le([Math.cos(y),.25,Math.sin(y)]):Le([Math.cos(y)*h*(t.flat??1),f,Math.sin(y)*h*(t.flat??1)]),m=Nn(t.field,t.axis?[0,t.axis[0]+(t.axis[1]-t.axis[0])*(d?o():1),0]:t.centre,g,t.axis?.2:t.reach),c=t.size*(.65+.8*o()*o()+.15*o())*(t.taper?t.taper(m):1);if(p.some(w=>Math.hypot(w.p[0]-m[0],w.p[1]-m[1],w.p[2]-m[2])<(w.r+c)*.5*t.gap))continue;const v=Ka(t.field,m);p.push({p:xe(m,v,-(t.sink??0)),r:c,n:v,seed:o()})}for(const d of p){const f=t.tone(d.p,d.n);e.card(Re.ink,d.p,d.n,d.r,f,d.seed,t.species),e.card(Re.wash,d.p,d.n,d.r,f,d.seed,t.species)}if(t.marks)for(const d of p){const f=t.tone(d.p,d.n);o()>t.marks(f,d.p)||e.card(Re.mark,xe(d.p,[o()-.5,o()-.5,o()-.5],d.r),d.n,d.r*(.25+.4*o()),f,o(),t.species)}return p.length}const Qa=(e,t,o,r,i,n)=>Array.from({length:n+1},(u,s)=>{const l=s/n;return{p:[0,1,2].map(p=>(1-l)*(1-l)*e[p]+2*(1-l)*l*t[p]+l*l*o[p]),r:r+(i-r)*l}}),Za=(e,t,o)=>{const r=Math.cos(o),i=Math.sin(o),n=(t[0]*e[0]+t[1]*e[1]+t[2]*e[2])*(1-r);return[e[0]*r+(t[1]*e[2]-t[2]*e[1])*i+t[0]*n,e[1]*r+(t[2]*e[0]-t[0]*e[2])*i+t[1]*n,e[2]*r+(t[0]*e[1]-t[1]*e[0])*i+t[2]*n]},rn=(e,t)=>[Math.cos(e)*Math.cos(t),Math.sin(t),Math.sin(e)*Math.cos(t)];function ln(e,t,o,r,i,n,u=[0,0,0]){const s=.36*Math.hypot(...xe(o,e,-1)),l=xe(e,t,s),p=xe(o,r,-s);return{r0:i,r1:n,at:d=>{const f=1-d,y=Math.sin(d*6.283)*(1-.4*d);return[0,1,2].map(h=>f*f*f*e[h]+3*f*f*d*l[h]+3*f*d*d*p[h]+d*d*d*o[h]+y*u[h])},along:d=>{const f=1-d;return Le([0,1,2].map(y=>f*f*(l[y]-e[y])+2*f*d*(p[y]-l[y])+d*d*(o[y]-p[y])))},r:d=>i+(n-i)*d}}const qn=(e,t)=>Array.from({length:t+1},(o,r)=>({p:e.at(r/t),r:e.r(r/t)}));function xr({R:e,lean:t,foot:o,inside:r,seed:i,rnd:n}){const u=[],s=m=>1+m*(2*n()-1),l=m=>{const c=n()*6.283;return[Math.cos(c)*m,.6*(n()-.5)*m,Math.sin(c)*m]},p=(m,c,v,w)=>{const A={order:m,from:c,t:v,wood:w};return u.push(A),A},d=n()*6.283,f=i%2===1,y=f?[d,d+Math.PI]:[d];for(const[m,c]of y.entries()){const v=[t+Math.cos(c)*e*(f?.36:.16),.775,Math.sin(c)*e*(f?.36:.16)],w=f?[Math.cos(c)*.045,-.03,Math.sin(c)*.045]:[0,-.03,0],A=p(0,null,0,ln(w,rn(c+2.2,1.45),v,rn(c,1),f?.0225:.028,.0075,l(.022))),M=f?4:6;let E=c+(f?.5*(n()-.5):n()*6.283);for(let q=0;q<M;q++){const V=q/(M-1),_=.64+.025*m+(f?.23:.24)*V+.014*n(),P=A.wood.at(_),L=Math.sqrt(1-V),st=e*(.42+.36*L)*s(.08),O=[t+Math.cos(E)*st+(f?P[0]-t:0)*.55,0,Math.sin(E)*st+(f?P[2]:0)*.55],H=Math.hypot(O[0]-t,O[2]),rt=Math.min(1,e*.8/H);O[0]=t+(O[0]-t)*rt,O[2]*=rt,O[1]=o(O[0],O[2])-.004;const ct=Math.atan2(O[2]-P[2],O[0]-P[0]),Et=A.wood.r(_),Tt=p(1,A,_,ln(P,rn(ct+.5*(n()-.5),.72+.25*V),O,rn(ct+.5*(n()-.5),.15+.35*V),Et*(.86-.12*V),.0042,l(.02*Math.hypot(...xe(O,P,-1)))));h(Tt,q<2?5:4),E+=2.44*s(.12)}h(A,3,.9)}function h(m,c,v=.4){let w=n()<.5?-1:1;for(let A=0;A<c;A++,w=-w){const M=v+(.97-v)*(A+.25*n())/(c-.4),E=m.wood.at(M),q=m.wood.along(M),V=Le(Za([q[0],0,q[2]],[0,1,0],w*.72*s(.2))),_=e*(.34-.14*M)*s(.18),P=xe(E,V,_);P[1]=o(P[0],P[2])+.012;const L=Le([V[0],.55,V[2]]),st=r(P),O=p(2,m,M,ln(E,Le(aa(q,L,.55)),st,Le(xe(Le(xe(st,E,-1)),[0,.35,0])),Math.min(m.wood.r(M)*.72,.0075),.002));g(O,4)}}function g(m,c,v=.38){let w=n()<.5?-1:1;for(let A=0;A<c;A++,w=-w){const M=v+(1-v)*A/(c-.6),E=m.wood.at(M),q=m.wood.along(M),V=Le(Za([q[0],0,q[2]],[0,1,0],w*.6*s(.3))),_=r(xe(E,[V[0],1*s(.3),V[2]],.062*s(.3)));p(3,m,M,ln(E,Le(aa(q,Le(xe(_,E,-1)),.6)),_,Le(xe(Le(xe(_,E,-1)),[0,.3,0])),Math.min(m.wood.r(M)*.7,.0018),6e-4))}}return u}function Mr(e=0,t=0){const o=t>0,r=t>1,i=Ve(4242+e*101),n=ua(),u=.44+.04*i(),s=.8,l=.03*(i()-.5),p=[{c:[l,s,0],r:[u*.72,.07,u*.72]}],d=8,f=i()*6.283;for(let _=0;_<d;_++){const P=f+(_+.35*(i()-.5))/d*6.283,L=u*(.58+.12*i());p.push({c:[l+Math.cos(P)*L,s-.018-.025*i(),Math.sin(P)*L],r:[u*.33,.04+.018*i(),u*.33]})}for(let _=0;_<4;_++){const P=f+_*1.7+i(),L=u*.38*i();p.push({c:[l+Math.cos(P)*L,s+.056,Math.sin(P)*L],r:[u*.32,.052,u*.34]})}const y=ha(p,.014),h=[l,s+.02,0],g=(_,P)=>s-.012-.062*Math.pow(Math.hypot(_-l,P)/u,2),m=_=>g(_[0],_[2])+.012*Math.sin(_[0]*23+e)*Math.sin(_[2]*21+2*e)-_[1],c=_=>{const P=y(_),L=m(_),st=Math.max(0,.03-Math.abs(P-L))/.03;return Math.max(P,L)+st*st*.0075},v=_=>Math.sin(_[0]*15+e*2+3*_[2])*Math.sin(_[2]*13+e+4*_[1])+.6*Math.sin(_[0]*31+1)*Math.sin(_[2]*34+9*_[1]+e);da(n,{field:c,centre:h,reach:.6,size:r?.095:o?.044:.031,sink:r?.03:o?.012:0,gap:r?1.2:o?1.05:.95,net:r?[4,8]:o?[6,10]:[10,20],tone:(_,P)=>{const L=Math.max(0,(_[1]-g(_[0],_[2])+.02)/(s+.15-g(_[0],_[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(L,.8)+.08*P[1]+.17*v(_)))},species:Yo.pine,tries:r?500:o?1500:5e3,flat:3,marks:o?null:_=>.3-.2*_},i);const A=_=>{let P=[_[0],Math.min(_[1],s+.055),_[2]];for(let L=0;L<14&&c(P)>-.01;L++)P=aa(P,[l,s+.01,0],.07);return P},M=Ve(9001+e*37),E=[[9,7,4,3],[6,5,3,0],[3,2,0,0]][t],q=xr({R:u,lean:l,foot:g,inside:A,seed:e,rnd:M}),V=new Map(q.filter(_=>_.order===2).map(_=>{let P=0;for(;P<1&&_.wood.at(P)[1]<g(_.wood.at(P)[0],_.wood.at(P)[2])-.004;)P+=.05;return[_,Math.min(1,P)]}));for(const _ of q){const{order:P,wood:L,from:st}=_,O=E[P],H=L.r0*977%1;if(O){if(P<3&&n.limb(qn(L,O),P?.54:.58,H),!o&&P===2&&V.get(_)<.95){const rt=V.get(_);n.twig(qn({at:ct=>L.at(rt+(1-rt)*ct),r:ct=>.0024-.0017*ct},O),H)}P===3&&st.order===2&&n.twig(qn(L,O),H)}}return n.finish()}function kr(e=0,t=0){const o=t>0,r=t>1,i=Ve(777+e*53),n=ua(),u=.056+.01*i(),s=[];for(let d=0;d<9;d++){const f=d/8,y=u*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*f,.55)),.8),h=i()*6.283;s.push({c:[Math.cos(h)*y*.14,.1+.8*f,Math.sin(h)*y*.14],r:[y,.1,y]})}const l=ha(s,.008);return da(n,{field:l,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:r?.075:o?.05:.033,taper:d=>1-.62*Math.max(0,(d[1]-.55)/.45),gap:r?.95:o?.74:.72,net:r?[5,5]:o?[7,6]:[14,9],inset:o?.05:.35,tone:(d,f)=>Math.max(0,Math.min(1,.3+.3*d[1]+.2*(f[1]+.2)+.12*Math.sin(d[1]*37+Math.atan2(d[2],d[0])*3))),species:Yo.cypress,tries:o?500:3e3,marks:()=>o?0:.12},i),n.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,i()),n.finish()}function Ar(e=0,t=!1,o=!1){const r=Ve(1777+e*71+(t?13:0)),i=ua(),n=t?.42:0,u=1-n,s=t?.27:.5,l=[],p=t?7:6,d=r()*6.283;l.push({c:[0,n+u*.45,0],r:[s*.42,u*.36,s*.42]});for(let h=0;h<p;h++){const g=d+h*2.4,m=s*(.52+.22*r()),c=n+u*(.2+.42*r());l.push({c:[Math.cos(g)*m,c,Math.sin(g)*m],r:[s*(.2+.12*r()),u*(.13+.08*r()),s*(.2+.12*r())]})}l.push({c:[s*.2*(r()-.5),n+u*.82,0],r:[s*.18,u*.15,s*.18]});const f=ha(l,.012),y=(h,g)=>Math.max(0,Math.min(1,.18+.62*(h[1]-n)/u+.26*g[1]));if(da(i,{field:f,centre:[0,n+u*.45,0],reach:1.1,size:(t?.075:.12)*(o?1.75:1),gap:o?1.1:.95,net:o?[4,6]:[8,12],tone:y,species:Yo.bush,tries:o?300:1800},r),t)for(let h=0;h<(o?1:4);h++){const g=d+h*1.6,m=[.01,.3,0];i.limb(h?Qa(m,[Math.cos(g)*.09,.36,Math.sin(g)*.09],[Math.cos(g)*.15,n+u*.3,Math.sin(g)*.15],.012,.004,4):Qa([0,-.03,0],[.015,.15,0],[0,n+u*.4,0],.018,.009,4),.55,r())}return i.finish()}const sa={pine:[3,3,1],cypress:[1,1,1]},zr={pine:Mr,cypress:kr,bush:Ar};function Is(){const e=[["bush-0","bush",[0]],["bush-1","bush",[1]],["small-tree","bush",[2,!0]],["bush-far","bush",[0,!1,!0]],["small-tree-far","bush",[2,!0,!0]]];for(const t of["pine","cypress"])for(const[o,r]of sa[t].entries())for(let i=0;i<r;i++)e.push([`${t}-${i}-${o}`,t,[i,o]]);return e}const ra=(e,t)=>zr[e](...t);function _r(e){const t=new Xe;return t.setAttribute("position",new Wt(e.position,3)),t.setAttribute("normal",new Wt(e.normal,3)),t.setAttribute("aCard",new Wt(e.aCard,4)),t.setAttribute("aTone",new Wt(e.aTone,3)),t.setIndex(new Wt(e.index,1)),Object.assign(t.userData,e.userData),t}let cn=null;const Ao=new Map,Sr=()=>Ao;function Er(){if(cn)return cn;const e=Is();return cn=new Promise(t=>{const o=n=>{let u=n;const s=()=>{for(;u<e.length&&Ao.has(e[u][0]);)u++;if(u>=e.length){t(Ao);return}const[l,p,d]=e[u++];Ao.set(l,ra(p,d)),setTimeout(s,0)};s()};let r=null;try{r=typeof Worker<"u"?new Worker(new URL("/build/assets/plant-worker-DLH5Ql4z.js",import.meta.url),{type:"module"}):null}catch{r=null}if(!r){o(0);return}let i=e.length;r.onmessage=({data:n})=>{if(Ao.has(n.key))return;const u=e.find(s=>s[0]===n.key);Ao.set(n.key,n.error?ra(u[1],u[2]):_r(n.plant)),--i===0&&(r.terminate(),t(Ao))},r.onerror=()=>{r.terminate(),o(0)},r.postMessage({list:e})}),cn}const Vo=1200,Ee=(e,t,o=0)=>{let r=Math.imul(e|0,374761393)+Math.imul(t|0,668265263)+Math.imul(o|0,2147483647)|0;return r=Math.imul(r^r>>>13,1274126177),((r^r>>>16)>>>0)/4294967296};function Fr(e){const t=[...e].sort((n,u)=>n[0]-u[0]||n[1]-u[1]),o=(n,u,s)=>(u[0]-n[0])*(s[1]-n[1])-(u[1]-n[1])*(s[0]-n[0]),r=[],i=[];for(const n of t){for(;r.length>=2&&o(r[r.length-2],r[r.length-1],n)<=0;)r.pop();r.push(n)}for(const n of t.reverse()){for(;i.length>=2&&o(i[i.length-2],i[i.length-1],n)<=0;)i.pop();i.push(n)}return r.slice(0,-1).concat(i.slice(0,-1))}function Dn(e,t,o){let r=!0,i=1/0;for(let n=0;n<e.length;n++){const u=e[n],s=e[(n+1)%e.length],l=s[0]-u[0],p=s[1]-u[1];l*(o-u[1])-p*(t-u[0])<0&&(r=!1);const d=Math.max(0,Math.min(1,((t-u[0])*l+(o-u[1])*p)/(l*l+p*p||1)));i=Math.min(i,Math.hypot(t-u[0]-d*l,o-u[1]-d*p))}return r?-i:i}const Xa=(e,t,o)=>{const r=Math.floor(e),i=Math.floor(t);let n=e-r,u=t-i;n=n*n*(3-2*n),u=u*u*(3-2*u);const s=Ee(r,i,o),l=Ee(r+1,i,o),p=Ee(r,i+1,o),d=Ee(r+1,i+1,o);return s+(l-s)*n+(p-s)*u+(s-l-p+d)*n*u},xo=160;function*Ir(e,t,o={}){if(e.length<3)return[];const r=o.reach??Vo,i=Fr(e);let n=1/0,u=-1/0,s=1/0,l=-1/0;for(const[v,w]of i)n=Math.min(n,v),u=Math.max(u,v),s=Math.min(s,w),l=Math.max(l,w);const p=Ko.map(v=>new St(v)),d=Zo.map(v=>new St(v)),f=o.field??null,y=f?(v,w)=>f.at(v,w):(v,w)=>Dn(i,v,w);let h=0,g=0;for(const[v,w]of i)h+=v/i.length,g+=w/i.length;const m=[],c=xo/2;for(let v=Math.floor((n-r)/xo);v<=Math.ceil((u+r)/xo);v++)for(let w=Math.floor((s-r)/xo);w<=Math.ceil((l+r)/xo);w++){const A=(v+.5)*xo,M=(w+.5)*xo,E=f?y(A,M)-c*1.42:Dn(i,A,M);if(E<-c*1.5||E>r+c*1.5)continue;yield;const q=Math.atan2(M-g,A-h)+(Ee(v,w,18)-.5)*1.3,V=E<200?q:Ee(v,w,4)*Math.PI,_=Math.cos(V),P=Math.sin(V),L=30+10*Ee(v,w,12),st=50+30*Ee(v,w,13),O=Ee(v,w,14)*L,H=Ee(v,w,15)*st,rt=c*1.42;for(let ct=Math.floor((-rt-O)/L);ct*L+O<=rt;ct++){const Et=ct*L+O;for(const Tt of[-1,1]){let _t=-rt,Rt=0;for(;_t<rt;){Rt++;const X=v*7919+w*104729+ct*31+Tt*17,gt=8+6*Ee(X,Rt,5),Y=9+4*Ee(X,Rt,6),Ct=_t+gt/2;_t+=gt+(Ee(X,Rt,16)<.25?.8+2.5*Ee(X,Rt,17):.15);const Ut=((Ct-H)%st+st)%st;if(Ut<3.5+gt/2||Ut>st-3.5-gt/2)continue;const ut=Et+Tt*(2.6+Y/2),W=A+_*Ct-P*ut,D=M+P*Ct+_*ut,at=gt/2,bt=Y/2,Ht=[[-at,-bt],[at,-bt],[at,bt],[-at,bt]].map(([ee,me])=>[W+_*ee-P*me,D+P*ee+_*me]);if(Ht.some(([ee,me])=>Math.abs(ee-A)>c-2||Math.abs(me-M)>c-2))continue;const xt=y(W,D),It=f?3+Math.max(gt,Y)/2:14;if(xt<It||xt>r)continue;if(f){const ee=Dn(i,W,D);if(ee<0&&(xt<26||ee<-160))continue}const tt=xt/r,jt=.7*Xa(W/260,D/260,21)+.3*Xa(W/90,D/90,22),Xt=.38+.42*tt;if(jt<(tt<.15?Xt*(tt/.15)**2:Xt)||Ee(X,Rt,3)<.06+.25*tt||o.keepOut&&(o.keepOut(W,D)||Ht.some(([ee,me])=>o.keepOut(ee,me))))continue;const Ot=t(W,D);if(Ot===null||!Number.isFinite(Ot))continue;const Ft=Ht.flatMap((ee,me)=>{const ge=Ht[(me+1)%4];return[ee,[(ee[0]+ge[0])/2,(ee[1]+ge[1])/2]]}),Me=Math.min(Ot,...Ft.map(([ee,me])=>t(ee,me)).filter(Number.isFinite)),ye=o.lowY?[[W,D],...Ft].map(([ee,me])=>o.lowY(ee,me)).filter(Number.isFinite):[],Ae=Ss(Ot-Me,ye.length?Math.max(0,Me-Math.min(...ye)):0,"far roof"),he=Pr(W,D,Ot,_,P,gt,Y,Ee(X,Rt,7),Ee(X,Rt,8),Ee(X,Rt,9),Ee(X,Rt,10),Ee(X,Rt,11),p,d,Ae.podium,Ae.deep);he.d=xt,m.push(he)}}}}return m}function Pr(e,t,o,r,i,n,u,s,l,p,d,f,y,h,g=0,m=0){const c=-fa-g,v=3.2*(1+Math.floor(s*2.4)),w=2.4+1.2*l,A=y[Math.floor(p*y.length)],M=h[Math.floor(d*h.length)].clone().multiplyScalar(.94+.1*f),E=(ut,W,D)=>[e+r*ut-i*W,o+D,t+i*ut+r*W],q=[],V=[],_=[],P=[],L=[],st=[],O=(ut,W,D,at,bt,Ht=[[0,0],[0,0],[0,0]])=>{const xt=[W[0]-ut[0],W[1]-ut[1],W[2]-ut[2]],It=[D[0]-ut[0],D[1]-ut[1],D[2]-ut[2]];let tt=[xt[1]*It[2]-xt[2]*It[1],xt[2]*It[0]-xt[0]*It[2],xt[0]*It[1]-xt[1]*It[0]];const jt=(ut[0]+W[0]+D[0])/3-e,Xt=(ut[2]+W[2]+D[2])/3-t;tt[0]*jt+tt[2]*Xt+tt[1]*4<0&&([W,D]=[D,W],Ht=[Ht[0],Ht[2],Ht[1]],tt=tt.map(Ft=>-Ft));const Ot=Math.hypot(...tt)||1;[ut,W,D].forEach((Ft,Me)=>{q.push(...Ft),V.push(tt[0]/Ot,tt[1]/Ot,tt[2]/Ot),_.push(at.r,at.g,at.b),P.push(m>0&&Ft[1]<o+c-1e-4?Ft[1]-o-c:Math.max(0,Ft[1]-o)),L.push(bt),st.push(...Ht[Me])})},H=n/2,rt=u/2,ct=.4,Et=[[-H,-rt],[H,-rt],[H,rt],[-H,rt]];for(let ut=0;ut<4;ut++){const[W,D]=[Et[ut],Et[(ut+1)%4]];O(E(W[0],W[1],c-m),E(D[0],D[1],c-m),E(D[0],D[1],v),A,Bt.outline,[[0,0],[1,0],[1,1]]),O(E(W[0],W[1],c-m),E(D[0],D[1],v),E(W[0],W[1],v),A,Bt.outline,[[0,0],[1,1],[0,1]])}const Tt=E(-H+rt,0,v+w),_t=E(H-rt,0,v+w),Rt=[E(-H-ct,-rt-ct,v-.1),E(H+ct,-rt-ct,v-.1),E(H+ct,rt+ct,v-.1),E(-H-ct,rt+ct,v-.1)],X=M.clone().multiplyScalar(.95),gt=[[0,0],[1,0],[1,1]],Y=[[0,0],[1,1],[0,1]],Ct=[[1,0],[0,1],[0,0]];O(Rt[0],Rt[1],_t,M,Bt.outline,gt),O(Rt[0],_t,Tt,M,Bt.outline,Y),O(Rt[2],Rt[3],Tt,X,Bt.outline,gt),O(Rt[2],Tt,_t,X,Bt.outline,Y),O(Rt[1],Rt[2],_t,X,Bt.outlineTri,Ct),O(Rt[3],Rt[0],Tt,M,Bt.outlineTri,Ct);const Ut=q.length/3;return{positions:new Float32Array(q),normals:new Float32Array(V),colors:new Float32Array(_),heights:new Float32Array(P),shades:new Float32Array(Ut),mats:new Float32Array(L),ruvs:new Float32Array(st),triangles:Ut/3,cx:e,cz:t,g:o,foot:o+c,deep:m,corners:Et.map(([ut,W])=>{const D=E(ut,W,0);return[D[0],D[2]]})}}const Tr=8,$n=new WeakMap;function Rr(e){return e?Array.isArray(e)?[e]:e.type==="Polygon"?e.coordinates:e.type==="MultiPolygon"?e.coordinates.flat():[]:[]}function Lr(e,t,o,r){let i=1/0,n=-1/0;for(const s of r)for(const l of s)i=Math.min(i,l[1]),n=Math.max(n,l[1]);i=Math.max(0,Math.floor(i)),n=Math.min(o-1,Math.ceil(n));const u=[];for(let s=i;s<=n;s++){const l=s+.5;u.length=0;for(const p of r)for(let d=0,f=p.length;d<f;d++){const y=p[d],h=p[(d+1)%f];y[1]<=l!=h[1]<=l&&u.push(y[0]+(l-y[1])/(h[1]-y[1])*(h[0]-y[0]))}u.sort((p,d)=>p-d);for(let p=0;p+1<u.length;p+=2){const d=Math.max(0,Math.round(u[p])),f=Math.min(t-1,Math.round(u[p+1])-1);for(let y=d;y<=f;y++)e[s*t+y]=1}}for(const s of r)for(const l of s){const p=Math.floor(l[0]),d=Math.floor(l[1]);p>=0&&d>=0&&p<t&&d<o&&(e[d*t+p]=1)}}function Ja(e,t,o,r,i){let n=0;r[0]=0,i[0]=-1/0,i[1]=1/0;for(let u=1;u<t;u++){let s=(e[u]+u*u-(e[r[n]]+r[n]*r[n]))/(2*u-2*r[n]);for(;s<=i[n];)n--,s=(e[u]+u*u-(e[r[n]]+r[n]*r[n]))/(2*u-2*r[n]);n++,r[n]=u,i[n]=s,i[n+1]=1/0}n=0;for(let u=0;u<t;u++){for(;i[n+1]<u;)n++;o[u]=(u-r[n])*(u-r[n])+e[r[n]]}}function Ps(e,t={}){const o=e.lots??e;if($n.has(o))return $n.get(o);const r=t.pad??1500,[i,n]=e.origin,u=111320*Math.cos(n*Math.PI/180),s=110574,l=O=>[(O[0]-i)*u,-(O[1]-n)*s],p=[];for(const O of e.lots??[])p.push([O.polygon.map(l)]);for(const O of e.landmarks??[])O.polygon&&p.push(Rr(O.polygon).map(H=>H.map(l)));for(const O of["street","squares","gardens","yard_gardens"]){const H=e[O];if(!H)continue;const rt=H.type==="Polygon"?[H.coordinates]:H.type==="MultiPolygon"?H.coordinates:[];for(const ct of rt)p.push(ct.map(Et=>Et.map(l)))}let d=1/0,f=1/0,y=-1/0,h=-1/0;for(const O of p)for(const H of O[0]??[])d=Math.min(d,H[0]),f=Math.min(f,H[1]),y=Math.max(y,H[0]),h=Math.max(h,H[1]);Number.isFinite(d)||(d=-250,f=-250,y=250,h=250);const g=Tr;d=Math.floor((d-r)/g)*g,f=Math.floor((f-r)/g)*g;const m=Math.ceil((y+r-d)/g)+1,c=Math.ceil((h+r-f)/g)+1,v=new Uint8Array(m*c);for(const O of p)Lr(v,m,c,O.map(H=>H.map(rt=>[(rt[0]-d)/g,(rt[1]-f)/g])));const w=1e12,A=Math.max(m,c),M=new Float64Array(A),E=new Float64Array(A),q=new Int32Array(A),V=new Float64Array(A+1),_=new Float64Array(m*c);for(let O=0;O<m*c;O++)_[O]=v[O]?0:w;for(let O=0;O<m;O++){for(let H=0;H<c;H++)M[H]=_[H*m+O];Ja(M,c,E,q,V);for(let H=0;H<c;H++)_[H*m+O]=E[H]}for(let O=0;O<c;O++){for(let H=0;H<m;H++)M[H]=_[O*m+H];Ja(M,m,E,q,V);for(let H=0;H<m;H++)_[O*m+H]=E[H]}const P=new Float32Array(m*c);for(let O=0;O<m*c;O++)P[O]=Math.sqrt(_[O])*g;const L=(O,H)=>{const rt=(O-d)/g-.5,ct=(H-f)/g-.5,Et=Math.floor(rt),Tt=Math.floor(ct);if(Et<0||Tt<0||Et>=m-1||Tt>=c-1)return r*2;const _t=rt-Et,Rt=ct-Tt,X=Tt*m+Et;return(P[X]*(1-_t)+P[X+1]*_t)*(1-Rt)+(P[X+m]*(1-_t)+P[X+m+1]*_t)*Rt},st={x0:d,z0:f,cell:g,w:m,h:c,dist:P,at:L,inside:(O,H)=>L(O,H)<g*.5,toLngLat:(O,H)=>[i+O/u,n-H/s]};return $n.set(o,st),st}const Wr=100,Or=72,Cr=40,Po=70,Nr=600,qr=300,Hn=800,Dr=170,$r=12,Ya=65,Hr=120,jr=.26,Ur=510,jn=260,Ts=6,Br=.5,ts=30,es=e=>e<0?0:e>1?1:e;function Gr(e,t,o=.56){let r=e;const i=r[0],n=r[r.length-1];i[0]===n[0]&&i[1]===n[1]&&(r=r.slice(0,-1));const u=r.length,s=r.map(t),l=[{polygon:e,shared:[]}];if(u<4||u>8)return l;let p=0;for(let v=0;v<u;v++){const w=s[v],A=s[(v+1)%u],M=s[(v+2)%u],E=Math.sign((A[0]-w[0])*(M[1]-A[1])-(A[1]-w[1])*(M[0]-A[0]));if(E&&p&&E!==p)return l;p=p||E}const d=s.reduce((v,w)=>[v[0]+w[0]/u,v[1]+w[1]/u],[0,0]);let f=1/0,y=0;for(let v=0;v<u;v++){const w=s[v],A=s[(v+1)%u],M=Math.hypot(A[0]-w[0],A[1]-w[1])||1,E=Math.abs((A[0]-w[0])*(d[1]-w[1])-(A[1]-w[1])*(d[0]-w[0]))/M;f=Math.min(f,E),y=Math.max(y,E)}if(f<20)return l;const h=r.reduce((v,w)=>[v[0]+w[0]/u,v[1]+w[1]/u],[0,0]),g=r.map(v=>[h[0]+(v[0]-h[0])*o,h[1]+(v[1]-h[1])*o]),m=r.map((v,w)=>({polygon:[v,r[(w+1)%u],g[(w+1)%u],g[w]],shared:[1,3]})),c=.41*((1-o)*y)/2;return[{polygon:g,shared:[],core:!0,lift:Math.max(1,Math.ceil(c/3.2))},...m].map(v=>({...v,lift:v.lift??Math.max(1,Math.ceil(c/3.2))}))}function fn(e,t=null){let o=0;for(const h of e)o+=h.triangles*3;const r=new Float32Array(o*3),i=new Int8Array(o*3),n=new Uint8Array(o*3),u=new Float32Array(o),s=new Uint8Array(o),l=new Uint8Array(o),p=new Int16Array(o*2),d=t?new Uint16Array(o):null;let f=0;e.forEach((h,g)=>{const m=h.triangles*3;r.set(h.positions,f*3),u.set(h.heights,f);for(let c=0;c<m*3;c++)i[f*3+c]=Math.round(h.normals[c]*127),n[f*3+c]=Math.round(es(h.colors[c])*255);for(let c=0;c<m;c++)s[f+c]=Math.round(es(h.shades[c])*255),l[f+c]=h.mats[c],p[(f+c)*2]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[c*2]*Jo))),p[(f+c)*2+1]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[c*2+1]*Jo))),d&&(d[f+c]=t[g]);f+=m});const y=new Xe;return y.setAttribute("position",new Wt(r,3)),y.setAttribute("normal",new Wt(i,3,!0)),y.setAttribute("color",new Wt(n,3,!0)),y.setAttribute("height",new Wt(u,1)),y.setAttribute("shade",new Wt(s,1,!0)),y.setAttribute("mat",new Wt(l,1)),y.setAttribute("ruv",new Wt(p,2)),d&&y.setAttribute("hid",new Wt(d,1)),y.userData.triangles=o/3,y}const os=e=>{let t=0;for(const i of e)t+=i.edges.length;const o=new Float32Array(t*7);let r=0;for(const i of e)for(const n of i.edges)o[r++]=n[0],o[r++]=n[1],o[r++]=n[2],o[r++]=n[3],o[r++]=n[4],o[r++]=n[5],o[r++]=Jn[n[6]]??.5;return o};function ns(e,t,o,r=22){const n=[],u=[],s=f=>f[0]>o[0]-500&&f[0]<o[2]+500&&f[1]>o[1]-500&&f[1]<o[3]+500;for(const f of e?.features??[]){const y=f.geometry;if(!y)continue;const h=f.properties?.kind,g=y.type==="Polygon"?[y.coordinates]:y.type==="MultiPolygon"?y.coordinates:[],m=y.type==="LineString"?[y.coordinates]:y.type==="MultiLineString"?y.coordinates:[];if(h==="area")for(const c of g)for(const v of c){const w=v.map(t);w.some(s)&&n.push(w)}for(const c of h==="river"?m:[]){const v=c.map(t);if(v.some(s))for(let w=1;w<v.length;w++)u.push([v[w-1],v[w],r+8])}}for(const f of n)for(let y=0;y<f.length;y++)u.push([f[y],f[(y+1)%f.length],r]);if(!u.length)return null;const l=new Map;for(const f of u){const[y,h,g]=f;for(let m=Math.floor((Math.min(y[0],h[0])-g)/100);m<=Math.floor((Math.max(y[0],h[0])+g)/100);m++)for(let c=Math.floor((Math.min(y[1],h[1])-g)/100);c<=Math.floor((Math.max(y[1],h[1])+g)/100);c++){const v=`${m},${c}`;l.has(v)||l.set(v,[]),l.get(v).push(f)}}const p=n.map(f=>[Math.min(...f.map(y=>y[0])),Math.min(...f.map(y=>y[1])),Math.max(...f.map(y=>y[0])),Math.max(...f.map(y=>y[1]))]),d=(f,y)=>{let h=!1;for(let g=0;g<n.length;g++){const m=n[g],c=p[g];if(!(f<c[0]||f>c[2]||y<c[1]||y>c[3]))for(let v=0,w=m.length-1;v<m.length;w=v++)m[v][1]>y!=m[w][1]>y&&f<(m[w][0]-m[v][0])*(y-m[v][1])/(m[w][1]-m[v][1])+m[v][0]&&(h=!h)}return h};return(f,y)=>{for(const[h,g,m]of l.get(`${Math.floor(f/100)},${Math.floor(y/100)}`)??[]){const c=g[0]-h[0],v=g[1]-h[1],w=Math.max(0,Math.min(1,((f-h[0])*c+(y-h[1])*v)/(c*c+v*v||1)));if(Math.hypot(f-h[0]-w*c,y-h[1]-w*v)<m)return!0}return n.length>0&&d(f,y)}}const hn=9,Vr=["box","amphora","dolium","bowl"];function Kr(e,t,o=Ts){const r=e.sides,i={...e.pieces};let n=e.edges;if(r&&r.length){const s=[];for(let l=0;l<r.length;l+=hn){const p=r[l+5],d=r[l+6];s.push(!(p||d)||(t[0]-r[l+7])*p+(t[2]-r[l+8])*d>-(Br+o))}if(s.some(l=>!l)){const l=(p,d,f)=>{const y=[];y.push(p.slice(0,r[d]));for(let h=0,g=0;h<r.length;h+=hn,g++){const m=r[h+d],c=h+hn<r.length?r[h+hn+d]:f;s[g]&&y.push(p.slice(m,c))}return y};for(const[p,d]of Vr.entries()){const f=e.pieces[d];if(!f?.length)continue;const y=l(f,p,f.length),h=new Array(y.reduce((m,c)=>m+c.length,0));let g=0;for(const m of y)for(const c of m)h[g++]=c;i[d]=h}n=l(e.edges,4,e.edges.length).flat()}}const u=e.pieces.eave;if(u?.length){const s=[];for(let l=0;l<u.length;l+=19){const p=t[0]-u[l+12],d=t[1]-u[l+13],f=t[2]-u[l+14],y=Math.hypot(u[l+4],u[l+6]),h=Math.hypot(u[l+8],u[l+10]),g=p*u[l+4]+d*u[l+5]+f*u[l+6]+o*y,m=p*u[l+8]+f*u[l+10]+o*h,c=w=>w>=0&&w<u.length&&u[w]===u[l]&&u[w+2]===u[l+2]&&Math.abs(Math.hypot(u[w+12]-u[l+12],u[w+13]-u[l+13],u[w+14]-u[l+14])-no)<.02,v=!c(l-19)||!c(l+19);if(g>-.3||m>-.3||v)for(let w=0;w<19;w++)s.push(u[l+w])}i.eave=s}return{pieces:i,edges:n}}const Qr=4;function Zr(e,t,o,r){const i=[];for(let n=0;n<e.length;n++){const u=e[n],s=e[(n+1)%e.length],l=Math.max(1,Math.ceil(Math.hypot((s[0]-u[0])*t,(s[1]-u[1])*o)/r));for(let p=0;p<l;p++)i.push([u[0]+(s[0]-u[0])*p/l,u[1]+(s[1]-u[1])*p/l])}return i}function Xr(e,t=()=>0,o={}){const r=Rs(e,t,o);let i=r.next();for(;!i.done;)i=r.next();return i.value}function*Rs(e,t=()=>0,o={}){const[r,i]=e.origin,n=111320*Math.cos(i*Math.PI/180),u=110574,s=([z,U])=>[(z-r)*n,-(U-i)*u],l=t(r,i),p=(e.landmarks??[]).filter(z=>z.build==="hall"&&z.polygon?.length>=4).flatMap((z,U)=>{const B=Math.max(2,Math.round(z.height_m*.72/3.2)),J={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(U+1),hall:!0};return Gr(z.polygon,s).map((ot,K)=>({...J,id:K?`M${U+1}.${K}`:`M${U+1}`,polygon:ot.polygon,shared:ot.shared,floors:ot.core||!ot.lift?B:Math.max(2,B-ot.lift),seed:J.seed+K*31,hallRing:z.polygon}))}),d=z=>{const U=z.polygon.map(K=>t(...K)),B=Math.min(...U),J=Math.max(...U),ot=Math.max(B,J-.33*z.floors*3.2);return{y:ot,podium:ot-B}},f=o.lowAt??null,y=(z,U)=>{const B=Zr(z.polygon,n,u,Qr),J=Math.min(U,...B.map(K=>t(...K)-l)),ot=f?B.map(K=>f(...K)).filter(K=>Number.isFinite(K)):[];return{podium:U-J,deep:ot.length?Math.max(0,J-(Math.min(...ot)-l)):0}},h=[];for(const z of[...e.lots??[],...p]){yield;const U=z.polygon.map(s),B=Es({...z,polygon:U}),J=z.hall?d(z):null,ot=(z.hall?J.y:z.court?Math.max(...z.polygon.map(dt=>t(...dt))):t(...z.front??z.polygon[0]))-l,K=y(z,ot),{podium:zt,deep:Pt}=Ss(Math.max(J?.podium??0,K.podium),K.deep,`lot ${z.id}`);h.push({lot:{...z,polygon:U,front:z.front?s(z.front):void 0,balcony_at:z.balcony_at?s(z.balcony_at):void 0,...zt>0?{podium:zt}:{},...Pt>0?{deep:Pt}:{}},groundY:ot,shade:e.wall_shade?.[z.id],cx:B.cx,cz:B.cz,r:Math.max(...U.map(dt=>Math.hypot(dt[0]-B.cx,dt[1]-B.cz)))})}const g=(z,U,B)=>{const J=h[z];return fr(J.lot,J.groundY,J.shade,Ve(J.lot.seed??1),{detail:U,eaves:B})},m=o.uniforms??ho(),c=new fo;c.name="street-scene";const v=new Uint8Array(Math.max(1,h.length)),w=new Ma(v,v.length,1,ka,Us);w.magFilter=w.minFilter=Aa,w.needsUpdate=!0,m.uNearFlags.value=w;const A=new Ma(Float32Array.from(h.length?h.map(z=>z.groundY):[0]),Math.max(1,h.length),1,ka,Bs);A.magFilter=A.minFilter=Aa,A.needsUpdate=!0,m.uGroundY.value=A;let M=0,E=0,q=0;const V=[],_=new Gs,P=new Vs,L=new oo,st=(z,U=!0,B=!1,J=!0)=>{L.multiplyMatrices(z,c.matrixWorld),_.setFromProjectionMatrix(L);for(const K of[...V,...ct,...X])P.copy(K.geometry.boundingSphere),P.radius+=5,K.visible=[0,1,2,3].every(zt=>_.planes[zt].distanceToPoint(P.center)>=-P.radius);for(const K of[...V,...ct])K.geometry.userData.shown===0&&(K.visible=!1);if(!U&&!B)for(const K of X)K.visible=!1;if(U)for(const K of X)K.userData.edge&&(K.visible=!1);const ot=X.filter(K=>K.visible).length;if(B&&!U&&ot>$r){if(!Y&&gt.length&&(Y=new to(fn(gt),rt),Y.frustumCulled=!1,Y.name="far-roofs-all",c.add(Y)),Y){for(const K of X)K.visible=!1;Y.visible=!0}}else Y&&(Y.visible=!1);if(U||!J)for(const K of ct)K.visible=!1;Et&&(Et.visible=!U&&J)},O={mesh:null,all:null,hids:null,total:0},H=Oo(m,{hideNear:!0}),rt=Oo(m),ct=[];let Et=null,Tt=0,_t=[];if(h.length){const z=[];for(let dt=0;dt<h.length;dt++)z.push(g(dt,0,!1)),yield;_t=z.map(dt=>({bush:[...dt.pieces.bushA,...dt.pieces.bushB],smallTree:dt.pieces.smallTree}));const U=new Map,B=new Map;h.forEach((dt,nt)=>{const ht=!!dt.lot.back,Mt=ht?Hn:qr,wt=ht?B:U,pt=`${Math.floor(dt.cx/Mt)},${Math.floor(dt.cz/Mt)}`;wt.has(pt)||wt.set(pt,[]),wt.get(pt).push(nt)});for(const[dt,nt,ht]of[[U,V,"houses"],[B,ct,"back-houses"]])for(const[Mt,wt]of dt){const pt=fn(wt.map(se=>z[se]),wt);pt.computeBoundingSphere();const qt=new Uint32Array(wt.length+1);wt.forEach((se,oe)=>{qt[oe+1]=qt[oe]+z[se].triangles*3}),pt.userData.ids=wt,pt.userData.starts=qt,M+=pt.userData.triangles;const Gt=new to(pt,H);Gt.frustumCulled=!1,Gt.name=nt.length||ht!=="houses"?`${ht}-${Mt}`:"houses",c.add(Gt),nt.push(Gt),yield}q=M*3*ts;const J=dt=>{const nt=os(dt.map(wt=>z[wt])),ht=new Uint16Array(nt.length/7);let Mt=0;for(const wt of dt)for(let pt=0;pt<z[wt].edges.length;pt++)ht[Mt++]=wt;return{segs:nt,hids:ht}},ot=h.map((dt,nt)=>nt),K=J(ot.filter(dt=>!h[dt].lot.back));yield;const zt=J(ot.filter(dt=>h[dt].lot.back));yield,E=K.segs.length/7,O.all=K.segs.slice(),O.hids=K.hids.slice(),O.total=E;const Pt=Wo(K.segs,m,{hids:K.hids});yield,O.mesh=Pt,Pt.name="ink",c.add(Pt),zt.segs.length&&(Tt=zt.segs.length/7,Et=Wo(zt.segs,m,{hids:zt.hids}),Et.name="ink-back",c.add(Et))}let Rt=0;const X=[];let gt=[],Y=null;if(h.length&&o.groundFar){const z=n,U=u;let B=1/0,J=1/0,ot=-1/0,K=-1/0;for(const pt of h)B=Math.min(B,pt.cx),J=Math.min(J,pt.cz),ot=Math.max(ot,pt.cx),K=Math.max(K,pt.cz);const zt=[B-Vo,J-Vo,ot+Vo,K+Vo],Pt=o.water?ns(o.water,s,zt):null;yield;const dt=e.roads?.coordinates?.length?ns({features:[{properties:{kind:"river"},geometry:e.roads}]},s,zt,3):null,nt=Pt&&dt?(pt,qt)=>Pt(pt,qt)||dt(pt,qt):Pt??dt;yield;const ht=e.origin?Ps(e):null;yield;const Mt=yield*Ir(h.map(pt=>[pt.cx,pt.cz]),(pt,qt)=>{const Gt=o.groundFar(r+pt/z,i-qt/U);return Gt===null||!(Gt>.5)?null:Gt-l},{keepOut:nt,field:ht,lowY:f?(pt,qt)=>{const Gt=f(r+pt/z,i-qt/U);return Number.isFinite(Gt)?Gt-l:null}:null});gt=Mt;const wt=new Map;for(const pt of Mt){const qt=`${pt.d<Dr?"edge-":""}${Math.floor(pt.cx/Hn)},${Math.floor(pt.cz/Hn)}`;wt.has(qt)||wt.set(qt,[]),wt.get(qt).push(pt)}for(const[pt,qt]of wt){const Gt=fn(qt);Gt.computeBoundingSphere(),Rt+=Gt.userData.triangles;const se=new to(Gt,rt);se.frustumCulled=!1,se.name=`far-roofs-${pt}`,c.add(se),se.userData.edge=pt.startsWith("edge-"),X.push(se),yield}}const Ct=20,Ut=Math.cos(20*Math.PI/180),ut=.42,W={eye:null,forward:null,on:!1},D=(z,U)=>{if(v[z])return!1;if(!U)return!0;const B=h[z],J=B.cx-U.eye[0],ot=B.cz-U.eye[1],K=J*U.forward[0]+ot*U.forward[1],zt=Math.hypot(J,ot);return K+B.r<-Ct?!1:!(zt>80&&K+B.r+Ct<(zt-B.r-Ct)*ut)},at=new Uint8Array(h.length),bt=new Uint8Array(h.length);let Ht=!1;const xt=z=>{W.eye=z?.eye??null,W.forward=z?.forward??null,W.on=!0,bt.set(at);for(let J=0;J<h.length;J++)at[J]=D(J,z)?1:0;const U=!Ht;Ht=!0;let B=U;for(const J of[...V,...ct]){const ot=J.geometry,{ids:K,starts:zt}=ot.userData;if(!K||!U&&ot.index&&!K.some(ht=>at[ht]!==bt[ht]))continue;B=!0;let Pt=ot.index;Pt||(Pt=new Wt(new Uint32Array(zt[K.length]),1),ot.setIndex(Pt));const dt=Pt.array;let nt=0;for(let ht=0;ht<K.length;ht++)if(at[K[ht]])for(let Mt=zt[ht];Mt<zt[ht+1];Mt++)dt[nt++]=Mt;ot.setDrawRange(0,nt),ot.userData.shown=nt/3,Pt.needsUpdate=!0}if(O.mesh&&B){const J=O.mesh.geometry,ot=O.all,K=O.hids,zt=J.getAttribute("aStart").data,Pt=zt.array,dt=J.getAttribute("aHid").array;let nt=0;for(let ht=0;ht<O.total;ht++)if(at[K[ht]]){for(let Mt=0;Mt<7;Mt++)Pt[nt*7+Mt]=ot[ht*7+Mt];dt[nt++]=K[ht]}J.instanceCount=nt,zt.needsUpdate=!0,J.getAttribute("aHid").needsUpdate=!0,O.shown=nt}},It=z=>{if(!z){(!W.on||W.eye)&&xt(null);return}const U=W.eye,B=W.forward;(!U||Math.hypot(z.eye[0]-U[0],z.eye[1]-U[1])>=Ct||z.forward[0]*B[0]+z.forward[1]*B[1]<Ut)&&xt(z)},tt={eave:ko(N0(),rt,"roof.eave.unit",2048),imbrex:ko(q0(),rt,"roof.imbrex",1024),antefix:ko(D0(),rt,"roof.antefix",256),box:ko(U0(),rt,"box",2048)},jt=new Map;for(const[z,U,B]of Is()){for(;!o.plants?.has(z)&&o.plantsPending?.();)yield"wait";if(o.plants?.has(z)){jt.set(z,o.plants.get(z));continue}jt.set(z,ra(U,B)),yield}const Xt=br(m),Ot=(z,U)=>{const B=ko(z,Xt,U,64);return B.object.renderOrder=1,B};tt.bushA=Ot(jt.get("bush-0"),"bush-a"),tt.bushB=Ot(jt.get("bush-1"),"bush-b"),tt.smallTree=Ot(jt.get("small-tree"),"small-tree");for(const z of Object.values(tt))c.add(z.object);const Ft={bush:Ot(jt.get("bush-far"),"bush-far"),smallTree:Ot(jt.get("small-tree-far"),"small-tree-far")};for(const z of Object.values(Ft))c.add(z.object);const Me=(z=null)=>{const U=_t.filter((B,J)=>{if(v[J])return!1;const ot=h[J].cx-(z?.eye[0]??0),K=h[J].cz-(z?.eye[1]??0);return!z||ot*z.forward[0]+K*z.forward[1]>-40&&Math.hypot(ot,K)<jn});for(const B of Object.keys(Ft))Ft[B].fill(U.map(J=>J[B]))};Me();const ye=o.kit??null,Ae=["amphora","dolium","bowl"],he={};let ee=!1;const me={r:1,g:1,b:1},ge=(z=null)=>{if(!ee)return;const U=Object.fromEntries(Object.keys(he).map(B=>[B,[]]));Dt.forEach((B,J)=>{if(z){const wt=B.x-z.eye[0],pt=B.z-z.eye[1],qt=wt*z.forward[0]+pt*z.forward[1],Gt=Math.hypot(wt,pt);if(qt<-40||Gt>Ur||Gt>Ya&&qt<Gt*jr)return}if(z&&!B.set&&J%3!==0&&Math.hypot(B.x-z.eye[0],B.z-z.eye[1])>jn)return;const ot=B.species==="cypress"?"cypress":"pine",K=z?Math.hypot(B.x-z.eye[0],B.z-z.eye[1],m.uEye.value.y-B.y)*15/(B.height_m||10):1/0,zt=K<Ya?0:K<Hr||z&&B.set&&K<jn?1:2,Pt=`${ot}-${J%sa[ot][zt]}-${zt}`,dt=Math.max(1,B.height_m||10),nt=J*2.399963,ht=Math.cos(nt)*dt,Mt=Math.sin(nt)*dt;ao(U[Pt],[B.x,B.y,B.z],[ht,0,Mt],[0,dt,0],[-Mt,0,ht],me)});for(const B of Object.keys(U))he[B].fill([U[B]])},ze=()=>{if(ee||!ye?.ready)return!1;for(const z of Ae){const U=ye.get(z,2)??ye.get(z,1);U&&(tt[z]=ko(U,rt,`kit.${z}`,128),c.add(tt[z].object))}for(const z of["pine","cypress"])for(const[U,B]of sa[z].entries())for(let J=0;J<B;J++){const ot=`${z}-${J}-${U}`;he[ot]=Ot(jt.get(ot),ot),c.add(he[ot].object)}for(const z of ue)c.remove(z),z.geometry.dispose();return ue.length=0,ee=!0,ge(),!0},We=new Map,ft={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null},Nt=()=>{ft.mesh&&(c.remove(ft.mesh),ft.mesh.geometry.dispose(),ft.mesh=null),ft.ink&&(c.remove(ft.ink),ft.ink.geometry.dispose(),ft.ink.material.dispose(),ft.ink=null);for(const z of Object.values(tt))z.fill([]);v.fill(0),w.needsUpdate=!0,Object.assign(ft,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null})},x=(z,U,B)=>{const J=[];return h.forEach((ot,K)=>{if(Math.hypot(ot.cx-B[0],ot.cz-B[1])>Wr)return;const Pt=ot.cx-z[0],dt=ot.cz-z[1];J.push([K,Math.hypot(Pt,dt)<=Or&&Pt*U[0]+dt*U[1]>-15])}),J},C=(z,U)=>{const B=`${z}:${U?1:0}`;let J=We.get(B);return J||(J=g(z,1,U),We.set(B,J),We.size>Nr&&We.delete(We.keys().next().value)),J},Q=({eye:z,forward:U,ahead:B=Po},J=1/0)=>{if(!h.length)return!0;const ot=[z[0]+U[0]*Math.min(B,Po),z[1]+U[1]*Math.min(B,Po)];for(const[K,zt]of x(z,U,ot))if(!We.has(`${K}:${zt?1:0}`)){if(performance.now()>J)return!1;C(K,zt)}return!0},yt=({eye:z,forward:U,ahead:B=Po,enabled:J=!0,budget:ot=1/0})=>{const K=ze();if(!J||!h.length)return ft.focus&&(Nt(),ge(),Me()),It(null),!1;K&&(ft.focus=null);const zt=[z[0]+U[0]*Math.min(B,Po),z[1]+U[1]*Math.min(B,Po)];if(ft.focus&&Math.hypot(zt[0]-ft.focus[0],zt[1]-ft.focus[1])<Cr){It({eye:z,forward:U});const ht=m.uEye.value;return ft.faceEye&&Math.hypot(ht.x-ft.faceEye[0],ht.y-ft.faceEye[1],ht.z-ft.faceEye[2])>=Ts&&At(),!1}const Pt=x(z,U,zt);if(ot<1/0){const ht=performance.now()+ot;for(const[Mt,wt]of Pt)if(!We.has(`${Mt}:${wt?1:0}`)){if(performance.now()>ht)return It({eye:z,forward:U}),c.userData.nearPending=!0,!1;C(Mt,wt)}}c.userData.nearPending=!1,Nt(),ft.focus=zt;const dt=[];for(const[ht,Mt]of Pt){const wt=C(ht,Mt);dt.push(wt),v[ht]=255,ft.windows+=wt.windows,ft.shutters+=wt.shutters,ft.balconies+=wt.features.includes("balcony")?1:0}if(w.needsUpdate=!0,xt({eye:z,forward:U}),ft.houses=dt.length,ge({eye:z,forward:U}),Me({eye:z,forward:U}),!dt.length)return!0;const nt=fn(dt);return ft.triangles=nt.userData.triangles,ft.mesh=new to(nt,rt),ft.mesh.frustumCulled=!1,ft.mesh.name="houses-near",c.add(ft.mesh),ft.list=dt,ft.ink=Wo([],m),ft.ink.name="ink-near",c.add(ft.ink),At(),!0};function At(){const z=m.uEye.value,U=[z.x,z.y,z.z];ft.faceEye=U;const B=ft.list.map(ot=>Kr(ot,U)),J=os(B);ft.edges=J.length/7,ft.ink&&(ft.ink.geometry.dispose(),ft.ink.geometry=Fs(J));for(const ot of Object.keys(tt))tt[ot].fill(B.map(K=>K.pieces[ot]??[]))}const ae=new Map,Kt=40;h.forEach((z,U)=>{const B=z.lot.polygon.map(ot=>ot[0]),J=z.lot.polygon.map(ot=>ot[1]);for(let ot=Math.floor(Math.min(...B)/Kt);ot<=Math.floor(Math.max(...B)/Kt);ot++)for(let K=Math.floor(Math.min(...J)/Kt);K<=Math.floor(Math.max(...J)/Kt);K++){const zt=`${ot},${K}`;ae.has(zt)||ae.set(zt,[]),ae.get(zt).push(U)}});const Pe=(z,U,B)=>{for(const J of[Math.floor((z-B)/Kt),Math.floor((z+B)/Kt)])for(const ot of[Math.floor((U-B)/Kt),Math.floor((U+B)/Kt)])for(const K of ae.get(`${J},${ot}`)??[]){const zt=h[K].lot.polygon;let Pt=!1,dt=1/0;for(let nt=0,ht=zt.length-1;nt<zt.length;ht=nt++){const[Mt,wt]=zt[nt],[pt,qt]=zt[ht];wt>U!=qt>U&&z<(pt-Mt)*(U-wt)/(qt-wt)+Mt&&(Pt=!Pt);const Gt=pt-Mt,se=qt-wt,oe=Math.max(0,Math.min(1,((z-Mt)*Gt+(U-wt)*se)/(Gt*Gt+se*se||1)));dt=Math.min(dt,Math.hypot(z-Mt-oe*Gt,U-wt-oe*se))}if(Pt||dt<B)return!0}return!1},Dt=[];for(const z of e.trees??[]){const[U,B]=s([z.lng,z.lat]),J={x:U,z:B,y:t(z.lng,z.lat)-l,species:z.species,height_m:z.height_m,variant:z.variant,set:!!z.set};(J.set||!Pe(J.x,J.z,(J.height_m||10)*(J.species==="cypress"?.08:.2)))&&Dt.push(J),Dt.length%16===0&&(yield)}const{meshes:ue,triangles:Je}=yr(Dt,m);for(const z of ue)c.add(z);const so=()=>ee?Object.values(he).reduce((z,U)=>z+U.triangles(),0):Je,uo=()=>[...V,...ct].reduce((z,U)=>z+(U.visible?U.geometry.userData.shown??U.geometry.userData.triangles:0),0),te=()=>Y?[...X,Y]:X,Ce=()=>te().reduce((z,U)=>z+(U.visible?U.geometry.userData.triangles:0),0),So=()=>{const z=Object.fromEntries(Object.entries(tt).map(([K,zt])=>[K,zt.count])),U=[...Object.values(tt),...Object.values(Ft)].reduce((K,zt)=>K+zt.triangles(),0),B=[...Object.values(tt),...Object.values(Ft)].filter(K=>K.count>0).length,J=so(),ot=ee?Object.values(he).filter(K=>K.count>0).length:ue.length;return{houses:h.length,nearHouses:ft.houses,triangles:uo()+Ce()+ft.triangles+U+J+((O.shown??E)+(Et?.visible?Tt:0)+ft.edges)*2,ringTriangles:Rt,ringShown:Ce(),ringTiles:X.length,ringTilesShown:te().filter(K=>K.visible).length,farTriangles:M,farShown:uo(),tiles:V.length+ct.length,tilesShown:[...V,...ct].filter(K=>K.visible).length,nearTriangles:ft.triangles,pieceTriangles:U,treeTriangles:J,trees:Object.fromEntries(Object.entries(he).map(([K,zt])=>[K,zt.count])),inkEdges:(O.shown??E)+(Et?.visible?Tt:0)+ft.edges,pieces:z,windows:ft.windows,shutters:ft.shutters,balconies:ft.balconies,drawCalls:[...V,...ct].filter(K=>K.visible).length+te().filter(K=>K.visible).length+(h.length?1:0)+(Et?.visible?1:0)+(ft.mesh?2:0)+B+ot,vertexBytes:q+ft.triangles*3*ts}};return c.userData={uniforms:m,stats:So,baseElevation:l,origin:e.origin,local:s,updateNear:yt,nearPending:!1,prepareNear:Q,cull:st,grounds:()=>({lots:h.map(z=>({id:z.lot.id,polygon:z.lot.polygon,y:z.groundY,foot:z.groundY-fa-(z.lot.podium??0),deep:z.lot.deep??0,hall:!!z.lot.hall,court:!!z.lot.court})),trees:Dt.map(z=>({x:z.x,z:z.z,y:z.y})),far:gt.map(z=>({cx:z.cx,cz:z.cz,y:z.g,foot:z.foot,deep:z.deep,corners:z.corners}))}),dispose(){Nt();for(const z of[...Object.values(tt),...Object.values(Ft)])z.dispose();for(const z of Object.values(he))z.dispose();w.dispose(),A.dispose(),c.traverse(z=>{z.geometry?.dispose?.(),z.material?.dispose?.()})}},c}const Jr=12;function Yr(e,t,o,r){const i=t/110574,n=t/(111320*Math.cos(e.lat*Math.PI/180));let u=0,s=0;for(let l=0;l<9;l++){const p=l/8*Math.PI*2,d=l===8?0:1,f=e.lng+d*Math.cos(p)*n,y=e.lat+d*Math.sin(p)*i,h=o?o(f,y):null;if(o&&!(h>.5))continue;u++;const g=r(f,y);g>.5&&(h===null||Math.abs(g-h)<=Jr)&&s++}return s>=u*.75}const eo=e=>typeof e=="string"?e:`#${e.getHexString()}`,vo=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)];function ti(e=512,t=20){let o=20261220;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=e/t,n=new Float32Array(t*t),u=new Float32Array(t*t),s=new Float32Array(t*t),l=new Float32Array(t*t);for(let g=0;g<t;g++)for(let m=0;m<t;m++){const c=g*t+m;n[c]=(m+.5+(r()-.5)*.9)*i,u[c]=(g+.5+(r()-.5)*.9)*i,s[c]=.94+r()*.06,l[c]=r()}const p=vo(wn),d=vo(Ge),f=Math.SQRT1_2,y=Math.SQRT1_2,h=new Uint8Array(e*e*4);for(let g=0;g<e;g++)for(let m=0;m<e;m++){const c=Math.floor(m/i),v=Math.floor(g/i);let w=1e9,A=1e9,M=0,E=0,q=0;for(let ct=-1;ct<=1;ct++)for(let Et=-1;Et<=1;Et++){const Tt=(c+Et+t)%t,_t=(v+ct+t)%t,Rt=_t*t+Tt,X=n[Rt]+(c+Et-Tt)*i,gt=u[Rt]+(v+ct-_t)*i,Y=Math.hypot(m+.5-X,g+.5-gt);Y<w?(A=w,w=Y,M=Rt,E=X,q=gt):Y<A&&(A=Y)}const V=(A-w)*.5,_=Math.max(0,1-V/.8)*.36,P=Math.max(0,1-V/5),L=((m+.5-E)*f+(g+.5-q)*y)/(w||1),st=P*(L>0?-.06*L:-.03*L),O=s[M]*(1+st),H=l[M]<.45?[1,.975,.935]:l[M]>.85?[.965,.965,.96]:[.995,.985,.965],rt=(g*e+m)*4;for(let ct=0;ct<3;ct++)h[rt+ct]=Math.max(0,Math.min(255,Math.round(p[ct]*O*H[ct]*(1-_)+d[ct]*_)));h[rt+3]=255}return{width:e,height:e,data:h}}function ei(e=128,t=8){let o=4211;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=2*e/t,n=Array.from({length:i},()=>({shift:(r()-.5)*2.4,wave:.6+r()*.9,ph:r()*6.283,w:.6+r()*.55,gap:r()<.45?r()*e:-1,gapLen:6+r()*14})),u=vo(Ge),s=new Uint8Array(e*e*4);for(let l=0;l<e;l++)for(let p=0;p<e;p++){const d=(p+l)%(2*e),f=Math.floor(d/t)%i,y=n[f],h=(p-l+e)%e,g=y.shift+.9*Math.sin(h/e*6.283*2+y.ph)*y.wave,m=d%t-1-g,c=y.gap>=0&&(h-y.gap+e)%e<y.gapLen,v=y.w*(.75+.25*Math.sin(h/e*6.283*3+y.ph*2)),w=c?0:Math.max(0,1-Math.abs(m)/1.1)*v,A=(l*e+p)*4;for(let M=0;M<3;M++)s[A+M]=u[M];s[A+3]=Math.round(255*Math.min(1,w))}return{width:e,height:e,data:s}}function oi(e=256,t=4){let o=9071;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=vo(To),n=vo(As),u=vo(Zn),s=vo(Ge),l=e/t,p=Array.from({length:t*t},()=>({dir:r()<.5,tone:r(),pitch:5+Math.floor(r()*3)})),d=new Uint8Array(e*e*4);for(let f=0;f<e;f++)for(let y=0;y<e;y++){const h=Math.floor(y/l),g=Math.floor(f/l),m=p[g*t+h],c=y-h*l,v=f-g*l,w=Math.min(c,v,l-1-c,l-1-v);let A;if(w<2)A=u;else{const q=(m.dir?c:v)%m.pitch<1?.35:0;A=i.map((_,P)=>_+(n[P]-_)*(.25+.6*m.tone)).map((_,P)=>_*(1-q)+s[P]*q*.25+_*q*.75)}const M=(f*e+y)*4;for(let E=0;E<3;E++)d[M+E]=Math.max(0,Math.min(255,Math.round(A[E])));d[M+3]=255}return{width:e,height:e,data:d}}const as=e=>({type:"Feature",properties:{},geometry:e});function ni(e){if(typeof document>"u")return null;const t=Ps(e),{w:o,h:r,cell:i,x0:n,z0:u,dist:s}=t,l=(y,h,g)=>{let m=Math.imul(y|0,374761393)+Math.imul(h|0,668265263)+Math.imul(g,2147483647)|0;return m=Math.imul(m^m>>>13,1274126177),((m^m>>>16)>>>0)/4294967296},p=(y,h,g)=>{const m=Math.floor(y),c=Math.floor(h);let v=y-m,w=h-c;v=v*v*(3-2*v),w=w*w*(3-2*w);const A=l(m,c,g),M=l(m+1,c,g),E=l(m,c+1,g),q=l(m+1,c+1,g);return A+(M-A)*v+(E-A)*w+(A-M-E+q)*v*w},d=(y,h,g)=>{const m=Math.max(0,Math.min(1,(g-y)/(h-y)));return m*m*(3-2*m)},f=[];for(const[y,h,g]of[[Ms,.76,750],[eo(Zo[0]),.46,420]]){const m=document.createElement("canvas");m.width=o,m.height=r;const c=m.getContext("2d");if(!c)return null;const v=c.createImageData(o,r),[w,A,M]=vo(y);for(let V=0;V<r;V++)for(let _=0;_<o;_++){const P=n+(_+.5)*i,L=u+(V+.5)*i,st=1+.35*(p(P/420,L/420,3)-.5)+.15*(p(P/140,L/140,4)-.5),O=1-d(-30,g*st,s[V*o+_]),H=(V*o+_)*4;v.data[H]=w,v.data[H+1]=A,v.data[H+2]=M,v.data[H+3]=Math.round(255*h*Math.pow(O,1.3))}c.putImageData(v,0,0);const E=n+o*i,q=u+r*i;f.push({url:m.toDataURL("image/png"),corners:[t.toLngLat(n,u),t.toLngLat(E,u),t.toLngLat(E,q),t.toLngLat(n,q)]})}return f}function ai(e,t,o,r={}){const i=[],n=o&&e.getLayer(o)?o:void 0,u=(c,v)=>{if(!t[c])return;const w=`m0-${c}`;e.getSource(w)||e.addSource(w,{type:"geojson",data:as(t[c])});for(const A of[].concat(v)){const M=`${w}-${A.type}`;e.addLayer({id:M,source:w,minzoom:12.8,...A},n),i.push(M)}},s=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c],l=e.getStyle().layers.find(c=>c.type==="hillshade")?.id,p=t.origin?ni(t):null;if(p){const[c,v]=p;for(const[w,A,M]of[["paper",c,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",v,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!A)continue;const E=`m0-${w}`;e.getSource(E)||e.addSource(E,{type:"image",url:A.url,coordinates:A.corners}),e.addLayer({id:`${E}-fill`,source:E,type:"raster",minzoom:12.5,paint:{"raster-opacity":M,"raster-fade-duration":0,"raster-resampling":"linear"}},l||n),i.push(`${E}-fill`)}}const d=c=>["interpolate",["linear"],["zoom"],12.8,0,14,c*.2,15.8,c];u("yards",{type:"fill",paint:{"fill-color":Zn,"fill-opacity":d(.85),"fill-antialias":!1}});const f=c=>({type:"line",paint:{"line-color":To,"line-opacity":d(c),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});u("yard_gardens",[{type:"fill",paint:{"fill-color":To,"fill-opacity":d(.5),"fill-antialias":!1}},f(.3)]);try{t.yard_gardens&&!e.hasImage("m0-beds")&&e.addImage("m0-beds",oi(),{pixelRatio:2}),e.getSource("m0-yard_gardens")&&(e.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},n),i.push("m0-yard_gardens-beds"))}catch{}if(t.edge_fade?.length&&!e.getSource("m0-edge-fade")){e.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:t.edge_fade.map(c=>({type:"Feature",properties:{key:c.key,fade:c.fade},geometry:c.geometry}))}});for(const[c,v,w]of[["yards",Zn,.85],["yard_gardens",To,.6]]){const A=`m0-edge-fade-${c}`;e.addLayer({id:A,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],c],paint:{"fill-color":v,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",w*.2,["get","fade"]],15.8,["*",w,["get","fade"]]]}},n),i.push(A)}}if(u("street",{type:"fill",paint:{"fill-color":eo(wn),"fill-opacity":s(.96)}}),u("gardens",[{type:"fill",paint:{"fill-color":To,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},f(.3)]),e.getSource("m0-gardens"))for(const[c,v]of[["m0-gardens-wall",{"line-color":eo(Ko[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":Ge,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])e.addLayer({id:c,source:"m0-gardens",type:"line",minzoom:14.5,paint:v},n),i.push(c);if(u("rough",[{type:"fill",paint:{"fill-color":To,"fill-opacity":d(.85),"fill-antialias":!1}},f(.3)]),t.roads){const c=v=>["interpolate",["exponential",2],["zoom"],12.8,v*.122,19,v*9];u("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Ge,"line-opacity":s(.22),"line-width":c(7.2),"line-blur":.4}}]),e.getSource("m0-roads")&&(e.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":eo(La),"line-opacity":s(.9),"line-width":c(6),"line-blur":.3}},n),i.push("m0-roads-dust"))}u("squares",[{type:"fill",paint:{"fill-color":eo(wn),"fill-opacity":s(.96)}},{type:"line",paint:{"line-color":Ge,"line-opacity":s(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),u("worn",{type:"fill",paint:{"fill-color":eo(Ra),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),t.sidewalk||u("dirt",{type:"fill",paint:{"fill-color":eo(La),"fill-opacity":s(.45)}});try{e.hasImage("m0-paving")||e.addImage("m0-paving",ti(),{pixelRatio:2});const c=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const v of["street","squares"])e.getSource(`m0-${v}`)&&(e.addLayer({id:`m0-${v}-stones`,source:`m0-${v}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":c}},n),i.push(`m0-${v}-stones`))}catch{}u("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":eo(Ra),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),u("carriageway",[{type:"line",minzoom:15,paint:{"line-color":Ge,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const y=t.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(y==="m0-kerb"&&!e.getSource("m0-kerb")&&e.addSource("m0-kerb",{type:"geojson",data:as(t.kerb)}),e.getSource(y)){const c=v=>["interpolate",["exponential",2],["zoom"],15,v*.5624,22,v*72];e.addLayer({id:"m0-kerb-joints",source:y,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":Ge,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":c(.95),...y==="m0-kerb"?{}:{"line-offset":c(-.5)},"line-dasharray":[.12,1.6]}},n),i.push("m0-kerb-joints")}const h={type:"line",paint:{"line-color":eo(Wa),"line-opacity":s(.26),"line-width":2,"line-blur":2}};u("shadows",[{type:"fill",paint:{"fill-color":eo(Wa),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.38,16,.38,17,.28],"fill-antialias":!1}},...t.shadow_edge?[]:[h]]),u("shadow_edge",h),t.shadows&&(e.hasImage("m0-hatch")||e.addImage("m0-hatch",ei(),{pixelRatio:2}),e.addLayer({id:"m0-shadows-hatch",source:"m0-shadows",type:"fill",minzoom:16,paint:{"fill-pattern":"m0-hatch","fill-opacity":["interpolate",["linear"],["zoom"],16,0,17,u0],"fill-antialias":!1}},n),i.push("m0-shadows-hatch")),e.getSource("m0-lots")||e.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(t.lots??[]).map(c=>({type:"Feature",properties:{id:c.id},geometry:{type:"Polygon",coordinates:[[...c.polygon,c.polygon[0]]]}}))}});const g=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c,15.2,c,16.2,0];e.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":Zo[0],"fill-opacity":g(.55),"fill-antialias":!1}},n),e.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":Ge,"line-opacity":g(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},n),i.push("m0-lots-fill","m0-lots-ink"),t.street&&(e.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":Ge,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},n),i.push("m0-street-ink"));let m=!1;return r.show&&r.referenceUrl&&fetch(r.referenceUrl).then(c=>c.ok?c.json():null).then(c=>{if(m||!c?.image||c.corners?.length!==4||e.getSource("m0-reference"))return;e.addSource("m0-reference",{type:"image",url:c.image,coordinates:c.corners});const v=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(w=>e.getLayer(w))??n;e.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},v),i.push("m0-reference-raster")}).catch(()=>{}),()=>{m=!0;for(const c of i)e.getLayer(c)&&e.removeLayer(c);for(const c of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])e.getSource(`m0-${c}`)&&e.removeSource(`m0-${c}`)}}const un=(e,t)=>(e+180)/360*t,dn=(e,t)=>(1-Math.asinh(Math.tan(e*Math.PI/180))/Math.PI)/2*t;let yo=null,Un=!1,si=1;const Uo=new Map,ri=(e,t)=>{if(!yo&&!Un)try{yo=new Worker(new URL("/build/assets/dem-worker-C755rLOv.js",import.meta.url),{type:"module"}),yo.onmessage=({data:r})=>{const i=Uo.get(r.id);i&&(Uo.delete(r.id),r.error?i.reject(new Error(r.error)):i.resolve({h:r.h,size:r.size,dropped:r.dropped}))},yo.onerror=r=>{Un=!0,yo=null;for(const i of Uo.values())i.reject(r instanceof Error?r:new Error("dem worker failed"));Uo.clear()}}catch{Un=!0,yo=null}if(!yo)return null;const o=si++;return new Promise((r,i)=>{Uo.set(o,{resolve:r,reject:i}),yo.postMessage({id:o,bytes:e,...t},[e])})};async function ii(e,t={}){if(typeof Worker<"u"){const i=e.slice(0),n=ri(i,t);if(n)try{return await n}catch{}}const[{decodeTerrarium:o},{default:r}]=await Promise.all([Sa(()=>import("./terrarium-decode-DWDIj_3B.js"),[]),Sa(()=>import("./webp_dec-CsSnlxvL.js"),[])]);return o(e,{...t,wasm:r})}const Bo=new Map,li=256,ci=(e,t,o,r,i,n)=>{const u=`${t}|${o}/${r}/${i}`;let s=Bo.get(u);if(!s){const l=()=>e.getZxy(o,r,i).then(p=>p?.data?n(p.data,{z:o,y:i}):null);s=l().catch(l).catch(()=>null),Bo.set(u,s),Bo.size>li&&Bo.delete(Bo.keys().next().value)}return s};async function fi(e,t,o,r,i,n){const u=2**o,[s,l]=[Math.floor(un(t[0],u)),Math.floor(un(t[2],u))],[p,d]=[Math.floor(dn(t[3],u)),Math.floor(dn(t[1],u))],f=new Map,y=[];for(let v=s;v<=l;v++)for(let w=p;w<=d;w++)y.push(ci(e,r,o,v,w,i).then(A=>{A&&(f.set(`${v}/${w}`,A),A.dropped&&n(o,v,w,A.dropped))}));await Promise.all(y);const h=(v,w)=>{const A=Math.floor(v),M=Math.floor(w),E=f.get(`${A}/${M}`);if(!E)return null;const q=Math.min(E.size-1,Math.max(0,Math.floor((v-A)*E.size))),V=Math.min(E.size-1,Math.max(0,Math.floor((w-M)*E.size))),_=E.h[V*E.size+q];return Number.isNaN(_)?null:_},g=f.values().next().value?.size||256,m=(v,w)=>{const A=Math.floor(un(v,u)*g-.5),M=Math.floor(dn(w,u)*g-.5),E=Math.floor(A/g),q=Math.floor(M/g),V=A-E*g,_=M-q*g,P=f.get(`${E}/${q}`);if(P&&P.size===g&&V>=1&&_>=1&&V<=g-3&&_<=g-3){let st=1/0;for(let O=_-1;O<=_+2;O++)for(let H=V-1,rt=O*g;H<=V+2;H++){const ct=P.h[rt+H];ct<st&&(st=ct)}return st===1/0?null:st}let L=null;for(let st=-1;st<=2;st++)for(let O=-1;O<=2;O++){const H=h((A+O+.5)/g,(M+st+.5)/g);H!==null&&(L===null||H<L)&&(L=H)}return L},c=(v,w)=>{const A=un(v,u)*g-.5,M=dn(w,u)*g-.5,E=A-Math.floor(A),q=M-Math.floor(M),V=(O,H)=>h((Math.floor(A)+O+.5)/g,(Math.floor(M)+H+.5)/g),_=V(0,0),P=V(1,0),L=V(0,1),st=V(1,1);return _===null||P===null||L===null||st===null?_??P??L??st:(_*(1-E)+P*E)*(1-q)+(L*(1-E)+st*E)*q};return c.lowest=m,c}async function hi(e,t,o=14,r=8,{source:i=null,decode:n=ii}={}){const u=new t0(i??e),s=[];for(let g=o;g>=Math.max(0,o-r);g--)s.push(g);let l=0;const p=(g,m,c,v)=>{l||console.warn(`[dem-sampler] ${v} impossible heights dropped in tile ${g}/${m}/${c} (and any more below)`),l+=v},d=typeof e=="string"?e:i?.getKey?.()??"dem",f=await Promise.all(s.map(g=>fi(u,t,g,d,n,p))),y=f[0],h=(g,m)=>y(g,m);return h.low=(g,m)=>{let c=null;for(const v of f){const w=v.lowest(g,m);w!==null&&(c===null||w<c)&&(c=w)}return c},h.dropped=()=>l,h}const ui=`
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
}`;function pi(e=96){const t=[],o=[],r=[],i=[];for(const l of[0,.5,1]){const p=t.length/3;for(let d=0;d<=e;d++){const f=-1+2*d/e;t.push(f,0,0,f,0,0),o.push(0,1),r.push(l,l)}for(let d=0;d<e;d++){const f=p+d*2;i.push(f,f+2,f+1,f+1,f+2,f+3)}}const n=new Xe;n.setAttribute("position",new _o(t,3)),n.setAttribute("aTop",new _o(o,1)),n.setAttribute("aLayer",new _o(r,1)),n.setIndex(i);const u={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new zo(.59,1/3)},uShow:{value:1},uNear:{value:new St(l0)},uFar:{value:new St(c0)},uFoot:{value:new St(kn)},uInk:{value:new St(Ge)}},s=new to(n,new Co({uniforms:u,vertexShader:ui,fragmentShader:di,transparent:!0,depthTest:!0,depthWrite:!1,side:tn}));return s.frustumCulled=!1,s.renderOrder=-10,s.name="horizon-hills",s.userData.uniforms=u,s}const mi=`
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
}`;function yi(){const e=new Xe;e.setAttribute("position",new _o([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]);const t={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new zo(.59,1/3)},uShow:{value:1},uShade:{value:new St(f0)},uBlue:{value:new St(S0)},uPale:{value:new St(ks)},uWhite:{value:new St(E0)},uFar:{value:new St(kn)},uLine:{value:new St(F0)}},o=new to(e,new Co({uniforms:t,vertexShader:mi,fragmentShader:gi,transparent:!0,depthTest:!0,depthWrite:!1}));return o.frustumCulled=!1,o.renderOrder=-11,o.name="clouds",o.userData.uniforms=t,o}const pa=[0,10.5,22.3,33.9,48],Bn=6,ss=.17,Gn=.55;function Qo(e,t,o){const i=[0],n=d=>[t*Math.sin(d),e*Math.cos(d)];let u=n(0);for(let d=1;d<=4096;d++){const f=n(d/4096*Math.PI*2);i.push(i[d-1]+Math.hypot(f[0]-u[0],f[1]-u[1])),u=f}const s=i[4096],l=[];let p=0;for(let d=0;d<o;d++){const f=d/o*s;for(;i[p+1]<f;)p++;const y=(f-i[p])/(i[p+1]-i[p]||1);l.push(n((p+y)/4096*Math.PI*2))}return l}function vi(e=6.7,t=pa){const o=en(Bt.stone),r=[],i=[0,0,1],n=[0,1,0],u=[0,-1,0],s=e/2,l=e*.62/2,p=.48,d=(h,g,m,c,v=0,w=1)=>o.quad([h,m,v],[g,m,v],[g,c,v],[h,c,v],i,w);for(let h=0;h<3;h++){const g=t[h],m=t[h+1],c=1.5,v=h===0?0:1.1,w=m-c,A=Math.min(g+v+(h===0?4.9:4.1),w-l-.7),M=g+v;v&&d(-s,s,g,M),d(-s,-l,M,A),d(l,s,M,A);const E=[];for(let _=0;_<=Bn;_++){const P=Math.PI-_/Bn*Math.PI;E.push([Math.cos(P)*l,A+Math.sin(P)*l])}for(let _=0;_<Bn;_++){const[P,L]=[E[_],E[_+1]];o.quad([P[0],P[1],0],[L[0],L[1],0],[L[0],w,0],[P[0],w,0],i),o.quad([P[0],P[1],0],[L[0],L[1],0],[L[0],L[1],-1.5],[P[0],P[1],-1.5],[-(P[0]+L[0])/2,A-(P[1]+L[1])/2,0],Gn*.92),o.tri([P[0],P[1],-1.5],[L[0],L[1],-1.5],[0,A,-1.5],i,ss),r.push([[P[0],P[1],.03],[L[0],L[1],.03],"arch"])}d(-s,-l,A,w),d(l,s,A,w),o.quad([-l,M,-1.5],[l,M,-1.5],[l,A,-1.5],[-l,A,-1.5],i,ss),o.quad([-l,M,0],[-l,M,-1.5],[-l,A,-1.5],[-l,A,0],[1,0,0],Gn),o.quad([l,M,0],[l,M,-1.5],[l,A,-1.5],[l,A,0],[-1,0,0],Gn),o.quad([-l,M,0],[l,M,0],[l,M,-1.5],[-l,M,-1.5],n,1.02),r.push([[-l,M,.03],[-l,A,.03],"arch"],[[l,M,.03],[l,A,.03],"arch"]),v&&r.push([[-l,M,.03],[l,M,.03],"arch"]);for(const[_,P]of[[-l-.5,-l],[l,l+.5]])d(_,P,A-.3,A,.12,1.03);const q=.5;d(-s-p,-s+p,M,w-.6,q,1.03),o.quad([-s-p,M,0],[-s-p,M,q],[-s-p,w-.6,q],[-s-p,w-.6,0],[-1,0,0],.95),o.quad([-s+p,M,0],[-s+p,M,q],[-s+p,w-.6,q],[-s+p,w-.6,0],[1,0,0],.95),d(-s-p-.14,-s+p+.14,w-.6,w,q+.1,1.05),r.push([[-s-p,M,q],[-s-p,w-.6,q],"column"],[[-s+p,M,q],[-s+p,w-.6,q],"column"]);const V=.62;d(-s,s,w,m,V,1.04),o.quad([-s,w,0],[s,w,0],[s,w,V],[-s,w,V],u,.8),o.quad([-s,m,0],[s,m,0],[s,m,V],[-s,m,V],n,1.06),r.push([[-s,w,V],[s,w,V],"band"],[[-s,m,V],[s,m,V],"course"])}const f=t[3],y=t[4];return d(-s,s,f,y-1.4),d(-s-.42,-s+.42,f+1,y-1.4,.3,1.03),o.quad([-s-.42,f+1,0],[-s-.42,f+1,.3],[-s-.42,y-1.4,.3],[-s-.42,y-1.4,0],[-1,0,0],.95),o.quad([-s+.42,f+1,0],[-s+.42,f+1,.3],[-s+.42,y-1.4,.3],[-s+.42,y-1.4,0],[1,0,0],.95),r.push([[-s-.42,f+1,.3],[-s-.42,y-1.4,.3],"column"],[[-s+.42,f+1,.3],[-s+.42,y-1.4,.3],"column"]),d(-s,s,f,f+1,.3,1.03),o.quad([-s,f+1,0],[s,f+1,0],[s,f+1,.3],[-s,f+1,.3],n,1.06),r.push([[-s,f+1,.3],[s,f+1,.3],"band"]),d(-s,s,y-1.4,y,.7,1.05),o.quad([-s,y-1.4,0],[s,y-1.4,0],[s,y-1.4,.7],[-s,y-1.4,.7],u,.8),r.push([[-s,y-1.4,.7],[s,y-1.4,.7],"band"],[[-s,y,.7],[s,y,.7],"rim"]),{geometry:o.finish(),edges:r}}const pn={rim:Jn.landmark*1.5,course:Jn.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function wi(e={},t=ho()){const o=(e.length_m??188)/2,r=(e.width_m??156)/2,i=e.height_m??48,n=e.bays??80,u=pa.map(X=>X*i/48),s=Qo(o,r,n),l=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]),{geometry:p,edges:d}=vi(l,u),f=Oo(t),y=new St(Xo),h=new fo;h.name="amphitheatre";const g=[],m=[],c=[];for(let X=0;X<n;X++){const gt=s[X],Y=s[(X+1)%n],Ct=Math.hypot(Y[0]-gt[0],Y[1]-gt[1]),Ut=(Y[0]-gt[0])/Ct,ut=(Y[1]-gt[1])/Ct,W=[(gt[0]+Y[0])/2,(gt[1]+Y[1])/2];let D=[ut,-Ut];D[0]*W[0]+D[1]*W[1]<0&&(D=[-D[0],-D[1]]);const at=[Ut,0,ut],bt=[D[0],0,D[1]],xt=at[2]*bt[0]-at[0]*bt[2]>0?-1:1,It=Ct/l*xt,tt={o:[W[0],0,W[1]],x:[at[0]*It,0,at[2]*It],z:bt};c.push(tt),ao(g,tt.o,tt.x,[0,1,0],tt.z,y);for(const[jt,Xt,Ot]of d){const Ft=Ae=>[tt.o[0]+tt.x[0]*Ae[0]+tt.z[0]*Ae[2],Ae[1],tt.o[2]+tt.x[2]*Ae[0]+tt.z[2]*Ae[2]],Me=Ft(jt),ye=Ft(Xt);m.push(Me[0],Me[1],Me[2],ye[0],ye[1],ye[2],pn[Ot]??1)}}const v=ko(p,f,"arcade.bay",n);v.fill([g]),h.add(v.object);const w=[],A=[],M=[],E=[];let q=0;const V=new St(la),_=(X,gt,Y,Ct,Ut)=>{const ut=[gt[0]-X[0],gt[1]-X[1],gt[2]-X[2]],W=[Y[0]-X[0],Y[1]-X[1],Y[2]-X[2]];let D=[ut[1]*W[2]-ut[2]*W[1],ut[2]*W[0]-ut[0]*W[2],ut[0]*W[1]-ut[1]*W[0]];D[0]*Ut[0]+D[1]*Ut[1]+D[2]*Ut[2]<0&&([gt,Y]=[Y,gt],D=D.map(bt=>-bt));const at=Math.hypot(...D)||1;for(const bt of[X,gt,Y])w.push(...bt),A.push(D[0]/at,D[1]/at,D[2]/at),M.push(Ct.r,Ct.g,Ct.b),E.push(Math.max(0,bt[1]));q++},P=X=>y.clone().multiplyScalar(X),L=Math.min(o,r)*.69,st=1.5,O=[[0,i,null],[2.6,i,P(1.03)],[2.6,i*.86,P(.92)],[13,i*.74,P(.97)],[13,i*.66,P(.88)],[L*.55,i*.36,P(.99)],[L-4,i*.09,P(.95)],[L,i*.09,P(1)],[L,st,P(.86)]],H=(X,gt)=>Qo(o-X,r-X,n).map(Y=>[Y[0],gt,Y[1]]);let rt=H(O[0][0],O[0][1]);for(let X=1;X<O.length;X++){const gt=H(O[X][0],O[X][1]);for(let Y=0;Y<n;Y++){const Ct=(Y+1)%n,ut=Math.abs(O[X][1]-O[X-1][1])<1e-6?[0,1,0]:[-rt[Y][0],Math.abs(O[X][0]-O[X-1][0])>.1?Math.hypot(rt[Y][0],rt[Y][2]):0,-rt[Y][2]];_(rt[Y],rt[Ct],gt[Ct],O[X][2],ut),_(rt[Y],gt[Ct],gt[Y],O[X][2],ut)}if(X===3||X===5||X===6)for(let Y=0;Y<n;Y++){const Ct=(Y+1)%n;m.push(...gt[Y],...gt[Ct],pn.seat)}if(X===1)for(let Y=0;Y<n;Y++){const Ct=(Y+1)%n;m.push(...gt[Y],...gt[Ct],pn.band)}rt=gt}for(let X=0;X<n;X++)_(rt[X],rt[(X+1)%n],[0,st,0],V,[0,1,0]);const ct=P(.5);for(let X=0;X<n;X+=2){const gt=c[X],Y=u[3]+(i-u[3])*.42,Ct=.75,Ut=(W,D)=>[gt.o[0]+gt.x[0]*W+gt.z[0]*.06,D,gt.o[2]+gt.x[2]*W+gt.z[2]*.06],ut=[Ut(-Ct,Y),Ut(Ct,Y),Ut(Ct,Y+1.7),Ut(-Ct,Y+1.7)];_(ut[0],ut[1],ut[2],ct,gt.z),_(ut[0],ut[2],ut[3],ct,gt.z);for(let W=0;W<4;W++)m.push(...ut[W],...ut[(W+1)%4],pn.window)}const Et=new Xe,Tt=w.length/3;Et.setAttribute("position",new Wt(new Float32Array(w),3)),Et.setAttribute("normal",new Wt(new Float32Array(A),3)),Et.setAttribute("color",new Wt(new Float32Array(M),3)),Et.setAttribute("height",new Wt(new Float32Array(E),1)),Et.setAttribute("mat",new Wt(new Float32Array(Tt).fill(Bt.stone),1)),Et.setAttribute("ruv",new Wt(new Float32Array(Tt*2),2));const _t=new to(Et,f);_t.name="bowl",h.add(_t);const Rt=Wo(new Float32Array(m),{...t,uInkFade:{value:new zo(2600,7e3)}},{opacity:.8});return Rt.name="amphitheatre-ink",h.add(Rt),h.traverse(X=>{X.frustumCulled=!1}),h.userData={triangles:n*p.userData.triangles+q+m.length/7*2,edges:m.length/7,dispose(){v.dispose(),Et.dispose(),f.dispose(),Rt.geometry.dispose(),Rt.material.dispose()}},h}const bi=e=>(e.onBeforeCompile=t=>{t.fragmentShader=t.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;")},e.customProgramCacheKey=()=>"far-icon-fade",e),xi="#a68a6c";function Mi(e={},t=ho()){const o=(e.length_m??188)/2,r=(e.width_m??156)/2,i=e.heightScale??2.1,n=(e.height_m??48)*i,u=e.bays??16,s=pa.map(W=>W*n/48),l=Qo(o,r,u),p=new St(Xo),d=new St(la),f=new St(xi),y=[],h=[],g=[],m=[],c=[];let v=0;const w=(W,D,at,bt,Ht)=>{const xt=[D[0]-W[0],D[1]-W[1],D[2]-W[2]],It=[at[0]-W[0],at[1]-W[1],at[2]-W[2]];let tt=[xt[1]*It[2]-xt[2]*It[1],xt[2]*It[0]-xt[0]*It[2],xt[0]*It[1]-xt[1]*It[0]];tt[0]*Ht[0]+tt[1]*Ht[1]+tt[2]*Ht[2]<0&&([D,at]=[at,D],tt=tt.map(Xt=>-Xt));const jt=Math.hypot(...tt)||1;for(const Xt of[W,D,at])y.push(...Xt),h.push(tt[0]/jt,tt[1]/jt,tt[2]/jt),g.push(bt.r,bt.g,bt.b),m.push(Math.max(0,Xt[1]));v++},A=(W,D,at,bt,Ht,xt)=>{w(W,D,at,Ht,xt),w(W,at,bt,Ht,xt)},M=(W,D,at)=>c.push(W[0],W[1],W[2],D[0],D[1],D[2],at),E=W=>p.clone().multiplyScalar(W);for(let W=0;W<u;W++){const D=l[W],at=l[(W+1)%u],bt=Math.hypot(at[0]-D[0],at[1]-D[1]),Ht=[(D[0]+at[0])/2,(D[1]+at[1])/2];let xt=[(at[1]-D[1])/bt,-(at[0]-D[0])/bt];xt[0]*Ht[0]+xt[1]*Ht[1]<0&&(xt=[-xt[0],-xt[1]]);const It=[xt[0],0,xt[1]],tt=(Xt,Ot,Ft=0)=>[D[0]+(at[0]-D[0])*Xt+xt[0]*Ft,Ot,D[1]+(at[1]-D[1])*Xt+xt[1]*Ft];A(tt(0,0),tt(1,0),tt(1,n),tt(0,n),p,It);const jt=.6;for(let Xt=0;Xt<3;Xt++){const Ot=s[Xt],Ft=s[Xt+1],Me=Ft-Ot,ye=Ot+(Xt===0?0:.12*Me),Ae=Ft-.14*Me,he=.27,ee=he*bt,me=Math.max(ye+.2*Me,Ae-ee),ge=[],ze=.35;A(tt(.5-he,ye,ze),tt(.5+he,ye,ze),tt(.5+he,me,ze),tt(.5-he,me,ze),f,It);const We=5;for(let Nt=0;Nt<=We;Nt++){const x=Math.PI-Nt/We*Math.PI;ge.push([.5+Math.cos(x)*he,me+Math.sin(x)*(Ae-me)])}for(let Nt=0;Nt<We;Nt++)w(tt(.5,me,ze),tt(ge[Nt][0],ge[Nt][1],ze),tt(ge[Nt+1][0],ge[Nt+1][1],ze),f,It);const ft=[[.5-he,ye],...ge,[.5+he,ye]];for(let Nt=0;Nt+1<ft.length;Nt++)M(tt(ft[Nt][0],ft[Nt][1],jt),tt(ft[Nt+1][0],ft[Nt+1][1],jt),Mo.arch);Xt>0&&M(tt(0,ye,jt),tt(1,ye,jt),Mo.sill),M(tt(0,Ft,jt),tt(1,Ft,jt),Mo.course)}if(W%2===0){const Xt=s[3]+(n-s[3])*.38,Ot=(n-s[3])*.24;A(tt(.42,Xt,.35),tt(.58,Xt,.35),tt(.58,Xt+Ot,.35),tt(.42,Xt+Ot,.35),f,It)}M(tt(0,n,jt),tt(1,n,jt),Mo.rim),M(tt(0,0,jt),tt(1,0,jt),Mo.rim)}const q=u*2,V=Math.min(o,r)*.69,_=[[0,n,null],[3,n,E(1.03)],[4.5,n*.92,E(.78)],[16,n*.84,E(.95)],[V*.6,n*.68,E(.9)],[V-3,n*.6,E(.86)],[V,n*.56,E(.74)]],P=(W,D)=>Qo(o-W,r-W,q).map(at=>[at[0],D,at[1]]);let L=P(_[0][0],_[0][1]);for(let W=1;W<_.length;W++){const D=P(_[W][0],_[W][1]);for(let at=0;at<q;at++){const bt=(at+1)%q,xt=Math.abs(_[W][1]-_[W-1][1])<1e-6?[0,1,0]:[-L[at][0],Math.hypot(L[at][0],L[at][2])*.3,-L[at][2]];A(L[at],L[bt],D[bt],D[at],_[W][2],xt)}if(W===1||W===3||W===_.length-1)for(let at=0;at<q;at++)M(D[at],D[(at+1)%q],W===1?Mo.course:Mo.seat);L=D}for(let W=0;W<q;W++)w(L[W],L[(W+1)%q],[0,n*.56,0],d,[0,1,0]);const st=new Xe,O=y.length/3;st.setAttribute("position",new Wt(new Float32Array(y),3)),st.setAttribute("normal",new Wt(new Float32Array(h),3)),st.setAttribute("color",new Wt(new Float32Array(g),3)),st.setAttribute("height",new Wt(new Float32Array(m),1)),st.setAttribute("mat",new Wt(new Float32Array(O).fill(Bt.stone),1)),st.setAttribute("ruv",new Wt(new Float32Array(O*2),2));const H=bi(Oo(t)),rt=new to(st,H);rt.name="amphitheatre-far-wash";const ct=Qo(o,r,q),Et=[],Tt=[],_t=[];for(const[W,D]of ct){const at=Math.hypot(W/(r*r),D/(o*o))||1,bt=W/(r*r)/at,Ht=D/(o*o)/at;Et.push(W,0,D,W,n,D),Tt.push(bt*.7,-.7,Ht*.7,bt*.7,.7,Ht*.7)}const Rt=Et.length/3,X=Rt+1;Et.push(0,n,0,0,0,0),Tt.push(0,1,0,0,-1,0);for(let W=0;W<q;W++){const D=(W+1)%q,[at,bt,Ht,xt]=[2*W,2*W+1,2*D,2*D+1];_t.push(at,Ht,xt,at,xt,bt,bt,xt,Rt,Ht,at,X)}const gt=new Xe;gt.setAttribute("position",new Wt(new Float32Array(Et),3)),gt.setAttribute("normal",new Wt(new Float32Array(Tt),3)),gt.setIndex(_t);{const W=It=>new je(Et[3*It],Et[3*It+1],Et[3*It+2]),[D,at,bt]=[W(_t[0]),W(_t[1]),W(_t[2])],Ht=at.clone().sub(D).cross(bt.clone().sub(D)),xt=D.clone().add(at).add(bt);if(Ht.x*xt.x+Ht.z*xt.z<0){for(let It=0;It<_t.length;It+=3)[_t[It+1],_t[It+2]]=[_t[It+2],_t[It+1]];gt.setIndex(_t)}}const Y=new Co({uniforms:{uResolution:t.uResolution,uFade:t.uFade,uOpacity:{value:1},uOutlinePx:{value:2.2},uInk:{value:new St(Ge)}},vertexShader:`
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
      }`,side:Ks,transparent:!0,depthWrite:!1}),Ct=new to(gt,Y);Ct.name="amphitheatre-far-outline";const Ut=Wo(new Float32Array(c),t,{opacity:.92,depthBias:.02});Ut.material.onBeforeCompile=W=>{W.fragmentShader=W.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","vec3 p3 = fract(floor(gl_FragCoord.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); if (fract((p3.x + p3.y) * p3.z) < 1.0 - uFade) discard;")},Ut.material.customProgramCacheKey=()=>"far-icon-ink",Ut.name="amphitheatre-far-ink";const ut=new fo;return ut.name="amphitheatre-far",ut.add(rt,Ct,Ut),ut.traverse(W=>{W.frustumCulled=!1}),ut.userData={triangles:v+_t.length/3+c.length/7*2,edges:c.length/7,heightScale:i,dispose(){st.dispose(),H.dispose(),gt.dispose(),Y.dispose(),Ut.geometry.dispose(),Ut.material.dispose()}},ut}const Mo={rim:1.5,course:.75,sill:.5,arch:.55,seat:.7};function ki(e){const t=e.geometry,o=new Xe,r=t.attributes.position.clone();e.updateMatrixWorld(!0),r.applyMatrix4(e.matrixWorld),o.setAttribute("position",r),t.index&&o.setIndex(t.index.clone());const i=r.count,n=t.attributes.color,u=new Float32Array(i*3);for(let s=0;s<i;s++)u[s*3]=n?n.getX(s):1,u[s*3+1]=n?n.getY(s):1,u[s*3+2]=n?n.getZ(s):1;return o.setAttribute("color",new Wt(u,3)),o.computeVertexNormals(),o.setAttribute("height",new Wt(new Float32Array(i).fill(10),1)),o.setAttribute("mat",new Wt(new Float32Array(i),1)),o.setAttribute("ruv",new Wt(new Float32Array(i*2),2)),o.computeBoundingBox(),o.userData.triangles=(t.index?t.index.count:i)/3,o.userData.height=o.boundingBox.max.y,o}function Ai(e){const t=e.attributes.position,o=e.attributes.color;let r=1/0,i=-1/0;for(let d=0;d<t.count;d++)o.getY(d)>o.getX(d)&&(r=Math.min(r,t.getY(d)),i=Math.max(i,t.getY(d)));const n=new St(M0),u=new St(Xn[0]),s=new St(x0),l=new St(ca),p=new St;for(let d=0;d<t.count;d++){if(o.getY(d)>o.getX(d)){const f=(t.getY(d)-r)/Math.max(1e-6,i-r);f<.5?p.copy(n).lerp(u,f*2):p.copy(u).lerp(s,(f-.5)*2)}else p.copy(l);o.setXYZ(d,p.r,p.g,p.b)}return o.needsUpdate=!0,e}function zi(e,t){const o=new Map,r={ready:!1,failed:!1,get(i,n=1){for(const u of[n,1,2,0])if(o.has(`${i}_LOD${u}`))return o.get(`${i}_LOD${u}`);return null}};return new xs().load(e,i=>{i.scene.traverse(n=>{if(!n.isMesh)return;const u=ki(n);o.set(n.name,/^(pine|cypress)_/.test(n.name)?Ai(u):u)}),r.ready=!0,t?.()},void 0,()=>{r.failed=!0,console.warn("[city kit] failed to load",e)}),r}function _i(e,t){const o=[];for(const r of Object.values(e??{}))for(const i of t){const n=r?.[i];n?.author&&o.push(`${i}: ${n.author} (${String(n.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return o.length?`Kit models, made low poly: ${o.join(", ")}`:""}const Go=Array.isArray(vn?.landmarks)?vn.landmarks:[],Vn=Array.isArray(vn?.cities)?vn.cities:[],Ze=10,Kn=2,rs="#6babbc",is=13.5,ls=28,Mn=40,Si=e=>ls+(Mn-ls)*Oe(4,10,e),Ei=32,cs=[11.5,13.3],fs=[13.2,13.7],Fi=e=>1-Oe(fs[0],fs[1],e),hs=0,Qn=16.6,Ii=55,Pi=6e3,Ti=40075e3;function Oe(e,t,o){const r=Math.min(1,Math.max(0,(o-e)/(t-e)));return r*r*(3-2*r)}const Ri="#ecdcb8",Li="#d8b26e",Ls="#4e3a2a",Wi=35,us=.35,Ws=.7,Oi=e=>us+(Ws-us)*Oe(Mn,Mn*4,e),Ci=.07,Ni=.12,ds=(e,t)=>Ti*Math.cos(e*Math.PI/180)/(512*Math.pow(2,t)),qi=(e,t,o=Mn)=>Math.max(1,o*t/(Number(e)||100)),ps=(e,t)=>!Number.isFinite(t)||(e.from??-1/0)<=t&&t<=(e.to??1/0),Di=(e,t,o)=>Math.sin(e*.045+Math.sin(o*.03)*2.1)*.5+Math.sin(o*.052+t*.04+1.7)*.35+Math.sin((e+o)*.11+.6)*.15,ia=new vs({color:Ls,transparent:!0,opacity:Ws}),$i=(e,t)=>{e.onBeforeCompile=o=>{o.uniforms.uFade=t,o.fragmentShader=o.fragmentShader.replace("void main() {",`uniform float uFade;
float fadeHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  if (fadeHash(floor(gl_FragCoord.xy)) >= uFade) discard;`)},e.customProgramCacheKey=()=>"landmark-dither"},Hi=(e,t,o,r=null,i=null,n=null)=>{const u=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();u.deleteAttribute("uv");const s=u.attributes.position,l=new St(t),p=new Float32Array(s.count*3),d=new Float32Array(s.count),f=new je;for(let g=0;g<s.count;g++){f.fromBufferAttribute(s,g).applyMatrix4(e.matrixWorld);const m=r&&i?i(f):0,c=r?1-.4*m:1+Ci*Di(f.x,f.y,f.z)-Ni*(1-Math.min(1,f.y/(o*.35)));p[g*3]=l.r*c,p[g*3+1]=l.g*(r?1-.46*m:c),p[g*3+2]=l.b*(r?1-.54*m:c),d[g]=Math.max(0,f.y)}u.setAttribute("color",new Wt(p,3)),u.computeVertexNormals(),e.geometry=u,r?(u.setAttribute("height",new Wt(d,1)),e.material=Oo(r.uniforms)):(e.material=new ms({vertexColors:!0,flatShading:!0}),n&&$i(e.material,n));const y=new ys(u,Wi);if(r){const g=y.attributes.position,m=[],c=new je,v=new je;for(let w=0;w<g.count;w+=2){c.fromBufferAttribute(g,w).applyMatrix4(e.matrixWorld),v.fromBufferAttribute(g,w+1).applyMatrix4(e.matrixWorld);const A=c.distanceTo(v);Math.max(c.y,v.y)>o*.8&&(A<2||Math.abs(c.y-v.y)>A*.7)||m.push(g.getX(w),g.getY(w),g.getZ(w),g.getX(w+1),g.getY(w+1),g.getZ(w+1))}y.setAttribute("position",new _o(m,3))}const h=new gs(y,ia);e.add(h)},ji=(e,t,o=null)=>{const r=e.scene;r.updateMatrixWorld(!0);const i=new Ys().setFromObject(r),n=i.getSize(new je),u=n.x>n.z?"x":"z",s=(Number(t.length_m)||100)/Math.max(n.x,n.z),l=i.getCenter(new je),p=new fo;r.position.set(-l.x,-i.min.y,-l.z),p.add(r),p.scale.setScalar(s);const d=u==="x"?Math.PI/2:0;p.rotation.y=d-(Number(t.bearing)||0)*Math.PI/180,p.updateMatrixWorld(!0);const f=n.y*s,y=new Set(Array.isArray(t.ground)?t.ground:[]),h={value:1},g=[];p.traverse(v=>{v.isMesh&&g.push(v)});let m=null;if(o){const v=Math.max(n.x,n.z)*s/2,w=Math.min(n.x,n.z)*s/2,A=-p.rotation.y,M=Math.cos(A),E=Math.sin(A),q=L=>{const st=L.x*M+L.z*E,O=-L.x*E+L.z*M;return u==="x"?Math.hypot(st/v,O/w):Math.hypot(st/w,O/v)},V=1.5,_=[],P=new je;for(const L of g){const st=L.geometry.attributes.position;for(let O=0;O<st.count;O++){P.fromBufferAttribute(st,O).applyMatrix4(L.matrixWorld);const H=Math.max(0,Math.floor(P.y/V));_[H]=Math.max(_[H]??0,q(P))}}m=L=>{const st=Math.max(0,Math.floor(L.y/V)),O=Math.max(_[st]??0,_[st+1]??0,_[st-1]??0)||1,H=(O-q(L))/O;return Oe(.004,.02,H)*(1-Oe(.1,.16,H))}}for(const v of g){const w=`${v.name} ${v.material?.name||""}`;Hi(v,[...y].some(A=>w.includes(A))?o?la:Li:o?Xo:Ri,f,o,m,h)}p.traverse(v=>{v.frustumCulled=!1});const c=new fo;return c.add(p),c.userData.fade=o?o.uniforms.uFade:h,c};function tl(e,{beforeId:t,year:o}={}){let r=Number(o);const i=new za,n=new Qs;n.add(new Zs(16777215,1.9));const u=new Xs(16774102,1.6);u.position.set(-.6,1,-.5),n.add(u);let s=null;const l=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),p=l?ho():null,d=l?{uniforms:{...p,uFade:{value:1},uRise:{value:1}}}:null,f=l?new fo:null;if(f){f.name="horizon",f.add(yi()),f.add(pi()),f.visible=!1,n.add(f);const x=()=>{try{e.setSky({"sky-color":ks,"horizon-color":kn,"fog-color":Ms,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};e.isStyleLoaded?.()&&x(),e.once("load",x),e.once("idle",x);const C=()=>{const Q=e.getZoom()>=15?"none":"visible";for(const yt of["mountains","forests","chart-ridges","chart-tufts"])try{e.getLayer(yt)&&(e.getLayoutProperty(yt,"visibility")??"visible")!==Q&&e.setLayoutProperty(yt,"visibility",Q)}catch{}};e.on("zoomend",C),e.on("idle",C)}const y=new Map,h=x=>{const C=y.get(x.id);if(C)return typeof C=="string"?null:C;if(d&&x.city_look?.kind==="amphitheatre"){const Q=wi({length_m:x.length_m,...x.city_look},d.uniforms);Q.rotation.y=-((Number(x.bearing)||0)*Math.PI)/180;const yt=new fo;return yt.add(Q),yt.userData.fade=d.uniforms.uFade,yt.visible=!1,n.add(yt),y.set(x.id,yt),yt}return y.set(x.id,"pending"),new xs().load(x.model,Q=>{const yt=ji(Q,x,d);yt.visible=!1,n.add(yt),y.set(x.id,yt),e.triggerRepaint()},void 0,()=>{y.set(x.id,"failed"),console.warn("[map-landmarks] model failed to load",x.model)}),null},g=new za,m=ho();m.uMPerW.value=0,m.uCenterW.value=1,m.uSunDir.value=new je(-.8,.45,.4).normalize(),m.uShadeMul.value=zs("#d2b088");const c=new Map,v=x=>{if(x.city_look?.kind!=="amphitheatre")return null;let C=c.get(x.id);return C||(C=Mi({length_m:x.length_m,width_m:x.city_look.width_m,height_m:x.city_look.height_m,bays:x.city_look.far_bays??16},m),C.matrixAutoUpdate=!1,C.visible=!1,n.add(C),c.set(x.id,C)),C},w=new oo,A=new oo,M="landmarks-credit",E=[...new Set(Go.map(x=>x.attribution).filter(Boolean))].join(" · ");try{e.addSource(M,{type:"geojson",attribution:E,data:{type:"FeatureCollection",features:Go.map(x=>({type:"Feature",properties:{id:x.id},geometry:{type:"Point",coordinates:[x.lng,x.lat]}}))}}),e.addLayer({id:M,type:"circle",source:M,minzoom:hs,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const q=x=>({dem:`city-dem-${x.id}`,water:`city-water-${x.id}`});for(const x of Vn){const{dem:C,water:Q}=q(x);try{if(x.terrain&&!e.getSource(C)&&(e.addSource(C,{type:"raster-dem",url:`pmtiles://${location.origin}${x.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:x.terrain_maxzoom||12,attribution:x.attribution||""}),e.addSource(`${C}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${x.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:x.terrain_maxzoom||12}),e.addLayer({id:`${C}-shade`,type:"hillshade",source:`${C}-shade`,minzoom:Ze-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],Ze-1,0,Ze+1,.5],"hillshade-illumination-direction":315}},t&&e.getLayer(t)?t:void 0)),x.water&&!e.getSource(Q)){e.addSource(Q,{type:"geojson",data:`${location.origin}${x.water}`});const yt=t&&e.getLayer(t)?t:void 0;e.addLayer({id:`${Q}-area`,type:"fill",source:Q,minzoom:Ze-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":rs,"fill-opacity":["interpolate",["linear"],["zoom"],Ze-1,0,Ze,1]}},yt),e.addLayer({id:`${Q}-river`,type:"line",source:Q,minzoom:Ze-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":rs,"line-width":["interpolate",["exponential",2],["zoom"],Ze-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],Ze-1,0,Ze,1]}},yt),e.addLayer({id:`${Q}-ink`,type:"line",source:Q,minzoom:Ze,filter:["==",["get","kind"],"area"],paint:{"line-color":Ls,"line-width":.8,"line-opacity":.6}},yt)}}catch(yt){console.warn("[map-landmarks] city pack left out",x.id,yt)}}let V=null;const _=()=>{if(e.getZoom()<Ze)return null;const{lng:x,lat:C}=e.getCenter();return Vn.find(Q=>Q.terrain&&x>=Q.bbox[0]&&x<=Q.bbox[2]&&C>=Q.bbox[1]&&C<=Q.bbox[3])||null},P=l&&/[?&]ref=1\b/.test(location.search),L=13.3,st=18.2,O=17,H=14.2,rt=15.9,ct=16.2,Et=x=>{if(!l)return Kn;const C=Math.min(1,Math.max(0,(x-12)/(L-12)));return Math.round((Kn+(1-Kn)*C)*4)/4};let Tt=null;const _t=()=>{const x=_(),C=x?q(x).dem:null,Q=C?Et(e.getZoom()):null;if(!(C===V&&Q===Tt)){V=C,Tt=Q;try{e.setTerrain(C?{source:C,exaggeration:Q}:null)}catch{}}};e.on("moveend",_t),e.on("zoomend",_t),l&&(e.on("zoom",_t),e.on("move",_t)),_t();const Rt=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),X=new Map,gt=x=>{if(!x.fabric||x.fabric_preview&&!Rt)return null;const C=X.get(x.id);return C?C==="pending"?null:C:(X.set(x.id,"pending"),fetch(x.fabric).then(Q=>Q.json()).then(Q=>{X.set(x.id,{boxes:Q.boxes||[],group:null,grounded:!1,origin:{lng:x.fabric_origin[0],lat:x.fabric_origin[1]}}),e.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",x.id)),null)},Y=(x,C)=>{try{const Q=e.queryTerrainElevation([x,C]);return Number.isFinite(Q)?Math.max(0,Q):null}catch{return null}},Ct=x=>{const C=!!e.terrain&&Y(x.origin.lng,x.origin.lat)!==null;return x.group&&(x.grounded||!C)||(x.group&&(n.remove(x.group),x.group.traverse(Q=>{Q.geometry?.dispose?.(),Q.material?.dispose?.()})),x.group=r0(x.boxes,x.origin,C?(Q,yt)=>Y(Q,yt)??0:()=>0),x.grounded=C,x.group.visible=!1,n.add(x.group)),x.group},Ut="/timemap/assets/kit/kit-roman.glb",ut=["amphora","dolium","bowl"],W=l?zi(Ut,()=>e.triggerRepaint()):null;l&&fetch("/timemap/assets/kit/credits.json").then(x=>x.ok?x.json():null).then(x=>{const C=_i(x,ut),Q=Vn.find(Pe=>Pe.plan||Pe.street_m0);if(!C||!Q||e.getSource("city-kit-credit"))return;const[yt,At,ae,Kt]=Q.bbox;e.addSource("city-kit-credit",{type:"geojson",attribution:C,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(yt+ae)/2,(At+Kt)/2]}}}),e.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:st-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const D=new Map,at=x=>{const C=x.plan||x.street_m0;if(!l||!C)return null;const Q=D.get(x.id);if(Q)return Q==="pending"?null:Q;D.set(x.id,"pending");for(const yt of Go)if(yt.city_look&&ps(yt,r)){const At=h(yt);At&&(At.visible=!1)}return fetch(C).then(yt=>yt.json()).then(yt=>{const At={data:yt,dem:null,group:null,grounded:!1,retry:!0,removeGround:ai(e,yt,t,x.reference?{referenceUrl:x.reference,show:P}:void 0)};D.set(x.id,At),e.triggerRepaint();const ae=yt.lots.flatMap(ue=>ue.polygon).concat([yt.origin]),Kt=ae.map(ue=>ue[0]),Pe=ae.map(ue=>ue[1]),Dt=x.water?fetch(`${location.origin}${x.water}`).then(ue=>ue.json()).catch(()=>null):Promise.resolve(null);At.demWait=!0,Er().then(()=>{At.plantsIn=!0},()=>{At.plantsIn=!0}),Promise.all([hi(`${location.origin}${x.terrain}`,[Math.min(...Kt)-.019,Math.min(...Pe)-.014,Math.max(...Kt)+.019,Math.max(...Pe)+.014],x.terrain_maxzoom||12),Dt]).then(([ue,Je])=>{At.water=Je,At.dem=ue,At.demWait=!1,At.grounded=!1,At.retry=!0,It(At),e.triggerRepaint()}).catch(ue=>{At.demWait=!1,e.triggerRepaint(),console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",ue)})}).catch(()=>console.warn("[map-landmarks] street failed to load",x.id)),null};l&&typeof window<"u"&&(window.__m0=D);const bt=6,Ht=(x,C)=>typeof requestIdleCallback=="function"&&!C?requestIdleCallback(x,{timeout:100}):setTimeout(x,C),xt=(x,C)=>{if(!x.steps)return!0;const Q=performance.now(),yt=Q+C;let At;do At=x.steps.next();while(!At.done&&At.value!=="wait"&&performance.now()<yt);return typeof window<"u"&&(window.__citySlices??=[]).push(performance.now()-Q),At.done?(x.steps=null,x.group=At.value,x.grounded=!0,x.retry=!1,x.group.visible=!1,n.add(x.group),e.triggerRepaint(),!0):!1},It=x=>{if(x.group||x.steps||!x.dem)return;const C=x.dem(...x.data.origin)??0,Q=(At,ae)=>{const Kt=x.dem(At,ae);return Kt===null||Kt<=.5?C:Kt};x.steps=Rs(x.data,Q,{uniforms:p,kit:W,groundFar:x.dem,lowAt:x.dem.low??null,water:x.water??null,plants:Sr(),plantsPending:()=>!x.plantsIn});const yt=At=>{if(!x.steps)return;const ae=At&&!At.didTimeout?Math.min(12,Math.max(bt,At.timeRemaining())):bt;xt(x,ae)||Ht(yt,x.plantsIn?0:16)};Ht(yt,0)};let tt=null,jt=-1;const Xt=x=>{tt??=Wo([],p);const C=new Set([...s.compile(x,i),...s.compile(tt,i,n)]),Q=()=>[...C].map(Kt=>s.properties.get(Kt)?.currentProgram).filter(Boolean),yt=()=>{for(const Kt of Q())Kt.getUniforms?.()};if(!s.extensions.has("KHR_parallel_shader_compile")){setTimeout(yt,0);return}let At=0;const ae=()=>{Q().every(Kt=>Kt.isReady?.()!==!1)||++At>200?yt():setTimeout(ae,10)};setTimeout(ae,10)};let Ot=null;const Ft=(x,C)=>{const Q=!Ot;if(Ot={group:x,view:C},!Q)return;const yt=()=>{const At=Ot;if(At){if(At.group.userData.prepareNear(At.view,performance.now()+bt)){Ot=null;return}setTimeout(yt,0)}};setTimeout(yt,0)},Me=x=>{if(x.demWait)return null;if(x.dem)return It(x),xt(x,3*bt)?x.group:(e.triggerRepaint(),null);const C=!!e.terrain&&Tt===1&&(x.dem||(Y(...x.data.origin)??0)>.5);if(x.group&&(x.grounded||!C||!x.retry))return x.group;x.group&&(n.remove(x.group),x.group.userData.dispose());let Q=0;const yt=x.dem?(Kt,Pe)=>x.dem(Kt,Pe):Y,At=C?yt(...x.data.origin)??0:0,ae=(Kt,Pe)=>{const Dt=yt(Kt,Pe);return Dt===null||Dt<=.5?(Q++,At):Dt};return x.group=Xr(x.data,C?ae:()=>0,{uniforms:p,kit:W,groundFar:C&&x.dem?x.dem:null,lowAt:C&&x.dem?.low?x.dem.low:null,water:x.water??null}),x.grounded=C&&Q===0,x.retry=!1,x.group.visible=!1,n.add(x.group),x.group},ye=()=>{for(const x of D.values())if(x!=="pending"&&(x.data.views?.hero||x.data.view))return x.data.views?.hero||x.data.view;return null};e.on("idle",()=>{for(const x of[...X.values(),...D.values()])x==="pending"||!x.group||x.grounded||!e.terrain||(x.retry=!0,e.triggerRepaint())});let Ae=[];const he={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(x,C){s=new Js({canvas:x.getCanvas(),context:C,antialias:!0}),s.autoClear=!1,s.info.autoReset=!1,l&&typeof window<"u"&&(window.__cityRenderer=s)},render(x,C){if(!s)return;const Q=e.getZoom();if(Ae=[],Q<hs)return;s.info.reset();const yt=e.getCanvas(),At=yt.clientWidth,ae=yt.clientHeight,Kt=e.getCenter(),Pe=ds(Kt.lat,Q),Dt=e.transform?.cameraToCenterDistance||1.5*ae,ue=.5*ae/Dt,Je=Dt*Pe,so=e.getBearing()*Math.PI/180,uo=e.getPitch()*Math.PI/180,te=[Math.sin(so),-Math.cos(so)],Ce=Je*Math.sin(uo),So=(nt,ht)=>{const Mt=(nt-Kt.lng)*111320*Math.cos(Kt.lat*Math.PI/180)+te[0]*Ce,wt=-(ht-Kt.lat)*110574+te[1]*Ce;return Math.hypot(Mt,wt,Je*Math.cos(uo))};if(p){const nt=p;nt.uCenterW.value=Dt,nt.uMPerW.value=Pe;const ht=R0(Je);nt.uHaze.value.set(ht.haze[0],ht.haze[1]),nt.uInkFade.value.set(ht.ink[0],ht.ink[1]),nt.uResolution.value.set(x.drawingBufferWidth,x.drawingBufferHeight),nt.uPx.value=(1.5+.5*Oe(17.5,19,Q))*(window.devicePixelRatio||1)*(.27+.73*Oe(14.5,17.5,Q))*(1+.12*Oe(18,19.2,Q))}const z=nt=>{if(!e.terrain)return 0;const ht=(Number(nt.length_m)||100)*.9/111320;let Mt=1/0;for(let wt=0;wt<8;wt++){const pt=wt/8*Math.PI*2;try{const qt=e.queryTerrainElevation([nt.lng+ht*Math.cos(pt)/Math.cos(nt.lat*Math.PI/180),nt.lat+ht*Math.sin(pt)]);Number.isFinite(qt)&&(Mt=Math.min(Mt,qt))}catch{}}return Number.isFinite(Mt)?Math.max(0,Mt):0},U=nt=>{if(!l||!e.terrain||!nt.city_look)return null;for(const ht of D.values()){if(ht==="pending"||!ht.dem)continue;const Mt=ht.dem(nt.lng,nt.lat);if(Number.isFinite(Mt)&&Mt>.5)return Mt*(Tt??1)}return null},B=C?.shaderData?.variantName==="globe",J=C&&C.defaultProjectionData?C.defaultProjectionData.mainMatrix:C;let ot=!1,K=null;const zt=l?_():null,Pt=zt?at(zt):null;for(const nt of D.values())nt!=="pending"&&(nt!==Pt||Q<ct||!e.terrain)&&(nt.drawn=!1);if(Pt&&jt!==n.children.length){jt=n.children.length;try{Xt(n)}catch{}s.resetState()}Pt&&Pt.steps&&Q<H&&xt(Pt,bt);const dt=Pt&&Q>=H?Me(Pt):null;if(dt){n.children.forEach(de=>{de.isGroup&&de!==f&&(de.visible=de===dt)}),dt.updateMatrixWorld(!0);const[nt,ht]=Pt.data.origin,Mt=dt.userData.baseElevation;i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Rn([nt,ht],Mt,B)));const wt=dt.userData.uniforms,pt=new _a(0,0,1,0).applyMatrix4(i.projectionMatrix.clone().invert());Math.abs(pt.w)>1e-12&&wt.uEye.value.set(pt.x/pt.w,pt.y/pt.w,pt.z/pt.w),wt.uFade.value=Pt.grounded?1:0;const[qt,Gt]=dt.userData.local([Kt.lng,Kt.lat]),se={eye:[qt-te[0]*Ce,Gt-te[1]*Ce],forward:te,ahead:Ce*.6,enabled:Pt.grounded&&Q>=st,budget:8};if(Pt.grounded&&Q<st&&dt.userData.prepareNear){const de=Math.pow(2,Q-st),ie=Ce*de;Ft(dt,{eye:[qt-te[0]*ie,Gt-te[1]*ie],forward:te,ahead:ie*.6})}dt.userData.updateNear(se),dt.userData.nearPending&&e.triggerRepaint();for(const de of["ink","ink-near","ink-back"]){const ie=dt.getObjectByName(de);ie&&(ie.material.uniforms.uOpacity.value=.3+.6*Oe(14.8,17.5,Q))}const oe=new _a(qt+te[0]*6e4,0,Gt+te[1]*6e4,1).applyMatrix4(i.projectionMatrix);let re=null;for(const de of f.children)re=de.userData.uniforms,re.uHorizon.value=oe.w>0?oe.y/oe.w:2,re.uBearing.value=so,re.uTanHalf.value.set(ue*(At/ae),ue),re.uShow.value=Oe(16,17.5,Q);f.visible=oe.w>0&&re.uHorizon.value<1.05&&Q>=16;const ve=Math.max(.02,Oe(H,rt,Q));if(wt.uRise.value=ve,dt.scale.set(1,1,1),dt.updateMatrixWorld(!0),dt.userData.cull(i.projectionMatrix,f.visible&&Q>=17,Q<O,Q>=H+1.2),s.resetState(),Q<ct&&e.terrain&&s.clearDepth(),Q>=ct&&e.terrain&&!Pt.drawn){const de=q(zt).dem;let ie=!1;try{ie=e.isSourceLoaded(de)}catch{}Pt.drawn=ie&&Yr(Kt,Math.min(400,.3*ae*Pe),Pt.dem,Y)}!Pt.drawn&&Q>=ct&&e.triggerRepaint(),wt.uDeep.value=Q>=ct&&e.terrain&&Tt===1&&Pt.grounded&&Pt.drawn?1:0,s.render(n,i),l&&typeof window<"u"&&(window.__cityCam=i.projectionMatrix.clone()),f.visible=!1,ot=!0,K=dt.userData.stats()}else if(Q>=is&&!l){const nt=_(),ht=nt?gt(nt):null;if(ht){const Mt=Ct(ht);n.children.forEach(pt=>{pt.isGroup&&(pt.visible=pt===Mt)}),Mt.userData.ink.opacity=.25+.3*Oe(is,16.5,Q),Mt.updateMatrixWorld(!0);const wt=e.terrain?Y(ht.origin.lng,ht.origin.lat)??0:0;i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Rn([ht.origin.lng,ht.origin.lat],wt,B))),s.resetState(),e.terrain&&s.clearDepth(),s.render(n,i),ot=!0}}for(const nt of Go){if(!ps(nt,r))continue;const ht=ds(nt.lat,Q),Mt=Number(nt.length_m)||100,wt=ot&&nt.city_look?1:qi(Mt,ht,Si(Q)),pt=Mt*wt/ht,qt=e.project([nt.lng,nt.lat]);if(qt.x<-pt||qt.x>At+pt||qt.y<-pt||qt.y>ae+pt)continue;const Gt=ot?null:v(nt),se=Gt?Fi(Q):0;Ae.push({lm:nt,x:qt.x,y:qt.y,r:Math.max(pt*.55,14)});const oe=se<1?h(nt):null;if(oe){n.children.forEach(ve=>{ve.isGroup&&(ve.visible=ve===oe)}),oe.scale.setScalar(wt),oe.updateMatrixWorld(!0),oe.userData.fade&&(oe.userData.fade.value=1-se),ia.opacity=(1-se)*Oi(pt)*(l?.55+.45*(1-Oe(150,450,So(nt.lng,nt.lat))):1);const re=oe.getObjectByName("amphitheatre-ink");if(re){const ve=6.7*ae/(Math.max(1,So(nt.lng,nt.lat))*2*ue);re.userData.ownFade||(re.material.uniforms.uFade={value:1},re.userData.ownFade=!0),re.material.uniforms.uOpacity.value=(1-se)*(.3+.5*Oe(4,18,ve))}i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Rn([nt.lng,nt.lat],U(nt)??z(nt),B))),s.resetState(),e.terrain&&!ot&&s.clearDepth(),s.render(n,i)}if(se>0){const re=Oe(cs[0],cs[1],Q),ve=90-e.getPitch(),de=Math.min(ve,Ei),ie=(de+(ve-de)*re)*Math.PI/180,Fe=1+(1/Gt.userData.heightScale-1)*re;w.makeRotationY((e.getBearing()-(Number(nt.bearing)||0))*Math.PI/180),A.makeScale(1,Fe,1),Gt.matrix.makeRotationX(ie).multiply(w).multiply(A),Gt.matrixWorldNeedsUpdate=!0,Gt.updateMatrixWorld(!0);const $t=pt/Mt;g.projectionMatrix.set(2*$t/At,0,0,2*qt.x/At-1,0,2*$t/ae,0,1-2*qt.y/ae,0,0,-1/(2*Mt),.3,0,0,0,1);const Ne=typeof window<"u"&&window.devicePixelRatio||1;m.uFade.value=se,m.uResolution.value.set(x.drawingBufferWidth,x.drawingBufferHeight),m.uPx.value=Ne*(.85+.35*Oe(30,90,pt));const Te=Gt.getObjectByName("amphitheatre-far-outline").material.uniforms;Te.uOutlinePx.value=Ne*1.4,Te.uOpacity.value=se,Gt.getObjectByName("amphitheatre-far-ink").material.uniforms.uOpacity.value=.92*se,n.children.forEach(No=>{No.isGroup&&(No.visible=No===Gt)}),s.resetState(),s.clearDepth(),s.render(n,g)}}s.resetState(),l&&typeof window<"u"&&(window.__cityStats={calls:s.info.render.calls,triangles:s.info.render.triangles,city:K})}};e.addLayer(he);const ee=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],me=()=>ee.some(x=>e[x]?.isEnabled?.()),ge=x=>Ae.find(C=>Math.hypot(x.x-C.x,x.y-C.y)<=C.r);let ze=!1;const We=x=>{const C=ee.filter(At=>e[At]?.isEnabled?.());C.forEach(At=>e[At].disable()),ze=!0;const Q=()=>{ze=!1,C.forEach(At=>e[At]?.enable?.())};e.once("moveend",Q);const yt=l?ye():null;if(yt){yt.fov&&e.setVerticalFieldOfView(yt.fov),e.flyTo({center:yt.center,zoom:Math.min(yt.zoom,e.getMaxZoom()),pitch:yt.pitch,bearing:yt.bearing,duration:7e3,essential:!0});return}e.flyTo({center:[x.lng,x.lat],zoom:Math.min(Qn,e.getMaxZoom()),pitch:Ii,bearing:e.getBearing(),duration:Pi,essential:!0})},ft=x=>{if(ze||!me())return;const C=ge(x.point);C&&e.getZoom()<Qn-.5&&We(C.lm)},Nt=x=>{const C=!ze&&me()&&ge(x.point)&&e.getZoom()<Qn-.5;e.getCanvas().style.cursor=C?"pointer":""};return e.on("click",ft),e.on("mousemove",Nt),{setYear(x){r=Number(x),e.triggerRepaint()},flyTo(x){const C=Go.find(Q=>Q.id===x);C&&We(C)},destroy(){e.off("click",ft),e.off("mousemove",Nt),e.off("moveend",_t),e.off("zoomend",_t),e.off("zoom",_t),e.off("move",_t);for(const x of D.values())x!=="pending"&&x.removeGround?.();try{V&&e.setTerrain(null)}catch{}try{e.getLayer("map-landmarks")&&e.removeLayer("map-landmarks")}catch{}try{e.getLayer(M)&&e.removeLayer(M),e.getSource(M)&&e.removeSource(M)}catch{}n.traverse(x=>{x.geometry?.dispose?.(),x.material!==ia&&x.material?.dispose?.()})}}}export{Vn as CITIES,Ze as CITY_ZOOM,is as FABRIC_ZOOM,Ei as FAR_ELEV,fs as FAR_FADE,cs as FAR_MORPH,ls as ICON_MIN_PX,Mn as ICON_PX,Go as LANDMARKS,tl as addMapLandmarks,Fi as farShare,Si as iconPx,qi as iconScale,Oi as inkAt,ds as metresPerPixel,ps as standsIn};
