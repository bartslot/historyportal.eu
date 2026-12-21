import{Color as Me,BufferGeometry as Kt,Float32BufferAttribute as io,Mesh as Vt,MeshLambertMaterial as Ws,DoubleSide as Ro,LineSegments as Cs,EdgesGeometry as Ns,LineBasicMaterial as Os,Group as to,Vector3 as Ft,Vector2 as go,ShaderMaterial as Po,InstancedMesh as Hs,InstancedBufferAttribute as $s,BufferAttribute as He,InstancedBufferGeometry as aa,InstancedInterleavedBuffer as ra,InterleavedBufferAttribute as cn,Matrix4 as eo,Quaternion as ia,DataTexture as Xn,RedFormat as Jn,UnsignedByteType as la,NearestFilter as Yn,FloatType as ca,Frustum as fa,Sphere as ha,Camera as ua,Scene as da,AmbientLight as pa,DirectionalLight as ma,WebGLRenderer as ga,Vector4 as es,Box3 as va}from"./three.module-CpB-wl7P.js";import{G as Ds}from"./GLTFLoader-Cx-cYDhM.js";import{a as fn}from"./maplibre-compat-DILjYZnq.js";import{w as ya}from"./lesson-map-BH2sf13N.js";import"./vite-helpers-DqutJMZx.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const ba=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],xa=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],Vo={landmarks:ba,cities:xa},ts=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],os=["#c8835f","#bf7756","#cf9068","#b86f4f"],wa="#4e3a2a",ns=.4,Ma=.45,ss=t=>{let e=t>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)%1e5/1e5)},ka=(t,e,n)=>{const i=n<8?2+Math.floor(t()*2):3+Math.floor(t()*3);return Math.min(i*3.3,6+Math.max(e,n))};function za(t,e,n=()=>0){const i=111320*Math.cos(e.lat*Math.PI/180),a=110574,s=n(e.lng,e.lat),p=ss(t.length*7919),r=[],f=[],m=new Me,u=(E,q,K,Z)=>{r.push(...E,...q,...K);for(let O=0;O<3;O++)f.push(Z.r,Z.g,Z.b)},l=(E,q,K,Z,O)=>{u(E,q,K,O),u(E,K,Z,O)},g=E=>Math.hypot((E[0]-e.lng)*i,(E[1]-e.lat)*a),c=Math.min(...[0,1].map(E=>Math.max(...t.map(q=>Math.abs((q[E]-(E?e.lat:e.lng))*(E?a:i))))))||1,d=ss(4243),v=t.filter(E=>{const q=g(E)/c;return q<.6||d()>(q-.6)/.4});for(const[E,q,K,Z,O,A]of v){const _=A&&A>3?Math.min(A,30):ka(p,K,Z),V=(E-e.lng)*i,W=-(q-e.lat)*a,U=n(E,q)-s,de=O*Math.PI/180,Se=[Math.sin(de),-Math.cos(de)],xe=[Math.cos(de),Math.sin(de)],ke=(Ze,oe,M)=>[V+Se[0]*Ze+xe[0]*oe,M,W+Se[1]*Ze+xe[1]*oe],$e=K/2,pe=Z/2;m.set(ts[Math.floor(p()*ts.length)]).multiplyScalar(.94+p()*.1);const D=m.clone().multiplyScalar(.9),ne=[[-$e,-pe],[$e,-pe],[$e,pe],[-$e,pe]];for(let Ze=0;Ze<4;Ze++){const[oe,M]=ne[Ze],[$,B]=ne[(Ze+1)%4],se=U+_*.3;l(ke(oe,M,U),ke($,B,U),ke($,B,se),ke(oe,M,se),D),l(ke(oe,M,se),ke($,B,se),ke($,B,U+_),ke(oe,M,U+_),m)}const j=new Me(os[Math.floor(p()*os.length)]).multiplyScalar(.95+p()*.1),ce=j.clone().multiplyScalar(.82),ve=$e+ns,ye=pe+ns,Te=Math.min(ye*Ma,6),be=Math.max(0,ve-ye),De=U+_+Te,qe=[ke(-ve,-ye,U+_),ke(ve,-ye,U+_),ke(ve,ye,U+_),ke(-ve,ye,U+_)],Ve=ke(-be,0,De),st=ke(be,0,De);l(qe[0],qe[1],st,Ve,j),l(qe[2],qe[3],Ve,st,ce),u(qe[1],qe[2],st,j),u(qe[3],qe[0],Ve,ce)}const h=new Kt;h.setAttribute("position",new io(r,3)),h.setAttribute("color",new io(f,3)),h.computeVertexNormals();const y=new Vt(h,new Ws({vertexColors:!0,flatShading:!0,side:Ro})),b=new Cs(new Ns(h,30),new Os({color:wa,transparent:!0,opacity:.45})),z=new to;return z.add(y,b),z.traverse(E=>{E.frustumCulled=!1}),z.userData.ink=b.material,z}const Aa="#eee0c6",js="#ead6b8",Bs="#cbe4f8",Jo="#f4f1e6",Sa="#b4c296",Ea="#c6d1bd",Ta="#dfeaf2",Nt="#3a2a1e",Eo=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],as=["#f2d7a8","#efcaa8"],To=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],Qo="#faebd3",Us="#e6c88e",Ko="#fbf3e6",rs="#fff8ef",is="#ecdcbc",mo="#d9e3bd",Tn="#eadcbd",ls="#7c7690",_a="#fdf5e8",Ia="#8f7862",Fa="#8f7862",Ra="#6b5747",Pa="#b98a5c",La="#9a6f47",qa="#e2ab85",Wa="#efe2c6",cs=["#f6eeda","#edd9b8","#e6c4a2"],Ca="#b9cfd2",Gs="#c3d2a0",_n=["#999e50","#8a9248","#a3a657"],Na="#c4c56f",Oa="#717a40",On="#a07c58",Ha={azimuth:315,altitude:50},$a=(t=Ha)=>{const e=t.azimuth*Math.PI/180,n=t.altitude*Math.PI/180;return new Ft(Math.sin(e)*Math.cos(n),Math.sin(n),-Math.cos(e)*Math.cos(n)).normalize()},In={landmark:1.6,eave:1.65,corner:1.3,side:1.4,ridge:1.1,frame:.85,fine:.7,scallop:.7},Da=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],ja="#2a1c11",Ba="#a9d6f5",Ua="#fdfbf6",Ga="#9fbfd6",fs=.045,Va=.06,Gt=.48,Qa=.42,hn=.52,Fn=.15,Ka=.045,_o=64,Ee={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},Rn=[650,3600],Pn=[500,1300],Za=t=>({haze:[Math.max(Rn[0],t*1.3),Math.max(Rn[1],t*3)],ink:[Math.max(Pn[0],t*1.2),Math.max(Pn[1],t*2.6)]}),co=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new go(...Rn)},uInkFade:{value:new go(...Pn)},uPx:{value:1},uResolution:{value:new go(1,1)},uFade:{value:1},uSunDir:{value:$a()},uHazeCol:{value:new Me(Aa)},uShadeMul:{value:Xa()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uEye:{value:new Ft(0,1e6,0)}});function Xa(t=_a){const e=new Me(t);return new Ft(e.r,e.g,e.b)}const Ja=`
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
  vec2 uv2 = ruv / ${_o.toFixed(1)};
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
}`,Ya=`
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
const float ROUND = ${Fn.toFixed(3)};
const float LIP = ${Ka.toFixed(3)};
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
  vec3 nT = normalize(vec3(ROUND * x2 / (0.47 * ${Gt.toFixed(2)} * sqrt(1.0 - x2 * x2)), LIP * perM.y, 1.0));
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
  vec2 gq0 = q * vec2(${Gt.toFixed(2)}, ${hn.toFixed(2)}) + id * 3.7;
  float mott = vnoise(gq0 * 9.0) * 0.6 + vnoise(gq0 * 23.0) * 0.4 - 0.5;
  clay *= 1.0 + 0.22 * mott;
  clay *= 1.0 - 0.16 * smoothstep(0.55, 1.0, q.y);                    // dirt washed down against the tile above

  float dark = 0.38 * (1.0 - smoothstep(0.30, 0.92, lit)) + 0.32 * shadow;
  vec3 c3 = clay * mix(vec3(1.0), vec3(0.58, 0.42, 0.36), clamp(dark * 1.7, 0.0, 1.0));
  c3 *= 1.0 + 0.16 * smoothstep(0.86, 0.99, lit) * (1.0 - shadow);     // the light on the round
  c3 = mix(c3, clay * vec3(0.30, 0.19, 0.15), 0.85 * smoothstep(0.62, 0.95, depth));   // the channel
  vec3 pen3 = vec3(0.075, 0.042, 0.028);
  float mPx = ${Gt.toFixed(2)} * fw.x;                                   // metres to a pixel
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

  vec3 col = vColor * (1.0 + ${fs.toFixed(3)} * drift(vWorld));

  if (abs(vMat - 1.0) < 0.5) {
    // The roof field, drawn as the target's pen draws a near roof: every curved tile a little barrel, lit on its round
    // and darker into the joints, its lower end a scalloped arc, and a fine pen line along that arc and up every joint
    // (the course lines the target inks one by one). Tile to tile the clay varies. Everything fades with the size of
    // a course on screen, so a far roof is a calm wash.
    vec2 t = vRuv / vec2(${Gt.toFixed(2)}, ${hn.toFixed(2)});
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
      vec2 perM = 1.0 / vec2(${Gt.toFixed(2)}, ${hn.toFixed(2)});
      vec3 V = normalize(vWorld - uEye);
      vec2 dir = vec2(dot(V, Eu), dot(V, Sv)) * perM / max(-dot(V, N), 0.2);   // tiles travelled per metre of depth
      vec3 sun = normalize(uSunDir);
      vec3 L = vec3(dot(sun, Eu), dot(sun, Sv), max(dot(sun, N), 0.25));
      vec3 base = vColor * (1.0 + ${fs.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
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
    float t = vRuv.y / ${Qa.toFixed(2)};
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

  col *= 1.0 - ${Va.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
}`;function Io(t=co(),e={}){const n=new Po({uniforms:t,vertexShader:Ja,fragmentShader:Ya,vertexColors:!0,side:Ro,transparent:!1,depthWrite:!0,depthTest:!0});return n.defines={},e.variants&&(n.defines.VARIANTS=""),e.hideNear&&(n.defines.HIDE_NEAR=""),n}const hs=19,us=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],e0=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],t0=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2];function Lo(t=0){const e=[],n=[],i=[],a=[];let s=0;const p=(m,u,l,g,c=1,d=null)=>{let v=e0(us(u,m),us(l,m)),[h,y,b]=d??[[0,0],[0,0],[0,0]];t0(v,g)<0&&([u,l]=[l,u],[y,b]=[b,y],v=v.map(E=>-E));const z=Math.hypot(...v);if(!(z<1e-12)){for(const[E,q]of[[m,h],[u,y],[l,b]])e.push(E[0],E[1],E[2]),n.push(v[0]/z,v[1]/z,v[2]/z),i.push(c,c,c),a.push(q[0],q[1]);s++}};return{tri:p,quad:(m,u,l,g,c,d=1,v=null)=>{p(m,u,l,c,d,v&&[v[0],v[1],v[2]]),p(m,l,g,c,d,v&&[v[0],v[2],v[3]])},finish:()=>{const m=new Kt,u=e.length/3;return m.setAttribute("position",new He(new Float32Array(e),3)),m.setAttribute("normal",new He(new Float32Array(n),3)),m.setAttribute("color",new He(new Float32Array(i),3)),m.setAttribute("height",new He(new Float32Array(u).fill(10),1)),m.setAttribute("mat",new He(new Float32Array(u).fill(t),1)),m.setAttribute("ruv",new He(new Float32Array(a),2)),m.userData.triangles=s,m},count:()=>s}}function $t(t,e,n,i,a,s){t.push(n[0],n[1],n[2],0,i[0],i[1],i[2],0,a[0],a[1],a[2],0,e[0],e[1],e[2],1,s.r,s.g,s.b)}function ao(t,e,n,i=256){let a=null;const s=new to;s.name=`piece-${n}`;const p=r=>{a&&(s.remove(a),a.dispose()),a=new Hs(t,e,r),a.instanceColor=new $s(new Float32Array(r*3),3),a.frustumCulled=!1,a.name=n,a.count=0,s.add(a)};return p(i),{object:s,get mesh(){return a},get count(){return a.count},triangles:()=>a.count*(t.userData.triangles??0),fill(r){let f=0;for(const g of r)f+=g.length/hs;f>a.instanceMatrix.count&&p(Math.ceil(f*1.3));const m=a.instanceMatrix.array,u=a.instanceColor.array;let l=0;for(const g of r)for(let c=0;c<g.length;c+=hs,l++){for(let d=0;d<16;d++)m[l*16+d]=g[c+d];u[l*3]=g[c+16],u[l*3+1]=g[c+17],u[l*3+2]=g[c+18]}a.count=f,a.visible=f>0,a.instanceMatrix.needsUpdate=!0,a.instanceColor.needsUpdate=!0},dispose(){a.dispose(),t.dispose()}}}const jo=.15,un=.17,Vs=(t,e)=>Array.from({length:e+1},(n,i)=>{const a=Math.PI*(1-i/e);return[Math.cos(a)*t,Math.sin(a)*t]});function o0(){const t=Lo(Ee.plaster),e=Fn+.004,n=-.1,i=.08,a=Vs(1,4).map(([p,r])=>[p*Gt*.47,r*Fn-e]);for(let p=0;p<4;p++){const[r,f]=[a[p],a[p+1]],m=[(r[0]+f[0])/2,(r[1]+f[1])/2+e,0];t.quad([r[0],r[1],n],[f[0],f[1],n],[f[0],f[1],i],[r[0],r[1],i],m,1)}for(let p=1;p<4;p++)t.tri([a[0][0],a[0][1],i],[a[p][0],a[p][1],i],[a[p+1][0],a[p+1][1],i],[0,0,1],.82);const s=Gt/2;return t.quad([-s,-e,i+.01],[s,-e,i+.01],[s,-.004,-.06],[-s,-.004,-.06],[0,1,1],.6),t.finish()}function n0(){const t=Lo(Ee.cover),e=Vs(1,4);for(let n=0;n<4;n++){const[i,a]=[e[n],e[n+1]],s=[(i[0]+a[0])/2,(i[1]+a[1])/2,0];t.quad([i[0],i[1],0],[a[0],a[1],0],[a[0],a[1],1],[i[0],i[1],1],s,1,[[0,0],[0,0],[0,_o],[0,_o]])}for(const[n,i]of[[0,-1],[1,1]])for(let a=1;a<4;a++)t.tri([e[0][0],e[0][1],n],[e[a][0],e[a][1],n],[e[a+1][0],e[a+1][1],n],[0,0,i],.9);return t.finish()}function s0(){const t=Lo(Ee.plaster),e=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],n=.06,i=.01;for(let a=0;a<e.length-1;a++){t.tri([0,0,n],[e[a][0],e[a][1],n],[e[a+1][0],e[a+1][1],n],[0,0,1],1);const s=[(e[a][0]+e[a+1][0])/2,(e[a][1]+e[a+1][1])/2-.12,0];t.quad([e[a][0],e[a][1],i],[e[a+1][0],e[a+1][1],i],[e[a+1][0],e[a+1][1],n],[e[a][0],e[a][1],n],s,.85)}return t.tri([e[0][0],0,i],[e[3][0],e[3][1],i],[e[6][0],0,i],[0,0,-1],.8),t.tri([e[1][0],e[1][1],i],[e[3][0],e[3][1],i],[e[5][0],e[5][1],i],[0,0,-1],.8),t.finish()}const vo=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],yo=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],Bo=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2],Zo=t=>{const e=Math.hypot(...t)||1;return[t[0]/e,t[1]/e,t[2]/e]};function Uo(t,e,n){const i=vo(e,t),a=Math.hypot(...i)||1,s=[i[0]/a,i[1]/a,i[2]/a],p=vo(n,t),r=Bo(p,s),f=Zo([p[0]-s[0]*r,p[1]-s[1]*r,p[2]-s[2]*r]);let m=yo(s,f);return m[1]<0&&(m=m.map(u=>-u)),{e:s,f,n:m,len:a,uv:u=>{const l=vo(u,t);return[Bo(l,s)-a/2,Bo(l,f)]}}}const a0=t=>t<.5?0:2*Math.floor((t/2-.16)/Gt)+1;function r0(t,e,n,i,a,s=null,p=a){const r=Uo(e,n,i),f=a0(r.len),m=r.f.map(v=>-v),u=r.n,l=yo(u,m),g=[0,1,0],c=Zo([r.e[0],0,r.e[2]]);let d=yo(c,g);Bo(d,m)<0&&(d=d.map(v=>-v));for(let v=-(f-1)/2;v<=(f-1)/2;v++){const h=r.len/2+v*Gt,y=[e[0]+r.e[0]*h,e[1]+r.e[1]*h,e[2]+r.e[2]*h];$t(t,y,l,u,m,a),s&&$t(s,[y[0]+u[0]*.02,y[1]+u[1]*.02,y[2]+u[2]*.02],yo(g,d),g,d,p)}return f}function i0(t,e,n,i,a=jo){const s=Math.hypot(...vo(n,e));if(s<.3)return;const p=.8*a/s,r=vo(n,e);e=[e[0]-r[0]*p,e[1]-r[1]*p,e[2]-r[2]*p],n=[n[0]+r[0]*p,n[1]+r[1]*p,n[2]+r[2]*p];const f=vo(n,e);let m=yo([0,1,0],f);Math.hypot(...m)<1e-6&&(m=[1,0,0]),m=Zo(m);const u=Zo(yo(f,m)),l=.25*a;$t(t,[e[0]-u[0]*l,e[1]-u[1]*l,e[2]-u[2]*l],m.map(g=>g*a),u.map(g=>g*a),f,i)}function l0(){const t=Lo(Ee.timber),e=.5,n=[[[-e,-e,e],[e,-e,e],[e,e,e],[-e,e,e],[0,0,1],1],[[-e,-e,-e],[e,-e,-e],[e,e,-e],[-e,e,-e],[0,0,-1],1],[[e,-e,-e],[e,-e,e],[e,e,e],[e,e,-e],[1,0,0],1],[[-e,-e,-e],[-e,-e,e],[-e,e,e],[-e,e,-e],[-1,0,0],1],[[-e,e,-e],[e,e,-e],[e,e,e],[-e,e,e],[0,1,0],1.04],[[-e,-e,-e],[e,-e,-e],[e,-e,e],[-e,-e,e],[0,-1,0],.78]];for(const[i,a,s,p,r,f]of n)t.quad(i,a,s,p,r,f);return t.finish()}const Xo=[0,1,0],Qt=(t,e)=>[t[0]*e,t[1]*e,t[2]*e],Ln=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];function wt(t,e,n,i,a,s,p,r,f){$t(t,e.at(n,i,a),Qt(e.dir,s),Qt(Xo,p),Qt(e.out,r),f)}function no(t,e,n,i,a,s){const p=e.at(n[0],n[1],n[2]),r=e.at(i[0],i[1],i[2]),f=[r[0]-p[0],r[1]-p[1],r[2]-p[2]],m=Math.hypot(...f);if(m<1e-6)return;let u=Ln(f,Math.abs(f[1])/m>.99?e.out:Xo);const l=Math.hypot(...u)||1;u=Qt(u,a/l);let g=Ln(u,f);const c=Math.hypot(...g)||1;g=Qt(g,a/c),$t(t,[(p[0]+r[0])/2,(p[1]+r[1])/2,(p[2]+r[2])/2],f,g,u,s)}const Tt={w:.36,h:1.15,t:.04},ds=[0,20,150,168];function c0(t,e,n,i,a,s,p,r){const f=p*Math.PI/180,m=-s*Math.cos(f),u=Math.sin(f),l=[n+s*a,.03],g=l[0]+m*Tt.w/2,c=l[1]+u*Tt.w/2,d=[e.dir[0]*m+e.out[0]*u,0,e.dir[2]*m+e.out[2]*u];let v=Ln(d,Xo);v[0]*e.out[0]+v[2]*e.out[2]<0&&(v=Qt(v,-1)),$t(t,e.at(g,i+Tt.h/2,c),Qt(d,Tt.w),Qt(Xo,Tt.h),Qt(v,Tt.t),r);const h=[];for(const b of[.22,.78]){const z=i+Tt.h*b,E=q=>{const K=e.at(l[0]+m*Tt.w*q,z,l[1]+u*Tt.w*q);return[K[0]+v[0]*.03,K[1],K[2]+v[2]*.03]};h.push([E(.08),E(.92)])}const y=b=>{const z=e.at(l[0]+m*Tt.w*.5,b,l[1]+u*Tt.w*.5);return[z[0]+v[0]*.03,z[1],z[2]+v[2]*.03]};return h.push([y(i+.04),y(i+Tt.h-.04)]),h}function f0(t,e,n,i,a,s,p,r,f){const u=a+.14,l=i-n,g=(n+i)/2,c=[],d=l>3.6,v=d?.13:.08,h=d?.12:.08,y=d?.085:.05;wt(t,e,g,a+.14/2+.02,s/2,l,.1,s,r);const b=d?Math.max(5,Math.round(l/.9)+1):l>2.8?4:3;for(let O=0;O<b;O++)wt(t,e,n+.12+(l-.24)*O/(b-1),a-.05,(s+.12)/2,.12,.14,s+.12,f);d&&wt(t,e,g,a-.02,s+.02,l+.1,.2,.1,f);const z=s-.05,E=d?Math.max(3,Math.round(l/1.25)):0,q=d?Array.from({length:E+1},(O,A)=>n+.06+(l-.12)*A/E):l>2.6?[n+.05,g,i-.05]:[n+.05,i-.05];for(const O of q)wt(t,e,O,u+p/2+(d?.06:0),z,v,p+(d?.12:0),v,r);for(const O of[n+.05,i-.05])wt(t,e,O,u+p/2,.05,v,p,v,f);for(const[O,A]of[[u+p,h],[u+.12,d?.09:.06]]){wt(t,e,g,O,z,l,A,d?.11:.08,r);for(const _ of[n+.05,i-.05])wt(t,e,_,O,s/2,.07,A,s,f)}const K=u+.15,Z=u+p-.04;for(let O=0;O<q.length-1;O++){const[A,_]=[q[O]+v/2,q[O+1]-v/2];no(t,e,[A,K,z],[_,Z,z],y,r),no(t,e,[A,Z,z],[_,K,z],y,r),d||c.push([e.at(A,K,z+.04),e.at(_,Z,z+.04)],[e.at(A,Z,z+.04),e.at(_,K,z+.04)])}for(const O of[n+.05,i-.05])no(t,e,[O,K,.08],[O,Z,z-.04],y,f),no(t,e,[O,Z,.08],[O,K,z-.04],y,f);if(d){const O=q.filter((A,_)=>_===0||_===q.length-1||_%2===0);for(const A of O){const _=Math.min(Math.max(A,n+.25),i-.25);wt(t,e,_,a-.55,.05,.16,.95,.1,f),no(t,e,[_,a-.92,.1],[_,a-.1,s*.78],.11,f),no(t,e,[_,a-.13,.08],[_,a-.13,s*.85],.1,f)}}else for(const O of[n+.3,i-.3])no(t,e,[O,a-.8,.04],[O,a-.1,s*.82],.1,f);return c}const qn=1e-9,ps=t=>{let e=0;for(let n=0;n<t.length;n++){const i=t[n],a=t[(n+1)%t.length];e+=i[0]*a[1]-a[0]*i[1]}return e};function h0(t){let e=t.map(r=>[r[0],r[1]]),n=t.map((r,f)=>f),i=t.map((r,f)=>f);if(ps(e)<0){const r=e.length;e=e.slice().reverse(),n=e.map((f,m)=>(2*r-2-m)%r),i=i.slice().reverse()}const a=[],s=[{pts:e,src:n,vid:i}];let p=0;for(;s.length&&p++<40;){const r=s.pop(),f=r.pts.length;if(f<3)continue;let m=-1;for(let h=0;h<f&&m<0;h++){const y=r.pts[(h+f-1)%f],b=r.pts[h],z=r.pts[(h+1)%f],E=[b[0]-y[0],b[1]-y[1]],q=[z[0]-b[0],z[1]-b[1]],K=Math.hypot(...E)*Math.hypot(...q);K>qn&&(E[0]*q[1]-E[1]*q[0])/K<-.1&&(m=h)}if(m<0||f<4){a.push(r);continue}const u=r.pts[m],l=r.pts[(m+f-1)%f],g=[u[0]-l[0],u[1]-l[1]];let c=null;for(let h=0;h<f;h++){if(h===m||h===(m+f-1)%f)continue;const y=r.pts[h],b=r.pts[(h+1)%f],z=[b[0]-y[0],b[1]-y[1]],E=g[0]*z[1]-g[1]*z[0];if(Math.abs(E)<qn)continue;const q=((y[0]-u[0])*z[1]-(y[1]-u[1])*z[0])/E,K=((y[0]-u[0])*g[1]-(y[1]-u[1])*g[0])/E;q>1e-6&&K>=-1e-6&&K<=1+1e-6&&(!c||q<c.t)&&(c={t:q,m:h,s:K,at:[u[0]+g[0]*q,u[1]+g[1]*q]})}if(!c){a.push(r);continue}const d={pts:[],src:[],vid:[]},v={pts:[],src:[],vid:[]};for(let h=m;d.pts.push(r.pts[h]),d.src.push(r.src[h]),d.vid.push(r.vid[h]),h!==c.m;h=(h+1)%f);c.s<1-1e-6?(d.pts.push(c.at),d.src.push(-1),d.vid.push(-1)):d.src[d.src.length-1]=-1,c.s<1-1e-6&&(v.pts.push(c.at),v.src.push(r.src[c.m]),v.vid.push(-1));for(let h=(c.m+1)%f;h!==m;h=(h+1)%f)v.pts.push(r.pts[h]),v.src.push(r.src[h]),v.vid.push(r.vid[h]);v.pts.push(u),v.src.push(-1),v.vid.push(r.vid[m]),s.push(d,v)}return a.push(...s),a.filter(r=>r.pts.length>=3&&Math.abs(ps(r.pts))>.02)}const dn=(t,e,n)=>{const i=[],a=t.length;for(let s=0;s<a;s++){const p=t[s],r=t[(s+1)%a],f=e(p),m=e(r),u=f<=1e-9,l=m<=1e-9;if(u&&i.push(p),u!==l){const g=f/(f-m),c={x:p.x+(r.x-p.x)*g,z:p.z+(r.z-p.z)*g,label:u?n:p.label};i.push(c)}}return i};function u0(t,e,n=null,i=null){const a=t.length,s=t.map((c,d)=>{const v=t[(d+1)%a],h=Math.hypot(v[0]-c[0],v[1]-c[1])||1,y=(v[0]-c[0])/h,b=(v[1]-c[1])/h;return{a:c,nx:-b,nz:y,len:h}}),p=(c,d,v)=>(d-s[c].a[0])*s[c].nx+(v-s[c].a[1])*s[c].nz,r=c=>s[c].len<1?0:e[c].over||0;let f=t.map((c,d)=>{const v=(d+a-1)%a,h=r(v),y=r(d);if(n?.has(d))return{x:c[0],z:c[1],label:`P${d}`};const b=s[v].nx*s[d].nz-s[v].nz*s[d].nx;if(Math.abs(b)<.2){const O=Math.min(h,y),A=s[v].nx+s[d].nx,_=s[v].nz+s[d].nz,V=Math.hypot(A,_)||1;return{x:c[0]-A/V*O,z:c[1]-_/V*O,label:`P${d}`}}const z=(-h*s[d].nz+y*s[v].nz)/b,E=(-y*s[v].nx+h*s[d].nx)/b,q=Math.hypot(z,E),K=1.5*Math.max(h,y,.01),Z=q>K?K/q:1;return{x:c[0]+z*Z,z:c[1]+E*Z,label:`P${d}`}});for(let c=0;c<a;c++)r(c)>0||s[c].len<.05||(f=dn(f,d=>-p(c,d.x,d.z),`P${c}`));for(const c of i??[])f=dn(f,d=>-((d.x-c.a[0])*c.n[0]+(d.z-c.a[1])*c.n[1]),`P${c.edge}`);const m=[],u=new Map;for(let c=0;c<a;c++){if(!e[c].eave||s[c].len<.05)continue;const d=m.find(v=>s[c].nx*s[v].nx+s[c].nz*s[v].nz>.9995&&Math.abs(p(v,s[c].a[0],s[c].a[1]))<.05);if(d!==void 0){u.get(d).push(c);continue}m.push(c),u.set(c,[c])}const l=[];let g=0;for(const c of m){let d=f;for(const v of m)if(v!==c&&(d=dn(d,h=>p(c,h.x,h.z)-p(v,h.x,h.z),`F${v}`),d.length<3))break;if(!(d.length<3)){d=d.map(v=>({...v,d:p(c,v.x,v.z)}));for(const v of d)g=Math.max(g,v.d);l.push({edge:c,group:u.get(c),ring:d})}}return{faces:l,maxD:g,dist:p,eaves:m}}function d0(t,e,n){const i=t.length,a=t[e],s=t[(e+1)%i];if(!n.eaves.length)return[{t:0,d:0},{t:1,d:0}];const p=m=>{const u=a[0]+(s[0]-a[0])*m,l=a[1]+(s[1]-a[1])*m;let g=1/0;for(const c of n.eaves)g=Math.min(g,n.dist(c,u,l));return Math.max(0,g)},r=[0,1],f=n.eaves.map(m=>[n.dist(m,a[0],a[1]),n.dist(m,s[0],s[1])]);for(let m=0;m<f.length;m++)for(let u=m+1;u<f.length;u++){const l=f[m][0]-f[u][0],g=f[m][1]-f[u][1];if(Math.abs(l-g)<qn)continue;const c=l/(l-g);c>1e-4&&c<1-1e-4&&r.push(c)}return r.sort((m,u)=>m-u),r.filter((m,u)=>u===0||m-r[u-1]>1e-4).map(m=>({t:m,d:p(m)}))}const Ut=3.2,pn=.45,p0=.2,m0=.25,ms=Math.tan(15*Math.PI/180),g0=Math.tan(22*Math.PI/180),v0=1.5,y0=.5,b0=350,x0=["insula","domus","shop","warehouse"],gs=.12,vs=.9,po=1.4,mn=2.7,w0=.1,ys=1.3,M0=.45,nt=.04,yt=1,k0=3,zt=t=>{let e=t>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)%1e5/1e5)},ko=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],z0=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],A0=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2],Je=(t,e,n)=>Math.max(e,Math.min(n,t)),kt=[0,1,0];function Qs(t){const e=t.polygon.map(c=>[c[0],c[1]]);e.length>1&&e[0][0]===e[e.length-1][0]&&e[0][1]===e[e.length-1][1]&&e.pop();const n=e.length,i=new Set(t.shared??[]),a=e.reduce((c,d)=>c+d[0],0)/n,s=e.reduce((c,d)=>c+d[1],0)/n,p=t.front??[a,s],r=c=>{const d=e[c],v=e[(c+1)%n],h=v[0]-d[0],y=v[1]-d[1],b=h*h+y*y||1,z=Je(((p[0]-d[0])*h+(p[1]-d[1])*y)/b,0,1);return Math.hypot(p[0]-(d[0]+z*h),p[1]-(d[1]+z*y))};let f=-1;for(let c=0;c<n;c++)!i.has(c)&&(f<0||r(c)<r(f))&&(f=c);f<0&&(f=0);let m=0;for(let c=0;c<n;c++)m+=e[c][0]*e[(c+1)%n][1]-e[(c+1)%n][0]*e[c][1];m=Math.abs(m)/2;const u=e[f],l=e[(f+1)%n],g=Math.hypot(l[0]-u[0],l[1]-u[1])||1;return{poly:e,n,street:f,cx:a,cz:s,area:m,width:g,depth:m/g}}function S0(t,e){if(Math.max(1,t.floors|0||2)>=3)return"insula";if(t.shops)return"shop";const i=((t.seed??1)>>>3)%10;return e.area>=150&&i<2?"warehouse":e.area>=95&&e.depth>=9?"domus":"shop"}function E0(t,e,n,i=zt(t.seed??1),a={}){const s=a.detail?1:0,p=s===1&&a.eaves!==!1,r=zt(((t.seed??1)>>>0^2654435769)>>>0),f=Qs(t),{poly:m,n:u,street:l,cx:g,cz:c}=f,d=x0.includes(t.type)?t.type:S0(t,f),v=new Set(t.shared??[]),h=Math.max(1,t.floors|0||2),y=e-v0-(t.podium??0),b=e+h*Ut;t.front;const z=new Me(i()<.125?as[Math.floor(i()*as.length)]:Eo[Math.floor(i()*Eo.length)]),E=new Me(To[Math.floor(i()*To.length)]).multiplyScalar(.93+i()*.12),q=o=>({eave:o.clone().multiplyScalar(1.03),ridge:o.clone().multiplyScalar(.94)}),K=E.clone().multiplyScalar(.7),Z=q(E),O=q(E.clone().multiplyScalar(.94+i()*.1)),A=ms+i()*(g0-ms),_=new Me(qa).multiplyScalar(.95+i()*.1),V=(d==="warehouse"?i()<.6:d==="insula"&&i()<.15)&&!t.monument;t.monument&&z.set(Qo).lerp(new Me(Eo[0]),.4);const W=d==="warehouse"&&V?_:z,U=V?_:z,de=W.clone().multiplyScalar(.76),Se=W.clone().multiplyScalar(.88),xe=U.clone().multiplyScalar(.88),ke=U.clone().multiplyScalar(.74),$e=z.clone().multiplyScalar(1.05),pe=z.clone().multiplyScalar(.86),D=new Me(Fa),ne=new Me(Ia),j=new Me(Pa),ce=new Me(La),ve=new Me(Qo);new Me(On);const ye=[],Te=[],be=[],De=[],qe=[],Ve=[],st=[],Ze=[],oe=[],M=[],$={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let B=0,se=0,Re=0,Ge=0,Qe=0,ut=0;const at=zt(((t.seed??1)>>>0^5370206)>>>0),Ye=zt(((t.seed??1)>>>0^239589)>>>0),Rt=zt(((t.seed??1)>>>0^41953)>>>0),it=(o,x,w,R,C,I=0,L=Ee.plaster,N=null)=>{let[k,te,ae]=Array.isArray(C)?C:[C,C,C],[ge,F,Q]=N??[null,null,null],S=z0(ko(x,o),ko(w,o));A0(S,R)<0&&([x,w]=[w,x],[te,ae]=[ae,te],[F,Q]=[Q,F],S=[-S[0],-S[1],-S[2]]);const Y=Math.hypot(...S);if(!(Y<1e-9)){S=S.map(Ae=>Ae/Y);for(const[Ae,Ne,Ce]of[[o,k,ge],[x,te,F],[w,ae,Q]])ye.push(Ae[0],Ae[1],Ae[2]),Te.push(S[0],S[1],S[2]),be.push(Ne.r,Ne.g,Ne.b),De.push(Math.max(0,Ae[1]-e)),qe.push(I),Ve.push(L),st.push(Ce?Ce[0]:0,Ce?Ce[1]:0);B++}},Xe=(o,x,w,R,C,I,L,N)=>{it(o,x,w,C,I,L,N),it(o,w,R,C,I,L,N)},T=(o,x,w,R,C)=>{const I=Uo(o,x,w);it(o,x,w,kt,[C.eave,C.eave,C.ridge],0,Ee.roof,[I.uv(o),I.uv(x),I.uv(w)]),R&&it(o,w,R,kt,[C.eave,C.ridge,C.ridge],0,Ee.roof,[I.uv(o),I.uv(w),I.uv(R)])},P=(o,x,w)=>{w&&Ze.push([o[0],o[1],o[2],x[0],x[1],x[2],w])},ue=E.clone().multiplyScalar(1.06),ie=(o,x,w,R,C=Z)=>{!p||!R||r0($.eave,o,x,w,C.eave,R==="eave"&&d==="domus"&&!t.back&&!t.court?$.antefix:null,ue)},we=(o,x,w,R,C=Z)=>{if(!R)return;if(!p){P(o,x,R);return}ie(o,x,w,R,C);const I=Uo(o,x,w),L=I.f.map(ae=>-ae),N=I.n,k=[N[1]*L[2]-N[2]*L[1],N[2]*L[0]-N[0]*L[2],N[0]*L[1]-N[1]*L[0]],te=(ae,ge,F,Q)=>[ae[0]+k[0]*ge+N[0]*F+L[0]*Q,ae[1]+k[1]*ge+N[1]*F+L[1]*Q,ae[2]+k[2]*ge+N[2]*F+L[2]*Q];P(te(o,0,-.155,.085),te(x,0,-.155,.085),R)},re=E.clone().multiplyScalar(.99),_e=(o,x,w=jo)=>{s&&i0($.imbrex,o,x,re,w)},et=o=>{const x=m[o],w=m[(o+1)%u],R=Math.hypot(w[0]-x[0],w[1]-x[1]),C=(w[0]-x[0])/(R||1),I=(w[1]-x[1])/(R||1);let L=I,N=-C;return(g-(x[0]+w[0])/2)*L+(c-(x[1]+w[1])/2)*N>0&&(L=-L,N=-N),{len:R,out:[L,0,N],dir:[C,0,I],sh:n?.[o]??0,at:(te,ae,ge=0)=>[x[0]+C*te+L*ge,ae,x[1]+I*te+N*ge]}},le=(o,x,w,R,C,I,L=0,N=o.sh,k=Ee.plaster)=>Xe(o.at(x,R,L),o.at(w,R,L),o.at(w,C,L),o.at(x,C,L),o.out,I,N,k),Pe=(o,x,w,R,C,I,L=nt,N=Ee.window)=>{const k=o.at(x,R,L),te=o.at(w,R,L),ae=o.at(w,C,L),ge=o.at(x,C,L);it(k,te,ae,o.out,I,o.sh,N,[[0,0],[1,0],[1,1]]),it(k,ae,ge,o.out,I,o.sh,N,[[0,0],[1,1],[0,1]])},Be=o=>{const x=b-.05;if(!s){le(o,0,o.len,b-yt,x,de,0,o.sh,Ee.band);return}le(o,0,o.len,b-yt,b-yt*.55,Se,0,o.sh,Ee.band),le(o,0,o.len,b-yt*.55,x,de,0,o.sh,Ee.band)},J=(o,x,w,R,C,I,L)=>{const N=[...new Set([R,C,...L.flatMap(S=>[S.y0,S.y1])])].filter(S=>S>=R&&S<=C).sort((S,Y)=>S-Y);let k=null;for(let S=0;S<N.length-1;S++){const Y=N[S],Ae=N[S+1];if(Ae-Y<1e-6)continue;const Ne=L.filter(X=>X.y0<=Y+1e-6&&X.y1>=Ae-1e-6).sort((X,H)=>X.s0-H.s0);if(!Ne.length){k??=Y;continue}k!==null&&(le(o,x,w,k,Y,I),k=null);let Ce=x;for(const X of Ne)X.s0>Ce+1e-4&&le(o,Ce,X.s0,Y,Ae,I),Ce=Math.max(Ce,X.s1);Ce<w-1e-4&&le(o,Ce,w,Y,Ae,I)}k!==null&&le(o,x,w,k,C,I);const te=I.clone().multiplyScalar(.9),ae=I.clone().multiplyScalar(.78),ge=I.clone().multiplyScalar(1.02),F=o.dir,Q=[-F[0],0,-F[2]];for(const S of L){const Y=-S.depth;S.bare?Pe(o,S.s0,S.s1,S.y0,S.y1,S.back,Y):le(o,S.s0,S.s1,S.y0,S.y1,S.back,Y,1,Ee.opening),Xe(o.at(S.s0,S.y0),o.at(S.s0,S.y0,Y),o.at(S.s0,S.y1,Y),o.at(S.s0,S.y1),F,te,o.sh),Xe(o.at(S.s1,S.y0),o.at(S.s1,S.y0,Y),o.at(S.s1,S.y1,Y),o.at(S.s1,S.y1),Q,te,o.sh),Xe(o.at(S.s0,S.y1),o.at(S.s1,S.y1),o.at(S.s1,S.y1,Y),o.at(S.s0,S.y1,Y),[0,-1,0],ae,1),Xe(o.at(S.s0,S.y0),o.at(S.s1,S.y0),o.at(S.s1,S.y0,Y),o.at(S.s0,S.y0,Y),kt,ge,o.sh);const Ae=[o.at(S.s0,S.y0,.02),o.at(S.s1,S.y0,.02),o.at(S.s1,S.y1,.02),o.at(S.s0,S.y1,.02)];for(let Ne=0;Ne<4;Ne++)P(Ae[Ne],Ae[(Ne+1)%4],S.bare?"fine":"frame");S.frame&&(le(o,S.s0-.12,S.s0,S.y0,S.y1,We,.012),le(o,S.s1,S.s1+.12,S.y0,S.y1,We,.012),le(o,S.s0-.12-.05,S.s1+.12+.05,S.y1,S.y1+.16,We,.012),P(o.at(S.s0-.12-.05,S.y1+.16,.012+.01),o.at(S.s1+.12+.05,S.y1+.16,.012+.01),"frame"))}},G=vs/2,me=(o,x,w,R=[],C=1,I=!1)=>{const L=Je(Math.floor(o.len/mn),1,6),N=o.len/L;let k=0;for(let te=C;te<h;te++)for(let ae=0;ae<L&&k<x;ae++){if(w&&[].concat(w).some(X=>X.f===te&&X.k===ae)||i()<w0)continue;const ge=Je(N*(ae+.5)+(i()-.5)*.3,G+.6,Math.max(G+.6,o.len-G-.6)),F=e+te*Ut+.8,Q=r()<M0,S=r()<.6,Y=r()<.5?-1:1,Ae=[ds[Math.floor(r()*4)],ds[Math.floor(r()*4)]],Ne=Q?S?[[-1,Ae[0]],[1,Ae[1]]]:[[Y,Ae[0]]]:[];if(ge-G>.3&&ge+G<o.len-.3&&!R.some(X=>X.s0<ge+G+.1&&X.s1>ge-G-.1&&X.y0<F+po&&X.y1>F))if(k++,se++,Re+=Ne.length,s){const X=!I||p;if(R.push({s0:ge-G,s1:ge+G,y0:F,y1:F+po,depth:gs,back:ne,bare:!X,frame:X}),I||(wt($.box,o,ge,F-.04,.05,vs+.2,.08,.14,Le),Qe++),X&&!Ne.length){const H=-gs+.015;for(const ee of[-.5,0,.5])P(o.at(ge+ee*G,F,H),o.at(ge+ee*G,F+po,H),"fine")}for(const[H,ee]of X?Ne:[]){ut++;for(const[he,Ie]of c0($.box,o,ge,F,G,H,ee,o.sh>.5?ce:j))P(he,Ie,"fine")}}else{Pe(o,ge-G,ge+G,F,F+po,ne);for(const[X,H]of I?[]:Ne)H>=90?le(o,ge+X*(G+.04)+Math.min(0,X)*.32,ge+X*(G+.04)+Math.max(0,X)*.32,F-.03,F+po+.03,j,nt,o.sh,Ee.timber):le(o,ge+Math.min(0,X)*G,ge+Math.max(0,X)*G,F,F+po,j,nt*1.5,o.sh,Ee.timber)}}return L},Le=ve.clone().lerp(z,.35).multiplyScalar(1.1),We=ve.clone().lerp(z,.5).multiplyScalar(1.07),Ue=ve.clone().multiplyScalar(1.02),Pt=new Me(Ra),Lt=Pt.clone().multiplyScalar(1.12),qo=Pt.clone().multiplyScalar(1.2),fo=new Me(1,1,1),Zt={amphora:new Me(1.12,2.15,3.3),dolium:new Me(1.36,2.95,4.3),bowl:new Me(1.39,3.3,5)},bo=(o,x,w,R,C,I)=>{const L=at()*Math.PI*2,N=Math.cos(L)*I,k=Math.sin(L)*I;$t($[o],x.at(w,R,C),[N,0,k],[0,I,0],[-k,0,N],Ye()<.7?Zt[o]:fo)},Ot=o=>{const x=d==="insula"||d==="shop",w=Math.min(e+(d==="warehouse"?3:x?2.75:2.5),b-yt-.05),R=[],C=(d==="warehouse"||x&&i()<.22)&&w+.45<=Math.min(e+Ut,b-yt)?.45:0;if(x){const k=o.len<3.4?1:Je(Math.floor((o.len-.5)/3.5),1,4),te=o.len/k,ae=t.shops?.92:d==="shop"?.6:.7;let ge=!1;for(let F=0;F<k;F++){const Q=i()<ae||F===k-1&&!ge,S=Je(Math.min(3,te-.8)*(.9+i()*.1),1.1,3);if(!Q||S>o.len-.5)continue;ge=!0;const Y=te*(F+.5);R.push({s0:Y-S/2,s1:Y+S/2,kind:"taberna"})}}else if(d==="domus"){const k=Math.min(1.6,o.len-1);k>.8&&(t.shops&&o.len>=9.5&&R.push({s0:o.len*.2-1.3,s1:o.len*.2+1.3,kind:"taberna"}),R.push({s0:o.len/2-k/2,s1:o.len/2+k/2,kind:"door"}),t.shops&&o.len>=9.5&&R.push({s0:o.len*.8-1.3,s1:o.len*.8+1.3,kind:"taberna"}))}else{const k=Math.min(2.8,o.len-1.2),te=o.len>=14?[.28,.72]:[.5];if(k>1)for(const ae of te)R.push({s0:o.len*ae-k/2,s1:o.len*ae+k/2,kind:"gate"})}le(o,0,o.len,y,e,U);let I=0;for(const k of R){k.s0>I+.01&&le(o,I,k.s0,e,w,U),I=k.s1;const te=s===1&&k.kind==="taberna",ae=te?ys:y0;if(le(o,k.s0,k.s1,e,w,te?Pt:D,-ae,1,Ee.opening),Xe(o.at(k.s0,e),o.at(k.s0,e,-ae),o.at(k.s0,w,-ae),o.at(k.s0,w),o.at(1,0,0).map((F,Q)=>F-o.at(0,0,0)[Q]),te?Lt:xe,te?.7:o.sh,te?Ee.opening:Ee.plaster),Xe(o.at(k.s1,e),o.at(k.s1,e,-ae),o.at(k.s1,w,-ae),o.at(k.s1,w),o.at(0,0,0).map((F,Q)=>F-o.at(1,0,0)[Q]),te?Lt:xe,te?.7:o.sh,te?Ee.opening:Ee.plaster),Xe(o.at(k.s0,w),o.at(k.s1,w),o.at(k.s1,w,-ae),o.at(k.s0,w,-ae),[0,-1,0],ke,1),te){Xe(o.at(k.s0,e+.03),o.at(k.s1,e+.03),o.at(k.s1,e+.03,-ae),o.at(k.s0,e+.03,-ae),kt,qo,.5);const F=(k.s0+k.s1)/2,Q=k.s1-k.s0;if(!C){for(const X of[k.s0-.11,k.s1+.11])wt($.box,o,X,(e+w)/2,.03,.22,w-e,.1,Ue);wt($.box,o,F,w+.13,.03,Q+.44,.26,.12,Ue),Ge+=3;for(const X of[k.s0-.22,k.s1+.22])P(o.at(X,e,.09),o.at(X,w+.26,.09),"frame");P(o.at(k.s0-.22,w+.26,.1),o.at(k.s1+.22,w+.26,.1),"frame");for(const X of[k.s0,k.s1])P(o.at(X,e,.02),o.at(X,w,.02),"frame")}const S=at()<.5?-1:1,Y=at()<(t.shops?.92:.6),Ae=Math.min(1.7,Q*.55),Ne=F+S*(Q/2-Ae/2-.25),Ce=-.45;if(Y&&Q>=1.8){wt($.box,o,Ne,e+.86,Ce,Ae,.07,.62,j);for(const X of[-1,1])wt($.box,o,Ne+X*(Ae/2-.12),e+.43,Ce,.08,.8,.5,ce);if(Ge+=3,P(o.at(Ne-Ae/2,e+.9,Ce+.32),o.at(Ne+Ae/2,e+.9,Ce+.32),"fine"),p){const X=1+Math.floor(at()*2);for(let H=0;H<X;H++)bo("bowl",o,Ne+(H-(X-1)/2)*.55,e+.9,Ce,1.25+at()*.3)}}if(p&&Q>=1.8&&Ye()<.75){const X=e+1.45,H=-ys+.2,ee=Q-.4;wt($.box,o,F,X,H,ee,.06,.34,ce),Ge++,P(o.at(F-ee/2,X+.03,H+.18),o.at(F+ee/2,X+.03,H+.18),"fine");const he=Math.max(2,Math.floor(ee/.5));for(let Ie=0;Ie<he;Ie++)Ye()<.75&&bo(Ye()<.5?"bowl":"amphora",o,F-ee/2+(Ie+.5)*(ee/he),X+.03,H,Ye()<.5?1.2:.55)}if(p){const X=F-S*(Q/2-.4),H=1+Math.floor(at()*2.6);for(let ee=0;ee<H;ee++){const he=ee===0&&at()<.35;bo(he?"dolium":"amphora",o,X+S*ee*(he?.7:.42),e+.03,-.2-.3*at(),he?.85:1.1+at()*.15)}}}if(C&&k.kind!=="door"){const F=(k.s1-k.s0)*.24,Q=[o.at(k.s0,w,nt),o.at(k.s0+F,w+C,nt),o.at(k.s1-F,w+C,nt),o.at(k.s1,w,nt)];Xe(Q[0],Q[3],Q[2],Q[1],o.out,D,1);for(let S=0;S<3;S++)P(Q[S],Q[S+1],"corner")}else P(o.at(k.s0,w,.02),o.at(k.s1,w,.02),"corner");oe.push({center:o.at((k.s0+k.s1)/2,(e+w)/2),normal:o.out,width:k.s1-k.s0,kind:k.kind});const ge=k.kind==="taberna"&&i()<(t.shops?.28:.12)?cs[Math.floor(i()*cs.length)]:null;if(ge&&Rt()<.35){const F=new Me(ge),Q=w+C+.3;Xe(o.at(k.s0-.1,Q,.02),o.at(k.s1+.1,Q,.02),o.at(k.s1+.1,Q-.6,.8),o.at(k.s0-.1,Q-.6,.8),kt,F,0,Ee.plaster),P(o.at(k.s0-.1,Q-.6,.8),o.at(k.s1+.1,Q-.6,.8),"side");for(const S of[k.s0-.1,k.s1+.1])P(o.at(S,Q,.02),o.at(S,Q-.6,.8),"fine");M.includes("awning")||M.push("awning")}}I<o.len-.01&&le(o,I,o.len,e,w,U);const L=b-yt,N=w;if(x&&h>=2){const k=e+Ut+.05;le(o,0,o.len,N,k,U),le(o,0,o.len,k,k+.2,$e,.1),Xe(o.at(0,k+.2),o.at(o.len,k+.2),o.at(o.len,k+.2,.1),o.at(0,k+.2,.1),kt,$e,0),Xe(o.at(0,k),o.at(o.len,k),o.at(o.len,k,.1),o.at(0,k,.1),[0,-1,0],$e.clone().multiplyScalar(.8),1),le(o,0,o.len,k-.16,k,pe,nt*.5,1),P(o.at(0,k+.2,.11),o.at(o.len,k+.2,.11),s?"fine":"ridge"),P(o.at(0,k-.01,.11),o.at(o.len,k-.01,.11),"side"),M.push("course")}else le(o,0,o.len,N,L,W===U?U:W);if(Be(o),x){const k=[],te=e+Ut+.05,ae=[],ge=(F,Q,S,Y=.95)=>{const Ae=Je(Math.floor(o.len/mn),1,6),Ne=Je(S,2,o.len-1),Ce=Je(o.len/Ae*(F+.5),Ne/2+.3,o.len-Ne/2-.3),X=Ce-Ne/2,H=Ce+Ne/2,ee=e+Q*Ut+.25,he=.14,Ie=.95;if(k.push({s0:Ce-.5,s1:Ce+.5,y0:ee+he,y1:Math.min(ee+he+2,b-yt),depth:.25,back:D}),s){for(const[tt,je]of f0($.box,o,X,H,ee,Y,Ie,j,ce))P(tt,je,"fine");P(o.at(X,ee+he+Ie+.04,Y),o.at(H,ee+he+Ie+.04,Y),"side"),P(o.at(X,ee-.02,Y+.02),o.at(H,ee-.02,Y+.02),"side")}else{le(o,Ce-.5,Ce+.5,ee+he,ee+he+2,D,nt,1,Ee.opening),Xe(o.at(X,ee+he,0),o.at(H,ee+he,0),o.at(H,ee+he,Y),o.at(X,ee+he,Y),kt,j,0,Ee.timber),Xe(o.at(X,ee,0),o.at(H,ee,0),o.at(H,ee,Y),o.at(X,ee,Y),[0,-1,0],ce,1,Ee.timber),le(o,X,H,ee,ee+he+Ie,j,Y);for(const tt of[X,H]){const je=tt===X?[-1,1]:[1,-1],fe=ko(o.at(je[0],0,0),o.at(0,0,0));Xe(o.at(tt,ee,0),o.at(tt,ee,Y),o.at(tt,ee+he+Ie,Y),o.at(tt,ee+he+Ie,0),fe,ce,o.sh,Ee.timber),it(o.at(tt+je[1]*.25,ee,0),o.at(tt+je[1]*.25,ee,Y*.9),o.at(tt+je[1]*.25,ee-.75,0),fe,ce,1,Ee.timber)}P(o.at(X,ee+he+Ie,Y),o.at(H,ee+he+Ie,Y),"corner"),P(o.at(X,ee,Y),o.at(H,ee,Y),"corner"),P(o.at(X,ee,Y),o.at(X,ee+he+Ie,Y),"corner"),P(o.at(H,ee,Y),o.at(H,ee+he+Ie,Y),"corner")}ae.push({f:Q,k:F}),M.includes("balcony")||M.push("balcony")};if(d==="insula"&&o.len>=4.5){const F=zt(((t.seed??1)>>>0^762304)>>>0),Q=i()<(t.shops?.5:.34),S=t.shops&&F()<.6,Y=Je(Math.floor(o.len/mn),1,6);let Ae=0,Ne=1;const Ce=t.balcony==="big";if(Ce&&ge(Math.floor((Y-1)/2),h>=4?2:1,Math.min(5,o.len-1.2),1.3),Q||S){const X=Q?i:F;Ae=Math.floor(X()*Y),Ne=h>=4&&X()<.4?2:1;const H=2.2+X()*1.2;Ce||ge(Ae,Ne,H)}if((Q||S)&&t.shops&&h>=3&&Y>=4&&F()<.65){const X=(Ae+2+Math.floor(F()*(Y-3)))%Y,H=Ne===1?2:1,ee=2+F()*.8;!Ce&&Math.abs(X-Ae)>=2&&ge(X,H,ee)}}me(o,24,ae,k),h>=2&&J(o,0,o.len,te,L,z,s?k:[])}else if(d==="domus"){if(h>=2)for(const k of o.len>8?[.25,.75]:[.3])Pe(o,o.len*k-.28,o.len*k+.28,b-2,b-1.35,ne)}else if(h>=2){const k=Je(Math.floor(o.len/2.6),1,6);for(let te=0;te<k;te++)Pe(o,o.len/k*(te+.5)-.14,o.len/k*(te+.5)+.14,b-1.75,b-.9,ne)}};for(let o=0;o<u;o++){const x=et(o);if(x.len<.05)continue;if(v.has(o)){const C=t.lower?.[o];if(C===void 0||!(C<h)||d==="warehouse"||!s){le(x,0,x.len,y,b,W,0,0);continue}const I=e+C*Ut;le(x,0,x.len,y,I,W,0,0),Be(x);const L=[];x.len>=3&&d!=="domus"&&me(x,8,null,L,Math.max(1,C),!0),L.length?J(x,0,x.len,I,b-yt,W,L):le(x,0,x.len,I,b-yt,W),P(x.at(0,I+.02,.02),x.at(x.len,I+.02,.02),"side");continue}if(o===l&&x.len>2.2&&!t.monument){Ot(x);continue}Be(x);const w=[],R=se;if(d==="insula"&&x.len>=3?me(x,10,null,w,1,!0):d==="shop"&&x.len>=3&&h>=2?me(x,4,null,w,1,!0):d==="domus"&&x.len>=5&&h>=2&&x.len<40&&me(x,Je(Math.floor(x.len/4),2,5),null,w,1,!0),s&&w.length?(le(x,0,x.len,y,e+Ut,W),J(x,0,x.len,e+Ut,b-yt,W,w)):le(x,0,x.len,y,b-yt,W),d!=="insula"){if(t.monument&&x.len>=6){const C=Je(Math.floor(x.len/5.5),1,60),I=b-e>13?[.32,.68]:[.5];for(const L of I){const N=e+(b-yt-e)*L-1.8,k=N+3.4;for(let te=0;te<C;te++){const ae=x.len/C*(te+.5);if(le(x,ae-.9,ae+.9,N,k,D,nt,x.sh,Ee.opening),s)for(const[ge,F]of[[[ae-.9,N],[ae-.9,k]],[[ae+.9,N],[ae+.9,k]],[[ae-.9,k],[ae,k+.5]],[[ae,k+.5],[ae+.9,k]]])P(x.at(ge[0],ge[1],nt+.01),x.at(F[0],F[1],nt+.01),"frame");else it(x.at(ae-.9,k,nt),x.at(ae+.9,k,nt),x.at(ae,k+.6,nt),x.out,D,1,Ee.opening)}}}else if(d==="warehouse"&&x.len>=5){const C=Je(Math.floor(x.len/3.2),1,4);for(let I=0;I<C;I++)Pe(x,x.len/C*(I+.5)-.14,x.len/C*(I+.5)+.14,b-1.75,b-.9,ne)}else if(se===R&&x.len>=3){const C=Je(Math.floor(x.len/3.6),1,8),I=b-yt-.25;for(let L=0;L<C;L++){const N=x.len/C*(L+.5);if(!(x.len>=7&&Math.abs(N-x.len/2)<1.2)&&(Pe(x,N-.26,N+.26,I-.62,I,ne),s))for(const[k,te]of[[[N-.26,I-.62],[N+.26,I-.62]],[[N-.26,I],[N+.26,I]]])P(x.at(k[0],k[1],nt+.01),x.at(te[0],te[1],nt+.01),"fine")}if(x.len>=7){const L=Math.min(2.1,I-.8-e);if(L>1.6&&(le(x,x.len/2-.55,x.len/2+.55,e,e+L,D,nt,x.sh,Ee.opening),s)){const N=[x.at(x.len/2-.55,e,nt+.01),x.at(x.len/2-.55,e+L,nt+.01),x.at(x.len/2+.55,e+L,nt+.01),x.at(x.len/2+.55,e,nt+.01)];for(let k=0;k<3;k++)P(N[k],N[k+1],"frame")}}}}}const Dt=m[l],Wo=m[(l+1)%u],Yo=Math.hypot(Wo[0]-Dt[0],Wo[1]-Dt[1]);if(Yo<.05)return Zn();const At=[(Wo[0]-Dt[0])/Yo,(Wo[1]-Dt[1])/Yo];let Mt=[-At[1],At[0]];(g-Dt[0])*Mt[0]+(c-Dt[1])*Mt[1]<0&&(Mt=[-Mt[0],-Mt[1]]);let qt=1/0,Wt=-1/0,dt=1/0,mt=-1/0;for(const o of m){const x=o[0]*At[0]+o[1]*At[1],w=o[0]*Mt[0]+o[1]*Mt[1];qt=Math.min(qt,x),Wt=Math.max(Wt,x),dt=Math.min(dt,w),mt=Math.max(mt,w)}let ze=(o,x,w)=>[o*At[0]+x*Mt[0],w,o*At[1]+x*Mt[1]],St=Wt-qt,xt=mt-dt;const Ys=new Set(t.tight??[]),en=new Set(t.pins??[]),ea=new Set,ho=m.map((o,x)=>{const w=m[(x+1)%u],R=Math.hypot(w[0]-o[0],w[1]-o[1])||1,C=Math.abs(((w[0]-o[0])*At[0]+(w[1]-o[1])*At[1])/R);return{exp:v.has(x)?!1:x===l?"eave":"side",kind:x===l?"street":C>.7?"back":"side",tight:Ys.has(x),len:R}}),tn=o=>Math.hypot(m[(o+1)%u][0]-m[o][0],m[(o+1)%u][1]-m[o][1]);let Xt=u===4?[0,1,2,3]:null;if(u===5){const o=[0,1,2,3,4].filter(x=>tn(x)<1.2);if(o.length===1){const x=o[0],w=C=>{const I=m[(C+4)%5],L=m[C],N=m[(C+1)%5];return Math.abs((L[0]-I[0])*(N[1]-I[1])-(L[1]-I[1])*(N[0]-I[0]))/2},R=w(x)<=w((x+1)%5)?x:(x+1)%5;w(R)<.6&&(Xt=[0,1,2,3,4].filter(C=>C!==R))}}const Jt=Xt?Xt.map(o=>m[o]):null,on=Xt?Xt.map((o,x)=>{const w=Xt[(x+1)%4];let R=o,C=-1;for(let I=o;I!==w;I=(I+1)%u)tn(I)>C&&(C=tn(I),R=I);return R}):null,Bn=o=>{const x=Jt[(o+3)%4],w=Jt[o],R=Jt[(o+1)%4];return(w[0]-x[0])*(R[1]-w[1])-(w[1]-x[1])*(R[0]-w[0])},ta=o=>{const x=Jt[(o+3)%4],w=Jt[o],R=Jt[(o+1)%4],C=Math.hypot(w[0]-x[0],w[1]-x[1])*Math.hypot(R[0]-w[0],R[1]-w[1])||1;return Math.abs(((w[0]-x[0])*(R[0]-w[0])+(w[1]-x[1])*(R[1]-w[1]))/C)<.21},nn=on?on.indexOf(l):-1,Un=!!Jt&&nn>=0&&[0,1,2,3].every(o=>Bn(o)*Bn(0)>1e-6&&ta(o));let Ct={ua:!1,ub:!1,va:ho[l].exp,vb:!1};if(Un){const o=[0,1,2,3].map(R=>Jt[(nn+R)%4]),x=(R,C)=>Math.hypot(C[0]-R[0],C[1]-R[1]);St=(x(o[0],o[1])+x(o[3],o[2]))/2,xt=(x(o[0],o[3])+x(o[1],o[2]))/2,qt=0,Wt=St,dt=0,mt=xt,ze=(R,C,I)=>{const L=R/St,N=C/xt;return[(1-L)*(1-N)*o[0][0]+L*(1-N)*o[1][0]+L*N*o[2][0]+(1-L)*N*o[3][0],I,(1-L)*(1-N)*o[0][1]+L*(1-N)*o[1][1]+L*N*o[2][1]+(1-L)*N*o[3][1]]};const w=R=>{const C=(nn+R)%4,I=on[C];return ho[I].tight||en.has(Xt[C])||en.has(Xt[(C+1)%4])?!1:ho[I].exp};Ct={va:w(0),ub:w(1),vb:w(2),ua:w(3)}}const xo=o=>o?pn:0,Gn={ua:[-At[0],0,-At[1]],ub:[At[0],0,At[1]],va:[-Mt[0],0,-Mt[1]],vb:[Mt[0],0,Mt[1]]},Vn=(o,x,w,R)=>{const C=F=>x.some(Q=>Q.kind===F);R==="cross"&&x.filter(F=>F.kind==="side").length<2&&(R="gable"),R==="gable"&&!C("back")&&(R=x.some(F=>F.kind==="side"&&F.exp)?"hip":"lean"),(R==="gable"||R==="cross")&&o.some((Q,S)=>{const Y=x[S],Ae=o[(S+1)%o.length];return(R==="cross"?Y.kind!=="side":Y.kind==="side")&&Math.hypot(Ae[0]-Q[0],Ae[1]-Q[1])>(R==="cross"?7:5.5)})&&(R="hip");const I=F=>R==="cross"?F.kind==="side":F.kind==="street"||R!=="lean"&&F.kind==="back"||R==="hip"&&F.kind==="side"&&(!!F.exp||F.len>8),L=o===m?en:ea,N=o.length,k=Math.sign(o.reduce((F,Q,S)=>F+Q[0]*o[(S+1)%N][1]-o[(S+1)%N][0]*Q[1],0))||1,te=F=>{const Q=o[F],S=o[(F+1)%N],Y=Math.hypot(S[0]-Q[0],S[1]-Q[1]);return Y>=.05&&(!x[F].exp||x[F].tight)?{a:Q,n:[-(S[1]-Q[1])/Y*k,(S[0]-Q[0])/Y*k]}:null},ae=F=>{const Q=o[(F+N-1)%N],S=o[F],Y=o[(F+1)%N];return((S[0]-Q[0])*(Y[1]-S[1])-(S[1]-Q[1])*(Y[0]-S[0]))*k>-1e-9},ge=F=>o.findIndex(Q=>Math.abs(Q[0]-F[0])<.001&&Math.abs(Q[1]-F[1])<.001);for(const F of h0(o)){const Q=F.src.map(H=>H<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:I(x[H]),over:!x[H].exp||x[H].tight?m0:I(x[H])?pn:p0,exp:x[H].exp});if(!Q.some(H=>H.eave)){let H=-1,ee=0;F.pts.forEach((he,Ie)=>{const tt=F.pts[(Ie+1)%F.pts.length],je=Math.hypot(tt[0]-he[0],tt[1]-he[1]);!Q[Ie].cut&&je>ee&&(ee=je,H=Ie)}),H<0&&(H=0),Q[H].eave=!0,Q[H].over=Q[H].exp&&!(F.src[H]>=0&&x[F.src[H]].tight)?pn:0}const S=new Set,Y=[];F.pts.forEach((H,ee)=>{const he=ge(H);if(!(he<0)&&(L.has(he)&&S.add(ee),!!ae(he)))for(const Ie of[(he+N-1)%N,he]){const tt=te(Ie);tt&&!F.src.includes(Ie)&&Y.push({...tt,edge:F.pts.length})}}),Q.push({eave:!1,over:0,exp:!1,cut:!0});const Ae=u0(F.pts,Q,S.size?S:null,Y),Ce=Ae.eaves.length===1?Math.min(A*.85,2.4/Math.max(Ae.maxD,.1)):Math.min(A,k0/Math.max(Ae.maxD,.1)),X=H=>[H.x,w+Ce*H.d,H.z];Ae.faces.forEach((H,ee)=>{const he=ee%2?O:Z,Ie=H.ring.length,tt=H.ring.reduce((Oe,ct)=>ct.d>Oe.d?ct:Oe,H.ring[0]),je=X(tt),fe=Oe=>Oe[0]==="P"&&H.group.includes(+Oe.slice(1));let Fe=null,Ke=0;for(let Oe=0;Oe<Ie;Oe++){const ct=H.ring[Oe],Yt=H.ring[(Oe+1)%Ie],ot=Math.hypot(Yt.x-ct.x,Yt.z-ct.z);fe(ct.label)&&ot>Ke&&(Ke=ot,Fe=[X(ct),X(Yt)])}if(!Fe){const Oe=F.pts[H.edge],ct=F.pts[(H.edge+1)%F.pts.length];Fe=[[Oe[0],w,Oe[1]],[ct[0],w,ct[1]]]}const lt=Uo(Fe[0],Fe[1],je),ht=Math.max(tt.d,.1),Et=Oe=>he.eave.clone().lerp(he.ridge,Je(Oe.d/ht,0,1)),gt=H.ring.map(X),oo=H.ring.map(Et),wo=gt.map(Oe=>lt.uv(Oe));for(let Oe=1;Oe<Ie-1;Oe++)it(gt[0],gt[Oe],gt[Oe+1],kt,[oo[0],oo[Oe],oo[Oe+1]],0,Ee.roof,[wo[0],wo[Oe],wo[Oe+1]]);for(let Oe=0;Oe<Ie;Oe++){const ct=H.ring[Oe],Yt=H.ring[(Oe+1)%Ie],ot=gt[Oe],rt=gt[(Oe+1)%Ie];if(!(Math.hypot(Yt.x-ct.x,Yt.z-ct.z)<.02)){if(ct.label[0]==="P"){const vt=Q[+ct.label.slice(1)];if(!vt.exp){s&&!vt.cut&&!fe(ct.label)&&!vt.eave&&Math.abs(ot[1]-rt[1])>.3&&P(ot,rt,"ridge");continue}if(fe(ct.label))we(ot,rt,je,vt.exp,he);else if(!vt.eave)if(_e(ot,rt),s){const jt=(ot[0]+rt[0])/2-je[0],Mo=(ot[2]+rt[2])/2-je[2];let Bt=rt[2]-ot[2],uo=-(rt[0]-ot[0]);const sa=Math.hypot(Bt,uo)||1;Bt*jt+uo*Mo<0&&(Bt=-Bt,uo=-uo);const Oo=jo*1.05/sa;P([ot[0]+Bt*Oo,ot[1]-.03,ot[2]+uo*Oo],[rt[0]+Bt*Oo,rt[1]-.03,rt[2]+uo*Oo],"side")}else P(ot,rt,"side")}else if(+ct.label.slice(1)>H.edge){const vt=Math.abs(ot[1]-rt[1])<.05,jt=s&&vt?un*.8:0;P([ot[0],ot[1]+jt,ot[2]],[rt[0],rt[1]+jt,rt[2]],"ridge"),_e(ot,rt,vt?un:jo)}}}}),F.pts.forEach((H,ee)=>{if(Q[ee].eave)return;const he=F.pts[(ee+1)%F.pts.length],Ie=d0(F.pts,ee,Ae),tt=[he[1]-H[1],0,-(he[0]-H[0])],je=Q[ee].cut?K:W;for(let fe=0;fe<Ie.length-1;fe++){const Fe=Ie[fe],Ke=Ie[fe+1],lt=[H[0]+(he[0]-H[0])*Fe.t,w-.06,H[1]+(he[1]-H[1])*Fe.t],ht=[H[0]+(he[0]-H[0])*Ke.t,w-.06,H[1]+(he[1]-H[1])*Ke.t];(Fe.d>1e-4||Ke.d>1e-4)&&(it(lt,ht,[lt[0],w+Ce*Fe.d,lt[2]],tt,je,0),it(ht,[ht[0],w+Ce*Ke.d,ht[2]],[lt[0],w+Ce*Fe.d,lt[2]],tt,je,0))}})}},oa=(o,x,w,R,C,I)=>{const L=C/2,N=[[-L,-L],[L,-L],[L,L],[-L,L]];for(let k=0;k<4;k++){const[te,ae]=[N[k],N[(k+1)%4]],ge=ko(ze(o+(te[0]+ae[0])/2,x+(te[1]+ae[1])/2,0),ze(o,x,0));Xe(ze(o+te[0],x+te[1],w),ze(o+ae[0],x+ae[1],w),ze(o+ae[0],x+ae[1],R),ze(o+te[0],x+te[1],R),ge,I,.25),s&&P(ze(o+te[0]*1.04,x+te[1]*1.04,w),ze(o+te[0]*1.04,x+te[1]*1.04,R-.3),"fine")}},na=(o,x,w,R)=>{const C=R>w*3.2;i(),i();const I=zt(Math.floor(Math.abs(o)*977+Math.abs(x)*131+w*7919)+17),L=I()*6.283,N=C?R:2*w,k=ze(o,x,e-.05);$t($[C?"smallTree":I()<.5?"bushA":"bushB"],k,[Math.cos(L)*N,0,Math.sin(L)*N],[0,R,0],[-Math.sin(L)*N,0,Math.cos(L)*N],{r:1,g:1,b:1})},sn=(o,x,w,R,C,I)=>{const L={ua:w.ua-(R.ua?C:0),ub:w.ub+(R.ub?C:0),va:w.va-(R.va?C:0),vb:w.vb+(R.vb?C:0)},N={ua:R.ua?L.ua:(o.ua+w.ua)/2,ub:R.ub?L.ub:(o.ub+w.ub)/2,va:R.va?L.va:(o.va+w.va)/2,vb:R.vb?L.vb:(o.vb+w.vb)/2},k={ua:w.ua+.25,ub:w.ub-.25,va:w.va+.25,vb:w.vb-.25},te=Math.min(N.ua-o.ua,o.ub-N.ub,N.va-o.va,o.vb-N.vb),ae=Je(A*te,.35,2.4),ge=ae/Math.max(te,.1),F=b+ae,Q=Math.max(k.ua-N.ua,N.ub-k.ub,k.va-N.va,N.vb-k.vb),S=Math.max(F-A*Q,b-.5),Y=fe=>[[fe.ua,fe.va],[fe.ub,fe.va],[fe.ub,fe.vb],[fe.ua,fe.vb]],Ae=["va","ub","vb","ua"],Ne=Y(N),Ce=Y(k),X=Y(o),H=Y(L),ee=Y(w),he=Ne.map(([fe,Fe])=>ze(fe,Fe,F)),Ie=Ce.map(([fe,Fe])=>ze(fe,Fe,S)),tt=ze((w.ua+w.ub)/2,(w.va+w.vb)/2,0);for(let fe=0;fe<4;fe++){const Fe=(fe+1)%4,Ke=Ae[fe],lt=x[Ke],ht=rt=>{const[vt,jt]=X[rt];return ze(vt+(vt===o.ua?-xo(x.ua):xo(x.ub)),jt+(jt===o.va?-xo(x.va):xo(x.vb)),b-ge*xo(lt))},Et=ht(fe),gt=ht(Fe);T(Et,gt,he[Fe],he[fe],fe%2?O:Z),T(Ie[Fe],Ie[fe],he[fe],he[Fe],fe%2?Z:O),P(he[fe],he[Fe],"ridge"),we(Et,gt,he[fe],lt,fe%2?O:Z),we(Ie[Fe],Ie[fe],he[fe],"side",fe%2?Z:O),_e(he[fe],he[Fe],un),_e(Et,he[fe]);const oo=Math.abs((Ke[0]==="u",L[Ke]-N[Ke])),wo=Math.abs(k[Ke]-N[Ke])||1,Oe=F-(F-S)*Je(oo/wo,0,1),ct=ze(H[fe][0],H[fe][1],y),Yt=ze(H[Fe][0],H[Fe][1],y),ot=ko(tt,ze((H[fe][0]+H[Fe][0])/2,(H[fe][1]+H[Fe][1])/2,0));if(Xe(ct,Yt,ze(H[Fe][0],H[Fe][1],Oe),ze(H[fe][0],H[fe][1],Oe),ot,R[Ke]?I.walk??I.wall:I.wall,R[Ke]?.9:.5),R[Ke]){const rt=Math.hypot(ee[Fe][0]-ee[fe][0],ee[Fe][1]-ee[fe][1]),vt=Je(Math.round(rt/I.spacing),1,I.maxGaps),jt=R[Ae[Fe]]?vt-1:vt;for(let Mo=0;Mo<=jt;Mo++){const Bt=Mo/vt;oa(ee[fe][0]+(ee[Fe][0]-ee[fe][0])*Bt,ee[fe][1]+(ee[Fe][1]-ee[fe][1])*Bt,e,S-.04,I.colSize,ve)}}}Xe(ze(L.ua,L.va,e+.04),ze(L.ub,L.va,e+.04),ze(L.ub,L.vb,e+.04),ze(L.ua,L.vb,e+.04),kt,I.floor,.35);const je=I.inset;if(I.fill&&I.garden){const fe=(w.ua+w.ub)/2,Fe=(w.va+w.vb)/2,Ke=[[w.ua+je,w.va+je],[w.ub-je,w.va+je],[w.ub-je,w.vb-je],[w.ua+je,w.vb-je]],lt=Ke.map(([Et,gt])=>ze(Et,gt,e+.1)),ht=Ke.map(([Et,gt])=>[Et-fe,gt-Fe]);it(lt[0],lt[1],lt[2],kt,I.fill,.15,Ee.garden,[ht[0],ht[1],ht[2]]),it(lt[0],lt[2],lt[3],kt,I.fill,.15,Ee.garden,[ht[0],ht[2],ht[3]])}else I.fill&&Xe(ze(w.ua+je,w.va+je,e+.1),ze(w.ub-je,w.va+je,e+.1),ze(w.ub-je,w.vb-je,e+.1),ze(w.ua+je,w.vb-je,e+.1),kt,I.fill,.15);if(I.shrubs){i();const fe=w.ub-w.ua,Fe=w.vb-w.va;for(let Ke=0;Ke<I.shrubs;Ke++){const lt=Math.min(.9+i()*.6,Math.min(fe,Fe)*.4),ht=Ke===0?(b-e)*(.85+i()*.4)*(I.tall?1.7:1):lt*(2+i())*(I.tall?1.3:1),Et=I.shrubs>4,gt=w.ua+fe*(Et?.12+.76*i():.3+.4*i()),oo=w.va+Fe*(Et?.12+.76*i():.28+.44*(I.shrubs>1?Ke/(I.shrubs-1):.5));(s||Ke<2)&&na(gt,oo,lt,ht)}}},an=new Me(Ko),rn=z.clone().multiplyScalar(.93),Qn=(o,x)=>{const w=o.ub-o.ua,R=o.vb-o.va,C=Je(Math.min(w,R)*.3,2,3.4),I=w>=R?C*1.3:C,L=w>=R?C:C*1.3,N=(o.ua+o.ub)/2,k=(o.va+o.vb)/2;sn(o,x,{ua:N-I/2,ub:N+I/2,va:k-L/2,vb:k+L/2},{},0,{wall:rn,floor:an,fill:new Me(Ca),inset:.45,shrubs:0}),M.push("atrium")},ln=(o,x)=>{const w=Math.min(o.ub-o.ua,o.vb-o.va),R=t.court==="peristyle"&&w>=16,C=R?Je(w*.16,3,3.8):t.court==="peristyle"?Je(w*.3,2.2,4.2):Je(w*.28,2.4,4.2),I=Je(C-1.3,1,R?2.3:1.9),L=Math.max(0,(o.ub-o.ua-2*C)*(o.vb-o.va-2*C));sn(o,x,{ua:o.ua+C,ub:o.ub-C,va:o.va+C,vb:o.vb-C},{ua:!0,ub:!0,va:!0,vb:!0},I,{wall:rn,walk:z.clone().multiplyScalar(.78),floor:an,fill:new Me(Gs),garden:!0,inset:.35,shrubs:R?Je(Math.round(3+L/22),4,10):t.court==="peristyle"?Je(Math.round(2+L/22),4,7):4,spacing:R?2.4:2.6,maxGaps:R?9:t.court==="peristyle"?12:4,colSize:R?.48:.42,tall:t.court==="peristyle"}),M.push("peristyle")},Co={ua:qt,ub:Wt,va:dt,vb:mt},Kn=ho.some(o=>o.kind==="side"&&o.exp),No=Un&&f.area>=.8*St*xt;if(d==="domus"){const o=Math.min(St,xt);if(t.court==="peristyle"&&No&&o>=8)ln(Co,Ct);else if(o<7.5||!No)Vn(m,ho,b,t.roof==="lean"&&xt<=10?"lean":Kn&&t.roof==="hip"?"hip":"gable");else if(xt>=17&&St>=8){const x=dt+Je(St,7.5,xt*.45);Qn({ua:qt,ub:Wt,va:dt,vb:x},{...Ct,vb:!1}),ln({ua:qt,ub:Wt,va:x,vb:mt},{...Ct,va:!1})}else xt>=11&&o>=8.5?ln(Co,Ct):Qn(Co,Ct)}else if(d==="insula"&&No&&f.area>b0&&Math.min(St,xt)>=11){const o=Je(Math.min(St,xt)*.27,3,5);sn(Co,Ct,{ua:qt+o,ub:Wt-o,va:dt+o,vb:mt-o},{vb:!0},Math.min(1.6,o-1.4),{wall:rn,floor:an,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),M.push("court")}else{let o=m,x=ho,w=St;if(d==="insula"&&St>=9.5&&i()<.14&&No){const C=i()<.5,I=St*(.3+i()*.12),L=b-.85,N=C?qt+I:Wt-I,k=C?{ua:qt,ub:N,va:dt,vb:mt}:{ua:N,ub:Wt,va:dt,vb:mt};Xe(ze(k.ua,k.va,L),ze(k.ub,k.va,L),ze(k.ub,k.vb,L),ze(k.ua,k.vb,L),kt,new Me(Wa),.2),Xe(ze(N,dt,L),ze(N,mt,L),ze(N,mt,b),ze(N,dt,b),C?Gn.ua:Gn.ub,W,0);for(const F of["va","vb",C?"ua":"ub"]){if(!Ct[F])continue;const[Q,S]=F==="va"?[ze(k.ua,dt,b),ze(k.ub,dt,b)]:F==="vb"?[ze(k.ua,mt,b),ze(k.ub,mt,b)]:[ze(k[F],dt,b),ze(k[F],mt,b)];P(Q,S,Ct[F])}const te=C?{ua:N,ub:Wt,va:dt,vb:mt}:{ua:qt,ub:N,va:dt,vb:mt},ae=C?{...Ct,ua:"side"}:{...Ct,ub:"side"},ge=(F,Q)=>{const S=ze(F,Q,0);return[S[0],S[2]]};o=[ge(te.ua,te.va),ge(te.ub,te.va),ge(te.ub,te.vb),ge(te.ua,te.vb)],x=[{exp:ae.va,kind:"street"},{exp:ae.ub,kind:"side"},{exp:ae.vb,kind:"back"},{exp:ae.ua,kind:"side"}],w=te.ub-te.ua,M.push("terrace")}const R=t.roof==="lean"&&xt<=10&&!M.includes("terrace")?"lean":d==="warehouse"?w>=xt?"gable":"cross":t.roof==="hip"&&Kn?"hip":t.roof==="hip"&&xt>w*1.3&&i()<.5?"cross":"gable";Vn(o,x,b,R)}for(let o=0;o<u;o++){const x=v.has(o),w=v.has((o+u-1)%u);if(x&&w||(x||w)&&!s)continue;const R=m[o];Ze.push([R[0],e,R[1],R[0],b-yt,R[1],x||w?"side":"corner"])}return Zn();function Zn(){return{positions:new Float32Array(ye),normals:new Float32Array(Te),colors:new Float32Array(be),heights:new Float32Array(De),shades:new Float32Array(qe),mats:new Float32Array(Ve),ruvs:new Float32Array(st),pieces:$,windows:se,shutters:Re,fittings:Ge,sills:Qe,leaves:ut,edges:Ze,triangles:B,type:d,openings:oe,features:M}}}const T0=`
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
}`,_0=`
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
}`;function I0(t,e){const n=t instanceof Float32Array?t:Float32Array.from(t.flat()),i=Math.floor(n.length/7),a=new aa;a.setAttribute("position",new He(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),a.setIndex([0,1,2,0,2,3]);const s=new ra(n,7);return a.setAttribute("aStart",new cn(s,3,0)),a.setAttribute("aEnd",new cn(s,3,3)),a.setAttribute("aWeight",new cn(s,1,6)),e&&a.setAttribute("aHid",new $s(e,1)),a.instanceCount=i,a}function Go(t,e=co(),n={}){const i=new Po({uniforms:{...e,uInk:{value:new Me(Nt)},uOpacity:{value:n.opacity??.85},uDepthBias:{value:n.depthBias??.003}},vertexShader:T0,fragmentShader:_0,transparent:!0,depthTest:!0,depthWrite:!1,side:Ro});n.hids&&(i.defines={HIDE_NEAR:""});const a=new Vt(I0(t,n.hids),i);return a.frustumCulled=!1,a.renderOrder=2,a}const F0=14;function R0(){const t=[],e=[],n=[],i=[],a=[];let s=0;const p=(l,g,c,d,v,h)=>{const y=[g[0]-l[0],g[1]-l[1],g[2]-l[2]],b=[c[0]-l[0],c[1]-l[1],c[2]-l[2]];let z=[y[1]*b[2]-y[2]*b[1],y[2]*b[0]-y[0]*b[2],y[0]*b[1]-y[1]*b[0]];z[0]*h[0]+z[1]*h[1]+z[2]*h[2]<0&&([g,c]=[c,g],z=z.map(q=>-q));const E=Math.hypot(...z)||1;for(const q of[l,g,c])t.push(...q),e.push(z[0]/E,z[1]/E,z[2]/E),n.push(d.r,d.g,d.b),i.push(q[1]*F0),a.push(v);s++};return{tri:p,band:(l,g,c,d)=>{const v=l.length;for(let h=0;h<v;h++){const y=(h+1)%v,b=[(l[h][0]+g[y][0])/2,0,(l[h][2]+g[y][2])/2];p(l[h],l[y],g[y],c,d,b),p(l[h],g[y],g[h],c,d,b)}},ring:(l,g,c,d,v,h)=>Array.from({length:l},(y,b)=>{const z=d+b/l*Math.PI*2,E=g*(1+(h()-.5)*v);return[Math.cos(z)*E,c,Math.sin(z)*E]}),fan:(l,g,c,d)=>{const v=l.length;for(let h=0;h<v;h++)p(l[h],l[(h+1)%v],g,c,d,[g[0]-l[h][0],g[1]-l[h][1],g[2]-l[h][2]])},finish:()=>{const l=new Kt;return l.setAttribute("position",new He(new Float32Array(t),3)),l.setAttribute("normal",new He(new Float32Array(e),3)),l.setAttribute("color",new He(new Float32Array(n),3)),l.setAttribute("height",new He(new Float32Array(i),1)),l.setAttribute("vid",new He(new Float32Array(a),1)),{geometry:l,triangles:s}},count:()=>s}}function P0(t,e,n){const i=zt(1e3+n*77+(e==="pine"?0:500)),a=new Me(_n[n%_n.length]),s=a.clone().multiplyScalar(1.08),p=new Me(On);if(e==="pine"){const r=[.34,.42,.29][n%3],f=[.74,.7,.8][n%3],m=t.ring(5,.035,0,0,0,i),u=t.ring(5,.022,f,0,0,i);t.band(m,u,p,n);const l=t.ring(8,r*.55,f+.01,.2,.25,i),g=t.ring(8,r,f+.07,.2,.3,i),c=t.ring(8,r*.62,f+.12+n*.01,.2,.25,i);t.fan(l,[0,f-.03,0],a,n),t.band(l,g,a,n),t.band(g,c,s,n),t.fan(c,[0,f+.15+n*.01,0],s,n)}else{const r=[.07,.085,.06][n%3],f=[.5,.85,1,.7,.3],m=[.03,.2,.45,.72,.9],u=f.map((l,g)=>t.ring(6,r*l*(1+(n-1)*.06),m[g],g*.3+n,.18,i));t.fan(u[0],[0,0,0],p,n);for(let l=0;l<u.length-1;l++)t.band(u[l],u[l+1],l<1?p:a,n);t.fan(u[u.length-1],[0,1,0],s,n)}}function L0(t,e){const n=R0(),i=Number.isInteger(e)?[e]:[0,1,2];for(const p of i)P0(n,t,p);const{geometry:a,triangles:s}=n.finish();return i.length===1&&a.deleteAttribute("vid"),{geometry:a,triangles:s/i.length}}function q0(t,e=co()){const n=Io(e),i=[];let a=0;for(const[s,p]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const r=t.filter(h=>(h.species==="cypress"?"cypress":"pine")===s&&(h.variant??0)%3===p);if(!r.length)continue;const{geometry:f,triangles:m}=L0(s,p),u=new Hs(f,n,r.length),l=new eo,g=new ia,c=new Ft,d=new Ft,v=new Ft(0,1,0);r.forEach((h,y)=>{const b=Math.max(1,h.height_m||10);g.setFromAxisAngle(v,h.rot??y*2.399963),l.compose(d.set(h.x,h.y,h.z),g,c.set(b,b,b)),u.setMatrixAt(y,l)}),u.instanceMatrix.needsUpdate=!0,u.frustumCulled=!1,u.name=`trees-${s}-${p}`,i.push(u),a+=m*r.length}return{meshes:i,triangles:a}}const pt={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},Fo={pine:0,cypress:1,bush:2,bark:3},W0=`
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
}`,C0=`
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
}`;function N0(t=co(),e=.17){const n=Da.flat().map(i=>new Me(i));return new Po({uniforms:{...t,uRamp:{value:n},uInk:{value:new Me(ja)},uPaper:{value:new Me(Jo)}},defines:{PUSH:e.toFixed(3)},vertexShader:W0,fragmentShader:C0,side:Ro,transparent:!0,depthWrite:!0,depthTest:!0})}const bt=(t,e,n=1)=>[t[0]+e[0]*n,t[1]+e[1]*n,t[2]+e[2]*n],Hn=(t,e,n)=>t.map((i,a)=>i+(e[a]-i)*n),lo=t=>{const e=Math.hypot(...t)||1;return t.map(n=>n/e)};function $n(t,e){return n=>{let i=0;for(const{c:a,r:s}of t){const p=Math.hypot((n[0]-a[0])/s[0],(n[1]-a[1])/s[1],(n[2]-a[2])/s[2]);i+=Math.exp(-(p-1)*Math.min(s[0],s[1],s[2])/e)}return-Math.log(Math.max(i,1e-300))*e}}function gn(t,e,n,i){let a=0,s=i;if(t(bt(e,n,s))<0)return bt(e,n,s);const p=24;for(let r=p-1;r>=0;r--){const f=i*r/p;if(t(bt(e,n,f))<0){a=f;break}s=f}for(let r=0;r<10;r++){const f=(a+s)/2;t(bt(e,n,f))<0?a=f:s=f}return bt(e,n,(a+s)/2)}const bs=(t,e,n=.004)=>lo([0,1,2].map(i=>{const a=[...e],s=[...e];return a[i]+=n,s[i]-=n,t(a)-t(s)}));function Dn(){const t=Object.fromEntries(Object.values(pt).map(r=>[r,{pos:[],nor:[],card:[],tone:[],idx:[]}])),e=(r,f,m,u,l)=>(r.pos.push(...f),r.nor.push(...m),r.card.push(...u),r.tone.push(...l),r.pos.length/3-1);return{card:(r,f,m,u,l,g,c)=>{const d=t[r],v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([h,y])=>e(d,f,m,[h,y,u,r],[l,g,c]));d.idx.push(v[0],v[1],v[2],v[0],v[2],v[3])},limb:(r,f,m)=>{for(const u of[pt.limbInk,pt.limb]){const l=t[u];let g=0,c=null;r.forEach(({p:d,r:v},h)=>{h&&(g+=Math.hypot(...bt(d,r[h-1].p,-1)));const y=lo(bt(r[Math.min(h+1,r.length-1)].p,r[Math.max(h-1,0)].p,-1)),b=[-1,1].map(z=>e(l,d,y,[z,g*40,v,u],[f,m,Fo.bark]));c&&l.idx.push(c[0],c[1],b[1],c[0],b[1],b[0]),c=b})}},twig:(r,f)=>{const m=t[pt.twig];let u=null;r.forEach(({p:l,r:g},c)=>{const d=lo(bt(r[Math.min(c+1,r.length-1)].p,r[Math.max(c-1,0)].p,-1)),v=[-1,1].map(h=>e(m,l,d,[h,0,g,pt.twig],[1-c/(r.length-1),f,Fo.bark]));u&&m.idx.push(u[0],u[1],v[1],u[0],v[1],v[0]),u=v})},body:(r,f,m,u)=>{const l=t[pt.body],g=r.map(({p:c,n:d})=>e(l,c,d,[0,0,.01,pt.body],[m(c,d),0,u]));for(const c of f)l.idx.push(g[c[0]],g[c[1]],g[c[2]])},finish:()=>{const r=[pt.limbInk,pt.ink,pt.limb,pt.body,pt.wash,pt.twig,pt.mark].map(g=>t[g]),f=new Kt,m=g=>new Float32Array(r.flatMap(c=>c[g]));f.setAttribute("position",new He(m("pos"),3)),f.setAttribute("normal",new He(m("nor"),3)),f.setAttribute("aCard",new He(m("card"),4)),f.setAttribute("aTone",new He(m("tone"),3));const u=[];let l=0;for(const g of r){for(const c of g.idx)u.push(l+c);l+=g.pos.length/3}return f.setIndex(u),f.userData.triangles=u.length/3,f.userData.height=1,f}}}function jn(t,e,n){const[i,a]=e.net,s=[],p=[],r=e.flat??1;for(let u=0;u<=i;u++)for(let l=0;l<a;l++){const g=u/i,c=l/a*6.283,d=Math.cos(g*Math.PI),v=Math.sin(g*Math.PI)*r+1e-4,h=e.axis?gn(e.field,[0,e.axis[1]+(e.axis[0]-e.axis[1])*g,0],[Math.cos(c),0,Math.sin(c)],.2):gn(e.field,e.centre,lo([Math.cos(c)*v,d,Math.sin(c)*v]),e.reach),y=bs(e.field,h);if(s.push({p:bt(h,y,-(e.inset??.75)*e.size),n:y}),u){const b=(u-1)*a,z=u*a,E=(l+1)%a;p.push([b+l,z+l,z+E],[b+l,z+E,b+E])}}t.body(s,p,e.tone,e.species);const f=e.tries??5e3,m=[];for(let u=0;u<f;u++){const l=1-2*n(),g=n()*6.283,c=Math.sqrt(1-l*l),d=e.axis?lo([Math.cos(g),.25,Math.sin(g)]):lo([Math.cos(g)*c*(e.flat??1),l,Math.sin(g)*c*(e.flat??1)]),v=gn(e.field,e.axis?[0,e.axis[0]+(e.axis[1]-e.axis[0])*(u?n():1),0]:e.centre,d,e.axis?.2:e.reach),h=e.size*(.65+.8*n()*n()+.15*n())*(e.taper?e.taper(v):1);if(m.some(b=>Math.hypot(b.p[0]-v[0],b.p[1]-v[1],b.p[2]-v[2])<(b.r+h)*.5*e.gap))continue;const y=bs(e.field,v);m.push({p:bt(v,y,-(e.sink??0)),r:h,n:y,seed:n()})}for(const u of m){const l=e.tone(u.p,u.n);t.card(pt.ink,u.p,u.n,u.r,l,u.seed,e.species),t.card(pt.wash,u.p,u.n,u.r,l,u.seed,e.species)}if(e.marks)for(const u of m){const l=e.tone(u.p,u.n);n()>e.marks(l,u.p)||t.card(pt.mark,bt(u.p,[n()-.5,n()-.5,n()-.5],u.r),u.n,u.r*(.25+.4*n()),l,n(),e.species)}return m.length}const Wn=(t,e,n,i,a,s)=>Array.from({length:s+1},(p,r)=>{const f=r/s;return{p:[0,1,2].map(m=>(1-f)*(1-f)*t[m]+2*(1-f)*f*e[m]+f*f*n[m]),r:i+(a-i)*f}});function zo(t,e,n,i,a,s,p){const r=Math.hypot(...bt(e,t,-1)),f=Hn(t,e,.45+.15*p());return t=bt(t,lo(bt(e,t,-1)),-.9*n),Wn(t,[f[0],t[1]+(e[1]-t[1])*(.2+.5*p()),f[2]],e,n,i,a).map(({p:u,r:l},g)=>g===0||g===a?{p:u,r:g?l:l*1.15}:{p:bt(u,[p()-.5,.7*(p()-.5),p()-.5],2*s*r),r:l*(.82+.36*p())})}const O0=t=>[t[0],...t.slice(1).flatMap((e,n)=>[.25,.75].map(i=>({p:Hn(t[n].p,e.p,i),r:t[n].r+(e.r-t[n].r)*i}))),t[t.length-1]];function H0(t=0,e=!1){const n=zt(4242+t*101),i=Dn(),a=.44+.04*n(),s=.8,p=.03*(n()-.5),r=[{c:[p,s,0],r:[a*.72,.07,a*.72]}],f=8,m=n()*6.283;for(let A=0;A<f;A++){const _=m+(A+.35*(n()-.5))/f*6.283,V=a*(.58+.12*n());r.push({c:[p+Math.cos(_)*V,s-.018-.025*n(),Math.sin(_)*V],r:[a*.33,.04+.018*n(),a*.33]})}for(let A=0;A<4;A++){const _=m+A*1.7+n(),V=a*.38*n();r.push({c:[p+Math.cos(_)*V,s+.056,Math.sin(_)*V],r:[a*.32,.052,a*.34]})}const u=$n(r,.014),l=[p,s+.02,0],g=(A,_)=>s-.012-.062*Math.pow(Math.hypot(A-p,_)/a,2),c=A=>g(A[0],A[2])+.012*Math.sin(A[0]*23+t)*Math.sin(A[2]*21+2*t)-A[1],d=A=>{const _=u(A),V=c(A),W=Math.max(0,.03-Math.abs(_-V))/.03;return Math.max(_,V)+W*W*.0075},v=A=>Math.sin(A[0]*15+t*2+3*A[2])*Math.sin(A[2]*13+t+4*A[1])+.6*Math.sin(A[0]*31+1)*Math.sin(A[2]*34+9*A[1]+t);jn(i,{field:d,centre:l,reach:.6,size:e?.044:.031,sink:e?.012:0,gap:e?1.05:.95,net:e?[6,10]:[10,20],tone:(A,_)=>{const V=Math.max(0,(A[1]-g(A[0],A[2])+.02)/(s+.15-g(A[0],A[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(V,.8)+.08*_[1]+.17*v(A)))},species:Fo.pine,tries:e?1500:5e3,flat:3,marks:e?null:A=>.3-.2*A},n);const y=zt(9001+t*37),b=y()*6.283,z=t%2===1,E=(A,_,V)=>[p+Math.cos(A)*_,V,Math.sin(A)*_],q=(A,_)=>i.limb(e?A:O0(A),_,y()),K=[];if(z)for(const A of[0,Math.PI]){const _=E(b+A,.085+.02*y(),.47+.05*y()),V=zo(E(b+A,.04,-.03),_,.0225,.014,6,.02,y);K.push({from:_,a:b+A-.75,r:.013,stem:V},{from:_,a:b+A+.8,r:.0105})}else{const A=[.02,.42+.04*y(),.01],_=zo([0,-.03,0],A,.0255,.017,6,.02,y);for(let V=0;V<3;V++)K.push({from:A,a:b+V*2.09+.5*(y()-.5),r:.0145-.0018*V,stem:V?null:_})}const Z=Math.PI/K.length,O=A=>{let _=A;for(let V=0;V<12&&d(_)>-.012;V++)_=Hn(_,[p,s+.01,0],.08);return _};for(const{from:A,a:_,r:V,stem:W}of K){const U=E(_,a*(.35+.15*y()),.56+.07*y()),de=zo(A,U,V,V*.72,5,.06,y);q(W?[...W,...de.slice(1)]:de,.58);for(const[Se,xe]of[[5,-.62],[5,.12],[3,.7]]){const ke=_+xe*Z*(.85+.3*y()),$e=a*(.46+.26*y()),pe=E(ke,$e,0);pe[1]=g(pe[0],pe[2])-.012-.035*y();const D=zo(de[Se].p,pe,de[Se].r*.72,.0038,5,.07,y);q(D,.52);for(const[ne,j,ce]of[[5,-.36,.22],[5,-.08,.34],[5,.2,.28],[5,.44,.16],[4,-.46,.14],[4,.42,.12]]){const ve=ke+j*(.8+.4*y()),ye=D[ne],Te=O(E(ve,Math.min(a*.9,Math.hypot(ye.p[0]-p,ye.p[2])+a*ce*(.7+.6*y())),s+.05*y()));i.twig(zo(ye.p,Te,Math.min(ye.r*.7,.0025),7e-4,e?2:4,.06,y),y())}}}return i.finish()}function $0(t=0,e=!1){const n=zt(777+t*53),i=Dn(),a=.056+.01*n(),s=[];for(let f=0;f<9;f++){const m=f/8,u=a*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*m,.55)),.8),l=n()*6.283;s.push({c:[Math.cos(l)*u*.14,.1+.8*m,Math.sin(l)*u*.14],r:[u,.1,u]})}const p=$n(s,.008);return jn(i,{field:p,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:e?.05:.033,taper:f=>1-.62*Math.max(0,(f[1]-.55)/.45),gap:e?.74:.72,net:e?[7,6]:[14,9],inset:e?.05:.35,tone:(f,m)=>Math.max(0,Math.min(1,.3+.3*f[1]+.2*(m[1]+.2)+.12*Math.sin(f[1]*37+Math.atan2(f[2],f[0])*3))),species:Fo.cypress,tries:e?500:3e3,marks:()=>e?0:.12},n),i.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,n()),i.finish()}function Ao(t=0,e=!1,n=!1){const i=zt(1777+t*71+(e?13:0)),a=Dn(),s=e?.42:0,p=1-s,r=e?.27:.5,f=[],m=e?7:6,u=i()*6.283;f.push({c:[0,s+p*.45,0],r:[r*.42,p*.36,r*.42]});for(let c=0;c<m;c++){const d=u+c*2.4,v=r*(.52+.22*i()),h=s+p*(.2+.42*i());f.push({c:[Math.cos(d)*v,h,Math.sin(d)*v],r:[r*(.2+.12*i()),p*(.13+.08*i()),r*(.2+.12*i())]})}f.push({c:[r*.2*(i()-.5),s+p*.82,0],r:[r*.18,p*.15,r*.18]});const l=$n(f,.012),g=(c,d)=>Math.max(0,Math.min(1,.18+.62*(c[1]-s)/p+.26*d[1]));if(jn(a,{field:l,centre:[0,s+p*.45,0],reach:1.1,size:(e?.075:.12)*(n?1.75:1),gap:n?1.1:.95,net:n?[4,6]:[8,12],tone:g,species:Fo.bush,tries:n?300:1800},i),e)for(let c=0;c<(n?1:4);c++){const d=u+c*1.6,v=[.01,.3,0];a.limb(c?Wn(v,[Math.cos(d)*.09,.36,Math.sin(d)*.09],[Math.cos(d)*.15,s+p*.3,Math.sin(d)*.15],.012,.004,4):Wn([0,-.03,0],[.015,.15,0],[0,s+p*.4,0],.018,.009,4),.55,i())}return a.finish()}const So=1200,ft=(t,e,n=0)=>{let i=Math.imul(t|0,374761393)+Math.imul(e|0,668265263)+Math.imul(n|0,2147483647)|0;return i=Math.imul(i^i>>>13,1274126177),((i^i>>>16)>>>0)/4294967296};function D0(t){const e=[...t].sort((s,p)=>s[0]-p[0]||s[1]-p[1]),n=(s,p,r)=>(p[0]-s[0])*(r[1]-s[1])-(p[1]-s[1])*(r[0]-s[0]),i=[],a=[];for(const s of e){for(;i.length>=2&&n(i[i.length-2],i[i.length-1],s)<=0;)i.pop();i.push(s)}for(const s of e.reverse()){for(;a.length>=2&&n(a[a.length-2],a[a.length-1],s)<=0;)a.pop();a.push(s)}return i.slice(0,-1).concat(a.slice(0,-1))}function vn(t,e,n){let i=!0,a=1/0;for(let s=0;s<t.length;s++){const p=t[s],r=t[(s+1)%t.length],f=r[0]-p[0],m=r[1]-p[1];f*(n-p[1])-m*(e-p[0])<0&&(i=!1);const u=Math.max(0,Math.min(1,((e-p[0])*f+(n-p[1])*m)/(f*f+m*m||1)));a=Math.min(a,Math.hypot(e-p[0]-u*f,n-p[1]-u*m))}return i?-a:a}const xs=(t,e,n)=>{const i=Math.floor(t),a=Math.floor(e);let s=t-i,p=e-a;s=s*s*(3-2*s),p=p*p*(3-2*p);const r=ft(i,a,n),f=ft(i+1,a,n),m=ft(i,a+1,n),u=ft(i+1,a+1,n);return r+(f-r)*s+(m-r)*p+(r-f-m+u)*s*p},so=160;function j0(t,e,n={}){if(t.length<3)return[];const i=n.reach??So,a=D0(t);let s=1/0,p=-1/0,r=1/0,f=-1/0;for(const[y,b]of a)s=Math.min(s,y),p=Math.max(p,y),r=Math.min(r,b),f=Math.max(f,b);const m=Eo.map(y=>new Me(y)),u=To.map(y=>new Me(y)),l=n.field??null,g=l?(y,b)=>l.at(y,b):(y,b)=>vn(a,y,b);let c=0,d=0;for(const[y,b]of a)c+=y/a.length,d+=b/a.length;const v=[],h=so/2;for(let y=Math.floor((s-i)/so);y<=Math.ceil((p+i)/so);y++)for(let b=Math.floor((r-i)/so);b<=Math.ceil((f+i)/so);b++){const z=(y+.5)*so,E=(b+.5)*so,q=l?g(z,E)-h*1.42:vn(a,z,E);if(q<-h*1.5||q>i+h*1.5)continue;const K=Math.atan2(E-d,z-c)+(ft(y,b,18)-.5)*1.3,Z=q<200?K:ft(y,b,4)*Math.PI,O=Math.cos(Z),A=Math.sin(Z),_=30+10*ft(y,b,12),V=50+30*ft(y,b,13),W=ft(y,b,14)*_,U=ft(y,b,15)*V,de=h*1.42;for(let Se=Math.floor((-de-W)/_);Se*_+W<=de;Se++){const xe=Se*_+W;for(const ke of[-1,1]){let $e=-de,pe=0;for(;$e<de;){pe++;const D=y*7919+b*104729+Se*31+ke*17,ne=8+6*ft(D,pe,5),j=9+4*ft(D,pe,6),ce=$e+ne/2;$e+=ne+(ft(D,pe,16)<.25?.8+2.5*ft(D,pe,17):.15);const ve=((ce-U)%V+V)%V;if(ve<3.5+ne/2||ve>V-3.5-ne/2)continue;const ye=xe+ke*(2.6+j/2),Te=z+O*ce-A*ye,be=E+A*ce+O*ye,De=ne/2,qe=j/2,Ve=[[-De,-qe],[De,-qe],[De,qe],[-De,qe]].map(([Re,Ge])=>[Te+O*Re-A*Ge,be+A*Re+O*Ge]);if(Ve.some(([Re,Ge])=>Math.abs(Re-z)>h-2||Math.abs(Ge-E)>h-2))continue;const st=g(Te,be),Ze=l?3+Math.max(ne,j)/2:14;if(st<Ze||st>i)continue;if(l){const Re=vn(a,Te,be);if(Re<0&&(st<26||Re<-160))continue}const oe=st/i,M=.7*xs(Te/260,be/260,21)+.3*xs(Te/90,be/90,22),$=.38+.42*oe;if(M<(oe<.15?$*(oe/.15)**2:$)||ft(D,pe,3)<.06+.25*oe||n.keepOut&&(n.keepOut(Te,be)||Ve.some(([Re,Ge])=>n.keepOut(Re,Ge))))continue;const B=e(Te,be);if(B===null||!Number.isFinite(B))continue;const se=B0(Te,be,B,O,A,ne,j,ft(D,pe,7),ft(D,pe,8),ft(D,pe,9),ft(D,pe,10),ft(D,pe,11),m,u);se.d=st,v.push(se)}}}}return v}function B0(t,e,n,i,a,s,p,r,f,m,u,l,g,c){const d=3.2*(1+Math.floor(r*2.4)),v=2.4+1.2*f,h=g[Math.floor(m*g.length)],y=c[Math.floor(u*c.length)].clone().multiplyScalar(.94+.1*l),b=(j,ce,ve)=>[t+i*j-a*ce,n+ve,e+a*j+i*ce],z=[],E=[],q=[],K=[],Z=[],O=[],A=(j,ce,ve,ye,Te,be=[[0,0],[0,0],[0,0]])=>{const De=[ce[0]-j[0],ce[1]-j[1],ce[2]-j[2]],qe=[ve[0]-j[0],ve[1]-j[1],ve[2]-j[2]];let Ve=[De[1]*qe[2]-De[2]*qe[1],De[2]*qe[0]-De[0]*qe[2],De[0]*qe[1]-De[1]*qe[0]];const st=(j[0]+ce[0]+ve[0])/3-t,Ze=(j[2]+ce[2]+ve[2])/3-e;Ve[0]*st+Ve[2]*Ze+Ve[1]*4<0&&([ce,ve]=[ve,ce],be=[be[0],be[2],be[1]],Ve=Ve.map(M=>-M));const oe=Math.hypot(...Ve)||1;[j,ce,ve].forEach((M,$)=>{z.push(...M),E.push(Ve[0]/oe,Ve[1]/oe,Ve[2]/oe),q.push(ye.r,ye.g,ye.b),K.push(Math.max(0,M[1]-n)),Z.push(Te),O.push(...be[$])})},_=s/2,V=p/2,W=.4,U=[[-_,-V],[_,-V],[_,V],[-_,V]];for(let j=0;j<4;j++){const[ce,ve]=[U[j],U[(j+1)%4]];A(b(ce[0],ce[1],-1.5),b(ve[0],ve[1],-1.5),b(ve[0],ve[1],d),h,Ee.outline,[[0,0],[1,0],[1,1]]),A(b(ce[0],ce[1],-1.5),b(ve[0],ve[1],d),b(ce[0],ce[1],d),h,Ee.outline,[[0,0],[1,1],[0,1]])}const de=b(-_+V,0,d+v),Se=b(_-V,0,d+v),xe=[b(-_-W,-V-W,d-.1),b(_+W,-V-W,d-.1),b(_+W,V+W,d-.1),b(-_-W,V+W,d-.1)],ke=y.clone().multiplyScalar(.95),$e=[[0,0],[1,0],[1,1]],pe=[[0,0],[1,1],[0,1]],D=[[1,0],[0,1],[0,0]];A(xe[0],xe[1],Se,y,Ee.outline,$e),A(xe[0],Se,de,y,Ee.outline,pe),A(xe[2],xe[3],de,ke,Ee.outline,$e),A(xe[2],de,Se,ke,Ee.outline,pe),A(xe[1],xe[2],Se,ke,Ee.outlineTri,D),A(xe[3],xe[0],de,y,Ee.outlineTri,D);const ne=z.length/3;return{positions:new Float32Array(z),normals:new Float32Array(E),colors:new Float32Array(q),heights:new Float32Array(K),shades:new Float32Array(ne),mats:new Float32Array(Z),ruvs:new Float32Array(O),triangles:ne/3,cx:t,cz:e}}const U0=8,yn=new WeakMap;function G0(t){return t?Array.isArray(t)?[t]:t.type==="Polygon"?t.coordinates:t.type==="MultiPolygon"?t.coordinates.flat():[]:[]}function V0(t,e,n,i){let a=1/0,s=-1/0;for(const r of i)for(const f of r)a=Math.min(a,f[1]),s=Math.max(s,f[1]);a=Math.max(0,Math.floor(a)),s=Math.min(n-1,Math.ceil(s));const p=[];for(let r=a;r<=s;r++){const f=r+.5;p.length=0;for(const m of i)for(let u=0,l=m.length;u<l;u++){const g=m[u],c=m[(u+1)%l];g[1]<=f!=c[1]<=f&&p.push(g[0]+(f-g[1])/(c[1]-g[1])*(c[0]-g[0]))}p.sort((m,u)=>m-u);for(let m=0;m+1<p.length;m+=2){const u=Math.max(0,Math.round(p[m])),l=Math.min(e-1,Math.round(p[m+1])-1);for(let g=u;g<=l;g++)t[r*e+g]=1}}for(const r of i)for(const f of r){const m=Math.floor(f[0]),u=Math.floor(f[1]);m>=0&&u>=0&&m<e&&u<n&&(t[u*e+m]=1)}}function ws(t,e,n,i,a){let s=0;i[0]=0,a[0]=-1/0,a[1]=1/0;for(let p=1;p<e;p++){let r=(t[p]+p*p-(t[i[s]]+i[s]*i[s]))/(2*p-2*i[s]);for(;r<=a[s];)s--,r=(t[p]+p*p-(t[i[s]]+i[s]*i[s]))/(2*p-2*i[s]);s++,i[s]=p,a[s]=r,a[s+1]=1/0}s=0;for(let p=0;p<e;p++){for(;a[s+1]<p;)s++;n[p]=(p-i[s])*(p-i[s])+t[i[s]]}}function Ks(t,e={}){const n=t.lots??t;if(yn.has(n))return yn.get(n);const i=e.pad??1500,[a,s]=t.origin,p=111320*Math.cos(s*Math.PI/180),r=110574,f=W=>[(W[0]-a)*p,-(W[1]-s)*r],m=[];for(const W of t.lots??[])m.push([W.polygon.map(f)]);for(const W of t.landmarks??[])W.polygon&&m.push(G0(W.polygon).map(U=>U.map(f)));for(const W of["street","squares","gardens","yard_gardens"]){const U=t[W];if(!U)continue;const de=U.type==="Polygon"?[U.coordinates]:U.type==="MultiPolygon"?U.coordinates:[];for(const Se of de)m.push(Se.map(xe=>xe.map(f)))}let u=1/0,l=1/0,g=-1/0,c=-1/0;for(const W of m)for(const U of W[0]??[])u=Math.min(u,U[0]),l=Math.min(l,U[1]),g=Math.max(g,U[0]),c=Math.max(c,U[1]);Number.isFinite(u)||(u=-250,l=-250,g=250,c=250);const d=U0;u=Math.floor((u-i)/d)*d,l=Math.floor((l-i)/d)*d;const v=Math.ceil((g+i-u)/d)+1,h=Math.ceil((c+i-l)/d)+1,y=new Uint8Array(v*h);for(const W of m)V0(y,v,h,W.map(U=>U.map(de=>[(de[0]-u)/d,(de[1]-l)/d])));const b=1e12,z=Math.max(v,h),E=new Float64Array(z),q=new Float64Array(z),K=new Int32Array(z),Z=new Float64Array(z+1),O=new Float64Array(v*h);for(let W=0;W<v*h;W++)O[W]=y[W]?0:b;for(let W=0;W<v;W++){for(let U=0;U<h;U++)E[U]=O[U*v+W];ws(E,h,q,K,Z);for(let U=0;U<h;U++)O[U*v+W]=q[U]}for(let W=0;W<h;W++){for(let U=0;U<v;U++)E[U]=O[W*v+U];ws(E,v,q,K,Z);for(let U=0;U<v;U++)O[W*v+U]=q[U]}const A=new Float32Array(v*h);for(let W=0;W<v*h;W++)A[W]=Math.sqrt(O[W])*d;const _=(W,U)=>{const de=(W-u)/d-.5,Se=(U-l)/d-.5,xe=Math.floor(de),ke=Math.floor(Se);if(xe<0||ke<0||xe>=v-1||ke>=h-1)return i*2;const $e=de-xe,pe=Se-ke,D=ke*v+xe;return(A[D]*(1-$e)+A[D+1]*$e)*(1-pe)+(A[D+v]*(1-$e)+A[D+v+1]*$e)*pe},V={x0:u,z0:l,cell:d,w:v,h,dist:A,at:_,inside:(W,U)=>_(W,U)<d*.5,toLngLat:(W,U)=>[a+W/p,s-U/r]};return yn.set(n,V),V}const Q0=100,K0=72,Z0=40,bn=70,X0=600,J0=300,xn=800,Y0=170,er=12,tr=95,Ms={pine:3,cypress:2},or=510,ks=260,zs=30,As=t=>t<0?0:t>1?1:t;function nr(t,e,n=.56){let i=t;const a=i[0],s=i[i.length-1];a[0]===s[0]&&a[1]===s[1]&&(i=i.slice(0,-1));const p=i.length,r=i.map(e),f=[{polygon:t,shared:[]}];if(p<4||p>8)return f;let m=0;for(let y=0;y<p;y++){const b=r[y],z=r[(y+1)%p],E=r[(y+2)%p],q=Math.sign((z[0]-b[0])*(E[1]-z[1])-(z[1]-b[1])*(E[0]-z[0]));if(q&&m&&q!==m)return f;m=m||q}const u=r.reduce((y,b)=>[y[0]+b[0]/p,y[1]+b[1]/p],[0,0]);let l=1/0,g=0;for(let y=0;y<p;y++){const b=r[y],z=r[(y+1)%p],E=Math.hypot(z[0]-b[0],z[1]-b[1])||1,q=Math.abs((z[0]-b[0])*(u[1]-b[1])-(z[1]-b[1])*(u[0]-b[0]))/E;l=Math.min(l,q),g=Math.max(g,q)}if(l<20)return f;const c=i.reduce((y,b)=>[y[0]+b[0]/p,y[1]+b[1]/p],[0,0]),d=i.map(y=>[c[0]+(y[0]-c[0])*n,c[1]+(y[1]-c[1])*n]),v=i.map((y,b)=>({polygon:[y,i[(b+1)%p],d[(b+1)%p],d[b]],shared:[1,3]})),h=.41*((1-n)*g)/2;return[{polygon:d,shared:[],core:!0,lift:Math.max(1,Math.ceil(h/3.2))},...v].map(y=>({...y,lift:y.lift??Math.max(1,Math.ceil(h/3.2))}))}function Ho(t,e=null){let n=0;for(const c of t)n+=c.triangles*3;const i=new Float32Array(n*3),a=new Int8Array(n*3),s=new Uint8Array(n*3),p=new Float32Array(n),r=new Uint8Array(n),f=new Uint8Array(n),m=new Int16Array(n*2),u=e?new Uint16Array(n):null;let l=0;t.forEach((c,d)=>{const v=c.triangles*3;i.set(c.positions,l*3),p.set(c.heights,l);for(let h=0;h<v*3;h++)a[l*3+h]=Math.round(c.normals[h]*127),s[l*3+h]=Math.round(As(c.colors[h])*255);for(let h=0;h<v;h++)r[l+h]=Math.round(As(c.shades[h])*255),f[l+h]=c.mats[h],m[(l+h)*2]=Math.max(-32767,Math.min(32767,Math.round(c.ruvs[h*2]*_o))),m[(l+h)*2+1]=Math.max(-32767,Math.min(32767,Math.round(c.ruvs[h*2+1]*_o))),u&&(u[l+h]=e[d]);l+=v});const g=new Kt;return g.setAttribute("position",new He(i,3)),g.setAttribute("normal",new He(a,3,!0)),g.setAttribute("color",new He(s,3,!0)),g.setAttribute("height",new He(p,1)),g.setAttribute("shade",new He(r,1,!0)),g.setAttribute("mat",new He(f,1)),g.setAttribute("ruv",new He(m,2)),u&&g.setAttribute("hid",new He(u,1)),g.userData.triangles=n/3,g}const Ss=t=>{let e=0;for(const a of t)e+=a.edges.length;const n=new Float32Array(e*7);let i=0;for(const a of t)for(const s of a.edges)n[i++]=s[0],n[i++]=s[1],n[i++]=s[2],n[i++]=s[3],n[i++]=s[4],n[i++]=s[5],n[i++]=In[s[6]]??.5;return n};function Es(t,e,n,i=22){const s=[],p=[],r=l=>l[0]>n[0]-500&&l[0]<n[2]+500&&l[1]>n[1]-500&&l[1]<n[3]+500;for(const l of t?.features??[]){const g=l.geometry;if(!g)continue;const c=l.properties?.kind,d=g.type==="Polygon"?[g.coordinates]:g.type==="MultiPolygon"?g.coordinates:[],v=g.type==="LineString"?[g.coordinates]:g.type==="MultiLineString"?g.coordinates:[];if(c==="area")for(const h of d)for(const y of h){const b=y.map(e);b.some(r)&&s.push(b)}for(const h of c==="river"?v:[]){const y=h.map(e);if(y.some(r))for(let b=1;b<y.length;b++)p.push([y[b-1],y[b],i+8])}}for(const l of s)for(let g=0;g<l.length;g++)p.push([l[g],l[(g+1)%l.length],i]);if(!p.length)return null;const f=new Map;for(const l of p){const[g,c,d]=l;for(let v=Math.floor((Math.min(g[0],c[0])-d)/100);v<=Math.floor((Math.max(g[0],c[0])+d)/100);v++)for(let h=Math.floor((Math.min(g[1],c[1])-d)/100);h<=Math.floor((Math.max(g[1],c[1])+d)/100);h++){const y=`${v},${h}`;f.has(y)||f.set(y,[]),f.get(y).push(l)}}const m=s.map(l=>[Math.min(...l.map(g=>g[0])),Math.min(...l.map(g=>g[1])),Math.max(...l.map(g=>g[0])),Math.max(...l.map(g=>g[1]))]),u=(l,g)=>{let c=!1;for(let d=0;d<s.length;d++){const v=s[d],h=m[d];if(!(l<h[0]||l>h[2]||g<h[1]||g>h[3]))for(let y=0,b=v.length-1;y<v.length;b=y++)v[y][1]>g!=v[b][1]>g&&l<(v[b][0]-v[y][0])*(g-v[y][1])/(v[b][1]-v[y][1])+v[y][0]&&(c=!c)}return c};return(l,g)=>{for(const[c,d,v]of f.get(`${Math.floor(l/100)},${Math.floor(g/100)}`)??[]){const h=d[0]-c[0],y=d[1]-c[1],b=Math.max(0,Math.min(1,((l-c[0])*h+(g-c[1])*y)/(h*h+y*y||1)));if(Math.hypot(l-c[0]-b*h,g-c[1]-b*y)<v)return!0}return s.length>0&&u(l,g)}}function sr(t,e=()=>0,n={}){const[i,a]=t.origin,s=111320*Math.cos(a*Math.PI/180),p=110574,r=([T,P])=>[(T-i)*s,-(P-a)*p],f=e(i,a),m=(t.landmarks??[]).filter(T=>T.build==="hall"&&T.polygon?.length>=4).flatMap((T,P)=>{const ue=Math.max(2,Math.round(T.height_m*.72/3.2)),ie={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(P+1),hall:!0};return nr(T.polygon,r).map((we,re)=>({...ie,id:re?`M${P+1}.${re}`:`M${P+1}`,polygon:we.polygon,shared:we.shared,floors:we.core||!we.lift?ue:Math.max(2,ue-we.lift),seed:ie.seed+re*31,hallRing:T.polygon}))}),u=T=>{const P=T.polygon.map(re=>e(...re)),ue=Math.min(...P),ie=Math.max(...P),we=Math.max(ue,ie-.33*T.floors*3.2);return{y:we,podium:we-ue}},l=[...t.lots??[],...m].map(T=>{const P=T.polygon.map(r),ue=Qs({...T,polygon:P}),ie=T.hall?u(T):null;return{lot:{...T,polygon:P,front:T.front?r(T.front):void 0,...ie&&ie.podium>0?{podium:ie.podium}:{}},groundY:(T.hall?ie.y:T.court?Math.max(...T.polygon.map(we=>e(...we))):e(...T.front??T.polygon[0]))-f,shade:t.wall_shade?.[T.id],cx:ue.cx,cz:ue.cz}}),g=(T,P,ue)=>{const ie=l[T];return E0(ie.lot,ie.groundY,ie.shade,zt(ie.lot.seed??1),{detail:P,eaves:ue})},c=n.uniforms??co(),d=new to;d.name="street-scene";const v=new Uint8Array(Math.max(1,l.length)),h=new Xn(v,v.length,1,Jn,la);h.magFilter=h.minFilter=Yn,h.needsUpdate=!0,c.uNearFlags.value=h;const y=new Xn(Float32Array.from(l.length?l.map(T=>T.groundY):[0]),Math.max(1,l.length),1,Jn,ca);y.magFilter=y.minFilter=Yn,y.needsUpdate=!0,c.uGroundY.value=y;let b=0,z=0,E=0;const q=[],K=new fa,Z=new ha,O=new eo,A=(T,P=!0,ue=!1,ie=!0)=>{O.multiplyMatrices(T,d.matrixWorld),K.setFromProjectionMatrix(O);for(const re of[...q,...W,...ke])Z.copy(re.geometry.boundingSphere),Z.radius+=5,re.visible=[0,1,2,3].every(_e=>K.planes[_e].distanceToPoint(Z.center)>=-Z.radius);if(!P&&!ue)for(const re of ke)re.visible=!1;if(P)for(const re of ke)re.userData.edge&&(re.visible=!1);const we=ke.filter(re=>re.visible).length;if(ue&&!P&&we>er){if(!pe&&$e.length&&(pe=new Vt(Ho($e),V),pe.frustumCulled=!1,pe.name="far-roofs-all",d.add(pe)),pe){for(const re of ke)re.visible=!1;pe.visible=!0}}else pe&&(pe.visible=!1);if(P||!ie)for(const re of W)re.visible=!1;U&&(U.visible=!P&&ie)},_=Io(c,{hideNear:!0}),V=Io(c),W=[];let U=null,de=0,Se=[];if(l.length){const T=l.map((le,Pe)=>g(Pe,0,!1));Se=T.map(le=>({bush:[...le.pieces.bushA,...le.pieces.bushB],smallTree:le.pieces.smallTree}));const P=new Map,ue=new Map;l.forEach((le,Pe)=>{const Be=!!le.lot.back,J=Be?xn:J0,G=Be?ue:P,me=`${Math.floor(le.cx/J)},${Math.floor(le.cz/J)}`;G.has(me)||G.set(me,[]),G.get(me).push(Pe)});for(const[le,Pe,Be]of[[P,q,"houses"],[ue,W,"back-houses"]])for(const[J,G]of le){const me=Ho(G.map(We=>T[We]),G);me.computeBoundingSphere(),b+=me.userData.triangles;const Le=new Vt(me,_);Le.frustumCulled=!1,Le.name=Pe.length||Be!=="houses"?`${Be}-${J}`:"houses",d.add(Le),Pe.push(Le)}E=b*3*zs;const ie=le=>{const Pe=Ss(le.map(G=>T[G])),Be=new Uint16Array(Pe.length/7);let J=0;for(const G of le)for(let me=0;me<T[G].edges.length;me++)Be[J++]=G;return{segs:Pe,hids:Be}},we=l.map((le,Pe)=>Pe),re=ie(we.filter(le=>!l[le].lot.back)),_e=ie(we.filter(le=>l[le].lot.back));z=re.segs.length/7;const et=Go(re.segs,c,{hids:re.hids});et.name="ink",d.add(et),_e.segs.length&&(de=_e.segs.length/7,U=Go(_e.segs,c,{hids:_e.hids}),U.name="ink-back",d.add(U))}let xe=0;const ke=[];let $e=[],pe=null;if(l.length&&n.groundFar){const T=s,P=p;let ue=1/0,ie=1/0,we=-1/0,re=-1/0;for(const G of l)ue=Math.min(ue,G.cx),ie=Math.min(ie,G.cz),we=Math.max(we,G.cx),re=Math.max(re,G.cz);const _e=[ue-So,ie-So,we+So,re+So],et=n.water?Es(n.water,r,_e):null,le=t.roads?.coordinates?.length?Es({features:[{properties:{kind:"river"},geometry:t.roads}]},r,_e,3):null,Pe=et&&le?(G,me)=>et(G,me)||le(G,me):et??le,Be=j0(l.map(G=>[G.cx,G.cz]),(G,me)=>{const Le=n.groundFar(i+G/T,a-me/P);return Le===null||!(Le>.5)?null:Le-f},{keepOut:Pe,field:t.origin?Ks(t):null});$e=Be;const J=new Map;for(const G of Be){const me=`${G.d<Y0?"edge-":""}${Math.floor(G.cx/xn)},${Math.floor(G.cz/xn)}`;J.has(me)||J.set(me,[]),J.get(me).push(G)}for(const[G,me]of J){const Le=Ho(me);Le.computeBoundingSphere(),xe+=Le.userData.triangles;const We=new Vt(Le,V);We.frustumCulled=!1,We.name=`far-roofs-${G}`,d.add(We),We.userData.edge=G.startsWith("edge-"),ke.push(We)}}const D={eave:ao(o0(),V,"roof.eave.unit",2048),imbrex:ao(n0(),V,"roof.imbrex",1024),antefix:ao(s0(),V,"roof.antefix",256),box:ao(l0(),V,"box",2048)},ne=N0(c),j=(T,P)=>{const ue=ao(T,ne,P,64);return ue.object.renderOrder=1,ue};D.bushA=j(Ao(0),"bush-a"),D.bushB=j(Ao(1),"bush-b"),D.smallTree=j(Ao(2,!0),"small-tree");for(const T of Object.values(D))d.add(T.object);const ce={bush:j(Ao(0,!1,!0),"bush-far"),smallTree:j(Ao(2,!0,!0),"small-tree-far")};for(const T of Object.values(ce))d.add(T.object);const ve=(T=null)=>{const P=Se.filter((ue,ie)=>{if(v[ie])return!1;const we=l[ie].cx-(T?.eye[0]??0),re=l[ie].cz-(T?.eye[1]??0);return!T||we*T.forward[0]+re*T.forward[1]>-40&&Math.hypot(we,re)<ks});for(const ue of Object.keys(ce))ce[ue].fill(P.map(ie=>ie[ue]))};ve();const ye=n.kit??null,Te=["amphora","dolium","bowl"],be={};let De=!1;const qe={r:1,g:1,b:1},Ve=(T,P=null)=>{if(!De)return;const ue=Object.fromEntries(Object.keys(be).map(ie=>[ie,[]]));Ge.forEach((ie,we)=>{if(P&&((ie.x-P.eye[0])*P.forward[0]+(ie.z-P.eye[1])*P.forward[1]<-40||Math.hypot(ie.x-P.eye[0],ie.z-P.eye[1])>or)||P&&!ie.set&&we%3!==0&&Math.hypot(ie.x-P.eye[0],ie.z-P.eye[1])>ks)return;const re=ie.species==="cypress"?"cypress":"pine",_e=T&&Math.hypot(ie.x-T[0],ie.z-T[1])<tr,et=`${re}-${we%Ms[re]}${_e?"":"-far"}`,le=Math.max(1,ie.height_m||10),Pe=we*2.399963,Be=Math.cos(Pe)*le,J=Math.sin(Pe)*le;$t(ue[et],[ie.x,ie.y,ie.z],[Be,0,J],[0,le,0],[-J,0,Be],qe)});for(const ie of Object.keys(ue))be[ie].fill([ue[ie]])},st=()=>{if(De||!ye?.ready)return!1;for(const T of Te){const P=ye.get(T,2)??ye.get(T,1);P&&(D[T]=ao(P,V,`kit.${T}`,128),d.add(D[T].object))}for(const[T,P]of[["pine",H0],["cypress",$0]])for(let ue=0;ue<Ms[T];ue++)for(const ie of[!1,!0]){const we=`${T}-${ue}${ie?"-far":""}`;be[we]=j(P(ue,ie),we),d.add(be[we].object)}for(const T of Qe)d.remove(T),T.geometry.dispose();return Qe.length=0,De=!0,Ve(null),!0},Ze=new Map,oe={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0},M=()=>{oe.mesh&&(d.remove(oe.mesh),oe.mesh.geometry.dispose(),oe.mesh=null),oe.ink&&(d.remove(oe.ink),oe.ink.geometry.dispose(),oe.ink.material.dispose(),oe.ink=null);for(const T of Object.values(D))T.fill([]);v.fill(0),h.needsUpdate=!0,Object.assign(oe,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0})},$=({eye:T,forward:P,ahead:ue=bn,enabled:ie=!0})=>{const we=st();if(!ie||!l.length)return oe.focus&&(M(),Ve(null),ve()),!1;we&&(oe.focus=null);const re=[T[0]+P[0]*Math.min(ue,bn),T[1]+P[1]*Math.min(ue,bn)];if(oe.focus&&Math.hypot(re[0]-oe.focus[0],re[1]-oe.focus[1])<Z0)return!1;M(),oe.focus=re;const _e=[];if(l.forEach((Pe,Be)=>{if(Math.hypot(Pe.cx-re[0],Pe.cz-re[1])>Q0)return;const G=Pe.cx-T[0],me=Pe.cz-T[1],Le=Math.hypot(G,me)<=K0&&G*P[0]+me*P[1]>-15,We=`${Be}:${Le?1:0}`;let Ue=Ze.get(We);Ue||(Ue=g(Be,1,Le),Ze.set(We,Ue),Ze.size>X0&&Ze.delete(Ze.keys().next().value)),_e.push(Ue),v[Be]=255,oe.windows+=Ue.windows,oe.shutters+=Ue.shutters,oe.balconies+=Ue.features.includes("balcony")?1:0}),h.needsUpdate=!0,oe.houses=_e.length,Ve(re,{eye:T,forward:P}),ve({eye:T,forward:P}),!_e.length)return!0;const et=Ho(_e);oe.triangles=et.userData.triangles,oe.mesh=new Vt(et,V),oe.mesh.frustumCulled=!1,oe.mesh.name="houses-near",d.add(oe.mesh);const le=Ss(_e);oe.edges=le.length/7,oe.ink=Go(le,c),oe.ink.name="ink-near",d.add(oe.ink);for(const Pe of Object.keys(D))D[Pe].fill(_e.map(Be=>Be.pieces[Pe]??[]));return!0},B=new Map,se=40;l.forEach((T,P)=>{const ue=T.lot.polygon.map(we=>we[0]),ie=T.lot.polygon.map(we=>we[1]);for(let we=Math.floor(Math.min(...ue)/se);we<=Math.floor(Math.max(...ue)/se);we++)for(let re=Math.floor(Math.min(...ie)/se);re<=Math.floor(Math.max(...ie)/se);re++){const _e=`${we},${re}`;B.has(_e)||B.set(_e,[]),B.get(_e).push(P)}});const Re=(T,P,ue)=>{for(const ie of[Math.floor((T-ue)/se),Math.floor((T+ue)/se)])for(const we of[Math.floor((P-ue)/se),Math.floor((P+ue)/se)])for(const re of B.get(`${ie},${we}`)??[]){const _e=l[re].lot.polygon;let et=!1,le=1/0;for(let Pe=0,Be=_e.length-1;Pe<_e.length;Be=Pe++){const[J,G]=_e[Pe],[me,Le]=_e[Be];G>P!=Le>P&&T<(me-J)*(P-G)/(Le-G)+J&&(et=!et);const We=me-J,Ue=Le-G,Pt=Math.max(0,Math.min(1,((T-J)*We+(P-G)*Ue)/(We*We+Ue*Ue||1)));le=Math.min(le,Math.hypot(T-J-Pt*We,P-G-Pt*Ue))}if(et||le<ue)return!0}return!1},Ge=(t.trees??[]).map(T=>{const[P,ue]=r([T.lng,T.lat]);return{x:P,z:ue,y:e(T.lng,T.lat)-f,species:T.species,height_m:T.height_m,variant:T.variant,set:!!T.set}}).filter(T=>T.set||!Re(T.x,T.z,(T.height_m||10)*(T.species==="cypress"?.08:.2))),{meshes:Qe,triangles:ut}=q0(Ge,c);for(const T of Qe)d.add(T);const at=()=>De?Object.values(be).reduce((T,P)=>T+P.triangles(),0):ut,Ye=()=>[...q,...W].reduce((T,P)=>T+(P.visible?P.geometry.userData.triangles:0),0),Rt=()=>pe?[...ke,pe]:ke,it=()=>Rt().reduce((T,P)=>T+(P.visible?P.geometry.userData.triangles:0),0),Xe=()=>{const T=Object.fromEntries(Object.entries(D).map(([re,_e])=>[re,_e.count])),P=[...Object.values(D),...Object.values(ce)].reduce((re,_e)=>re+_e.triangles(),0),ue=[...Object.values(D),...Object.values(ce)].filter(re=>re.count>0).length,ie=at(),we=De?Object.values(be).filter(re=>re.count>0).length:Qe.length;return{houses:l.length,nearHouses:oe.houses,triangles:Ye()+it()+oe.triangles+P+ie+(z+(U?.visible?de:0)+oe.edges)*2,ringTriangles:xe,ringShown:it(),ringTiles:ke.length,ringTilesShown:Rt().filter(re=>re.visible).length,farTriangles:b,farShown:Ye(),tiles:q.length+W.length,tilesShown:[...q,...W].filter(re=>re.visible).length,nearTriangles:oe.triangles,pieceTriangles:P,treeTriangles:ie,inkEdges:z+(U?.visible?de:0)+oe.edges,pieces:T,windows:oe.windows,shutters:oe.shutters,balconies:oe.balconies,drawCalls:[...q,...W].filter(re=>re.visible).length+Rt().filter(re=>re.visible).length+(l.length?1:0)+(U?.visible?1:0)+(oe.mesh?2:0)+ue+we,vertexBytes:E+oe.triangles*3*zs}};return d.userData={uniforms:c,stats:Xe,baseElevation:f,origin:t.origin,local:r,updateNear:$,cull:A,dispose(){M();for(const T of[...Object.values(D),...Object.values(ce)])T.dispose();for(const T of Object.values(be))T.dispose();h.dispose(),y.dispose(),d.traverse(T=>{T.geometry?.dispose?.(),T.material?.dispose?.()})}},d}const Ht=t=>typeof t=="string"?t:`#${t.getHexString()}`,ro=t=>[parseInt(t.slice(1,3),16),parseInt(t.slice(3,5),16),parseInt(t.slice(5,7),16)];function ar(t=512,e=20){let n=20261220;const i=()=>(n^=n<<13,n^=n>>>17,n^=n<<5,(n>>>0)%1e5/1e5),a=t/e,s=new Float32Array(e*e),p=new Float32Array(e*e),r=new Float32Array(e*e),f=new Float32Array(e*e);for(let d=0;d<e;d++)for(let v=0;v<e;v++){const h=d*e+v;s[h]=(v+.5+(i()-.5)*.9)*a,p[h]=(d+.5+(i()-.5)*.9)*a,r[h]=.94+i()*.06,f[h]=i()}const m=ro(Ko),u=ro(Nt),l=Math.SQRT1_2,g=Math.SQRT1_2,c=new Uint8Array(t*t*4);for(let d=0;d<t;d++)for(let v=0;v<t;v++){const h=Math.floor(v/a),y=Math.floor(d/a);let b=1e9,z=1e9,E=0,q=0,K=0;for(let Se=-1;Se<=1;Se++)for(let xe=-1;xe<=1;xe++){const ke=(h+xe+e)%e,$e=(y+Se+e)%e,pe=$e*e+ke,D=s[pe]+(h+xe-ke)*a,ne=p[pe]+(y+Se-$e)*a,j=Math.hypot(v+.5-D,d+.5-ne);j<b?(z=b,b=j,E=pe,q=D,K=ne):j<z&&(z=j)}const Z=(z-b)*.5,O=Math.max(0,1-Z/.8)*.36,A=Math.max(0,1-Z/5),_=((v+.5-q)*l+(d+.5-K)*g)/(b||1),V=A*(_>0?-.06*_:-.03*_),W=r[E]*(1+V),U=f[E]<.45?[1,.975,.935]:f[E]>.85?[.965,.965,.96]:[.995,.985,.965],de=(d*t+v)*4;for(let Se=0;Se<3;Se++)c[de+Se]=Math.max(0,Math.min(255,Math.round(m[Se]*W*U[Se]*(1-O)+u[Se]*O)));c[de+3]=255}return{width:t,height:t,data:c}}function rr(t=256,e=4){let n=9071;const i=()=>(n^=n<<13,n^=n>>>17,n^=n<<5,(n>>>0)%1e5/1e5),a=ro(mo),s=ro(Gs),p=ro(Tn),r=ro(Nt),f=t/e,m=Array.from({length:e*e},()=>({dir:i()<.5,tone:i(),pitch:5+Math.floor(i()*3)})),u=new Uint8Array(t*t*4);for(let l=0;l<t;l++)for(let g=0;g<t;g++){const c=Math.floor(g/f),d=Math.floor(l/f),v=m[d*e+c],h=g-c*f,y=l-d*f,b=Math.min(h,y,f-1-h,f-1-y);let z;if(b<2)z=p;else{const K=(v.dir?h:y)%v.pitch<1?.35:0;z=a.map((O,A)=>O+(s[A]-O)*(.25+.6*v.tone)).map((O,A)=>O*(1-K)+r[A]*K*.25+O*K*.75)}const E=(l*t+g)*4;for(let q=0;q<3;q++)u[E+q]=Math.max(0,Math.min(255,Math.round(z[q])));u[E+3]=255}return{width:t,height:t,data:u}}const Ts=t=>({type:"Feature",properties:{},geometry:t});function ir(t){if(typeof document>"u")return null;const e=Ks(t),{w:n,h:i,cell:a,x0:s,z0:p,dist:r}=e,f=(g,c,d)=>{let v=Math.imul(g|0,374761393)+Math.imul(c|0,668265263)+Math.imul(d,2147483647)|0;return v=Math.imul(v^v>>>13,1274126177),((v^v>>>16)>>>0)/4294967296},m=(g,c,d)=>{const v=Math.floor(g),h=Math.floor(c);let y=g-v,b=c-h;y=y*y*(3-2*y),b=b*b*(3-2*b);const z=f(v,h,d),E=f(v+1,h,d),q=f(v,h+1,d),K=f(v+1,h+1,d);return z+(E-z)*y+(q-z)*b+(z-E-q+K)*y*b},u=(g,c,d)=>{const v=Math.max(0,Math.min(1,(d-g)/(c-g)));return v*v*(3-2*v)},l=[];for(const[g,c,d]of[[js,.76,750],[Ht(To[0]),.46,420]]){const v=document.createElement("canvas");v.width=n,v.height=i;const h=v.getContext("2d");if(!h)return null;const y=h.createImageData(n,i),[b,z,E]=ro(g);for(let Z=0;Z<i;Z++)for(let O=0;O<n;O++){const A=s+(O+.5)*a,_=p+(Z+.5)*a,V=1+.35*(m(A/420,_/420,3)-.5)+.15*(m(A/140,_/140,4)-.5),W=1-u(-30,d*V,r[Z*n+O]),U=(Z*n+O)*4;y.data[U]=b,y.data[U+1]=z,y.data[U+2]=E,y.data[U+3]=Math.round(255*c*Math.pow(W,1.3))}h.putImageData(y,0,0);const q=s+n*a,K=p+i*a;l.push({url:v.toDataURL("image/png"),corners:[e.toLngLat(s,p),e.toLngLat(q,p),e.toLngLat(q,K),e.toLngLat(s,K)]})}return l}function lr(t,e,n,i={}){const a=[],s=n&&t.getLayer(n)?n:void 0,p=(h,y)=>{if(!e[h])return;const b=`m0-${h}`;t.getSource(b)||t.addSource(b,{type:"geojson",data:Ts(e[h])});for(const z of[].concat(y)){const E=`${b}-${z.type}`;t.addLayer({id:E,source:b,minzoom:12.8,...z},s),a.push(E)}},r=h=>["interpolate",["linear"],["zoom"],12.8,0,13.6,h],f=t.getStyle().layers.find(h=>h.type==="hillshade")?.id,m=e.origin?ir(e):null;if(m){const[h,y]=m;for(const[b,z,E]of[["paper",h,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",y,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!z)continue;const q=`m0-${b}`;t.getSource(q)||t.addSource(q,{type:"image",url:z.url,coordinates:z.corners}),t.addLayer({id:`${q}-fill`,source:q,type:"raster",minzoom:12.5,paint:{"raster-opacity":E,"raster-fade-duration":0,"raster-resampling":"linear"}},f||s),a.push(`${q}-fill`)}}const u=h=>["interpolate",["linear"],["zoom"],12.8,0,14,h*.2,15.8,h];p("yards",{type:"fill",paint:{"fill-color":Tn,"fill-opacity":u(.85),"fill-antialias":!1}});const l=h=>({type:"line",paint:{"line-color":mo,"line-opacity":u(h),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});p("yard_gardens",[{type:"fill",paint:{"fill-color":mo,"fill-opacity":u(.5),"fill-antialias":!1}},l(.3)]);try{e.yard_gardens&&!t.hasImage("m0-beds")&&t.addImage("m0-beds",rr(),{pixelRatio:2}),t.getSource("m0-yard_gardens")&&(t.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},s),a.push("m0-yard_gardens-beds"))}catch{}if(e.edge_fade?.length&&!t.getSource("m0-edge-fade")){t.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:e.edge_fade.map(h=>({type:"Feature",properties:{key:h.key,fade:h.fade},geometry:h.geometry}))}});for(const[h,y,b]of[["yards",Tn,.85],["yard_gardens",mo,.6]]){const z=`m0-edge-fade-${h}`;t.addLayer({id:z,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],h],paint:{"fill-color":y,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",b*.2,["get","fade"]],15.8,["*",b,["get","fade"]]]}},s),a.push(z)}}if(p("street",{type:"fill",paint:{"fill-color":Ht(Ko),"fill-opacity":r(.96)}}),p("gardens",[{type:"fill",paint:{"fill-color":mo,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},l(.3)]),t.getSource("m0-gardens"))for(const[h,y]of[["m0-gardens-wall",{"line-color":Ht(Eo[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":Nt,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])t.addLayer({id:h,source:"m0-gardens",type:"line",minzoom:14.5,paint:y},s),a.push(h);if(p("rough",[{type:"fill",paint:{"fill-color":mo,"fill-opacity":u(.85),"fill-antialias":!1}},l(.3)]),e.roads){const h=y=>["interpolate",["exponential",2],["zoom"],12.8,y*.122,19,y*9];p("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Nt,"line-opacity":r(.22),"line-width":h(7.2),"line-blur":.4}}]),t.getSource("m0-roads")&&(t.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Ht(is),"line-opacity":r(.9),"line-width":h(6),"line-blur":.3}},s),a.push("m0-roads-dust"))}p("squares",[{type:"fill",paint:{"fill-color":Ht(Ko),"fill-opacity":r(.96)}},{type:"line",paint:{"line-color":Nt,"line-opacity":r(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),p("worn",{type:"fill",paint:{"fill-color":Ht(rs),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),e.sidewalk||p("dirt",{type:"fill",paint:{"fill-color":Ht(is),"fill-opacity":r(.45)}});try{t.hasImage("m0-paving")||t.addImage("m0-paving",ar(),{pixelRatio:2});const h=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const y of["street","squares"])t.getSource(`m0-${y}`)&&(t.addLayer({id:`m0-${y}-stones`,source:`m0-${y}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":h}},s),a.push(`m0-${y}-stones`))}catch{}p("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":Ht(rs),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),p("carriageway",[{type:"line",minzoom:15,paint:{"line-color":Nt,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const g=e.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(g==="m0-kerb"&&!t.getSource("m0-kerb")&&t.addSource("m0-kerb",{type:"geojson",data:Ts(e.kerb)}),t.getSource(g)){const h=y=>["interpolate",["exponential",2],["zoom"],15,y*.5624,22,y*72];t.addLayer({id:"m0-kerb-joints",source:g,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":Nt,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":h(.95),...g==="m0-kerb"?{}:{"line-offset":h(-.5)},"line-dasharray":[.12,1.6]}},s),a.push("m0-kerb-joints")}const c={type:"line",paint:{"line-color":Ht(ls),"line-opacity":r(.26),"line-width":2,"line-blur":2}};p("shadows",[{type:"fill",paint:{"fill-color":Ht(ls),"fill-opacity":r(.38),"fill-antialias":!1}},...e.shadow_edge?[]:[c]]),p("shadow_edge",c),t.getSource("m0-lots")||t.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(e.lots??[]).map(h=>({type:"Feature",properties:{id:h.id},geometry:{type:"Polygon",coordinates:[[...h.polygon,h.polygon[0]]]}}))}});const d=h=>["interpolate",["linear"],["zoom"],12.8,0,13.6,h,15.2,h,16.2,0];t.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":To[0],"fill-opacity":d(.55),"fill-antialias":!1}},s),t.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":Nt,"line-opacity":d(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},s),a.push("m0-lots-fill","m0-lots-ink"),e.street&&(t.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":Nt,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},s),a.push("m0-street-ink"));let v=!1;return i.show&&i.referenceUrl&&fetch(i.referenceUrl).then(h=>h.ok?h.json():null).then(h=>{if(v||!h?.image||h.corners?.length!==4||t.getSource("m0-reference"))return;t.addSource("m0-reference",{type:"image",url:h.image,coordinates:h.corners});const y=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(b=>t.getLayer(b))??s;t.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},y),a.push("m0-reference-raster")}).catch(()=>{}),()=>{v=!0;for(const h of a)t.getLayer(h)&&t.removeLayer(h);for(const h of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])t.getSource(`m0-${h}`)&&t.removeSource(`m0-${h}`)}}const wn=(t,e)=>(t+180)/360*e,Mn=(t,e)=>(1-Math.asinh(Math.tan(t*Math.PI/180))/Math.PI)/2*e;async function cr(t){const e=await createImageBitmap(new Blob([t],{type:"image/webp"})),i=(typeof OffscreenCanvas<"u"?new OffscreenCanvas(e.width,e.height):Object.assign(document.createElement("canvas"),{width:e.width,height:e.height})).getContext("2d",{willReadFrequently:!0});i.drawImage(e,0,0);const{data:a,width:s,height:p}=i.getImageData(0,0,e.width,e.height),r=new Float32Array(s*p);for(let f=0;f<r.length;f++)r[f]=a[f*4]*256+a[f*4+1]+a[f*4+2]/256-32768;return{h:r,size:s}}async function fr(t,e,n=14){const i=new ya(t),a=2**n,[s,p]=[Math.floor(wn(e[0],a)),Math.floor(wn(e[2],a))],[r,f]=[Math.floor(Mn(e[3],a)),Math.floor(Mn(e[1],a))],m=new Map,u=[];for(let g=s;g<=p;g++)for(let c=r;c<=f;c++)u.push(i.getZxy(n,g,c).then(d=>d?.data?cr(d.data):null).then(d=>{d&&m.set(`${g}/${c}`,d)}));await Promise.all(u);const l=(g,c)=>{const d=Math.floor(g),v=Math.floor(c),h=m.get(`${d}/${v}`);if(!h)return null;const y=Math.min(h.size-1,Math.max(0,Math.floor((g-d)*h.size))),b=Math.min(h.size-1,Math.max(0,Math.floor((c-v)*h.size)));return h.h[b*h.size+y]};return(g,c)=>{const d=m.values().next().value?.size||256,v=wn(g,a)*d-.5,h=Mn(c,a)*d-.5,y=v-Math.floor(v),b=h-Math.floor(h),z=(O,A)=>l((Math.floor(v)+O+.5)/d,(Math.floor(h)+A+.5)/d),E=z(0,0),q=z(1,0),K=z(0,1),Z=z(1,1);return E===null||q===null||K===null||Z===null?E??q??K??Z:(E*(1-y)+q*y)*(1-b)+(K*(1-y)+Z*y)*b}}const hr=`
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
}`,ur=`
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
}`;function dr(t=96){const e=[],n=[],i=[],a=[];for(const f of[0,.5,1]){const m=e.length/3;for(let u=0;u<=t;u++){const l=-1+2*u/t;e.push(l,0,0,l,0,0),n.push(0,1),i.push(f,f)}for(let u=0;u<t;u++){const l=m+u*2;a.push(l,l+2,l+1,l+1,l+2,l+3)}}const s=new Kt;s.setAttribute("position",new io(e,3)),s.setAttribute("aTop",new io(n,1)),s.setAttribute("aLayer",new io(i,1)),s.setIndex(a);const p={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new go(.59,1/3)},uShow:{value:1},uNear:{value:new Me(Sa)},uFar:{value:new Me(Ea)},uFoot:{value:new Me(Jo)},uInk:{value:new Me(Nt)}},r=new Vt(s,new Po({uniforms:p,vertexShader:hr,fragmentShader:ur,transparent:!0,depthTest:!0,depthWrite:!1,side:Ro}));return r.frustumCulled=!1,r.renderOrder=-10,r.name="horizon-hills",r.userData.uniforms=p,r}const pr=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,mr=`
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
}`;function gr(){const t=new Kt;t.setAttribute("position",new io([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),t.setIndex([0,1,2,0,2,3]);const e={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new go(.59,1/3)},uShow:{value:1},uShade:{value:new Me(Ta)},uBlue:{value:new Me(Ba)},uPale:{value:new Me(Bs)},uWhite:{value:new Me(Ua)},uFar:{value:new Me(Jo)},uLine:{value:new Me(Ga)}},n=new Vt(t,new Po({uniforms:e,vertexShader:pr,fragmentShader:mr,transparent:!0,depthTest:!0,depthWrite:!1}));return n.frustumCulled=!1,n.renderOrder=-11,n.name="clouds",n.userData.uniforms=e,n}const Zs=[0,10.5,22.3,33.9,48],kn=6,_s=.17,zn=.55;function Is(t,e,n){const a=[0],s=u=>[e*Math.sin(u),t*Math.cos(u)];let p=s(0);for(let u=1;u<=4096;u++){const l=s(u/4096*Math.PI*2);a.push(a[u-1]+Math.hypot(l[0]-p[0],l[1]-p[1])),p=l}const r=a[4096],f=[];let m=0;for(let u=0;u<n;u++){const l=u/n*r;for(;a[m+1]<l;)m++;const g=(l-a[m])/(a[m+1]-a[m]||1);f.push(s((m+g)/4096*Math.PI*2))}return f}function vr(t=6.7,e=Zs){const n=Lo(Ee.stone),i=[],a=[0,0,1],s=[0,1,0],p=[0,-1,0],r=t/2,f=t*.62/2,m=.48,u=(c,d,v,h,y=0,b=1)=>n.quad([c,v,y],[d,v,y],[d,h,y],[c,h,y],a,b);for(let c=0;c<3;c++){const d=e[c],v=e[c+1],h=1.5,y=c===0?0:1.1,b=v-h,z=Math.min(d+y+(c===0?4.9:4.1),b-f-.7),E=d+y;y&&u(-r,r,d,E),u(-r,-f,E,z),u(f,r,E,z);const q=[];for(let O=0;O<=kn;O++){const A=Math.PI-O/kn*Math.PI;q.push([Math.cos(A)*f,z+Math.sin(A)*f])}for(let O=0;O<kn;O++){const[A,_]=[q[O],q[O+1]];n.quad([A[0],A[1],0],[_[0],_[1],0],[_[0],b,0],[A[0],b,0],a),n.quad([A[0],A[1],0],[_[0],_[1],0],[_[0],_[1],-1.5],[A[0],A[1],-1.5],[-(A[0]+_[0])/2,z-(A[1]+_[1])/2,0],zn*.92),n.tri([A[0],A[1],-1.5],[_[0],_[1],-1.5],[0,z,-1.5],a,_s),i.push([[A[0],A[1],.03],[_[0],_[1],.03],"arch"])}u(-r,-f,z,b),u(f,r,z,b),n.quad([-f,E,-1.5],[f,E,-1.5],[f,z,-1.5],[-f,z,-1.5],a,_s),n.quad([-f,E,0],[-f,E,-1.5],[-f,z,-1.5],[-f,z,0],[1,0,0],zn),n.quad([f,E,0],[f,E,-1.5],[f,z,-1.5],[f,z,0],[-1,0,0],zn),n.quad([-f,E,0],[f,E,0],[f,E,-1.5],[-f,E,-1.5],s,1.02),i.push([[-f,E,.03],[-f,z,.03],"arch"],[[f,E,.03],[f,z,.03],"arch"]),y&&i.push([[-f,E,.03],[f,E,.03],"arch"]);for(const[O,A]of[[-f-.5,-f],[f,f+.5]])u(O,A,z-.3,z,.12,1.03);const K=.5;u(-r-m,-r+m,E,b-.6,K,1.03),n.quad([-r-m,E,0],[-r-m,E,K],[-r-m,b-.6,K],[-r-m,b-.6,0],[-1,0,0],.95),n.quad([-r+m,E,0],[-r+m,E,K],[-r+m,b-.6,K],[-r+m,b-.6,0],[1,0,0],.95),u(-r-m-.14,-r+m+.14,b-.6,b,K+.1,1.05),i.push([[-r-m,E,K],[-r-m,b-.6,K],"column"],[[-r+m,E,K],[-r+m,b-.6,K],"column"]);const Z=.62;u(-r,r,b,v,Z,1.04),n.quad([-r,b,0],[r,b,0],[r,b,Z],[-r,b,Z],p,.8),n.quad([-r,v,0],[r,v,0],[r,v,Z],[-r,v,Z],s,1.06),i.push([[-r,b,Z],[r,b,Z],"band"],[[-r,v,Z],[r,v,Z],"course"])}const l=e[3],g=e[4];return u(-r,r,l,g-1.4),u(-r-.42,-r+.42,l+1,g-1.4,.3,1.03),n.quad([-r-.42,l+1,0],[-r-.42,l+1,.3],[-r-.42,g-1.4,.3],[-r-.42,g-1.4,0],[-1,0,0],.95),n.quad([-r+.42,l+1,0],[-r+.42,l+1,.3],[-r+.42,g-1.4,.3],[-r+.42,g-1.4,0],[1,0,0],.95),i.push([[-r-.42,l+1,.3],[-r-.42,g-1.4,.3],"column"],[[-r+.42,l+1,.3],[-r+.42,g-1.4,.3],"column"]),u(-r,r,l,l+1,.3,1.03),n.quad([-r,l+1,0],[r,l+1,0],[r,l+1,.3],[-r,l+1,.3],s,1.06),i.push([[-r,l+1,.3],[r,l+1,.3],"band"]),u(-r,r,g-1.4,g,.7,1.05),n.quad([-r,g-1.4,0],[r,g-1.4,0],[r,g-1.4,.7],[-r,g-1.4,.7],p,.8),i.push([[-r,g-1.4,.7],[r,g-1.4,.7],"band"],[[-r,g,.7],[r,g,.7],"rim"]),{geometry:n.finish(),edges:i}}const $o={rim:In.landmark*1.5,course:In.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function yr(t={},e=co()){const n=(t.length_m??188)/2,i=(t.width_m??156)/2,a=t.height_m??48,s=t.bays??80,p=Zs.map(D=>D*a/48),r=Is(n,i,s),f=Math.hypot(r[1][0]-r[0][0],r[1][1]-r[0][1]),{geometry:m,edges:u}=vr(f,p),l=Io(e),g=new Me(Qo),c=new to;c.name="amphitheatre";const d=[],v=[],h=[];for(let D=0;D<s;D++){const ne=r[D],j=r[(D+1)%s],ce=Math.hypot(j[0]-ne[0],j[1]-ne[1]),ve=(j[0]-ne[0])/ce,ye=(j[1]-ne[1])/ce,Te=[(ne[0]+j[0])/2,(ne[1]+j[1])/2];let be=[ye,-ve];be[0]*Te[0]+be[1]*Te[1]<0&&(be=[-be[0],-be[1]]);const De=[ve,0,ye],qe=[be[0],0,be[1]],st=De[2]*qe[0]-De[0]*qe[2]>0?-1:1,Ze=ce/f*st,oe={o:[Te[0],0,Te[1]],x:[De[0]*Ze,0,De[2]*Ze],z:qe};h.push(oe),$t(d,oe.o,oe.x,[0,1,0],oe.z,g);for(const[M,$,B]of u){const se=Qe=>[oe.o[0]+oe.x[0]*Qe[0]+oe.z[0]*Qe[2],Qe[1],oe.o[2]+oe.x[2]*Qe[0]+oe.z[2]*Qe[2]],Re=se(M),Ge=se($);v.push(Re[0],Re[1],Re[2],Ge[0],Ge[1],Ge[2],$o[B]??1)}}const y=ao(m,l,"arcade.bay",s);y.fill([d]),c.add(y.object);const b=[],z=[],E=[],q=[];let K=0;const Z=new Me(Us),O=(D,ne,j,ce,ve)=>{const ye=[ne[0]-D[0],ne[1]-D[1],ne[2]-D[2]],Te=[j[0]-D[0],j[1]-D[1],j[2]-D[2]];let be=[ye[1]*Te[2]-ye[2]*Te[1],ye[2]*Te[0]-ye[0]*Te[2],ye[0]*Te[1]-ye[1]*Te[0]];be[0]*ve[0]+be[1]*ve[1]+be[2]*ve[2]<0&&([ne,j]=[j,ne],be=be.map(qe=>-qe));const De=Math.hypot(...be)||1;for(const qe of[D,ne,j])b.push(...qe),z.push(be[0]/De,be[1]/De,be[2]/De),E.push(ce.r,ce.g,ce.b),q.push(Math.max(0,qe[1]));K++},A=D=>g.clone().multiplyScalar(D),_=Math.min(n,i)*.69,V=1.5,W=[[0,a,null],[2.6,a,A(1.03)],[2.6,a*.86,A(.92)],[13,a*.74,A(.97)],[13,a*.66,A(.88)],[_*.55,a*.36,A(.99)],[_-4,a*.09,A(.95)],[_,a*.09,A(1)],[_,V,A(.86)]],U=(D,ne)=>Is(n-D,i-D,s).map(j=>[j[0],ne,j[1]]);let de=U(W[0][0],W[0][1]);for(let D=1;D<W.length;D++){const ne=U(W[D][0],W[D][1]);for(let j=0;j<s;j++){const ce=(j+1)%s,ye=Math.abs(W[D][1]-W[D-1][1])<1e-6?[0,1,0]:[-de[j][0],Math.abs(W[D][0]-W[D-1][0])>.1?Math.hypot(de[j][0],de[j][2]):0,-de[j][2]];O(de[j],de[ce],ne[ce],W[D][2],ye),O(de[j],ne[ce],ne[j],W[D][2],ye)}if(D===3||D===5||D===6)for(let j=0;j<s;j++){const ce=(j+1)%s;v.push(...ne[j],...ne[ce],$o.seat)}if(D===1)for(let j=0;j<s;j++){const ce=(j+1)%s;v.push(...ne[j],...ne[ce],$o.band)}de=ne}for(let D=0;D<s;D++)O(de[D],de[(D+1)%s],[0,V,0],Z,[0,1,0]);const Se=A(.5);for(let D=0;D<s;D+=2){const ne=h[D],j=p[3]+(a-p[3])*.42,ce=.75,ve=(Te,be)=>[ne.o[0]+ne.x[0]*Te+ne.z[0]*.06,be,ne.o[2]+ne.x[2]*Te+ne.z[2]*.06],ye=[ve(-ce,j),ve(ce,j),ve(ce,j+1.7),ve(-ce,j+1.7)];O(ye[0],ye[1],ye[2],Se,ne.z),O(ye[0],ye[2],ye[3],Se,ne.z);for(let Te=0;Te<4;Te++)v.push(...ye[Te],...ye[(Te+1)%4],$o.window)}const xe=new Kt,ke=b.length/3;xe.setAttribute("position",new He(new Float32Array(b),3)),xe.setAttribute("normal",new He(new Float32Array(z),3)),xe.setAttribute("color",new He(new Float32Array(E),3)),xe.setAttribute("height",new He(new Float32Array(q),1)),xe.setAttribute("mat",new He(new Float32Array(ke).fill(Ee.stone),1)),xe.setAttribute("ruv",new He(new Float32Array(ke*2),2));const $e=new Vt(xe,l);$e.name="bowl",c.add($e);const pe=Go(new Float32Array(v),{...e,uInkFade:{value:new go(2600,7e3)}},{opacity:.8});return pe.name="amphitheatre-ink",c.add(pe),c.traverse(D=>{D.frustumCulled=!1}),c.userData={triangles:s*m.userData.triangles+K+v.length/7*2,edges:v.length/7,dispose(){y.dispose(),xe.dispose(),l.dispose(),pe.geometry.dispose(),pe.material.dispose()}},c}function br(t){const e=t.geometry,n=new Kt,i=e.attributes.position.clone();t.updateMatrixWorld(!0),i.applyMatrix4(t.matrixWorld),n.setAttribute("position",i),e.index&&n.setIndex(e.index.clone());const a=i.count,s=e.attributes.color,p=new Float32Array(a*3);for(let r=0;r<a;r++)p[r*3]=s?s.getX(r):1,p[r*3+1]=s?s.getY(r):1,p[r*3+2]=s?s.getZ(r):1;return n.setAttribute("color",new He(p,3)),n.computeVertexNormals(),n.setAttribute("height",new He(new Float32Array(a).fill(10),1)),n.setAttribute("mat",new He(new Float32Array(a),1)),n.setAttribute("ruv",new He(new Float32Array(a*2),2)),n.computeBoundingBox(),n.userData.triangles=(e.index?e.index.count:a)/3,n.userData.height=n.boundingBox.max.y,n}function xr(t){const e=t.attributes.position,n=t.attributes.color;let i=1/0,a=-1/0;for(let u=0;u<e.count;u++)n.getY(u)>n.getX(u)&&(i=Math.min(i,e.getY(u)),a=Math.max(a,e.getY(u)));const s=new Me(Oa),p=new Me(_n[0]),r=new Me(Na),f=new Me(On),m=new Me;for(let u=0;u<e.count;u++){if(n.getY(u)>n.getX(u)){const l=(e.getY(u)-i)/Math.max(1e-6,a-i);l<.5?m.copy(s).lerp(p,l*2):m.copy(p).lerp(r,(l-.5)*2)}else m.copy(f);n.setXYZ(u,m.r,m.g,m.b)}return n.needsUpdate=!0,t}function wr(t,e){const n=new Map,i={ready:!1,failed:!1,get(a,s=1){for(const p of[s,1,2,0])if(n.has(`${a}_LOD${p}`))return n.get(`${a}_LOD${p}`);return null}};return new Ds().load(t,a=>{a.scene.traverse(s=>{if(!s.isMesh)return;const p=br(s);n.set(s.name,/^(pine|cypress)_/.test(s.name)?xr(p):p)}),i.ready=!0,e?.()},void 0,()=>{i.failed=!0,console.warn("[city kit] failed to load",t)}),i}function Mr(t,e){const n=[];for(const i of Object.values(t??{}))for(const a of e){const s=i?.[a];s?.author&&n.push(`${a}: ${s.author} (${String(s.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return n.length?`Kit models, made low poly: ${n.join(", ")}`:""}const Do=Array.isArray(Vo?.landmarks)?Vo.landmarks:[],An=Array.isArray(Vo?.cities)?Vo.cities:[],_t=10,Sn=2,Fs="#6babbc",Rs=13.5,Cn=90,Ps=0,En=16.6,kr=55,zr=6e3,Ar=40075e3,Sr="#ecdcb8",Er="#d8b26e",Xs="#4e3a2a",Tr=35,Ls=.35,Js=.7,_r=t=>Ls+(Js-Ls)*It(Cn,Cn*4,t),Ir=.07,Fr=.12,It=(t,e,n)=>{const i=Math.min(1,Math.max(0,(n-t)/(e-t)));return i*i*(3-2*i)},qs=(t,e)=>Ar*Math.cos(t*Math.PI/180)/(512*Math.pow(2,e)),Rr=(t,e)=>Math.max(1,Cn*e/(Number(t)||100)),Pr=(t,e)=>!Number.isFinite(e)||(t.from??-1/0)<=e&&e<=(t.to??1/0),Lr=(t,e,n)=>Math.sin(t*.045+Math.sin(n*.03)*2.1)*.5+Math.sin(n*.052+e*.04+1.7)*.35+Math.sin((t+n)*.11+.6)*.15,Nn=new Os({color:Xs,transparent:!0,opacity:Js}),qr=(t,e,n,i=null,a=null)=>{const s=t.geometry.index?t.geometry.toNonIndexed():t.geometry.clone();s.deleteAttribute("uv");const p=s.attributes.position,r=new Me(e),f=new Float32Array(p.count*3),m=new Float32Array(p.count),u=new Ft;for(let c=0;c<p.count;c++){u.fromBufferAttribute(p,c).applyMatrix4(t.matrixWorld);const d=i&&a?a(u):0,v=i?1-.4*d:1+Ir*Lr(u.x,u.y,u.z)-Fr*(1-Math.min(1,u.y/(n*.35)));f[c*3]=r.r*v,f[c*3+1]=r.g*(i?1-.46*d:v),f[c*3+2]=r.b*(i?1-.54*d:v),m[c]=Math.max(0,u.y)}s.setAttribute("color",new He(f,3)),s.computeVertexNormals(),t.geometry=s,i?(s.setAttribute("height",new He(m,1)),t.material=Io(i.uniforms)):t.material=new Ws({vertexColors:!0,flatShading:!0});const l=new Ns(s,Tr);if(i){const c=l.attributes.position,d=[],v=new Ft,h=new Ft;for(let y=0;y<c.count;y+=2){v.fromBufferAttribute(c,y).applyMatrix4(t.matrixWorld),h.fromBufferAttribute(c,y+1).applyMatrix4(t.matrixWorld);const b=v.distanceTo(h);Math.max(v.y,h.y)>n*.8&&(b<2||Math.abs(v.y-h.y)>b*.7)||d.push(c.getX(y),c.getY(y),c.getZ(y),c.getX(y+1),c.getY(y+1),c.getZ(y+1))}l.setAttribute("position",new io(d,3))}const g=new Cs(l,Nn);t.add(g)},Wr=(t,e,n=null)=>{const i=t.scene;i.updateMatrixWorld(!0);const a=new va().setFromObject(i),s=a.getSize(new Ft),p=s.x>s.z?"x":"z",r=(Number(e.length_m)||100)/Math.max(s.x,s.z),f=a.getCenter(new Ft),m=new to;i.position.set(-f.x,-a.min.y,-f.z),m.add(i),m.scale.setScalar(r);const u=p==="x"?Math.PI/2:0;m.rotation.y=u-(Number(e.bearing)||0)*Math.PI/180,m.updateMatrixWorld(!0);const l=s.y*r,g=new Set(Array.isArray(e.ground)?e.ground:[]),c=[];m.traverse(h=>{h.isMesh&&c.push(h)});let d=null;if(n){const h=Math.max(s.x,s.z)*r/2,y=Math.min(s.x,s.z)*r/2,b=-m.rotation.y,z=Math.cos(b),E=Math.sin(b),q=A=>{const _=A.x*z+A.z*E,V=-A.x*E+A.z*z;return p==="x"?Math.hypot(_/h,V/y):Math.hypot(_/y,V/h)},K=1.5,Z=[],O=new Ft;for(const A of c){const _=A.geometry.attributes.position;for(let V=0;V<_.count;V++){O.fromBufferAttribute(_,V).applyMatrix4(A.matrixWorld);const W=Math.max(0,Math.floor(O.y/K));Z[W]=Math.max(Z[W]??0,q(O))}}d=A=>{const _=Math.max(0,Math.floor(A.y/K)),V=Math.max(Z[_]??0,Z[_+1]??0,Z[_-1]??0)||1,W=(V-q(A))/V;return It(.004,.02,W)*(1-It(.1,.16,W))}}for(const h of c){const y=`${h.name} ${h.material?.name||""}`;qr(h,[...g].some(b=>y.includes(b))?n?Us:Er:n?Qo:Sr,l,n,d)}m.traverse(h=>{h.frustumCulled=!1});const v=new to;return v.add(m),v};function Vr(t,{beforeId:e,year:n}={}){let i=Number(n);const a=new ua,s=new da;s.add(new pa(16777215,1.9));const p=new ma(16774102,1.6);p.position.set(-.6,1,-.5),s.add(p);let r=null;const f=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),m=f?co():null,u=f?{uniforms:{...m,uFade:{value:1},uRise:{value:1}}}:null,l=f?new to:null;if(l){l.name="horizon",l.add(gr()),l.add(dr()),l.visible=!1,s.add(l);const M=()=>{try{t.setSky({"sky-color":Bs,"horizon-color":Jo,"fog-color":js,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};t.isStyleLoaded?.()&&M(),t.once("load",M),t.once("idle",M);const $=()=>{const B=t.getZoom()>=15?"none":"visible";for(const se of["mountains","forests","chart-ridges","chart-tufts"])try{t.getLayer(se)&&(t.getLayoutProperty(se,"visibility")??"visible")!==B&&t.setLayoutProperty(se,"visibility",B)}catch{}};t.on("zoomend",$),t.on("idle",$)}const g=new Map,c=M=>{const $=g.get(M.id);if($)return typeof $=="string"?null:$;if(u&&M.city_look?.kind==="amphitheatre"){const B=yr({length_m:M.length_m,...M.city_look},u.uniforms);B.rotation.y=-((Number(M.bearing)||0)*Math.PI)/180;const se=new to;return se.add(B),se.visible=!1,s.add(se),g.set(M.id,se),se}return g.set(M.id,"pending"),new Ds().load(M.model,B=>{const se=Wr(B,M,u);se.visible=!1,s.add(se),g.set(M.id,se),t.triggerRepaint()},void 0,()=>{g.set(M.id,"failed"),console.warn("[map-landmarks] model failed to load",M.model)}),null},d="landmarks-credit",v=[...new Set(Do.map(M=>M.attribution).filter(Boolean))].join(" · ");try{t.addSource(d,{type:"geojson",attribution:v,data:{type:"FeatureCollection",features:Do.map(M=>({type:"Feature",properties:{id:M.id},geometry:{type:"Point",coordinates:[M.lng,M.lat]}}))}}),t.addLayer({id:d,type:"circle",source:d,minzoom:Ps,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const h=M=>({dem:`city-dem-${M.id}`,water:`city-water-${M.id}`});for(const M of An){const{dem:$,water:B}=h(M);try{if(M.terrain&&!t.getSource($)&&(t.addSource($,{type:"raster-dem",url:`pmtiles://${location.origin}${M.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:M.terrain_maxzoom||12,attribution:M.attribution||""}),t.addSource(`${$}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${M.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:M.terrain_maxzoom||12}),t.addLayer({id:`${$}-shade`,type:"hillshade",source:`${$}-shade`,minzoom:_t-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],_t-1,0,_t+1,.5],"hillshade-illumination-direction":315}},e&&t.getLayer(e)?e:void 0)),M.water&&!t.getSource(B)){t.addSource(B,{type:"geojson",data:`${location.origin}${M.water}`});const se=e&&t.getLayer(e)?e:void 0;t.addLayer({id:`${B}-area`,type:"fill",source:B,minzoom:_t-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":Fs,"fill-opacity":["interpolate",["linear"],["zoom"],_t-1,0,_t,1]}},se),t.addLayer({id:`${B}-river`,type:"line",source:B,minzoom:_t-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":Fs,"line-width":["interpolate",["exponential",2],["zoom"],_t-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],_t-1,0,_t,1]}},se),t.addLayer({id:`${B}-ink`,type:"line",source:B,minzoom:_t,filter:["==",["get","kind"],"area"],paint:{"line-color":Xs,"line-width":.8,"line-opacity":.6}},se)}}catch(se){console.warn("[map-landmarks] city pack left out",M.id,se)}}let y=null;const b=()=>{if(t.getZoom()<_t)return null;const{lng:M,lat:$}=t.getCenter();return An.find(B=>B.terrain&&M>=B.bbox[0]&&M<=B.bbox[2]&&$>=B.bbox[1]&&$<=B.bbox[3])||null},z=f&&/[?&]ref=1\b/.test(location.search),E=13.3,q=18.2,K=17,Z=14.2,O=15.9,A=16.2,_=M=>{if(!f)return Sn;const $=Math.min(1,Math.max(0,(M-12)/(E-12)));return Math.round((Sn+(1-Sn)*$)*4)/4};let V=null;const W=()=>{const M=b(),$=M?h(M).dem:null,B=$?_(t.getZoom()):null;if(!($===y&&B===V)){y=$,V=B;try{t.setTerrain($?{source:$,exaggeration:B}:null)}catch{}}};t.on("moveend",W),t.on("zoomend",W),f&&t.on("zoom",W),W();const U=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),de=new Map,Se=M=>{if(!M.fabric||M.fabric_preview&&!U)return null;const $=de.get(M.id);return $?$==="pending"?null:$:(de.set(M.id,"pending"),fetch(M.fabric).then(B=>B.json()).then(B=>{de.set(M.id,{boxes:B.boxes||[],group:null,grounded:!1,origin:{lng:M.fabric_origin[0],lat:M.fabric_origin[1]}}),t.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",M.id)),null)},xe=(M,$)=>{try{const B=t.queryTerrainElevation([M,$]);return Number.isFinite(B)?Math.max(0,B):null}catch{return null}},ke=M=>{const $=!!t.terrain&&xe(M.origin.lng,M.origin.lat)!==null;return M.group&&(M.grounded||!$)||(M.group&&(s.remove(M.group),M.group.traverse(B=>{B.geometry?.dispose?.(),B.material?.dispose?.()})),M.group=za(M.boxes,M.origin,$?(B,se)=>xe(B,se)??0:()=>0),M.grounded=$,M.group.visible=!1,s.add(M.group)),M.group},$e="/timemap/assets/kit/kit-roman.glb",pe=["amphora","dolium","bowl"],D=f?wr($e,()=>t.triggerRepaint()):null;f&&fetch("/timemap/assets/kit/credits.json").then(M=>M.ok?M.json():null).then(M=>{const $=Mr(M,pe),B=An.find(ut=>ut.plan||ut.street_m0);if(!$||!B||t.getSource("city-kit-credit"))return;const[se,Re,Ge,Qe]=B.bbox;t.addSource("city-kit-credit",{type:"geojson",attribution:$,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(se+Ge)/2,(Re+Qe)/2]}}}),t.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:q-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const ne=new Map,j=M=>{const $=M.plan||M.street_m0;if(!f||!$)return null;const B=ne.get(M.id);return B?B==="pending"?null:B:(ne.set(M.id,"pending"),fetch($).then(se=>se.json()).then(se=>{const Re={data:se,dem:null,group:null,grounded:!1,retry:!0,removeGround:lr(t,se,e,M.reference?{referenceUrl:M.reference,show:z}:void 0)};ne.set(M.id,Re),t.triggerRepaint();const Ge=se.lots.flatMap(Ye=>Ye.polygon).concat([se.origin]),Qe=Ge.map(Ye=>Ye[0]),ut=Ge.map(Ye=>Ye[1]),at=M.water?fetch(`${location.origin}${M.water}`).then(Ye=>Ye.json()).catch(()=>null):Promise.resolve(null);Promise.all([fr(`${location.origin}${M.terrain}`,[Math.min(...Qe)-.019,Math.min(...ut)-.014,Math.max(...Qe)+.019,Math.max(...ut)+.014],M.terrain_maxzoom||12),at]).then(([Ye,Rt])=>{Re.water=Rt,Re.dem=Ye,Re.grounded=!1,Re.retry=!0,t.triggerRepaint()}).catch(Ye=>console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",Ye))}).catch(()=>console.warn("[map-landmarks] street failed to load",M.id)),null)};f&&typeof window<"u"&&(window.__m0=ne);const ce=M=>{const $=!!t.terrain&&V===1&&(M.dem||(xe(...M.data.origin)??0)>.5);if(M.group&&(M.grounded||!$||!M.retry))return M.group;M.group&&(s.remove(M.group),M.group.userData.dispose());let B=0;const se=M.dem?(Qe,ut)=>M.dem(Qe,ut):xe,Re=$?se(...M.data.origin)??0:0,Ge=(Qe,ut)=>{const at=se(Qe,ut);return at===null||at<=.5?(B++,Re):at};return M.group=sr(M.data,$?Ge:()=>0,{uniforms:m,kit:D,groundFar:$&&M.dem?M.dem:null,water:M.water??null}),M.grounded=$&&B===0,M.retry=!1,M.group.visible=!1,s.add(M.group),M.group},ve=()=>{for(const M of ne.values())if(M!=="pending"&&(M.data.views?.hero||M.data.view))return M.data.views?.hero||M.data.view;return null};t.on("idle",()=>{for(const M of[...de.values(),...ne.values()])M==="pending"||!M.group||M.grounded||!t.terrain||(M.retry=!0,t.triggerRepaint())});let ye=[];const Te={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(M,$){r=new ga({canvas:M.getCanvas(),context:$,antialias:!0}),r.autoClear=!1,r.info.autoReset=!1},render(M,$){if(!r)return;const B=t.getZoom();if(ye=[],B<Ps)return;r.info.reset();const se=t.getCanvas(),Re=se.clientWidth,Ge=se.clientHeight,Qe=t.getCenter(),ut=qs(Qe.lat,B),at=t.transform?.cameraToCenterDistance||1.5*Ge,Ye=.5*Ge/at,Rt=at*ut,it=t.getBearing()*Math.PI/180,Xe=t.getPitch()*Math.PI/180,T=[Math.sin(it),-Math.cos(it)],P=Rt*Math.sin(Xe),ue=(J,G)=>{const me=(J-Qe.lng)*111320*Math.cos(Qe.lat*Math.PI/180)+T[0]*P,Le=-(G-Qe.lat)*110574+T[1]*P;return Math.hypot(me,Le,Rt*Math.cos(Xe))};if(m){const J=m;J.uCenterW.value=at,J.uMPerW.value=ut;const G=Za(Rt);J.uHaze.value.set(G.haze[0],G.haze[1]),J.uInkFade.value.set(G.ink[0],G.ink[1]),J.uResolution.value.set(M.drawingBufferWidth,M.drawingBufferHeight),J.uPx.value=(1.5+.5*It(17.5,19,B))*(window.devicePixelRatio||1)*(.27+.73*It(14.5,17.5,B))*(1+.12*It(18,19.2,B))}const ie=J=>{if(!t.terrain)return 0;const G=(Number(J.length_m)||100)*.9/111320;let me=1/0;for(let Le=0;Le<8;Le++){const We=Le/8*Math.PI*2;try{const Ue=t.queryTerrainElevation([J.lng+G*Math.cos(We)/Math.cos(J.lat*Math.PI/180),J.lat+G*Math.sin(We)]);Number.isFinite(Ue)&&(me=Math.min(me,Ue))}catch{}}return Number.isFinite(me)?Math.max(0,me):0},we=J=>{if(!f||!t.terrain||!J.city_look)return null;for(const G of ne.values()){if(G==="pending"||!G.dem)continue;const me=G.dem(J.lng,J.lat);if(Number.isFinite(me)&&me>.5)return me*(V??1)}return null},re=$?.shaderData?.variantName==="globe",_e=$&&$.defaultProjectionData?$.defaultProjectionData.mainMatrix:$;let et=!1,le=null;const Pe=f?b():null,Be=Pe?j(Pe):null;if(Be&&B>=Z){const J=ce(Be);s.children.forEach(Ot=>{Ot.isGroup&&Ot!==l&&(Ot.visible=Ot===J)}),J.updateMatrixWorld(!0);const[G,me]=Be.data.origin,Le=J.userData.baseElevation;a.projectionMatrix=new eo().fromArray(_e).multiply(new eo().fromArray(fn([G,me],Le,re)));const We=J.userData.uniforms,Ue=new es(0,0,1,0).applyMatrix4(a.projectionMatrix.clone().invert());Math.abs(Ue.w)>1e-12&&We.uEye.value.set(Ue.x/Ue.w,Ue.y/Ue.w,Ue.z/Ue.w);const Pt=It(14.5,17.5,B);We.uFade.value=Be.grounded?1:0;const[Lt,qo]=J.userData.local([Qe.lng,Qe.lat]);J.userData.updateNear({eye:[Lt-T[0]*P,qo-T[1]*P],forward:T,ahead:P*.6,enabled:Be.grounded&&B>=q});for(const Ot of["ink","ink-near","ink-back"]){const Dt=J.getObjectByName(Ot);Dt&&(Dt.material.uniforms.uOpacity.value=.25+.65*Pt)}const fo=new es(Lt+T[0]*6e4,0,qo+T[1]*6e4,1).applyMatrix4(a.projectionMatrix);let Zt=null;for(const Ot of l.children)Zt=Ot.userData.uniforms,Zt.uHorizon.value=fo.w>0?fo.y/fo.w:2,Zt.uBearing.value=it,Zt.uTanHalf.value.set(Ye*(Re/Ge),Ye),Zt.uShow.value=It(16,17.5,B);l.visible=fo.w>0&&Zt.uHorizon.value<1.05&&B>=16;const bo=Math.max(.02,It(Z,O,B));We.uRise.value=bo,J.scale.set(1,1,1),J.updateMatrixWorld(!0),J.userData.cull(a.projectionMatrix,l.visible&&B>=17,B<K,B>=Z+1.2),r.resetState(),B<A&&t.terrain&&r.clearDepth(),r.render(s,a),f&&typeof window<"u"&&(window.__cityCam=a.projectionMatrix.clone()),l.visible=!1,et=!0,le=J.userData.stats()}else if(B>=Rs&&!f){const J=b(),G=J?Se(J):null;if(G){const me=ke(G);s.children.forEach(We=>{We.isGroup&&(We.visible=We===me)}),me.userData.ink.opacity=.25+.3*It(Rs,16.5,B),me.updateMatrixWorld(!0);const Le=t.terrain?xe(G.origin.lng,G.origin.lat)??0:0;a.projectionMatrix=new eo().fromArray(_e).multiply(new eo().fromArray(fn([G.origin.lng,G.origin.lat],Le,re))),r.resetState(),t.terrain&&r.clearDepth(),r.render(s,a),et=!0}}for(const J of Do){if(!Pr(J,i))continue;const G=qs(J.lat,B),me=et&&J.city_look?1:Rr(J.length_m,G),Le=(Number(J.length_m)||100)*me/G,We=t.project([J.lng,J.lat]);if(We.x<-Le||We.x>Re+Le||We.y<-Le||We.y>Ge+Le)continue;const Ue=c(J);if(!Ue)continue;s.children.forEach(Lt=>{Lt.isGroup&&(Lt.visible=Lt===Ue)}),Ue.scale.setScalar(me),Ue.updateMatrixWorld(!0),Nn.opacity=_r(Le)*(f?.55+.45*(1-It(150,450,ue(J.lng,J.lat))):1);const Pt=Ue.getObjectByName("amphitheatre-ink");if(Pt){const Lt=6.7*Ge/(Math.max(1,ue(J.lng,J.lat))*2*Ye);Pt.material.uniforms.uOpacity.value=(et?.3:.12)+(et?.5:.68)*It(4,18,Lt)}ye.push({lm:J,x:We.x,y:We.y,r:Le*.55}),a.projectionMatrix=new eo().fromArray(_e).multiply(new eo().fromArray(fn([J.lng,J.lat],we(J)??ie(J),re))),r.resetState(),t.terrain&&!et&&r.clearDepth(),r.render(s,a)}r.resetState(),f&&typeof window<"u"&&(window.__cityStats={calls:r.info.render.calls,triangles:r.info.render.triangles,city:le})}};t.addLayer(Te);const be=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],De=()=>be.some(M=>t[M]?.isEnabled?.()),qe=M=>ye.find($=>Math.hypot(M.x-$.x,M.y-$.y)<=$.r);let Ve=!1;const st=M=>{const $=be.filter(Re=>t[Re]?.isEnabled?.());$.forEach(Re=>t[Re].disable()),Ve=!0;const B=()=>{Ve=!1,$.forEach(Re=>t[Re]?.enable?.())};t.once("moveend",B);const se=f?ve():null;if(se){se.fov&&t.setVerticalFieldOfView(se.fov),t.flyTo({center:se.center,zoom:Math.min(se.zoom,t.getMaxZoom()),pitch:se.pitch,bearing:se.bearing,duration:7e3,essential:!0});return}t.flyTo({center:[M.lng,M.lat],zoom:Math.min(En,t.getMaxZoom()),pitch:kr,bearing:t.getBearing(),duration:zr,essential:!0})},Ze=M=>{if(Ve||!De())return;const $=qe(M.point);$&&t.getZoom()<En-.5&&st($.lm)},oe=M=>{const $=!Ve&&De()&&qe(M.point)&&t.getZoom()<En-.5;t.getCanvas().style.cursor=$?"pointer":""};return t.on("click",Ze),t.on("mousemove",oe),{setYear(M){i=Number(M),t.triggerRepaint()},flyTo(M){const $=Do.find(B=>B.id===M);$&&st($)},destroy(){t.off("click",Ze),t.off("mousemove",oe),t.off("moveend",W),t.off("zoomend",W),t.off("zoom",W);for(const M of ne.values())M!=="pending"&&M.removeGround?.();try{y&&t.setTerrain(null)}catch{}try{t.getLayer("map-landmarks")&&t.removeLayer("map-landmarks")}catch{}try{t.getLayer(d)&&t.removeLayer(d),t.getSource(d)&&t.removeSource(d)}catch{}s.traverse(M=>{M.geometry?.dispose?.(),M.material!==Nn&&M.material?.dispose?.()})}}}export{An as CITIES,_t as CITY_ZOOM,Rs as FABRIC_ZOOM,Cn as ICON_PX,Do as LANDMARKS,Vr as addMapLandmarks,Rr as iconScale,_r as inkAt,qs as metresPerPixel,Pr as standsIn};
