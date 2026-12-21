import{Color as we,BufferGeometry as Kt,Float32BufferAttribute as io,Mesh as Vt,MeshLambertMaterial as Cs,DoubleSide as Ro,LineSegments as Ns,EdgesGeometry as Os,LineBasicMaterial as Hs,Group as to,Vector3 as Ft,Vector2 as go,ShaderMaterial as Po,InstancedMesh as $s,InstancedBufferAttribute as Ds,BufferAttribute as $e,InstancedBufferGeometry as ra,InstancedInterleavedBuffer as ia,InterleavedBufferAttribute as cn,Matrix4 as eo,Quaternion as la,DataTexture as Jn,RedFormat as Yn,UnsignedByteType as ca,NearestFilter as es,FloatType as fa,Frustum as ha,Sphere as ua,Camera as da,Scene as pa,AmbientLight as ma,DirectionalLight as ga,WebGLRenderer as va,Vector4 as ts,Box3 as ya}from"./three.module-CpB-wl7P.js";import{G as js}from"./GLTFLoader-Cx-cYDhM.js";import{a as fn}from"./maplibre-compat-DILjYZnq.js";import{w as ba}from"./lesson-map-aL5hBaZd.js";import"./vite-helpers-DqutJMZx.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const xa=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],wa=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],Vo={landmarks:xa,cities:wa},os=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],ns=["#c8835f","#bf7756","#cf9068","#b86f4f"],Ma="#4e3a2a",ss=.4,ka=.45,as=t=>{let e=t>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)%1e5/1e5)},za=(t,e,n)=>{const i=n<8?2+Math.floor(t()*2):3+Math.floor(t()*3);return Math.min(i*3.3,6+Math.max(e,n))};function Aa(t,e,n=()=>0){const i=111320*Math.cos(e.lat*Math.PI/180),r=110574,s=n(e.lng,e.lat),d=as(t.length*7919),a=[],h=[],v=new we,u=(S,W,K,Z)=>{a.push(...S,...W,...K);for(let N=0;N<3;N++)h.push(Z.r,Z.g,Z.b)},l=(S,W,K,Z,N)=>{u(S,W,K,N),u(S,K,Z,N)},m=S=>Math.hypot((S[0]-e.lng)*i,(S[1]-e.lat)*r),c=Math.min(...[0,1].map(S=>Math.max(...t.map(W=>Math.abs((W[S]-(S?e.lat:e.lng))*(S?r:i))))))||1,p=as(4243),g=t.filter(S=>{const W=m(S)/c;return W<.6||p()>(W-.6)/.4});for(const[S,W,K,Z,N,H]of g){const U=H&&H>3?Math.min(H,30):za(d,K,Z),P=(S-e.lng)*i,E=-(W-e.lat)*r,L=n(S,W)-s,he=N*Math.PI/180,_e=[Math.sin(he),-Math.cos(he)],me=[Math.cos(he),Math.sin(he)],Me=(Ze,se,M)=>[P+_e[0]*Ze+me[0]*se,M,E+_e[1]*Ze+me[1]*se],De=K/2,ye=Z/2;v.set(os[Math.floor(d()*os.length)]).multiplyScalar(.94+d()*.1);const j=v.clone().multiplyScalar(.9),ne=[[-De,-ye],[De,-ye],[De,ye],[-De,ye]];for(let Ze=0;Ze<4;Ze++){const[se,M]=ne[Ze],[D,G]=ne[(Ze+1)%4],re=L+U*.3;l(Me(se,M,L),Me(D,G,L),Me(D,G,re),Me(se,M,re),j),l(Me(se,M,re),Me(D,G,re),Me(D,G,L+U),Me(se,M,L+U),v)}const B=new we(ns[Math.floor(d()*ns.length)]).multiplyScalar(.95+d()*.1),ce=B.clone().multiplyScalar(.82),ve=De+ss,ke=ye+ss,Te=Math.min(ke*ka,6),de=Math.max(0,ve-ke),We=L+U+Te,Ce=[Me(-ve,-ke,L+U),Me(ve,-ke,L+U),Me(ve,ke,L+U),Me(-ve,ke,L+U)],Ve=Me(-de,0,We),st=Me(de,0,We);l(Ce[0],Ce[1],st,Ve,B),l(Ce[2],Ce[3],Ve,st,ce),u(Ce[1],Ce[2],st,B),u(Ce[3],Ce[0],Ve,ce)}const f=new Kt;f.setAttribute("position",new io(a,3)),f.setAttribute("color",new io(h,3)),f.computeVertexNormals();const b=new Vt(f,new Cs({vertexColors:!0,flatShading:!0,side:Ro})),y=new Ns(new Os(f,30),new Hs({color:Ma,transparent:!0,opacity:.45})),k=new to;return k.add(b,y),k.traverse(S=>{S.frustumCulled=!1}),k.userData.ink=y.material,k}const Sa="#eee0c6",Bs="#ead6b8",Us="#cbe4f8",Jo="#f4f1e6",Ea="#b4c296",_a="#c6d1bd",Ta="#dfeaf2",Nt="#3a2a1e",Eo=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],rs=["#f2d7a8","#efcaa8"],_o=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],Qo="#faebd3",Gs="#e6c88e",Ko="#fbf3e6",is="#fff8ef",ls="#ecdcbc",mo="#d9e3bd",Tn="#eadcbd",cs="#7c7690",Ia="#fdf5e8",Fa="#8f7862",Ra="#8f7862",Pa="#6b5747",La="#b98a5c",qa="#9a6f47",Wa="#e2ab85",Ca="#efe2c6",fs=["#f6eeda","#edd9b8","#e6c4a2"],Na="#b9cfd2",Vs="#c3d2a0",In=["#999e50","#8a9248","#a3a657"],Oa="#c4c56f",Ha="#717a40",Hn="#a07c58",$a={azimuth:315,altitude:50},Da=(t=$a)=>{const e=t.azimuth*Math.PI/180,n=t.altitude*Math.PI/180;return new Ft(Math.sin(e)*Math.cos(n),Math.sin(n),-Math.cos(e)*Math.cos(n)).normalize()},Fn={landmark:1.6,eave:1.65,corner:1.3,side:1.4,ridge:1.1,frame:.85,fine:.7,scallop:.7},ja=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],Ba="#2a1c11",Ua="#a9d6f5",Ga="#fdfbf6",Va="#9fbfd6",hs=.045,Qa=.06,Gt=.48,Ka=.42,hn=.52,Rn=.15,Za=.045,To=64,Ee={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},Pn=[650,3600],Ln=[500,1300],Xa=t=>({haze:[Math.max(Pn[0],t*1.3),Math.max(Pn[1],t*3)],ink:[Math.max(Ln[0],t*1.2),Math.max(Ln[1],t*2.6)]}),co=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new go(...Pn)},uInkFade:{value:new go(...Ln)},uPx:{value:1},uResolution:{value:new go(1,1)},uFade:{value:1},uSunDir:{value:Da()},uHazeCol:{value:new we(Sa)},uShadeMul:{value:Ja()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uEye:{value:new Ft(0,1e6,0)}});function Ja(t=Ia){const e=new we(t);return new Ft(e.r,e.g,e.b)}const Ya=`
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
  vec2 uv2 = ruv / ${To.toFixed(1)};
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
}`,e0=`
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
const float ROUND = ${Rn.toFixed(3)};
const float LIP = ${Za.toFixed(3)};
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

  vec3 col = vColor * (1.0 + ${hs.toFixed(3)} * drift(vWorld));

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
      vec3 base = vColor * (1.0 + ${hs.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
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
    float t = vRuv.y / ${Ka.toFixed(2)};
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

  col *= 1.0 - ${Qa.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
}`;function Io(t=co(),e={}){const n=new Po({uniforms:t,vertexShader:Ya,fragmentShader:e0,vertexColors:!0,side:Ro,transparent:!1,depthWrite:!0,depthTest:!0});return n.defines={},e.variants&&(n.defines.VARIANTS=""),e.hideNear&&(n.defines.HIDE_NEAR=""),n}const us=19,ds=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],t0=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],o0=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2];function Lo(t=0){const e=[],n=[],i=[],r=[];let s=0;const d=(v,u,l,m,c=1,p=null)=>{let g=t0(ds(u,v),ds(l,v)),[f,b,y]=p??[[0,0],[0,0],[0,0]];o0(g,m)<0&&([u,l]=[l,u],[b,y]=[y,b],g=g.map(S=>-S));const k=Math.hypot(...g);if(!(k<1e-12)){for(const[S,W]of[[v,f],[u,b],[l,y]])e.push(S[0],S[1],S[2]),n.push(g[0]/k,g[1]/k,g[2]/k),i.push(c,c,c),r.push(W[0],W[1]);s++}};return{tri:d,quad:(v,u,l,m,c,p=1,g=null)=>{d(v,u,l,c,p,g&&[g[0],g[1],g[2]]),d(v,l,m,c,p,g&&[g[0],g[2],g[3]])},finish:()=>{const v=new Kt,u=e.length/3;return v.setAttribute("position",new $e(new Float32Array(e),3)),v.setAttribute("normal",new $e(new Float32Array(n),3)),v.setAttribute("color",new $e(new Float32Array(i),3)),v.setAttribute("height",new $e(new Float32Array(u).fill(10),1)),v.setAttribute("mat",new $e(new Float32Array(u).fill(t),1)),v.setAttribute("ruv",new $e(new Float32Array(r),2)),v.userData.triangles=s,v},count:()=>s}}function $t(t,e,n,i,r,s){t.push(n[0],n[1],n[2],0,i[0],i[1],i[2],0,r[0],r[1],r[2],0,e[0],e[1],e[2],1,s.r,s.g,s.b)}function ao(t,e,n,i=256){let r=null;const s=new to;s.name=`piece-${n}`;const d=a=>{r&&(s.remove(r),r.dispose()),r=new $s(t,e,a),r.instanceColor=new Ds(new Float32Array(a*3),3),r.frustumCulled=!1,r.name=n,r.count=0,s.add(r)};return d(i),{object:s,get mesh(){return r},get count(){return r.count},triangles:()=>r.count*(t.userData.triangles??0),fill(a){let h=0;for(const m of a)h+=m.length/us;h>r.instanceMatrix.count&&d(Math.ceil(h*1.3));const v=r.instanceMatrix.array,u=r.instanceColor.array;let l=0;for(const m of a)for(let c=0;c<m.length;c+=us,l++){for(let p=0;p<16;p++)v[l*16+p]=m[c+p];u[l*3]=m[c+16],u[l*3+1]=m[c+17],u[l*3+2]=m[c+18]}r.count=h,r.visible=h>0,r.instanceMatrix.needsUpdate=!0,r.instanceColor.needsUpdate=!0},dispose(){r.dispose(),t.dispose()}}}const jo=.15,un=.17,Qs=(t,e)=>Array.from({length:e+1},(n,i)=>{const r=Math.PI*(1-i/e);return[Math.cos(r)*t,Math.sin(r)*t]});function n0(){const t=Lo(Ee.plaster),e=Rn+.004,n=-.1,i=.08,r=Qs(1,4).map(([d,a])=>[d*Gt*.47,a*Rn-e]);for(let d=0;d<4;d++){const[a,h]=[r[d],r[d+1]],v=[(a[0]+h[0])/2,(a[1]+h[1])/2+e,0];t.quad([a[0],a[1],n],[h[0],h[1],n],[h[0],h[1],i],[a[0],a[1],i],v,1)}for(let d=1;d<4;d++)t.tri([r[0][0],r[0][1],i],[r[d][0],r[d][1],i],[r[d+1][0],r[d+1][1],i],[0,0,1],.82);const s=Gt/2;return t.quad([-s,-e,i+.01],[s,-e,i+.01],[s,-.004,-.06],[-s,-.004,-.06],[0,1,1],.6),t.finish()}function s0(){const t=Lo(Ee.cover),e=Qs(1,4);for(let n=0;n<4;n++){const[i,r]=[e[n],e[n+1]],s=[(i[0]+r[0])/2,(i[1]+r[1])/2,0];t.quad([i[0],i[1],0],[r[0],r[1],0],[r[0],r[1],1],[i[0],i[1],1],s,1,[[0,0],[0,0],[0,To],[0,To]])}for(const[n,i]of[[0,-1],[1,1]])for(let r=1;r<4;r++)t.tri([e[0][0],e[0][1],n],[e[r][0],e[r][1],n],[e[r+1][0],e[r+1][1],n],[0,0,i],.9);return t.finish()}function a0(){const t=Lo(Ee.plaster),e=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],n=.06,i=.01;for(let r=0;r<e.length-1;r++){t.tri([0,0,n],[e[r][0],e[r][1],n],[e[r+1][0],e[r+1][1],n],[0,0,1],1);const s=[(e[r][0]+e[r+1][0])/2,(e[r][1]+e[r+1][1])/2-.12,0];t.quad([e[r][0],e[r][1],i],[e[r+1][0],e[r+1][1],i],[e[r+1][0],e[r+1][1],n],[e[r][0],e[r][1],n],s,.85)}return t.tri([e[0][0],0,i],[e[3][0],e[3][1],i],[e[6][0],0,i],[0,0,-1],.8),t.tri([e[1][0],e[1][1],i],[e[3][0],e[3][1],i],[e[5][0],e[5][1],i],[0,0,-1],.8),t.finish()}const vo=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],yo=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],Bo=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2],Zo=t=>{const e=Math.hypot(...t)||1;return[t[0]/e,t[1]/e,t[2]/e]};function Uo(t,e,n){const i=vo(e,t),r=Math.hypot(...i)||1,s=[i[0]/r,i[1]/r,i[2]/r],d=vo(n,t),a=Bo(d,s),h=Zo([d[0]-s[0]*a,d[1]-s[1]*a,d[2]-s[2]*a]);let v=yo(s,h);return v[1]<0&&(v=v.map(u=>-u)),{e:s,f:h,n:v,len:r,uv:u=>{const l=vo(u,t);return[Bo(l,s)-r/2,Bo(l,h)]}}}const r0=t=>t<.5?0:2*Math.floor((t/2-.16)/Gt)+1;function i0(t,e,n,i,r,s=null,d=r){const a=Uo(e,n,i),h=r0(a.len),v=a.f.map(g=>-g),u=a.n,l=yo(u,v),m=[0,1,0],c=Zo([a.e[0],0,a.e[2]]);let p=yo(c,m);Bo(p,v)<0&&(p=p.map(g=>-g));for(let g=-(h-1)/2;g<=(h-1)/2;g++){const f=a.len/2+g*Gt,b=[e[0]+a.e[0]*f,e[1]+a.e[1]*f,e[2]+a.e[2]*f];$t(t,b,l,u,v,r),s&&$t(s,[b[0]+u[0]*.02,b[1]+u[1]*.02,b[2]+u[2]*.02],yo(m,p),m,p,d)}return h}function l0(t,e,n,i,r=jo){const s=Math.hypot(...vo(n,e));if(s<.3)return;const d=.8*r/s,a=vo(n,e);e=[e[0]-a[0]*d,e[1]-a[1]*d,e[2]-a[2]*d],n=[n[0]+a[0]*d,n[1]+a[1]*d,n[2]+a[2]*d];const h=vo(n,e);let v=yo([0,1,0],h);Math.hypot(...v)<1e-6&&(v=[1,0,0]),v=Zo(v);const u=Zo(yo(h,v)),l=.25*r;$t(t,[e[0]-u[0]*l,e[1]-u[1]*l,e[2]-u[2]*l],v.map(m=>m*r),u.map(m=>m*r),h,i)}function c0(){const t=Lo(Ee.timber),e=.5,n=[[[-e,-e,e],[e,-e,e],[e,e,e],[-e,e,e],[0,0,1],1],[[-e,-e,-e],[e,-e,-e],[e,e,-e],[-e,e,-e],[0,0,-1],1],[[e,-e,-e],[e,-e,e],[e,e,e],[e,e,-e],[1,0,0],1],[[-e,-e,-e],[-e,-e,e],[-e,e,e],[-e,e,-e],[-1,0,0],1],[[-e,e,-e],[e,e,-e],[e,e,e],[-e,e,e],[0,1,0],1.04],[[-e,-e,-e],[e,-e,-e],[e,-e,e],[-e,-e,e],[0,-1,0],.78]];for(const[i,r,s,d,a,h]of n)t.quad(i,r,s,d,a,h);return t.finish()}const Xo=[0,1,0],Qt=(t,e)=>[t[0]*e,t[1]*e,t[2]*e],qn=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]];function wt(t,e,n,i,r,s,d,a,h){$t(t,e.at(n,i,r),Qt(e.dir,s),Qt(Xo,d),Qt(e.out,a),h)}function no(t,e,n,i,r,s){const d=e.at(n[0],n[1],n[2]),a=e.at(i[0],i[1],i[2]),h=[a[0]-d[0],a[1]-d[1],a[2]-d[2]],v=Math.hypot(...h);if(v<1e-6)return;let u=qn(h,Math.abs(h[1])/v>.99?e.out:Xo);const l=Math.hypot(...u)||1;u=Qt(u,r/l);let m=qn(u,h);const c=Math.hypot(...m)||1;m=Qt(m,r/c),$t(t,[(d[0]+a[0])/2,(d[1]+a[1])/2,(d[2]+a[2])/2],h,m,u,s)}const _t={w:.36,h:1.15,t:.04},ps=[0,20,150,168];function f0(t,e,n,i,r,s,d,a){const h=d*Math.PI/180,v=-s*Math.cos(h),u=Math.sin(h),l=[n+s*r,.03],m=l[0]+v*_t.w/2,c=l[1]+u*_t.w/2,p=[e.dir[0]*v+e.out[0]*u,0,e.dir[2]*v+e.out[2]*u];let g=qn(p,Xo);g[0]*e.out[0]+g[2]*e.out[2]<0&&(g=Qt(g,-1)),$t(t,e.at(m,i+_t.h/2,c),Qt(p,_t.w),Qt(Xo,_t.h),Qt(g,_t.t),a);const f=[];for(const y of[.22,.78]){const k=i+_t.h*y,S=W=>{const K=e.at(l[0]+v*_t.w*W,k,l[1]+u*_t.w*W);return[K[0]+g[0]*.03,K[1],K[2]+g[2]*.03]};f.push([S(.08),S(.92)])}const b=y=>{const k=e.at(l[0]+v*_t.w*.5,y,l[1]+u*_t.w*.5);return[k[0]+g[0]*.03,k[1],k[2]+g[2]*.03]};return f.push([b(i+.04),b(i+_t.h-.04)]),f}function h0(t,e,n,i,r,s,d,a,h){const u=r+.14,l=i-n,m=(n+i)/2,c=[],p=l>3.6,g=p?.13:.08,f=p?.12:.08,b=p?.085:.05;wt(t,e,m,r+.14/2+.02,s/2,l,.1,s,a);const y=p?Math.max(5,Math.round(l/.9)+1):l>2.8?4:3;for(let N=0;N<y;N++)wt(t,e,n+.12+(l-.24)*N/(y-1),r-.05,(s+.12)/2,.12,.14,s+.12,h);p&&wt(t,e,m,r-.02,s+.02,l+.1,.2,.1,h);const k=s-.05,S=p?Math.max(3,Math.round(l/1.25)):0,W=p?Array.from({length:S+1},(N,H)=>n+.06+(l-.12)*H/S):l>2.6?[n+.05,m,i-.05]:[n+.05,i-.05];for(const N of W)wt(t,e,N,u+d/2+(p?.06:0),k,g,d+(p?.12:0),g,a);for(const N of[n+.05,i-.05])wt(t,e,N,u+d/2,.05,g,d,g,h);for(const[N,H]of[[u+d,f],[u+.12,p?.09:.06]]){wt(t,e,m,N,k,l,H,p?.11:.08,a);for(const U of[n+.05,i-.05])wt(t,e,U,N,s/2,.07,H,s,h)}const K=u+.15,Z=u+d-.04;for(let N=0;N<W.length-1;N++){const[H,U]=[W[N]+g/2,W[N+1]-g/2];no(t,e,[H,K,k],[U,Z,k],b,a),no(t,e,[H,Z,k],[U,K,k],b,a),p||c.push([e.at(H,K,k+.04),e.at(U,Z,k+.04)],[e.at(H,Z,k+.04),e.at(U,K,k+.04)])}for(const N of[n+.05,i-.05])no(t,e,[N,K,.08],[N,Z,k-.04],b,h),no(t,e,[N,Z,.08],[N,K,k-.04],b,h);if(p){const N=W.filter((H,U)=>U===0||U===W.length-1||U%2===0);for(const H of N){const U=Math.min(Math.max(H,n+.25),i-.25);wt(t,e,U,r-.55,.05,.16,.95,.1,h),no(t,e,[U,r-.92,.1],[U,r-.1,s*.78],.11,h),no(t,e,[U,r-.13,.08],[U,r-.13,s*.85],.1,h)}}else for(const N of[n+.3,i-.3])no(t,e,[N,r-.8,.04],[N,r-.1,s*.82],.1,h);return c}const Wn=1e-9,ms=t=>{let e=0;for(let n=0;n<t.length;n++){const i=t[n],r=t[(n+1)%t.length];e+=i[0]*r[1]-r[0]*i[1]}return e};function u0(t){let e=t.map(a=>[a[0],a[1]]),n=t.map((a,h)=>h),i=t.map((a,h)=>h);if(ms(e)<0){const a=e.length;e=e.slice().reverse(),n=e.map((h,v)=>(2*a-2-v)%a),i=i.slice().reverse()}const r=[],s=[{pts:e,src:n,vid:i}];let d=0;for(;s.length&&d++<40;){const a=s.pop(),h=a.pts.length;if(h<3)continue;let v=-1;for(let f=0;f<h&&v<0;f++){const b=a.pts[(f+h-1)%h],y=a.pts[f],k=a.pts[(f+1)%h],S=[y[0]-b[0],y[1]-b[1]],W=[k[0]-y[0],k[1]-y[1]],K=Math.hypot(...S)*Math.hypot(...W);K>Wn&&(S[0]*W[1]-S[1]*W[0])/K<-.1&&(v=f)}if(v<0||h<4){r.push(a);continue}const u=a.pts[v],l=a.pts[(v+h-1)%h],m=[u[0]-l[0],u[1]-l[1]];let c=null;for(let f=0;f<h;f++){if(f===v||f===(v+h-1)%h)continue;const b=a.pts[f],y=a.pts[(f+1)%h],k=[y[0]-b[0],y[1]-b[1]],S=m[0]*k[1]-m[1]*k[0];if(Math.abs(S)<Wn)continue;const W=((b[0]-u[0])*k[1]-(b[1]-u[1])*k[0])/S,K=((b[0]-u[0])*m[1]-(b[1]-u[1])*m[0])/S;W>1e-6&&K>=-1e-6&&K<=1+1e-6&&(!c||W<c.t)&&(c={t:W,m:f,s:K,at:[u[0]+m[0]*W,u[1]+m[1]*W]})}if(!c){r.push(a);continue}const p={pts:[],src:[],vid:[]},g={pts:[],src:[],vid:[]};for(let f=v;p.pts.push(a.pts[f]),p.src.push(a.src[f]),p.vid.push(a.vid[f]),f!==c.m;f=(f+1)%h);c.s<1-1e-6?(p.pts.push(c.at),p.src.push(-1),p.vid.push(-1)):p.src[p.src.length-1]=-1,c.s<1-1e-6&&(g.pts.push(c.at),g.src.push(a.src[c.m]),g.vid.push(-1));for(let f=(c.m+1)%h;f!==v;f=(f+1)%h)g.pts.push(a.pts[f]),g.src.push(a.src[f]),g.vid.push(a.vid[f]);g.pts.push(u),g.src.push(-1),g.vid.push(a.vid[v]),s.push(p,g)}return r.push(...s),r.filter(a=>a.pts.length>=3&&Math.abs(ms(a.pts))>.02)}const dn=(t,e,n)=>{const i=[],r=t.length;for(let s=0;s<r;s++){const d=t[s],a=t[(s+1)%r],h=e(d),v=e(a),u=h<=1e-9,l=v<=1e-9;if(u&&i.push(d),u!==l){const m=h/(h-v),c={x:d.x+(a.x-d.x)*m,z:d.z+(a.z-d.z)*m,label:u?n:d.label};i.push(c)}}return i};function d0(t,e,n=null,i=null){const r=t.length,s=t.map((c,p)=>{const g=t[(p+1)%r],f=Math.hypot(g[0]-c[0],g[1]-c[1])||1,b=(g[0]-c[0])/f,y=(g[1]-c[1])/f;return{a:c,nx:-y,nz:b,len:f}}),d=(c,p,g)=>(p-s[c].a[0])*s[c].nx+(g-s[c].a[1])*s[c].nz,a=c=>s[c].len<1?0:e[c].over||0;let h=t.map((c,p)=>{const g=(p+r-1)%r,f=a(g),b=a(p);if(n?.has(p))return{x:c[0],z:c[1],label:`P${p}`};const y=s[g].nx*s[p].nz-s[g].nz*s[p].nx;if(Math.abs(y)<.2){const N=Math.min(f,b),H=s[g].nx+s[p].nx,U=s[g].nz+s[p].nz,P=Math.hypot(H,U)||1;return{x:c[0]-H/P*N,z:c[1]-U/P*N,label:`P${p}`}}const k=(-f*s[p].nz+b*s[g].nz)/y,S=(-b*s[g].nx+f*s[p].nx)/y,W=Math.hypot(k,S),K=1.5*Math.max(f,b,.01),Z=W>K?K/W:1;return{x:c[0]+k*Z,z:c[1]+S*Z,label:`P${p}`}});for(let c=0;c<r;c++)a(c)>0||s[c].len<.05||(h=dn(h,p=>-d(c,p.x,p.z),`P${c}`));for(const c of i??[])h=dn(h,p=>-((p.x-c.a[0])*c.n[0]+(p.z-c.a[1])*c.n[1]),`P${c.edge}`);const v=[],u=new Map;for(let c=0;c<r;c++){if(!e[c].eave||s[c].len<.05)continue;const p=v.find(g=>s[c].nx*s[g].nx+s[c].nz*s[g].nz>.9995&&Math.abs(d(g,s[c].a[0],s[c].a[1]))<.05);if(p!==void 0){u.get(p).push(c);continue}v.push(c),u.set(c,[c])}const l=[];let m=0;for(const c of v){let p=h;for(const g of v)if(g!==c&&(p=dn(p,f=>d(c,f.x,f.z)-d(g,f.x,f.z),`F${g}`),p.length<3))break;if(!(p.length<3)){p=p.map(g=>({...g,d:d(c,g.x,g.z)}));for(const g of p)m=Math.max(m,g.d);l.push({edge:c,group:u.get(c),ring:p})}}return{faces:l,maxD:m,dist:d,eaves:v}}function p0(t,e,n){const i=t.length,r=t[e],s=t[(e+1)%i];if(!n.eaves.length)return[{t:0,d:0},{t:1,d:0}];const d=v=>{const u=r[0]+(s[0]-r[0])*v,l=r[1]+(s[1]-r[1])*v;let m=1/0;for(const c of n.eaves)m=Math.min(m,n.dist(c,u,l));return Math.max(0,m)},a=[0,1],h=n.eaves.map(v=>[n.dist(v,r[0],r[1]),n.dist(v,s[0],s[1])]);for(let v=0;v<h.length;v++)for(let u=v+1;u<h.length;u++){const l=h[v][0]-h[u][0],m=h[v][1]-h[u][1];if(Math.abs(l-m)<Wn)continue;const c=l/(l-m);c>1e-4&&c<1-1e-4&&a.push(c)}return a.sort((v,u)=>v-u),a.filter((v,u)=>u===0||v-a[u-1]>1e-4).map(v=>({t:v,d:d(v)}))}const Ut=3.2,pn=.45,m0=.2,g0=.25,gs=Math.tan(15*Math.PI/180),v0=Math.tan(22*Math.PI/180),y0=1.5,b0=.5,x0=350,w0=["insula","domus","shop","warehouse"],vs=.12,ys=.9,po=1.4,mn=2.7,M0=.1,bs=1.3,k0=.45,nt=.04,yt=1,z0=3,zt=t=>{let e=t>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)%1e5/1e5)},ko=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],A0=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],S0=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2],Je=(t,e,n)=>Math.max(e,Math.min(n,t)),kt=[0,1,0];function Ks(t){const e=t.polygon.map(c=>[c[0],c[1]]);e.length>1&&e[0][0]===e[e.length-1][0]&&e[0][1]===e[e.length-1][1]&&e.pop();const n=e.length,i=new Set(t.shared??[]),r=e.reduce((c,p)=>c+p[0],0)/n,s=e.reduce((c,p)=>c+p[1],0)/n,d=t.front??[r,s],a=c=>{const p=e[c],g=e[(c+1)%n],f=g[0]-p[0],b=g[1]-p[1],y=f*f+b*b||1,k=Je(((d[0]-p[0])*f+(d[1]-p[1])*b)/y,0,1);return Math.hypot(d[0]-(p[0]+k*f),d[1]-(p[1]+k*b))};let h=-1;for(let c=0;c<n;c++)!i.has(c)&&(h<0||a(c)<a(h))&&(h=c);h<0&&(h=0);let v=0;for(let c=0;c<n;c++)v+=e[c][0]*e[(c+1)%n][1]-e[(c+1)%n][0]*e[c][1];v=Math.abs(v)/2;const u=e[h],l=e[(h+1)%n],m=Math.hypot(l[0]-u[0],l[1]-u[1])||1;return{poly:e,n,street:h,cx:r,cz:s,area:v,width:m,depth:v/m}}function E0(t,e){if(Math.max(1,t.floors|0||2)>=3)return"insula";if(t.shops)return"shop";const i=((t.seed??1)>>>3)%10;return e.area>=150&&i<2?"warehouse":e.area>=95&&e.depth>=9?"domus":"shop"}function _0(t,e,n,i=zt(t.seed??1),r={}){const s=r.detail?1:0,d=s===1&&r.eaves!==!1,a=zt(((t.seed??1)>>>0^2654435769)>>>0),h=Ks(t),{poly:v,n:u,street:l,cx:m,cz:c}=h,p=w0.includes(t.type)?t.type:E0(t,h),g=new Set(t.shared??[]),f=Math.max(1,t.floors|0||2),b=e-y0-(t.podium??0),y=e+f*Ut;t.front;const k=new we(i()<.125?rs[Math.floor(i()*rs.length)]:Eo[Math.floor(i()*Eo.length)]),S=new we(_o[Math.floor(i()*_o.length)]).multiplyScalar(.93+i()*.12),W=o=>({eave:o.clone().multiplyScalar(1.03),ridge:o.clone().multiplyScalar(.94)}),K=S.clone().multiplyScalar(.7),Z=W(S),N=W(S.clone().multiplyScalar(.94+i()*.1)),H=gs+i()*(v0-gs),U=new we(Wa).multiplyScalar(.95+i()*.1),P=(p==="warehouse"?i()<.6:p==="insula"&&i()<.15)&&!t.monument;t.monument&&k.set(Qo).lerp(new we(Eo[0]),.4);const E=p==="warehouse"&&P?U:k,L=P?U:k,he=E.clone().multiplyScalar(.76),_e=E.clone().multiplyScalar(.88),me=L.clone().multiplyScalar(.88),Me=L.clone().multiplyScalar(.74),De=k.clone().multiplyScalar(1.05),ye=k.clone().multiplyScalar(.86),j=new we(Ra),ne=new we(Fa),B=new we(La),ce=new we(qa),ve=new we(Qo);new we(Hn);const ke=[],Te=[],de=[],We=[],Ce=[],Ve=[],st=[],Ze=[],se=[],M=[],D={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let G=0,re=0,Le=0,Ge=0,Qe=0,ut=0;const at=zt(((t.seed??1)>>>0^5370206)>>>0),Ye=zt(((t.seed??1)>>>0^239589)>>>0),Rt=zt(((t.seed??1)>>>0^41953)>>>0),it=(o,x,w,F,q,T=0,R=Ee.plaster,O=null)=>{let[z,te,ie]=Array.isArray(q)?q:[q,q,q],[ge,I,Q]=O??[null,null,null],A=A0(ko(x,o),ko(w,o));S0(A,F)<0&&([x,w]=[w,x],[te,ie]=[ie,te],[I,Q]=[Q,I],A=[-A[0],-A[1],-A[2]]);const Y=Math.hypot(...A);if(!(Y<1e-9)){A=A.map(Se=>Se/Y);for(const[Se,Oe,Ne]of[[o,z,ge],[x,te,I],[w,ie,Q]])ke.push(Se[0],Se[1],Se[2]),Te.push(A[0],A[1],A[2]),de.push(Oe.r,Oe.g,Oe.b),We.push(Math.max(0,Se[1]-e)),Ce.push(T),Ve.push(R),st.push(Ne?Ne[0]:0,Ne?Ne[1]:0);G++}},Xe=(o,x,w,F,q,T,R,O)=>{it(o,x,w,q,T,R,O),it(o,w,F,q,T,R,O)},_=(o,x,w,F,q)=>{const T=Uo(o,x,w);it(o,x,w,kt,[q.eave,q.eave,q.ridge],0,Ee.roof,[T.uv(o),T.uv(x),T.uv(w)]),F&&it(o,w,F,kt,[q.eave,q.ridge,q.ridge],0,Ee.roof,[T.uv(o),T.uv(w),T.uv(F)])},C=(o,x,w)=>{w&&Ze.push([o[0],o[1],o[2],x[0],x[1],x[2],w])},ae=S.clone().multiplyScalar(1.06),be=(o,x,w,F,q=Z)=>{!d||!F||i0(D.eave,o,x,w,q.eave,F==="eave"&&p==="domus"&&!t.back&&!t.court?D.antefix:null,ae)},xe=(o,x,w,F,q=Z)=>{if(!F)return;if(!d){C(o,x,F);return}be(o,x,w,F,q);const T=Uo(o,x,w),R=T.f.map(ie=>-ie),O=T.n,z=[O[1]*R[2]-O[2]*R[1],O[2]*R[0]-O[0]*R[2],O[0]*R[1]-O[1]*R[0]],te=(ie,ge,I,Q)=>[ie[0]+z[0]*ge+O[0]*I+R[0]*Q,ie[1]+z[1]*ge+O[1]*I+R[1]*Q,ie[2]+z[2]*ge+O[2]*I+R[2]*Q];C(te(o,0,-.155,.085),te(x,0,-.155,.085),F)},oe=S.clone().multiplyScalar(.99),ze=(o,x,w=jo)=>{s&&l0(D.imbrex,o,x,oe,w)},et=o=>{const x=v[o],w=v[(o+1)%u],F=Math.hypot(w[0]-x[0],w[1]-x[1]),q=(w[0]-x[0])/(F||1),T=(w[1]-x[1])/(F||1);let R=T,O=-q;return(m-(x[0]+w[0])/2)*R+(c-(x[1]+w[1])/2)*O>0&&(R=-R,O=-O),{len:F,out:[R,0,O],dir:[q,0,T],sh:n?.[o]??0,at:(te,ie,ge=0)=>[x[0]+q*te+R*ge,ie,x[1]+T*te+O*ge]}},le=(o,x,w,F,q,T,R=0,O=o.sh,z=Ee.plaster)=>Xe(o.at(x,F,R),o.at(w,F,R),o.at(w,q,R),o.at(x,q,R),o.out,T,O,z),qe=(o,x,w,F,q,T,R=nt,O=Ee.window)=>{const z=o.at(x,F,R),te=o.at(w,F,R),ie=o.at(w,q,R),ge=o.at(x,q,R);it(z,te,ie,o.out,T,o.sh,O,[[0,0],[1,0],[1,1]]),it(z,ie,ge,o.out,T,o.sh,O,[[0,0],[1,1],[0,1]])},Be=o=>{const x=y-.05;if(!s){le(o,0,o.len,y-yt,x,he,0,o.sh,Ee.band);return}le(o,0,o.len,y-yt,y-yt*.55,_e,0,o.sh,Ee.band),le(o,0,o.len,y-yt*.55,x,he,0,o.sh,Ee.band)},J=(o,x,w,F,q,T,R)=>{const O=[...new Set([F,q,...R.flatMap(A=>[A.y0,A.y1])])].filter(A=>A>=F&&A<=q).sort((A,Y)=>A-Y);let z=null;for(let A=0;A<O.length-1;A++){const Y=O[A],Se=O[A+1];if(Se-Y<1e-6)continue;const Oe=R.filter(X=>X.y0<=Y+1e-6&&X.y1>=Se-1e-6).sort((X,$)=>X.s0-$.s0);if(!Oe.length){z??=Y;continue}z!==null&&(le(o,x,w,z,Y,T),z=null);let Ne=x;for(const X of Oe)X.s0>Ne+1e-4&&le(o,Ne,X.s0,Y,Se,T),Ne=Math.max(Ne,X.s1);Ne<w-1e-4&&le(o,Ne,w,Y,Se,T)}z!==null&&le(o,x,w,z,q,T);const te=T.clone().multiplyScalar(.9),ie=T.clone().multiplyScalar(.78),ge=T.clone().multiplyScalar(1.02),I=o.dir,Q=[-I[0],0,-I[2]];for(const A of R){const Y=-A.depth;A.bare?qe(o,A.s0,A.s1,A.y0,A.y1,A.back,Y):le(o,A.s0,A.s1,A.y0,A.y1,A.back,Y,1,Ee.opening),Xe(o.at(A.s0,A.y0),o.at(A.s0,A.y0,Y),o.at(A.s0,A.y1,Y),o.at(A.s0,A.y1),I,te,o.sh),Xe(o.at(A.s1,A.y0),o.at(A.s1,A.y0,Y),o.at(A.s1,A.y1,Y),o.at(A.s1,A.y1),Q,te,o.sh),Xe(o.at(A.s0,A.y1),o.at(A.s1,A.y1),o.at(A.s1,A.y1,Y),o.at(A.s0,A.y1,Y),[0,-1,0],ie,1),Xe(o.at(A.s0,A.y0),o.at(A.s1,A.y0),o.at(A.s1,A.y0,Y),o.at(A.s0,A.y0,Y),kt,ge,o.sh);const Se=[o.at(A.s0,A.y0,.02),o.at(A.s1,A.y0,.02),o.at(A.s1,A.y1,.02),o.at(A.s0,A.y1,.02)];for(let Oe=0;Oe<4;Oe++)C(Se[Oe],Se[(Oe+1)%4],A.bare?"fine":"frame");A.frame&&(le(o,A.s0-.12,A.s0,A.y0,A.y1,Fe,.012),le(o,A.s1,A.s1+.12,A.y0,A.y1,Fe,.012),le(o,A.s0-.12-.05,A.s1+.12+.05,A.y1,A.y1+.16,Fe,.012),C(o.at(A.s0-.12-.05,A.y1+.16,.012+.01),o.at(A.s1+.12+.05,A.y1+.16,.012+.01),"frame"))}},V=ys/2,pe=(o,x,w,F=[],q=1,T=!1)=>{const R=Je(Math.floor(o.len/mn),1,6),O=o.len/R;let z=0;for(let te=q;te<f;te++)for(let ie=0;ie<R&&z<x;ie++){if(w&&[].concat(w).some(X=>X.f===te&&X.k===ie)||i()<M0)continue;const ge=Je(O*(ie+.5)+(i()-.5)*.3,V+.6,Math.max(V+.6,o.len-V-.6)),I=e+te*Ut+.8,Q=a()<k0,A=a()<.6,Y=a()<.5?-1:1,Se=[ps[Math.floor(a()*4)],ps[Math.floor(a()*4)]],Oe=Q?A?[[-1,Se[0]],[1,Se[1]]]:[[Y,Se[0]]]:[];if(ge-V>.3&&ge+V<o.len-.3&&!F.some(X=>X.s0<ge+V+.1&&X.s1>ge-V-.1&&X.y0<I+po&&X.y1>I))if(z++,re++,Le+=Oe.length,s){const X=!T||d;if(F.push({s0:ge-V,s1:ge+V,y0:I,y1:I+po,depth:vs,back:ne,bare:!X,frame:X}),T||(wt(D.box,o,ge,I-.04,.05,ys+.2,.08,.14,Ie),Qe++),X&&!Oe.length){const $=-vs+.015;for(const ee of[-.5,0,.5])C(o.at(ge+ee*V,I,$),o.at(ge+ee*V,I+po,$),"fine")}for(const[$,ee]of X?Oe:[]){ut++;for(const[ue,Re]of f0(D.box,o,ge,I,V,$,ee,o.sh>.5?ce:B))C(ue,Re,"fine")}}else{qe(o,ge-V,ge+V,I,I+po,ne);for(const[X,$]of T?[]:Oe)$>=90?le(o,ge+X*(V+.04)+Math.min(0,X)*.32,ge+X*(V+.04)+Math.max(0,X)*.32,I-.03,I+po+.03,B,nt,o.sh,Ee.timber):le(o,ge+Math.min(0,X)*V,ge+Math.max(0,X)*V,I,I+po,B,nt*1.5,o.sh,Ee.timber)}}return R},Ie=ve.clone().lerp(k,.35).multiplyScalar(1.1),Fe=ve.clone().lerp(k,.5).multiplyScalar(1.07),Ue=ve.clone().multiplyScalar(1.02),Pt=new we(Pa),Lt=Pt.clone().multiplyScalar(1.12),qo=Pt.clone().multiplyScalar(1.2),fo=new we(1,1,1),Zt={amphora:new we(1.12,2.15,3.3),dolium:new we(1.36,2.95,4.3),bowl:new we(1.39,3.3,5)},bo=(o,x,w,F,q,T)=>{const R=at()*Math.PI*2,O=Math.cos(R)*T,z=Math.sin(R)*T;$t(D[o],x.at(w,F,q),[O,0,z],[0,T,0],[-z,0,O],Ye()<.7?Zt[o]:fo)},Ot=o=>{const x=p==="insula"||p==="shop",w=Math.min(e+(p==="warehouse"?3:x?2.75:2.5),y-yt-.05),F=[],q=(p==="warehouse"||x&&i()<.22)&&w+.45<=Math.min(e+Ut,y-yt)?.45:0;if(x){const z=o.len<3.4?1:Je(Math.floor((o.len-.5)/3.5),1,4),te=o.len/z,ie=t.shops?.92:p==="shop"?.6:.7;let ge=!1;for(let I=0;I<z;I++){const Q=i()<ie||I===z-1&&!ge,A=Je(Math.min(3,te-.8)*(.9+i()*.1),1.1,3);if(!Q||A>o.len-.5)continue;ge=!0;const Y=te*(I+.5);F.push({s0:Y-A/2,s1:Y+A/2,kind:"taberna"})}}else if(p==="domus"){const z=Math.min(1.6,o.len-1);z>.8&&(t.shops&&o.len>=9.5&&F.push({s0:o.len*.2-1.3,s1:o.len*.2+1.3,kind:"taberna"}),F.push({s0:o.len/2-z/2,s1:o.len/2+z/2,kind:"door"}),t.shops&&o.len>=9.5&&F.push({s0:o.len*.8-1.3,s1:o.len*.8+1.3,kind:"taberna"}))}else{const z=Math.min(2.8,o.len-1.2),te=o.len>=14?[.28,.72]:[.5];if(z>1)for(const ie of te)F.push({s0:o.len*ie-z/2,s1:o.len*ie+z/2,kind:"gate"})}le(o,0,o.len,b,e,L);let T=0;for(const z of F){z.s0>T+.01&&le(o,T,z.s0,e,w,L),T=z.s1;const te=s===1&&z.kind==="taberna",ie=te?bs:b0;if(le(o,z.s0,z.s1,e,w,te?Pt:j,-ie,1,Ee.opening),Xe(o.at(z.s0,e),o.at(z.s0,e,-ie),o.at(z.s0,w,-ie),o.at(z.s0,w),o.at(1,0,0).map((I,Q)=>I-o.at(0,0,0)[Q]),te?Lt:me,te?.7:o.sh,te?Ee.opening:Ee.plaster),Xe(o.at(z.s1,e),o.at(z.s1,e,-ie),o.at(z.s1,w,-ie),o.at(z.s1,w),o.at(0,0,0).map((I,Q)=>I-o.at(1,0,0)[Q]),te?Lt:me,te?.7:o.sh,te?Ee.opening:Ee.plaster),Xe(o.at(z.s0,w),o.at(z.s1,w),o.at(z.s1,w,-ie),o.at(z.s0,w,-ie),[0,-1,0],Me,1),te){Xe(o.at(z.s0,e+.03),o.at(z.s1,e+.03),o.at(z.s1,e+.03,-ie),o.at(z.s0,e+.03,-ie),kt,qo,.5);const I=(z.s0+z.s1)/2,Q=z.s1-z.s0;if(!q){for(const X of[z.s0-.11,z.s1+.11])wt(D.box,o,X,(e+w)/2,.03,.22,w-e,.1,Ue);wt(D.box,o,I,w+.13,.03,Q+.44,.26,.12,Ue),Ge+=3;for(const X of[z.s0-.22,z.s1+.22])C(o.at(X,e,.09),o.at(X,w+.26,.09),"frame");C(o.at(z.s0-.22,w+.26,.1),o.at(z.s1+.22,w+.26,.1),"frame");for(const X of[z.s0,z.s1])C(o.at(X,e,.02),o.at(X,w,.02),"frame")}const A=at()<.5?-1:1,Y=at()<(t.shops?.92:.6),Se=Math.min(1.7,Q*.55),Oe=I+A*(Q/2-Se/2-.25),Ne=-.45;if(Y&&Q>=1.8){wt(D.box,o,Oe,e+.86,Ne,Se,.07,.62,B);for(const X of[-1,1])wt(D.box,o,Oe+X*(Se/2-.12),e+.43,Ne,.08,.8,.5,ce);if(Ge+=3,C(o.at(Oe-Se/2,e+.9,Ne+.32),o.at(Oe+Se/2,e+.9,Ne+.32),"fine"),d){const X=1+Math.floor(at()*2);for(let $=0;$<X;$++)bo("bowl",o,Oe+($-(X-1)/2)*.55,e+.9,Ne,1.25+at()*.3)}}if(d&&Q>=1.8&&Ye()<.75){const X=e+1.45,$=-bs+.2,ee=Q-.4;wt(D.box,o,I,X,$,ee,.06,.34,ce),Ge++,C(o.at(I-ee/2,X+.03,$+.18),o.at(I+ee/2,X+.03,$+.18),"fine");const ue=Math.max(2,Math.floor(ee/.5));for(let Re=0;Re<ue;Re++)Ye()<.75&&bo(Ye()<.5?"bowl":"amphora",o,I-ee/2+(Re+.5)*(ee/ue),X+.03,$,Ye()<.5?1.2:.55)}if(d){const X=I-A*(Q/2-.4),$=1+Math.floor(at()*2.6);for(let ee=0;ee<$;ee++){const ue=ee===0&&at()<.35;bo(ue?"dolium":"amphora",o,X+A*ee*(ue?.7:.42),e+.03,-.2-.3*at(),ue?.85:1.1+at()*.15)}}}if(q&&z.kind!=="door"){const I=(z.s1-z.s0)*.24,Q=[o.at(z.s0,w,nt),o.at(z.s0+I,w+q,nt),o.at(z.s1-I,w+q,nt),o.at(z.s1,w,nt)];Xe(Q[0],Q[3],Q[2],Q[1],o.out,j,1);for(let A=0;A<3;A++)C(Q[A],Q[A+1],"corner")}else C(o.at(z.s0,w,.02),o.at(z.s1,w,.02),"corner");se.push({center:o.at((z.s0+z.s1)/2,(e+w)/2),normal:o.out,width:z.s1-z.s0,kind:z.kind});const ge=z.kind==="taberna"&&i()<(t.shops?.28:.12)?fs[Math.floor(i()*fs.length)]:null;if(ge&&Rt()<.35){const I=new we(ge),Q=w+q+.3;Xe(o.at(z.s0-.1,Q,.02),o.at(z.s1+.1,Q,.02),o.at(z.s1+.1,Q-.6,.8),o.at(z.s0-.1,Q-.6,.8),kt,I,0,Ee.plaster),C(o.at(z.s0-.1,Q-.6,.8),o.at(z.s1+.1,Q-.6,.8),"side");for(const A of[z.s0-.1,z.s1+.1])C(o.at(A,Q,.02),o.at(A,Q-.6,.8),"fine");M.includes("awning")||M.push("awning")}}T<o.len-.01&&le(o,T,o.len,e,w,L);const R=y-yt,O=w;if(x&&f>=2){const z=e+Ut+.05;le(o,0,o.len,O,z,L),le(o,0,o.len,z,z+.2,De,.1),Xe(o.at(0,z+.2),o.at(o.len,z+.2),o.at(o.len,z+.2,.1),o.at(0,z+.2,.1),kt,De,0),Xe(o.at(0,z),o.at(o.len,z),o.at(o.len,z,.1),o.at(0,z,.1),[0,-1,0],De.clone().multiplyScalar(.8),1),le(o,0,o.len,z-.16,z,ye,nt*.5,1),C(o.at(0,z+.2,.11),o.at(o.len,z+.2,.11),s?"fine":"ridge"),C(o.at(0,z-.01,.11),o.at(o.len,z-.01,.11),"side"),M.push("course")}else le(o,0,o.len,O,R,E===L?L:E);if(Be(o),x){const z=[],te=e+Ut+.05,ie=[],ge=(I,Q,A,Y=.95)=>{const Se=Je(Math.floor(o.len/mn),1,6),Oe=Je(A,2,o.len-1),Ne=Je(o.len/Se*(I+.5),Oe/2+.3,o.len-Oe/2-.3),X=Ne-Oe/2,$=Ne+Oe/2,ee=e+Q*Ut+.25,ue=.14,Re=.95;if(z.push({s0:Ne-.5,s1:Ne+.5,y0:ee+ue,y1:Math.min(ee+ue+2,y-yt),depth:.25,back:j}),s){for(const[tt,je]of h0(D.box,o,X,$,ee,Y,Re,B,ce))C(tt,je,"fine");C(o.at(X,ee+ue+Re+.04,Y),o.at($,ee+ue+Re+.04,Y),"side"),C(o.at(X,ee-.02,Y+.02),o.at($,ee-.02,Y+.02),"side")}else{le(o,Ne-.5,Ne+.5,ee+ue,ee+ue+2,j,nt,1,Ee.opening),Xe(o.at(X,ee+ue,0),o.at($,ee+ue,0),o.at($,ee+ue,Y),o.at(X,ee+ue,Y),kt,B,0,Ee.timber),Xe(o.at(X,ee,0),o.at($,ee,0),o.at($,ee,Y),o.at(X,ee,Y),[0,-1,0],ce,1,Ee.timber),le(o,X,$,ee,ee+ue+Re,B,Y);for(const tt of[X,$]){const je=tt===X?[-1,1]:[1,-1],fe=ko(o.at(je[0],0,0),o.at(0,0,0));Xe(o.at(tt,ee,0),o.at(tt,ee,Y),o.at(tt,ee+ue+Re,Y),o.at(tt,ee+ue+Re,0),fe,ce,o.sh,Ee.timber),it(o.at(tt+je[1]*.25,ee,0),o.at(tt+je[1]*.25,ee,Y*.9),o.at(tt+je[1]*.25,ee-.75,0),fe,ce,1,Ee.timber)}C(o.at(X,ee+ue+Re,Y),o.at($,ee+ue+Re,Y),"corner"),C(o.at(X,ee,Y),o.at($,ee,Y),"corner"),C(o.at(X,ee,Y),o.at(X,ee+ue+Re,Y),"corner"),C(o.at($,ee,Y),o.at($,ee+ue+Re,Y),"corner")}ie.push({f:Q,k:I}),M.includes("balcony")||M.push("balcony")};if(p==="insula"&&o.len>=4.5){const I=zt(((t.seed??1)>>>0^762304)>>>0),Q=i()<(t.shops?.5:.34),A=t.shops&&I()<.6,Y=Je(Math.floor(o.len/mn),1,6);let Se=0,Oe=1;const Ne=t.balcony==="big";if(Ne&&ge(Math.floor((Y-1)/2),f>=4?2:1,Math.min(5,o.len-1.2),1.3),Q||A){const X=Q?i:I;Se=Math.floor(X()*Y),Oe=f>=4&&X()<.4?2:1;const $=2.2+X()*1.2;Ne||ge(Se,Oe,$)}if((Q||A)&&t.shops&&f>=3&&Y>=4&&I()<.65){const X=(Se+2+Math.floor(I()*(Y-3)))%Y,$=Oe===1?2:1,ee=2+I()*.8;!Ne&&Math.abs(X-Se)>=2&&ge(X,$,ee)}}pe(o,24,ie,z),f>=2&&J(o,0,o.len,te,R,k,s?z:[])}else if(p==="domus"){if(f>=2)for(const z of o.len>8?[.25,.75]:[.3])qe(o,o.len*z-.28,o.len*z+.28,y-2,y-1.35,ne)}else if(f>=2){const z=Je(Math.floor(o.len/2.6),1,6);for(let te=0;te<z;te++)qe(o,o.len/z*(te+.5)-.14,o.len/z*(te+.5)+.14,y-1.75,y-.9,ne)}};for(let o=0;o<u;o++){const x=et(o);if(x.len<.05)continue;if(g.has(o)){const q=t.lower?.[o];if(q===void 0||!(q<f)||p==="warehouse"||!s){le(x,0,x.len,b,y,E,0,0);continue}const T=e+q*Ut;le(x,0,x.len,b,T,E,0,0),Be(x);const R=[];x.len>=3&&p!=="domus"&&pe(x,8,null,R,Math.max(1,q),!0),R.length?J(x,0,x.len,T,y-yt,E,R):le(x,0,x.len,T,y-yt,E),C(x.at(0,T+.02,.02),x.at(x.len,T+.02,.02),"side");continue}if(o===l&&x.len>2.2&&!t.monument){Ot(x);continue}Be(x);const w=[],F=re;if(p==="insula"&&x.len>=3?pe(x,10,null,w,1,!0):p==="shop"&&x.len>=3&&f>=2?pe(x,4,null,w,1,!0):p==="domus"&&x.len>=5&&f>=2&&x.len<40&&pe(x,Je(Math.floor(x.len/4),2,5),null,w,1,!0),s&&w.length?(le(x,0,x.len,b,e+Ut,E),J(x,0,x.len,e+Ut,y-yt,E,w)):le(x,0,x.len,b,y-yt,E),p!=="insula"){if(t.monument&&x.len>=6){const q=Je(Math.floor(x.len/5.5),1,60),T=y-e>13?[.32,.68]:[.5];for(const R of T){const O=e+(y-yt-e)*R-1.8,z=O+3.4;for(let te=0;te<q;te++){const ie=x.len/q*(te+.5);if(le(x,ie-.9,ie+.9,O,z,j,nt,x.sh,Ee.opening),s)for(const[ge,I]of[[[ie-.9,O],[ie-.9,z]],[[ie+.9,O],[ie+.9,z]],[[ie-.9,z],[ie,z+.5]],[[ie,z+.5],[ie+.9,z]]])C(x.at(ge[0],ge[1],nt+.01),x.at(I[0],I[1],nt+.01),"frame");else it(x.at(ie-.9,z,nt),x.at(ie+.9,z,nt),x.at(ie,z+.6,nt),x.out,j,1,Ee.opening)}}}else if(p==="warehouse"&&x.len>=5){const q=Je(Math.floor(x.len/3.2),1,4);for(let T=0;T<q;T++)qe(x,x.len/q*(T+.5)-.14,x.len/q*(T+.5)+.14,y-1.75,y-.9,ne)}else if(re===F&&x.len>=3){const q=Je(Math.floor(x.len/3.6),1,8),T=y-yt-.25;for(let R=0;R<q;R++){const O=x.len/q*(R+.5);if(!(x.len>=7&&Math.abs(O-x.len/2)<1.2)&&(qe(x,O-.26,O+.26,T-.62,T,ne),s))for(const[z,te]of[[[O-.26,T-.62],[O+.26,T-.62]],[[O-.26,T],[O+.26,T]]])C(x.at(z[0],z[1],nt+.01),x.at(te[0],te[1],nt+.01),"fine")}if(x.len>=7){const R=Math.min(2.1,T-.8-e);if(R>1.6&&(le(x,x.len/2-.55,x.len/2+.55,e,e+R,j,nt,x.sh,Ee.opening),s)){const O=[x.at(x.len/2-.55,e,nt+.01),x.at(x.len/2-.55,e+R,nt+.01),x.at(x.len/2+.55,e+R,nt+.01),x.at(x.len/2+.55,e,nt+.01)];for(let z=0;z<3;z++)C(O[z],O[z+1],"frame")}}}}}const Dt=v[l],Wo=v[(l+1)%u],Yo=Math.hypot(Wo[0]-Dt[0],Wo[1]-Dt[1]);if(Yo<.05)return Xn();const At=[(Wo[0]-Dt[0])/Yo,(Wo[1]-Dt[1])/Yo];let Mt=[-At[1],At[0]];(m-Dt[0])*Mt[0]+(c-Dt[1])*Mt[1]<0&&(Mt=[-Mt[0],-Mt[1]]);let qt=1/0,Wt=-1/0,dt=1/0,mt=-1/0;for(const o of v){const x=o[0]*At[0]+o[1]*At[1],w=o[0]*Mt[0]+o[1]*Mt[1];qt=Math.min(qt,x),Wt=Math.max(Wt,x),dt=Math.min(dt,w),mt=Math.max(mt,w)}let Ae=(o,x,w)=>[o*At[0]+x*Mt[0],w,o*At[1]+x*Mt[1]],St=Wt-qt,xt=mt-dt;const ea=new Set(t.tight??[]),en=new Set(t.pins??[]),ta=new Set,ho=v.map((o,x)=>{const w=v[(x+1)%u],F=Math.hypot(w[0]-o[0],w[1]-o[1])||1,q=Math.abs(((w[0]-o[0])*At[0]+(w[1]-o[1])*At[1])/F);return{exp:g.has(x)?!1:x===l?"eave":"side",kind:x===l?"street":q>.7?"back":"side",tight:ea.has(x),len:F}}),tn=o=>Math.hypot(v[(o+1)%u][0]-v[o][0],v[(o+1)%u][1]-v[o][1]);let Xt=u===4?[0,1,2,3]:null;if(u===5){const o=[0,1,2,3,4].filter(x=>tn(x)<1.2);if(o.length===1){const x=o[0],w=q=>{const T=v[(q+4)%5],R=v[q],O=v[(q+1)%5];return Math.abs((R[0]-T[0])*(O[1]-T[1])-(R[1]-T[1])*(O[0]-T[0]))/2},F=w(x)<=w((x+1)%5)?x:(x+1)%5;w(F)<.6&&(Xt=[0,1,2,3,4].filter(q=>q!==F))}}const Jt=Xt?Xt.map(o=>v[o]):null,on=Xt?Xt.map((o,x)=>{const w=Xt[(x+1)%4];let F=o,q=-1;for(let T=o;T!==w;T=(T+1)%u)tn(T)>q&&(q=tn(T),F=T);return F}):null,Un=o=>{const x=Jt[(o+3)%4],w=Jt[o],F=Jt[(o+1)%4];return(w[0]-x[0])*(F[1]-w[1])-(w[1]-x[1])*(F[0]-w[0])},oa=o=>{const x=Jt[(o+3)%4],w=Jt[o],F=Jt[(o+1)%4],q=Math.hypot(w[0]-x[0],w[1]-x[1])*Math.hypot(F[0]-w[0],F[1]-w[1])||1;return Math.abs(((w[0]-x[0])*(F[0]-w[0])+(w[1]-x[1])*(F[1]-w[1]))/q)<.21},nn=on?on.indexOf(l):-1,Gn=!!Jt&&nn>=0&&[0,1,2,3].every(o=>Un(o)*Un(0)>1e-6&&oa(o));let Ct={ua:!1,ub:!1,va:ho[l].exp,vb:!1};if(Gn){const o=[0,1,2,3].map(F=>Jt[(nn+F)%4]),x=(F,q)=>Math.hypot(q[0]-F[0],q[1]-F[1]);St=(x(o[0],o[1])+x(o[3],o[2]))/2,xt=(x(o[0],o[3])+x(o[1],o[2]))/2,qt=0,Wt=St,dt=0,mt=xt,Ae=(F,q,T)=>{const R=F/St,O=q/xt;return[(1-R)*(1-O)*o[0][0]+R*(1-O)*o[1][0]+R*O*o[2][0]+(1-R)*O*o[3][0],T,(1-R)*(1-O)*o[0][1]+R*(1-O)*o[1][1]+R*O*o[2][1]+(1-R)*O*o[3][1]]};const w=F=>{const q=(nn+F)%4,T=on[q];return ho[T].tight||en.has(Xt[q])||en.has(Xt[(q+1)%4])?!1:ho[T].exp};Ct={va:w(0),ub:w(1),vb:w(2),ua:w(3)}}const xo=o=>o?pn:0,Vn={ua:[-At[0],0,-At[1]],ub:[At[0],0,At[1]],va:[-Mt[0],0,-Mt[1]],vb:[Mt[0],0,Mt[1]]},Qn=(o,x,w,F)=>{const q=I=>x.some(Q=>Q.kind===I);F==="cross"&&x.filter(I=>I.kind==="side").length<2&&(F="gable"),F==="gable"&&!q("back")&&(F=x.some(I=>I.kind==="side"&&I.exp)?"hip":"lean"),(F==="gable"||F==="cross")&&o.some((Q,A)=>{const Y=x[A],Se=o[(A+1)%o.length];return(F==="cross"?Y.kind!=="side":Y.kind==="side")&&Math.hypot(Se[0]-Q[0],Se[1]-Q[1])>(F==="cross"?7:5.5)})&&(F="hip");const T=I=>F==="cross"?I.kind==="side":I.kind==="street"||F!=="lean"&&I.kind==="back"||F==="hip"&&I.kind==="side"&&(!!I.exp||I.len>8),R=o===v?en:ta,O=o.length,z=Math.sign(o.reduce((I,Q,A)=>I+Q[0]*o[(A+1)%O][1]-o[(A+1)%O][0]*Q[1],0))||1,te=I=>{const Q=o[I],A=o[(I+1)%O],Y=Math.hypot(A[0]-Q[0],A[1]-Q[1]);return Y>=.05&&(!x[I].exp||x[I].tight)?{a:Q,n:[-(A[1]-Q[1])/Y*z,(A[0]-Q[0])/Y*z]}:null},ie=I=>{const Q=o[(I+O-1)%O],A=o[I],Y=o[(I+1)%O];return((A[0]-Q[0])*(Y[1]-A[1])-(A[1]-Q[1])*(Y[0]-A[0]))*z>-1e-9},ge=I=>o.findIndex(Q=>Math.abs(Q[0]-I[0])<.001&&Math.abs(Q[1]-I[1])<.001);for(const I of u0(o)){const Q=I.src.map($=>$<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:T(x[$]),over:!x[$].exp||x[$].tight?g0:T(x[$])?pn:m0,exp:x[$].exp});if(!Q.some($=>$.eave)){let $=-1,ee=0;I.pts.forEach((ue,Re)=>{const tt=I.pts[(Re+1)%I.pts.length],je=Math.hypot(tt[0]-ue[0],tt[1]-ue[1]);!Q[Re].cut&&je>ee&&(ee=je,$=Re)}),$<0&&($=0),Q[$].eave=!0,Q[$].over=Q[$].exp&&!(I.src[$]>=0&&x[I.src[$]].tight)?pn:0}const A=new Set,Y=[];I.pts.forEach(($,ee)=>{const ue=ge($);if(!(ue<0)&&(R.has(ue)&&A.add(ee),!!ie(ue)))for(const Re of[(ue+O-1)%O,ue]){const tt=te(Re);tt&&!I.src.includes(Re)&&Y.push({...tt,edge:I.pts.length})}}),Q.push({eave:!1,over:0,exp:!1,cut:!0});const Se=d0(I.pts,Q,A.size?A:null,Y),Ne=Se.eaves.length===1?Math.min(H*.85,2.4/Math.max(Se.maxD,.1)):Math.min(H,z0/Math.max(Se.maxD,.1)),X=$=>[$.x,w+Ne*$.d,$.z];Se.faces.forEach(($,ee)=>{const ue=ee%2?N:Z,Re=$.ring.length,tt=$.ring.reduce((He,ct)=>ct.d>He.d?ct:He,$.ring[0]),je=X(tt),fe=He=>He[0]==="P"&&$.group.includes(+He.slice(1));let Pe=null,Ke=0;for(let He=0;He<Re;He++){const ct=$.ring[He],Yt=$.ring[(He+1)%Re],ot=Math.hypot(Yt.x-ct.x,Yt.z-ct.z);fe(ct.label)&&ot>Ke&&(Ke=ot,Pe=[X(ct),X(Yt)])}if(!Pe){const He=I.pts[$.edge],ct=I.pts[($.edge+1)%I.pts.length];Pe=[[He[0],w,He[1]],[ct[0],w,ct[1]]]}const lt=Uo(Pe[0],Pe[1],je),ht=Math.max(tt.d,.1),Et=He=>ue.eave.clone().lerp(ue.ridge,Je(He.d/ht,0,1)),gt=$.ring.map(X),oo=$.ring.map(Et),wo=gt.map(He=>lt.uv(He));for(let He=1;He<Re-1;He++)it(gt[0],gt[He],gt[He+1],kt,[oo[0],oo[He],oo[He+1]],0,Ee.roof,[wo[0],wo[He],wo[He+1]]);for(let He=0;He<Re;He++){const ct=$.ring[He],Yt=$.ring[(He+1)%Re],ot=gt[He],rt=gt[(He+1)%Re];if(!(Math.hypot(Yt.x-ct.x,Yt.z-ct.z)<.02)){if(ct.label[0]==="P"){const vt=Q[+ct.label.slice(1)];if(!vt.exp){s&&!vt.cut&&!fe(ct.label)&&!vt.eave&&Math.abs(ot[1]-rt[1])>.3&&C(ot,rt,"ridge");continue}if(fe(ct.label))xe(ot,rt,je,vt.exp,ue);else if(!vt.eave)if(ze(ot,rt),s){const jt=(ot[0]+rt[0])/2-je[0],Mo=(ot[2]+rt[2])/2-je[2];let Bt=rt[2]-ot[2],uo=-(rt[0]-ot[0]);const aa=Math.hypot(Bt,uo)||1;Bt*jt+uo*Mo<0&&(Bt=-Bt,uo=-uo);const Oo=jo*1.05/aa;C([ot[0]+Bt*Oo,ot[1]-.03,ot[2]+uo*Oo],[rt[0]+Bt*Oo,rt[1]-.03,rt[2]+uo*Oo],"side")}else C(ot,rt,"side")}else if(+ct.label.slice(1)>$.edge){const vt=Math.abs(ot[1]-rt[1])<.05,jt=s&&vt?un*.8:0;C([ot[0],ot[1]+jt,ot[2]],[rt[0],rt[1]+jt,rt[2]],"ridge"),ze(ot,rt,vt?un:jo)}}}}),I.pts.forEach(($,ee)=>{if(Q[ee].eave)return;const ue=I.pts[(ee+1)%I.pts.length],Re=p0(I.pts,ee,Se),tt=[ue[1]-$[1],0,-(ue[0]-$[0])],je=Q[ee].cut?K:E;for(let fe=0;fe<Re.length-1;fe++){const Pe=Re[fe],Ke=Re[fe+1],lt=[$[0]+(ue[0]-$[0])*Pe.t,w-.06,$[1]+(ue[1]-$[1])*Pe.t],ht=[$[0]+(ue[0]-$[0])*Ke.t,w-.06,$[1]+(ue[1]-$[1])*Ke.t];(Pe.d>1e-4||Ke.d>1e-4)&&(it(lt,ht,[lt[0],w+Ne*Pe.d,lt[2]],tt,je,0),it(ht,[ht[0],w+Ne*Ke.d,ht[2]],[lt[0],w+Ne*Pe.d,lt[2]],tt,je,0))}})}},na=(o,x,w,F,q,T)=>{const R=q/2,O=[[-R,-R],[R,-R],[R,R],[-R,R]];for(let z=0;z<4;z++){const[te,ie]=[O[z],O[(z+1)%4]],ge=ko(Ae(o+(te[0]+ie[0])/2,x+(te[1]+ie[1])/2,0),Ae(o,x,0));Xe(Ae(o+te[0],x+te[1],w),Ae(o+ie[0],x+ie[1],w),Ae(o+ie[0],x+ie[1],F),Ae(o+te[0],x+te[1],F),ge,T,.25),s&&C(Ae(o+te[0]*1.04,x+te[1]*1.04,w),Ae(o+te[0]*1.04,x+te[1]*1.04,F-.3),"fine")}},sa=(o,x,w,F)=>{const q=F>w*3.2;i(),i();const T=zt(Math.floor(Math.abs(o)*977+Math.abs(x)*131+w*7919)+17),R=T()*6.283,O=q?F:2*w,z=Ae(o,x,e-.05);$t(D[q?"smallTree":T()<.5?"bushA":"bushB"],z,[Math.cos(R)*O,0,Math.sin(R)*O],[0,F,0],[-Math.sin(R)*O,0,Math.cos(R)*O],{r:1,g:1,b:1})},sn=(o,x,w,F,q,T)=>{const R={ua:w.ua-(F.ua?q:0),ub:w.ub+(F.ub?q:0),va:w.va-(F.va?q:0),vb:w.vb+(F.vb?q:0)},O={ua:F.ua?R.ua:(o.ua+w.ua)/2,ub:F.ub?R.ub:(o.ub+w.ub)/2,va:F.va?R.va:(o.va+w.va)/2,vb:F.vb?R.vb:(o.vb+w.vb)/2},z={ua:w.ua+.25,ub:w.ub-.25,va:w.va+.25,vb:w.vb-.25},te=Math.min(O.ua-o.ua,o.ub-O.ub,O.va-o.va,o.vb-O.vb),ie=Je(H*te,.35,2.4),ge=ie/Math.max(te,.1),I=y+ie,Q=Math.max(z.ua-O.ua,O.ub-z.ub,z.va-O.va,O.vb-z.vb),A=Math.max(I-H*Q,y-.5),Y=fe=>[[fe.ua,fe.va],[fe.ub,fe.va],[fe.ub,fe.vb],[fe.ua,fe.vb]],Se=["va","ub","vb","ua"],Oe=Y(O),Ne=Y(z),X=Y(o),$=Y(R),ee=Y(w),ue=Oe.map(([fe,Pe])=>Ae(fe,Pe,I)),Re=Ne.map(([fe,Pe])=>Ae(fe,Pe,A)),tt=Ae((w.ua+w.ub)/2,(w.va+w.vb)/2,0);for(let fe=0;fe<4;fe++){const Pe=(fe+1)%4,Ke=Se[fe],lt=x[Ke],ht=rt=>{const[vt,jt]=X[rt];return Ae(vt+(vt===o.ua?-xo(x.ua):xo(x.ub)),jt+(jt===o.va?-xo(x.va):xo(x.vb)),y-ge*xo(lt))},Et=ht(fe),gt=ht(Pe);_(Et,gt,ue[Pe],ue[fe],fe%2?N:Z),_(Re[Pe],Re[fe],ue[fe],ue[Pe],fe%2?Z:N),C(ue[fe],ue[Pe],"ridge"),xe(Et,gt,ue[fe],lt,fe%2?N:Z),xe(Re[Pe],Re[fe],ue[fe],"side",fe%2?Z:N),ze(ue[fe],ue[Pe],un),ze(Et,ue[fe]);const oo=Math.abs((Ke[0]==="u",R[Ke]-O[Ke])),wo=Math.abs(z[Ke]-O[Ke])||1,He=I-(I-A)*Je(oo/wo,0,1),ct=Ae($[fe][0],$[fe][1],b),Yt=Ae($[Pe][0],$[Pe][1],b),ot=ko(tt,Ae(($[fe][0]+$[Pe][0])/2,($[fe][1]+$[Pe][1])/2,0));if(Xe(ct,Yt,Ae($[Pe][0],$[Pe][1],He),Ae($[fe][0],$[fe][1],He),ot,F[Ke]?T.walk??T.wall:T.wall,F[Ke]?.9:.5),F[Ke]){const rt=Math.hypot(ee[Pe][0]-ee[fe][0],ee[Pe][1]-ee[fe][1]),vt=Je(Math.round(rt/T.spacing),1,T.maxGaps),jt=F[Se[Pe]]?vt-1:vt;for(let Mo=0;Mo<=jt;Mo++){const Bt=Mo/vt;na(ee[fe][0]+(ee[Pe][0]-ee[fe][0])*Bt,ee[fe][1]+(ee[Pe][1]-ee[fe][1])*Bt,e,A-.04,T.colSize,ve)}}}Xe(Ae(R.ua,R.va,e+.04),Ae(R.ub,R.va,e+.04),Ae(R.ub,R.vb,e+.04),Ae(R.ua,R.vb,e+.04),kt,T.floor,.35);const je=T.inset;if(T.fill&&T.garden){const fe=(w.ua+w.ub)/2,Pe=(w.va+w.vb)/2,Ke=[[w.ua+je,w.va+je],[w.ub-je,w.va+je],[w.ub-je,w.vb-je],[w.ua+je,w.vb-je]],lt=Ke.map(([Et,gt])=>Ae(Et,gt,e+.1)),ht=Ke.map(([Et,gt])=>[Et-fe,gt-Pe]);it(lt[0],lt[1],lt[2],kt,T.fill,.15,Ee.garden,[ht[0],ht[1],ht[2]]),it(lt[0],lt[2],lt[3],kt,T.fill,.15,Ee.garden,[ht[0],ht[2],ht[3]])}else T.fill&&Xe(Ae(w.ua+je,w.va+je,e+.1),Ae(w.ub-je,w.va+je,e+.1),Ae(w.ub-je,w.vb-je,e+.1),Ae(w.ua+je,w.vb-je,e+.1),kt,T.fill,.15);if(T.shrubs){i();const fe=w.ub-w.ua,Pe=w.vb-w.va;for(let Ke=0;Ke<T.shrubs;Ke++){const lt=Math.min(.9+i()*.6,Math.min(fe,Pe)*.4),ht=Ke===0?(y-e)*(.85+i()*.4)*(T.tall?1.7:1):lt*(2+i())*(T.tall?1.3:1),Et=T.shrubs>4,gt=w.ua+fe*(Et?.12+.76*i():.3+.4*i()),oo=w.va+Pe*(Et?.12+.76*i():.28+.44*(T.shrubs>1?Ke/(T.shrubs-1):.5));(s||Ke<2)&&sa(gt,oo,lt,ht)}}},an=new we(Ko),rn=k.clone().multiplyScalar(.93),Kn=(o,x)=>{const w=o.ub-o.ua,F=o.vb-o.va,q=Je(Math.min(w,F)*.3,2,3.4),T=w>=F?q*1.3:q,R=w>=F?q:q*1.3,O=(o.ua+o.ub)/2,z=(o.va+o.vb)/2;sn(o,x,{ua:O-T/2,ub:O+T/2,va:z-R/2,vb:z+R/2},{},0,{wall:rn,floor:an,fill:new we(Na),inset:.45,shrubs:0}),M.push("atrium")},ln=(o,x)=>{const w=Math.min(o.ub-o.ua,o.vb-o.va),F=t.court==="peristyle"&&w>=16,q=F?Je(w*.16,3,3.8):t.court==="peristyle"?Je(w*.3,2.2,4.2):Je(w*.28,2.4,4.2),T=Je(q-1.3,1,F?2.3:1.9),R=Math.max(0,(o.ub-o.ua-2*q)*(o.vb-o.va-2*q));sn(o,x,{ua:o.ua+q,ub:o.ub-q,va:o.va+q,vb:o.vb-q},{ua:!0,ub:!0,va:!0,vb:!0},T,{wall:rn,walk:k.clone().multiplyScalar(.78),floor:an,fill:new we(Vs),garden:!0,inset:.35,shrubs:F?Je(Math.round(3+R/22),4,10):t.court==="peristyle"?Je(Math.round(2+R/22),4,7):4,spacing:F?2.4:2.6,maxGaps:F?9:t.court==="peristyle"?12:4,colSize:F?.48:.42,tall:t.court==="peristyle"}),M.push("peristyle")},Co={ua:qt,ub:Wt,va:dt,vb:mt},Zn=ho.some(o=>o.kind==="side"&&o.exp),No=Gn&&h.area>=.8*St*xt;if(p==="domus"){const o=Math.min(St,xt);if(t.court==="peristyle"&&No&&o>=8)ln(Co,Ct);else if(o<7.5||!No)Qn(v,ho,y,t.roof==="lean"&&xt<=10?"lean":Zn&&t.roof==="hip"?"hip":"gable");else if(xt>=17&&St>=8){const x=dt+Je(St,7.5,xt*.45);Kn({ua:qt,ub:Wt,va:dt,vb:x},{...Ct,vb:!1}),ln({ua:qt,ub:Wt,va:x,vb:mt},{...Ct,va:!1})}else xt>=11&&o>=8.5?ln(Co,Ct):Kn(Co,Ct)}else if(p==="insula"&&No&&h.area>x0&&Math.min(St,xt)>=11){const o=Je(Math.min(St,xt)*.27,3,5);sn(Co,Ct,{ua:qt+o,ub:Wt-o,va:dt+o,vb:mt-o},{vb:!0},Math.min(1.6,o-1.4),{wall:rn,floor:an,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),M.push("court")}else{let o=v,x=ho,w=St;if(p==="insula"&&St>=9.5&&i()<.14&&No){const q=i()<.5,T=St*(.3+i()*.12),R=y-.85,O=q?qt+T:Wt-T,z=q?{ua:qt,ub:O,va:dt,vb:mt}:{ua:O,ub:Wt,va:dt,vb:mt};Xe(Ae(z.ua,z.va,R),Ae(z.ub,z.va,R),Ae(z.ub,z.vb,R),Ae(z.ua,z.vb,R),kt,new we(Ca),.2),Xe(Ae(O,dt,R),Ae(O,mt,R),Ae(O,mt,y),Ae(O,dt,y),q?Vn.ua:Vn.ub,E,0);for(const I of["va","vb",q?"ua":"ub"]){if(!Ct[I])continue;const[Q,A]=I==="va"?[Ae(z.ua,dt,y),Ae(z.ub,dt,y)]:I==="vb"?[Ae(z.ua,mt,y),Ae(z.ub,mt,y)]:[Ae(z[I],dt,y),Ae(z[I],mt,y)];C(Q,A,Ct[I])}const te=q?{ua:O,ub:Wt,va:dt,vb:mt}:{ua:qt,ub:O,va:dt,vb:mt},ie=q?{...Ct,ua:"side"}:{...Ct,ub:"side"},ge=(I,Q)=>{const A=Ae(I,Q,0);return[A[0],A[2]]};o=[ge(te.ua,te.va),ge(te.ub,te.va),ge(te.ub,te.vb),ge(te.ua,te.vb)],x=[{exp:ie.va,kind:"street"},{exp:ie.ub,kind:"side"},{exp:ie.vb,kind:"back"},{exp:ie.ua,kind:"side"}],w=te.ub-te.ua,M.push("terrace")}const F=t.roof==="lean"&&xt<=10&&!M.includes("terrace")?"lean":p==="warehouse"?w>=xt?"gable":"cross":t.roof==="hip"&&Zn?"hip":t.roof==="hip"&&xt>w*1.3&&i()<.5?"cross":"gable";Qn(o,x,y,F)}for(let o=0;o<u;o++){const x=g.has(o),w=g.has((o+u-1)%u);if(x&&w||(x||w)&&!s)continue;const F=v[o];Ze.push([F[0],e,F[1],F[0],y-yt,F[1],x||w?"side":"corner"])}return Xn();function Xn(){return{positions:new Float32Array(ke),normals:new Float32Array(Te),colors:new Float32Array(de),heights:new Float32Array(We),shades:new Float32Array(Ce),mats:new Float32Array(Ve),ruvs:new Float32Array(st),pieces:D,windows:re,shutters:Le,fittings:Ge,sills:Qe,leaves:ut,edges:Ze,triangles:G,type:p,openings:se,features:M}}}const T0=`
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
}`,I0=`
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
}`;function F0(t,e){const n=t instanceof Float32Array?t:Float32Array.from(t.flat()),i=Math.floor(n.length/7),r=new ra;r.setAttribute("position",new $e(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),r.setIndex([0,1,2,0,2,3]);const s=new ia(n,7);return r.setAttribute("aStart",new cn(s,3,0)),r.setAttribute("aEnd",new cn(s,3,3)),r.setAttribute("aWeight",new cn(s,1,6)),e&&r.setAttribute("aHid",new Ds(e,1)),r.instanceCount=i,r}function Go(t,e=co(),n={}){const i=new Po({uniforms:{...e,uInk:{value:new we(Nt)},uOpacity:{value:n.opacity??.85},uDepthBias:{value:n.depthBias??.003}},vertexShader:T0,fragmentShader:I0,transparent:!0,depthTest:!0,depthWrite:!1,side:Ro});n.hids&&(i.defines={HIDE_NEAR:""});const r=new Vt(F0(t,n.hids),i);return r.frustumCulled=!1,r.renderOrder=2,r}const R0=14;function P0(){const t=[],e=[],n=[],i=[],r=[];let s=0;const d=(l,m,c,p,g,f)=>{const b=[m[0]-l[0],m[1]-l[1],m[2]-l[2]],y=[c[0]-l[0],c[1]-l[1],c[2]-l[2]];let k=[b[1]*y[2]-b[2]*y[1],b[2]*y[0]-b[0]*y[2],b[0]*y[1]-b[1]*y[0]];k[0]*f[0]+k[1]*f[1]+k[2]*f[2]<0&&([m,c]=[c,m],k=k.map(W=>-W));const S=Math.hypot(...k)||1;for(const W of[l,m,c])t.push(...W),e.push(k[0]/S,k[1]/S,k[2]/S),n.push(p.r,p.g,p.b),i.push(W[1]*R0),r.push(g);s++};return{tri:d,band:(l,m,c,p)=>{const g=l.length;for(let f=0;f<g;f++){const b=(f+1)%g,y=[(l[f][0]+m[b][0])/2,0,(l[f][2]+m[b][2])/2];d(l[f],l[b],m[b],c,p,y),d(l[f],m[b],m[f],c,p,y)}},ring:(l,m,c,p,g,f)=>Array.from({length:l},(b,y)=>{const k=p+y/l*Math.PI*2,S=m*(1+(f()-.5)*g);return[Math.cos(k)*S,c,Math.sin(k)*S]}),fan:(l,m,c,p)=>{const g=l.length;for(let f=0;f<g;f++)d(l[f],l[(f+1)%g],m,c,p,[m[0]-l[f][0],m[1]-l[f][1],m[2]-l[f][2]])},finish:()=>{const l=new Kt;return l.setAttribute("position",new $e(new Float32Array(t),3)),l.setAttribute("normal",new $e(new Float32Array(e),3)),l.setAttribute("color",new $e(new Float32Array(n),3)),l.setAttribute("height",new $e(new Float32Array(i),1)),l.setAttribute("vid",new $e(new Float32Array(r),1)),{geometry:l,triangles:s}},count:()=>s}}function L0(t,e,n){const i=zt(1e3+n*77+(e==="pine"?0:500)),r=new we(In[n%In.length]),s=r.clone().multiplyScalar(1.08),d=new we(Hn);if(e==="pine"){const a=[.34,.42,.29][n%3],h=[.74,.7,.8][n%3],v=t.ring(5,.035,0,0,0,i),u=t.ring(5,.022,h,0,0,i);t.band(v,u,d,n);const l=t.ring(8,a*.55,h+.01,.2,.25,i),m=t.ring(8,a,h+.07,.2,.3,i),c=t.ring(8,a*.62,h+.12+n*.01,.2,.25,i);t.fan(l,[0,h-.03,0],r,n),t.band(l,m,r,n),t.band(m,c,s,n),t.fan(c,[0,h+.15+n*.01,0],s,n)}else{const a=[.07,.085,.06][n%3],h=[.5,.85,1,.7,.3],v=[.03,.2,.45,.72,.9],u=h.map((l,m)=>t.ring(6,a*l*(1+(n-1)*.06),v[m],m*.3+n,.18,i));t.fan(u[0],[0,0,0],d,n);for(let l=0;l<u.length-1;l++)t.band(u[l],u[l+1],l<1?d:r,n);t.fan(u[u.length-1],[0,1,0],s,n)}}function q0(t,e){const n=P0(),i=Number.isInteger(e)?[e]:[0,1,2];for(const d of i)L0(n,t,d);const{geometry:r,triangles:s}=n.finish();return i.length===1&&r.deleteAttribute("vid"),{geometry:r,triangles:s/i.length}}function W0(t,e=co()){const n=Io(e),i=[];let r=0;for(const[s,d]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const a=t.filter(f=>(f.species==="cypress"?"cypress":"pine")===s&&(f.variant??0)%3===d);if(!a.length)continue;const{geometry:h,triangles:v}=q0(s,d),u=new $s(h,n,a.length),l=new eo,m=new la,c=new Ft,p=new Ft,g=new Ft(0,1,0);a.forEach((f,b)=>{const y=Math.max(1,f.height_m||10);m.setFromAxisAngle(g,f.rot??b*2.399963),l.compose(p.set(f.x,f.y,f.z),m,c.set(y,y,y)),u.setMatrixAt(b,l)}),u.instanceMatrix.needsUpdate=!0,u.frustumCulled=!1,u.name=`trees-${s}-${d}`,i.push(u),r+=v*a.length}return{meshes:i,triangles:r}}const pt={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},Fo={pine:0,cypress:1,bush:2,bark:3},C0=`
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
}`,N0=`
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
}`;function O0(t=co(),e=.17){const n=ja.flat().map(i=>new we(i));return new Po({uniforms:{...t,uRamp:{value:n},uInk:{value:new we(Ba)},uPaper:{value:new we(Jo)}},defines:{PUSH:e.toFixed(3)},vertexShader:C0,fragmentShader:N0,side:Ro,transparent:!0,depthWrite:!0,depthTest:!0})}const bt=(t,e,n=1)=>[t[0]+e[0]*n,t[1]+e[1]*n,t[2]+e[2]*n],$n=(t,e,n)=>t.map((i,r)=>i+(e[r]-i)*n),lo=t=>{const e=Math.hypot(...t)||1;return t.map(n=>n/e)};function Dn(t,e){return n=>{let i=0;for(const{c:r,r:s}of t){const d=Math.hypot((n[0]-r[0])/s[0],(n[1]-r[1])/s[1],(n[2]-r[2])/s[2]);i+=Math.exp(-(d-1)*Math.min(s[0],s[1],s[2])/e)}return-Math.log(Math.max(i,1e-300))*e}}function gn(t,e,n,i){let r=0,s=i;if(t(bt(e,n,s))<0)return bt(e,n,s);const d=24;for(let a=d-1;a>=0;a--){const h=i*a/d;if(t(bt(e,n,h))<0){r=h;break}s=h}for(let a=0;a<10;a++){const h=(r+s)/2;t(bt(e,n,h))<0?r=h:s=h}return bt(e,n,(r+s)/2)}const xs=(t,e,n=.004)=>lo([0,1,2].map(i=>{const r=[...e],s=[...e];return r[i]+=n,s[i]-=n,t(r)-t(s)}));function jn(){const t=Object.fromEntries(Object.values(pt).map(a=>[a,{pos:[],nor:[],card:[],tone:[],idx:[]}])),e=(a,h,v,u,l)=>(a.pos.push(...h),a.nor.push(...v),a.card.push(...u),a.tone.push(...l),a.pos.length/3-1);return{card:(a,h,v,u,l,m,c)=>{const p=t[a],g=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([f,b])=>e(p,h,v,[f,b,u,a],[l,m,c]));p.idx.push(g[0],g[1],g[2],g[0],g[2],g[3])},limb:(a,h,v)=>{for(const u of[pt.limbInk,pt.limb]){const l=t[u];let m=0,c=null;a.forEach(({p,r:g},f)=>{f&&(m+=Math.hypot(...bt(p,a[f-1].p,-1)));const b=lo(bt(a[Math.min(f+1,a.length-1)].p,a[Math.max(f-1,0)].p,-1)),y=[-1,1].map(k=>e(l,p,b,[k,m*40,g,u],[h,v,Fo.bark]));c&&l.idx.push(c[0],c[1],y[1],c[0],y[1],y[0]),c=y})}},twig:(a,h)=>{const v=t[pt.twig];let u=null;a.forEach(({p:l,r:m},c)=>{const p=lo(bt(a[Math.min(c+1,a.length-1)].p,a[Math.max(c-1,0)].p,-1)),g=[-1,1].map(f=>e(v,l,p,[f,0,m,pt.twig],[1-c/(a.length-1),h,Fo.bark]));u&&v.idx.push(u[0],u[1],g[1],u[0],g[1],g[0]),u=g})},body:(a,h,v,u)=>{const l=t[pt.body],m=a.map(({p:c,n:p})=>e(l,c,p,[0,0,.01,pt.body],[v(c,p),0,u]));for(const c of h)l.idx.push(m[c[0]],m[c[1]],m[c[2]])},finish:()=>{const a=[pt.limbInk,pt.ink,pt.limb,pt.body,pt.wash,pt.twig,pt.mark].map(m=>t[m]),h=new Kt,v=m=>new Float32Array(a.flatMap(c=>c[m]));h.setAttribute("position",new $e(v("pos"),3)),h.setAttribute("normal",new $e(v("nor"),3)),h.setAttribute("aCard",new $e(v("card"),4)),h.setAttribute("aTone",new $e(v("tone"),3));const u=[];let l=0;for(const m of a){for(const c of m.idx)u.push(l+c);l+=m.pos.length/3}return h.setIndex(u),h.userData.triangles=u.length/3,h.userData.height=1,h}}}function Bn(t,e,n){const[i,r]=e.net,s=[],d=[],a=e.flat??1;for(let u=0;u<=i;u++)for(let l=0;l<r;l++){const m=u/i,c=l/r*6.283,p=Math.cos(m*Math.PI),g=Math.sin(m*Math.PI)*a+1e-4,f=e.axis?gn(e.field,[0,e.axis[1]+(e.axis[0]-e.axis[1])*m,0],[Math.cos(c),0,Math.sin(c)],.2):gn(e.field,e.centre,lo([Math.cos(c)*g,p,Math.sin(c)*g]),e.reach),b=xs(e.field,f);if(s.push({p:bt(f,b,-(e.inset??.75)*e.size),n:b}),u){const y=(u-1)*r,k=u*r,S=(l+1)%r;d.push([y+l,k+l,k+S],[y+l,k+S,y+S])}}t.body(s,d,e.tone,e.species);const h=e.tries??5e3,v=[];for(let u=0;u<h;u++){const l=1-2*n(),m=n()*6.283,c=Math.sqrt(1-l*l),p=e.axis?lo([Math.cos(m),.25,Math.sin(m)]):lo([Math.cos(m)*c*(e.flat??1),l,Math.sin(m)*c*(e.flat??1)]),g=gn(e.field,e.axis?[0,e.axis[0]+(e.axis[1]-e.axis[0])*(u?n():1),0]:e.centre,p,e.axis?.2:e.reach),f=e.size*(.65+.8*n()*n()+.15*n())*(e.taper?e.taper(g):1);if(v.some(y=>Math.hypot(y.p[0]-g[0],y.p[1]-g[1],y.p[2]-g[2])<(y.r+f)*.5*e.gap))continue;const b=xs(e.field,g);v.push({p:bt(g,b,-(e.sink??0)),r:f,n:b,seed:n()})}for(const u of v){const l=e.tone(u.p,u.n);t.card(pt.ink,u.p,u.n,u.r,l,u.seed,e.species),t.card(pt.wash,u.p,u.n,u.r,l,u.seed,e.species)}if(e.marks)for(const u of v){const l=e.tone(u.p,u.n);n()>e.marks(l,u.p)||t.card(pt.mark,bt(u.p,[n()-.5,n()-.5,n()-.5],u.r),u.n,u.r*(.25+.4*n()),l,n(),e.species)}return v.length}const Cn=(t,e,n,i,r,s)=>Array.from({length:s+1},(d,a)=>{const h=a/s;return{p:[0,1,2].map(v=>(1-h)*(1-h)*t[v]+2*(1-h)*h*e[v]+h*h*n[v]),r:i+(r-i)*h}});function zo(t,e,n,i,r,s,d){const a=Math.hypot(...bt(e,t,-1)),h=$n(t,e,.45+.15*d());return t=bt(t,lo(bt(e,t,-1)),-.9*n),Cn(t,[h[0],t[1]+(e[1]-t[1])*(.2+.5*d()),h[2]],e,n,i,r).map(({p:u,r:l},m)=>m===0||m===r?{p:u,r:m?l:l*1.15}:{p:bt(u,[d()-.5,.7*(d()-.5),d()-.5],2*s*a),r:l*(.82+.36*d())})}const H0=t=>[t[0],...t.slice(1).flatMap((e,n)=>[.25,.75].map(i=>({p:$n(t[n].p,e.p,i),r:t[n].r+(e.r-t[n].r)*i}))),t[t.length-1]];function $0(t=0,e=0){const n=e>0,i=e>1,r=zt(4242+t*101),s=jn(),d=.44+.04*r(),a=.8,h=.03*(r()-.5),v=[{c:[h,a,0],r:[d*.72,.07,d*.72]}],u=8,l=r()*6.283;for(let P=0;P<u;P++){const E=l+(P+.35*(r()-.5))/u*6.283,L=d*(.58+.12*r());v.push({c:[h+Math.cos(E)*L,a-.018-.025*r(),Math.sin(E)*L],r:[d*.33,.04+.018*r(),d*.33]})}for(let P=0;P<4;P++){const E=l+P*1.7+r(),L=d*.38*r();v.push({c:[h+Math.cos(E)*L,a+.056,Math.sin(E)*L],r:[d*.32,.052,d*.34]})}const m=Dn(v,.014),c=[h,a+.02,0],p=(P,E)=>a-.012-.062*Math.pow(Math.hypot(P-h,E)/d,2),g=P=>p(P[0],P[2])+.012*Math.sin(P[0]*23+t)*Math.sin(P[2]*21+2*t)-P[1],f=P=>{const E=m(P),L=g(P),he=Math.max(0,.03-Math.abs(E-L))/.03;return Math.max(E,L)+he*he*.0075},b=P=>Math.sin(P[0]*15+t*2+3*P[2])*Math.sin(P[2]*13+t+4*P[1])+.6*Math.sin(P[0]*31+1)*Math.sin(P[2]*34+9*P[1]+t);Bn(s,{field:f,centre:c,reach:.6,size:i?.095:n?.044:.031,sink:i?.03:n?.012:0,gap:i?1.2:n?1.05:.95,net:i?[4,8]:n?[6,10]:[10,20],tone:(P,E)=>{const L=Math.max(0,(P[1]-p(P[0],P[2])+.02)/(a+.15-p(P[0],P[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(L,.8)+.08*E[1]+.17*b(P)))},species:Fo.pine,tries:i?500:n?1500:5e3,flat:3,marks:n?null:P=>.3-.2*P},r);const k=zt(9001+t*37),S=k()*6.283,W=t%2===1,K=(P,E,L)=>[h+Math.cos(P)*E,L,Math.sin(P)*E],Z=(P,E)=>s.limb(i?P.filter((L,he)=>he%3===0||he===P.length-1):n?P:H0(P),E,k()),N=[];if(W)for(const P of[0,Math.PI]){const E=K(S+P,.085+.02*k(),.47+.05*k()),L=zo(K(S+P,.04,-.03),E,.0225,.014,6,.02,k);N.push({from:E,a:S+P-.75,r:.013,stem:L},{from:E,a:S+P+.8,r:.0105})}else{const P=[.02,.42+.04*k(),.01],E=zo([0,-.03,0],P,.0255,.017,6,.02,k);for(let L=0;L<3;L++)N.push({from:P,a:S+L*2.09+.5*(k()-.5),r:.0145-.0018*L,stem:L?null:E})}const H=Math.PI/N.length,U=P=>{let E=P;for(let L=0;L<12&&f(E)>-.012;L++)E=$n(E,[h,a+.01,0],.08);return E};for(const{from:P,a:E,r:L,stem:he}of N){const _e=K(E,d*(.35+.15*k()),.56+.07*k()),me=zo(P,_e,L,L*.72,5,.06,k);if(!(i&&!he&&N.length>3)){Z(he?[...he,...me.slice(1)]:me,.58);for(const[Me,De]of i?[[5,-.5],[5,.5]]:[[5,-.62],[5,.12],[3,.7]]){const ye=E+De*H*(.85+.3*k()),j=d*(.46+.26*k()),ne=K(ye,j,0);ne[1]=p(ne[0],ne[2])-.012-.035*k();const B=zo(me[Me].p,ne,me[Me].r*.72,.0038,5,.07,k);if(Z(B,.52),!i)for(const[ce,ve,ke]of[[5,-.36,.22],[5,-.08,.34],[5,.2,.28],[5,.44,.16],[4,-.46,.14],[4,.42,.12]]){const Te=ye+ve*(.8+.4*k()),de=B[ce],We=U(K(Te,Math.min(d*.9,Math.hypot(de.p[0]-h,de.p[2])+d*ke*(.7+.6*k())),a+.05*k()));s.twig(zo(de.p,We,Math.min(de.r*.7,.0025),7e-4,n?2:4,.06,k),k())}}}}return s.finish()}function D0(t=0,e=0){const n=e>0,i=e>1,r=zt(777+t*53),s=jn(),d=.056+.01*r(),a=[];for(let u=0;u<9;u++){const l=u/8,m=d*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*l,.55)),.8),c=r()*6.283;a.push({c:[Math.cos(c)*m*.14,.1+.8*l,Math.sin(c)*m*.14],r:[m,.1,m]})}const h=Dn(a,.008);return Bn(s,{field:h,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:i?.075:n?.05:.033,taper:u=>1-.62*Math.max(0,(u[1]-.55)/.45),gap:i?.95:n?.74:.72,net:i?[5,5]:n?[7,6]:[14,9],inset:n?.05:.35,tone:(u,l)=>Math.max(0,Math.min(1,.3+.3*u[1]+.2*(l[1]+.2)+.12*Math.sin(u[1]*37+Math.atan2(u[2],u[0])*3))),species:Fo.cypress,tries:n?500:3e3,marks:()=>n?0:.12},r),s.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,r()),s.finish()}function Ao(t=0,e=!1,n=!1){const i=zt(1777+t*71+(e?13:0)),r=jn(),s=e?.42:0,d=1-s,a=e?.27:.5,h=[],v=e?7:6,u=i()*6.283;h.push({c:[0,s+d*.45,0],r:[a*.42,d*.36,a*.42]});for(let c=0;c<v;c++){const p=u+c*2.4,g=a*(.52+.22*i()),f=s+d*(.2+.42*i());h.push({c:[Math.cos(p)*g,f,Math.sin(p)*g],r:[a*(.2+.12*i()),d*(.13+.08*i()),a*(.2+.12*i())]})}h.push({c:[a*.2*(i()-.5),s+d*.82,0],r:[a*.18,d*.15,a*.18]});const l=Dn(h,.012),m=(c,p)=>Math.max(0,Math.min(1,.18+.62*(c[1]-s)/d+.26*p[1]));if(Bn(r,{field:l,centre:[0,s+d*.45,0],reach:1.1,size:(e?.075:.12)*(n?1.75:1),gap:n?1.1:.95,net:n?[4,6]:[8,12],tone:m,species:Fo.bush,tries:n?300:1800},i),e)for(let c=0;c<(n?1:4);c++){const p=u+c*1.6,g=[.01,.3,0];r.limb(c?Cn(g,[Math.cos(p)*.09,.36,Math.sin(p)*.09],[Math.cos(p)*.15,s+d*.3,Math.sin(p)*.15],.012,.004,4):Cn([0,-.03,0],[.015,.15,0],[0,s+d*.4,0],.018,.009,4),.55,i())}return r.finish()}const So=1200,ft=(t,e,n=0)=>{let i=Math.imul(t|0,374761393)+Math.imul(e|0,668265263)+Math.imul(n|0,2147483647)|0;return i=Math.imul(i^i>>>13,1274126177),((i^i>>>16)>>>0)/4294967296};function j0(t){const e=[...t].sort((s,d)=>s[0]-d[0]||s[1]-d[1]),n=(s,d,a)=>(d[0]-s[0])*(a[1]-s[1])-(d[1]-s[1])*(a[0]-s[0]),i=[],r=[];for(const s of e){for(;i.length>=2&&n(i[i.length-2],i[i.length-1],s)<=0;)i.pop();i.push(s)}for(const s of e.reverse()){for(;r.length>=2&&n(r[r.length-2],r[r.length-1],s)<=0;)r.pop();r.push(s)}return i.slice(0,-1).concat(r.slice(0,-1))}function vn(t,e,n){let i=!0,r=1/0;for(let s=0;s<t.length;s++){const d=t[s],a=t[(s+1)%t.length],h=a[0]-d[0],v=a[1]-d[1];h*(n-d[1])-v*(e-d[0])<0&&(i=!1);const u=Math.max(0,Math.min(1,((e-d[0])*h+(n-d[1])*v)/(h*h+v*v||1)));r=Math.min(r,Math.hypot(e-d[0]-u*h,n-d[1]-u*v))}return i?-r:r}const ws=(t,e,n)=>{const i=Math.floor(t),r=Math.floor(e);let s=t-i,d=e-r;s=s*s*(3-2*s),d=d*d*(3-2*d);const a=ft(i,r,n),h=ft(i+1,r,n),v=ft(i,r+1,n),u=ft(i+1,r+1,n);return a+(h-a)*s+(v-a)*d+(a-h-v+u)*s*d},so=160;function B0(t,e,n={}){if(t.length<3)return[];const i=n.reach??So,r=j0(t);let s=1/0,d=-1/0,a=1/0,h=-1/0;for(const[b,y]of r)s=Math.min(s,b),d=Math.max(d,b),a=Math.min(a,y),h=Math.max(h,y);const v=Eo.map(b=>new we(b)),u=_o.map(b=>new we(b)),l=n.field??null,m=l?(b,y)=>l.at(b,y):(b,y)=>vn(r,b,y);let c=0,p=0;for(const[b,y]of r)c+=b/r.length,p+=y/r.length;const g=[],f=so/2;for(let b=Math.floor((s-i)/so);b<=Math.ceil((d+i)/so);b++)for(let y=Math.floor((a-i)/so);y<=Math.ceil((h+i)/so);y++){const k=(b+.5)*so,S=(y+.5)*so,W=l?m(k,S)-f*1.42:vn(r,k,S);if(W<-f*1.5||W>i+f*1.5)continue;const K=Math.atan2(S-p,k-c)+(ft(b,y,18)-.5)*1.3,Z=W<200?K:ft(b,y,4)*Math.PI,N=Math.cos(Z),H=Math.sin(Z),U=30+10*ft(b,y,12),P=50+30*ft(b,y,13),E=ft(b,y,14)*U,L=ft(b,y,15)*P,he=f*1.42;for(let _e=Math.floor((-he-E)/U);_e*U+E<=he;_e++){const me=_e*U+E;for(const Me of[-1,1]){let De=-he,ye=0;for(;De<he;){ye++;const j=b*7919+y*104729+_e*31+Me*17,ne=8+6*ft(j,ye,5),B=9+4*ft(j,ye,6),ce=De+ne/2;De+=ne+(ft(j,ye,16)<.25?.8+2.5*ft(j,ye,17):.15);const ve=((ce-L)%P+P)%P;if(ve<3.5+ne/2||ve>P-3.5-ne/2)continue;const ke=me+Me*(2.6+B/2),Te=k+N*ce-H*ke,de=S+H*ce+N*ke,We=ne/2,Ce=B/2,Ve=[[-We,-Ce],[We,-Ce],[We,Ce],[-We,Ce]].map(([Le,Ge])=>[Te+N*Le-H*Ge,de+H*Le+N*Ge]);if(Ve.some(([Le,Ge])=>Math.abs(Le-k)>f-2||Math.abs(Ge-S)>f-2))continue;const st=m(Te,de),Ze=l?3+Math.max(ne,B)/2:14;if(st<Ze||st>i)continue;if(l){const Le=vn(r,Te,de);if(Le<0&&(st<26||Le<-160))continue}const se=st/i,M=.7*ws(Te/260,de/260,21)+.3*ws(Te/90,de/90,22),D=.38+.42*se;if(M<(se<.15?D*(se/.15)**2:D)||ft(j,ye,3)<.06+.25*se||n.keepOut&&(n.keepOut(Te,de)||Ve.some(([Le,Ge])=>n.keepOut(Le,Ge))))continue;const G=e(Te,de);if(G===null||!Number.isFinite(G))continue;const re=U0(Te,de,G,N,H,ne,B,ft(j,ye,7),ft(j,ye,8),ft(j,ye,9),ft(j,ye,10),ft(j,ye,11),v,u);re.d=st,g.push(re)}}}}return g}function U0(t,e,n,i,r,s,d,a,h,v,u,l,m,c){const p=3.2*(1+Math.floor(a*2.4)),g=2.4+1.2*h,f=m[Math.floor(v*m.length)],b=c[Math.floor(u*c.length)].clone().multiplyScalar(.94+.1*l),y=(B,ce,ve)=>[t+i*B-r*ce,n+ve,e+r*B+i*ce],k=[],S=[],W=[],K=[],Z=[],N=[],H=(B,ce,ve,ke,Te,de=[[0,0],[0,0],[0,0]])=>{const We=[ce[0]-B[0],ce[1]-B[1],ce[2]-B[2]],Ce=[ve[0]-B[0],ve[1]-B[1],ve[2]-B[2]];let Ve=[We[1]*Ce[2]-We[2]*Ce[1],We[2]*Ce[0]-We[0]*Ce[2],We[0]*Ce[1]-We[1]*Ce[0]];const st=(B[0]+ce[0]+ve[0])/3-t,Ze=(B[2]+ce[2]+ve[2])/3-e;Ve[0]*st+Ve[2]*Ze+Ve[1]*4<0&&([ce,ve]=[ve,ce],de=[de[0],de[2],de[1]],Ve=Ve.map(M=>-M));const se=Math.hypot(...Ve)||1;[B,ce,ve].forEach((M,D)=>{k.push(...M),S.push(Ve[0]/se,Ve[1]/se,Ve[2]/se),W.push(ke.r,ke.g,ke.b),K.push(Math.max(0,M[1]-n)),Z.push(Te),N.push(...de[D])})},U=s/2,P=d/2,E=.4,L=[[-U,-P],[U,-P],[U,P],[-U,P]];for(let B=0;B<4;B++){const[ce,ve]=[L[B],L[(B+1)%4]];H(y(ce[0],ce[1],-1.5),y(ve[0],ve[1],-1.5),y(ve[0],ve[1],p),f,Ee.outline,[[0,0],[1,0],[1,1]]),H(y(ce[0],ce[1],-1.5),y(ve[0],ve[1],p),y(ce[0],ce[1],p),f,Ee.outline,[[0,0],[1,1],[0,1]])}const he=y(-U+P,0,p+g),_e=y(U-P,0,p+g),me=[y(-U-E,-P-E,p-.1),y(U+E,-P-E,p-.1),y(U+E,P+E,p-.1),y(-U-E,P+E,p-.1)],Me=b.clone().multiplyScalar(.95),De=[[0,0],[1,0],[1,1]],ye=[[0,0],[1,1],[0,1]],j=[[1,0],[0,1],[0,0]];H(me[0],me[1],_e,b,Ee.outline,De),H(me[0],_e,he,b,Ee.outline,ye),H(me[2],me[3],he,Me,Ee.outline,De),H(me[2],he,_e,Me,Ee.outline,ye),H(me[1],me[2],_e,Me,Ee.outlineTri,j),H(me[3],me[0],he,b,Ee.outlineTri,j);const ne=k.length/3;return{positions:new Float32Array(k),normals:new Float32Array(S),colors:new Float32Array(W),heights:new Float32Array(K),shades:new Float32Array(ne),mats:new Float32Array(Z),ruvs:new Float32Array(N),triangles:ne/3,cx:t,cz:e}}const G0=8,yn=new WeakMap;function V0(t){return t?Array.isArray(t)?[t]:t.type==="Polygon"?t.coordinates:t.type==="MultiPolygon"?t.coordinates.flat():[]:[]}function Q0(t,e,n,i){let r=1/0,s=-1/0;for(const a of i)for(const h of a)r=Math.min(r,h[1]),s=Math.max(s,h[1]);r=Math.max(0,Math.floor(r)),s=Math.min(n-1,Math.ceil(s));const d=[];for(let a=r;a<=s;a++){const h=a+.5;d.length=0;for(const v of i)for(let u=0,l=v.length;u<l;u++){const m=v[u],c=v[(u+1)%l];m[1]<=h!=c[1]<=h&&d.push(m[0]+(h-m[1])/(c[1]-m[1])*(c[0]-m[0]))}d.sort((v,u)=>v-u);for(let v=0;v+1<d.length;v+=2){const u=Math.max(0,Math.round(d[v])),l=Math.min(e-1,Math.round(d[v+1])-1);for(let m=u;m<=l;m++)t[a*e+m]=1}}for(const a of i)for(const h of a){const v=Math.floor(h[0]),u=Math.floor(h[1]);v>=0&&u>=0&&v<e&&u<n&&(t[u*e+v]=1)}}function Ms(t,e,n,i,r){let s=0;i[0]=0,r[0]=-1/0,r[1]=1/0;for(let d=1;d<e;d++){let a=(t[d]+d*d-(t[i[s]]+i[s]*i[s]))/(2*d-2*i[s]);for(;a<=r[s];)s--,a=(t[d]+d*d-(t[i[s]]+i[s]*i[s]))/(2*d-2*i[s]);s++,i[s]=d,r[s]=a,r[s+1]=1/0}s=0;for(let d=0;d<e;d++){for(;r[s+1]<d;)s++;n[d]=(d-i[s])*(d-i[s])+t[i[s]]}}function Zs(t,e={}){const n=t.lots??t;if(yn.has(n))return yn.get(n);const i=e.pad??1500,[r,s]=t.origin,d=111320*Math.cos(s*Math.PI/180),a=110574,h=E=>[(E[0]-r)*d,-(E[1]-s)*a],v=[];for(const E of t.lots??[])v.push([E.polygon.map(h)]);for(const E of t.landmarks??[])E.polygon&&v.push(V0(E.polygon).map(L=>L.map(h)));for(const E of["street","squares","gardens","yard_gardens"]){const L=t[E];if(!L)continue;const he=L.type==="Polygon"?[L.coordinates]:L.type==="MultiPolygon"?L.coordinates:[];for(const _e of he)v.push(_e.map(me=>me.map(h)))}let u=1/0,l=1/0,m=-1/0,c=-1/0;for(const E of v)for(const L of E[0]??[])u=Math.min(u,L[0]),l=Math.min(l,L[1]),m=Math.max(m,L[0]),c=Math.max(c,L[1]);Number.isFinite(u)||(u=-250,l=-250,m=250,c=250);const p=G0;u=Math.floor((u-i)/p)*p,l=Math.floor((l-i)/p)*p;const g=Math.ceil((m+i-u)/p)+1,f=Math.ceil((c+i-l)/p)+1,b=new Uint8Array(g*f);for(const E of v)Q0(b,g,f,E.map(L=>L.map(he=>[(he[0]-u)/p,(he[1]-l)/p])));const y=1e12,k=Math.max(g,f),S=new Float64Array(k),W=new Float64Array(k),K=new Int32Array(k),Z=new Float64Array(k+1),N=new Float64Array(g*f);for(let E=0;E<g*f;E++)N[E]=b[E]?0:y;for(let E=0;E<g;E++){for(let L=0;L<f;L++)S[L]=N[L*g+E];Ms(S,f,W,K,Z);for(let L=0;L<f;L++)N[L*g+E]=W[L]}for(let E=0;E<f;E++){for(let L=0;L<g;L++)S[L]=N[E*g+L];Ms(S,g,W,K,Z);for(let L=0;L<g;L++)N[E*g+L]=W[L]}const H=new Float32Array(g*f);for(let E=0;E<g*f;E++)H[E]=Math.sqrt(N[E])*p;const U=(E,L)=>{const he=(E-u)/p-.5,_e=(L-l)/p-.5,me=Math.floor(he),Me=Math.floor(_e);if(me<0||Me<0||me>=g-1||Me>=f-1)return i*2;const De=he-me,ye=_e-Me,j=Me*g+me;return(H[j]*(1-De)+H[j+1]*De)*(1-ye)+(H[j+g]*(1-De)+H[j+g+1]*De)*ye},P={x0:u,z0:l,cell:p,w:g,h:f,dist:H,at:U,inside:(E,L)=>U(E,L)<p*.5,toLngLat:(E,L)=>[r+E/d,s-L/a]};return yn.set(n,P),P}const K0=100,Z0=72,X0=40,bn=70,J0=600,Y0=300,xn=800,er=170,tr=12,ks=65,or=120,zs={pine:[3,3,1],cypress:[1,1,1]},nr=.26,sr=510,wn=260,As=30,Ss=t=>t<0?0:t>1?1:t;function ar(t,e,n=.56){let i=t;const r=i[0],s=i[i.length-1];r[0]===s[0]&&r[1]===s[1]&&(i=i.slice(0,-1));const d=i.length,a=i.map(e),h=[{polygon:t,shared:[]}];if(d<4||d>8)return h;let v=0;for(let b=0;b<d;b++){const y=a[b],k=a[(b+1)%d],S=a[(b+2)%d],W=Math.sign((k[0]-y[0])*(S[1]-k[1])-(k[1]-y[1])*(S[0]-k[0]));if(W&&v&&W!==v)return h;v=v||W}const u=a.reduce((b,y)=>[b[0]+y[0]/d,b[1]+y[1]/d],[0,0]);let l=1/0,m=0;for(let b=0;b<d;b++){const y=a[b],k=a[(b+1)%d],S=Math.hypot(k[0]-y[0],k[1]-y[1])||1,W=Math.abs((k[0]-y[0])*(u[1]-y[1])-(k[1]-y[1])*(u[0]-y[0]))/S;l=Math.min(l,W),m=Math.max(m,W)}if(l<20)return h;const c=i.reduce((b,y)=>[b[0]+y[0]/d,b[1]+y[1]/d],[0,0]),p=i.map(b=>[c[0]+(b[0]-c[0])*n,c[1]+(b[1]-c[1])*n]),g=i.map((b,y)=>({polygon:[b,i[(y+1)%d],p[(y+1)%d],p[y]],shared:[1,3]})),f=.41*((1-n)*m)/2;return[{polygon:p,shared:[],core:!0,lift:Math.max(1,Math.ceil(f/3.2))},...g].map(b=>({...b,lift:b.lift??Math.max(1,Math.ceil(f/3.2))}))}function Ho(t,e=null){let n=0;for(const c of t)n+=c.triangles*3;const i=new Float32Array(n*3),r=new Int8Array(n*3),s=new Uint8Array(n*3),d=new Float32Array(n),a=new Uint8Array(n),h=new Uint8Array(n),v=new Int16Array(n*2),u=e?new Uint16Array(n):null;let l=0;t.forEach((c,p)=>{const g=c.triangles*3;i.set(c.positions,l*3),d.set(c.heights,l);for(let f=0;f<g*3;f++)r[l*3+f]=Math.round(c.normals[f]*127),s[l*3+f]=Math.round(Ss(c.colors[f])*255);for(let f=0;f<g;f++)a[l+f]=Math.round(Ss(c.shades[f])*255),h[l+f]=c.mats[f],v[(l+f)*2]=Math.max(-32767,Math.min(32767,Math.round(c.ruvs[f*2]*To))),v[(l+f)*2+1]=Math.max(-32767,Math.min(32767,Math.round(c.ruvs[f*2+1]*To))),u&&(u[l+f]=e[p]);l+=g});const m=new Kt;return m.setAttribute("position",new $e(i,3)),m.setAttribute("normal",new $e(r,3,!0)),m.setAttribute("color",new $e(s,3,!0)),m.setAttribute("height",new $e(d,1)),m.setAttribute("shade",new $e(a,1,!0)),m.setAttribute("mat",new $e(h,1)),m.setAttribute("ruv",new $e(v,2)),u&&m.setAttribute("hid",new $e(u,1)),m.userData.triangles=n/3,m}const Es=t=>{let e=0;for(const r of t)e+=r.edges.length;const n=new Float32Array(e*7);let i=0;for(const r of t)for(const s of r.edges)n[i++]=s[0],n[i++]=s[1],n[i++]=s[2],n[i++]=s[3],n[i++]=s[4],n[i++]=s[5],n[i++]=Fn[s[6]]??.5;return n};function _s(t,e,n,i=22){const s=[],d=[],a=l=>l[0]>n[0]-500&&l[0]<n[2]+500&&l[1]>n[1]-500&&l[1]<n[3]+500;for(const l of t?.features??[]){const m=l.geometry;if(!m)continue;const c=l.properties?.kind,p=m.type==="Polygon"?[m.coordinates]:m.type==="MultiPolygon"?m.coordinates:[],g=m.type==="LineString"?[m.coordinates]:m.type==="MultiLineString"?m.coordinates:[];if(c==="area")for(const f of p)for(const b of f){const y=b.map(e);y.some(a)&&s.push(y)}for(const f of c==="river"?g:[]){const b=f.map(e);if(b.some(a))for(let y=1;y<b.length;y++)d.push([b[y-1],b[y],i+8])}}for(const l of s)for(let m=0;m<l.length;m++)d.push([l[m],l[(m+1)%l.length],i]);if(!d.length)return null;const h=new Map;for(const l of d){const[m,c,p]=l;for(let g=Math.floor((Math.min(m[0],c[0])-p)/100);g<=Math.floor((Math.max(m[0],c[0])+p)/100);g++)for(let f=Math.floor((Math.min(m[1],c[1])-p)/100);f<=Math.floor((Math.max(m[1],c[1])+p)/100);f++){const b=`${g},${f}`;h.has(b)||h.set(b,[]),h.get(b).push(l)}}const v=s.map(l=>[Math.min(...l.map(m=>m[0])),Math.min(...l.map(m=>m[1])),Math.max(...l.map(m=>m[0])),Math.max(...l.map(m=>m[1]))]),u=(l,m)=>{let c=!1;for(let p=0;p<s.length;p++){const g=s[p],f=v[p];if(!(l<f[0]||l>f[2]||m<f[1]||m>f[3]))for(let b=0,y=g.length-1;b<g.length;y=b++)g[b][1]>m!=g[y][1]>m&&l<(g[y][0]-g[b][0])*(m-g[b][1])/(g[y][1]-g[b][1])+g[b][0]&&(c=!c)}return c};return(l,m)=>{for(const[c,p,g]of h.get(`${Math.floor(l/100)},${Math.floor(m/100)}`)??[]){const f=p[0]-c[0],b=p[1]-c[1],y=Math.max(0,Math.min(1,((l-c[0])*f+(m-c[1])*b)/(f*f+b*b||1)));if(Math.hypot(l-c[0]-y*f,m-c[1]-y*b)<g)return!0}return s.length>0&&u(l,m)}}function rr(t,e=()=>0,n={}){const[i,r]=t.origin,s=111320*Math.cos(r*Math.PI/180),d=110574,a=([_,C])=>[(_-i)*s,-(C-r)*d],h=e(i,r),v=(t.landmarks??[]).filter(_=>_.build==="hall"&&_.polygon?.length>=4).flatMap((_,C)=>{const ae=Math.max(2,Math.round(_.height_m*.72/3.2)),be={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(C+1),hall:!0};return ar(_.polygon,a).map((xe,oe)=>({...be,id:oe?`M${C+1}.${oe}`:`M${C+1}`,polygon:xe.polygon,shared:xe.shared,floors:xe.core||!xe.lift?ae:Math.max(2,ae-xe.lift),seed:be.seed+oe*31,hallRing:_.polygon}))}),u=_=>{const C=_.polygon.map(oe=>e(...oe)),ae=Math.min(...C),be=Math.max(...C),xe=Math.max(ae,be-.33*_.floors*3.2);return{y:xe,podium:xe-ae}},l=[...t.lots??[],...v].map(_=>{const C=_.polygon.map(a),ae=Ks({..._,polygon:C}),be=_.hall?u(_):null;return{lot:{..._,polygon:C,front:_.front?a(_.front):void 0,...be&&be.podium>0?{podium:be.podium}:{}},groundY:(_.hall?be.y:_.court?Math.max(..._.polygon.map(xe=>e(...xe))):e(..._.front??_.polygon[0]))-h,shade:t.wall_shade?.[_.id],cx:ae.cx,cz:ae.cz}}),m=(_,C,ae)=>{const be=l[_];return _0(be.lot,be.groundY,be.shade,zt(be.lot.seed??1),{detail:C,eaves:ae})},c=n.uniforms??co(),p=new to;p.name="street-scene";const g=new Uint8Array(Math.max(1,l.length)),f=new Jn(g,g.length,1,Yn,ca);f.magFilter=f.minFilter=es,f.needsUpdate=!0,c.uNearFlags.value=f;const b=new Jn(Float32Array.from(l.length?l.map(_=>_.groundY):[0]),Math.max(1,l.length),1,Yn,fa);b.magFilter=b.minFilter=es,b.needsUpdate=!0,c.uGroundY.value=b;let y=0,k=0,S=0;const W=[],K=new ha,Z=new ua,N=new eo,H=(_,C=!0,ae=!1,be=!0)=>{N.multiplyMatrices(_,p.matrixWorld),K.setFromProjectionMatrix(N);for(const oe of[...W,...E,...Me])Z.copy(oe.geometry.boundingSphere),Z.radius+=5,oe.visible=[0,1,2,3].every(ze=>K.planes[ze].distanceToPoint(Z.center)>=-Z.radius);if(!C&&!ae)for(const oe of Me)oe.visible=!1;if(C)for(const oe of Me)oe.userData.edge&&(oe.visible=!1);const xe=Me.filter(oe=>oe.visible).length;if(ae&&!C&&xe>tr){if(!ye&&De.length&&(ye=new Vt(Ho(De),P),ye.frustumCulled=!1,ye.name="far-roofs-all",p.add(ye)),ye){for(const oe of Me)oe.visible=!1;ye.visible=!0}}else ye&&(ye.visible=!1);if(C||!be)for(const oe of E)oe.visible=!1;L&&(L.visible=!C&&be)},U=Io(c,{hideNear:!0}),P=Io(c),E=[];let L=null,he=0,_e=[];if(l.length){const _=l.map((le,qe)=>m(qe,0,!1));_e=_.map(le=>({bush:[...le.pieces.bushA,...le.pieces.bushB],smallTree:le.pieces.smallTree}));const C=new Map,ae=new Map;l.forEach((le,qe)=>{const Be=!!le.lot.back,J=Be?xn:Y0,V=Be?ae:C,pe=`${Math.floor(le.cx/J)},${Math.floor(le.cz/J)}`;V.has(pe)||V.set(pe,[]),V.get(pe).push(qe)});for(const[le,qe,Be]of[[C,W,"houses"],[ae,E,"back-houses"]])for(const[J,V]of le){const pe=Ho(V.map(Fe=>_[Fe]),V);pe.computeBoundingSphere(),y+=pe.userData.triangles;const Ie=new Vt(pe,U);Ie.frustumCulled=!1,Ie.name=qe.length||Be!=="houses"?`${Be}-${J}`:"houses",p.add(Ie),qe.push(Ie)}S=y*3*As;const be=le=>{const qe=Es(le.map(V=>_[V])),Be=new Uint16Array(qe.length/7);let J=0;for(const V of le)for(let pe=0;pe<_[V].edges.length;pe++)Be[J++]=V;return{segs:qe,hids:Be}},xe=l.map((le,qe)=>qe),oe=be(xe.filter(le=>!l[le].lot.back)),ze=be(xe.filter(le=>l[le].lot.back));k=oe.segs.length/7;const et=Go(oe.segs,c,{hids:oe.hids});et.name="ink",p.add(et),ze.segs.length&&(he=ze.segs.length/7,L=Go(ze.segs,c,{hids:ze.hids}),L.name="ink-back",p.add(L))}let me=0;const Me=[];let De=[],ye=null;if(l.length&&n.groundFar){const _=s,C=d;let ae=1/0,be=1/0,xe=-1/0,oe=-1/0;for(const V of l)ae=Math.min(ae,V.cx),be=Math.min(be,V.cz),xe=Math.max(xe,V.cx),oe=Math.max(oe,V.cz);const ze=[ae-So,be-So,xe+So,oe+So],et=n.water?_s(n.water,a,ze):null,le=t.roads?.coordinates?.length?_s({features:[{properties:{kind:"river"},geometry:t.roads}]},a,ze,3):null,qe=et&&le?(V,pe)=>et(V,pe)||le(V,pe):et??le,Be=B0(l.map(V=>[V.cx,V.cz]),(V,pe)=>{const Ie=n.groundFar(i+V/_,r-pe/C);return Ie===null||!(Ie>.5)?null:Ie-h},{keepOut:qe,field:t.origin?Zs(t):null});De=Be;const J=new Map;for(const V of Be){const pe=`${V.d<er?"edge-":""}${Math.floor(V.cx/xn)},${Math.floor(V.cz/xn)}`;J.has(pe)||J.set(pe,[]),J.get(pe).push(V)}for(const[V,pe]of J){const Ie=Ho(pe);Ie.computeBoundingSphere(),me+=Ie.userData.triangles;const Fe=new Vt(Ie,P);Fe.frustumCulled=!1,Fe.name=`far-roofs-${V}`,p.add(Fe),Fe.userData.edge=V.startsWith("edge-"),Me.push(Fe)}}const j={eave:ao(n0(),P,"roof.eave.unit",2048),imbrex:ao(s0(),P,"roof.imbrex",1024),antefix:ao(a0(),P,"roof.antefix",256),box:ao(c0(),P,"box",2048)},ne=O0(c),B=(_,C)=>{const ae=ao(_,ne,C,64);return ae.object.renderOrder=1,ae};j.bushA=B(Ao(0),"bush-a"),j.bushB=B(Ao(1),"bush-b"),j.smallTree=B(Ao(2,!0),"small-tree");for(const _ of Object.values(j))p.add(_.object);const ce={bush:B(Ao(0,!1,!0),"bush-far"),smallTree:B(Ao(2,!0,!0),"small-tree-far")};for(const _ of Object.values(ce))p.add(_.object);const ve=(_=null)=>{const C=_e.filter((ae,be)=>{if(g[be])return!1;const xe=l[be].cx-(_?.eye[0]??0),oe=l[be].cz-(_?.eye[1]??0);return!_||xe*_.forward[0]+oe*_.forward[1]>-40&&Math.hypot(xe,oe)<wn});for(const ae of Object.keys(ce))ce[ae].fill(C.map(be=>be[ae]))};ve();const ke=n.kit??null,Te=["amphora","dolium","bowl"],de={};let We=!1;const Ce={r:1,g:1,b:1},Ve=(_=null)=>{if(!We)return;const C=Object.fromEntries(Object.keys(de).map(ae=>[ae,[]]));Ge.forEach((ae,be)=>{if(_){const V=ae.x-_.eye[0],pe=ae.z-_.eye[1],Ie=V*_.forward[0]+pe*_.forward[1],Fe=Math.hypot(V,pe);if(Ie<-40||Fe>sr||Fe>ks&&Ie<Fe*nr)return}if(_&&!ae.set&&be%3!==0&&Math.hypot(ae.x-_.eye[0],ae.z-_.eye[1])>wn)return;const xe=ae.species==="cypress"?"cypress":"pine",oe=_?Math.hypot(ae.x-_.eye[0],ae.z-_.eye[1],c.uEye.value.y-ae.y)*15/(ae.height_m||10):1/0,ze=oe<ks?0:oe<or||_&&ae.set&&oe<wn?1:2,et=`${xe}-${be%zs[xe][ze]}-${ze}`,le=Math.max(1,ae.height_m||10),qe=be*2.399963,Be=Math.cos(qe)*le,J=Math.sin(qe)*le;$t(C[et],[ae.x,ae.y,ae.z],[Be,0,J],[0,le,0],[-J,0,Be],Ce)});for(const ae of Object.keys(C))de[ae].fill([C[ae]])},st=()=>{if(We||!ke?.ready)return!1;for(const _ of Te){const C=ke.get(_,2)??ke.get(_,1);C&&(j[_]=ao(C,P,`kit.${_}`,128),p.add(j[_].object))}for(const[_,C]of[["pine",$0],["cypress",D0]])for(const[ae,be]of zs[_].entries())for(let xe=0;xe<be;xe++){const oe=`${_}-${xe}-${ae}`;de[oe]=B(C(xe,ae),oe),p.add(de[oe].object)}for(const _ of Qe)p.remove(_),_.geometry.dispose();return Qe.length=0,We=!0,Ve(),!0},Ze=new Map,se={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0},M=()=>{se.mesh&&(p.remove(se.mesh),se.mesh.geometry.dispose(),se.mesh=null),se.ink&&(p.remove(se.ink),se.ink.geometry.dispose(),se.ink.material.dispose(),se.ink=null);for(const _ of Object.values(j))_.fill([]);g.fill(0),f.needsUpdate=!0,Object.assign(se,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0})},D=({eye:_,forward:C,ahead:ae=bn,enabled:be=!0})=>{const xe=st();if(!be||!l.length)return se.focus&&(M(),Ve(),ve()),!1;xe&&(se.focus=null);const oe=[_[0]+C[0]*Math.min(ae,bn),_[1]+C[1]*Math.min(ae,bn)];if(se.focus&&Math.hypot(oe[0]-se.focus[0],oe[1]-se.focus[1])<X0)return!1;M(),se.focus=oe;const ze=[];if(l.forEach((qe,Be)=>{if(Math.hypot(qe.cx-oe[0],qe.cz-oe[1])>K0)return;const V=qe.cx-_[0],pe=qe.cz-_[1],Ie=Math.hypot(V,pe)<=Z0&&V*C[0]+pe*C[1]>-15,Fe=`${Be}:${Ie?1:0}`;let Ue=Ze.get(Fe);Ue||(Ue=m(Be,1,Ie),Ze.set(Fe,Ue),Ze.size>J0&&Ze.delete(Ze.keys().next().value)),ze.push(Ue),g[Be]=255,se.windows+=Ue.windows,se.shutters+=Ue.shutters,se.balconies+=Ue.features.includes("balcony")?1:0}),f.needsUpdate=!0,se.houses=ze.length,Ve({eye:_,forward:C}),ve({eye:_,forward:C}),!ze.length)return!0;const et=Ho(ze);se.triangles=et.userData.triangles,se.mesh=new Vt(et,P),se.mesh.frustumCulled=!1,se.mesh.name="houses-near",p.add(se.mesh);const le=Es(ze);se.edges=le.length/7,se.ink=Go(le,c),se.ink.name="ink-near",p.add(se.ink);for(const qe of Object.keys(j))j[qe].fill(ze.map(Be=>Be.pieces[qe]??[]));return!0},G=new Map,re=40;l.forEach((_,C)=>{const ae=_.lot.polygon.map(xe=>xe[0]),be=_.lot.polygon.map(xe=>xe[1]);for(let xe=Math.floor(Math.min(...ae)/re);xe<=Math.floor(Math.max(...ae)/re);xe++)for(let oe=Math.floor(Math.min(...be)/re);oe<=Math.floor(Math.max(...be)/re);oe++){const ze=`${xe},${oe}`;G.has(ze)||G.set(ze,[]),G.get(ze).push(C)}});const Le=(_,C,ae)=>{for(const be of[Math.floor((_-ae)/re),Math.floor((_+ae)/re)])for(const xe of[Math.floor((C-ae)/re),Math.floor((C+ae)/re)])for(const oe of G.get(`${be},${xe}`)??[]){const ze=l[oe].lot.polygon;let et=!1,le=1/0;for(let qe=0,Be=ze.length-1;qe<ze.length;Be=qe++){const[J,V]=ze[qe],[pe,Ie]=ze[Be];V>C!=Ie>C&&_<(pe-J)*(C-V)/(Ie-V)+J&&(et=!et);const Fe=pe-J,Ue=Ie-V,Pt=Math.max(0,Math.min(1,((_-J)*Fe+(C-V)*Ue)/(Fe*Fe+Ue*Ue||1)));le=Math.min(le,Math.hypot(_-J-Pt*Fe,C-V-Pt*Ue))}if(et||le<ae)return!0}return!1},Ge=(t.trees??[]).map(_=>{const[C,ae]=a([_.lng,_.lat]);return{x:C,z:ae,y:e(_.lng,_.lat)-h,species:_.species,height_m:_.height_m,variant:_.variant,set:!!_.set}}).filter(_=>_.set||!Le(_.x,_.z,(_.height_m||10)*(_.species==="cypress"?.08:.2))),{meshes:Qe,triangles:ut}=W0(Ge,c);for(const _ of Qe)p.add(_);const at=()=>We?Object.values(de).reduce((_,C)=>_+C.triangles(),0):ut,Ye=()=>[...W,...E].reduce((_,C)=>_+(C.visible?C.geometry.userData.triangles:0),0),Rt=()=>ye?[...Me,ye]:Me,it=()=>Rt().reduce((_,C)=>_+(C.visible?C.geometry.userData.triangles:0),0),Xe=()=>{const _=Object.fromEntries(Object.entries(j).map(([oe,ze])=>[oe,ze.count])),C=[...Object.values(j),...Object.values(ce)].reduce((oe,ze)=>oe+ze.triangles(),0),ae=[...Object.values(j),...Object.values(ce)].filter(oe=>oe.count>0).length,be=at(),xe=We?Object.values(de).filter(oe=>oe.count>0).length:Qe.length;return{houses:l.length,nearHouses:se.houses,triangles:Ye()+it()+se.triangles+C+be+(k+(L?.visible?he:0)+se.edges)*2,ringTriangles:me,ringShown:it(),ringTiles:Me.length,ringTilesShown:Rt().filter(oe=>oe.visible).length,farTriangles:y,farShown:Ye(),tiles:W.length+E.length,tilesShown:[...W,...E].filter(oe=>oe.visible).length,nearTriangles:se.triangles,pieceTriangles:C,treeTriangles:be,trees:Object.fromEntries(Object.entries(de).map(([oe,ze])=>[oe,ze.count])),inkEdges:k+(L?.visible?he:0)+se.edges,pieces:_,windows:se.windows,shutters:se.shutters,balconies:se.balconies,drawCalls:[...W,...E].filter(oe=>oe.visible).length+Rt().filter(oe=>oe.visible).length+(l.length?1:0)+(L?.visible?1:0)+(se.mesh?2:0)+ae+xe,vertexBytes:S+se.triangles*3*As}};return p.userData={uniforms:c,stats:Xe,baseElevation:h,origin:t.origin,local:a,updateNear:D,cull:H,dispose(){M();for(const _ of[...Object.values(j),...Object.values(ce)])_.dispose();for(const _ of Object.values(de))_.dispose();f.dispose(),b.dispose(),p.traverse(_=>{_.geometry?.dispose?.(),_.material?.dispose?.()})}},p}const Ht=t=>typeof t=="string"?t:`#${t.getHexString()}`,ro=t=>[parseInt(t.slice(1,3),16),parseInt(t.slice(3,5),16),parseInt(t.slice(5,7),16)];function ir(t=512,e=20){let n=20261220;const i=()=>(n^=n<<13,n^=n>>>17,n^=n<<5,(n>>>0)%1e5/1e5),r=t/e,s=new Float32Array(e*e),d=new Float32Array(e*e),a=new Float32Array(e*e),h=new Float32Array(e*e);for(let p=0;p<e;p++)for(let g=0;g<e;g++){const f=p*e+g;s[f]=(g+.5+(i()-.5)*.9)*r,d[f]=(p+.5+(i()-.5)*.9)*r,a[f]=.94+i()*.06,h[f]=i()}const v=ro(Ko),u=ro(Nt),l=Math.SQRT1_2,m=Math.SQRT1_2,c=new Uint8Array(t*t*4);for(let p=0;p<t;p++)for(let g=0;g<t;g++){const f=Math.floor(g/r),b=Math.floor(p/r);let y=1e9,k=1e9,S=0,W=0,K=0;for(let _e=-1;_e<=1;_e++)for(let me=-1;me<=1;me++){const Me=(f+me+e)%e,De=(b+_e+e)%e,ye=De*e+Me,j=s[ye]+(f+me-Me)*r,ne=d[ye]+(b+_e-De)*r,B=Math.hypot(g+.5-j,p+.5-ne);B<y?(k=y,y=B,S=ye,W=j,K=ne):B<k&&(k=B)}const Z=(k-y)*.5,N=Math.max(0,1-Z/.8)*.36,H=Math.max(0,1-Z/5),U=((g+.5-W)*l+(p+.5-K)*m)/(y||1),P=H*(U>0?-.06*U:-.03*U),E=a[S]*(1+P),L=h[S]<.45?[1,.975,.935]:h[S]>.85?[.965,.965,.96]:[.995,.985,.965],he=(p*t+g)*4;for(let _e=0;_e<3;_e++)c[he+_e]=Math.max(0,Math.min(255,Math.round(v[_e]*E*L[_e]*(1-N)+u[_e]*N)));c[he+3]=255}return{width:t,height:t,data:c}}function lr(t=256,e=4){let n=9071;const i=()=>(n^=n<<13,n^=n>>>17,n^=n<<5,(n>>>0)%1e5/1e5),r=ro(mo),s=ro(Vs),d=ro(Tn),a=ro(Nt),h=t/e,v=Array.from({length:e*e},()=>({dir:i()<.5,tone:i(),pitch:5+Math.floor(i()*3)})),u=new Uint8Array(t*t*4);for(let l=0;l<t;l++)for(let m=0;m<t;m++){const c=Math.floor(m/h),p=Math.floor(l/h),g=v[p*e+c],f=m-c*h,b=l-p*h,y=Math.min(f,b,h-1-f,h-1-b);let k;if(y<2)k=d;else{const K=(g.dir?f:b)%g.pitch<1?.35:0;k=r.map((N,H)=>N+(s[H]-N)*(.25+.6*g.tone)).map((N,H)=>N*(1-K)+a[H]*K*.25+N*K*.75)}const S=(l*t+m)*4;for(let W=0;W<3;W++)u[S+W]=Math.max(0,Math.min(255,Math.round(k[W])));u[S+3]=255}return{width:t,height:t,data:u}}const Ts=t=>({type:"Feature",properties:{},geometry:t});function cr(t){if(typeof document>"u")return null;const e=Zs(t),{w:n,h:i,cell:r,x0:s,z0:d,dist:a}=e,h=(m,c,p)=>{let g=Math.imul(m|0,374761393)+Math.imul(c|0,668265263)+Math.imul(p,2147483647)|0;return g=Math.imul(g^g>>>13,1274126177),((g^g>>>16)>>>0)/4294967296},v=(m,c,p)=>{const g=Math.floor(m),f=Math.floor(c);let b=m-g,y=c-f;b=b*b*(3-2*b),y=y*y*(3-2*y);const k=h(g,f,p),S=h(g+1,f,p),W=h(g,f+1,p),K=h(g+1,f+1,p);return k+(S-k)*b+(W-k)*y+(k-S-W+K)*b*y},u=(m,c,p)=>{const g=Math.max(0,Math.min(1,(p-m)/(c-m)));return g*g*(3-2*g)},l=[];for(const[m,c,p]of[[Bs,.76,750],[Ht(_o[0]),.46,420]]){const g=document.createElement("canvas");g.width=n,g.height=i;const f=g.getContext("2d");if(!f)return null;const b=f.createImageData(n,i),[y,k,S]=ro(m);for(let Z=0;Z<i;Z++)for(let N=0;N<n;N++){const H=s+(N+.5)*r,U=d+(Z+.5)*r,P=1+.35*(v(H/420,U/420,3)-.5)+.15*(v(H/140,U/140,4)-.5),E=1-u(-30,p*P,a[Z*n+N]),L=(Z*n+N)*4;b.data[L]=y,b.data[L+1]=k,b.data[L+2]=S,b.data[L+3]=Math.round(255*c*Math.pow(E,1.3))}f.putImageData(b,0,0);const W=s+n*r,K=d+i*r;l.push({url:g.toDataURL("image/png"),corners:[e.toLngLat(s,d),e.toLngLat(W,d),e.toLngLat(W,K),e.toLngLat(s,K)]})}return l}function fr(t,e,n,i={}){const r=[],s=n&&t.getLayer(n)?n:void 0,d=(f,b)=>{if(!e[f])return;const y=`m0-${f}`;t.getSource(y)||t.addSource(y,{type:"geojson",data:Ts(e[f])});for(const k of[].concat(b)){const S=`${y}-${k.type}`;t.addLayer({id:S,source:y,minzoom:12.8,...k},s),r.push(S)}},a=f=>["interpolate",["linear"],["zoom"],12.8,0,13.6,f],h=t.getStyle().layers.find(f=>f.type==="hillshade")?.id,v=e.origin?cr(e):null;if(v){const[f,b]=v;for(const[y,k,S]of[["paper",f,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",b,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!k)continue;const W=`m0-${y}`;t.getSource(W)||t.addSource(W,{type:"image",url:k.url,coordinates:k.corners}),t.addLayer({id:`${W}-fill`,source:W,type:"raster",minzoom:12.5,paint:{"raster-opacity":S,"raster-fade-duration":0,"raster-resampling":"linear"}},h||s),r.push(`${W}-fill`)}}const u=f=>["interpolate",["linear"],["zoom"],12.8,0,14,f*.2,15.8,f];d("yards",{type:"fill",paint:{"fill-color":Tn,"fill-opacity":u(.85),"fill-antialias":!1}});const l=f=>({type:"line",paint:{"line-color":mo,"line-opacity":u(f),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});d("yard_gardens",[{type:"fill",paint:{"fill-color":mo,"fill-opacity":u(.5),"fill-antialias":!1}},l(.3)]);try{e.yard_gardens&&!t.hasImage("m0-beds")&&t.addImage("m0-beds",lr(),{pixelRatio:2}),t.getSource("m0-yard_gardens")&&(t.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},s),r.push("m0-yard_gardens-beds"))}catch{}if(e.edge_fade?.length&&!t.getSource("m0-edge-fade")){t.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:e.edge_fade.map(f=>({type:"Feature",properties:{key:f.key,fade:f.fade},geometry:f.geometry}))}});for(const[f,b,y]of[["yards",Tn,.85],["yard_gardens",mo,.6]]){const k=`m0-edge-fade-${f}`;t.addLayer({id:k,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],f],paint:{"fill-color":b,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",y*.2,["get","fade"]],15.8,["*",y,["get","fade"]]]}},s),r.push(k)}}if(d("street",{type:"fill",paint:{"fill-color":Ht(Ko),"fill-opacity":a(.96)}}),d("gardens",[{type:"fill",paint:{"fill-color":mo,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},l(.3)]),t.getSource("m0-gardens"))for(const[f,b]of[["m0-gardens-wall",{"line-color":Ht(Eo[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":Nt,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])t.addLayer({id:f,source:"m0-gardens",type:"line",minzoom:14.5,paint:b},s),r.push(f);if(d("rough",[{type:"fill",paint:{"fill-color":mo,"fill-opacity":u(.85),"fill-antialias":!1}},l(.3)]),e.roads){const f=b=>["interpolate",["exponential",2],["zoom"],12.8,b*.122,19,b*9];d("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Nt,"line-opacity":a(.22),"line-width":f(7.2),"line-blur":.4}}]),t.getSource("m0-roads")&&(t.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Ht(ls),"line-opacity":a(.9),"line-width":f(6),"line-blur":.3}},s),r.push("m0-roads-dust"))}d("squares",[{type:"fill",paint:{"fill-color":Ht(Ko),"fill-opacity":a(.96)}},{type:"line",paint:{"line-color":Nt,"line-opacity":a(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),d("worn",{type:"fill",paint:{"fill-color":Ht(is),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),e.sidewalk||d("dirt",{type:"fill",paint:{"fill-color":Ht(ls),"fill-opacity":a(.45)}});try{t.hasImage("m0-paving")||t.addImage("m0-paving",ir(),{pixelRatio:2});const f=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const b of["street","squares"])t.getSource(`m0-${b}`)&&(t.addLayer({id:`m0-${b}-stones`,source:`m0-${b}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":f}},s),r.push(`m0-${b}-stones`))}catch{}d("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":Ht(is),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),d("carriageway",[{type:"line",minzoom:15,paint:{"line-color":Nt,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const m=e.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(m==="m0-kerb"&&!t.getSource("m0-kerb")&&t.addSource("m0-kerb",{type:"geojson",data:Ts(e.kerb)}),t.getSource(m)){const f=b=>["interpolate",["exponential",2],["zoom"],15,b*.5624,22,b*72];t.addLayer({id:"m0-kerb-joints",source:m,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":Nt,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":f(.95),...m==="m0-kerb"?{}:{"line-offset":f(-.5)},"line-dasharray":[.12,1.6]}},s),r.push("m0-kerb-joints")}const c={type:"line",paint:{"line-color":Ht(cs),"line-opacity":a(.26),"line-width":2,"line-blur":2}};d("shadows",[{type:"fill",paint:{"fill-color":Ht(cs),"fill-opacity":a(.38),"fill-antialias":!1}},...e.shadow_edge?[]:[c]]),d("shadow_edge",c),t.getSource("m0-lots")||t.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(e.lots??[]).map(f=>({type:"Feature",properties:{id:f.id},geometry:{type:"Polygon",coordinates:[[...f.polygon,f.polygon[0]]]}}))}});const p=f=>["interpolate",["linear"],["zoom"],12.8,0,13.6,f,15.2,f,16.2,0];t.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":_o[0],"fill-opacity":p(.55),"fill-antialias":!1}},s),t.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":Nt,"line-opacity":p(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},s),r.push("m0-lots-fill","m0-lots-ink"),e.street&&(t.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":Nt,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},s),r.push("m0-street-ink"));let g=!1;return i.show&&i.referenceUrl&&fetch(i.referenceUrl).then(f=>f.ok?f.json():null).then(f=>{if(g||!f?.image||f.corners?.length!==4||t.getSource("m0-reference"))return;t.addSource("m0-reference",{type:"image",url:f.image,coordinates:f.corners});const b=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(y=>t.getLayer(y))??s;t.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},b),r.push("m0-reference-raster")}).catch(()=>{}),()=>{g=!0;for(const f of r)t.getLayer(f)&&t.removeLayer(f);for(const f of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])t.getSource(`m0-${f}`)&&t.removeSource(`m0-${f}`)}}const Mn=(t,e)=>(t+180)/360*e,kn=(t,e)=>(1-Math.asinh(Math.tan(t*Math.PI/180))/Math.PI)/2*e;async function hr(t){const e=await createImageBitmap(new Blob([t],{type:"image/webp"})),i=(typeof OffscreenCanvas<"u"?new OffscreenCanvas(e.width,e.height):Object.assign(document.createElement("canvas"),{width:e.width,height:e.height})).getContext("2d",{willReadFrequently:!0});i.drawImage(e,0,0);const{data:r,width:s,height:d}=i.getImageData(0,0,e.width,e.height),a=new Float32Array(s*d);for(let h=0;h<a.length;h++)a[h]=r[h*4]*256+r[h*4+1]+r[h*4+2]/256-32768;return{h:a,size:s}}async function ur(t,e,n=14){const i=new ba(t),r=2**n,[s,d]=[Math.floor(Mn(e[0],r)),Math.floor(Mn(e[2],r))],[a,h]=[Math.floor(kn(e[3],r)),Math.floor(kn(e[1],r))],v=new Map,u=[];for(let m=s;m<=d;m++)for(let c=a;c<=h;c++)u.push(i.getZxy(n,m,c).then(p=>p?.data?hr(p.data):null).then(p=>{p&&v.set(`${m}/${c}`,p)}));await Promise.all(u);const l=(m,c)=>{const p=Math.floor(m),g=Math.floor(c),f=v.get(`${p}/${g}`);if(!f)return null;const b=Math.min(f.size-1,Math.max(0,Math.floor((m-p)*f.size))),y=Math.min(f.size-1,Math.max(0,Math.floor((c-g)*f.size)));return f.h[y*f.size+b]};return(m,c)=>{const p=v.values().next().value?.size||256,g=Mn(m,r)*p-.5,f=kn(c,r)*p-.5,b=g-Math.floor(g),y=f-Math.floor(f),k=(N,H)=>l((Math.floor(g)+N+.5)/p,(Math.floor(f)+H+.5)/p),S=k(0,0),W=k(1,0),K=k(0,1),Z=k(1,1);return S===null||W===null||K===null||Z===null?S??W??K??Z:(S*(1-b)+W*b)*(1-y)+(K*(1-b)+Z*b)*y}}const dr=`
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
}`,pr=`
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
}`;function mr(t=96){const e=[],n=[],i=[],r=[];for(const h of[0,.5,1]){const v=e.length/3;for(let u=0;u<=t;u++){const l=-1+2*u/t;e.push(l,0,0,l,0,0),n.push(0,1),i.push(h,h)}for(let u=0;u<t;u++){const l=v+u*2;r.push(l,l+2,l+1,l+1,l+2,l+3)}}const s=new Kt;s.setAttribute("position",new io(e,3)),s.setAttribute("aTop",new io(n,1)),s.setAttribute("aLayer",new io(i,1)),s.setIndex(r);const d={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new go(.59,1/3)},uShow:{value:1},uNear:{value:new we(Ea)},uFar:{value:new we(_a)},uFoot:{value:new we(Jo)},uInk:{value:new we(Nt)}},a=new Vt(s,new Po({uniforms:d,vertexShader:dr,fragmentShader:pr,transparent:!0,depthTest:!0,depthWrite:!1,side:Ro}));return a.frustumCulled=!1,a.renderOrder=-10,a.name="horizon-hills",a.userData.uniforms=d,a}const gr=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,vr=`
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
}`;function yr(){const t=new Kt;t.setAttribute("position",new io([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),t.setIndex([0,1,2,0,2,3]);const e={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new go(.59,1/3)},uShow:{value:1},uShade:{value:new we(Ta)},uBlue:{value:new we(Ua)},uPale:{value:new we(Us)},uWhite:{value:new we(Ga)},uFar:{value:new we(Jo)},uLine:{value:new we(Va)}},n=new Vt(t,new Po({uniforms:e,vertexShader:gr,fragmentShader:vr,transparent:!0,depthTest:!0,depthWrite:!1}));return n.frustumCulled=!1,n.renderOrder=-11,n.name="clouds",n.userData.uniforms=e,n}const Xs=[0,10.5,22.3,33.9,48],zn=6,Is=.17,An=.55;function Fs(t,e,n){const r=[0],s=u=>[e*Math.sin(u),t*Math.cos(u)];let d=s(0);for(let u=1;u<=4096;u++){const l=s(u/4096*Math.PI*2);r.push(r[u-1]+Math.hypot(l[0]-d[0],l[1]-d[1])),d=l}const a=r[4096],h=[];let v=0;for(let u=0;u<n;u++){const l=u/n*a;for(;r[v+1]<l;)v++;const m=(l-r[v])/(r[v+1]-r[v]||1);h.push(s((v+m)/4096*Math.PI*2))}return h}function br(t=6.7,e=Xs){const n=Lo(Ee.stone),i=[],r=[0,0,1],s=[0,1,0],d=[0,-1,0],a=t/2,h=t*.62/2,v=.48,u=(c,p,g,f,b=0,y=1)=>n.quad([c,g,b],[p,g,b],[p,f,b],[c,f,b],r,y);for(let c=0;c<3;c++){const p=e[c],g=e[c+1],f=1.5,b=c===0?0:1.1,y=g-f,k=Math.min(p+b+(c===0?4.9:4.1),y-h-.7),S=p+b;b&&u(-a,a,p,S),u(-a,-h,S,k),u(h,a,S,k);const W=[];for(let N=0;N<=zn;N++){const H=Math.PI-N/zn*Math.PI;W.push([Math.cos(H)*h,k+Math.sin(H)*h])}for(let N=0;N<zn;N++){const[H,U]=[W[N],W[N+1]];n.quad([H[0],H[1],0],[U[0],U[1],0],[U[0],y,0],[H[0],y,0],r),n.quad([H[0],H[1],0],[U[0],U[1],0],[U[0],U[1],-1.5],[H[0],H[1],-1.5],[-(H[0]+U[0])/2,k-(H[1]+U[1])/2,0],An*.92),n.tri([H[0],H[1],-1.5],[U[0],U[1],-1.5],[0,k,-1.5],r,Is),i.push([[H[0],H[1],.03],[U[0],U[1],.03],"arch"])}u(-a,-h,k,y),u(h,a,k,y),n.quad([-h,S,-1.5],[h,S,-1.5],[h,k,-1.5],[-h,k,-1.5],r,Is),n.quad([-h,S,0],[-h,S,-1.5],[-h,k,-1.5],[-h,k,0],[1,0,0],An),n.quad([h,S,0],[h,S,-1.5],[h,k,-1.5],[h,k,0],[-1,0,0],An),n.quad([-h,S,0],[h,S,0],[h,S,-1.5],[-h,S,-1.5],s,1.02),i.push([[-h,S,.03],[-h,k,.03],"arch"],[[h,S,.03],[h,k,.03],"arch"]),b&&i.push([[-h,S,.03],[h,S,.03],"arch"]);for(const[N,H]of[[-h-.5,-h],[h,h+.5]])u(N,H,k-.3,k,.12,1.03);const K=.5;u(-a-v,-a+v,S,y-.6,K,1.03),n.quad([-a-v,S,0],[-a-v,S,K],[-a-v,y-.6,K],[-a-v,y-.6,0],[-1,0,0],.95),n.quad([-a+v,S,0],[-a+v,S,K],[-a+v,y-.6,K],[-a+v,y-.6,0],[1,0,0],.95),u(-a-v-.14,-a+v+.14,y-.6,y,K+.1,1.05),i.push([[-a-v,S,K],[-a-v,y-.6,K],"column"],[[-a+v,S,K],[-a+v,y-.6,K],"column"]);const Z=.62;u(-a,a,y,g,Z,1.04),n.quad([-a,y,0],[a,y,0],[a,y,Z],[-a,y,Z],d,.8),n.quad([-a,g,0],[a,g,0],[a,g,Z],[-a,g,Z],s,1.06),i.push([[-a,y,Z],[a,y,Z],"band"],[[-a,g,Z],[a,g,Z],"course"])}const l=e[3],m=e[4];return u(-a,a,l,m-1.4),u(-a-.42,-a+.42,l+1,m-1.4,.3,1.03),n.quad([-a-.42,l+1,0],[-a-.42,l+1,.3],[-a-.42,m-1.4,.3],[-a-.42,m-1.4,0],[-1,0,0],.95),n.quad([-a+.42,l+1,0],[-a+.42,l+1,.3],[-a+.42,m-1.4,.3],[-a+.42,m-1.4,0],[1,0,0],.95),i.push([[-a-.42,l+1,.3],[-a-.42,m-1.4,.3],"column"],[[-a+.42,l+1,.3],[-a+.42,m-1.4,.3],"column"]),u(-a,a,l,l+1,.3,1.03),n.quad([-a,l+1,0],[a,l+1,0],[a,l+1,.3],[-a,l+1,.3],s,1.06),i.push([[-a,l+1,.3],[a,l+1,.3],"band"]),u(-a,a,m-1.4,m,.7,1.05),n.quad([-a,m-1.4,0],[a,m-1.4,0],[a,m-1.4,.7],[-a,m-1.4,.7],d,.8),i.push([[-a,m-1.4,.7],[a,m-1.4,.7],"band"],[[-a,m,.7],[a,m,.7],"rim"]),{geometry:n.finish(),edges:i}}const $o={rim:Fn.landmark*1.5,course:Fn.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function xr(t={},e=co()){const n=(t.length_m??188)/2,i=(t.width_m??156)/2,r=t.height_m??48,s=t.bays??80,d=Xs.map(j=>j*r/48),a=Fs(n,i,s),h=Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),{geometry:v,edges:u}=br(h,d),l=Io(e),m=new we(Qo),c=new to;c.name="amphitheatre";const p=[],g=[],f=[];for(let j=0;j<s;j++){const ne=a[j],B=a[(j+1)%s],ce=Math.hypot(B[0]-ne[0],B[1]-ne[1]),ve=(B[0]-ne[0])/ce,ke=(B[1]-ne[1])/ce,Te=[(ne[0]+B[0])/2,(ne[1]+B[1])/2];let de=[ke,-ve];de[0]*Te[0]+de[1]*Te[1]<0&&(de=[-de[0],-de[1]]);const We=[ve,0,ke],Ce=[de[0],0,de[1]],st=We[2]*Ce[0]-We[0]*Ce[2]>0?-1:1,Ze=ce/h*st,se={o:[Te[0],0,Te[1]],x:[We[0]*Ze,0,We[2]*Ze],z:Ce};f.push(se),$t(p,se.o,se.x,[0,1,0],se.z,m);for(const[M,D,G]of u){const re=Qe=>[se.o[0]+se.x[0]*Qe[0]+se.z[0]*Qe[2],Qe[1],se.o[2]+se.x[2]*Qe[0]+se.z[2]*Qe[2]],Le=re(M),Ge=re(D);g.push(Le[0],Le[1],Le[2],Ge[0],Ge[1],Ge[2],$o[G]??1)}}const b=ao(v,l,"arcade.bay",s);b.fill([p]),c.add(b.object);const y=[],k=[],S=[],W=[];let K=0;const Z=new we(Gs),N=(j,ne,B,ce,ve)=>{const ke=[ne[0]-j[0],ne[1]-j[1],ne[2]-j[2]],Te=[B[0]-j[0],B[1]-j[1],B[2]-j[2]];let de=[ke[1]*Te[2]-ke[2]*Te[1],ke[2]*Te[0]-ke[0]*Te[2],ke[0]*Te[1]-ke[1]*Te[0]];de[0]*ve[0]+de[1]*ve[1]+de[2]*ve[2]<0&&([ne,B]=[B,ne],de=de.map(Ce=>-Ce));const We=Math.hypot(...de)||1;for(const Ce of[j,ne,B])y.push(...Ce),k.push(de[0]/We,de[1]/We,de[2]/We),S.push(ce.r,ce.g,ce.b),W.push(Math.max(0,Ce[1]));K++},H=j=>m.clone().multiplyScalar(j),U=Math.min(n,i)*.69,P=1.5,E=[[0,r,null],[2.6,r,H(1.03)],[2.6,r*.86,H(.92)],[13,r*.74,H(.97)],[13,r*.66,H(.88)],[U*.55,r*.36,H(.99)],[U-4,r*.09,H(.95)],[U,r*.09,H(1)],[U,P,H(.86)]],L=(j,ne)=>Fs(n-j,i-j,s).map(B=>[B[0],ne,B[1]]);let he=L(E[0][0],E[0][1]);for(let j=1;j<E.length;j++){const ne=L(E[j][0],E[j][1]);for(let B=0;B<s;B++){const ce=(B+1)%s,ke=Math.abs(E[j][1]-E[j-1][1])<1e-6?[0,1,0]:[-he[B][0],Math.abs(E[j][0]-E[j-1][0])>.1?Math.hypot(he[B][0],he[B][2]):0,-he[B][2]];N(he[B],he[ce],ne[ce],E[j][2],ke),N(he[B],ne[ce],ne[B],E[j][2],ke)}if(j===3||j===5||j===6)for(let B=0;B<s;B++){const ce=(B+1)%s;g.push(...ne[B],...ne[ce],$o.seat)}if(j===1)for(let B=0;B<s;B++){const ce=(B+1)%s;g.push(...ne[B],...ne[ce],$o.band)}he=ne}for(let j=0;j<s;j++)N(he[j],he[(j+1)%s],[0,P,0],Z,[0,1,0]);const _e=H(.5);for(let j=0;j<s;j+=2){const ne=f[j],B=d[3]+(r-d[3])*.42,ce=.75,ve=(Te,de)=>[ne.o[0]+ne.x[0]*Te+ne.z[0]*.06,de,ne.o[2]+ne.x[2]*Te+ne.z[2]*.06],ke=[ve(-ce,B),ve(ce,B),ve(ce,B+1.7),ve(-ce,B+1.7)];N(ke[0],ke[1],ke[2],_e,ne.z),N(ke[0],ke[2],ke[3],_e,ne.z);for(let Te=0;Te<4;Te++)g.push(...ke[Te],...ke[(Te+1)%4],$o.window)}const me=new Kt,Me=y.length/3;me.setAttribute("position",new $e(new Float32Array(y),3)),me.setAttribute("normal",new $e(new Float32Array(k),3)),me.setAttribute("color",new $e(new Float32Array(S),3)),me.setAttribute("height",new $e(new Float32Array(W),1)),me.setAttribute("mat",new $e(new Float32Array(Me).fill(Ee.stone),1)),me.setAttribute("ruv",new $e(new Float32Array(Me*2),2));const De=new Vt(me,l);De.name="bowl",c.add(De);const ye=Go(new Float32Array(g),{...e,uInkFade:{value:new go(2600,7e3)}},{opacity:.8});return ye.name="amphitheatre-ink",c.add(ye),c.traverse(j=>{j.frustumCulled=!1}),c.userData={triangles:s*v.userData.triangles+K+g.length/7*2,edges:g.length/7,dispose(){b.dispose(),me.dispose(),l.dispose(),ye.geometry.dispose(),ye.material.dispose()}},c}function wr(t){const e=t.geometry,n=new Kt,i=e.attributes.position.clone();t.updateMatrixWorld(!0),i.applyMatrix4(t.matrixWorld),n.setAttribute("position",i),e.index&&n.setIndex(e.index.clone());const r=i.count,s=e.attributes.color,d=new Float32Array(r*3);for(let a=0;a<r;a++)d[a*3]=s?s.getX(a):1,d[a*3+1]=s?s.getY(a):1,d[a*3+2]=s?s.getZ(a):1;return n.setAttribute("color",new $e(d,3)),n.computeVertexNormals(),n.setAttribute("height",new $e(new Float32Array(r).fill(10),1)),n.setAttribute("mat",new $e(new Float32Array(r),1)),n.setAttribute("ruv",new $e(new Float32Array(r*2),2)),n.computeBoundingBox(),n.userData.triangles=(e.index?e.index.count:r)/3,n.userData.height=n.boundingBox.max.y,n}function Mr(t){const e=t.attributes.position,n=t.attributes.color;let i=1/0,r=-1/0;for(let u=0;u<e.count;u++)n.getY(u)>n.getX(u)&&(i=Math.min(i,e.getY(u)),r=Math.max(r,e.getY(u)));const s=new we(Ha),d=new we(In[0]),a=new we(Oa),h=new we(Hn),v=new we;for(let u=0;u<e.count;u++){if(n.getY(u)>n.getX(u)){const l=(e.getY(u)-i)/Math.max(1e-6,r-i);l<.5?v.copy(s).lerp(d,l*2):v.copy(d).lerp(a,(l-.5)*2)}else v.copy(h);n.setXYZ(u,v.r,v.g,v.b)}return n.needsUpdate=!0,t}function kr(t,e){const n=new Map,i={ready:!1,failed:!1,get(r,s=1){for(const d of[s,1,2,0])if(n.has(`${r}_LOD${d}`))return n.get(`${r}_LOD${d}`);return null}};return new js().load(t,r=>{r.scene.traverse(s=>{if(!s.isMesh)return;const d=wr(s);n.set(s.name,/^(pine|cypress)_/.test(s.name)?Mr(d):d)}),i.ready=!0,e?.()},void 0,()=>{i.failed=!0,console.warn("[city kit] failed to load",t)}),i}function zr(t,e){const n=[];for(const i of Object.values(t??{}))for(const r of e){const s=i?.[r];s?.author&&n.push(`${r}: ${s.author} (${String(s.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return n.length?`Kit models, made low poly: ${n.join(", ")}`:""}const Do=Array.isArray(Vo?.landmarks)?Vo.landmarks:[],Sn=Array.isArray(Vo?.cities)?Vo.cities:[],Tt=10,En=2,Rs="#6babbc",Ps=13.5,Nn=90,Ls=0,_n=16.6,Ar=55,Sr=6e3,Er=40075e3,_r="#ecdcb8",Tr="#d8b26e",Js="#4e3a2a",Ir=35,qs=.35,Ys=.7,Fr=t=>qs+(Ys-qs)*It(Nn,Nn*4,t),Rr=.07,Pr=.12,It=(t,e,n)=>{const i=Math.min(1,Math.max(0,(n-t)/(e-t)));return i*i*(3-2*i)},Ws=(t,e)=>Er*Math.cos(t*Math.PI/180)/(512*Math.pow(2,e)),Lr=(t,e)=>Math.max(1,Nn*e/(Number(t)||100)),qr=(t,e)=>!Number.isFinite(e)||(t.from??-1/0)<=e&&e<=(t.to??1/0),Wr=(t,e,n)=>Math.sin(t*.045+Math.sin(n*.03)*2.1)*.5+Math.sin(n*.052+e*.04+1.7)*.35+Math.sin((t+n)*.11+.6)*.15,On=new Hs({color:Js,transparent:!0,opacity:Ys}),Cr=(t,e,n,i=null,r=null)=>{const s=t.geometry.index?t.geometry.toNonIndexed():t.geometry.clone();s.deleteAttribute("uv");const d=s.attributes.position,a=new we(e),h=new Float32Array(d.count*3),v=new Float32Array(d.count),u=new Ft;for(let c=0;c<d.count;c++){u.fromBufferAttribute(d,c).applyMatrix4(t.matrixWorld);const p=i&&r?r(u):0,g=i?1-.4*p:1+Rr*Wr(u.x,u.y,u.z)-Pr*(1-Math.min(1,u.y/(n*.35)));h[c*3]=a.r*g,h[c*3+1]=a.g*(i?1-.46*p:g),h[c*3+2]=a.b*(i?1-.54*p:g),v[c]=Math.max(0,u.y)}s.setAttribute("color",new $e(h,3)),s.computeVertexNormals(),t.geometry=s,i?(s.setAttribute("height",new $e(v,1)),t.material=Io(i.uniforms)):t.material=new Cs({vertexColors:!0,flatShading:!0});const l=new Os(s,Ir);if(i){const c=l.attributes.position,p=[],g=new Ft,f=new Ft;for(let b=0;b<c.count;b+=2){g.fromBufferAttribute(c,b).applyMatrix4(t.matrixWorld),f.fromBufferAttribute(c,b+1).applyMatrix4(t.matrixWorld);const y=g.distanceTo(f);Math.max(g.y,f.y)>n*.8&&(y<2||Math.abs(g.y-f.y)>y*.7)||p.push(c.getX(b),c.getY(b),c.getZ(b),c.getX(b+1),c.getY(b+1),c.getZ(b+1))}l.setAttribute("position",new io(p,3))}const m=new Ns(l,On);t.add(m)},Nr=(t,e,n=null)=>{const i=t.scene;i.updateMatrixWorld(!0);const r=new ya().setFromObject(i),s=r.getSize(new Ft),d=s.x>s.z?"x":"z",a=(Number(e.length_m)||100)/Math.max(s.x,s.z),h=r.getCenter(new Ft),v=new to;i.position.set(-h.x,-r.min.y,-h.z),v.add(i),v.scale.setScalar(a);const u=d==="x"?Math.PI/2:0;v.rotation.y=u-(Number(e.bearing)||0)*Math.PI/180,v.updateMatrixWorld(!0);const l=s.y*a,m=new Set(Array.isArray(e.ground)?e.ground:[]),c=[];v.traverse(f=>{f.isMesh&&c.push(f)});let p=null;if(n){const f=Math.max(s.x,s.z)*a/2,b=Math.min(s.x,s.z)*a/2,y=-v.rotation.y,k=Math.cos(y),S=Math.sin(y),W=H=>{const U=H.x*k+H.z*S,P=-H.x*S+H.z*k;return d==="x"?Math.hypot(U/f,P/b):Math.hypot(U/b,P/f)},K=1.5,Z=[],N=new Ft;for(const H of c){const U=H.geometry.attributes.position;for(let P=0;P<U.count;P++){N.fromBufferAttribute(U,P).applyMatrix4(H.matrixWorld);const E=Math.max(0,Math.floor(N.y/K));Z[E]=Math.max(Z[E]??0,W(N))}}p=H=>{const U=Math.max(0,Math.floor(H.y/K)),P=Math.max(Z[U]??0,Z[U+1]??0,Z[U-1]??0)||1,E=(P-W(H))/P;return It(.004,.02,E)*(1-It(.1,.16,E))}}for(const f of c){const b=`${f.name} ${f.material?.name||""}`;Cr(f,[...m].some(y=>b.includes(y))?n?Gs:Tr:n?Qo:_r,l,n,p)}v.traverse(f=>{f.frustumCulled=!1});const g=new to;return g.add(v),g};function Kr(t,{beforeId:e,year:n}={}){let i=Number(n);const r=new da,s=new pa;s.add(new ma(16777215,1.9));const d=new ga(16774102,1.6);d.position.set(-.6,1,-.5),s.add(d);let a=null;const h=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),v=h?co():null,u=h?{uniforms:{...v,uFade:{value:1},uRise:{value:1}}}:null,l=h?new to:null;if(l){l.name="horizon",l.add(yr()),l.add(mr()),l.visible=!1,s.add(l);const M=()=>{try{t.setSky({"sky-color":Us,"horizon-color":Jo,"fog-color":Bs,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};t.isStyleLoaded?.()&&M(),t.once("load",M),t.once("idle",M);const D=()=>{const G=t.getZoom()>=15?"none":"visible";for(const re of["mountains","forests","chart-ridges","chart-tufts"])try{t.getLayer(re)&&(t.getLayoutProperty(re,"visibility")??"visible")!==G&&t.setLayoutProperty(re,"visibility",G)}catch{}};t.on("zoomend",D),t.on("idle",D)}const m=new Map,c=M=>{const D=m.get(M.id);if(D)return typeof D=="string"?null:D;if(u&&M.city_look?.kind==="amphitheatre"){const G=xr({length_m:M.length_m,...M.city_look},u.uniforms);G.rotation.y=-((Number(M.bearing)||0)*Math.PI)/180;const re=new to;return re.add(G),re.visible=!1,s.add(re),m.set(M.id,re),re}return m.set(M.id,"pending"),new js().load(M.model,G=>{const re=Nr(G,M,u);re.visible=!1,s.add(re),m.set(M.id,re),t.triggerRepaint()},void 0,()=>{m.set(M.id,"failed"),console.warn("[map-landmarks] model failed to load",M.model)}),null},p="landmarks-credit",g=[...new Set(Do.map(M=>M.attribution).filter(Boolean))].join(" · ");try{t.addSource(p,{type:"geojson",attribution:g,data:{type:"FeatureCollection",features:Do.map(M=>({type:"Feature",properties:{id:M.id},geometry:{type:"Point",coordinates:[M.lng,M.lat]}}))}}),t.addLayer({id:p,type:"circle",source:p,minzoom:Ls,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const f=M=>({dem:`city-dem-${M.id}`,water:`city-water-${M.id}`});for(const M of Sn){const{dem:D,water:G}=f(M);try{if(M.terrain&&!t.getSource(D)&&(t.addSource(D,{type:"raster-dem",url:`pmtiles://${location.origin}${M.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:M.terrain_maxzoom||12,attribution:M.attribution||""}),t.addSource(`${D}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${M.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:M.terrain_maxzoom||12}),t.addLayer({id:`${D}-shade`,type:"hillshade",source:`${D}-shade`,minzoom:Tt-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],Tt-1,0,Tt+1,.5],"hillshade-illumination-direction":315}},e&&t.getLayer(e)?e:void 0)),M.water&&!t.getSource(G)){t.addSource(G,{type:"geojson",data:`${location.origin}${M.water}`});const re=e&&t.getLayer(e)?e:void 0;t.addLayer({id:`${G}-area`,type:"fill",source:G,minzoom:Tt-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":Rs,"fill-opacity":["interpolate",["linear"],["zoom"],Tt-1,0,Tt,1]}},re),t.addLayer({id:`${G}-river`,type:"line",source:G,minzoom:Tt-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":Rs,"line-width":["interpolate",["exponential",2],["zoom"],Tt-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],Tt-1,0,Tt,1]}},re),t.addLayer({id:`${G}-ink`,type:"line",source:G,minzoom:Tt,filter:["==",["get","kind"],"area"],paint:{"line-color":Js,"line-width":.8,"line-opacity":.6}},re)}}catch(re){console.warn("[map-landmarks] city pack left out",M.id,re)}}let b=null;const y=()=>{if(t.getZoom()<Tt)return null;const{lng:M,lat:D}=t.getCenter();return Sn.find(G=>G.terrain&&M>=G.bbox[0]&&M<=G.bbox[2]&&D>=G.bbox[1]&&D<=G.bbox[3])||null},k=h&&/[?&]ref=1\b/.test(location.search),S=13.3,W=18.2,K=17,Z=14.2,N=15.9,H=16.2,U=M=>{if(!h)return En;const D=Math.min(1,Math.max(0,(M-12)/(S-12)));return Math.round((En+(1-En)*D)*4)/4};let P=null;const E=()=>{const M=y(),D=M?f(M).dem:null,G=D?U(t.getZoom()):null;if(!(D===b&&G===P)){b=D,P=G;try{t.setTerrain(D?{source:D,exaggeration:G}:null)}catch{}}};t.on("moveend",E),t.on("zoomend",E),h&&t.on("zoom",E),E();const L=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),he=new Map,_e=M=>{if(!M.fabric||M.fabric_preview&&!L)return null;const D=he.get(M.id);return D?D==="pending"?null:D:(he.set(M.id,"pending"),fetch(M.fabric).then(G=>G.json()).then(G=>{he.set(M.id,{boxes:G.boxes||[],group:null,grounded:!1,origin:{lng:M.fabric_origin[0],lat:M.fabric_origin[1]}}),t.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",M.id)),null)},me=(M,D)=>{try{const G=t.queryTerrainElevation([M,D]);return Number.isFinite(G)?Math.max(0,G):null}catch{return null}},Me=M=>{const D=!!t.terrain&&me(M.origin.lng,M.origin.lat)!==null;return M.group&&(M.grounded||!D)||(M.group&&(s.remove(M.group),M.group.traverse(G=>{G.geometry?.dispose?.(),G.material?.dispose?.()})),M.group=Aa(M.boxes,M.origin,D?(G,re)=>me(G,re)??0:()=>0),M.grounded=D,M.group.visible=!1,s.add(M.group)),M.group},De="/timemap/assets/kit/kit-roman.glb",ye=["amphora","dolium","bowl"],j=h?kr(De,()=>t.triggerRepaint()):null;h&&fetch("/timemap/assets/kit/credits.json").then(M=>M.ok?M.json():null).then(M=>{const D=zr(M,ye),G=Sn.find(ut=>ut.plan||ut.street_m0);if(!D||!G||t.getSource("city-kit-credit"))return;const[re,Le,Ge,Qe]=G.bbox;t.addSource("city-kit-credit",{type:"geojson",attribution:D,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(re+Ge)/2,(Le+Qe)/2]}}}),t.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:W-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const ne=new Map,B=M=>{const D=M.plan||M.street_m0;if(!h||!D)return null;const G=ne.get(M.id);return G?G==="pending"?null:G:(ne.set(M.id,"pending"),fetch(D).then(re=>re.json()).then(re=>{const Le={data:re,dem:null,group:null,grounded:!1,retry:!0,removeGround:fr(t,re,e,M.reference?{referenceUrl:M.reference,show:k}:void 0)};ne.set(M.id,Le),t.triggerRepaint();const Ge=re.lots.flatMap(Ye=>Ye.polygon).concat([re.origin]),Qe=Ge.map(Ye=>Ye[0]),ut=Ge.map(Ye=>Ye[1]),at=M.water?fetch(`${location.origin}${M.water}`).then(Ye=>Ye.json()).catch(()=>null):Promise.resolve(null);Promise.all([ur(`${location.origin}${M.terrain}`,[Math.min(...Qe)-.019,Math.min(...ut)-.014,Math.max(...Qe)+.019,Math.max(...ut)+.014],M.terrain_maxzoom||12),at]).then(([Ye,Rt])=>{Le.water=Rt,Le.dem=Ye,Le.grounded=!1,Le.retry=!0,t.triggerRepaint()}).catch(Ye=>console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",Ye))}).catch(()=>console.warn("[map-landmarks] street failed to load",M.id)),null)};h&&typeof window<"u"&&(window.__m0=ne);const ce=M=>{const D=!!t.terrain&&P===1&&(M.dem||(me(...M.data.origin)??0)>.5);if(M.group&&(M.grounded||!D||!M.retry))return M.group;M.group&&(s.remove(M.group),M.group.userData.dispose());let G=0;const re=M.dem?(Qe,ut)=>M.dem(Qe,ut):me,Le=D?re(...M.data.origin)??0:0,Ge=(Qe,ut)=>{const at=re(Qe,ut);return at===null||at<=.5?(G++,Le):at};return M.group=rr(M.data,D?Ge:()=>0,{uniforms:v,kit:j,groundFar:D&&M.dem?M.dem:null,water:M.water??null}),M.grounded=D&&G===0,M.retry=!1,M.group.visible=!1,s.add(M.group),M.group},ve=()=>{for(const M of ne.values())if(M!=="pending"&&(M.data.views?.hero||M.data.view))return M.data.views?.hero||M.data.view;return null};t.on("idle",()=>{for(const M of[...he.values(),...ne.values()])M==="pending"||!M.group||M.grounded||!t.terrain||(M.retry=!0,t.triggerRepaint())});let ke=[];const Te={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(M,D){a=new va({canvas:M.getCanvas(),context:D,antialias:!0}),a.autoClear=!1,a.info.autoReset=!1},render(M,D){if(!a)return;const G=t.getZoom();if(ke=[],G<Ls)return;a.info.reset();const re=t.getCanvas(),Le=re.clientWidth,Ge=re.clientHeight,Qe=t.getCenter(),ut=Ws(Qe.lat,G),at=t.transform?.cameraToCenterDistance||1.5*Ge,Ye=.5*Ge/at,Rt=at*ut,it=t.getBearing()*Math.PI/180,Xe=t.getPitch()*Math.PI/180,_=[Math.sin(it),-Math.cos(it)],C=Rt*Math.sin(Xe),ae=(J,V)=>{const pe=(J-Qe.lng)*111320*Math.cos(Qe.lat*Math.PI/180)+_[0]*C,Ie=-(V-Qe.lat)*110574+_[1]*C;return Math.hypot(pe,Ie,Rt*Math.cos(Xe))};if(v){const J=v;J.uCenterW.value=at,J.uMPerW.value=ut;const V=Xa(Rt);J.uHaze.value.set(V.haze[0],V.haze[1]),J.uInkFade.value.set(V.ink[0],V.ink[1]),J.uResolution.value.set(M.drawingBufferWidth,M.drawingBufferHeight),J.uPx.value=(1.5+.5*It(17.5,19,G))*(window.devicePixelRatio||1)*(.27+.73*It(14.5,17.5,G))*(1+.12*It(18,19.2,G))}const be=J=>{if(!t.terrain)return 0;const V=(Number(J.length_m)||100)*.9/111320;let pe=1/0;for(let Ie=0;Ie<8;Ie++){const Fe=Ie/8*Math.PI*2;try{const Ue=t.queryTerrainElevation([J.lng+V*Math.cos(Fe)/Math.cos(J.lat*Math.PI/180),J.lat+V*Math.sin(Fe)]);Number.isFinite(Ue)&&(pe=Math.min(pe,Ue))}catch{}}return Number.isFinite(pe)?Math.max(0,pe):0},xe=J=>{if(!h||!t.terrain||!J.city_look)return null;for(const V of ne.values()){if(V==="pending"||!V.dem)continue;const pe=V.dem(J.lng,J.lat);if(Number.isFinite(pe)&&pe>.5)return pe*(P??1)}return null},oe=D?.shaderData?.variantName==="globe",ze=D&&D.defaultProjectionData?D.defaultProjectionData.mainMatrix:D;let et=!1,le=null;const qe=h?y():null,Be=qe?B(qe):null;if(Be&&G>=Z){const J=ce(Be);s.children.forEach(Ot=>{Ot.isGroup&&Ot!==l&&(Ot.visible=Ot===J)}),J.updateMatrixWorld(!0);const[V,pe]=Be.data.origin,Ie=J.userData.baseElevation;r.projectionMatrix=new eo().fromArray(ze).multiply(new eo().fromArray(fn([V,pe],Ie,oe)));const Fe=J.userData.uniforms,Ue=new ts(0,0,1,0).applyMatrix4(r.projectionMatrix.clone().invert());Math.abs(Ue.w)>1e-12&&Fe.uEye.value.set(Ue.x/Ue.w,Ue.y/Ue.w,Ue.z/Ue.w);const Pt=It(14.5,17.5,G);Fe.uFade.value=Be.grounded?1:0;const[Lt,qo]=J.userData.local([Qe.lng,Qe.lat]);J.userData.updateNear({eye:[Lt-_[0]*C,qo-_[1]*C],forward:_,ahead:C*.6,enabled:Be.grounded&&G>=W});for(const Ot of["ink","ink-near","ink-back"]){const Dt=J.getObjectByName(Ot);Dt&&(Dt.material.uniforms.uOpacity.value=.25+.65*Pt)}const fo=new ts(Lt+_[0]*6e4,0,qo+_[1]*6e4,1).applyMatrix4(r.projectionMatrix);let Zt=null;for(const Ot of l.children)Zt=Ot.userData.uniforms,Zt.uHorizon.value=fo.w>0?fo.y/fo.w:2,Zt.uBearing.value=it,Zt.uTanHalf.value.set(Ye*(Le/Ge),Ye),Zt.uShow.value=It(16,17.5,G);l.visible=fo.w>0&&Zt.uHorizon.value<1.05&&G>=16;const bo=Math.max(.02,It(Z,N,G));Fe.uRise.value=bo,J.scale.set(1,1,1),J.updateMatrixWorld(!0),J.userData.cull(r.projectionMatrix,l.visible&&G>=17,G<K,G>=Z+1.2),a.resetState(),G<H&&t.terrain&&a.clearDepth(),a.render(s,r),h&&typeof window<"u"&&(window.__cityCam=r.projectionMatrix.clone()),l.visible=!1,et=!0,le=J.userData.stats()}else if(G>=Ps&&!h){const J=y(),V=J?_e(J):null;if(V){const pe=Me(V);s.children.forEach(Fe=>{Fe.isGroup&&(Fe.visible=Fe===pe)}),pe.userData.ink.opacity=.25+.3*It(Ps,16.5,G),pe.updateMatrixWorld(!0);const Ie=t.terrain?me(V.origin.lng,V.origin.lat)??0:0;r.projectionMatrix=new eo().fromArray(ze).multiply(new eo().fromArray(fn([V.origin.lng,V.origin.lat],Ie,oe))),a.resetState(),t.terrain&&a.clearDepth(),a.render(s,r),et=!0}}for(const J of Do){if(!qr(J,i))continue;const V=Ws(J.lat,G),pe=et&&J.city_look?1:Lr(J.length_m,V),Ie=(Number(J.length_m)||100)*pe/V,Fe=t.project([J.lng,J.lat]);if(Fe.x<-Ie||Fe.x>Le+Ie||Fe.y<-Ie||Fe.y>Ge+Ie)continue;const Ue=c(J);if(!Ue)continue;s.children.forEach(Lt=>{Lt.isGroup&&(Lt.visible=Lt===Ue)}),Ue.scale.setScalar(pe),Ue.updateMatrixWorld(!0),On.opacity=Fr(Ie)*(h?.55+.45*(1-It(150,450,ae(J.lng,J.lat))):1);const Pt=Ue.getObjectByName("amphitheatre-ink");if(Pt){const Lt=6.7*Ge/(Math.max(1,ae(J.lng,J.lat))*2*Ye);Pt.material.uniforms.uOpacity.value=(et?.3:.12)+(et?.5:.68)*It(4,18,Lt)}ke.push({lm:J,x:Fe.x,y:Fe.y,r:Ie*.55}),r.projectionMatrix=new eo().fromArray(ze).multiply(new eo().fromArray(fn([J.lng,J.lat],xe(J)??be(J),oe))),a.resetState(),t.terrain&&!et&&a.clearDepth(),a.render(s,r)}a.resetState(),h&&typeof window<"u"&&(window.__cityStats={calls:a.info.render.calls,triangles:a.info.render.triangles,city:le})}};t.addLayer(Te);const de=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],We=()=>de.some(M=>t[M]?.isEnabled?.()),Ce=M=>ke.find(D=>Math.hypot(M.x-D.x,M.y-D.y)<=D.r);let Ve=!1;const st=M=>{const D=de.filter(Le=>t[Le]?.isEnabled?.());D.forEach(Le=>t[Le].disable()),Ve=!0;const G=()=>{Ve=!1,D.forEach(Le=>t[Le]?.enable?.())};t.once("moveend",G);const re=h?ve():null;if(re){re.fov&&t.setVerticalFieldOfView(re.fov),t.flyTo({center:re.center,zoom:Math.min(re.zoom,t.getMaxZoom()),pitch:re.pitch,bearing:re.bearing,duration:7e3,essential:!0});return}t.flyTo({center:[M.lng,M.lat],zoom:Math.min(_n,t.getMaxZoom()),pitch:Ar,bearing:t.getBearing(),duration:Sr,essential:!0})},Ze=M=>{if(Ve||!We())return;const D=Ce(M.point);D&&t.getZoom()<_n-.5&&st(D.lm)},se=M=>{const D=!Ve&&We()&&Ce(M.point)&&t.getZoom()<_n-.5;t.getCanvas().style.cursor=D?"pointer":""};return t.on("click",Ze),t.on("mousemove",se),{setYear(M){i=Number(M),t.triggerRepaint()},flyTo(M){const D=Do.find(G=>G.id===M);D&&st(D)},destroy(){t.off("click",Ze),t.off("mousemove",se),t.off("moveend",E),t.off("zoomend",E),t.off("zoom",E);for(const M of ne.values())M!=="pending"&&M.removeGround?.();try{b&&t.setTerrain(null)}catch{}try{t.getLayer("map-landmarks")&&t.removeLayer("map-landmarks")}catch{}try{t.getLayer(p)&&t.removeLayer(p),t.getSource(p)&&t.removeSource(p)}catch{}s.traverse(M=>{M.geometry?.dispose?.(),M.material!==On&&M.material?.dispose?.()})}}}export{Sn as CITIES,Tt as CITY_ZOOM,Ps as FABRIC_ZOOM,Nn as ICON_PX,Do as LANDMARKS,Kr as addMapLandmarks,Lr as iconScale,Fr as inkAt,Ws as metresPerPixel,qr as standsIn};
