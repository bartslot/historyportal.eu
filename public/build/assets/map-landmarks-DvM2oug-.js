import{Color as Tt,BufferGeometry as eo,Float32BufferAttribute as Io,Mesh as ao,MeshLambertMaterial as _s,DoubleSide as nn,LineSegments as Ss,EdgesGeometry as Es,LineBasicMaterial as Fs,Group as mo,Vector3 as Ue,Vector2 as Fo,ShaderMaterial as jo,InstancedMesh as Is,InstancedBufferAttribute as Ps,BufferAttribute as Wt,InstancedBufferGeometry as er,InstancedInterleavedBuffer as or,InterleavedBufferAttribute as Nn,Matrix4 as co,Quaternion as nr,DataTexture as Fa,RedFormat as Ia,UnsignedByteType as ar,NearestFilter as Pa,FloatType as sr,Frustum as rr,Sphere as ir,BackSide as lr,Camera as Ta,Scene as cr,AmbientLight as fr,DirectionalLight as hr,WebGLRenderer as ur,Vector4 as Ra,Box3 as dr}from"./three.module-CpB-wl7P.js";import{G as Ts}from"./GLTFLoader-Cx-cYDhM.js";import{a as qn}from"./maplibre-compat-DILjYZnq.js";import{e as pr}from"./earcut-CLHqjTcc.js";import{_ as La}from"./vite-helpers-DqutJMZx.js";import{w as mr}from"./lesson-map-BleXbJqA.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const gr=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],yr=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],wn={landmarks:gr,cities:yr},Wa=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],Oa=["#c8835f","#bf7756","#cf9068","#b86f4f"],vr="#4e3a2a",Ca=.4,br=.45,Na=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},xr=(e,t,o)=>{const n=o<8?2+Math.floor(e()*2):3+Math.floor(e()*3);return Math.min(n*3.3,6+Math.max(t,o))};function wr(e,t,o=()=>0){const n=111320*Math.cos(t.lat*Math.PI/180),i=110574,s=o(t.lng,t.lat),c=Na(e.length*7919),a=[],l=[],p=new Tt,u=(M,F,C,K)=>{a.push(...M,...F,...C);for(let _=0;_<3;_++)l.push(K.r,K.g,K.b)},f=(M,F,C,K,_)=>{u(M,F,C,_),u(M,C,K,_)},m=M=>Math.hypot((M[0]-t.lng)*n,(M[1]-t.lat)*i),h=Math.min(...[0,1].map(M=>Math.max(...e.map(F=>Math.abs((F[M]-(M?t.lat:t.lng))*(M?i:n))))))||1,g=Na(4243),y=e.filter(M=>{const F=m(M)/h;return F<.6||g()>(F-.6)/.4});for(const[M,F,C,K,_,P]of y){const L=P&&P>3?Math.min(P,30):xr(c,C,K),st=(M-t.lng)*n,N=-(F-t.lat)*i,H=o(M,F)-s,rt=_*Math.PI/180,gt=[Math.sin(rt),-Math.cos(rt)],Ft=[Math.cos(rt),Math.sin(rt)],Mt=(Rt,lt,Qt)=>[st+gt[0]*Rt+Ft[0]*lt,Qt,N+gt[1]*Rt+Ft[1]*lt],At=C/2,jt=K/2;p.set(Wa[Math.floor(c()*Wa.length)]).multiplyScalar(.94+c()*.1);const ft=p.clone().multiplyScalar(.9),dt=[[-At,-jt],[At,-jt],[At,jt],[-At,jt]];for(let Rt=0;Rt<4;Rt++){const[lt,Qt]=dt[Rt],[Lt,Nt]=dt[(Rt+1)%4],Jt=H+L*.3;f(Mt(lt,Qt,H),Mt(Lt,Nt,H),Mt(Lt,Nt,Jt),Mt(lt,Qt,Jt),ft),f(Mt(lt,Qt,Jt),Mt(Lt,Nt,Jt),Mt(Lt,Nt,H+L),Mt(lt,Qt,H+L),p)}const tt=new Tt(Oa[Math.floor(c()*Oa.length)]).multiplyScalar(.95+c()*.1),Pt=tt.clone().multiplyScalar(.82),zt=At+Ca,ht=jt+Ca,q=Math.min(ht*br,6),G=Math.max(0,zt-ht),et=H+L+q,yt=[Mt(-zt,-ht,H+L),Mt(zt,-ht,H+L),Mt(zt,ht,H+L),Mt(-zt,ht,H+L)],Ot=Mt(-G,0,et),_t=Mt(G,0,et);f(yt[0],yt[1],_t,Ot,tt),f(yt[2],yt[3],Ot,_t,Pt),u(yt[1],yt[2],_t,tt),u(yt[3],yt[0],Ot,Pt)}const d=new eo;d.setAttribute("position",new Io(a,3)),d.setAttribute("color",new Io(l,3)),d.computeVertexNormals();const b=new ao(d,new _s({vertexColors:!0,flatShading:!0,side:nn})),x=new Ss(new Es(d,30),new Fs({color:vr,transparent:!0,opacity:.45})),k=new mo;return k.add(b,x),k.traverse(M=>{M.frustumCulled=!1}),k.userData.ink=x.material,k}const Mr="#eee0c6",Rs="#ead6b8",Ls="#cbe4f8",Sn="#f4f1e6",kr="#b4c296",Ar="#c6d1bd",zr="#dfeaf2",Ve="#3a2a1e",Zo=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],qa=["#f2d7a8","#efcaa8"],Yo=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],tn="#faebd3",ma="#e6c88e",Mn="#fbf3e6",Da="#fff8ef",$a="#ecdcbc",Co="#d9e3bd",oa="#eadcbd",Ha="#7c7690",_r="#fdf5e8",Sr=.3,Go={size:5,lift:.1,deep:.1,toneWall:.08,toneRoof:.12},ja={lift:.3,sat:1.05},Er="#8f7862",Fr="#8f7862",Ir="#6b5747",Pr="#b98a5c",Tr="#9a6f47",Rr="#e2ab85",Lr="#efe2c6",Ba=["#f6eeda","#edd9b8","#e6c4a2"],Wr="#b9cfd2",Ws="#c3d2a0",na=["#999e50","#8a9248","#a3a657"],Or="#c4c56f",Cr="#717a40",ga="#a07c58",Nr={azimuth:315,altitude:50},qr=(e=Nr)=>{const t=e.azimuth*Math.PI/180,o=e.altitude*Math.PI/180;return new Ue(Math.sin(t)*Math.cos(o),Math.sin(o),-Math.cos(t)*Math.cos(o)).normalize()},aa={landmark:1.8,eave:1.8,corner:1.05,side:1.3,ridge:.95,frame:.75,fine:.6,scallop:.7},Dr=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],$r="#2a1c11",Hr="#a9d6f5",jr="#fdfbf6",Br="#9fbfd6",Ua=.045,Ur=.06,fo=.48,Gr=.42,Dn=.52,sa=.15,Vr=.045,en=64,Ht={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},ra=[650,3600],ia=[500,1300],Kr=e=>({haze:[Math.max(ra[0],e*1.3),Math.max(ra[1],e*3)],ink:[Math.max(ia[0],e*1.2),Math.max(ia[1],e*2.6)]}),go=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new Fo(...ra)},uInkFade:{value:new Fo(...ia)},uPx:{value:1},uResolution:{value:new Fo(1,1)},uFade:{value:1},uSunDir:{value:qr()},uHazeCol:{value:new Tt(Mr)},uShadeMul:{value:Os()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uDeep:{value:0},uFlat:{value:new Fo(ja.lift,ja.sat)},uEye:{value:new Ue(0,1e6,0)}});function Os(e=_r){const t=new Tt(e);return new Ue(t.r,t.g,t.b)}const Qr=`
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
  vec2 uv2 = ruv / ${en.toFixed(1)};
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
}`,Zr=`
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
const float POOL_M = ${Go.size.toFixed(2)};   // pigment pooling (palette.js)
const float POOL_LIFT = ${Go.lift.toFixed(3)};
const float POOL_TONE_WALL = ${Go.toneWall.toFixed(3)};
const float POOL_TONE_ROOF = ${Go.toneRoof.toFixed(3)};
const float POOL_DEEP = ${Go.deep.toFixed(3)};
const float ROUND = ${sa.toFixed(3)};
const float LIP = ${Vr.toFixed(3)};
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
  vec3 nT = normalize(vec3(ROUND * x2 / (0.47 * ${fo.toFixed(2)} * sqrt(1.0 - x2 * x2)), LIP * perM.y, 1.0));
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
  vec2 gq0 = q * vec2(${fo.toFixed(2)}, ${Dn.toFixed(2)}) + id * 3.7;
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
  float mPx = ${fo.toFixed(2)} * fw.x;                                   // metres to a pixel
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

  vec3 col = vColor * (1.0 + ${Ua.toFixed(3)} * drift(vWorld));

  if (abs(vMat - 1.0) < 0.5) {
    // The roof field, drawn as the target's pen draws a near roof: every curved tile a little barrel, lit on its round
    // and darker into the joints, its lower end a scalloped arc, and a fine pen line along that arc and up every joint
    // (the course lines the target inks one by one). Tile to tile the clay varies. Everything fades with the size of
    // a course on screen, so a far roof is a calm wash.
    vec2 t = vRuv / vec2(${fo.toFixed(2)}, ${Dn.toFixed(2)});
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
      vec2 perM = 1.0 / vec2(${fo.toFixed(2)}, ${Dn.toFixed(2)});
      vec3 V = normalize(vWorld - uEye);
      vec2 dir = vec2(dot(V, Eu), dot(V, Sv)) * perM / max(-dot(V, N), 0.2);   // tiles travelled per metre of depth
      vec3 sun = normalize(uSunDir);
      vec3 L = vec3(dot(sun, Eu), dot(sun, Sv), max(dot(sun, N), 0.25));
      vec3 base = vColor * (1.0 + ${Ua.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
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
    float t = vRuv.y / ${Gr.toFixed(2)};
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

  col *= 1.0 - ${Ur.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
}`;function Ho(e=go(),t={}){const o=new jo({uniforms:e,vertexShader:Qr,fragmentShader:Zr,vertexColors:!0,side:nn,transparent:!1,depthWrite:!0,depthTest:!0});return o.defines={},t.variants&&(o.defines.VARIANTS=""),t.hideNear&&(o.defines.HIDE_NEAR=""),o}const Ga=19,Va=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Xr=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Jr=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function an(e=0){const t=[],o=[],n=[],i=[];let s=0;const c=(p,u,f,m,h=1,g=null)=>{let y=Xr(Va(u,p),Va(f,p)),[d,b,x]=g??[[0,0],[0,0],[0,0]];const k=Jr(y,m)<0;k&&([u,f]=[f,u],[b,x]=[x,b],y=y.map(_=>-_));const M=Math.hypot(...y);if(M<1e-12)return;let[F,C,K]=Array.isArray(h)?h:[h,h,h];k&&([C,K]=[K,C]);for(const[_,P,L]of[[p,d,F],[u,b,C],[f,x,K]])t.push(_[0],_[1],_[2]),o.push(y[0]/M,y[1]/M,y[2]/M),n.push(L,L,L),i.push(P[0],P[1]);s++};return{tri:c,quad:(p,u,f,m,h,g=1,y=null)=>{c(p,u,f,h,g,y&&[y[0],y[1],y[2]]),c(p,f,m,h,g,y&&[y[0],y[2],y[3]])},finish:()=>{const p=new eo,u=t.length/3;return p.setAttribute("position",new Wt(new Float32Array(t),3)),p.setAttribute("normal",new Wt(new Float32Array(o),3)),p.setAttribute("color",new Wt(new Float32Array(n),3)),p.setAttribute("height",new Wt(new Float32Array(u).fill(10),1)),p.setAttribute("mat",new Wt(new Float32Array(u).fill(e),1)),p.setAttribute("ruv",new Wt(new Float32Array(i),2)),p.userData.triangles=s,p},count:()=>s}}function ho(e,t,o,n,i,s){e.push(o[0],o[1],o[2],0,n[0],n[1],n[2],0,i[0],i[1],i[2],0,t[0],t[1],t[2],1,s.r,s.g,s.b)}function So(e,t,o,n=256){let i=null;const s=new mo;s.name=`piece-${o}`;const c=a=>{i&&(s.remove(i),i.dispose()),i=new Is(e,t,a),i.instanceColor=new Ps(new Float32Array(a*3),3),i.frustumCulled=!1,i.name=o,i.count=0,s.add(i)};return c(n),{object:s,get mesh(){return i},get count(){return i.count},triangles:()=>i.count*(e.userData.triangles??0),fill(a){let l=0;for(const m of a)l+=m.length/Ga;l>i.instanceMatrix.count&&c(Math.ceil(l*1.3));const p=i.instanceMatrix.array,u=i.instanceColor.array;let f=0;for(const m of a)for(let h=0;h<m.length;h+=Ga,f++){for(let g=0;g<16;g++)p[f*16+g]=m[h+g];u[f*3]=m[h+16],u[f*3+1]=m[h+17],u[f*3+2]=m[h+18]}i.count=l,i.visible=l>0,i.instanceMatrix.needsUpdate=!0,i.instanceColor.needsUpdate=!0},dispose(){i.dispose(),e.dispose()}}}const vn=.15,$n=.17,Cs=(e,t)=>Array.from({length:t+1},(o,n)=>{const i=Math.PI*(1-n/t);return[Math.cos(i)*e,Math.sin(i)*e]});function Yr(){const e=an(Ht.plaster),t=sa+.004,o=-.1,n=.08,i=Cs(1,4).map(([a,l])=>[a*fo*.47,l*sa-t]);for(let a=0;a<4;a++){const[l,p]=[i[a],i[a+1]],u=[(l[0]+p[0])/2,(l[1]+p[1])/2+t,0];e.quad([l[0],l[1],o],[p[0],p[1],o],[p[0],p[1],n],[l[0],l[1],n],u,1)}const s=[0,-t+.012,n];for(let a=0;a<4;a++)e.tri(s,[i[a][0],i[a][1],n],[i[a+1][0],i[a+1][1],n],[0,0,1],[.12,a===0?.3:.38,a===3?.3:.38]);const c=fo/2;return e.quad([-c,-t,n+.01],[c,-t,n+.01],[c,-.004,-.06],[-c,-.004,-.06],[0,1,1],.6),e.finish()}function t0(){const e=an(Ht.cover),t=Cs(1,4);for(let o=0;o<4;o++){const[n,i]=[t[o],t[o+1]],s=[(n[0]+i[0])/2,(n[1]+i[1])/2,0];e.quad([n[0],n[1],0],[i[0],i[1],0],[i[0],i[1],1],[n[0],n[1],1],s,1,[[0,0],[0,0],[0,en],[0,en]])}for(const[o,n]of[[0,-1],[1,1]])for(let i=1;i<4;i++)e.tri([t[0][0],t[0][1],o],[t[i][0],t[i][1],o],[t[i+1][0],t[i+1][1],o],[0,0,n],.9);return e.finish()}function e0(){const e=an(Ht.plaster),t=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],o=.06,n=.01;for(let i=0;i<t.length-1;i++){e.tri([0,0,o],[t[i][0],t[i][1],o],[t[i+1][0],t[i+1][1],o],[0,0,1],1);const s=[(t[i][0]+t[i+1][0])/2,(t[i][1]+t[i+1][1])/2-.12,0];e.quad([t[i][0],t[i][1],n],[t[i+1][0],t[i+1][1],n],[t[i+1][0],t[i+1][1],o],[t[i][0],t[i][1],o],s,.85)}return e.tri([t[0][0],0,n],[t[3][0],t[3][1],n],[t[6][0],0,n],[0,0,-1],.8),e.tri([t[1][0],t[1][1],n],[t[3][0],t[3][1],n],[t[5][0],t[5][1],n],[0,0,-1],.8),e.finish()}const No=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],qo=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],bn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],kn=e=>{const t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function xn(e,t,o){const n=No(t,e),i=Math.hypot(...n)||1,s=[n[0]/i,n[1]/i,n[2]/i],c=No(o,e),a=bn(c,s),l=kn([c[0]-s[0]*a,c[1]-s[1]*a,c[2]-s[2]*a]);let p=qo(s,l);return p[1]<0&&(p=p.map(u=>-u)),{e:s,f:l,n:p,len:i,uv:u=>{const f=No(u,e);return[bn(f,s)-i/2,bn(f,l)]}}}const o0=e=>e<.5?0:2*Math.floor((e/2-.16)/fo)+1;function n0(e,t,o,n,i,s=null,c=i){const a=xn(t,o,n),l=o0(a.len),p=a.f.map(y=>-y),u=a.n,f=qo(u,p),m=[0,1,0],h=kn([a.e[0],0,a.e[2]]);let g=qo(h,m);bn(g,p)<0&&(g=g.map(y=>-y));for(let y=-(l-1)/2;y<=(l-1)/2;y++){const d=a.len/2+y*fo,b=[t[0]+a.e[0]*d,t[1]+a.e[1]*d,t[2]+a.e[2]*d];ho(e,b,f,u,p,i),s&&ho(s,[b[0]+u[0]*.02,b[1]+u[1]*.02,b[2]+u[2]*.02],qo(m,g),m,g,c)}return l}function a0(e,t,o,n,i=vn){const s=Math.hypot(...No(o,t));if(s<.3)return;const c=.8*i/s,a=No(o,t);t=[t[0]-a[0]*c,t[1]-a[1]*c,t[2]-a[2]*c],o=[o[0]+a[0]*c,o[1]+a[1]*c,o[2]+a[2]*c];const l=No(o,t);let p=qo([0,1,0],l);Math.hypot(...p)<1e-6&&(p=[1,0,0]),p=kn(p);const u=kn(qo(l,p)),f=.25*i;ho(e,[t[0]-u[0]*f,t[1]-u[1]*f,t[2]-u[2]*f],p.map(m=>m*i),u.map(m=>m*i),l,n)}function s0(){const e=an(Ht.timber),t=.5,o=[[[-t,-t,t],[t,-t,t],[t,t,t],[-t,t,t],[0,0,1],1],[[-t,-t,-t],[t,-t,-t],[t,t,-t],[-t,t,-t],[0,0,-1],1],[[t,-t,-t],[t,-t,t],[t,t,t],[t,t,-t],[1,0,0],1],[[-t,-t,-t],[-t,-t,t],[-t,t,t],[-t,t,-t],[-1,0,0],1],[[-t,t,-t],[t,t,-t],[t,t,t],[-t,t,t],[0,1,0],1.04],[[-t,-t,-t],[t,-t,-t],[t,-t,t],[-t,-t,t],[0,-1,0],.78]];for(const[n,i,s,c,a,l]of o)e.quad(n,i,s,c,a,l);return e.finish()}const An=[0,1,0],po=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],la=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Be(e,t,o,n,i,s,c,a,l){ho(e,t.at(o,n,i),po(t.dir,s),po(An,c),po(t.out,a),l)}function Ao(e,t,o,n,i,s){const c=t.at(o[0],o[1],o[2]),a=t.at(n[0],n[1],n[2]),l=[a[0]-c[0],a[1]-c[1],a[2]-c[2]],p=Math.hypot(...l);if(p<1e-6)return;let u=la(l,Math.abs(l[1])/p>.99?t.out:An);const f=Math.hypot(...u)||1;u=po(u,i/f);let m=la(u,l);const h=Math.hypot(...m)||1;m=po(m,i/h),ho(e,[(c[0]+a[0])/2,(c[1]+a[1])/2,(c[2]+a[2])/2],l,m,u,s)}const Ye={w:.36,h:1.15,t:.04},Ka=[0,20,150,168];function r0(e,t,o,n,i,s,c,a){const l=c*Math.PI/180,p=-s*Math.cos(l),u=Math.sin(l),f=[o+s*i,.03],m=f[0]+p*Ye.w/2,h=f[1]+u*Ye.w/2,g=[t.dir[0]*p+t.out[0]*u,0,t.dir[2]*p+t.out[2]*u];let y=la(g,An);y[0]*t.out[0]+y[2]*t.out[2]<0&&(y=po(y,-1)),ho(e,t.at(m,n+Ye.h/2,h),po(g,Ye.w),po(An,Ye.h),po(y,Ye.t),a);const d=[];for(const x of[.22,.78]){const k=n+Ye.h*x,M=F=>{const C=t.at(f[0]+p*Ye.w*F,k,f[1]+u*Ye.w*F);return[C[0]+y[0]*.03,C[1],C[2]+y[2]*.03]};d.push([M(.08),M(.92)])}const b=x=>{const k=t.at(f[0]+p*Ye.w*.5,x,f[1]+u*Ye.w*.5);return[k[0]+y[0]*.03,k[1],k[2]+y[2]*.03]};return d.push([b(n+.04),b(n+Ye.h-.04)]),d}function i0(e,t,o,n,i,s,c,a,l){const u=i+.14,f=n-o,m=(o+n)/2,h=[],g=f>3.6,y=g?.13:.08,d=g?.12:.08,b=g?.085:.05;Be(e,t,m,i+.14/2+.02,s/2,f,.1,s,a);const x=g?Math.max(5,Math.round(f/.9)+1):f>2.8?4:3;for(let _=0;_<x;_++)Be(e,t,o+.12+(f-.24)*_/(x-1),i-.05,(s+.12)/2,.12,.14,s+.12,l);g&&Be(e,t,m,i-.02,s+.02,f+.1,.2,.1,l);const k=s-.05,M=g?Math.max(3,Math.round(f/1.25)):0,F=g?Array.from({length:M+1},(_,P)=>o+.06+(f-.12)*P/M):f>2.6?[o+.05,m,n-.05]:[o+.05,n-.05];for(const _ of F)Be(e,t,_,u+c/2+(g?.06:0),k,y,c+(g?.12:0),y,a);for(const _ of[o+.05,n-.05])Be(e,t,_,u+c/2,.05,y,c,y,l);for(const[_,P]of[[u+c,d],[u+.12,g?.09:.06]]){Be(e,t,m,_,k,f,P,g?.11:.08,a);for(const L of[o+.05,n-.05])Be(e,t,L,_,s/2,.07,P,s,l)}const C=u+.15,K=u+c-.04;for(let _=0;_<F.length-1;_++){const[P,L]=[F[_]+y/2,F[_+1]-y/2];Ao(e,t,[P,C,k],[L,K,k],b,a),Ao(e,t,[P,K,k],[L,C,k],b,a),g||h.push([t.at(P,C,k+.04),t.at(L,K,k+.04)],[t.at(P,K,k+.04),t.at(L,C,k+.04)])}for(const _ of[o+.05,n-.05])Ao(e,t,[_,C,.08],[_,K,k-.04],b,l),Ao(e,t,[_,K,.08],[_,C,k-.04],b,l);if(g){const _=F.filter((P,L)=>L===0||L===F.length-1||L%2===0);for(const P of _){const L=Math.min(Math.max(P,o+.25),n-.25);Be(e,t,L,i-.55,.05,.16,.95,.1,l),Ao(e,t,[L,i-.92,.1],[L,i-.1,s*.78],.11,l),Ao(e,t,[L,i-.13,.08],[L,i-.13,s*.85],.1,l)}}else for(const _ of[o+.3,n-.3])Ao(e,t,[_,i-.8,.04],[_,i-.1,s*.82],.1,l);return h}const ca=1e-9,Qa=e=>{let t=0;for(let o=0;o<e.length;o++){const n=e[o],i=e[(o+1)%e.length];t+=n[0]*i[1]-i[0]*n[1]}return t};function l0(e){let t=e.map(a=>[a[0],a[1]]),o=e.map((a,l)=>l),n=e.map((a,l)=>l);if(Qa(t)<0){const a=t.length;t=t.slice().reverse(),o=t.map((l,p)=>(2*a-2-p)%a),n=n.slice().reverse()}const i=[],s=[{pts:t,src:o,vid:n}];let c=0;for(;s.length&&c++<40;){const a=s.pop(),l=a.pts.length;if(l<3)continue;let p=-1;for(let d=0;d<l&&p<0;d++){const b=a.pts[(d+l-1)%l],x=a.pts[d],k=a.pts[(d+1)%l],M=[x[0]-b[0],x[1]-b[1]],F=[k[0]-x[0],k[1]-x[1]],C=Math.hypot(...M)*Math.hypot(...F);C>ca&&(M[0]*F[1]-M[1]*F[0])/C<-.1&&(p=d)}if(p<0||l<4){i.push(a);continue}const u=a.pts[p],f=a.pts[(p+l-1)%l],m=[u[0]-f[0],u[1]-f[1]];let h=null;for(let d=0;d<l;d++){if(d===p||d===(p+l-1)%l)continue;const b=a.pts[d],x=a.pts[(d+1)%l],k=[x[0]-b[0],x[1]-b[1]],M=m[0]*k[1]-m[1]*k[0];if(Math.abs(M)<ca)continue;const F=((b[0]-u[0])*k[1]-(b[1]-u[1])*k[0])/M,C=((b[0]-u[0])*m[1]-(b[1]-u[1])*m[0])/M;F>1e-6&&C>=-1e-6&&C<=1+1e-6&&(!h||F<h.t)&&(h={t:F,m:d,s:C,at:[u[0]+m[0]*F,u[1]+m[1]*F]})}if(!h){i.push(a);continue}const g={pts:[],src:[],vid:[]},y={pts:[],src:[],vid:[]};for(let d=p;g.pts.push(a.pts[d]),g.src.push(a.src[d]),g.vid.push(a.vid[d]),d!==h.m;d=(d+1)%l);h.s<1-1e-6?(g.pts.push(h.at),g.src.push(-1),g.vid.push(-1)):g.src[g.src.length-1]=-1,h.s<1-1e-6&&(y.pts.push(h.at),y.src.push(a.src[h.m]),y.vid.push(-1));for(let d=(h.m+1)%l;d!==p;d=(d+1)%l)y.pts.push(a.pts[d]),y.src.push(a.src[d]),y.vid.push(a.vid[d]);y.pts.push(u),y.src.push(-1),y.vid.push(a.vid[p]),s.push(g,y)}return i.push(...s),i.filter(a=>a.pts.length>=3&&Math.abs(Qa(a.pts))>.02)}const Hn=(e,t,o)=>{const n=[],i=e.length;for(let s=0;s<i;s++){const c=e[s],a=e[(s+1)%i],l=t(c),p=t(a),u=l<=1e-9,f=p<=1e-9;if(u&&n.push(c),u!==f){const m=l/(l-p),h={x:c.x+(a.x-c.x)*m,z:c.z+(a.z-c.z)*m,label:u?o:c.label};n.push(h)}}return n};function c0(e,t,o=null,n=null){const i=e.length,s=e.map((h,g)=>{const y=e[(g+1)%i],d=Math.hypot(y[0]-h[0],y[1]-h[1])||1,b=(y[0]-h[0])/d,x=(y[1]-h[1])/d;return{a:h,nx:-x,nz:b,len:d}}),c=(h,g,y)=>(g-s[h].a[0])*s[h].nx+(y-s[h].a[1])*s[h].nz,a=h=>s[h].len<1?0:t[h].over||0;let l=e.map((h,g)=>{const y=(g+i-1)%i,d=a(y),b=a(g);if(o?.has(g))return{x:h[0],z:h[1],label:`P${g}`};const x=s[y].nx*s[g].nz-s[y].nz*s[g].nx;if(Math.abs(x)<.2){const _=Math.min(d,b),P=s[y].nx+s[g].nx,L=s[y].nz+s[g].nz,st=Math.hypot(P,L)||1;return{x:h[0]-P/st*_,z:h[1]-L/st*_,label:`P${g}`}}const k=(-d*s[g].nz+b*s[y].nz)/x,M=(-b*s[y].nx+d*s[g].nx)/x,F=Math.hypot(k,M),C=1.5*Math.max(d,b,.01),K=F>C?C/F:1;return{x:h[0]+k*K,z:h[1]+M*K,label:`P${g}`}});for(let h=0;h<i;h++)a(h)>0||s[h].len<.05||(l=Hn(l,g=>-c(h,g.x,g.z),`P${h}`));for(const h of n??[])l=Hn(l,g=>-((g.x-h.a[0])*h.n[0]+(g.z-h.a[1])*h.n[1]),`P${h.edge}`);const p=[],u=new Map;for(let h=0;h<i;h++){if(!t[h].eave||s[h].len<.05)continue;const g=p.find(y=>s[h].nx*s[y].nx+s[h].nz*s[y].nz>.9995&&Math.abs(c(y,s[h].a[0],s[h].a[1]))<.05);if(g!==void 0){u.get(g).push(h);continue}p.push(h),u.set(h,[h])}const f=[];let m=0;for(const h of p){let g=l;for(const y of p)if(y!==h&&(g=Hn(g,d=>c(h,d.x,d.z)-c(y,d.x,d.z),`F${y}`),g.length<3))break;if(!(g.length<3)){g=g.map(y=>({...y,d:c(h,y.x,y.z)}));for(const y of g)m=Math.max(m,y.d);f.push({edge:h,group:u.get(h),ring:g})}}return{faces:f,maxD:m,dist:c,eaves:p}}function f0(e,t,o){const n=e.length,i=e[t],s=e[(t+1)%n];if(!o.eaves.length)return[{t:0,d:0},{t:1,d:0}];const c=p=>{const u=i[0]+(s[0]-i[0])*p,f=i[1]+(s[1]-i[1])*p;let m=1/0;for(const h of o.eaves)m=Math.min(m,o.dist(h,u,f));return Math.max(0,m)},a=[0,1],l=o.eaves.map(p=>[o.dist(p,i[0],i[1]),o.dist(p,s[0],s[1])]);for(let p=0;p<l.length;p++)for(let u=p+1;u<l.length;u++){const f=l[p][0]-l[u][0],m=l[p][1]-l[u][1];if(Math.abs(f-m)<ca)continue;const h=f/(f-m);h>1e-4&&h<1-1e-4&&a.push(h)}return a.sort((p,u)=>p-u),a.filter((p,u)=>u===0||p-a[u-1]>1e-4).map(p=>({t:p,d:c(p)}))}const io=3.2,jn=.45,h0=.2,u0=.25,Za=Math.tan(15*Math.PI/180),d0=Math.tan(22*Math.PI/180),ya=1.5,p0=12,m0=60;let Xa=0;function Ns(e,t,o="house"){const n=Math.min(Number.isFinite(e)?Math.max(0,e):0,p0),i=Math.min(Number.isFinite(t)?Math.max(0,t):0,m0);return(n!==e&&e>0||i!==t&&t>0)&&(!Xa&&typeof console<"u"&&console.warn(`[city] ${o}: walls ${e?.toFixed?.(1)} m + ${t?.toFixed?.(1)} m under the ground cut to ${n.toFixed(1)} + ${i.toFixed(1)} (a bad ground height; more may follow unlogged)`),Xa++),{podium:n,deep:i}}const g0=.5,y0=350,v0=["insula","domus","shop","warehouse"],Ja=.12,Ya=.9,Ro=1.4,cn=2.7,b0=.1,ts=1.3,x0=.45,xe=.04,qe=1,w0=3,Ke=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},Lo=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],M0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],k0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],le=(e,t,o)=>Math.max(t,Math.min(o,e)),De=[0,1,0];function qs(e){const t=e.polygon.map(h=>[h[0],h[1]]);t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop();const o=t.length,n=new Set(e.shared??[]),i=t.reduce((h,g)=>h+g[0],0)/o,s=t.reduce((h,g)=>h+g[1],0)/o,c=e.front??[i,s],a=h=>{const g=t[h],y=t[(h+1)%o],d=y[0]-g[0],b=y[1]-g[1],x=d*d+b*b||1,k=le(((c[0]-g[0])*d+(c[1]-g[1])*b)/x,0,1);return Math.hypot(c[0]-(g[0]+k*d),c[1]-(g[1]+k*b))};let l=-1;for(let h=0;h<o;h++)!n.has(h)&&(l<0||a(h)<a(l))&&(l=h);l<0&&(l=0);let p=0;for(let h=0;h<o;h++)p+=t[h][0]*t[(h+1)%o][1]-t[(h+1)%o][0]*t[h][1];p=Math.abs(p)/2;const u=t[l],f=t[(l+1)%o],m=Math.hypot(f[0]-u[0],f[1]-u[1])||1;return{poly:t,n:o,street:l,cx:i,cz:s,area:p,width:m,depth:p/m}}function A0(e,t){if(Math.max(1,e.floors|0||2)>=3)return"insula";if(e.shops)return"shop";const n=((e.seed??1)>>>3)%10;return t.area>=150&&n<2?"warehouse":t.area>=95&&t.depth>=9?"domus":"shop"}function z0(e,t,o,n=Ke(e.seed??1),i={}){const s=i.detail?1:0,c=s===1&&i.eaves!==!1,a=Ke(((e.seed??1)>>>0^2654435769)>>>0),l=qs(e),{poly:p,n:u,street:f,cx:m,cz:h}=l,g=v0.includes(e.type)?e.type:A0(e,l),y=new Set(e.shared??[]),d=Math.max(1,e.floors|0||2),b=t-ya-(e.podium??0),x=Math.max(0,e.deep??0),k=b-x,M=t+d*io;e.front;const F=new Tt(n()<.125?qa[Math.floor(n()*qa.length)]:Zo[Math.floor(n()*Zo.length)]),C=new Tt(Yo[Math.floor(n()*Yo.length)]).multiplyScalar(.93+n()*.12),K=r=>({eave:r.clone().multiplyScalar(1.03),ridge:r.clone().multiplyScalar(.94)}),_=C.clone().multiplyScalar(.7),P=K(C),L=K(C.clone().multiplyScalar(.94+n()*.1)),st=Za+n()*(d0-Za),N=new Tt(Rr).multiplyScalar(.95+n()*.1),H=(g==="warehouse"?n()<.6:g==="insula"&&n()<.15)&&!e.monument;e.monument&&F.set(tn).lerp(new Tt(Zo[0]),.4);const rt=g==="warehouse"&&H?N:F,gt=H?N:F,Ft=rt.clone().multiplyScalar(.76),Mt=rt.clone().multiplyScalar(.88),At=gt.clone().multiplyScalar(.88),jt=gt.clone().multiplyScalar(.74),ft=F.clone().multiplyScalar(1.05),dt=F.clone().multiplyScalar(.86),tt=new Tt(Fr),Pt=new Tt(Er),zt=new Tt(Pr),ht=new Tt(Tr),q=new Tt(tn);new Tt(ga);const G=[],et=[],yt=[],Ot=[],_t=[],Rt=[],lt=[],Qt=[],Lt=[],Nt=[],Jt=[],ue=(r,w,A)=>!e.clear||e.clear[r.i]===void 0||e.clear[r.i]<=w?!0:e.hang?e.hang(A,w):!1,Bt={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let ye=0,ve=0,Qe=0,qt=0,Yt=0,de=0;const pe=Ke(((e.seed??1)>>>0^5370206)>>>0),Se=Ke(((e.seed??1)>>>0^239589)>>>0),ne=Ke(((e.seed??1)>>>0^41953)>>>0),v=(r,w,A,T,O,W=0,I=Ht.plaster,B=null)=>{let[S,X,ot]=Array.isArray(O)?O:[O,O,O],[Y,R,V]=B??[null,null,null],E=M0(Lo(w,r),Lo(A,r));k0(E,T)<0&&([w,A]=[A,w],[X,ot]=[ot,X],[R,V]=[V,R],E=[-E[0],-E[1],-E[2]]);const ut=Math.hypot(...E);if(!(ut<1e-9)){E=E.map(vt=>vt/ut);for(const[vt,Dt,te]of[[r,S,Y],[w,X,R],[A,ot,V]])G.push(vt[0],vt[1],vt[2]),et.push(E[0],E[1],E[2]),yt.push(Dt.r,Dt.g,Dt.b),Ot.push(x>0&&vt[1]<b-1e-4?vt[1]-b:Math.max(0,vt[1]-t)),_t.push(W),Rt.push(I),lt.push(te?te[0]:0,te?te[1]:0);ye++}},D=(r,w,A,T,O,W,I,B)=>{v(r,w,A,O,W,I,B),v(r,A,T,O,W,I,B)},Z=(r,w,A,T,O)=>{const W=xn(r,w,A);v(r,w,A,De,[O.eave,O.eave,O.ridge],0,Ht.roof,[W.uv(r),W.uv(w),W.uv(A)]),T&&v(r,A,T,De,[O.eave,O.ridge,O.ridge],0,Ht.roof,[W.uv(r),W.uv(A),W.uv(T)])},Q=(r,w,A)=>{A&&Qt.push([r[0],r[1],r[2],w[0],w[1],w[2],A])},St=C.clone().multiplyScalar(1.06),ce=(r,w,A,T,O=P)=>{!c||!T||n0(Bt.eave,r,w,A,O.eave,T==="eave"&&g==="domus"&&!e.back&&!e.court?Bt.antefix:null,St)},ae=(r,w,A,T,O=P)=>{if(!T)return;if(!c){Q(r,w,T);return}ce(r,w,A,T,O);const W=xn(r,w,A),I=W.f.map(ot=>-ot),B=W.n,S=[B[1]*I[2]-B[2]*I[1],B[2]*I[0]-B[0]*I[2],B[0]*I[1]-B[1]*I[0]],X=(ot,Y,R,V)=>[ot[0]+S[0]*Y+B[0]*R+I[0]*V,ot[1]+S[1]*Y+B[1]*R+I[1]*V,ot[2]+S[2]*Y+B[2]*R+I[2]*V];Q(X(r,0,-.155,.085),X(w,0,-.155,.085),T)},ke=C.clone().multiplyScalar(.99),me=(r,w,A=vn)=>{s&&a0(Bt.imbrex,r,w,ke,A)},Ee=r=>{const w=p[r],A=p[(r+1)%u],T=Math.hypot(A[0]-w[0],A[1]-w[1]),O=(A[0]-w[0])/(T||1),W=(A[1]-w[1])/(T||1);let I=W,B=-O;return(m-(w[0]+A[0])/2)*I+(h-(w[1]+A[1])/2)*B>0&&(I=-I,B=-B),{i:r,len:T,out:[I,0,B],dir:[O,0,W],sh:o?.[r]??0,at:(X,ot,Y=0)=>[w[0]+O*X+I*Y,ot,w[1]+W*X+B*Y]}},Ut=(r,w,A,T,O,W,I=0,B=r.sh,S=Ht.plaster)=>D(r.at(w,T,I),r.at(A,T,I),r.at(A,O,I),r.at(w,O,I),r.out,W,B,S),Ne=(r,w,A,T,O,W,I=xe,B=Ht.window)=>{const S=r.at(w,T,I),X=r.at(A,T,I),ot=r.at(A,O,I),Y=r.at(w,O,I);v(S,X,ot,r.out,W,r.sh,B,[[0,0],[1,0],[1,1]]),v(S,ot,Y,r.out,W,r.sh,B,[[0,0],[1,1],[0,1]])},yo=r=>{const w=M-.05;if(!s){Ut(r,0,r.len,M-qe,w,Ft,0,r.sh,Ht.band);return}Ut(r,0,r.len,M-qe,M-qe*.55,Mt,0,r.sh,Ht.band),Ut(r,0,r.len,M-qe*.55,w,Ft,0,r.sh,Ht.band)},We=(r,w,A,T,O,W,I)=>{const B=[...new Set([T,O,...I.flatMap(E=>[E.y0,E.y1])])].filter(E=>E>=T&&E<=O).sort((E,ut)=>E-ut);let S=null;for(let E=0;E<B.length-1;E++){const ut=B[E],vt=B[E+1];if(vt-ut<1e-6)continue;const Dt=I.filter(Ct=>Ct.y0<=ut+1e-6&&Ct.y1>=vt-1e-6).sort((Ct,at)=>Ct.s0-at.s0);if(!Dt.length){S??=ut;continue}S!==null&&(Ut(r,w,A,S,ut,W),S=null);let te=w;for(const Ct of Dt)Ct.s0>te+1e-4&&Ut(r,te,Ct.s0,ut,vt,W),te=Math.max(te,Ct.s1);te<A-1e-4&&Ut(r,te,A,ut,vt,W)}S!==null&&Ut(r,w,A,S,O,W);const X=W.clone().multiplyScalar(.9),ot=W.clone().multiplyScalar(.78),Y=W.clone().multiplyScalar(1.02),R=r.dir,V=[-R[0],0,-R[2]];for(const E of I){const ut=-E.depth;E.bare?Ne(r,E.s0,E.s1,E.y0,E.y1,E.back,ut):Ut(r,E.s0,E.s1,E.y0,E.y1,E.back,ut,1,Ht.opening),D(r.at(E.s0,E.y0),r.at(E.s0,E.y0,ut),r.at(E.s0,E.y1,ut),r.at(E.s0,E.y1),R,X,r.sh),D(r.at(E.s1,E.y0),r.at(E.s1,E.y0,ut),r.at(E.s1,E.y1,ut),r.at(E.s1,E.y1),V,X,r.sh),D(r.at(E.s0,E.y1),r.at(E.s1,E.y1),r.at(E.s1,E.y1,ut),r.at(E.s0,E.y1,ut),[0,-1,0],ot,1),D(r.at(E.s0,E.y0),r.at(E.s1,E.y0),r.at(E.s1,E.y0,ut),r.at(E.s0,E.y0,ut),De,Y,r.sh);const vt=[r.at(E.s0,E.y0,.02),r.at(E.s1,E.y0,.02),r.at(E.s1,E.y1,.02),r.at(E.s0,E.y1,.02)];for(let Dt=0;Dt<4;Dt++)Q(vt[Dt],vt[(Dt+1)%4],E.bare?"fine":"frame");E.frame&&(Ut(r,E.s0-.12,E.s0,E.y0,E.y1,z,.012),Ut(r,E.s1,E.s1+.12,E.y0,E.y1,z,.012),Ut(r,E.s0-.12-.05,E.s1+.12+.05,E.y1,E.y1+.16,z,.012),Q(r.at(E.s0-.12-.05,E.y1+.16,.012+.01),r.at(E.s1+.12+.05,E.y1+.16,.012+.01),"frame"))}},Ze=(r,w,A,T,O,W,I=.95)=>{const B=le(Math.floor(r.len/cn),1,6),S=le(W,2,r.len-1),X=le(r.len/B*(T+.5),S/2+.3,r.len-S/2-.3),ot=X-S/2,Y=X+S/2,R=t+O*io+.25,V=.14,E=.95,ut=[r.at(ot,0,0),r.at(Y,0,0),r.at(Y,0,I),r.at(ot,0,I)].map(vt=>[vt[0],vt[2]]);if(ue(r,R-.75,ut)){if(Jt.push({wall:r.i,kind:"balcony",y0:R-.75,ring:ut}),w.push({s0:X-.5,s1:X+.5,y0:R+V,y1:Math.min(R+V+2,M-qe),depth:.25,back:tt}),s){for(const[vt,Dt]of i0(Bt.box,r,ot,Y,R,I,E,zt,ht))Q(vt,Dt,"fine");Q(r.at(ot,R+V+E+.04,I),r.at(Y,R+V+E+.04,I),"side"),Q(r.at(ot,R-.02,I+.02),r.at(Y,R-.02,I+.02),"side")}else{Ut(r,X-.5,X+.5,R+V,R+V+2,tt,xe,1,Ht.opening),D(r.at(ot,R+V,0),r.at(Y,R+V,0),r.at(Y,R+V,I),r.at(ot,R+V,I),De,zt,0,Ht.timber),D(r.at(ot,R,0),r.at(Y,R,0),r.at(Y,R,I),r.at(ot,R,I),[0,-1,0],ht,1,Ht.timber),Ut(r,ot,Y,R,R+V+E,zt,I);for(const vt of[ot,Y]){const Dt=vt===ot?[-1,1]:[1,-1],te=Lo(r.at(Dt[0],0,0),r.at(0,0,0));D(r.at(vt,R,0),r.at(vt,R,I),r.at(vt,R+V+E,I),r.at(vt,R+V+E,0),te,ht,r.sh,Ht.timber),v(r.at(vt+Dt[1]*.25,R,0),r.at(vt+Dt[1]*.25,R,I*.9),r.at(vt+Dt[1]*.25,R-.75,0),te,ht,1,Ht.timber)}Q(r.at(ot,R+V+E,I),r.at(Y,R+V+E,I),"corner"),Q(r.at(ot,R,I),r.at(Y,R,I),"corner"),Q(r.at(ot,R,I),r.at(ot,R+V+E,I),"corner"),Q(r.at(Y,R,I),r.at(Y,R+V+E,I),"corner")}A.push({f:O,k:T}),Nt.includes("balcony")||Nt.push("balcony")}},fe=Ya/2,so=(r,w,A,T=[],O=1,W=!1)=>{const I=le(Math.floor(r.len/cn),1,6),B=r.len/I;let S=0;for(let X=O;X<d;X++)for(let ot=0;ot<I&&S<w;ot++){if(A&&[].concat(A).some(Ct=>Ct.f===X&&Ct.k===ot)||n()<b0)continue;const Y=le(B*(ot+.5)+(n()-.5)*.3,fe+.6,Math.max(fe+.6,r.len-fe-.6)),R=t+X*io+.8,V=a()<x0,E=a()<.6,ut=a()<.5?-1:1,vt=[Ka[Math.floor(a()*4)],Ka[Math.floor(a()*4)]],Dt=V?E?[[-1,vt[0]],[1,vt[1]]]:[[ut,vt[0]]]:[];if(Y-fe>.3&&Y+fe<r.len-.3&&!T.some(Ct=>Ct.s0<Y+fe+.1&&Ct.s1>Y-fe-.1&&Ct.y0<R+Ro&&Ct.y1>R))if(S++,ve++,Qe+=Dt.length,s){const Ct=!W||c;if(T.push({s0:Y-fe,s1:Y+fe,y0:R,y1:R+Ro,depth:Ja,back:Pt,bare:!Ct,frame:Ct}),W||(Be(Bt.box,r,Y,R-.04,.05,Ya+.2,.08,.14,Bo),Yt++),Ct&&!Dt.length){const at=-Ja+.015;for(const Vt of[-.5,0,.5])Q(r.at(Y+Vt*fe,R,at),r.at(Y+Vt*fe,R+Ro,at),"fine")}for(const[at,Vt]of Ct?Dt:[]){de++;for(const[$t,Zt]of r0(Bt.box,r,Y,R,fe,at,Vt,r.sh>.5?ht:zt))Q($t,Zt,"fine")}}else{Ne(r,Y-fe,Y+fe,R,R+Ro,Pt);for(const[Ct,at]of W?[]:Dt)at>=90?Ut(r,Y+Ct*(fe+.04)+Math.min(0,Ct)*.32,Y+Ct*(fe+.04)+Math.max(0,Ct)*.32,R-.03,R+Ro+.03,zt,xe,r.sh,Ht.timber):Ut(r,Y+Math.min(0,Ct)*fe,Y+Math.max(0,Ct)*fe,R,R+Ro,zt,xe*1.5,r.sh,Ht.timber)}}return I},Bo=q.clone().lerp(F,.35).multiplyScalar(1.1),z=q.clone().lerp(F,.5).multiplyScalar(1.07),$=q.clone().multiplyScalar(1.02),U=new Tt(Ir),J=U.clone().multiplyScalar(1.12),nt=U.clone().multiplyScalar(1.2),j=new Tt(1,1,1),pt={amphora:new Tt(1.12,2.15,3.3),dolium:new Tt(1.36,2.95,4.3),bowl:new Tt(1.39,3.3,5)},it=(r,w,A,T,O,W)=>{const I=pe()*Math.PI*2,B=Math.cos(I)*W,S=Math.sin(I)*W;ho(Bt[r],w.at(A,T,O),[B,0,S],[0,W,0],[-S,0,B],Se()<.7?pt[r]:j)},ct=r=>{const w=g==="insula"||g==="shop",A=Math.min(t+(g==="warehouse"?3:w?2.75:2.5),M-qe-.05),T=[],O=(g==="warehouse"||w&&n()<.22)&&A+.45<=Math.min(t+io,M-qe)?.45:0;if(w){const S=r.len<3.4?1:le(Math.floor((r.len-.5)/3.5),1,4),X=r.len/S,ot=e.shops?.92:g==="shop"?.6:.7;let Y=!1;for(let R=0;R<S;R++){const V=n()<ot||R===S-1&&!Y,E=le(Math.min(3,X-.8)*(.9+n()*.1),1.1,3);if(!V||E>r.len-.5)continue;Y=!0;const ut=X*(R+.5);T.push({s0:ut-E/2,s1:ut+E/2,kind:"taberna"})}}else if(g==="domus"){const S=Math.min(1.6,r.len-1);S>.8&&(e.shops&&r.len>=9.5&&T.push({s0:r.len*.2-1.3,s1:r.len*.2+1.3,kind:"taberna"}),T.push({s0:r.len/2-S/2,s1:r.len/2+S/2,kind:"door"}),e.shops&&r.len>=9.5&&T.push({s0:r.len*.8-1.3,s1:r.len*.8+1.3,kind:"taberna"}))}else{const S=Math.min(2.8,r.len-1.2),X=r.len>=14?[.28,.72]:[.5];if(S>1)for(const ot of X)T.push({s0:r.len*ot-S/2,s1:r.len*ot+S/2,kind:"gate"})}Ut(r,0,r.len,k,t,gt);let W=0;for(const S of T){S.s0>W+.01&&Ut(r,W,S.s0,t,A,gt),W=S.s1;const X=s===1&&S.kind==="taberna",ot=X?ts:g0;if(Ut(r,S.s0,S.s1,t,A,X?U:tt,-ot,1,Ht.opening),D(r.at(S.s0,t),r.at(S.s0,t,-ot),r.at(S.s0,A,-ot),r.at(S.s0,A),r.at(1,0,0).map((V,E)=>V-r.at(0,0,0)[E]),X?J:At,X?.7:r.sh,X?Ht.opening:Ht.plaster),D(r.at(S.s1,t),r.at(S.s1,t,-ot),r.at(S.s1,A,-ot),r.at(S.s1,A),r.at(0,0,0).map((V,E)=>V-r.at(1,0,0)[E]),X?J:At,X?.7:r.sh,X?Ht.opening:Ht.plaster),D(r.at(S.s0,A),r.at(S.s1,A),r.at(S.s1,A,-ot),r.at(S.s0,A,-ot),[0,-1,0],jt,1),X){D(r.at(S.s0,t+.03),r.at(S.s1,t+.03),r.at(S.s1,t+.03,-ot),r.at(S.s0,t+.03,-ot),De,nt,.5);const V=(S.s0+S.s1)/2,E=S.s1-S.s0;if(!O){for(const at of[S.s0-.11,S.s1+.11])Be(Bt.box,r,at,(t+A)/2,.03,.22,A-t,.1,$);Be(Bt.box,r,V,A+.13,.03,E+.44,.26,.12,$),qt+=3;for(const at of[S.s0-.22,S.s1+.22])Q(r.at(at,t,.09),r.at(at,A+.26,.09),"frame");Q(r.at(S.s0-.22,A+.26,.1),r.at(S.s1+.22,A+.26,.1),"frame");for(const at of[S.s0,S.s1])Q(r.at(at,t,.02),r.at(at,A,.02),"frame")}const ut=pe()<.5?-1:1,vt=pe()<(e.shops?.92:.6),Dt=Math.min(1.7,E*.55),te=V+ut*(E/2-Dt/2-.25),Ct=-.45;if(vt&&E>=1.8){Be(Bt.box,r,te,t+.86,Ct,Dt,.07,.62,zt);for(const at of[-1,1])Be(Bt.box,r,te+at*(Dt/2-.12),t+.43,Ct,.08,.8,.5,ht);if(qt+=3,Q(r.at(te-Dt/2,t+.9,Ct+.32),r.at(te+Dt/2,t+.9,Ct+.32),"fine"),c){const at=1+Math.floor(pe()*2);for(let Vt=0;Vt<at;Vt++)it("bowl",r,te+(Vt-(at-1)/2)*.55,t+.9,Ct,1.25+pe()*.3)}}if(c&&E>=1.8&&Se()<.75){const at=t+1.45,Vt=-ts+.2,$t=E-.4;Be(Bt.box,r,V,at,Vt,$t,.06,.34,ht),qt++,Q(r.at(V-$t/2,at+.03,Vt+.18),r.at(V+$t/2,at+.03,Vt+.18),"fine");const Zt=Math.max(2,Math.floor($t/.5));for(let ze=0;ze<Zt;ze++)Se()<.75&&it(Se()<.5?"bowl":"amphora",r,V-$t/2+(ze+.5)*($t/Zt),at+.03,Vt,Se()<.5?1.2:.55)}if(c){const at=V-ut*(E/2-.4),Vt=1+Math.floor(pe()*2.6);for(let $t=0;$t<Vt;$t++){const Zt=$t===0&&pe()<.35;it(Zt?"dolium":"amphora",r,at+ut*$t*(Zt?.7:.42),t+.03,-.2-.3*pe(),Zt?.85:1.1+pe()*.15)}}}if(O&&S.kind!=="door"){const V=(S.s1-S.s0)*.24,E=[r.at(S.s0,A,xe),r.at(S.s0+V,A+O,xe),r.at(S.s1-V,A+O,xe),r.at(S.s1,A,xe)];D(E[0],E[3],E[2],E[1],r.out,tt,1);for(let ut=0;ut<3;ut++)Q(E[ut],E[ut+1],"corner")}else Q(r.at(S.s0,A,.02),r.at(S.s1,A,.02),"corner");Lt.push({center:r.at((S.s0+S.s1)/2,(t+A)/2),normal:r.out,width:S.s1-S.s0,kind:S.kind});const Y=S.kind==="taberna"&&n()<(e.shops?.28:.12)?Ba[Math.floor(n()*Ba.length)]:null,R=Y?[r.at(S.s0-.1,0,0),r.at(S.s1+.1,0,0),r.at(S.s1+.1,0,.8),r.at(S.s0-.1,0,.8)].map(V=>[V[0],V[2]]):null;if(Y&&ne()<.35&&ue(r,A+O-.3,R)){const V=new Tt(Y),E=A+O+.3;Jt.push({wall:r.i,kind:"awning",y0:E-.6,ring:R}),D(r.at(S.s0-.1,E,.02),r.at(S.s1+.1,E,.02),r.at(S.s1+.1,E-.6,.8),r.at(S.s0-.1,E-.6,.8),De,V,0,Ht.plaster),Q(r.at(S.s0-.1,E-.6,.8),r.at(S.s1+.1,E-.6,.8),"side");for(const ut of[S.s0-.1,S.s1+.1])Q(r.at(ut,E,.02),r.at(ut,E-.6,.8),"fine");Nt.includes("awning")||Nt.push("awning")}}W<r.len-.01&&Ut(r,W,r.len,t,A,gt);const I=M-qe,B=A;if(w&&d>=2){const S=t+io+.05;Ut(r,0,r.len,B,S,gt),Ut(r,0,r.len,S,S+.2,ft,.1),D(r.at(0,S+.2),r.at(r.len,S+.2),r.at(r.len,S+.2,.1),r.at(0,S+.2,.1),De,ft,0),D(r.at(0,S),r.at(r.len,S),r.at(r.len,S,.1),r.at(0,S,.1),[0,-1,0],ft.clone().multiplyScalar(.8),1),Ut(r,0,r.len,S-.16,S,dt,xe*.5,1),Q(r.at(0,S+.2,.11),r.at(r.len,S+.2,.11),s?"fine":"ridge"),Q(r.at(0,S-.01,.11),r.at(r.len,S-.01,.11),"side"),Nt.push("course")}else Ut(r,0,r.len,B,I,rt===gt?gt:rt);if(yo(r),w){const S=[],X=t+io+.05,ot=[],Y=(R,V,E,ut=.95)=>Ze(r,S,ot,R,V,E,ut);if(g==="insula"&&r.len>=4.5){const R=Ke(((e.seed??1)>>>0^762304)>>>0),V=n()<(e.shops?.5:.34),E=e.shops&&R()<.6,ut=le(Math.floor(r.len/cn),1,6);let vt=0,Dt=1;const te=e.balcony==="big";if(te&&Y(Math.floor((ut-1)/2),d>=4?2:1,Math.min(5,r.len-1.2),1.3),V||E){const Ct=V?n:R;vt=Math.floor(Ct()*ut),Dt=d>=4&&Ct()<.4?2:1;const at=2.2+Ct()*1.2;te||Y(vt,Dt,at)}if((V||E)&&e.shops&&d>=3&&ut>=4&&R()<.65){const Ct=(vt+2+Math.floor(R()*(ut-3)))%ut,at=Dt===1?2:1,Vt=2+R()*.8;!te&&Math.abs(Ct-vt)>=2&&Y(Ct,at,Vt)}}so(r,24,ot,S),d>=2&&We(r,0,r.len,X,I,F,s?S:[])}else if(g==="domus"){if(d>=2)for(const S of r.len>8?[.25,.75]:[.3])Ne(r,r.len*S-.28,r.len*S+.28,M-2,M-1.35,Pt)}else if(d>=2){const S=le(Math.floor(r.len/2.6),1,6);for(let X=0;X<S;X++)Ne(r,r.len/S*(X+.5)-.14,r.len/S*(X+.5)+.14,M-1.75,M-.9,Pt)}};let It=0;for(let r=0;r<u;r++){const w=p[r],A=p[(r+1)%u];It+=w[0]*A[1]-A[0]*w[1]}const bt=s?[]:null,kt=(r,w,A)=>{if(!bt)return;let T=r?r.out[0]:0,O=r?r.out[2]:0;if(r){const W=(A[1]-w[1])*Math.sign(It),I=-(A[0]-w[0])*Math.sign(It);W*T+I*O<=0&&(T=0,O=0)}bt.push(Bt.box.length,Bt.amphora.length,Bt.dolium.length,Bt.bowl.length,Qt.length,T,O,w?w[0]:0,w?w[1]:0)};let xt=-1;if(e.balcony==="big"&&e.balcony_at&&g==="insula"){let r=1/0;for(let w=0;w<u;w++){if(w===f)continue;const A=p[w],T=p[(w+1)%u];if(Math.hypot(T[0]-A[0],T[1]-A[1])<5)continue;const W=Math.hypot((A[0]+T[0])/2-e.balcony_at[0],(A[1]+T[1])/2-e.balcony_at[1]);W<r&&(r=W,xt=w)}}const Et=(r,w,A,T)=>{const O=le(Math.floor(r.len/cn),1,6),W=Math.min(d-1,Math.max(T+1,d>=4?2:1));W>=1&&W>T&&Ze(r,w,A,Math.floor((O-1)/2),W,Math.min(5,r.len-1.2),1.3)};for(let r=0;r<u;r++){const w=Ee(r);if(kt(w.len<.05?null:w,p[r],p[(r+1)%u]),w.len<.05)continue;if(y.has(r)){const W=e.lower?.[r];if(W===void 0||!(W<d)||g==="warehouse"||!s){Ut(w,0,w.len,k,M,rt,0,0);continue}const I=t+W*io;Ut(w,0,w.len,k,I,rt,0,0),yo(w);const B=[],S=[];r===xt&&Et(w,B,S,W),w.len>=3&&g!=="domus"&&so(w,8,S,B,Math.max(1,W),r!==xt),B.length?We(w,0,w.len,I,M-qe,rt,B):Ut(w,0,w.len,I,M-qe,rt),Q(w.at(0,I+.02,.02),w.at(w.len,I+.02,.02),"side");continue}if(r===f&&w.len>2.2&&!e.monument){ct(w);continue}yo(w);const A=[],T=ve,O=[];if(r===xt&&Et(w,A,O,0),g==="insula"&&w.len>=3?so(w,10,O,A,1,r!==xt):g==="shop"&&w.len>=3&&d>=2?so(w,4,null,A,1,!0):g==="domus"&&w.len>=5&&d>=2&&w.len<40&&so(w,le(Math.floor(w.len/4),2,5),null,A,1,!0),s&&A.length?(Ut(w,0,w.len,k,t+io,rt),We(w,0,w.len,t+io,M-qe,rt,A)):Ut(w,0,w.len,k,M-qe,rt),g!=="insula"){if(e.monument&&w.len>=6){const W=le(Math.floor(w.len/5.5),1,60),I=M-t>13?[.32,.68]:[.5];for(const B of I){const S=t+(M-qe-t)*B-1.8,X=S+3.4;for(let ot=0;ot<W;ot++){const Y=w.len/W*(ot+.5);if(Ut(w,Y-.9,Y+.9,S,X,tt,xe,w.sh,Ht.opening),s)for(const[R,V]of[[[Y-.9,S],[Y-.9,X]],[[Y+.9,S],[Y+.9,X]],[[Y-.9,X],[Y,X+.5]],[[Y,X+.5],[Y+.9,X]]])Q(w.at(R[0],R[1],xe+.01),w.at(V[0],V[1],xe+.01),"frame");else v(w.at(Y-.9,X,xe),w.at(Y+.9,X,xe),w.at(Y,X+.6,xe),w.out,tt,1,Ht.opening)}}}else if(g==="warehouse"&&w.len>=5){const W=le(Math.floor(w.len/3.2),1,4);for(let I=0;I<W;I++)Ne(w,w.len/W*(I+.5)-.14,w.len/W*(I+.5)+.14,M-1.75,M-.9,Pt)}else if(ve===T&&w.len>=3){const W=le(Math.floor(w.len/3.6),1,8),I=M-qe-.25;for(let B=0;B<W;B++){const S=w.len/W*(B+.5);if(!(w.len>=7&&Math.abs(S-w.len/2)<1.2)&&(Ne(w,S-.26,S+.26,I-.62,I,Pt),s))for(const[X,ot]of[[[S-.26,I-.62],[S+.26,I-.62]],[[S-.26,I],[S+.26,I]]])Q(w.at(X[0],X[1],xe+.01),w.at(ot[0],ot[1],xe+.01),"fine")}if(w.len>=7){const B=Math.min(2.1,I-.8-t);if(B>1.6&&(Ut(w,w.len/2-.55,w.len/2+.55,t,t+B,tt,xe,w.sh,Ht.opening),s)){const S=[w.at(w.len/2-.55,t,xe+.01),w.at(w.len/2-.55,t+B,xe+.01),w.at(w.len/2+.55,t+B,xe+.01),w.at(w.len/2+.55,t,xe+.01)];for(let X=0;X<3;X++)Q(S[X],S[X+1],"frame")}}}}}kt(null,null,null);const Kt=p[f],Gt=p[(f+1)%u],oe=Math.hypot(Gt[0]-Kt[0],Gt[1]-Kt[1]);if(oe<.05)return Ea();const re=[(Gt[0]-Kt[0])/oe,(Gt[1]-Kt[1])/oe];let ie=[-re[1],re[0]];(m-Kt[0])*ie[0]+(h-Kt[1])*ie[1]<0&&(ie=[-ie[0],-ie[1]]);let ge=1/0,$e=-1/0,Ae=1/0,Fe=-1/0;for(const r of p){const w=r[0]*re[0]+r[1]*re[1],A=r[0]*ie[0]+r[1]*ie[1];ge=Math.min(ge,w),$e=Math.max($e,w),Ae=Math.min(Ae,A),Fe=Math.max(Fe,A)}let mt=(r,w,A)=>[r*re[0]+w*ie[0],A,r*re[1]+w*ie[1]],Oe=$e-ge,He=Fe-Ae;const Qs=new Set(e.tight??[]),Fn=new Set(e.pins??[]),Zs=new Set,Po=p.map((r,w)=>{const A=p[(w+1)%u],T=Math.hypot(A[0]-r[0],A[1]-r[1])||1,O=Math.abs(((A[0]-r[0])*re[0]+(A[1]-r[1])*re[1])/T);return{exp:y.has(w)?!1:w===f?"eave":"side",kind:w===f?"street":O>.7?"back":"side",tight:Qs.has(w),len:T}}),In=r=>Math.hypot(p[(r+1)%u][0]-p[r][0],p[(r+1)%u][1]-p[r][1]);let vo=u===4?[0,1,2,3]:null;if(u===5){const r=[0,1,2,3,4].filter(w=>In(w)<1.2);if(r.length===1){const w=r[0],A=O=>{const W=p[(O+4)%5],I=p[O],B=p[(O+1)%5];return Math.abs((I[0]-W[0])*(B[1]-W[1])-(I[1]-W[1])*(B[0]-W[0]))/2},T=A(w)<=A((w+1)%5)?w:(w+1)%5;A(T)<.6&&(vo=[0,1,2,3,4].filter(O=>O!==T))}}const bo=vo?vo.map(r=>p[r]):null,Pn=vo?vo.map((r,w)=>{const A=vo[(w+1)%4];let T=r,O=-1;for(let W=r;W!==A;W=(W+1)%u)In(W)>O&&(O=In(W),T=W);return T}):null,Ma=r=>{const w=bo[(r+3)%4],A=bo[r],T=bo[(r+1)%4];return(A[0]-w[0])*(T[1]-A[1])-(A[1]-w[1])*(T[0]-A[0])},Xs=r=>{const w=bo[(r+3)%4],A=bo[r],T=bo[(r+1)%4],O=Math.hypot(A[0]-w[0],A[1]-w[1])*Math.hypot(T[0]-A[0],T[1]-A[1])||1;return Math.abs(((A[0]-w[0])*(T[0]-A[0])+(A[1]-w[1])*(T[1]-A[1]))/O)<.21},Tn=Pn?Pn.indexOf(f):-1,ka=!!bo&&Tn>=0&&[0,1,2,3].every(r=>Ma(r)*Ma(0)>1e-6&&Xs(r));let oo={ua:!1,ub:!1,va:Po[f].exp,vb:!1};if(ka){const r=[0,1,2,3].map(T=>bo[(Tn+T)%4]),w=(T,O)=>Math.hypot(O[0]-T[0],O[1]-T[1]);Oe=(w(r[0],r[1])+w(r[3],r[2]))/2,He=(w(r[0],r[3])+w(r[1],r[2]))/2,ge=0,$e=Oe,Ae=0,Fe=He,mt=(T,O,W)=>{const I=T/Oe,B=O/He;return[(1-I)*(1-B)*r[0][0]+I*(1-B)*r[1][0]+I*B*r[2][0]+(1-I)*B*r[3][0],W,(1-I)*(1-B)*r[0][1]+I*(1-B)*r[1][1]+I*B*r[2][1]+(1-I)*B*r[3][1]]};const A=T=>{const O=(Tn+T)%4,W=Pn[O];return Po[W].tight||Fn.has(vo[O])||Fn.has(vo[(O+1)%4])?!1:Po[W].exp};oo={va:A(0),ub:A(1),vb:A(2),ua:A(3)}}const Uo=r=>r?jn:0,Aa={ua:[-re[0],0,-re[1]],ub:[re[0],0,re[1]],va:[-ie[0],0,-ie[1]],vb:[ie[0],0,ie[1]]},za=(r,w,A,T)=>{const O=R=>w.some(V=>V.kind===R);T==="cross"&&w.filter(R=>R.kind==="side").length<2&&(T="gable"),T==="gable"&&!O("back")&&(T=w.some(R=>R.kind==="side"&&R.exp)?"hip":"lean"),(T==="gable"||T==="cross")&&r.some((V,E)=>{const ut=w[E],vt=r[(E+1)%r.length];return(T==="cross"?ut.kind!=="side":ut.kind==="side")&&Math.hypot(vt[0]-V[0],vt[1]-V[1])>(T==="cross"?7:5.5)})&&(T="hip");const W=R=>T==="cross"?R.kind==="side":R.kind==="street"||T!=="lean"&&R.kind==="back"||T==="hip"&&R.kind==="side"&&(!!R.exp||R.len>8),I=r===p?Fn:Zs,B=r.length,S=Math.sign(r.reduce((R,V,E)=>R+V[0]*r[(E+1)%B][1]-r[(E+1)%B][0]*V[1],0))||1,X=R=>{const V=r[R],E=r[(R+1)%B],ut=Math.hypot(E[0]-V[0],E[1]-V[1]);return ut>=.05&&(!w[R].exp||w[R].tight)?{a:V,n:[-(E[1]-V[1])/ut*S,(E[0]-V[0])/ut*S]}:null},ot=R=>{const V=r[(R+B-1)%B],E=r[R],ut=r[(R+1)%B];return((E[0]-V[0])*(ut[1]-E[1])-(E[1]-V[1])*(ut[0]-E[0]))*S>-1e-9},Y=R=>r.findIndex(V=>Math.abs(V[0]-R[0])<.001&&Math.abs(V[1]-R[1])<.001);for(const R of l0(r)){const V=R.src.map(at=>at<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:W(w[at]),over:!w[at].exp||w[at].tight?u0:W(w[at])?jn:h0,exp:w[at].exp});if(!V.some(at=>at.eave)){let at=-1,Vt=0;R.pts.forEach(($t,Zt)=>{const ze=R.pts[(Zt+1)%R.pts.length],Xe=Math.hypot(ze[0]-$t[0],ze[1]-$t[1]);!V[Zt].cut&&Xe>Vt&&(Vt=Xe,at=Zt)}),at<0&&(at=0),V[at].eave=!0,V[at].over=V[at].exp&&!(R.src[at]>=0&&w[R.src[at]].tight)?jn:0}const E=new Set,ut=[];R.pts.forEach((at,Vt)=>{const $t=Y(at);if(!($t<0)&&(I.has($t)&&E.add(Vt),!!ot($t)))for(const Zt of[($t+B-1)%B,$t]){const ze=X(Zt);ze&&!R.src.includes(Zt)&&ut.push({...ze,edge:R.pts.length})}}),V.push({eave:!1,over:0,exp:!1,cut:!0});const vt=c0(R.pts,V,E.size?E:null,ut),te=vt.eaves.length===1?Math.min(st*.85,2.4/Math.max(vt.maxD,.1)):Math.min(st,w0/Math.max(vt.maxD,.1)),Ct=at=>[at.x,A+te*at.d,at.z];vt.faces.forEach((at,Vt)=>{const $t=Vt%2?L:P,Zt=at.ring.length,ze=at.ring.reduce((Xt,Me)=>Me.d>Xt.d?Me:Xt,at.ring[0]),Xe=Ct(ze),he=Xt=>Xt[0]==="P"&&at.group.includes(+Xt.slice(1));let wt=null,ee=0;for(let Xt=0;Xt<Zt;Xt++){const Me=at.ring[Xt],xo=at.ring[(Xt+1)%Zt],be=Math.hypot(xo.x-Me.x,xo.z-Me.z);he(Me.label)&&be>ee&&(ee=be,wt=[Ct(Me),Ct(xo)])}if(!wt){const Xt=R.pts[at.edge],Me=R.pts[(at.edge+1)%R.pts.length];wt=[[Xt[0],A,Xt[1]],[Me[0],A,Me[1]]]}const se=xn(wt[0],wt[1],Xe),Ie=Math.max(ze.d,.1),Ge=Xt=>$t.eave.clone().lerp($t.ridge,le(Xt.d/Ie,0,1)),Te=at.ring.map(Ct),je=at.ring.map(Ge),ko=Te.map(Xt=>se.uv(Xt));for(let Xt=1;Xt<Zt-1;Xt++)v(Te[0],Te[Xt],Te[Xt+1],De,[je[0],je[Xt],je[Xt+1]],0,Ht.roof,[ko[0],ko[Xt],ko[Xt+1]]);for(let Xt=0;Xt<Zt;Xt++){const Me=at.ring[Xt],xo=at.ring[(Xt+1)%Zt],be=Te[Xt],Pe=Te[(Xt+1)%Zt];if(!(Math.hypot(xo.x-Me.x,xo.z-Me.z)<.02)){if(Me.label[0]==="P"){const Je=V[+Me.label.slice(1)];if(!Je.exp){s&&!Je.cut&&!he(Me.label)&&!Je.eave&&Math.abs(be[1]-Pe[1])>.3&&Q(be,Pe,"ridge");continue}if(he(Me.label))ae(be,Pe,Xe,Je.exp,$t);else if(!Je.eave)if(me(be,Pe),s){const no=(be[0]+Pe[0])/2-Xe[0],To=(be[2]+Pe[2])/2-Xe[2];let ro=Pe[2]-be[2],uo=-(Pe[0]-be[0]);const tr=Math.hypot(ro,uo)||1;ro*no+uo*To<0&&(ro=-ro,uo=-uo);const ln=vn*1.05/tr;Q([be[0]+ro*ln,be[1]-.03,be[2]+uo*ln],[Pe[0]+ro*ln,Pe[1]-.03,Pe[2]+uo*ln],"side")}else Q(be,Pe,"side")}else if(+Me.label.slice(1)>at.edge){const Je=Math.abs(be[1]-Pe[1])<.05,no=s&&Je?$n*.8:0;Q([be[0],be[1]+no,be[2]],[Pe[0],Pe[1]+no,Pe[2]],"ridge"),me(be,Pe,Je?$n:vn)}}}}),R.pts.forEach((at,Vt)=>{if(V[Vt].eave)return;const $t=R.pts[(Vt+1)%R.pts.length],Zt=f0(R.pts,Vt,vt),ze=[$t[1]-at[1],0,-($t[0]-at[0])],Xe=V[Vt].cut?_:rt;for(let he=0;he<Zt.length-1;he++){const wt=Zt[he],ee=Zt[he+1],se=[at[0]+($t[0]-at[0])*wt.t,A-.06,at[1]+($t[1]-at[1])*wt.t],Ie=[at[0]+($t[0]-at[0])*ee.t,A-.06,at[1]+($t[1]-at[1])*ee.t];(wt.d>1e-4||ee.d>1e-4)&&(v(se,Ie,[se[0],A+te*wt.d,se[2]],ze,Xe,0),v(Ie,[Ie[0],A+te*ee.d,Ie[2]],[se[0],A+te*wt.d,se[2]],ze,Xe,0))}})}},Rn=(r,w,A,T,O,W,I,B=!0)=>{const S=[[-O,-O],[O,-O],[O,O],[-O,O]];for(let X=0;X<4;X++){const[ot,Y]=[S[X],S[(X+1)%4]],R=Lo(mt(r+(ot[0]+Y[0])/2,w+(ot[1]+Y[1])/2,0),mt(r,w,0));D(mt(r+ot[0],w+ot[1],A),mt(r+Y[0],w+Y[1],A),mt(r+Y[0],w+Y[1],T),mt(r+ot[0],w+ot[1],T),R,W,.25),I&&Q(mt(r+ot[0],w+ot[1],B?T:A),mt(r+Y[0],w+Y[1],B?T:A),"fine")}B&&D(mt(r-O,w-O,T),mt(r-O,w+O,T),mt(r+O,w+O,T),mt(r+O,w-O,T),De,W,.25)},Js=(r,w,A,T,O,W)=>{if(!s){Rn(r,w,A,T,O/2,W,!1);return}const I=O/2,B=.22,S=.24,X=8;Rn(r,w,A,A+B,I*1.35,W,!0),Rn(r,w,T-S,T,I*1.4,W,!0,!1),D(mt(r-I*1.4,w-I*1.4,T),mt(r-I*1.4,w+I*1.4,T),mt(r+I*1.4,w+I*1.4,T),mt(r+I*1.4,w-I*1.4,T),De,W,.25);const ot=A+B,Y=T-S;for(let R=0;R<X;R++){const V=(R+.5)/X*Math.PI*2,E=(R+1.5)/X*Math.PI*2,ut=(V+E)/2,vt=[Math.cos(V)*I,Math.sin(V)*I],Dt=[Math.cos(E)*I,Math.sin(E)*I],te=Lo(mt(r+Math.cos(ut),w+Math.sin(ut),0),mt(r,w,0));D(mt(r+vt[0],w+vt[1],ot),mt(r+Dt[0],w+Dt[1],ot),mt(r+Dt[0],w+Dt[1],Y),mt(r+vt[0],w+vt[1],Y),te,W,.25)}Q(mt(r,w-I*1.02,ot),mt(r,w-I*1.02,Y),"fine"),Q(mt(r,w+I*1.02,ot),mt(r,w+I*1.02,Y),"fine")},Ys=(r,w,A,T)=>{const O=T>A*3.2;n(),n();const W=Ke(Math.floor(Math.abs(r)*977+Math.abs(w)*131+A*7919)+17),I=W()*6.283,B=O?T:2*A,S=mt(r,w,t-.05);ho(Bt[O?"smallTree":W()<.5?"bushA":"bushB"],S,[Math.cos(I)*B,0,Math.sin(I)*B],[0,T,0],[-Math.sin(I)*B,0,Math.cos(I)*B],{r:1,g:1,b:1})},Ln=(r,w,A,T,O,W)=>{const I={ua:A.ua-(T.ua?O:0),ub:A.ub+(T.ub?O:0),va:A.va-(T.va?O:0),vb:A.vb+(T.vb?O:0)},B={ua:T.ua?I.ua:(r.ua+A.ua)/2,ub:T.ub?I.ub:(r.ub+A.ub)/2,va:T.va?I.va:(r.va+A.va)/2,vb:T.vb?I.vb:(r.vb+A.vb)/2},S=(W.colSize??.42)*.7+.02,X={ua:A.ua+S,ub:A.ub-S,va:A.va+S,vb:A.vb-S},ot=Math.min(B.ua-r.ua,r.ub-B.ub,B.va-r.va,r.vb-B.vb),Y=le(st*ot,.35,2.4),R=Y/Math.max(ot,.1),V=M+Y,E=Math.max(X.ua-B.ua,B.ub-X.ub,X.va-B.va,B.vb-X.vb),ut=Math.max(V-st*E,M-.5),vt=wt=>[[wt.ua,wt.va],[wt.ub,wt.va],[wt.ub,wt.vb],[wt.ua,wt.vb]],Dt=["va","ub","vb","ua"],te=vt(B),Ct=vt(X),at=vt(r),Vt=vt(I),$t=vt(A),Zt=te.map(([wt,ee])=>mt(wt,ee,V)),ze=Ct.map(([wt,ee])=>mt(wt,ee,ut)),Xe=mt((A.ua+A.ub)/2,(A.va+A.vb)/2,0);for(let wt=0;wt<4;wt++){const ee=(wt+1)%4,se=Dt[wt],Ie=w[se],Ge=Je=>{const[no,To]=at[Je];return mt(no+(no===r.ua?-Uo(w.ua):Uo(w.ub)),To+(To===r.va?-Uo(w.va):Uo(w.vb)),M-R*Uo(Ie))},Te=Ge(wt),je=Ge(ee);Z(Te,je,Zt[ee],Zt[wt],wt%2?L:P),Z(ze[ee],ze[wt],Zt[wt],Zt[ee],wt%2?P:L),Q(Zt[wt],Zt[ee],"ridge"),ae(Te,je,Zt[wt],Ie,wt%2?L:P),ae(ze[ee],ze[wt],Zt[wt],"side",wt%2?P:L),me(Zt[wt],Zt[ee],$n),me(Te,Zt[wt]);const ko=Math.abs((se[0]==="u",I[se]-B[se])),Xt=Math.abs(X[se]-B[se])||1,Me=V-(V-ut)*le(ko/Xt,0,1),xo=mt(Vt[wt][0],Vt[wt][1],k),be=mt(Vt[ee][0],Vt[ee][1],k),Pe=Lo(Xe,mt((Vt[wt][0]+Vt[ee][0])/2,(Vt[wt][1]+Vt[ee][1])/2,0));if(D(xo,be,mt(Vt[ee][0],Vt[ee][1],Me),mt(Vt[wt][0],Vt[wt][1],Me),Pe,T[se]?W.walk??W.wall:W.wall,T[se]?.9:.5),T[se]){const Je=Math.hypot($t[ee][0]-$t[wt][0],$t[ee][1]-$t[wt][1]),no=le(Math.round(Je/W.spacing),1,W.maxGaps),To=T[Dt[ee]]?no-1:no;for(let ro=0;ro<=To;ro++){const uo=ro/no;Js($t[wt][0]+($t[ee][0]-$t[wt][0])*uo,$t[wt][1]+($t[ee][1]-$t[wt][1])*uo,t,ut-.04,W.colSize,q)}}}D(mt(I.ua,I.va,t+.04),mt(I.ub,I.va,t+.04),mt(I.ub,I.vb,t+.04),mt(I.ua,I.vb,t+.04),De,W.floor,.35);const he=W.inset;if(W.fill&&W.garden){const wt=(A.ua+A.ub)/2,ee=(A.va+A.vb)/2,se=[[A.ua+he,A.va+he],[A.ub-he,A.va+he],[A.ub-he,A.vb-he],[A.ua+he,A.vb-he]],Ie=se.map(([Te,je])=>mt(Te,je,t+.1)),Ge=se.map(([Te,je])=>[Te-wt,je-ee]);v(Ie[0],Ie[1],Ie[2],De,W.fill,.15,Ht.garden,[Ge[0],Ge[1],Ge[2]]),v(Ie[0],Ie[2],Ie[3],De,W.fill,.15,Ht.garden,[Ge[0],Ge[2],Ge[3]])}else W.fill&&D(mt(A.ua+he,A.va+he,t+.1),mt(A.ub-he,A.va+he,t+.1),mt(A.ub-he,A.vb-he,t+.1),mt(A.ua+he,A.vb-he,t+.1),De,W.fill,.15);if(W.shrubs){n();const wt=A.ub-A.ua,ee=A.vb-A.va;for(let se=0;se<W.shrubs;se++){const Ie=Math.min(.9+n()*.6,Math.min(wt,ee)*.4),Ge=se===0?(M-t)*(.85+n()*.4)*(W.tall?1.7:1):le(Ie*(1+.6*n()),.6,1.6),Te=W.shrubs>4,je=n(),ko=A.ua+wt*(se===0?.42+.16*je:Te?.12+.76*je:.3+.4*je),Xt=A.va+ee*(se===0?(Te&&n(),.5):Te?.12+.76*n():.28+.44*(W.shrubs>1?se/(W.shrubs-1):.5));(s||se<2)&&Ys(ko,Xt,Ie,Ge)}}},Wn=new Tt(Mn),On=F.clone().multiplyScalar(.93),_a=(r,w)=>{const A=r.ub-r.ua,T=r.vb-r.va,O=le(Math.min(A,T)*.3,2,3.4),W=A>=T?O*1.3:O,I=A>=T?O:O*1.3,B=(r.ua+r.ub)/2,S=(r.va+r.vb)/2;Ln(r,w,{ua:B-W/2,ub:B+W/2,va:S-I/2,vb:S+I/2},{},0,{wall:On,floor:Wn,fill:new Tt(Wr),inset:.45,shrubs:0}),Nt.push("atrium")},Cn=(r,w)=>{const A=Math.min(r.ub-r.ua,r.vb-r.va),T=e.court==="peristyle"&&A>=16,O=T?le(A*.16,3,3.8):e.court==="peristyle"?le(A*.3,2.2,4.2):le(A*.28,2.4,4.2),W=le(O-1.3,1,T?2.3:1.9),I=Math.max(0,(r.ub-r.ua-2*O)*(r.vb-r.va-2*O));Ln(r,w,{ua:r.ua+O,ub:r.ub-O,va:r.va+O,vb:r.vb-O},{ua:!0,ub:!0,va:!0,vb:!0},W,{wall:On,walk:F.clone().multiplyScalar(.78),floor:Wn,fill:new Tt(Ws),garden:!0,inset:.35,shrubs:T?le(Math.round(3+I/22),4,10):e.court==="peristyle"?le(Math.round(2+I/22),4,7):4,spacing:T?2.4:2.6,maxGaps:T?9:e.court==="peristyle"?12:4,colSize:T?.56:.5,tall:e.court==="peristyle"}),Nt.push("peristyle")},sn={ua:ge,ub:$e,va:Ae,vb:Fe},Sa=Po.some(r=>r.kind==="side"&&r.exp),rn=ka&&l.area>=.8*Oe*He;if(g==="domus"){const r=Math.min(Oe,He);if(e.court==="peristyle"&&rn&&r>=8)Cn(sn,oo);else if(r<7.5||!rn)za(p,Po,M,e.roof==="lean"&&He<=10?"lean":Sa&&e.roof==="hip"?"hip":"gable");else if(He>=17&&Oe>=8){const w=Ae+le(Oe,7.5,He*.45);_a({ua:ge,ub:$e,va:Ae,vb:w},{...oo,vb:!1}),Cn({ua:ge,ub:$e,va:w,vb:Fe},{...oo,va:!1})}else He>=11&&r>=8.5?Cn(sn,oo):_a(sn,oo)}else if(g==="insula"&&rn&&l.area>y0&&Math.min(Oe,He)>=11){const r=le(Math.min(Oe,He)*.27,3,5);Ln(sn,oo,{ua:ge+r,ub:$e-r,va:Ae+r,vb:Fe-r},{vb:!0},Math.min(1.6,r-1.4),{wall:On,floor:Wn,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),Nt.push("court")}else{let r=p,w=Po,A=Oe;if(g==="insula"&&Oe>=9.5&&n()<.14&&rn){const O=n()<.5,W=Oe*(.3+n()*.12),I=M-.85,B=O?ge+W:$e-W,S=O?{ua:ge,ub:B,va:Ae,vb:Fe}:{ua:B,ub:$e,va:Ae,vb:Fe};D(mt(S.ua,S.va,I),mt(S.ub,S.va,I),mt(S.ub,S.vb,I),mt(S.ua,S.vb,I),De,new Tt(Lr),.2),D(mt(B,Ae,I),mt(B,Fe,I),mt(B,Fe,M),mt(B,Ae,M),O?Aa.ua:Aa.ub,rt,0);for(const R of["va","vb",O?"ua":"ub"]){if(!oo[R])continue;const[V,E]=R==="va"?[mt(S.ua,Ae,M),mt(S.ub,Ae,M)]:R==="vb"?[mt(S.ua,Fe,M),mt(S.ub,Fe,M)]:[mt(S[R],Ae,M),mt(S[R],Fe,M)];Q(V,E,oo[R])}const X=O?{ua:B,ub:$e,va:Ae,vb:Fe}:{ua:ge,ub:B,va:Ae,vb:Fe},ot=O?{...oo,ua:"side"}:{...oo,ub:"side"},Y=(R,V)=>{const E=mt(R,V,0);return[E[0],E[2]]};r=[Y(X.ua,X.va),Y(X.ub,X.va),Y(X.ub,X.vb),Y(X.ua,X.vb)],w=[{exp:ot.va,kind:"street"},{exp:ot.ub,kind:"side"},{exp:ot.vb,kind:"back"},{exp:ot.ua,kind:"side"}],A=X.ub-X.ua,Nt.push("terrace")}const T=e.roof==="lean"&&He<=10&&!Nt.includes("terrace")?"lean":g==="warehouse"?A>=He?"gable":"cross":e.roof==="hip"&&Sa?"hip":e.roof==="hip"&&He>A*1.3&&n()<.5?"cross":"gable";za(r,w,M,T)}for(let r=0;r<u;r++){const w=y.has(r),A=y.has((r+u-1)%u);if(w&&A||(w||A)&&!s)continue;const T=p[r];Qt.push([T[0],t,T[1],T[0],M-qe,T[1],w||A?"side":"corner"])}return Ea();function Ea(){return{positions:new Float32Array(G),normals:new Float32Array(et),colors:new Float32Array(yt),heights:new Float32Array(Ot),shades:new Float32Array(_t),mats:new Float32Array(Rt),ruvs:new Float32Array(lt),pieces:Bt,sides:bt,windows:ve,shutters:Qe,fittings:qt,sills:Yt,leaves:de,edges:Qt,triangles:ye,type:g,openings:Lt,features:Nt,protrusions:Jt}}}const _0=`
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
}`,S0=`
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
}`;function Ds(e,t){const o=e instanceof Float32Array?e:Float32Array.from(e.flat()),n=Math.floor(o.length/7),i=new er;i.setAttribute("position",new Wt(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),i.setIndex([0,1,2,0,2,3]);const s=new or(o,7);return i.setAttribute("aStart",new Nn(s,3,0)),i.setAttribute("aEnd",new Nn(s,3,3)),i.setAttribute("aWeight",new Nn(s,1,6)),t&&i.setAttribute("aHid",new Ps(t,1)),i.instanceCount=n,i}function Do(e,t=go(),o={}){const n=new jo({uniforms:{...t,uInk:{value:new Tt(Ve)},uOpacity:{value:o.opacity??.85},uDepthBias:{value:o.depthBias??.003}},vertexShader:_0,fragmentShader:S0,transparent:!0,depthTest:!0,depthWrite:!1,side:nn});o.hids&&(n.defines={HIDE_NEAR:""});const i=new ao(Ds(e,o.hids),n);return i.frustumCulled=!1,i.renderOrder=2,i}const E0=14;function F0(){const e=[],t=[],o=[],n=[],i=[];let s=0;const c=(f,m,h,g,y,d)=>{const b=[m[0]-f[0],m[1]-f[1],m[2]-f[2]],x=[h[0]-f[0],h[1]-f[1],h[2]-f[2]];let k=[b[1]*x[2]-b[2]*x[1],b[2]*x[0]-b[0]*x[2],b[0]*x[1]-b[1]*x[0]];k[0]*d[0]+k[1]*d[1]+k[2]*d[2]<0&&([m,h]=[h,m],k=k.map(F=>-F));const M=Math.hypot(...k)||1;for(const F of[f,m,h])e.push(...F),t.push(k[0]/M,k[1]/M,k[2]/M),o.push(g.r,g.g,g.b),n.push(F[1]*E0),i.push(y);s++};return{tri:c,band:(f,m,h,g)=>{const y=f.length;for(let d=0;d<y;d++){const b=(d+1)%y,x=[(f[d][0]+m[b][0])/2,0,(f[d][2]+m[b][2])/2];c(f[d],f[b],m[b],h,g,x),c(f[d],m[b],m[d],h,g,x)}},ring:(f,m,h,g,y,d)=>Array.from({length:f},(b,x)=>{const k=g+x/f*Math.PI*2,M=m*(1+(d()-.5)*y);return[Math.cos(k)*M,h,Math.sin(k)*M]}),fan:(f,m,h,g)=>{const y=f.length;for(let d=0;d<y;d++)c(f[d],f[(d+1)%y],m,h,g,[m[0]-f[d][0],m[1]-f[d][1],m[2]-f[d][2]])},finish:()=>{const f=new eo;return f.setAttribute("position",new Wt(new Float32Array(e),3)),f.setAttribute("normal",new Wt(new Float32Array(t),3)),f.setAttribute("color",new Wt(new Float32Array(o),3)),f.setAttribute("height",new Wt(new Float32Array(n),1)),f.setAttribute("vid",new Wt(new Float32Array(i),1)),{geometry:f,triangles:s}},count:()=>s}}function I0(e,t,o){const n=Ke(1e3+o*77+(t==="pine"?0:500)),i=new Tt(na[o%na.length]),s=i.clone().multiplyScalar(1.08),c=new Tt(ga);if(t==="pine"){const a=[.34,.42,.29][o%3],l=[.74,.7,.8][o%3],p=e.ring(5,.035,0,0,0,n),u=e.ring(5,.022,l,0,0,n);e.band(p,u,c,o);const f=e.ring(8,a*.55,l+.01,.2,.25,n),m=e.ring(8,a,l+.07,.2,.3,n),h=e.ring(8,a*.62,l+.12+o*.01,.2,.25,n);e.fan(f,[0,l-.03,0],i,o),e.band(f,m,i,o),e.band(m,h,s,o),e.fan(h,[0,l+.15+o*.01,0],s,o)}else{const a=[.07,.085,.06][o%3],l=[.5,.85,1,.7,.3],p=[.03,.2,.45,.72,.9],u=l.map((f,m)=>e.ring(6,a*f*(1+(o-1)*.06),p[m],m*.3+o,.18,n));e.fan(u[0],[0,0,0],c,o);for(let f=0;f<u.length-1;f++)e.band(u[f],u[f+1],f<1?c:i,o);e.fan(u[u.length-1],[0,1,0],s,o)}}function P0(e,t){const o=F0(),n=Number.isInteger(t)?[t]:[0,1,2];for(const c of n)I0(o,e,c);const{geometry:i,triangles:s}=o.finish();return n.length===1&&i.deleteAttribute("vid"),{geometry:i,triangles:s/n.length}}function T0(e,t=go()){const o=Ho(t),n=[];let i=0;for(const[s,c]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const a=e.filter(d=>(d.species==="cypress"?"cypress":"pine")===s&&(d.variant??0)%3===c);if(!a.length)continue;const{geometry:l,triangles:p}=P0(s,c),u=new Is(l,o,a.length),f=new co,m=new nr,h=new Ue,g=new Ue,y=new Ue(0,1,0);a.forEach((d,b)=>{const x=Math.max(1,d.height_m||10);m.setFromAxisAngle(y,d.rot??b*2.399963),f.compose(g.set(d.x,d.y,d.z),m,h.set(x,x,x)),u.setMatrixAt(b,f)}),u.instanceMatrix.needsUpdate=!0,u.frustumCulled=!1,u.name=`trees-${s}-${c}`,n.push(u),i+=p*a.length}return{meshes:n,triangles:i}}const Re={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},on={pine:0,cypress:1,bush:2,bark:3},R0=`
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
}`,L0=`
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
}`;function W0(e=go(),t=.17){const o=Dr.flat().map(n=>new Tt(n));return new jo({uniforms:{...e,uRamp:{value:o},uInk:{value:new Tt($r)},uPaper:{value:new Tt(Sn)}},defines:{PUSH:t.toFixed(3)},vertexShader:R0,fragmentShader:L0,side:nn,transparent:!0,depthWrite:!0,depthTest:!0})}const we=(e,t,o=1)=>[e[0]+t[0]*o,e[1]+t[1]*o,e[2]+t[2]*o],fa=(e,t,o)=>e.map((n,i)=>n+(t[i]-n)*o),Le=e=>{const t=Math.hypot(...e)||1;return e.map(o=>o/t)};function va(e,t){return o=>{let n=0;for(const{c:i,r:s}of e){const c=Math.hypot((o[0]-i[0])/s[0],(o[1]-i[1])/s[1],(o[2]-i[2])/s[2]);n+=Math.exp(-(c-1)*Math.min(s[0],s[1],s[2])/t)}return-Math.log(Math.max(n,1e-300))*t}}function Bn(e,t,o,n){let i=0,s=n;if(e(we(t,o,s))<0)return we(t,o,s);const c=24;for(let a=c-1;a>=0;a--){const l=n*a/c;if(e(we(t,o,l))<0){i=l;break}s=l}for(let a=0;a<10;a++){const l=(i+s)/2;e(we(t,o,l))<0?i=l:s=l}return we(t,o,(i+s)/2)}const es=(e,t,o=.004)=>Le([0,1,2].map(n=>{const i=[...t],s=[...t];return i[n]+=o,s[n]-=o,e(i)-e(s)}));function ba(){const e=Object.fromEntries(Object.values(Re).map(a=>[a,{pos:[],nor:[],card:[],tone:[],idx:[]}])),t=(a,l,p,u,f)=>(a.pos.push(...l),a.nor.push(...p),a.card.push(...u),a.tone.push(...f),a.pos.length/3-1);return{card:(a,l,p,u,f,m,h)=>{const g=e[a],y=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([d,b])=>t(g,l,p,[d,b,u,a],[f,m,h]));g.idx.push(y[0],y[1],y[2],y[0],y[2],y[3])},limb:(a,l,p)=>{for(const u of[Re.limbInk,Re.limb]){const f=e[u];let m=0,h=null;a.forEach(({p:g,r:y},d)=>{d&&(m+=Math.hypot(...we(g,a[d-1].p,-1)));const b=Le(we(a[Math.min(d+1,a.length-1)].p,a[Math.max(d-1,0)].p,-1)),x=[-1,1].map(k=>t(f,g,b,[k,m*40,y,u],[l,p,on.bark]));h&&f.idx.push(h[0],h[1],x[1],h[0],x[1],x[0]),h=x})}},twig:(a,l)=>{const p=e[Re.twig];let u=null;a.forEach(({p:f,r:m},h)=>{const g=Le(we(a[Math.min(h+1,a.length-1)].p,a[Math.max(h-1,0)].p,-1)),y=[-1,1].map(d=>t(p,f,g,[d,0,m,Re.twig],[1-h/(a.length-1),l,on.bark]));u&&p.idx.push(u[0],u[1],y[1],u[0],y[1],y[0]),u=y})},body:(a,l,p,u)=>{const f=e[Re.body],m=a.map(({p:h,n:g})=>t(f,h,g,[0,0,.01,Re.body],[p(h,g),0,u]));for(const h of l)f.idx.push(m[h[0]],m[h[1]],m[h[2]])},finish:()=>{const a=[Re.limbInk,Re.ink,Re.limb,Re.body,Re.wash,Re.twig,Re.mark].map(m=>e[m]),l=new eo,p=m=>new Float32Array(a.flatMap(h=>h[m]));l.setAttribute("position",new Wt(p("pos"),3)),l.setAttribute("normal",new Wt(p("nor"),3)),l.setAttribute("aCard",new Wt(p("card"),4)),l.setAttribute("aTone",new Wt(p("tone"),3));const u=[];let f=0;for(const m of a){for(const h of m.idx)u.push(f+h);f+=m.pos.length/3}return l.setIndex(u),l.userData.triangles=u.length/3,l.userData.height=1,l}}}function xa(e,t,o){const[n,i]=t.net,s=[],c=[],a=t.flat??1;for(let u=0;u<=n;u++)for(let f=0;f<i;f++){const m=u/n,h=f/i*6.283,g=Math.cos(m*Math.PI),y=Math.sin(m*Math.PI)*a+1e-4,d=t.axis?Bn(t.field,[0,t.axis[1]+(t.axis[0]-t.axis[1])*m,0],[Math.cos(h),0,Math.sin(h)],.2):Bn(t.field,t.centre,Le([Math.cos(h)*y,g,Math.sin(h)*y]),t.reach),b=es(t.field,d);if(s.push({p:we(d,b,-(t.inset??.75)*t.size),n:b}),u){const x=(u-1)*i,k=u*i,M=(f+1)%i;c.push([x+f,k+f,k+M],[x+f,k+M,x+M])}}e.body(s,c,t.tone,t.species);const l=t.tries??5e3,p=[];for(let u=0;u<l;u++){const f=1-2*o(),m=o()*6.283,h=Math.sqrt(1-f*f),g=t.axis?Le([Math.cos(m),.25,Math.sin(m)]):Le([Math.cos(m)*h*(t.flat??1),f,Math.sin(m)*h*(t.flat??1)]),y=Bn(t.field,t.axis?[0,t.axis[0]+(t.axis[1]-t.axis[0])*(u?o():1),0]:t.centre,g,t.axis?.2:t.reach),d=t.size*(.65+.8*o()*o()+.15*o())*(t.taper?t.taper(y):1);if(p.some(x=>Math.hypot(x.p[0]-y[0],x.p[1]-y[1],x.p[2]-y[2])<(x.r+d)*.5*t.gap))continue;const b=es(t.field,y);p.push({p:we(y,b,-(t.sink??0)),r:d,n:b,seed:o()})}for(const u of p){const f=t.tone(u.p,u.n);e.card(Re.ink,u.p,u.n,u.r,f,u.seed,t.species),e.card(Re.wash,u.p,u.n,u.r,f,u.seed,t.species)}if(t.marks)for(const u of p){const f=t.tone(u.p,u.n);o()>t.marks(f,u.p)||e.card(Re.mark,we(u.p,[o()-.5,o()-.5,o()-.5],u.r),u.n,u.r*(.25+.4*o()),f,o(),t.species)}return p.length}const os=(e,t,o,n,i,s)=>Array.from({length:s+1},(c,a)=>{const l=a/s;return{p:[0,1,2].map(p=>(1-l)*(1-l)*e[p]+2*(1-l)*l*t[p]+l*l*o[p]),r:n+(i-n)*l}}),ns=(e,t,o)=>{const n=Math.cos(o),i=Math.sin(o),s=(t[0]*e[0]+t[1]*e[1]+t[2]*e[2])*(1-n);return[e[0]*n+(t[1]*e[2]-t[2]*e[1])*i+t[0]*s,e[1]*n+(t[2]*e[0]-t[0]*e[2])*i+t[1]*s,e[2]*n+(t[0]*e[1]-t[1]*e[0])*i+t[2]*s]},fn=(e,t)=>[Math.cos(e)*Math.cos(t),Math.sin(t),Math.sin(e)*Math.cos(t)];function hn(e,t,o,n,i,s,c=[0,0,0]){const a=.36*Math.hypot(...we(o,e,-1)),l=we(e,t,a),p=we(o,n,-a);return{r0:i,r1:s,at:u=>{const f=1-u,m=Math.sin(u*6.283)*(1-.4*u);return[0,1,2].map(h=>f*f*f*e[h]+3*f*f*u*l[h]+3*f*u*u*p[h]+u*u*u*o[h]+m*c[h])},along:u=>{const f=1-u;return Le([0,1,2].map(m=>f*f*(l[m]-e[m])+2*f*u*(p[m]-l[m])+u*u*(o[m]-p[m])))},r:u=>i+(s-i)*u}}const Un=(e,t)=>Array.from({length:t+1},(o,n)=>({p:e.at(n/t),r:e.r(n/t)}));function O0({R:e,lean:t,foot:o,inside:n,seed:i,rnd:s}){const c=[],a=y=>1+y*(2*s()-1),l=y=>{const d=s()*6.283;return[Math.cos(d)*y,.6*(s()-.5)*y,Math.sin(d)*y]},p=(y,d,b,x)=>{const k={order:y,from:d,t:b,wood:x};return c.push(k),k},u=s()*6.283,f=i%2===1,m=f?[u,u+Math.PI]:[u];for(const[y,d]of m.entries()){const b=[t+Math.cos(d)*e*(f?.36:.16),.775,Math.sin(d)*e*(f?.36:.16)],x=f?[Math.cos(d)*.045,-.03,Math.sin(d)*.045]:[0,-.03,0],k=p(0,null,0,hn(x,fn(d+2.2,1.45),b,fn(d,1),f?.0225:.028,.0075,l(.022))),M=f?4:6;let F=d+(f?.5*(s()-.5):s()*6.283);for(let C=0;C<M;C++){const K=C/(M-1),_=.64+.025*y+(f?.23:.24)*K+.014*s(),P=k.wood.at(_),L=Math.sqrt(1-K),st=e*(.42+.36*L)*a(.08),N=[t+Math.cos(F)*st+(f?P[0]-t:0)*.55,0,Math.sin(F)*st+(f?P[2]:0)*.55],H=Math.hypot(N[0]-t,N[2]),rt=Math.min(1,e*.8/H);N[0]=t+(N[0]-t)*rt,N[2]*=rt,N[1]=o(N[0],N[2])-.004;const gt=Math.atan2(N[2]-P[2],N[0]-P[0]),Ft=k.wood.r(_),Mt=p(1,k,_,hn(P,fn(gt+.5*(s()-.5),.72+.25*K),N,fn(gt+.5*(s()-.5),.15+.35*K),Ft*(.86-.12*K),.0042,l(.02*Math.hypot(...we(N,P,-1)))));h(Mt,C<2?5:4),F+=2.44*a(.12)}h(k,3,.9)}function h(y,d,b=.4){let x=s()<.5?-1:1;for(let k=0;k<d;k++,x=-x){const M=b+(.97-b)*(k+.25*s())/(d-.4),F=y.wood.at(M),C=y.wood.along(M),K=Le(ns([C[0],0,C[2]],[0,1,0],x*.72*a(.2))),_=e*(.34-.14*M)*a(.18),P=we(F,K,_);P[1]=o(P[0],P[2])+.012;const L=Le([K[0],.55,K[2]]),st=n(P),N=p(2,y,M,hn(F,Le(fa(C,L,.55)),st,Le(we(Le(we(st,F,-1)),[0,.35,0])),Math.min(y.wood.r(M)*.72,.0075),.002));g(N,4)}}function g(y,d,b=.38){let x=s()<.5?-1:1;for(let k=0;k<d;k++,x=-x){const M=b+(1-b)*k/(d-.6),F=y.wood.at(M),C=y.wood.along(M),K=Le(ns([C[0],0,C[2]],[0,1,0],x*.6*a(.3))),_=n(we(F,[K[0],1*a(.3),K[2]],.062*a(.3)));p(3,y,M,hn(F,Le(fa(C,Le(we(_,F,-1)),.6)),_,Le(we(Le(we(_,F,-1)),[0,.3,0])),Math.min(y.wood.r(M)*.7,.0018),6e-4))}}return c}function C0(e=0,t=0){const o=t>0,n=t>1,i=Ke(4242+e*101),s=ba(),c=.44+.04*i(),a=.8,l=.03*(i()-.5),p=[{c:[l,a,0],r:[c*.72,.07,c*.72]}],u=8,f=i()*6.283;for(let _=0;_<u;_++){const P=f+(_+.35*(i()-.5))/u*6.283,L=c*(.58+.12*i());p.push({c:[l+Math.cos(P)*L,a-.018-.025*i(),Math.sin(P)*L],r:[c*.33,.04+.018*i(),c*.33]})}for(let _=0;_<4;_++){const P=f+_*1.7+i(),L=c*.38*i();p.push({c:[l+Math.cos(P)*L,a+.056,Math.sin(P)*L],r:[c*.32,.052,c*.34]})}const m=va(p,.014),h=[l,a+.02,0],g=(_,P)=>a-.012-.062*Math.pow(Math.hypot(_-l,P)/c,2),y=_=>g(_[0],_[2])+.012*Math.sin(_[0]*23+e)*Math.sin(_[2]*21+2*e)-_[1],d=_=>{const P=m(_),L=y(_),st=Math.max(0,.03-Math.abs(P-L))/.03;return Math.max(P,L)+st*st*.0075},b=_=>Math.sin(_[0]*15+e*2+3*_[2])*Math.sin(_[2]*13+e+4*_[1])+.6*Math.sin(_[0]*31+1)*Math.sin(_[2]*34+9*_[1]+e);xa(s,{field:d,centre:h,reach:.6,size:n?.095:o?.044:.031,sink:n?.03:o?.012:0,gap:n?1.2:o?1.05:.95,net:n?[4,8]:o?[6,10]:[10,20],tone:(_,P)=>{const L=Math.max(0,(_[1]-g(_[0],_[2])+.02)/(a+.15-g(_[0],_[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(L,.8)+.08*P[1]+.17*b(_)))},species:on.pine,tries:n?500:o?1500:5e3,flat:3,marks:o?null:_=>.3-.2*_},i);const k=_=>{let P=[_[0],Math.min(_[1],a+.055),_[2]];for(let L=0;L<14&&d(P)>-.01;L++)P=fa(P,[l,a+.01,0],.07);return P},M=Ke(9001+e*37),F=[[9,7,4,3],[6,5,3,0],[3,2,0,0]][t],C=O0({R:c,lean:l,foot:g,inside:k,seed:e,rnd:M}),K=new Map(C.filter(_=>_.order===2).map(_=>{let P=0;for(;P<1&&_.wood.at(P)[1]<g(_.wood.at(P)[0],_.wood.at(P)[2])-.004;)P+=.05;return[_,Math.min(1,P)]}));for(const _ of C){const{order:P,wood:L,from:st}=_,N=F[P],H=L.r0*977%1;if(N){if(P<3&&s.limb(Un(L,N),P?.54:.58,H),!o&&P===2&&K.get(_)<.95){const rt=K.get(_);s.twig(Un({at:gt=>L.at(rt+(1-rt)*gt),r:gt=>.0024-.0017*gt},N),H)}P===3&&st.order===2&&s.twig(Un(L,N),H)}}return s.finish()}function N0(e=0,t=0){const o=t>0,n=t>1,i=Ke(777+e*53),s=ba(),c=.056+.01*i(),a=[];for(let u=0;u<9;u++){const f=u/8,m=c*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*f,.55)),.8),h=i()*6.283;a.push({c:[Math.cos(h)*m*.14,.1+.8*f,Math.sin(h)*m*.14],r:[m,.1,m]})}const l=va(a,.008);return xa(s,{field:l,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:n?.075:o?.05:.033,taper:u=>1-.62*Math.max(0,(u[1]-.55)/.45),gap:n?.95:o?.74:.72,net:n?[5,5]:o?[7,6]:[14,9],inset:o?.05:.35,tone:(u,f)=>Math.max(0,Math.min(1,.3+.3*u[1]+.2*(f[1]+.2)+.12*Math.sin(u[1]*37+Math.atan2(u[2],u[0])*3))),species:on.cypress,tries:o?500:3e3,marks:()=>o?0:.12},i),s.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,i()),s.finish()}function q0(e=0,t=!1,o=!1){const n=Ke(1777+e*71+(t?13:0)),i=ba(),s=t?.42:0,c=1-s,a=t?.27:.5,l=[],p=t?7:6,u=n()*6.283;l.push({c:[0,s+c*.45,0],r:[a*.42,c*.36,a*.42]});for(let h=0;h<p;h++){const g=u+h*2.4,y=a*(.52+.22*n()),d=s+c*(.2+.42*n());l.push({c:[Math.cos(g)*y,d,Math.sin(g)*y],r:[a*(.2+.12*n()),c*(.13+.08*n()),a*(.2+.12*n())]})}l.push({c:[a*.2*(n()-.5),s+c*.82,0],r:[a*.18,c*.15,a*.18]});const f=va(l,.012),m=(h,g)=>Math.max(0,Math.min(1,.18+.62*(h[1]-s)/c+.26*g[1]));if(xa(i,{field:f,centre:[0,s+c*.45,0],reach:1.1,size:(t?.075:.12)*(o?1.75:1),gap:o?1.1:.95,net:o?[4,6]:[8,12],tone:m,species:on.bush,tries:o?300:1800},n),t)for(let h=0;h<(o?1:4);h++){const g=u+h*1.6,y=[.01,.3,0];i.limb(h?os(y,[Math.cos(g)*.09,.36,Math.sin(g)*.09],[Math.cos(g)*.15,s+c*.3,Math.sin(g)*.15],.012,.004,4):os([0,-.03,0],[.015,.15,0],[0,s+c*.4,0],.018,.009,4),.55,n())}return i.finish()}const ha={pine:[3,3,1],cypress:[1,1,1]},D0={pine:C0,cypress:N0,bush:q0};function $s(){const e=[["bush-0","bush",[0]],["bush-1","bush",[1]],["small-tree","bush",[2,!0]],["bush-far","bush",[0,!1,!0]],["small-tree-far","bush",[2,!0,!0]]];for(const t of["pine","cypress"])for(const[o,n]of ha[t].entries())for(let i=0;i<n;i++)e.push([`${t}-${i}-${o}`,t,[i,o]]);return e}const ua=(e,t)=>D0[e](...t);function $0(e){const t=new eo;return t.setAttribute("position",new Wt(e.position,3)),t.setAttribute("normal",new Wt(e.normal,3)),t.setAttribute("aCard",new Wt(e.aCard,4)),t.setAttribute("aTone",new Wt(e.aTone,3)),t.setIndex(new Wt(e.index,1)),Object.assign(t.userData,e.userData),t}let un=null;const Eo=new Map,H0=()=>Eo;function j0(){if(un)return un;const e=$s();return un=new Promise(t=>{const o=s=>{let c=s;const a=()=>{for(;c<e.length&&Eo.has(e[c][0]);)c++;if(c>=e.length){t(Eo);return}const[l,p,u]=e[c++];Eo.set(l,ua(p,u)),setTimeout(a,0)};a()};let n=null;try{n=typeof Worker<"u"?new Worker(new URL("/build/assets/plant-worker-DLH5Ql4z.js",import.meta.url),{type:"module"}):null}catch{n=null}if(!n){o(0);return}let i=e.length;n.onmessage=({data:s})=>{if(Eo.has(s.key))return;const c=e.find(a=>a[0]===s.key);Eo.set(s.key,s.error?ua(c[1],c[2]):$0(s.plant)),--i===0&&(n.terminate(),t(Eo))},n.onerror=()=>{n.terminate(),o(0)},n.postMessage({list:e})}),un}const $o=.05,B0=.001,as=["landmark","hall","lot","court","back","far","tree"],zn=e=>{const t=as.indexOf(e);return t<0?as.length:t};function En(e){let t=0;for(let o=0,n=e.length;o<n;o++){const i=e[o],s=e[(o+1)%n];t+=i[0]*s[1]-s[0]*i[1]}return t/2}function Xo(e){let t=e.map(o=>[o[0],o[1]]);return t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&(t=t.slice(0,-1)),En(t)<0?t.reverse():t}function U0(e){let t=0;for(let o=0,n=e.length;o<n;o++){const i=e[o],s=e[(o+1)%n],c=e[(o+2)%n],a=(s[0]-i[0])*(c[1]-s[1])-(s[1]-i[1])*(c[0]-s[0]);if(!(Math.abs(a)<1e-12)){if(t&&Math.sign(a)!==t)return!1;t=Math.sign(a)}}return!0}function G0(e,t){let o=e;for(let n=0,i=t.length;n<i&&o.length;n++){const s=t[n],c=t[(n+1)%i],a=p=>(c[0]-s[0])*(p[1]-s[1])-(c[1]-s[1])*(p[0]-s[0]),l=o;o=[];for(let p=0,u=l.length;p<u;p++){const f=l[p],m=l[(p+1)%u],h=a(f),g=a(m);if(h>=0&&o.push(f),h>=0!=g>=0){const y=h/(h-g);o.push([f[0]+(m[0]-f[0])*y,f[1]+(m[1]-f[1])*y])}}}return o}const ss=new WeakMap;function V0(e){let t=ss.get(e);if(t)return t;if(U0(e))t=[e];else{const o=pr(e.flat());t=[];for(let n=0;n<o.length;n+=3)t.push([e[o[n]],e[o[n+1]],e[o[n+2]]])}return ss.set(e,t),t}function da(e,t){let o=0;for(const n of V0(t)){const i=G0(e,n);i.length>2&&(o+=Math.abs(En(i)))}return o}function rs(e,t){const o=e.length,n=[];for(let i=0;i<o;i++){const s=e[(i-1+o)%o],c=e[i],a=e[(i+1)%o],l=[c[0]-s[0],c[1]-s[1]],p=[a[0]-c[0],a[1]-c[1]],u=Math.hypot(...l)||1,f=Math.hypot(...p)||1,m=[-l[1]/u,l[0]/u],h=[-p[1]/f,p[0]/f],g=m[0]+h[0],y=m[1]+h[1],d=Math.hypot(g,y);if(d<1e-9){n.push([c[0]+m[0]*t,c[1]+m[1]*t]);continue}const b=Math.min(t/((g*m[0]+y*m[1])/d),4*t);n.push([c[0]+g/d*b,c[1]+y/d*b])}return n}function K0(e,t,o=$o){return Math.max(da(rs(e,o),t),da(rs(t,o),e))}function Hs(e,t,o){let n=!1;for(let i=0,s=e.length-1;i<e.length;s=i++){const[c,a]=e[i],[l,p]=e[s];a>o!=p>o&&t<(l-c)*(o-a)/(p-a)+c&&(n=!n)}return n}const is=e=>{let t=1/0,o=1/0,n=-1/0,i=-1/0;for(const[s,c]of e)s<t&&(t=s),s>n&&(n=s),c<o&&(o=c),c>i&&(i=c);return[t,o,n,i]};class js{constructor(t=32){this.cell=t,this.grid=new Map,this.items=[]}add(t,o,n,i={}){const s=Xo(n),c={source:t,id:o,ring:s,box:is(s),...i},a=this.items.push(c)-1;return this.#t(c.box,l=>{let p=this.grid.get(l);p||this.grid.set(l,p=[]),p.push(a)}),c}#t([t,o,n,i],s){const c=this.cell;for(let a=Math.floor(t/c);a<=Math.floor(n/c);a++)for(let l=Math.floor(o/c);l<=Math.floor(i/c);l++)s(`${a},${l}`)}near(t,o=0){const n=[t[0]-o,t[1]-o,t[2]+o,t[3]+o],i=new Set,s=[];return this.#t(n,c=>{for(const a of this.grid.get(c)??[]){if(i.has(a))continue;i.add(a);const l=this.items[a];l.box[0]<=n[2]&&l.box[2]>=n[0]&&l.box[1]<=n[3]&&l.box[3]>=n[1]&&s.push(l)}}),s}hits(t,o=$o,n=null){const i=Xo(t),s=[];for(const c of this.near(is(i))){if(n&&!n(c))continue;const a=K0(c.ring,i,o);a>B0&&s.push({item:c,area:a})}return s}overlaps(t,o=$o,n=null){return this.hits(t,o,n).length>0}at(t,o,n=null){return this.near([t,o,t,o]).filter(i=>(!n||n(i))&&Hs(i.ring,t,o))}place(t,o,n,i={},s=$o){const c=zn(t);for(const a of n)if(!this.overlaps(a,s,l=>zn(l.source)<=c))return this.add(t,o,a,i);return null}}const Q0=1.35;function Z0(e,t,o,n=Q0){const i=e.polygon,s=i.length,c=new Set(e.shared??[]),a=Math.sign(En(i))||1,l={};let p=!1;for(let u=0;u<s;u++){if(c.has(u))continue;const f=i[u],m=i[(u+1)%s],h=Math.hypot(m[0]-f[0],m[1]-f[1]);if(h<2)continue;const g=(m[0]-f[0])/h,y=(m[1]-f[1])/h,d=y*a,b=-g*a,x=Math.min(.3,h/4),k=[f[0]+g*x,f[1]+y*x],M=[m[0]-g*x,m[1]-y*x],F=[k,M,[M[0]+d*n,M[1]+b*n],[k[0]+d*n,k[1]+b*n]];let C=-1/0;for(const K of t.hits(F,$o,_=>_.id!==e.id&&!_.open))C=Math.max(C,o(K.item));C>-1/0&&(l[u]=C,p=!0)}return p?l:null}function X0(e,t,o){return(n,i)=>!t.hits(n,$o,s=>s.id!==e.id&&!s.open).some(s=>o(s.item)>i)}function J0(e,t=96){const o=(Number(e.length_m)||188)/2,n=(Number(e.city_look?.width_m)||156)/2,i=(Number(e.bearing)||0)*Math.PI/180,s=111320*Math.cos(e.lat*Math.PI/180),c=110574,a=[];for(let l=0;l<t;l++){const p=l/t*Math.PI*2,u=o*Math.cos(p),f=n*Math.sin(p),m=u*Math.sin(i)+f*Math.cos(i),h=u*Math.cos(i)-f*Math.sin(i);a.push([e.lng+m/s,e.lat+h/c])}return a}function Y0(e){const[t,o]=e,n=111320*Math.cos(o*Math.PI/180),i=110574;return([s,c])=>[(s-t)*n,-(c-o)*i]}const ti=e=>e.back?"back":e.hall?"hall":String(e.id).startsWith("C")?"court":"lot";function ei(e,t={}){const o=Y0(e.origin),n=new js;n.local=o,n.origin=e.origin;const i=(e.landmarks??[]).filter(a=>a.polygon?.length>=3),s=i.filter(a=>a.build==="hall").map(a=>Xo(a.polygon.map(o))),c=[e.squares,e.gardens].flatMap(a=>a?a.type==="Polygon"?[a.coordinates[0]]:a.type==="MultiPolygon"?a.coordinates.map(l=>l[0]):[]:[]).map(a=>Xo(a.map(o)));for(const a of t.monuments??[])n.add("landmark",a.id,a.ring.map(o),{monument:!0});for(const a of i){const l=Xo(a.polygon.map(o));if(a.build==="hall"){n.add("hall",a.name,l);continue}const p=Math.abs(En(l)),u=s.some(m=>{const h=m.reduce((g,y)=>[g[0]+y[0]/m.length,g[1]+y[1]/m.length],[0,0]);return Hs(l,h[0],h[1])}),f=c.reduce((m,h)=>m+da(h,l),0)/(p||1);n.add("landmark",a.name,l,{open:u||f>.2})}for(const a of e.lots??[])n.add(ti(a),a.id,a.polygon.map(o),{court:!!a.court});for(const[a,l]of(t.far??[]).entries())n.add("far",`far${a}`,l.corners);return n}const Qo=1200,_e=(e,t,o=0)=>{let n=Math.imul(e|0,374761393)+Math.imul(t|0,668265263)+Math.imul(o|0,2147483647)|0;return n=Math.imul(n^n>>>13,1274126177),((n^n>>>16)>>>0)/4294967296};function oi(e){const t=[...e].sort((s,c)=>s[0]-c[0]||s[1]-c[1]),o=(s,c,a)=>(c[0]-s[0])*(a[1]-s[1])-(c[1]-s[1])*(a[0]-s[0]),n=[],i=[];for(const s of t){for(;n.length>=2&&o(n[n.length-2],n[n.length-1],s)<=0;)n.pop();n.push(s)}for(const s of t.reverse()){for(;i.length>=2&&o(i[i.length-2],i[i.length-1],s)<=0;)i.pop();i.push(s)}return n.slice(0,-1).concat(i.slice(0,-1))}function Gn(e,t,o){let n=!0,i=1/0;for(let s=0;s<e.length;s++){const c=e[s],a=e[(s+1)%e.length],l=a[0]-c[0],p=a[1]-c[1];l*(o-c[1])-p*(t-c[0])<0&&(n=!1);const u=Math.max(0,Math.min(1,((t-c[0])*l+(o-c[1])*p)/(l*l+p*p||1)));i=Math.min(i,Math.hypot(t-c[0]-u*l,o-c[1]-u*p))}return n?-i:i}const ls=(e,t,o)=>{const n=Math.floor(e),i=Math.floor(t);let s=e-n,c=t-i;s=s*s*(3-2*s),c=c*c*(3-2*c);const a=_e(n,i,o),l=_e(n+1,i,o),p=_e(n,i+1,o),u=_e(n+1,i+1,o);return a+(l-a)*s+(p-a)*c+(a-l-p+u)*s*c},zo=160;function*ni(e,t,o={}){if(e.length<3)return[];const n=o.reach??Qo,i=oi(e);let s=1/0,c=-1/0,a=1/0,l=-1/0;for(const[k,M]of i)s=Math.min(s,k),c=Math.max(c,k),a=Math.min(a,M),l=Math.max(l,M);const p=Zo.map(k=>new Tt(k)),u=Yo.map(k=>new Tt(k)),f=o.field??null,m=f?(k,M)=>f.at(k,M):(k,M)=>Gn(i,k,M);let h=0,g=0;for(const[k,M]of i)h+=k/i.length,g+=M/i.length;const y=[],d=zo/2,b=o.index??new js,x=k=>zn(k.source)<=zn("far");for(let k=Math.floor((s-n)/zo);k<=Math.ceil((c+n)/zo);k++)for(let M=Math.floor((a-n)/zo);M<=Math.ceil((l+n)/zo);M++){const F=(k+.5)*zo,C=(M+.5)*zo,K=f?m(F,C)-d*1.42:Gn(i,F,C);if(K<-d*1.5||K>n+d*1.5)continue;yield;const _=Math.atan2(C-g,F-h)+(_e(k,M,18)-.5)*1.3,P=K<200?_:_e(k,M,4)*Math.PI,L=Math.cos(P),st=Math.sin(P),N=30+10*_e(k,M,12),H=50+30*_e(k,M,13),rt=_e(k,M,14)*N,gt=_e(k,M,15)*H,Ft=d*1.42;for(let Mt=Math.floor((-Ft-rt)/N);Mt*N+rt<=Ft;Mt++){const At=Mt*N+rt;for(const jt of[-1,1]){let ft=-Ft,dt=0;for(;ft<Ft;){dt++;const tt=k*7919+M*104729+Mt*31+jt*17;let Pt=8+6*_e(tt,dt,5),zt=9+4*_e(tt,dt,6);const ht=ft+Pt/2;ft+=Pt+(_e(tt,dt,16)<.25?.8+2.5*_e(tt,dt,17):.15);const q=((ht-gt)%H+H)%H;if(q<3.5+Pt/2||q>H-3.5-Pt/2)continue;const G=(qt,Yt)=>{const de=At+jt*(2.6+Yt/2),pe=F+L*ht-st*de,Se=C+st*ht+L*de;return{w:qt,dp:Yt,cx:pe,cz:Se,corners:[[-qt/2,-Yt/2],[qt/2,-Yt/2],[qt/2,Yt/2],[-qt/2,Yt/2]].map(([ne,v])=>[pe+L*ne-st*v,Se+st*ne+L*v])}};let{cx:et,cz:yt,corners:Ot}=G(Pt,zt);if(Ot.some(([qt,Yt])=>Math.abs(qt-F)>d-2||Math.abs(Yt-C)>d-2))continue;const _t=m(et,yt),Rt=f?3+Math.max(Pt,zt)/2:14;if(_t<Rt||_t>n)continue;if(f){const qt=Gn(i,et,yt);if(qt<0&&(_t<26||qt<-160))continue}const lt=_t/n,Qt=.7*ls(et/260,yt/260,21)+.3*ls(et/90,yt/90,22),Lt=.38+.42*lt;if(Qt<(lt<.15?Lt*(lt/.15)**2:Lt)||_e(tt,dt,3)<.06+.25*lt||o.keepOut&&(o.keepOut(et,yt)||Ot.some(([qt,Yt])=>o.keepOut(qt,Yt))))continue;const Nt=[G(Pt,zt),G(Pt,zt*.8),G(Pt*.85,zt*.65)].find(qt=>!b.overlaps(qt.corners,void 0,x));if(!Nt)continue;({w:Pt,dp:zt,cx:et,cz:yt,corners:Ot}=Nt);const Jt=t(et,yt);if(Jt===null||!Number.isFinite(Jt))continue;const ue=Ot.flatMap((qt,Yt)=>{const de=Ot[(Yt+1)%4];return[qt,[(qt[0]+de[0])/2,(qt[1]+de[1])/2]]}),Bt=Math.min(Jt,...ue.map(([qt,Yt])=>t(qt,Yt)).filter(Number.isFinite)),ye=o.lowY?[[et,yt],...ue].map(([qt,Yt])=>o.lowY(qt,Yt)).filter(Number.isFinite):[],ve=Ns(Jt-Bt,ye.length?Math.max(0,Bt-Math.min(...ye)):0,"far roof"),Qe=ai(et,yt,Jt,L,st,Pt,zt,_e(tt,dt,7),_e(tt,dt,8),_e(tt,dt,9),_e(tt,dt,10),_e(tt,dt,11),p,u,ve.podium,ve.deep);Qe.d=_t,b.add("far",`far${y.length}`,Ot),y.push(Qe)}}}}return y}function ai(e,t,o,n,i,s,c,a,l,p,u,f,m,h,g=0,y=0){const d=-ya-g,b=3.2*(1+Math.floor(a*2.4)),x=2.4+1.2*l,k=m[Math.floor(p*m.length)],M=h[Math.floor(u*h.length)].clone().multiplyScalar(.94+.1*f),F=(ht,q,G)=>[e+n*ht-i*q,o+G,t+i*ht+n*q],C=[],K=[],_=[],P=[],L=[],st=[],N=(ht,q,G,et,yt,Ot=[[0,0],[0,0],[0,0]])=>{const _t=[q[0]-ht[0],q[1]-ht[1],q[2]-ht[2]],Rt=[G[0]-ht[0],G[1]-ht[1],G[2]-ht[2]];let lt=[_t[1]*Rt[2]-_t[2]*Rt[1],_t[2]*Rt[0]-_t[0]*Rt[2],_t[0]*Rt[1]-_t[1]*Rt[0]];const Qt=(ht[0]+q[0]+G[0])/3-e,Lt=(ht[2]+q[2]+G[2])/3-t;lt[0]*Qt+lt[2]*Lt+lt[1]*4<0&&([q,G]=[G,q],Ot=[Ot[0],Ot[2],Ot[1]],lt=lt.map(Jt=>-Jt));const Nt=Math.hypot(...lt)||1;[ht,q,G].forEach((Jt,ue)=>{C.push(...Jt),K.push(lt[0]/Nt,lt[1]/Nt,lt[2]/Nt),_.push(et.r,et.g,et.b),P.push(y>0&&Jt[1]<o+d-1e-4?Jt[1]-o-d:Math.max(0,Jt[1]-o)),L.push(yt),st.push(...Ot[ue])})},H=s/2,rt=c/2,gt=.4,Ft=[[-H,-rt],[H,-rt],[H,rt],[-H,rt]];for(let ht=0;ht<4;ht++){const[q,G]=[Ft[ht],Ft[(ht+1)%4]];N(F(q[0],q[1],d-y),F(G[0],G[1],d-y),F(G[0],G[1],b),k,Ht.outline,[[0,0],[1,0],[1,1]]),N(F(q[0],q[1],d-y),F(G[0],G[1],b),F(q[0],q[1],b),k,Ht.outline,[[0,0],[1,1],[0,1]])}const Mt=F(-H+rt,0,b+x),At=F(H-rt,0,b+x),jt=[F(-H-gt,-rt-gt,b-.1),F(H+gt,-rt-gt,b-.1),F(H+gt,rt+gt,b-.1),F(-H-gt,rt+gt,b-.1)],ft=M.clone().multiplyScalar(.95),dt=[[0,0],[1,0],[1,1]],tt=[[0,0],[1,1],[0,1]],Pt=[[1,0],[0,1],[0,0]];N(jt[0],jt[1],At,M,Ht.outline,dt),N(jt[0],At,Mt,M,Ht.outline,tt),N(jt[2],jt[3],Mt,ft,Ht.outline,dt),N(jt[2],Mt,At,ft,Ht.outline,tt),N(jt[1],jt[2],At,ft,Ht.outlineTri,Pt),N(jt[3],jt[0],Mt,M,Ht.outlineTri,Pt);const zt=C.length/3;return{positions:new Float32Array(C),normals:new Float32Array(K),colors:new Float32Array(_),heights:new Float32Array(P),shades:new Float32Array(zt),mats:new Float32Array(L),ruvs:new Float32Array(st),triangles:zt/3,cx:e,cz:t,g:o,foot:o+d,deep:y,corners:Ft.map(([ht,q])=>{const G=F(ht,q,0);return[G[0],G[2]]})}}const si=8,Vn=new WeakMap;function ri(e){return e?Array.isArray(e)?[e]:e.type==="Polygon"?e.coordinates:e.type==="MultiPolygon"?e.coordinates.flat():[]:[]}function ii(e,t,o,n){let i=1/0,s=-1/0;for(const a of n)for(const l of a)i=Math.min(i,l[1]),s=Math.max(s,l[1]);i=Math.max(0,Math.floor(i)),s=Math.min(o-1,Math.ceil(s));const c=[];for(let a=i;a<=s;a++){const l=a+.5;c.length=0;for(const p of n)for(let u=0,f=p.length;u<f;u++){const m=p[u],h=p[(u+1)%f];m[1]<=l!=h[1]<=l&&c.push(m[0]+(l-m[1])/(h[1]-m[1])*(h[0]-m[0]))}c.sort((p,u)=>p-u);for(let p=0;p+1<c.length;p+=2){const u=Math.max(0,Math.round(c[p])),f=Math.min(t-1,Math.round(c[p+1])-1);for(let m=u;m<=f;m++)e[a*t+m]=1}}for(const a of n)for(const l of a){const p=Math.floor(l[0]),u=Math.floor(l[1]);p>=0&&u>=0&&p<t&&u<o&&(e[u*t+p]=1)}}function cs(e,t,o,n,i){let s=0;n[0]=0,i[0]=-1/0,i[1]=1/0;for(let c=1;c<t;c++){let a=(e[c]+c*c-(e[n[s]]+n[s]*n[s]))/(2*c-2*n[s]);for(;a<=i[s];)s--,a=(e[c]+c*c-(e[n[s]]+n[s]*n[s]))/(2*c-2*n[s]);s++,n[s]=c,i[s]=a,i[s+1]=1/0}s=0;for(let c=0;c<t;c++){for(;i[s+1]<c;)s++;o[c]=(c-n[s])*(c-n[s])+e[n[s]]}}function Bs(e,t={}){const o=e.lots??e;if(Vn.has(o))return Vn.get(o);const n=t.pad??1500,[i,s]=e.origin,c=111320*Math.cos(s*Math.PI/180),a=110574,l=N=>[(N[0]-i)*c,-(N[1]-s)*a],p=[];for(const N of e.lots??[])p.push([N.polygon.map(l)]);for(const N of e.landmarks??[])N.polygon&&p.push(ri(N.polygon).map(H=>H.map(l)));for(const N of["street","squares","gardens","yard_gardens"]){const H=e[N];if(!H)continue;const rt=H.type==="Polygon"?[H.coordinates]:H.type==="MultiPolygon"?H.coordinates:[];for(const gt of rt)p.push(gt.map(Ft=>Ft.map(l)))}let u=1/0,f=1/0,m=-1/0,h=-1/0;for(const N of p)for(const H of N[0]??[])u=Math.min(u,H[0]),f=Math.min(f,H[1]),m=Math.max(m,H[0]),h=Math.max(h,H[1]);Number.isFinite(u)||(u=-250,f=-250,m=250,h=250);const g=si;u=Math.floor((u-n)/g)*g,f=Math.floor((f-n)/g)*g;const y=Math.ceil((m+n-u)/g)+1,d=Math.ceil((h+n-f)/g)+1,b=new Uint8Array(y*d);for(const N of p)ii(b,y,d,N.map(H=>H.map(rt=>[(rt[0]-u)/g,(rt[1]-f)/g])));const x=1e12,k=Math.max(y,d),M=new Float64Array(k),F=new Float64Array(k),C=new Int32Array(k),K=new Float64Array(k+1),_=new Float64Array(y*d);for(let N=0;N<y*d;N++)_[N]=b[N]?0:x;for(let N=0;N<y;N++){for(let H=0;H<d;H++)M[H]=_[H*y+N];cs(M,d,F,C,K);for(let H=0;H<d;H++)_[H*y+N]=F[H]}for(let N=0;N<d;N++){for(let H=0;H<y;H++)M[H]=_[N*y+H];cs(M,y,F,C,K);for(let H=0;H<y;H++)_[N*y+H]=F[H]}const P=new Float32Array(y*d);for(let N=0;N<y*d;N++)P[N]=Math.sqrt(_[N])*g;const L=(N,H)=>{const rt=(N-u)/g-.5,gt=(H-f)/g-.5,Ft=Math.floor(rt),Mt=Math.floor(gt);if(Ft<0||Mt<0||Ft>=y-1||Mt>=d-1)return n*2;const At=rt-Ft,jt=gt-Mt,ft=Mt*y+Ft;return(P[ft]*(1-At)+P[ft+1]*At)*(1-jt)+(P[ft+y]*(1-At)+P[ft+y+1]*At)*jt},st={x0:u,z0:f,cell:g,w:y,h:d,dist:P,at:L,inside:(N,H)=>L(N,H)<g*.5,toLngLat:(N,H)=>[i+N/c,s-H/a]};return Vn.set(o,st),st}const li=100,ci=72,fi=40,Wo=70,hi=600,ui=300,Kn=800,di=170,pi=12,fs=65,mi=120,gi=.26,yi=510,Qn=260,Us=6,vi=.5,hs=30,us=e=>e<0?0:e>1?1:e;function bi(e,t,o=.56){let n=e;const i=n[0],s=n[n.length-1];i[0]===s[0]&&i[1]===s[1]&&(n=n.slice(0,-1));const c=n.length,a=n.map(t),l=[{polygon:e,shared:[]}];if(c<4||c>8)return l;let p=0;for(let b=0;b<c;b++){const x=a[b],k=a[(b+1)%c],M=a[(b+2)%c],F=Math.sign((k[0]-x[0])*(M[1]-k[1])-(k[1]-x[1])*(M[0]-k[0]));if(F&&p&&F!==p)return l;p=p||F}const u=a.reduce((b,x)=>[b[0]+x[0]/c,b[1]+x[1]/c],[0,0]);let f=1/0,m=0;for(let b=0;b<c;b++){const x=a[b],k=a[(b+1)%c],M=Math.hypot(k[0]-x[0],k[1]-x[1])||1,F=Math.abs((k[0]-x[0])*(u[1]-x[1])-(k[1]-x[1])*(u[0]-x[0]))/M;f=Math.min(f,F),m=Math.max(m,F)}if(f<20)return l;const h=n.reduce((b,x)=>[b[0]+x[0]/c,b[1]+x[1]/c],[0,0]),g=n.map(b=>[h[0]+(b[0]-h[0])*o,h[1]+(b[1]-h[1])*o]),y=n.map((b,x)=>({polygon:[b,n[(x+1)%c],g[(x+1)%c],g[x]],shared:[1,3]})),d=.41*((1-o)*m)/2;return[{polygon:g,shared:[],core:!0,lift:Math.max(1,Math.ceil(d/3.2))},...y].map(b=>({...b,lift:b.lift??Math.max(1,Math.ceil(d/3.2))}))}function dn(e,t=null){let o=0;for(const h of e)o+=h.triangles*3;const n=new Float32Array(o*3),i=new Int8Array(o*3),s=new Uint8Array(o*3),c=new Float32Array(o),a=new Uint8Array(o),l=new Uint8Array(o),p=new Int16Array(o*2),u=t?new Uint16Array(o):null;let f=0;e.forEach((h,g)=>{const y=h.triangles*3;n.set(h.positions,f*3),c.set(h.heights,f);for(let d=0;d<y*3;d++)i[f*3+d]=Math.round(h.normals[d]*127),s[f*3+d]=Math.round(us(h.colors[d])*255);for(let d=0;d<y;d++)a[f+d]=Math.round(us(h.shades[d])*255),l[f+d]=h.mats[d],p[(f+d)*2]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[d*2]*en))),p[(f+d)*2+1]=Math.max(-32767,Math.min(32767,Math.round(h.ruvs[d*2+1]*en))),u&&(u[f+d]=t[g]);f+=y});const m=new eo;return m.setAttribute("position",new Wt(n,3)),m.setAttribute("normal",new Wt(i,3,!0)),m.setAttribute("color",new Wt(s,3,!0)),m.setAttribute("height",new Wt(c,1)),m.setAttribute("shade",new Wt(a,1,!0)),m.setAttribute("mat",new Wt(l,1)),m.setAttribute("ruv",new Wt(p,2)),u&&m.setAttribute("hid",new Wt(u,1)),m.userData.triangles=o/3,m}const ds=e=>{let t=0;for(const i of e)t+=i.edges.length;const o=new Float32Array(t*7);let n=0;for(const i of e)for(const s of i.edges)o[n++]=s[0],o[n++]=s[1],o[n++]=s[2],o[n++]=s[3],o[n++]=s[4],o[n++]=s[5],o[n++]=aa[s[6]]??.5;return o};function ps(e,t,o,n=22){const s=[],c=[],a=f=>f[0]>o[0]-500&&f[0]<o[2]+500&&f[1]>o[1]-500&&f[1]<o[3]+500;for(const f of e?.features??[]){const m=f.geometry;if(!m)continue;const h=f.properties?.kind,g=m.type==="Polygon"?[m.coordinates]:m.type==="MultiPolygon"?m.coordinates:[],y=m.type==="LineString"?[m.coordinates]:m.type==="MultiLineString"?m.coordinates:[];if(h==="area")for(const d of g)for(const b of d){const x=b.map(t);x.some(a)&&s.push(x)}for(const d of h==="river"?y:[]){const b=d.map(t);if(b.some(a))for(let x=1;x<b.length;x++)c.push([b[x-1],b[x],n+8])}}for(const f of s)for(let m=0;m<f.length;m++)c.push([f[m],f[(m+1)%f.length],n]);if(!c.length)return null;const l=new Map;for(const f of c){const[m,h,g]=f;for(let y=Math.floor((Math.min(m[0],h[0])-g)/100);y<=Math.floor((Math.max(m[0],h[0])+g)/100);y++)for(let d=Math.floor((Math.min(m[1],h[1])-g)/100);d<=Math.floor((Math.max(m[1],h[1])+g)/100);d++){const b=`${y},${d}`;l.has(b)||l.set(b,[]),l.get(b).push(f)}}const p=s.map(f=>[Math.min(...f.map(m=>m[0])),Math.min(...f.map(m=>m[1])),Math.max(...f.map(m=>m[0])),Math.max(...f.map(m=>m[1]))]),u=(f,m)=>{let h=!1;for(let g=0;g<s.length;g++){const y=s[g],d=p[g];if(!(f<d[0]||f>d[2]||m<d[1]||m>d[3]))for(let b=0,x=y.length-1;b<y.length;x=b++)y[b][1]>m!=y[x][1]>m&&f<(y[x][0]-y[b][0])*(m-y[b][1])/(y[x][1]-y[b][1])+y[b][0]&&(h=!h)}return h};return(f,m)=>{for(const[h,g,y]of l.get(`${Math.floor(f/100)},${Math.floor(m/100)}`)??[]){const d=g[0]-h[0],b=g[1]-h[1],x=Math.max(0,Math.min(1,((f-h[0])*d+(m-h[1])*b)/(d*d+b*b||1)));if(Math.hypot(f-h[0]-x*d,m-h[1]-x*b)<y)return!0}return s.length>0&&u(f,m)}}const pn=9,xi=["box","amphora","dolium","bowl"];function wi(e,t,o=Us){const n=e.sides,i={...e.pieces};let s=e.edges;if(n&&n.length){const a=[];for(let l=0;l<n.length;l+=pn){const p=n[l+5],u=n[l+6];a.push(!(p||u)||(t[0]-n[l+7])*p+(t[2]-n[l+8])*u>-(vi+o))}if(a.some(l=>!l)){const l=(p,u,f)=>{const m=[];m.push(p.slice(0,n[u]));for(let h=0,g=0;h<n.length;h+=pn,g++){const y=n[h+u],d=h+pn<n.length?n[h+pn+u]:f;a[g]&&m.push(p.slice(y,d))}return m};for(const[p,u]of xi.entries()){const f=e.pieces[u];if(!f?.length)continue;const m=l(f,p,f.length),h=new Array(m.reduce((y,d)=>y+d.length,0));let g=0;for(const y of m)for(const d of y)h[g++]=d;i[u]=h}s=l(e.edges,4,e.edges.length).flat()}}const c=e.pieces.eave;if(c?.length){const a=[];for(let l=0;l<c.length;l+=19){const p=t[0]-c[l+12],u=t[1]-c[l+13],f=t[2]-c[l+14],m=Math.hypot(c[l+4],c[l+6]),h=Math.hypot(c[l+8],c[l+10]),g=p*c[l+4]+u*c[l+5]+f*c[l+6]+o*m,y=p*c[l+8]+f*c[l+10]+o*h,d=x=>x>=0&&x<c.length&&c[x]===c[l]&&c[x+2]===c[l+2]&&Math.abs(Math.hypot(c[x+12]-c[l+12],c[x+13]-c[l+13],c[x+14]-c[l+14])-fo)<.02,b=!d(l-19)||!d(l+19);if(g>-.3||y>-.3||b)for(let x=0;x<19;x++)a.push(c[l+x])}i.eave=a}return{pieces:i,edges:s}}const Mi=4;function ki(e,t,o,n){const i=[];for(let s=0;s<e.length;s++){const c=e[s],a=e[(s+1)%e.length],l=Math.max(1,Math.ceil(Math.hypot((a[0]-c[0])*t,(a[1]-c[1])*o)/n));for(let p=0;p<l;p++)i.push([c[0]+(a[0]-c[0])*p/l,c[1]+(a[1]-c[1])*p/l])}return i}function Ai(e,t=()=>0,o={}){const n=Gs(e,t,o);let i=n.next();for(;!i.done;)i=n.next();return i.value}function*Gs(e,t=()=>0,o={}){const[n,i]=e.origin,s=111320*Math.cos(i*Math.PI/180),c=110574,a=([z,$])=>[(z-n)*s,-($-i)*c],l=t(n,i),p=(e.landmarks??[]).filter(z=>z.build==="hall"&&z.polygon?.length>=4).flatMap((z,$)=>{const U=Math.max(2,Math.round(z.height_m*.72/3.2)),J={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*($+1),hall:!0};return bi(z.polygon,a).map((nt,j)=>({...J,id:j?`M${$+1}.${j}`:`M${$+1}`,polygon:nt.polygon,shared:nt.shared,floors:nt.core||!nt.lift?U:Math.max(2,U-nt.lift),seed:J.seed+j*31,hallRing:z.polygon}))}),u=z=>{const $=z.polygon.map(j=>t(...j)),U=Math.min(...$),J=Math.max(...$),nt=Math.max(U,J-.33*z.floors*3.2);return{y:nt,podium:nt-U}},f=o.lowAt??null,m=(z,$)=>{const U=ki(z.polygon,s,c,Mi),J=Math.min($,...U.map(j=>t(...j)-l)),nt=f?U.map(j=>f(...j)).filter(j=>Number.isFinite(j)):[];return{podium:$-J,deep:nt.length?Math.max(0,J-(Math.min(...nt)-l)):0}},h=[];for(const z of[...e.lots??[],...p]){yield;const $=z.polygon.map(a),U=qs({...z,polygon:$}),J=z.hall?u(z):null,nt=(z.hall?J.y:z.court?Math.max(...z.polygon.map(ct=>t(...ct))):t(...z.front??z.polygon[0]))-l,j=m(z,nt),{podium:pt,deep:it}=Ns(Math.max(J?.podium??0,j.podium),j.deep,`lot ${z.id}`);h.push({lot:{...z,polygon:$,front:z.front?a(z.front):void 0,balcony_at:z.balcony_at?a(z.balcony_at):void 0,...pt>0?{podium:pt}:{},...it>0?{deep:it}:{}},groundY:nt,shade:e.wall_shade?.[z.id],cx:U.cx,cz:U.cz,r:Math.max(...$.map(ct=>Math.hypot(ct[0]-U.cx,ct[1]-U.cz)))})}const g=ei(e,{monuments:o.monuments}),y=new Map(h.map(z=>[z.lot.id,z.groundY+(z.lot.floors||2)*io+3.5]));yield;for(const[z,$]of h.entries()){if(z%64===63&&(yield),$.lot.hall)continue;const U=nt=>y.get(nt.id)??1/0,J=Z0($.lot,g,U);J&&($.lot.clear=J,$.lot.hang=X0($.lot,g,U))}const d=(z,$,U)=>{const J=h[z];return z0(J.lot,J.groundY,J.shade,Ke(J.lot.seed??1),{detail:$,eaves:U})},b=o.uniforms??go(),x=new mo;x.name="street-scene";const k=new Uint8Array(Math.max(1,h.length)),M=new Fa(k,k.length,1,Ia,ar);M.magFilter=M.minFilter=Pa,M.needsUpdate=!0,b.uNearFlags.value=M;const F=new Fa(Float32Array.from(h.length?h.map(z=>z.groundY):[0]),Math.max(1,h.length),1,Ia,sr);F.magFilter=F.minFilter=Pa,F.needsUpdate=!0,b.uGroundY.value=F;let C=0,K=0,_=0;const P=[],L=new rr,st=new ir,N=new co,H=(z,$=!0,U=!1,J=!0)=>{N.multiplyMatrices(z,x.matrixWorld),L.setFromProjectionMatrix(N);for(const j of[...P,...Mt,...tt])st.copy(j.geometry.boundingSphere),st.radius+=5,j.visible=[0,1,2,3].every(pt=>L.planes[pt].distanceToPoint(st.center)>=-st.radius);for(const j of[...P,...Mt])j.geometry.userData.shown===0&&(j.visible=!1);if(!$&&!U)for(const j of tt)j.visible=!1;if($)for(const j of tt)j.userData.edge&&(j.visible=!1);const nt=tt.filter(j=>j.visible).length;if(U&&!$&&nt>pi){if(!zt&&Pt.length&&(zt=new ao(dn(Pt),Ft),zt.frustumCulled=!1,zt.name="far-roofs-all",x.add(zt)),zt){for(const j of tt)j.visible=!1;zt.visible=!0}}else zt&&(zt.visible=!1);if($||!J)for(const j of Mt)j.visible=!1;At&&(At.visible=!$&&J)},rt={mesh:null,all:null,hids:null,total:0},gt=Ho(b,{hideNear:!0}),Ft=Ho(b),Mt=[];let At=null,jt=0,ft=[];if(h.length){const z=[];for(let ct=0;ct<h.length;ct++)z.push(d(ct,0,!1)),yield;ft=z.map(ct=>({bush:[...ct.pieces.bushA,...ct.pieces.bushB],smallTree:ct.pieces.smallTree}));const $=new Map,U=new Map;h.forEach((ct,It)=>{const bt=!!ct.lot.back,kt=bt?Kn:ui,xt=bt?U:$,Et=`${Math.floor(ct.cx/kt)},${Math.floor(ct.cz/kt)}`;xt.has(Et)||xt.set(Et,[]),xt.get(Et).push(It)});for(const[ct,It,bt]of[[$,P,"houses"],[U,Mt,"back-houses"]])for(const[kt,xt]of ct){const Et=dn(xt.map(oe=>z[oe]),xt);Et.computeBoundingSphere();const Kt=new Uint32Array(xt.length+1);xt.forEach((oe,re)=>{Kt[re+1]=Kt[re]+z[oe].triangles*3}),Et.userData.ids=xt,Et.userData.starts=Kt,C+=Et.userData.triangles;const Gt=new ao(Et,gt);Gt.frustumCulled=!1,Gt.name=It.length||bt!=="houses"?`${bt}-${kt}`:"houses",x.add(Gt),It.push(Gt),yield}_=C*3*hs;const J=ct=>{const It=ds(ct.map(xt=>z[xt])),bt=new Uint16Array(It.length/7);let kt=0;for(const xt of ct)for(let Et=0;Et<z[xt].edges.length;Et++)bt[kt++]=xt;return{segs:It,hids:bt}},nt=h.map((ct,It)=>It),j=J(nt.filter(ct=>!h[ct].lot.back));yield;const pt=J(nt.filter(ct=>h[ct].lot.back));yield,K=j.segs.length/7,rt.all=j.segs.slice(),rt.hids=j.hids.slice(),rt.total=K;const it=Do(j.segs,b,{hids:j.hids});yield,rt.mesh=it,it.name="ink",x.add(it),pt.segs.length&&(jt=pt.segs.length/7,At=Do(pt.segs,b,{hids:pt.hids}),At.name="ink-back",x.add(At))}let dt=0;const tt=[];let Pt=[],zt=null;if(h.length&&o.groundFar){const z=s,$=c;let U=1/0,J=1/0,nt=-1/0,j=-1/0;for(const Et of h)U=Math.min(U,Et.cx),J=Math.min(J,Et.cz),nt=Math.max(nt,Et.cx),j=Math.max(j,Et.cz);const pt=[U-Qo,J-Qo,nt+Qo,j+Qo],it=o.water?ps(o.water,a,pt):null;yield;const ct=e.roads?.coordinates?.length?ps({features:[{properties:{kind:"river"},geometry:e.roads}]},a,pt,3):null,It=it&&ct?(Et,Kt)=>it(Et,Kt)||ct(Et,Kt):it??ct;yield;const bt=e.origin?Bs(e):null;yield;const kt=yield*ni(h.map(Et=>[Et.cx,Et.cz]),(Et,Kt)=>{const Gt=o.groundFar(n+Et/z,i-Kt/$);return Gt===null||!(Gt>.5)?null:Gt-l},{keepOut:It,field:bt,index:g,lowY:f?(Et,Kt)=>{const Gt=f(n+Et/z,i-Kt/$);return Number.isFinite(Gt)?Gt-l:null}:null});Pt=kt;const xt=new Map;for(const Et of kt){const Kt=`${Et.d<di?"edge-":""}${Math.floor(Et.cx/Kn)},${Math.floor(Et.cz/Kn)}`;xt.has(Kt)||xt.set(Kt,[]),xt.get(Kt).push(Et)}for(const[Et,Kt]of xt){const Gt=dn(Kt);Gt.computeBoundingSphere(),dt+=Gt.userData.triangles;const oe=new ao(Gt,Ft);oe.frustumCulled=!1,oe.name=`far-roofs-${Et}`,x.add(oe),oe.userData.edge=Et.startsWith("edge-"),tt.push(oe),yield}}const ht=20,q=Math.cos(20*Math.PI/180),G=.42,et={eye:null,forward:null,on:!1},yt=(z,$)=>{if(k[z])return!1;if(!$)return!0;const U=h[z],J=U.cx-$.eye[0],nt=U.cz-$.eye[1],j=J*$.forward[0]+nt*$.forward[1],pt=Math.hypot(J,nt);return j+U.r<-ht?!1:!(pt>80&&j+U.r+ht<(pt-U.r-ht)*G)},Ot=new Uint8Array(h.length),_t=new Uint8Array(h.length);let Rt=!1;const lt=z=>{et.eye=z?.eye??null,et.forward=z?.forward??null,et.on=!0,_t.set(Ot);for(let J=0;J<h.length;J++)Ot[J]=yt(J,z)?1:0;const $=!Rt;Rt=!0;let U=$;for(const J of[...P,...Mt]){const nt=J.geometry,{ids:j,starts:pt}=nt.userData;if(!j||!$&&nt.index&&!j.some(bt=>Ot[bt]!==_t[bt]))continue;U=!0;let it=nt.index;it||(it=new Wt(new Uint32Array(pt[j.length]),1),nt.setIndex(it));const ct=it.array;let It=0;for(let bt=0;bt<j.length;bt++)if(Ot[j[bt]])for(let kt=pt[bt];kt<pt[bt+1];kt++)ct[It++]=kt;nt.setDrawRange(0,It),nt.userData.shown=It/3,it.needsUpdate=!0}if(rt.mesh&&U){const J=rt.mesh.geometry,nt=rt.all,j=rt.hids,pt=J.getAttribute("aStart").data,it=pt.array,ct=J.getAttribute("aHid").array;let It=0;for(let bt=0;bt<rt.total;bt++)if(Ot[j[bt]]){for(let kt=0;kt<7;kt++)it[It*7+kt]=nt[bt*7+kt];ct[It++]=j[bt]}J.instanceCount=It,pt.needsUpdate=!0,J.getAttribute("aHid").needsUpdate=!0,rt.shown=It}},Qt=z=>{if(!z){(!et.on||et.eye)&&lt(null);return}const $=et.eye,U=et.forward;(!$||Math.hypot(z.eye[0]-$[0],z.eye[1]-$[1])>=ht||z.forward[0]*U[0]+z.forward[1]*U[1]<q)&&lt(z)},Lt={eave:So(Yr(),Ft,"roof.eave.unit",2048),imbrex:So(t0(),Ft,"roof.imbrex",1024),antefix:So(e0(),Ft,"roof.antefix",256),box:So(s0(),Ft,"box",2048)},Nt=new Map;for(const[z,$,U]of $s()){for(;!o.plants?.has(z)&&o.plantsPending?.();)yield"wait";if(o.plants?.has(z)){Nt.set(z,o.plants.get(z));continue}Nt.set(z,ua($,U)),yield}const Jt=W0(b),ue=(z,$)=>{const U=So(z,Jt,$,64);return U.object.renderOrder=1,U};Lt.bushA=ue(Nt.get("bush-0"),"bush-a"),Lt.bushB=ue(Nt.get("bush-1"),"bush-b"),Lt.smallTree=ue(Nt.get("small-tree"),"small-tree");for(const z of Object.values(Lt))x.add(z.object);const Bt={bush:ue(Nt.get("bush-far"),"bush-far"),smallTree:ue(Nt.get("small-tree-far"),"small-tree-far")};for(const z of Object.values(Bt))x.add(z.object);const ye=(z=null)=>{const $=ft.filter((U,J)=>{if(k[J])return!1;const nt=h[J].cx-(z?.eye[0]??0),j=h[J].cz-(z?.eye[1]??0);return!z||nt*z.forward[0]+j*z.forward[1]>-40&&Math.hypot(nt,j)<Qn});for(const U of Object.keys(Bt))Bt[U].fill($.map(J=>J[U]))};ye();const ve=o.kit??null,Qe=["amphora","dolium","bowl"],qt={};let Yt=!1;const de={r:1,g:1,b:1},pe=(z=null)=>{if(!Yt)return;const $=Object.fromEntries(Object.keys(qt).map(U=>[U,[]]));Ut.forEach((U,J)=>{if(z){const xt=U.x-z.eye[0],Et=U.z-z.eye[1],Kt=xt*z.forward[0]+Et*z.forward[1],Gt=Math.hypot(xt,Et);if(Kt<-40||Gt>yi||Gt>fs&&Kt<Gt*gi)return}if(z&&!U.set&&J%3!==0&&Math.hypot(U.x-z.eye[0],U.z-z.eye[1])>Qn)return;const nt=U.species==="cypress"?"cypress":"pine",j=z?Math.hypot(U.x-z.eye[0],U.z-z.eye[1],b.uEye.value.y-U.y)*15/(U.height_m||10):1/0,pt=j<fs?0:j<mi||z&&U.set&&j<Qn?1:2,it=`${nt}-${J%ha[nt][pt]}-${pt}`,ct=Math.max(1,U.height_m||10),It=J*2.399963,bt=Math.cos(It)*ct,kt=Math.sin(It)*ct;ho($[it],[U.x,U.y,U.z],[bt,0,kt],[0,ct,0],[-kt,0,bt],de)});for(const U of Object.keys($))qt[U].fill([$[U]])},Se=()=>{if(Yt||!ve?.ready)return!1;for(const z of Qe){const $=ve.get(z,2)??ve.get(z,1);$&&(Lt[z]=So($,Ft,`kit.${z}`,128),x.add(Lt[z].object))}for(const z of["pine","cypress"])for(const[$,U]of ha[z].entries())for(let J=0;J<U;J++){const nt=`${z}-${J}-${$}`;qt[nt]=ue(Nt.get(nt),nt),x.add(qt[nt].object)}for(const z of Ne)x.remove(z),z.geometry.dispose();return Ne.length=0,Yt=!0,pe(),!0},ne=new Map,v={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null},D=()=>{v.mesh&&(x.remove(v.mesh),v.mesh.geometry.dispose(),v.mesh=null),v.ink&&(x.remove(v.ink),v.ink.geometry.dispose(),v.ink.material.dispose(),v.ink=null);for(const z of Object.values(Lt))z.fill([]);k.fill(0),M.needsUpdate=!0,Object.assign(v,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null})},Z=(z,$,U)=>{const J=[];return h.forEach((nt,j)=>{if(Math.hypot(nt.cx-U[0],nt.cz-U[1])>li)return;const it=nt.cx-z[0],ct=nt.cz-z[1];J.push([j,Math.hypot(it,ct)<=ci&&it*$[0]+ct*$[1]>-15])}),J},Q=(z,$)=>{const U=`${z}:${$?1:0}`;let J=ne.get(U);return J||(J=d(z,1,$),ne.set(U,J),ne.size>hi&&ne.delete(ne.keys().next().value)),J},St=({eye:z,forward:$,ahead:U=Wo},J=1/0)=>{if(!h.length)return!0;const nt=[z[0]+$[0]*Math.min(U,Wo),z[1]+$[1]*Math.min(U,Wo)];for(const[j,pt]of Z(z,$,nt))if(!ne.has(`${j}:${pt?1:0}`)){if(performance.now()>J)return!1;Q(j,pt)}return!0},ce=({eye:z,forward:$,ahead:U=Wo,enabled:J=!0,budget:nt=1/0})=>{const j=Se();if(!J||!h.length)return v.focus&&(D(),pe(),ye()),Qt(null),!1;j&&(v.focus=null);const pt=[z[0]+$[0]*Math.min(U,Wo),z[1]+$[1]*Math.min(U,Wo)];if(v.focus&&Math.hypot(pt[0]-v.focus[0],pt[1]-v.focus[1])<fi){Qt({eye:z,forward:$});const bt=b.uEye.value;return v.faceEye&&Math.hypot(bt.x-v.faceEye[0],bt.y-v.faceEye[1],bt.z-v.faceEye[2])>=Us&&ae(),!1}const it=Z(z,$,pt);if(nt<1/0){const bt=performance.now()+nt;for(const[kt,xt]of it)if(!ne.has(`${kt}:${xt?1:0}`)){if(performance.now()>bt)return Qt({eye:z,forward:$}),x.userData.nearPending=!0,!1;Q(kt,xt)}}x.userData.nearPending=!1,D(),v.focus=pt;const ct=[];for(const[bt,kt]of it){const xt=Q(bt,kt);ct.push(xt),k[bt]=255,v.windows+=xt.windows,v.shutters+=xt.shutters,v.balconies+=xt.features.includes("balcony")?1:0}if(M.needsUpdate=!0,lt({eye:z,forward:$}),v.houses=ct.length,pe({eye:z,forward:$}),ye({eye:z,forward:$}),!ct.length)return!0;const It=dn(ct);return v.triangles=It.userData.triangles,v.mesh=new ao(It,Ft),v.mesh.frustumCulled=!1,v.mesh.name="houses-near",x.add(v.mesh),v.list=ct,v.ink=Do([],b),v.ink.name="ink-near",x.add(v.ink),ae(),!0};function ae(){const z=b.uEye.value,$=[z.x,z.y,z.z];v.faceEye=$;const U=v.list.map(nt=>wi(nt,$)),J=ds(U);v.edges=J.length/7,v.ink&&(v.ink.geometry.dispose(),v.ink.geometry=Ds(J));for(const nt of Object.keys(Lt))Lt[nt].fill(U.map(j=>j.pieces[nt]??[]))}const ke=new Map,me=40;h.forEach((z,$)=>{const U=z.lot.polygon.map(nt=>nt[0]),J=z.lot.polygon.map(nt=>nt[1]);for(let nt=Math.floor(Math.min(...U)/me);nt<=Math.floor(Math.max(...U)/me);nt++)for(let j=Math.floor(Math.min(...J)/me);j<=Math.floor(Math.max(...J)/me);j++){const pt=`${nt},${j}`;ke.has(pt)||ke.set(pt,[]),ke.get(pt).push($)}});const Ee=(z,$,U)=>{for(const J of[Math.floor((z-U)/me),Math.floor((z+U)/me)])for(const nt of[Math.floor(($-U)/me),Math.floor(($+U)/me)])for(const j of ke.get(`${J},${nt}`)??[]){const pt=h[j].lot.polygon;let it=!1,ct=1/0;for(let It=0,bt=pt.length-1;It<pt.length;bt=It++){const[kt,xt]=pt[It],[Et,Kt]=pt[bt];xt>$!=Kt>$&&z<(Et-kt)*($-xt)/(Kt-xt)+kt&&(it=!it);const Gt=Et-kt,oe=Kt-xt,re=Math.max(0,Math.min(1,((z-kt)*Gt+($-xt)*oe)/(Gt*Gt+oe*oe||1)));ct=Math.min(ct,Math.hypot(z-kt-re*Gt,$-xt-re*oe))}if(it||ct<U)return!0}return!1},Ut=[];for(const z of e.trees??[]){const[$,U]=a([z.lng,z.lat]),J={x:$,z:U,y:t(z.lng,z.lat)-l,species:z.species,height_m:z.height_m,variant:z.variant,set:!!z.set};(J.set||!Ee(J.x,J.z,(J.height_m||10)*(J.species==="cypress"?.08:.2))&&!g.at(J.x,J.z,nt=>!nt.open).length)&&Ut.push(J),Ut.length%16===0&&(yield)}const{meshes:Ne,triangles:yo}=T0(Ut,b);for(const z of Ne)x.add(z);const We=()=>Yt?Object.values(qt).reduce((z,$)=>z+$.triangles(),0):yo,Ze=()=>[...P,...Mt].reduce((z,$)=>z+($.visible?$.geometry.userData.shown??$.geometry.userData.triangles:0),0),fe=()=>zt?[...tt,zt]:tt,so=()=>fe().reduce((z,$)=>z+($.visible?$.geometry.userData.triangles:0),0),Bo=()=>{const z=Object.fromEntries(Object.entries(Lt).map(([j,pt])=>[j,pt.count])),$=[...Object.values(Lt),...Object.values(Bt)].reduce((j,pt)=>j+pt.triangles(),0),U=[...Object.values(Lt),...Object.values(Bt)].filter(j=>j.count>0).length,J=We(),nt=Yt?Object.values(qt).filter(j=>j.count>0).length:Ne.length;return{houses:h.length,nearHouses:v.houses,triangles:Ze()+so()+v.triangles+$+J+((rt.shown??K)+(At?.visible?jt:0)+v.edges)*2,ringTriangles:dt,ringShown:so(),ringTiles:tt.length,ringTilesShown:fe().filter(j=>j.visible).length,farTriangles:C,farShown:Ze(),tiles:P.length+Mt.length,tilesShown:[...P,...Mt].filter(j=>j.visible).length,nearTriangles:v.triangles,pieceTriangles:$,treeTriangles:J,trees:Object.fromEntries(Object.entries(qt).map(([j,pt])=>[j,pt.count])),inkEdges:(rt.shown??K)+(At?.visible?jt:0)+v.edges,pieces:z,windows:v.windows,shutters:v.shutters,balconies:v.balconies,drawCalls:[...P,...Mt].filter(j=>j.visible).length+fe().filter(j=>j.visible).length+(h.length?1:0)+(At?.visible?1:0)+(v.mesh?2:0)+U+nt,vertexBytes:_+v.triangles*3*hs}};return x.userData={uniforms:b,stats:Bo,baseElevation:l,origin:e.origin,local:a,updateNear:ce,nearPending:!1,prepareNear:St,cull:H,grounds:()=>({lots:h.map(z=>({id:z.lot.id,polygon:z.lot.polygon,y:z.groundY,foot:z.groundY-ya-(z.lot.podium??0),deep:z.lot.deep??0,hall:!!z.lot.hall,court:!!z.lot.court})),trees:Ut.map(z=>({x:z.x,z:z.z,y:z.y})),far:Pt.map(z=>({cx:z.cx,cz:z.cz,y:z.g,foot:z.foot,deep:z.deep,corners:z.corners}))}),dispose(){D();for(const z of[...Object.values(Lt),...Object.values(Bt)])z.dispose();for(const z of Object.values(qt))z.dispose();M.dispose(),F.dispose(),x.traverse(z=>{z.geometry?.dispose?.(),z.material?.dispose?.()})}},x}const zi=12;function _i(e,t,o,n){const i=t/110574,s=t/(111320*Math.cos(e.lat*Math.PI/180));let c=0,a=0;for(let l=0;l<9;l++){const p=l/8*Math.PI*2,u=l===8?0:1,f=e.lng+u*Math.cos(p)*s,m=e.lat+u*Math.sin(p)*i,h=o?o(f,m):null;if(o&&!(h>.5))continue;c++;const g=n(f,m);g>.5&&(h===null||Math.abs(g-h)<=zi)&&a++}return a>=c*.75}const lo=e=>typeof e=="string"?e:`#${e.getHexString()}`,Mo=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)];function Si(e=512,t=20){let o=20261220;const n=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=e/t,s=new Float32Array(t*t),c=new Float32Array(t*t),a=new Float32Array(t*t),l=new Float32Array(t*t);for(let g=0;g<t;g++)for(let y=0;y<t;y++){const d=g*t+y;s[d]=(y+.5+(n()-.5)*.9)*i,c[d]=(g+.5+(n()-.5)*.9)*i,a[d]=.94+n()*.06,l[d]=n()}const p=Mo(Mn),u=Mo(Ve),f=Math.SQRT1_2,m=Math.SQRT1_2,h=new Uint8Array(e*e*4);for(let g=0;g<e;g++)for(let y=0;y<e;y++){const d=Math.floor(y/i),b=Math.floor(g/i);let x=1e9,k=1e9,M=0,F=0,C=0;for(let gt=-1;gt<=1;gt++)for(let Ft=-1;Ft<=1;Ft++){const Mt=(d+Ft+t)%t,At=(b+gt+t)%t,jt=At*t+Mt,ft=s[jt]+(d+Ft-Mt)*i,dt=c[jt]+(b+gt-At)*i,tt=Math.hypot(y+.5-ft,g+.5-dt);tt<x?(k=x,x=tt,M=jt,F=ft,C=dt):tt<k&&(k=tt)}const K=(k-x)*.5,_=Math.max(0,1-K/.8)*.36,P=Math.max(0,1-K/5),L=((y+.5-F)*f+(g+.5-C)*m)/(x||1),st=P*(L>0?-.06*L:-.03*L),N=a[M]*(1+st),H=l[M]<.45?[1,.975,.935]:l[M]>.85?[.965,.965,.96]:[.995,.985,.965],rt=(g*e+y)*4;for(let gt=0;gt<3;gt++)h[rt+gt]=Math.max(0,Math.min(255,Math.round(p[gt]*N*H[gt]*(1-_)+u[gt]*_)));h[rt+3]=255}return{width:e,height:e,data:h}}function Ei(e=128,t=8){let o=4211;const n=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=2*e/t,s=Array.from({length:i},()=>({shift:(n()-.5)*2.4,wave:.6+n()*.9,ph:n()*6.283,w:.6+n()*.55,gap:n()<.45?n()*e:-1,gapLen:6+n()*14})),c=Mo(Ve),a=new Uint8Array(e*e*4);for(let l=0;l<e;l++)for(let p=0;p<e;p++){const u=(p+l)%(2*e),f=Math.floor(u/t)%i,m=s[f],h=(p-l+e)%e,g=m.shift+.9*Math.sin(h/e*6.283*2+m.ph)*m.wave,y=u%t-1-g,d=m.gap>=0&&(h-m.gap+e)%e<m.gapLen,b=m.w*(.75+.25*Math.sin(h/e*6.283*3+m.ph*2)),x=d?0:Math.max(0,1-Math.abs(y)/1.1)*b,k=(l*e+p)*4;for(let M=0;M<3;M++)a[k+M]=c[M];a[k+3]=Math.round(255*Math.min(1,x))}return{width:e,height:e,data:a}}function Fi(e=256,t=4){let o=9071;const n=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=Mo(Co),s=Mo(Ws),c=Mo(oa),a=Mo(Ve),l=e/t,p=Array.from({length:t*t},()=>({dir:n()<.5,tone:n(),pitch:5+Math.floor(n()*3)})),u=new Uint8Array(e*e*4);for(let f=0;f<e;f++)for(let m=0;m<e;m++){const h=Math.floor(m/l),g=Math.floor(f/l),y=p[g*t+h],d=m-h*l,b=f-g*l,x=Math.min(d,b,l-1-d,l-1-b);let k;if(x<2)k=c;else{const C=(y.dir?d:b)%y.pitch<1?.35:0;k=i.map((_,P)=>_+(s[P]-_)*(.25+.6*y.tone)).map((_,P)=>_*(1-C)+a[P]*C*.25+_*C*.75)}const M=(f*e+m)*4;for(let F=0;F<3;F++)u[M+F]=Math.max(0,Math.min(255,Math.round(k[F])));u[M+3]=255}return{width:e,height:e,data:u}}const ms=e=>({type:"Feature",properties:{},geometry:e});function Ii(e){if(typeof document>"u")return null;const t=Bs(e),{w:o,h:n,cell:i,x0:s,z0:c,dist:a}=t,l=(m,h,g)=>{let y=Math.imul(m|0,374761393)+Math.imul(h|0,668265263)+Math.imul(g,2147483647)|0;return y=Math.imul(y^y>>>13,1274126177),((y^y>>>16)>>>0)/4294967296},p=(m,h,g)=>{const y=Math.floor(m),d=Math.floor(h);let b=m-y,x=h-d;b=b*b*(3-2*b),x=x*x*(3-2*x);const k=l(y,d,g),M=l(y+1,d,g),F=l(y,d+1,g),C=l(y+1,d+1,g);return k+(M-k)*b+(F-k)*x+(k-M-F+C)*b*x},u=(m,h,g)=>{const y=Math.max(0,Math.min(1,(g-m)/(h-m)));return y*y*(3-2*y)},f=[];for(const[m,h,g]of[[Rs,.76,750],[lo(Yo[0]),.46,420]]){const y=document.createElement("canvas");y.width=o,y.height=n;const d=y.getContext("2d");if(!d)return null;const b=d.createImageData(o,n),[x,k,M]=Mo(m);for(let K=0;K<n;K++)for(let _=0;_<o;_++){const P=s+(_+.5)*i,L=c+(K+.5)*i,st=1+.35*(p(P/420,L/420,3)-.5)+.15*(p(P/140,L/140,4)-.5),N=1-u(-30,g*st,a[K*o+_]),H=(K*o+_)*4;b.data[H]=x,b.data[H+1]=k,b.data[H+2]=M,b.data[H+3]=Math.round(255*h*Math.pow(N,1.3))}d.putImageData(b,0,0);const F=s+o*i,C=c+n*i;f.push({url:y.toDataURL("image/png"),corners:[t.toLngLat(s,c),t.toLngLat(F,c),t.toLngLat(F,C),t.toLngLat(s,C)]})}return f}function Pi(e,t,o,n={}){const i=[],s=o&&e.getLayer(o)?o:void 0,c=(d,b)=>{if(!t[d])return;const x=`m0-${d}`;e.getSource(x)||e.addSource(x,{type:"geojson",data:ms(t[d])});for(const k of[].concat(b)){const M=`${x}-${k.type}`;e.addLayer({id:M,source:x,minzoom:12.8,...k},s),i.push(M)}},a=d=>["interpolate",["linear"],["zoom"],12.8,0,13.6,d],l=e.getStyle().layers.find(d=>d.type==="hillshade")?.id,p=t.origin?Ii(t):null;if(p){const[d,b]=p;for(const[x,k,M]of[["paper",d,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",b,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!k)continue;const F=`m0-${x}`;e.getSource(F)||e.addSource(F,{type:"image",url:k.url,coordinates:k.corners}),e.addLayer({id:`${F}-fill`,source:F,type:"raster",minzoom:12.5,paint:{"raster-opacity":M,"raster-fade-duration":0,"raster-resampling":"linear"}},l||s),i.push(`${F}-fill`)}}const u=d=>["interpolate",["linear"],["zoom"],12.8,0,14,d*.2,15.8,d];c("yards",{type:"fill",paint:{"fill-color":oa,"fill-opacity":u(.85),"fill-antialias":!1}});const f=d=>({type:"line",paint:{"line-color":Co,"line-opacity":u(d),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});c("yard_gardens",[{type:"fill",paint:{"fill-color":Co,"fill-opacity":u(.5),"fill-antialias":!1}},f(.3)]);try{t.yard_gardens&&!e.hasImage("m0-beds")&&e.addImage("m0-beds",Fi(),{pixelRatio:2}),e.getSource("m0-yard_gardens")&&(e.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},s),i.push("m0-yard_gardens-beds"))}catch{}if(t.edge_fade?.length&&!e.getSource("m0-edge-fade")){e.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:t.edge_fade.map(d=>({type:"Feature",properties:{key:d.key,fade:d.fade},geometry:d.geometry}))}});for(const[d,b,x]of[["yards",oa,.85],["yard_gardens",Co,.6]]){const k=`m0-edge-fade-${d}`;e.addLayer({id:k,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],d],paint:{"fill-color":b,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",x*.2,["get","fade"]],15.8,["*",x,["get","fade"]]]}},s),i.push(k)}}if(c("street",{type:"fill",paint:{"fill-color":lo(Mn),"fill-opacity":a(.96)}}),c("gardens",[{type:"fill",paint:{"fill-color":Co,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},f(.3)]),e.getSource("m0-gardens"))for(const[d,b]of[["m0-gardens-wall",{"line-color":lo(Zo[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":Ve,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])e.addLayer({id:d,source:"m0-gardens",type:"line",minzoom:14.5,paint:b},s),i.push(d);if(c("rough",[{type:"fill",paint:{"fill-color":Co,"fill-opacity":u(.85),"fill-antialias":!1}},f(.3)]),t.roads){const d=b=>["interpolate",["exponential",2],["zoom"],12.8,b*.122,19,b*9];c("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Ve,"line-opacity":a(.22),"line-width":d(7.2),"line-blur":.4}}]),e.getSource("m0-roads")&&(e.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":lo($a),"line-opacity":a(.9),"line-width":d(6),"line-blur":.3}},s),i.push("m0-roads-dust"))}c("squares",[{type:"fill",paint:{"fill-color":lo(Mn),"fill-opacity":a(.96)}},{type:"line",paint:{"line-color":Ve,"line-opacity":a(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),c("worn",{type:"fill",paint:{"fill-color":lo(Da),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),t.sidewalk||c("dirt",{type:"fill",paint:{"fill-color":lo($a),"fill-opacity":a(.45)}});try{e.hasImage("m0-paving")||e.addImage("m0-paving",Si(),{pixelRatio:2});const d=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const b of["street","squares"])e.getSource(`m0-${b}`)&&(e.addLayer({id:`m0-${b}-stones`,source:`m0-${b}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":d}},s),i.push(`m0-${b}-stones`))}catch{}c("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":lo(Da),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),c("carriageway",[{type:"line",minzoom:15,paint:{"line-color":Ve,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const m=t.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(m==="m0-kerb"&&!e.getSource("m0-kerb")&&e.addSource("m0-kerb",{type:"geojson",data:ms(t.kerb)}),e.getSource(m)){const d=b=>["interpolate",["exponential",2],["zoom"],15,b*.5624,22,b*72];e.addLayer({id:"m0-kerb-joints",source:m,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":Ve,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":d(.95),...m==="m0-kerb"?{}:{"line-offset":d(-.5)},"line-dasharray":[.12,1.6]}},s),i.push("m0-kerb-joints")}const h={type:"line",paint:{"line-color":lo(Ha),"line-opacity":a(.26),"line-width":2,"line-blur":2}};c("shadows",[{type:"fill",paint:{"fill-color":lo(Ha),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.38,16,.38,17,.28],"fill-antialias":!1}},...t.shadow_edge?[]:[h]]),c("shadow_edge",h),t.shadows&&(e.hasImage("m0-hatch")||e.addImage("m0-hatch",Ei(),{pixelRatio:2}),e.addLayer({id:"m0-shadows-hatch",source:"m0-shadows",type:"fill",minzoom:16,paint:{"fill-pattern":"m0-hatch","fill-opacity":["interpolate",["linear"],["zoom"],16,0,17,Sr],"fill-antialias":!1}},s),i.push("m0-shadows-hatch")),e.getSource("m0-lots")||e.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(t.lots??[]).map(d=>({type:"Feature",properties:{id:d.id},geometry:{type:"Polygon",coordinates:[[...d.polygon,d.polygon[0]]]}}))}});const g=d=>["interpolate",["linear"],["zoom"],12.8,0,13.6,d,15.2,d,16.2,0];e.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":Yo[0],"fill-opacity":g(.55),"fill-antialias":!1}},s),e.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":Ve,"line-opacity":g(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},s),i.push("m0-lots-fill","m0-lots-ink"),t.street&&(e.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":Ve,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},s),i.push("m0-street-ink"));let y=!1;return n.show&&n.referenceUrl&&fetch(n.referenceUrl).then(d=>d.ok?d.json():null).then(d=>{if(y||!d?.image||d.corners?.length!==4||e.getSource("m0-reference"))return;e.addSource("m0-reference",{type:"image",url:d.image,coordinates:d.corners});const b=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(x=>e.getLayer(x))??s;e.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},b),i.push("m0-reference-raster")}).catch(()=>{}),()=>{y=!0;for(const d of i)e.getLayer(d)&&e.removeLayer(d);for(const d of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])e.getSource(`m0-${d}`)&&e.removeSource(`m0-${d}`)}}const mn=(e,t)=>(e+180)/360*t,gn=(e,t)=>(1-Math.asinh(Math.tan(e*Math.PI/180))/Math.PI)/2*t;let wo=null,Zn=!1,Ti=1;const Vo=new Map,Ri=(e,t)=>{if(!wo&&!Zn)try{wo=new Worker(new URL("/build/assets/dem-worker-C755rLOv.js",import.meta.url),{type:"module"}),wo.onmessage=({data:n})=>{const i=Vo.get(n.id);i&&(Vo.delete(n.id),n.error?i.reject(new Error(n.error)):i.resolve({h:n.h,size:n.size,dropped:n.dropped}))},wo.onerror=n=>{Zn=!0,wo=null;for(const i of Vo.values())i.reject(n instanceof Error?n:new Error("dem worker failed"));Vo.clear()}}catch{Zn=!0,wo=null}if(!wo)return null;const o=Ti++;return new Promise((n,i)=>{Vo.set(o,{resolve:n,reject:i}),wo.postMessage({id:o,bytes:e,...t},[e])})};async function Li(e,t={}){if(typeof Worker<"u"){const i=e.slice(0),s=Ri(i,t);if(s)try{return await s}catch{}}const[{decodeTerrarium:o},{default:n}]=await Promise.all([La(()=>import("./terrarium-decode-DWDIj_3B.js"),[]),La(()=>import("./webp_dec-CsSnlxvL.js"),[])]);return o(e,{...t,wasm:n})}const Ko=new Map,Wi=256,Oi=(e,t,o,n,i,s)=>{const c=`${t}|${o}/${n}/${i}`;let a=Ko.get(c);if(!a){const l=()=>e.getZxy(o,n,i).then(p=>p?.data?s(p.data,{z:o,y:i}):null);a=l().catch(l).catch(()=>null),Ko.set(c,a),Ko.size>Wi&&Ko.delete(Ko.keys().next().value)}return a};async function Ci(e,t,o,n,i,s){const c=2**o,[a,l]=[Math.floor(mn(t[0],c)),Math.floor(mn(t[2],c))],[p,u]=[Math.floor(gn(t[3],c)),Math.floor(gn(t[1],c))],f=new Map,m=[];for(let b=a;b<=l;b++)for(let x=p;x<=u;x++)m.push(Oi(e,n,o,b,x,i).then(k=>{k&&(f.set(`${b}/${x}`,k),k.dropped&&s(o,b,x,k.dropped))}));await Promise.all(m);const h=(b,x)=>{const k=Math.floor(b),M=Math.floor(x),F=f.get(`${k}/${M}`);if(!F)return null;const C=Math.min(F.size-1,Math.max(0,Math.floor((b-k)*F.size))),K=Math.min(F.size-1,Math.max(0,Math.floor((x-M)*F.size))),_=F.h[K*F.size+C];return Number.isNaN(_)?null:_},g=f.values().next().value?.size||256,y=(b,x)=>{const k=Math.floor(mn(b,c)*g-.5),M=Math.floor(gn(x,c)*g-.5),F=Math.floor(k/g),C=Math.floor(M/g),K=k-F*g,_=M-C*g,P=f.get(`${F}/${C}`);if(P&&P.size===g&&K>=1&&_>=1&&K<=g-3&&_<=g-3){let st=1/0;for(let N=_-1;N<=_+2;N++)for(let H=K-1,rt=N*g;H<=K+2;H++){const gt=P.h[rt+H];gt<st&&(st=gt)}return st===1/0?null:st}let L=null;for(let st=-1;st<=2;st++)for(let N=-1;N<=2;N++){const H=h((k+N+.5)/g,(M+st+.5)/g);H!==null&&(L===null||H<L)&&(L=H)}return L},d=(b,x)=>{const k=mn(b,c)*g-.5,M=gn(x,c)*g-.5,F=k-Math.floor(k),C=M-Math.floor(M),K=(N,H)=>h((Math.floor(k)+N+.5)/g,(Math.floor(M)+H+.5)/g),_=K(0,0),P=K(1,0),L=K(0,1),st=K(1,1);return _===null||P===null||L===null||st===null?_??P??L??st:(_*(1-F)+P*F)*(1-C)+(L*(1-F)+st*F)*C};return d.lowest=y,d}async function Ni(e,t,o=14,n=8,{source:i=null,decode:s=Li}={}){const c=new mr(i??e),a=[];for(let g=o;g>=Math.max(0,o-n);g--)a.push(g);let l=0;const p=(g,y,d,b)=>{l||console.warn(`[dem-sampler] ${b} impossible heights dropped in tile ${g}/${y}/${d} (and any more below)`),l+=b},u=typeof e=="string"?e:i?.getKey?.()??"dem",f=await Promise.all(a.map(g=>Ci(c,t,g,u,s,p))),m=f[0],h=(g,y)=>m(g,y);return h.low=(g,y)=>{let d=null;for(const b of f){const x=b.lowest(g,y);x!==null&&(d===null||x<d)&&(d=x)}return d},h.dropped=()=>l,h}const qi=`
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
}`,Di=`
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
}`;function $i(e=96){const t=[],o=[],n=[],i=[];for(const l of[0,.5,1]){const p=t.length/3;for(let u=0;u<=e;u++){const f=-1+2*u/e;t.push(f,0,0,f,0,0),o.push(0,1),n.push(l,l)}for(let u=0;u<e;u++){const f=p+u*2;i.push(f,f+2,f+1,f+1,f+2,f+3)}}const s=new eo;s.setAttribute("position",new Io(t,3)),s.setAttribute("aTop",new Io(o,1)),s.setAttribute("aLayer",new Io(n,1)),s.setIndex(i);const c={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new Fo(.59,1/3)},uShow:{value:1},uNear:{value:new Tt(kr)},uFar:{value:new Tt(Ar)},uFoot:{value:new Tt(Sn)},uInk:{value:new Tt(Ve)}},a=new ao(s,new jo({uniforms:c,vertexShader:qi,fragmentShader:Di,transparent:!0,depthTest:!0,depthWrite:!1,side:nn}));return a.frustumCulled=!1,a.renderOrder=-10,a.name="horizon-hills",a.userData.uniforms=c,a}const Hi=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,ji=`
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
}`;function Bi(){const e=new eo;e.setAttribute("position",new Io([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]);const t={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new Fo(.59,1/3)},uShow:{value:1},uShade:{value:new Tt(zr)},uBlue:{value:new Tt(Hr)},uPale:{value:new Tt(Ls)},uWhite:{value:new Tt(jr)},uFar:{value:new Tt(Sn)},uLine:{value:new Tt(Br)}},o=new ao(e,new jo({uniforms:t,vertexShader:Hi,fragmentShader:ji,transparent:!0,depthTest:!0,depthWrite:!1}));return o.frustumCulled=!1,o.renderOrder=-11,o.name="clouds",o.userData.uniforms=t,o}const wa=[0,10.5,22.3,33.9,48],Xn=6,gs=.17,Jn=.55;function Jo(e,t,o){const i=[0],s=u=>[t*Math.sin(u),e*Math.cos(u)];let c=s(0);for(let u=1;u<=4096;u++){const f=s(u/4096*Math.PI*2);i.push(i[u-1]+Math.hypot(f[0]-c[0],f[1]-c[1])),c=f}const a=i[4096],l=[];let p=0;for(let u=0;u<o;u++){const f=u/o*a;for(;i[p+1]<f;)p++;const m=(f-i[p])/(i[p+1]-i[p]||1);l.push(s((p+m)/4096*Math.PI*2))}return l}function Ui(e=6.7,t=wa){const o=an(Ht.stone),n=[],i=[0,0,1],s=[0,1,0],c=[0,-1,0],a=e/2,l=e*.62/2,p=.48,u=(h,g,y,d,b=0,x=1)=>o.quad([h,y,b],[g,y,b],[g,d,b],[h,d,b],i,x);for(let h=0;h<3;h++){const g=t[h],y=t[h+1],d=1.5,b=h===0?0:1.1,x=y-d,k=Math.min(g+b+(h===0?4.9:4.1),x-l-.7),M=g+b;b&&u(-a,a,g,M),u(-a,-l,M,k),u(l,a,M,k);const F=[];for(let _=0;_<=Xn;_++){const P=Math.PI-_/Xn*Math.PI;F.push([Math.cos(P)*l,k+Math.sin(P)*l])}for(let _=0;_<Xn;_++){const[P,L]=[F[_],F[_+1]];o.quad([P[0],P[1],0],[L[0],L[1],0],[L[0],x,0],[P[0],x,0],i),o.quad([P[0],P[1],0],[L[0],L[1],0],[L[0],L[1],-1.5],[P[0],P[1],-1.5],[-(P[0]+L[0])/2,k-(P[1]+L[1])/2,0],Jn*.92),o.tri([P[0],P[1],-1.5],[L[0],L[1],-1.5],[0,k,-1.5],i,gs),n.push([[P[0],P[1],.03],[L[0],L[1],.03],"arch"])}u(-a,-l,k,x),u(l,a,k,x),o.quad([-l,M,-1.5],[l,M,-1.5],[l,k,-1.5],[-l,k,-1.5],i,gs),o.quad([-l,M,0],[-l,M,-1.5],[-l,k,-1.5],[-l,k,0],[1,0,0],Jn),o.quad([l,M,0],[l,M,-1.5],[l,k,-1.5],[l,k,0],[-1,0,0],Jn),o.quad([-l,M,0],[l,M,0],[l,M,-1.5],[-l,M,-1.5],s,1.02),n.push([[-l,M,.03],[-l,k,.03],"arch"],[[l,M,.03],[l,k,.03],"arch"]),b&&n.push([[-l,M,.03],[l,M,.03],"arch"]);for(const[_,P]of[[-l-.5,-l],[l,l+.5]])u(_,P,k-.3,k,.12,1.03);const C=.5;u(-a-p,-a+p,M,x-.6,C,1.03),o.quad([-a-p,M,0],[-a-p,M,C],[-a-p,x-.6,C],[-a-p,x-.6,0],[-1,0,0],.95),o.quad([-a+p,M,0],[-a+p,M,C],[-a+p,x-.6,C],[-a+p,x-.6,0],[1,0,0],.95),u(-a-p-.14,-a+p+.14,x-.6,x,C+.1,1.05),n.push([[-a-p,M,C],[-a-p,x-.6,C],"column"],[[-a+p,M,C],[-a+p,x-.6,C],"column"]);const K=.62;u(-a,a,x,y,K,1.04),o.quad([-a,x,0],[a,x,0],[a,x,K],[-a,x,K],c,.8),o.quad([-a,y,0],[a,y,0],[a,y,K],[-a,y,K],s,1.06),n.push([[-a,x,K],[a,x,K],"band"],[[-a,y,K],[a,y,K],"course"])}const f=t[3],m=t[4];return u(-a,a,f,m-1.4),u(-a-.42,-a+.42,f+1,m-1.4,.3,1.03),o.quad([-a-.42,f+1,0],[-a-.42,f+1,.3],[-a-.42,m-1.4,.3],[-a-.42,m-1.4,0],[-1,0,0],.95),o.quad([-a+.42,f+1,0],[-a+.42,f+1,.3],[-a+.42,m-1.4,.3],[-a+.42,m-1.4,0],[1,0,0],.95),n.push([[-a-.42,f+1,.3],[-a-.42,m-1.4,.3],"column"],[[-a+.42,f+1,.3],[-a+.42,m-1.4,.3],"column"]),u(-a,a,f,f+1,.3,1.03),o.quad([-a,f+1,0],[a,f+1,0],[a,f+1,.3],[-a,f+1,.3],s,1.06),n.push([[-a,f+1,.3],[a,f+1,.3],"band"]),u(-a,a,m-1.4,m,.7,1.05),o.quad([-a,m-1.4,0],[a,m-1.4,0],[a,m-1.4,.7],[-a,m-1.4,.7],c,.8),n.push([[-a,m-1.4,.7],[a,m-1.4,.7],"band"],[[-a,m,.7],[a,m,.7],"rim"]),{geometry:o.finish(),edges:n}}const yn={rim:aa.landmark*1.5,course:aa.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function Gi(e={},t=go()){const o=(e.length_m??188)/2,n=(e.width_m??156)/2,i=e.height_m??48,s=e.bays??80,c=wa.map(ft=>ft*i/48),a=Jo(o,n,s),l=Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),{geometry:p,edges:u}=Ui(l,c),f=Ho(t),m=new Tt(tn),h=new mo;h.name="amphitheatre";const g=[],y=[],d=[];for(let ft=0;ft<s;ft++){const dt=a[ft],tt=a[(ft+1)%s],Pt=Math.hypot(tt[0]-dt[0],tt[1]-dt[1]),zt=(tt[0]-dt[0])/Pt,ht=(tt[1]-dt[1])/Pt,q=[(dt[0]+tt[0])/2,(dt[1]+tt[1])/2];let G=[ht,-zt];G[0]*q[0]+G[1]*q[1]<0&&(G=[-G[0],-G[1]]);const et=[zt,0,ht],yt=[G[0],0,G[1]],_t=et[2]*yt[0]-et[0]*yt[2]>0?-1:1,Rt=Pt/l*_t,lt={o:[q[0],0,q[1]],x:[et[0]*Rt,0,et[2]*Rt],z:yt};d.push(lt),ho(g,lt.o,lt.x,[0,1,0],lt.z,m);for(const[Qt,Lt,Nt]of u){const Jt=ye=>[lt.o[0]+lt.x[0]*ye[0]+lt.z[0]*ye[2],ye[1],lt.o[2]+lt.x[2]*ye[0]+lt.z[2]*ye[2]],ue=Jt(Qt),Bt=Jt(Lt);y.push(ue[0],ue[1],ue[2],Bt[0],Bt[1],Bt[2],yn[Nt]??1)}}const b=So(p,f,"arcade.bay",s);b.fill([g]),h.add(b.object);const x=[],k=[],M=[],F=[];let C=0;const K=new Tt(ma),_=(ft,dt,tt,Pt,zt)=>{const ht=[dt[0]-ft[0],dt[1]-ft[1],dt[2]-ft[2]],q=[tt[0]-ft[0],tt[1]-ft[1],tt[2]-ft[2]];let G=[ht[1]*q[2]-ht[2]*q[1],ht[2]*q[0]-ht[0]*q[2],ht[0]*q[1]-ht[1]*q[0]];G[0]*zt[0]+G[1]*zt[1]+G[2]*zt[2]<0&&([dt,tt]=[tt,dt],G=G.map(yt=>-yt));const et=Math.hypot(...G)||1;for(const yt of[ft,dt,tt])x.push(...yt),k.push(G[0]/et,G[1]/et,G[2]/et),M.push(Pt.r,Pt.g,Pt.b),F.push(Math.max(0,yt[1]));C++},P=ft=>m.clone().multiplyScalar(ft),L=Math.min(o,n)*.69,st=1.5,N=[[0,i,null],[2.6,i,P(1.03)],[2.6,i*.86,P(.92)],[13,i*.74,P(.97)],[13,i*.66,P(.88)],[L*.55,i*.36,P(.99)],[L-4,i*.09,P(.95)],[L,i*.09,P(1)],[L,st,P(.86)]],H=(ft,dt)=>Jo(o-ft,n-ft,s).map(tt=>[tt[0],dt,tt[1]]);let rt=H(N[0][0],N[0][1]);for(let ft=1;ft<N.length;ft++){const dt=H(N[ft][0],N[ft][1]);for(let tt=0;tt<s;tt++){const Pt=(tt+1)%s,ht=Math.abs(N[ft][1]-N[ft-1][1])<1e-6?[0,1,0]:[-rt[tt][0],Math.abs(N[ft][0]-N[ft-1][0])>.1?Math.hypot(rt[tt][0],rt[tt][2]):0,-rt[tt][2]];_(rt[tt],rt[Pt],dt[Pt],N[ft][2],ht),_(rt[tt],dt[Pt],dt[tt],N[ft][2],ht)}if(ft===3||ft===5||ft===6)for(let tt=0;tt<s;tt++){const Pt=(tt+1)%s;y.push(...dt[tt],...dt[Pt],yn.seat)}if(ft===1)for(let tt=0;tt<s;tt++){const Pt=(tt+1)%s;y.push(...dt[tt],...dt[Pt],yn.band)}rt=dt}for(let ft=0;ft<s;ft++)_(rt[ft],rt[(ft+1)%s],[0,st,0],K,[0,1,0]);const gt=P(.5);for(let ft=0;ft<s;ft+=2){const dt=d[ft],tt=c[3]+(i-c[3])*.42,Pt=.75,zt=(q,G)=>[dt.o[0]+dt.x[0]*q+dt.z[0]*.06,G,dt.o[2]+dt.x[2]*q+dt.z[2]*.06],ht=[zt(-Pt,tt),zt(Pt,tt),zt(Pt,tt+1.7),zt(-Pt,tt+1.7)];_(ht[0],ht[1],ht[2],gt,dt.z),_(ht[0],ht[2],ht[3],gt,dt.z);for(let q=0;q<4;q++)y.push(...ht[q],...ht[(q+1)%4],yn.window)}const Ft=new eo,Mt=x.length/3;Ft.setAttribute("position",new Wt(new Float32Array(x),3)),Ft.setAttribute("normal",new Wt(new Float32Array(k),3)),Ft.setAttribute("color",new Wt(new Float32Array(M),3)),Ft.setAttribute("height",new Wt(new Float32Array(F),1)),Ft.setAttribute("mat",new Wt(new Float32Array(Mt).fill(Ht.stone),1)),Ft.setAttribute("ruv",new Wt(new Float32Array(Mt*2),2));const At=new ao(Ft,f);At.name="bowl",h.add(At);const jt=Do(new Float32Array(y),{...t,uInkFade:{value:new Fo(2600,7e3)}},{opacity:.8});return jt.name="amphitheatre-ink",h.add(jt),h.traverse(ft=>{ft.frustumCulled=!1}),h.userData={triangles:s*p.userData.triangles+C+y.length/7*2,edges:y.length/7,dispose(){b.dispose(),Ft.dispose(),f.dispose(),jt.geometry.dispose(),jt.material.dispose()}},h}const Vi=e=>(e.onBeforeCompile=t=>{t.fragmentShader=t.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;")},e.customProgramCacheKey=()=>"far-icon-fade",e),Ki="#a68a6c";function Qi(e={},t=go()){const o=(e.length_m??188)/2,n=(e.width_m??156)/2,i=e.heightScale??2.1,s=(e.height_m??48)*i,c=e.bays??16,a=wa.map(q=>q*s/48),l=Jo(o,n,c),p=new Tt(tn),u=new Tt(ma),f=new Tt(Ki),m=[],h=[],g=[],y=[],d=[];let b=0;const x=(q,G,et,yt,Ot)=>{const _t=[G[0]-q[0],G[1]-q[1],G[2]-q[2]],Rt=[et[0]-q[0],et[1]-q[1],et[2]-q[2]];let lt=[_t[1]*Rt[2]-_t[2]*Rt[1],_t[2]*Rt[0]-_t[0]*Rt[2],_t[0]*Rt[1]-_t[1]*Rt[0]];lt[0]*Ot[0]+lt[1]*Ot[1]+lt[2]*Ot[2]<0&&([G,et]=[et,G],lt=lt.map(Lt=>-Lt));const Qt=Math.hypot(...lt)||1;for(const Lt of[q,G,et])m.push(...Lt),h.push(lt[0]/Qt,lt[1]/Qt,lt[2]/Qt),g.push(yt.r,yt.g,yt.b),y.push(Math.max(0,Lt[1]));b++},k=(q,G,et,yt,Ot,_t)=>{x(q,G,et,Ot,_t),x(q,et,yt,Ot,_t)},M=(q,G,et)=>d.push(q[0],q[1],q[2],G[0],G[1],G[2],et),F=q=>p.clone().multiplyScalar(q);for(let q=0;q<c;q++){const G=l[q],et=l[(q+1)%c],yt=Math.hypot(et[0]-G[0],et[1]-G[1]),Ot=[(G[0]+et[0])/2,(G[1]+et[1])/2];let _t=[(et[1]-G[1])/yt,-(et[0]-G[0])/yt];_t[0]*Ot[0]+_t[1]*Ot[1]<0&&(_t=[-_t[0],-_t[1]]);const Rt=[_t[0],0,_t[1]],lt=(Lt,Nt,Jt=0)=>[G[0]+(et[0]-G[0])*Lt+_t[0]*Jt,Nt,G[1]+(et[1]-G[1])*Lt+_t[1]*Jt];k(lt(0,0),lt(1,0),lt(1,s),lt(0,s),p,Rt);const Qt=.6;for(let Lt=0;Lt<3;Lt++){const Nt=a[Lt],Jt=a[Lt+1],ue=Jt-Nt,Bt=Nt+(Lt===0?0:.12*ue),ye=Jt-.14*ue,ve=.27,Qe=ve*yt,qt=Math.max(Bt+.2*ue,ye-Qe),Yt=[],de=.35;k(lt(.5-ve,Bt,de),lt(.5+ve,Bt,de),lt(.5+ve,qt,de),lt(.5-ve,qt,de),f,Rt);const pe=5;for(let ne=0;ne<=pe;ne++){const v=Math.PI-ne/pe*Math.PI;Yt.push([.5+Math.cos(v)*ve,qt+Math.sin(v)*(ye-qt)])}for(let ne=0;ne<pe;ne++)x(lt(.5,qt,de),lt(Yt[ne][0],Yt[ne][1],de),lt(Yt[ne+1][0],Yt[ne+1][1],de),f,Rt);const Se=[[.5-ve,Bt],...Yt,[.5+ve,Bt]];for(let ne=0;ne+1<Se.length;ne++)M(lt(Se[ne][0],Se[ne][1],Qt),lt(Se[ne+1][0],Se[ne+1][1],Qt),_o.arch);Lt>0&&M(lt(0,Bt,Qt),lt(1,Bt,Qt),_o.sill),M(lt(0,Jt,Qt),lt(1,Jt,Qt),_o.course)}if(q%2===0){const Lt=a[3]+(s-a[3])*.38,Nt=(s-a[3])*.24;k(lt(.42,Lt,.35),lt(.58,Lt,.35),lt(.58,Lt+Nt,.35),lt(.42,Lt+Nt,.35),f,Rt)}M(lt(0,s,Qt),lt(1,s,Qt),_o.rim),M(lt(0,0,Qt),lt(1,0,Qt),_o.rim)}const C=c*2,K=Math.min(o,n)*.69,_=[[0,s,null],[3,s,F(1.03)],[4.5,s*.92,F(.78)],[16,s*.84,F(.95)],[K*.6,s*.68,F(.9)],[K-3,s*.6,F(.86)],[K,s*.56,F(.74)]],P=(q,G)=>Jo(o-q,n-q,C).map(et=>[et[0],G,et[1]]);let L=P(_[0][0],_[0][1]);for(let q=1;q<_.length;q++){const G=P(_[q][0],_[q][1]);for(let et=0;et<C;et++){const yt=(et+1)%C,_t=Math.abs(_[q][1]-_[q-1][1])<1e-6?[0,1,0]:[-L[et][0],Math.hypot(L[et][0],L[et][2])*.3,-L[et][2]];k(L[et],L[yt],G[yt],G[et],_[q][2],_t)}if(q===1||q===3||q===_.length-1)for(let et=0;et<C;et++)M(G[et],G[(et+1)%C],q===1?_o.course:_o.seat);L=G}for(let q=0;q<C;q++)x(L[q],L[(q+1)%C],[0,s*.56,0],u,[0,1,0]);const st=new eo,N=m.length/3;st.setAttribute("position",new Wt(new Float32Array(m),3)),st.setAttribute("normal",new Wt(new Float32Array(h),3)),st.setAttribute("color",new Wt(new Float32Array(g),3)),st.setAttribute("height",new Wt(new Float32Array(y),1)),st.setAttribute("mat",new Wt(new Float32Array(N).fill(Ht.stone),1)),st.setAttribute("ruv",new Wt(new Float32Array(N*2),2));const H=Vi(Ho(t)),rt=new ao(st,H);rt.name="amphitheatre-far-wash";const gt=Jo(o,n,C),Ft=[],Mt=[],At=[];for(const[q,G]of gt){const et=Math.hypot(q/(n*n),G/(o*o))||1,yt=q/(n*n)/et,Ot=G/(o*o)/et;Ft.push(q,0,G,q,s,G),Mt.push(yt*.7,-.7,Ot*.7,yt*.7,.7,Ot*.7)}const jt=Ft.length/3,ft=jt+1;Ft.push(0,s,0,0,0,0),Mt.push(0,1,0,0,-1,0);for(let q=0;q<C;q++){const G=(q+1)%C,[et,yt,Ot,_t]=[2*q,2*q+1,2*G,2*G+1];At.push(et,Ot,_t,et,_t,yt,yt,_t,jt,Ot,et,ft)}const dt=new eo;dt.setAttribute("position",new Wt(new Float32Array(Ft),3)),dt.setAttribute("normal",new Wt(new Float32Array(Mt),3)),dt.setIndex(At);{const q=Rt=>new Ue(Ft[3*Rt],Ft[3*Rt+1],Ft[3*Rt+2]),[G,et,yt]=[q(At[0]),q(At[1]),q(At[2])],Ot=et.clone().sub(G).cross(yt.clone().sub(G)),_t=G.clone().add(et).add(yt);if(Ot.x*_t.x+Ot.z*_t.z<0){for(let Rt=0;Rt<At.length;Rt+=3)[At[Rt+1],At[Rt+2]]=[At[Rt+2],At[Rt+1]];dt.setIndex(At)}}const tt=new jo({uniforms:{uResolution:t.uResolution,uFade:t.uFade,uOpacity:{value:1},uOutlinePx:{value:2.2},uInk:{value:new Tt(Ve)}},vertexShader:`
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
      }`,side:lr,transparent:!0,depthWrite:!1}),Pt=new ao(dt,tt);Pt.name="amphitheatre-far-outline";const zt=Do(new Float32Array(d),t,{opacity:.92,depthBias:.02});zt.material.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","vec3 p3 = fract(floor(gl_FragCoord.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); if (fract((p3.x + p3.y) * p3.z) < 1.0 - uFade) discard;")},zt.material.customProgramCacheKey=()=>"far-icon-ink",zt.name="amphitheatre-far-ink";const ht=new mo;return ht.name="amphitheatre-far",ht.add(rt,Pt,zt),ht.traverse(q=>{q.frustumCulled=!1}),ht.userData={triangles:b+At.length/3+d.length/7*2,edges:d.length/7,heightScale:i,dispose(){st.dispose(),H.dispose(),dt.dispose(),tt.dispose(),zt.geometry.dispose(),zt.material.dispose()}},ht}const _o={rim:1.5,course:.75,sill:.5,arch:.55,seat:.7};function Zi(e){const t=e.geometry,o=new eo,n=t.attributes.position.clone();e.updateMatrixWorld(!0),n.applyMatrix4(e.matrixWorld),o.setAttribute("position",n),t.index&&o.setIndex(t.index.clone());const i=n.count,s=t.attributes.color,c=new Float32Array(i*3);for(let a=0;a<i;a++)c[a*3]=s?s.getX(a):1,c[a*3+1]=s?s.getY(a):1,c[a*3+2]=s?s.getZ(a):1;return o.setAttribute("color",new Wt(c,3)),o.computeVertexNormals(),o.setAttribute("height",new Wt(new Float32Array(i).fill(10),1)),o.setAttribute("mat",new Wt(new Float32Array(i),1)),o.setAttribute("ruv",new Wt(new Float32Array(i*2),2)),o.computeBoundingBox(),o.userData.triangles=(t.index?t.index.count:i)/3,o.userData.height=o.boundingBox.max.y,o}function Xi(e){const t=e.attributes.position,o=e.attributes.color;let n=1/0,i=-1/0;for(let u=0;u<t.count;u++)o.getY(u)>o.getX(u)&&(n=Math.min(n,t.getY(u)),i=Math.max(i,t.getY(u)));const s=new Tt(Cr),c=new Tt(na[0]),a=new Tt(Or),l=new Tt(ga),p=new Tt;for(let u=0;u<t.count;u++){if(o.getY(u)>o.getX(u)){const f=(t.getY(u)-n)/Math.max(1e-6,i-n);f<.5?p.copy(s).lerp(c,f*2):p.copy(c).lerp(a,(f-.5)*2)}else p.copy(l);o.setXYZ(u,p.r,p.g,p.b)}return o.needsUpdate=!0,e}function Ji(e,t){const o=new Map,n={ready:!1,failed:!1,get(i,s=1){for(const c of[s,1,2,0])if(o.has(`${i}_LOD${c}`))return o.get(`${i}_LOD${c}`);return null}};return new Ts().load(e,i=>{i.scene.traverse(s=>{if(!s.isMesh)return;const c=Zi(s);o.set(s.name,/^(pine|cypress)_/.test(s.name)?Xi(c):c)}),n.ready=!0,t?.()},void 0,()=>{n.failed=!0,console.warn("[city kit] failed to load",e)}),n}function Yi(e,t){const o=[];for(const n of Object.values(e??{}))for(const i of t){const s=n?.[i];s?.author&&o.push(`${i}: ${s.author} (${String(s.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return o.length?`Kit models, made low poly: ${o.join(", ")}`:""}const Oo=Array.isArray(wn?.landmarks)?wn.landmarks:[],Yn=Array.isArray(wn?.cities)?wn.cities:[],to=10,ta=2,ys="#6babbc",vs=13.5,bs=28,_n=40,tl=e=>bs+(_n-bs)*Ce(4,10,e),el=32,xs=[11.5,13.3],ws=[13.2,13.7],ol=e=>1-Ce(ws[0],ws[1],e),Ms=0,ea=16.6,nl=55,al=6e3,sl=40075e3;function Ce(e,t,o){const n=Math.min(1,Math.max(0,(o-e)/(t-e)));return n*n*(3-2*n)}const rl="#ecdcb8",il="#d8b26e",Vs="#4e3a2a",ll=35,ks=.35,Ks=.7,cl=e=>ks+(Ks-ks)*Ce(_n,_n*4,e),fl=.07,hl=.12,As=(e,t)=>sl*Math.cos(e*Math.PI/180)/(512*Math.pow(2,t)),ul=(e,t,o=_n)=>Math.max(1,o*t/(Number(e)||100)),zs=(e,t)=>!Number.isFinite(t)||(e.from??-1/0)<=t&&t<=(e.to??1/0),dl=(e,t,o)=>Math.sin(e*.045+Math.sin(o*.03)*2.1)*.5+Math.sin(o*.052+t*.04+1.7)*.35+Math.sin((e+o)*.11+.6)*.15,pa=new Fs({color:Vs,transparent:!0,opacity:Ks}),pl=(e,t)=>{e.onBeforeCompile=o=>{o.uniforms.uFade=t,o.fragmentShader=o.fragmentShader.replace("void main() {",`uniform float uFade;
float fadeHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  if (fadeHash(floor(gl_FragCoord.xy)) >= uFade) discard;`)},e.customProgramCacheKey=()=>"landmark-dither"},ml=(e,t,o,n=null,i=null,s=null)=>{const c=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();c.deleteAttribute("uv");const a=c.attributes.position,l=new Tt(t),p=new Float32Array(a.count*3),u=new Float32Array(a.count),f=new Ue;for(let g=0;g<a.count;g++){f.fromBufferAttribute(a,g).applyMatrix4(e.matrixWorld);const y=n&&i?i(f):0,d=n?1-.4*y:1+fl*dl(f.x,f.y,f.z)-hl*(1-Math.min(1,f.y/(o*.35)));p[g*3]=l.r*d,p[g*3+1]=l.g*(n?1-.46*y:d),p[g*3+2]=l.b*(n?1-.54*y:d),u[g]=Math.max(0,f.y)}c.setAttribute("color",new Wt(p,3)),c.computeVertexNormals(),e.geometry=c,n?(c.setAttribute("height",new Wt(u,1)),e.material=Ho(n.uniforms)):(e.material=new _s({vertexColors:!0,flatShading:!0}),s&&pl(e.material,s));const m=new Es(c,ll);if(n){const g=m.attributes.position,y=[],d=new Ue,b=new Ue;for(let x=0;x<g.count;x+=2){d.fromBufferAttribute(g,x).applyMatrix4(e.matrixWorld),b.fromBufferAttribute(g,x+1).applyMatrix4(e.matrixWorld);const k=d.distanceTo(b);Math.max(d.y,b.y)>o*.8&&(k<2||Math.abs(d.y-b.y)>k*.7)||y.push(g.getX(x),g.getY(x),g.getZ(x),g.getX(x+1),g.getY(x+1),g.getZ(x+1))}m.setAttribute("position",new Io(y,3))}const h=new Ss(m,pa);e.add(h)},gl=(e,t,o=null)=>{const n=e.scene;n.updateMatrixWorld(!0);const i=new dr().setFromObject(n),s=i.getSize(new Ue),c=s.x>s.z?"x":"z",a=(Number(t.length_m)||100)/Math.max(s.x,s.z),l=i.getCenter(new Ue),p=new mo;n.position.set(-l.x,-i.min.y,-l.z),p.add(n),p.scale.setScalar(a);const u=c==="x"?Math.PI/2:0;p.rotation.y=u-(Number(t.bearing)||0)*Math.PI/180,p.updateMatrixWorld(!0);const f=s.y*a,m=new Set(Array.isArray(t.ground)?t.ground:[]),h={value:1},g=[];p.traverse(b=>{b.isMesh&&g.push(b)});let y=null;if(o){const b=Math.max(s.x,s.z)*a/2,x=Math.min(s.x,s.z)*a/2,k=-p.rotation.y,M=Math.cos(k),F=Math.sin(k),C=L=>{const st=L.x*M+L.z*F,N=-L.x*F+L.z*M;return c==="x"?Math.hypot(st/b,N/x):Math.hypot(st/x,N/b)},K=1.5,_=[],P=new Ue;for(const L of g){const st=L.geometry.attributes.position;for(let N=0;N<st.count;N++){P.fromBufferAttribute(st,N).applyMatrix4(L.matrixWorld);const H=Math.max(0,Math.floor(P.y/K));_[H]=Math.max(_[H]??0,C(P))}}y=L=>{const st=Math.max(0,Math.floor(L.y/K)),N=Math.max(_[st]??0,_[st+1]??0,_[st-1]??0)||1,H=(N-C(L))/N;return Ce(.004,.02,H)*(1-Ce(.1,.16,H))}}for(const b of g){const x=`${b.name} ${b.material?.name||""}`;ml(b,[...m].some(k=>x.includes(k))?o?ma:il:o?tn:rl,f,o,y,h)}p.traverse(b=>{b.frustumCulled=!1});const d=new mo;return d.add(p),d.userData.fade=o?o.uniforms.uFade:h,d};function El(e,{beforeId:t,year:o}={}){let n=Number(o);const i=new Ta,s=new cr;s.add(new fr(16777215,1.9));const c=new hr(16774102,1.6);c.position.set(-.6,1,-.5),s.add(c);let a=null;const l=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),p=l?go():null,u=l?{uniforms:{...p,uFade:{value:1},uRise:{value:1}}}:null,f=l?new mo:null;if(f){f.name="horizon",f.add(Bi()),f.add($i()),f.visible=!1,s.add(f);const v=()=>{try{e.setSky({"sky-color":Ls,"horizon-color":Sn,"fog-color":Rs,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};e.isStyleLoaded?.()&&v(),e.once("load",v),e.once("idle",v);const D=()=>{const Z=e.getZoom()>=15?"none":"visible";for(const Q of["mountains","forests","chart-ridges","chart-tufts"])try{e.getLayer(Q)&&(e.getLayoutProperty(Q,"visibility")??"visible")!==Z&&e.setLayoutProperty(Q,"visibility",Z)}catch{}};e.on("zoomend",D),e.on("idle",D)}const m=new Map,h=v=>{const D=m.get(v.id);if(D)return typeof D=="string"?null:D;if(u&&v.city_look?.kind==="amphitheatre"){const Z=Gi({length_m:v.length_m,...v.city_look},u.uniforms);Z.rotation.y=-((Number(v.bearing)||0)*Math.PI)/180;const Q=new mo;return Q.add(Z),Q.userData.fade=u.uniforms.uFade,Q.visible=!1,s.add(Q),m.set(v.id,Q),Q}return m.set(v.id,"pending"),new Ts().load(v.model,Z=>{const Q=gl(Z,v,u);Q.visible=!1,s.add(Q),m.set(v.id,Q),e.triggerRepaint()},void 0,()=>{m.set(v.id,"failed"),console.warn("[map-landmarks] model failed to load",v.model)}),null},g=new Ta,y=go();y.uMPerW.value=0,y.uCenterW.value=1,y.uSunDir.value=new Ue(-.8,.45,.4).normalize(),y.uShadeMul.value=Os("#d2b088");const d=new Map,b=v=>{if(v.city_look?.kind!=="amphitheatre")return null;let D=d.get(v.id);return D||(D=Qi({length_m:v.length_m,width_m:v.city_look.width_m,height_m:v.city_look.height_m,bays:v.city_look.far_bays??16},y),D.matrixAutoUpdate=!1,D.visible=!1,s.add(D),d.set(v.id,D)),D},x=new co,k=new co,M="landmarks-credit",F=[...new Set(Oo.map(v=>v.attribution).filter(Boolean))].join(" · ");try{e.addSource(M,{type:"geojson",attribution:F,data:{type:"FeatureCollection",features:Oo.map(v=>({type:"Feature",properties:{id:v.id},geometry:{type:"Point",coordinates:[v.lng,v.lat]}}))}}),e.addLayer({id:M,type:"circle",source:M,minzoom:Ms,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const C=v=>({dem:`city-dem-${v.id}`,water:`city-water-${v.id}`});for(const v of Yn){const{dem:D,water:Z}=C(v);try{if(v.terrain&&!e.getSource(D)&&(e.addSource(D,{type:"raster-dem",url:`pmtiles://${location.origin}${v.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:v.terrain_maxzoom||12,attribution:v.attribution||""}),e.addSource(`${D}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${v.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:v.terrain_maxzoom||12}),e.addLayer({id:`${D}-shade`,type:"hillshade",source:`${D}-shade`,minzoom:to-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],to-1,0,to+1,.5],"hillshade-illumination-direction":315}},t&&e.getLayer(t)?t:void 0)),v.water&&!e.getSource(Z)){e.addSource(Z,{type:"geojson",data:`${location.origin}${v.water}`});const Q=t&&e.getLayer(t)?t:void 0;e.addLayer({id:`${Z}-area`,type:"fill",source:Z,minzoom:to-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":ys,"fill-opacity":["interpolate",["linear"],["zoom"],to-1,0,to,1]}},Q),e.addLayer({id:`${Z}-river`,type:"line",source:Z,minzoom:to-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":ys,"line-width":["interpolate",["exponential",2],["zoom"],to-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],to-1,0,to,1]}},Q),e.addLayer({id:`${Z}-ink`,type:"line",source:Z,minzoom:to,filter:["==",["get","kind"],"area"],paint:{"line-color":Vs,"line-width":.8,"line-opacity":.6}},Q)}}catch(Q){console.warn("[map-landmarks] city pack left out",v.id,Q)}}let K=null;const _=()=>{if(e.getZoom()<to)return null;const{lng:v,lat:D}=e.getCenter();return Yn.find(Z=>Z.terrain&&v>=Z.bbox[0]&&v<=Z.bbox[2]&&D>=Z.bbox[1]&&D<=Z.bbox[3])||null},P=l&&/[?&]ref=1\b/.test(location.search),L=13.3,st=18.2,N=17,H=14.2,rt=15.9,gt=16.2,Ft=v=>{if(!l)return ta;const D=Math.min(1,Math.max(0,(v-12)/(L-12)));return Math.round((ta+(1-ta)*D)*4)/4};let Mt=null;const At=()=>{const v=_(),D=v?C(v).dem:null,Z=D?Ft(e.getZoom()):null;if(!(D===K&&Z===Mt)){K=D,Mt=Z;try{e.setTerrain(D?{source:D,exaggeration:Z}:null)}catch{}}};e.on("moveend",At),e.on("zoomend",At),l&&(e.on("zoom",At),e.on("move",At)),At();const jt=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),ft=new Map,dt=v=>{if(!v.fabric||v.fabric_preview&&!jt)return null;const D=ft.get(v.id);return D?D==="pending"?null:D:(ft.set(v.id,"pending"),fetch(v.fabric).then(Z=>Z.json()).then(Z=>{ft.set(v.id,{boxes:Z.boxes||[],group:null,grounded:!1,origin:{lng:v.fabric_origin[0],lat:v.fabric_origin[1]}}),e.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",v.id)),null)},tt=(v,D)=>{try{const Z=e.queryTerrainElevation([v,D]);return Number.isFinite(Z)?Math.max(0,Z):null}catch{return null}},Pt=v=>{const D=!!e.terrain&&tt(v.origin.lng,v.origin.lat)!==null;return v.group&&(v.grounded||!D)||(v.group&&(s.remove(v.group),v.group.traverse(Z=>{Z.geometry?.dispose?.(),Z.material?.dispose?.()})),v.group=wr(v.boxes,v.origin,D?(Z,Q)=>tt(Z,Q)??0:()=>0),v.grounded=D,v.group.visible=!1,s.add(v.group)),v.group},zt="/timemap/assets/kit/kit-roman.glb",ht=["amphora","dolium","bowl"],q=l?Ji(zt,()=>e.triggerRepaint()):null;l&&fetch("/timemap/assets/kit/credits.json").then(v=>v.ok?v.json():null).then(v=>{const D=Yi(v,ht),Z=Yn.find(ke=>ke.plan||ke.street_m0);if(!D||!Z||e.getSource("city-kit-credit"))return;const[Q,St,ce,ae]=Z.bbox;e.addSource("city-kit-credit",{type:"geojson",attribution:D,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(Q+ce)/2,(St+ae)/2]}}}),e.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:st-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const G=new Map,et=v=>{const D=v.plan||v.street_m0;if(!l||!D)return null;const Z=G.get(v.id);if(Z)return Z==="pending"?null:Z;G.set(v.id,"pending");for(const Q of Oo)if(Q.city_look&&zs(Q,n)){const St=h(Q);St&&(St.visible=!1)}return fetch(D).then(Q=>Q.json()).then(Q=>{const St={data:Q,dem:null,group:null,grounded:!1,retry:!0,removeGround:Pi(e,Q,t,v.reference?{referenceUrl:v.reference,show:P}:void 0)};G.set(v.id,St),e.triggerRepaint();const ce=Q.lots.flatMap(Ee=>Ee.polygon).concat([Q.origin]),ae=ce.map(Ee=>Ee[0]),ke=ce.map(Ee=>Ee[1]),me=v.water?fetch(`${location.origin}${v.water}`).then(Ee=>Ee.json()).catch(()=>null):Promise.resolve(null);St.demWait=!0,j0().then(()=>{St.plantsIn=!0},()=>{St.plantsIn=!0}),Promise.all([Ni(`${location.origin}${v.terrain}`,[Math.min(...ae)-.019,Math.min(...ke)-.014,Math.max(...ae)+.019,Math.max(...ke)+.014],v.terrain_maxzoom||12),me]).then(([Ee,Ut])=>{St.water=Ut,St.dem=Ee,St.demWait=!1,St.grounded=!1,St.retry=!0,Rt(St),e.triggerRepaint()}).catch(Ee=>{St.demWait=!1,e.triggerRepaint(),console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",Ee)})}).catch(()=>console.warn("[map-landmarks] street failed to load",v.id)),null};l&&typeof window<"u"&&(window.__m0=G);const yt=6,Ot=(v,D)=>typeof requestIdleCallback=="function"&&!D?requestIdleCallback(v,{timeout:100}):setTimeout(v,D),_t=(v,D)=>{if(!v.steps)return!0;const Z=performance.now(),Q=Z+D;let St;do St=v.steps.next();while(!St.done&&St.value!=="wait"&&performance.now()<Q);return typeof window<"u"&&(window.__citySlices??=[]).push(performance.now()-Z),St.done?(v.steps=null,v.group=St.value,v.grounded=!0,v.retry=!1,v.group.visible=!1,s.add(v.group),e.triggerRepaint(),!0):!1},Rt=v=>{if(v.group||v.steps||!v.dem)return;const D=v.dem(...v.data.origin)??0,Z=(St,ce)=>{const ae=v.dem(St,ce);return ae===null||ae<=.5?D:ae};v.steps=Gs(v.data,Z,{uniforms:p,kit:q,groundFar:v.dem,lowAt:v.dem.low??null,water:v.water??null,plants:H0(),plantsPending:()=>!v.plantsIn,monuments:Oo.filter(St=>St.city_look?.kind==="amphitheatre").map(St=>({id:St.id,ring:J0(St)}))});const Q=St=>{if(!v.steps)return;const ce=St&&!St.didTimeout?Math.min(12,Math.max(yt,St.timeRemaining())):yt;_t(v,ce)||Ot(Q,v.plantsIn?0:16)};Ot(Q,0)};let lt=null,Qt=-1;const Lt=v=>{lt??=Do([],p);const D=new Set([...a.compile(v,i),...a.compile(lt,i,s)]),Z=()=>[...D].map(ae=>a.properties.get(ae)?.currentProgram).filter(Boolean),Q=()=>{for(const ae of Z())ae.getUniforms?.()};if(!a.extensions.has("KHR_parallel_shader_compile")){setTimeout(Q,0);return}let St=0;const ce=()=>{Z().every(ae=>ae.isReady?.()!==!1)||++St>200?Q():setTimeout(ce,10)};setTimeout(ce,10)};let Nt=null;const Jt=(v,D)=>{const Z=!Nt;if(Nt={group:v,view:D},!Z)return;const Q=()=>{const St=Nt;if(St){if(St.group.userData.prepareNear(St.view,performance.now()+yt)){Nt=null;return}setTimeout(Q,0)}};setTimeout(Q,0)},ue=v=>{if(v.demWait)return null;if(v.dem)return Rt(v),_t(v,3*yt)?v.group:(e.triggerRepaint(),null);const D=!!e.terrain&&Mt===1&&(v.dem||(tt(...v.data.origin)??0)>.5);if(v.group&&(v.grounded||!D||!v.retry))return v.group;v.group&&(s.remove(v.group),v.group.userData.dispose());let Z=0;const Q=v.dem?(ae,ke)=>v.dem(ae,ke):tt,St=D?Q(...v.data.origin)??0:0,ce=(ae,ke)=>{const me=Q(ae,ke);return me===null||me<=.5?(Z++,St):me};return v.group=Ai(v.data,D?ce:()=>0,{uniforms:p,kit:q,groundFar:D&&v.dem?v.dem:null,lowAt:D&&v.dem?.low?v.dem.low:null,water:v.water??null}),v.grounded=D&&Z===0,v.retry=!1,v.group.visible=!1,s.add(v.group),v.group},Bt=()=>{for(const v of G.values())if(v!=="pending"&&(v.data.views?.hero||v.data.view))return v.data.views?.hero||v.data.view;return null};e.on("idle",()=>{for(const v of[...ft.values(),...G.values()])v==="pending"||!v.group||v.grounded||!e.terrain||(v.retry=!0,e.triggerRepaint())});let ye=[];const ve={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(v,D){a=new ur({canvas:v.getCanvas(),context:D,antialias:!0}),a.autoClear=!1,a.info.autoReset=!1,l&&typeof window<"u"&&(window.__cityRenderer=a)},render(v,D){if(!a)return;const Z=e.getZoom();if(ye=[],Z<Ms)return;a.info.reset();const Q=e.getCanvas(),St=Q.clientWidth,ce=Q.clientHeight,ae=e.getCenter(),ke=As(ae.lat,Z),me=e.transform?.cameraToCenterDistance||1.5*ce,Ee=.5*ce/me,Ut=me*ke,Ne=e.getBearing()*Math.PI/180,yo=e.getPitch()*Math.PI/180,We=[Math.sin(Ne),-Math.cos(Ne)],Ze=Ut*Math.sin(yo),fe=(it,ct)=>{const It=(it-ae.lng)*111320*Math.cos(ae.lat*Math.PI/180)+We[0]*Ze,bt=-(ct-ae.lat)*110574+We[1]*Ze;return Math.hypot(It,bt,Ut*Math.cos(yo))};if(p){const it=p;it.uCenterW.value=me,it.uMPerW.value=ke;const ct=Kr(Ut);it.uHaze.value.set(ct.haze[0],ct.haze[1]),it.uInkFade.value.set(ct.ink[0],ct.ink[1]),it.uResolution.value.set(v.drawingBufferWidth,v.drawingBufferHeight),it.uPx.value=(1.5+.5*Ce(17.5,19,Z))*(window.devicePixelRatio||1)*(.27+.73*Ce(14.5,17.5,Z))*(1+.12*Ce(18,19.2,Z))}const so=it=>{if(!e.terrain)return 0;const ct=(Number(it.length_m)||100)*.9/111320;let It=1/0;for(let bt=0;bt<8;bt++){const kt=bt/8*Math.PI*2;try{const xt=e.queryTerrainElevation([it.lng+ct*Math.cos(kt)/Math.cos(it.lat*Math.PI/180),it.lat+ct*Math.sin(kt)]);Number.isFinite(xt)&&(It=Math.min(It,xt))}catch{}}return Number.isFinite(It)?Math.max(0,It):0},Bo=it=>{if(!l||!e.terrain||!it.city_look)return null;for(const ct of G.values()){if(ct==="pending"||!ct.dem)continue;const It=ct.dem(it.lng,it.lat);if(Number.isFinite(It)&&It>.5)return It*(Mt??1)}return null},z=D?.shaderData?.variantName==="globe",$=D&&D.defaultProjectionData?D.defaultProjectionData.mainMatrix:D;let U=!1,J=null;const nt=l?_():null,j=nt?et(nt):null;for(const it of G.values())it!=="pending"&&(it!==j||Z<gt||!e.terrain)&&(it.drawn=!1);if(j&&Qt!==s.children.length){Qt=s.children.length;try{Lt(s)}catch{}a.resetState()}j&&j.steps&&Z<H&&_t(j,yt);const pt=j&&Z>=H?ue(j):null;if(pt){s.children.forEach(ie=>{ie.isGroup&&ie!==f&&(ie.visible=ie===pt)}),pt.updateMatrixWorld(!0);const[it,ct]=j.data.origin,It=pt.userData.baseElevation;i.projectionMatrix=new co().fromArray($).multiply(new co().fromArray(qn([it,ct],It,z)));const bt=pt.userData.uniforms,kt=new Ra(0,0,1,0).applyMatrix4(i.projectionMatrix.clone().invert());Math.abs(kt.w)>1e-12&&bt.uEye.value.set(kt.x/kt.w,kt.y/kt.w,kt.z/kt.w),bt.uFade.value=j.grounded?1:0;const[xt,Et]=pt.userData.local([ae.lng,ae.lat]),Kt={eye:[xt-We[0]*Ze,Et-We[1]*Ze],forward:We,ahead:Ze*.6,enabled:j.grounded&&Z>=st,budget:8};if(j.grounded&&Z<st&&pt.userData.prepareNear){const ie=Math.pow(2,Z-st),ge=Ze*ie;Jt(pt,{eye:[xt-We[0]*ge,Et-We[1]*ge],forward:We,ahead:ge*.6})}pt.userData.updateNear(Kt),pt.userData.nearPending&&e.triggerRepaint();for(const ie of["ink","ink-near","ink-back"]){const ge=pt.getObjectByName(ie);ge&&(ge.material.uniforms.uOpacity.value=.3+.6*Ce(14.8,17.5,Z))}const Gt=new Ra(xt+We[0]*6e4,0,Et+We[1]*6e4,1).applyMatrix4(i.projectionMatrix);let oe=null;for(const ie of f.children)oe=ie.userData.uniforms,oe.uHorizon.value=Gt.w>0?Gt.y/Gt.w:2,oe.uBearing.value=Ne,oe.uTanHalf.value.set(Ee*(St/ce),Ee),oe.uShow.value=Ce(16,17.5,Z);f.visible=Gt.w>0&&oe.uHorizon.value<1.05&&Z>=16;const re=Math.max(.02,Ce(H,rt,Z));if(bt.uRise.value=re,pt.scale.set(1,1,1),pt.updateMatrixWorld(!0),pt.userData.cull(i.projectionMatrix,f.visible&&Z>=17,Z<N,Z>=H+1.2),a.resetState(),Z<gt&&e.terrain&&a.clearDepth(),Z>=gt&&e.terrain&&!j.drawn){const ie=C(nt).dem;let ge=!1;try{ge=e.isSourceLoaded(ie)}catch{}j.drawn=ge&&_i(ae,Math.min(400,.3*ce*ke),j.dem,tt)}!j.drawn&&Z>=gt&&e.triggerRepaint(),bt.uDeep.value=Z>=gt&&e.terrain&&Mt===1&&j.grounded&&j.drawn?1:0,a.render(s,i),l&&typeof window<"u"&&(window.__cityCam=i.projectionMatrix.clone()),f.visible=!1,U=!0,J=pt.userData.stats()}else if(Z>=vs&&!l){const it=_(),ct=it?dt(it):null;if(ct){const It=Pt(ct);s.children.forEach(kt=>{kt.isGroup&&(kt.visible=kt===It)}),It.userData.ink.opacity=.25+.3*Ce(vs,16.5,Z),It.updateMatrixWorld(!0);const bt=e.terrain?tt(ct.origin.lng,ct.origin.lat)??0:0;i.projectionMatrix=new co().fromArray($).multiply(new co().fromArray(qn([ct.origin.lng,ct.origin.lat],bt,z))),a.resetState(),e.terrain&&a.clearDepth(),a.render(s,i),U=!0}}for(const it of Oo){if(!zs(it,n))continue;const ct=As(it.lat,Z),It=Number(it.length_m)||100,bt=U&&it.city_look?1:ul(It,ct,tl(Z)),kt=It*bt/ct,xt=e.project([it.lng,it.lat]);if(xt.x<-kt||xt.x>St+kt||xt.y<-kt||xt.y>ce+kt)continue;const Et=U?null:b(it),Kt=Et?ol(Z):0;ye.push({lm:it,x:xt.x,y:xt.y,r:Math.max(kt*.55,14)});const Gt=Kt<1?h(it):null;if(Gt){s.children.forEach(re=>{re.isGroup&&(re.visible=re===Gt)}),Gt.scale.setScalar(bt),Gt.updateMatrixWorld(!0),Gt.userData.fade&&(Gt.userData.fade.value=1-Kt),pa.opacity=(1-Kt)*cl(kt)*(l?.55+.45*(1-Ce(150,450,fe(it.lng,it.lat))):1);const oe=Gt.getObjectByName("amphitheatre-ink");if(oe){const re=6.7*ce/(Math.max(1,fe(it.lng,it.lat))*2*Ee);oe.userData.ownFade||(oe.material.uniforms.uFade={value:1},oe.userData.ownFade=!0),oe.material.uniforms.uOpacity.value=(1-Kt)*(.3+.5*Ce(4,18,re))}i.projectionMatrix=new co().fromArray($).multiply(new co().fromArray(qn([it.lng,it.lat],Bo(it)??so(it),z))),a.resetState(),e.terrain&&!U&&a.clearDepth(),a.render(s,i)}if(Kt>0){const oe=Ce(xs[0],xs[1],Z),re=90-e.getPitch(),ie=Math.min(re,el),ge=(ie+(re-ie)*oe)*Math.PI/180,$e=1+(1/Et.userData.heightScale-1)*oe;x.makeRotationY((e.getBearing()-(Number(it.bearing)||0))*Math.PI/180),k.makeScale(1,$e,1),Et.matrix.makeRotationX(ge).multiply(x).multiply(k),Et.matrixWorldNeedsUpdate=!0,Et.updateMatrixWorld(!0);const Ae=kt/It;g.projectionMatrix.set(2*Ae/St,0,0,2*xt.x/St-1,0,2*Ae/ce,0,1-2*xt.y/ce,0,0,-1/(2*It),.3,0,0,0,1);const Fe=typeof window<"u"&&window.devicePixelRatio||1;y.uFade.value=Kt,y.uResolution.value.set(v.drawingBufferWidth,v.drawingBufferHeight),y.uPx.value=Fe*(.85+.35*Ce(30,90,kt));const mt=Et.getObjectByName("amphitheatre-far-outline").material.uniforms;mt.uOutlinePx.value=Fe*1.4,mt.uOpacity.value=Kt,Et.getObjectByName("amphitheatre-far-ink").material.uniforms.uOpacity.value=.92*Kt,s.children.forEach(Oe=>{Oe.isGroup&&(Oe.visible=Oe===Et)}),a.resetState(),a.clearDepth(),a.render(s,g)}}a.resetState(),l&&typeof window<"u"&&(window.__cityStats={calls:a.info.render.calls,triangles:a.info.render.triangles,city:J})}};e.addLayer(ve);const Qe=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],qt=()=>Qe.some(v=>e[v]?.isEnabled?.()),Yt=v=>ye.find(D=>Math.hypot(v.x-D.x,v.y-D.y)<=D.r);let de=!1;const pe=v=>{const D=Qe.filter(St=>e[St]?.isEnabled?.());D.forEach(St=>e[St].disable()),de=!0;const Z=()=>{de=!1,D.forEach(St=>e[St]?.enable?.())};e.once("moveend",Z);const Q=l?Bt():null;if(Q){Q.fov&&e.setVerticalFieldOfView(Q.fov),e.flyTo({center:Q.center,zoom:Math.min(Q.zoom,e.getMaxZoom()),pitch:Q.pitch,bearing:Q.bearing,duration:7e3,essential:!0});return}e.flyTo({center:[v.lng,v.lat],zoom:Math.min(ea,e.getMaxZoom()),pitch:nl,bearing:e.getBearing(),duration:al,essential:!0})},Se=v=>{if(de||!qt())return;const D=Yt(v.point);D&&e.getZoom()<ea-.5&&pe(D.lm)},ne=v=>{const D=!de&&qt()&&Yt(v.point)&&e.getZoom()<ea-.5;e.getCanvas().style.cursor=D?"pointer":""};return e.on("click",Se),e.on("mousemove",ne),{setYear(v){n=Number(v),e.triggerRepaint()},flyTo(v){const D=Oo.find(Z=>Z.id===v);D&&pe(D)},destroy(){e.off("click",Se),e.off("mousemove",ne),e.off("moveend",At),e.off("zoomend",At),e.off("zoom",At),e.off("move",At);for(const v of G.values())v!=="pending"&&v.removeGround?.();try{K&&e.setTerrain(null)}catch{}try{e.getLayer("map-landmarks")&&e.removeLayer("map-landmarks")}catch{}try{e.getLayer(M)&&e.removeLayer(M),e.getSource(M)&&e.removeSource(M)}catch{}s.traverse(v=>{v.geometry?.dispose?.(),v.material!==pa&&v.material?.dispose?.()})}}}export{Yn as CITIES,to as CITY_ZOOM,vs as FABRIC_ZOOM,el as FAR_ELEV,ws as FAR_FADE,xs as FAR_MORPH,bs as ICON_MIN_PX,_n as ICON_PX,Oo as LANDMARKS,El as addMapLandmarks,ol as farShare,tl as iconPx,ul as iconScale,cl as inkAt,As as metresPerPixel,zs as standsIn};
