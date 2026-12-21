import{Color as At,BufferGeometry as Ke,Float32BufferAttribute as wo,Mesh as Ve,MeshLambertMaterial as ns,DoubleSide as Vo,LineSegments as as,EdgesGeometry as ss,LineBasicMaterial as rs,Group as io,Vector3 as Ie,Vector2 as _o,ShaderMaterial as Po,InstancedMesh as is,InstancedBufferAttribute as ls,BufferAttribute as Nt,InstancedBufferGeometry as Es,InstancedInterleavedBuffer as _s,InterleavedBufferAttribute as An,Matrix4 as Ye,Quaternion as Fs,DataTexture as da,RedFormat as pa,UnsignedByteType as Is,NearestFilter as ma,FloatType as Ts,Frustum as Ps,Sphere as Rs,BackSide as Cs,Camera as ga,Scene as Ls,AmbientLight as Ws,DirectionalLight as Ns,WebGLRenderer as qs,Vector4 as ya,Box3 as Os}from"./three.module-CpB-wl7P.js";import{G as cs}from"./GLTFLoader-Cx-cYDhM.js";import{a as Sn}from"./maplibre-compat-DILjYZnq.js";import{w as Ds}from"./lesson-map-D7zh_SMx.js";import"./vite-helpers-DqutJMZx.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const Hs=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],$s=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],hn={landmarks:Hs,cities:$s},va=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],ba=["#c8835f","#bf7756","#cf9068","#b86f4f"],js="#4e3a2a",xa=.4,Bs=.45,wa=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},Us=(e,t,a)=>{const r=a<8?2+Math.floor(e()*2):3+Math.floor(e()*3);return Math.min(r*3.3,6+Math.max(t,a))};function Gs(e,t,a=()=>0){const r=111320*Math.cos(t.lat*Math.PI/180),i=110574,n=a(t.lng,t.lat),d=wa(e.length*7919),s=[],l=[],m=new At,h=(M,I,O,K)=>{s.push(...M,...I,...O);for(let k=0;k<3;k++)l.push(K.r,K.g,K.b)},c=(M,I,O,K,k)=>{h(M,I,O,k),h(M,O,K,k)},y=M=>Math.hypot((M[0]-t.lng)*r,(M[1]-t.lat)*i),u=Math.min(...[0,1].map(M=>Math.max(...e.map(I=>Math.abs((I[M]-(M?t.lat:t.lng))*(M?i:r))))))||1,g=wa(4243),p=e.filter(M=>{const I=y(M)/u;return I<.6||g()>(I-.6)/.4});for(const[M,I,O,K,k,T]of p){const C=T&&T>3?Math.min(T,30):Us(d,O,K),pt=(M-t.lng)*r,N=-(I-t.lat)*i,Q=a(M,I)-n,it=k*Math.PI/180,ft=[Math.sin(it),-Math.cos(it)],St=[Math.cos(it),Math.sin(it)],_t=(zt,nt,Vt)=>[pt+ft[0]*zt+St[0]*nt,Vt,N+ft[1]*zt+St[1]*nt],Et=O/2,Ft=K/2;m.set(va[Math.floor(d()*va.length)]).multiplyScalar(.94+d()*.1);const Y=m.clone().multiplyScalar(.9),dt=[[-Et,-Ft],[Et,-Ft],[Et,Ft],[-Et,Ft]];for(let zt=0;zt<4;zt++){const[nt,Vt]=dt[zt],[Bt,Ot]=dt[(zt+1)%4],wt=Q+C*.3;c(_t(nt,Vt,Q),_t(Bt,Ot,Q),_t(Bt,Ot,wt),_t(nt,Vt,wt),Y),c(_t(nt,Vt,wt),_t(Bt,Ot,wt),_t(Bt,Ot,Q+C),_t(nt,Vt,Q+C),m)}const tt=new At(ba[Math.floor(d()*ba.length)]).multiplyScalar(.95+d()*.1),Rt=tt.clone().multiplyScalar(.82),qt=Et+xa,ct=Ft+xa,L=Math.min(ct*Bs,6),D=Math.max(0,qt-ct),at=Q+C+L,Mt=[_t(-qt,-ct,Q+C),_t(qt,-ct,Q+C),_t(qt,ct,Q+C),_t(-qt,ct,Q+C)],kt=_t(-D,0,at),xt=_t(D,0,at);c(Mt[0],Mt[1],xt,kt,tt),c(Mt[2],Mt[3],kt,xt,Rt),h(Mt[1],Mt[2],xt,tt),h(Mt[3],Mt[0],kt,Rt)}const f=new Ke;f.setAttribute("position",new wo(s,3)),f.setAttribute("color",new wo(l,3)),f.computeVertexNormals();const v=new Ve(f,new ns({vertexColors:!0,flatShading:!0,side:Vo})),b=new as(new ss(f,30),new rs({color:js,transparent:!0,opacity:.45})),z=new io;return z.add(v,b),z.traverse(M=>{M.frustumCulled=!1}),z.userData.ink=b.material,z}const Vs="#eee0c6",fs="#ead6b8",hs="#cbe4f8",gn="#f4f1e6",Ks="#b4c296",Qs="#c6d1bd",Zs="#dfeaf2",$e="#3a2a1e",Do=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],Ma=["#f2d7a8","#efcaa8"],jo=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],Bo="#faebd3",Yn="#e6c88e",un="#fbf3e6",ka="#fff8ef",za="#ecdcbc",Eo="#d9e3bd",jn="#eadcbd",Aa="#7c7690",Xs="#fdf5e8",Js="#8f7862",Ys="#8f7862",t0="#6b5747",e0="#b98a5c",o0="#9a6f47",n0="#e2ab85",a0="#efe2c6",Sa=["#f6eeda","#edd9b8","#e6c4a2"],s0="#b9cfd2",us="#c3d2a0",Bn=["#999e50","#8a9248","#a3a657"],r0="#c4c56f",i0="#717a40",ta="#a07c58",l0={azimuth:315,altitude:50},c0=(e=l0)=>{const t=e.azimuth*Math.PI/180,a=e.altitude*Math.PI/180;return new Ie(Math.sin(t)*Math.cos(a),Math.sin(a),-Math.cos(t)*Math.cos(a)).normalize()},Un={landmark:1.6,eave:1.65,corner:1.3,side:1.4,ridge:1.1,frame:.85,fine:.7,scallop:.7},f0=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],h0="#2a1c11",u0="#a9d6f5",d0="#fdfbf6",p0="#9fbfd6",Ea=.045,m0=.06,to=.48,g0=.42,En=.52,Gn=.15,y0=.045,Uo=64,$t={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},Vn=[650,3600],Kn=[500,1300],v0=e=>({haze:[Math.max(Vn[0],e*1.3),Math.max(Vn[1],e*3)],ink:[Math.max(Kn[0],e*1.2),Math.max(Kn[1],e*2.6)]}),lo=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new _o(...Vn)},uInkFade:{value:new _o(...Kn)},uPx:{value:1},uResolution:{value:new _o(1,1)},uFade:{value:1},uSunDir:{value:c0()},uHazeCol:{value:new At(Vs)},uShadeMul:{value:ds()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uDeep:{value:1},uEye:{value:new Ie(0,1e6,0)}});function ds(e=Xs){const t=new At(e);return new Ie(t.r,t.g,t.b)}const b0=`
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
  vec2 uv2 = ruv / ${Uo.toFixed(1)};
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
}`,x0=`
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
const float ROUND = ${Gn.toFixed(3)};
const float LIP = ${y0.toFixed(3)};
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
  vec3 nT = normalize(vec3(ROUND * x2 / (0.47 * ${to.toFixed(2)} * sqrt(1.0 - x2 * x2)), LIP * perM.y, 1.0));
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
  vec2 gq0 = q * vec2(${to.toFixed(2)}, ${En.toFixed(2)}) + id * 3.7;
  float mott = vnoise(gq0 * 9.0) * 0.6 + vnoise(gq0 * 23.0) * 0.4 - 0.5;
  clay *= 1.0 + 0.22 * mott;
  clay *= 1.0 - 0.16 * smoothstep(0.55, 1.0, q.y);                    // dirt washed down against the tile above

  float dark = 0.38 * (1.0 - smoothstep(0.30, 0.92, lit)) + 0.32 * shadow;
  vec3 c3 = clay * mix(vec3(1.0), vec3(0.58, 0.42, 0.36), clamp(dark * 1.7, 0.0, 1.0));
  c3 *= 1.0 + 0.16 * smoothstep(0.86, 0.99, lit) * (1.0 - shadow);     // the light on the round
  c3 = mix(c3, clay * vec3(0.30, 0.19, 0.15), 0.85 * smoothstep(0.62, 0.95, depth));   // the channel
  vec3 pen3 = vec3(0.075, 0.042, 0.028);
  float mPx = ${to.toFixed(2)} * fw.x;                                   // metres to a pixel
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

  vec3 col = vColor * (1.0 + ${Ea.toFixed(3)} * drift(vWorld));

  if (abs(vMat - 1.0) < 0.5) {
    // The roof field, drawn as the target's pen draws a near roof: every curved tile a little barrel, lit on its round
    // and darker into the joints, its lower end a scalloped arc, and a fine pen line along that arc and up every joint
    // (the course lines the target inks one by one). Tile to tile the clay varies. Everything fades with the size of
    // a course on screen, so a far roof is a calm wash.
    vec2 t = vRuv / vec2(${to.toFixed(2)}, ${En.toFixed(2)});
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
      vec2 perM = 1.0 / vec2(${to.toFixed(2)}, ${En.toFixed(2)});
      vec3 V = normalize(vWorld - uEye);
      vec2 dir = vec2(dot(V, Eu), dot(V, Sv)) * perM / max(-dot(V, N), 0.2);   // tiles travelled per metre of depth
      vec3 sun = normalize(uSunDir);
      vec3 L = vec3(dot(sun, Eu), dot(sun, Sv), max(dot(sun, N), 0.25));
      vec3 base = vColor * (1.0 + ${Ea.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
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
    float t = vRuv.y / ${g0.toFixed(2)};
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

  col *= 1.0 - ${m0.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
}`;function To(e=lo(),t={}){const a=new Po({uniforms:e,vertexShader:b0,fragmentShader:x0,vertexColors:!0,side:Vo,transparent:!1,depthWrite:!0,depthTest:!0});return a.defines={},t.variants&&(a.defines.VARIANTS=""),t.hideNear&&(a.defines.HIDE_NEAR=""),a}const _a=19,Fa=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],w0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],M0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function Ko(e=0){const t=[],a=[],r=[],i=[];let n=0;const d=(m,h,c,y,u=1,g=null)=>{let p=w0(Fa(h,m),Fa(c,m)),[f,v,b]=g??[[0,0],[0,0],[0,0]];const z=M0(p,y)<0;z&&([h,c]=[c,h],[v,b]=[b,v],p=p.map(k=>-k));const M=Math.hypot(...p);if(M<1e-12)return;let[I,O,K]=Array.isArray(u)?u:[u,u,u];z&&([O,K]=[K,O]);for(const[k,T,C]of[[m,f,I],[h,v,O],[c,b,K]])t.push(k[0],k[1],k[2]),a.push(p[0]/M,p[1]/M,p[2]/M),r.push(C,C,C),i.push(T[0],T[1]);n++};return{tri:d,quad:(m,h,c,y,u,g=1,p=null)=>{d(m,h,c,u,g,p&&[p[0],p[1],p[2]]),d(m,c,y,u,g,p&&[p[0],p[2],p[3]])},finish:()=>{const m=new Ke,h=t.length/3;return m.setAttribute("position",new Nt(new Float32Array(t),3)),m.setAttribute("normal",new Nt(new Float32Array(a),3)),m.setAttribute("color",new Nt(new Float32Array(r),3)),m.setAttribute("height",new Nt(new Float32Array(h).fill(10),1)),m.setAttribute("mat",new Nt(new Float32Array(h).fill(e),1)),m.setAttribute("ruv",new Nt(new Float32Array(i),2)),m.userData.triangles=n,m},count:()=>n}}function eo(e,t,a,r,i,n){e.push(a[0],a[1],a[2],0,r[0],r[1],r[2],0,i[0],i[1],i[2],0,t[0],t[1],t[2],1,n.r,n.g,n.b)}function bo(e,t,a,r=256){let i=null;const n=new io;n.name=`piece-${a}`;const d=s=>{i&&(n.remove(i),i.dispose()),i=new is(e,t,s),i.instanceColor=new ls(new Float32Array(s*3),3),i.frustumCulled=!1,i.name=a,i.count=0,n.add(i)};return d(r),{object:n,get mesh(){return i},get count(){return i.count},triangles:()=>i.count*(e.userData.triangles??0),fill(s){let l=0;for(const y of s)l+=y.length/_a;l>i.instanceMatrix.count&&d(Math.ceil(l*1.3));const m=i.instanceMatrix.array,h=i.instanceColor.array;let c=0;for(const y of s)for(let u=0;u<y.length;u+=_a,c++){for(let g=0;g<16;g++)m[c*16+g]=y[u+g];h[c*3]=y[u+16],h[c*3+1]=y[u+17],h[c*3+2]=y[u+18]}i.count=l,i.visible=l>0,i.instanceMatrix.needsUpdate=!0,i.instanceColor.needsUpdate=!0},dispose(){i.dispose(),e.dispose()}}}const ln=.15,_n=.17,ps=(e,t)=>Array.from({length:t+1},(a,r)=>{const i=Math.PI*(1-r/t);return[Math.cos(i)*e,Math.sin(i)*e]});function k0(){const e=Ko($t.plaster),t=Gn+.004,a=-.1,r=.08,i=ps(1,4).map(([s,l])=>[s*to*.47,l*Gn-t]);for(let s=0;s<4;s++){const[l,m]=[i[s],i[s+1]],h=[(l[0]+m[0])/2,(l[1]+m[1])/2+t,0];e.quad([l[0],l[1],a],[m[0],m[1],a],[m[0],m[1],r],[l[0],l[1],r],h,1)}const n=[0,-t+.012,r];for(let s=0;s<4;s++)e.tri(n,[i[s][0],i[s][1],r],[i[s+1][0],i[s+1][1],r],[0,0,1],[.12,s===0?.3:.38,s===3?.3:.38]);const d=to/2;return e.quad([-d,-t,r+.01],[d,-t,r+.01],[d,-.004,-.06],[-d,-.004,-.06],[0,1,1],.6),e.finish()}function z0(){const e=Ko($t.cover),t=ps(1,4);for(let a=0;a<4;a++){const[r,i]=[t[a],t[a+1]],n=[(r[0]+i[0])/2,(r[1]+i[1])/2,0];e.quad([r[0],r[1],0],[i[0],i[1],0],[i[0],i[1],1],[r[0],r[1],1],n,1,[[0,0],[0,0],[0,Uo],[0,Uo]])}for(const[a,r]of[[0,-1],[1,1]])for(let i=1;i<4;i++)e.tri([t[0][0],t[0][1],a],[t[i][0],t[i][1],a],[t[i+1][0],t[i+1][1],a],[0,0,r],.9);return e.finish()}function A0(){const e=Ko($t.plaster),t=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],a=.06,r=.01;for(let i=0;i<t.length-1;i++){e.tri([0,0,a],[t[i][0],t[i][1],a],[t[i+1][0],t[i+1][1],a],[0,0,1],1);const n=[(t[i][0]+t[i+1][0])/2,(t[i][1]+t[i+1][1])/2-.12,0];e.quad([t[i][0],t[i][1],r],[t[i+1][0],t[i+1][1],r],[t[i+1][0],t[i+1][1],a],[t[i][0],t[i][1],a],n,.85)}return e.tri([t[0][0],0,r],[t[3][0],t[3][1],r],[t[6][0],0,r],[0,0,-1],.8),e.tri([t[1][0],t[1][1],r],[t[3][0],t[3][1],r],[t[5][0],t[5][1],r],[0,0,-1],.8),e.finish()}const Fo=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Io=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],cn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],dn=e=>{const t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function fn(e,t,a){const r=Fo(t,e),i=Math.hypot(...r)||1,n=[r[0]/i,r[1]/i,r[2]/i],d=Fo(a,e),s=cn(d,n),l=dn([d[0]-n[0]*s,d[1]-n[1]*s,d[2]-n[2]*s]);let m=Io(n,l);return m[1]<0&&(m=m.map(h=>-h)),{e:n,f:l,n:m,len:i,uv:h=>{const c=Fo(h,e);return[cn(c,n)-i/2,cn(c,l)]}}}const S0=e=>e<.5?0:2*Math.floor((e/2-.16)/to)+1;function E0(e,t,a,r,i,n=null,d=i){const s=fn(t,a,r),l=S0(s.len),m=s.f.map(p=>-p),h=s.n,c=Io(h,m),y=[0,1,0],u=dn([s.e[0],0,s.e[2]]);let g=Io(u,y);cn(g,m)<0&&(g=g.map(p=>-p));for(let p=-(l-1)/2;p<=(l-1)/2;p++){const f=s.len/2+p*to,v=[t[0]+s.e[0]*f,t[1]+s.e[1]*f,t[2]+s.e[2]*f];eo(e,v,c,h,m,i),n&&eo(n,[v[0]+h[0]*.02,v[1]+h[1]*.02,v[2]+h[2]*.02],Io(y,g),y,g,d)}return l}function _0(e,t,a,r,i=ln){const n=Math.hypot(...Fo(a,t));if(n<.3)return;const d=.8*i/n,s=Fo(a,t);t=[t[0]-s[0]*d,t[1]-s[1]*d,t[2]-s[2]*d],a=[a[0]+s[0]*d,a[1]+s[1]*d,a[2]+s[2]*d];const l=Fo(a,t);let m=Io([0,1,0],l);Math.hypot(...m)<1e-6&&(m=[1,0,0]),m=dn(m);const h=dn(Io(l,m)),c=.25*i;eo(e,[t[0]-h[0]*c,t[1]-h[1]*c,t[2]-h[2]*c],m.map(y=>y*i),h.map(y=>y*i),l,r)}function F0(){const e=Ko($t.timber),t=.5,a=[[[-t,-t,t],[t,-t,t],[t,t,t],[-t,t,t],[0,0,1],1],[[-t,-t,-t],[t,-t,-t],[t,t,-t],[-t,t,-t],[0,0,-1],1],[[t,-t,-t],[t,-t,t],[t,t,t],[t,t,-t],[1,0,0],1],[[-t,-t,-t],[-t,-t,t],[-t,t,t],[-t,t,-t],[-1,0,0],1],[[-t,t,-t],[t,t,-t],[t,t,t],[-t,t,t],[0,1,0],1.04],[[-t,-t,-t],[t,-t,-t],[t,-t,t],[-t,-t,t],[0,-1,0],.78]];for(const[r,i,n,d,s,l]of a)e.quad(r,i,n,d,s,l);return e.finish()}const pn=[0,1,0],ro=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],Qn=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function Fe(e,t,a,r,i,n,d,s,l){eo(e,t.at(a,r,i),ro(t.dir,n),ro(pn,d),ro(t.out,s),l)}function go(e,t,a,r,i,n){const d=t.at(a[0],a[1],a[2]),s=t.at(r[0],r[1],r[2]),l=[s[0]-d[0],s[1]-d[1],s[2]-d[2]],m=Math.hypot(...l);if(m<1e-6)return;let h=Qn(l,Math.abs(l[1])/m>.99?t.out:pn);const c=Math.hypot(...h)||1;h=ro(h,i/c);let y=Qn(h,l);const u=Math.hypot(...y)||1;y=ro(y,i/u),eo(e,[(d[0]+s[0])/2,(d[1]+s[1])/2,(d[2]+s[2])/2],l,y,h,n)}const De={w:.36,h:1.15,t:.04},Ia=[0,20,150,168];function I0(e,t,a,r,i,n,d,s){const l=d*Math.PI/180,m=-n*Math.cos(l),h=Math.sin(l),c=[a+n*i,.03],y=c[0]+m*De.w/2,u=c[1]+h*De.w/2,g=[t.dir[0]*m+t.out[0]*h,0,t.dir[2]*m+t.out[2]*h];let p=Qn(g,pn);p[0]*t.out[0]+p[2]*t.out[2]<0&&(p=ro(p,-1)),eo(e,t.at(y,r+De.h/2,u),ro(g,De.w),ro(pn,De.h),ro(p,De.t),s);const f=[];for(const b of[.22,.78]){const z=r+De.h*b,M=I=>{const O=t.at(c[0]+m*De.w*I,z,c[1]+h*De.w*I);return[O[0]+p[0]*.03,O[1],O[2]+p[2]*.03]};f.push([M(.08),M(.92)])}const v=b=>{const z=t.at(c[0]+m*De.w*.5,b,c[1]+h*De.w*.5);return[z[0]+p[0]*.03,z[1],z[2]+p[2]*.03]};return f.push([v(r+.04),v(r+De.h-.04)]),f}function T0(e,t,a,r,i,n,d,s,l){const h=i+.14,c=r-a,y=(a+r)/2,u=[],g=c>3.6,p=g?.13:.08,f=g?.12:.08,v=g?.085:.05;Fe(e,t,y,i+.14/2+.02,n/2,c,.1,n,s);const b=g?Math.max(5,Math.round(c/.9)+1):c>2.8?4:3;for(let k=0;k<b;k++)Fe(e,t,a+.12+(c-.24)*k/(b-1),i-.05,(n+.12)/2,.12,.14,n+.12,l);g&&Fe(e,t,y,i-.02,n+.02,c+.1,.2,.1,l);const z=n-.05,M=g?Math.max(3,Math.round(c/1.25)):0,I=g?Array.from({length:M+1},(k,T)=>a+.06+(c-.12)*T/M):c>2.6?[a+.05,y,r-.05]:[a+.05,r-.05];for(const k of I)Fe(e,t,k,h+d/2+(g?.06:0),z,p,d+(g?.12:0),p,s);for(const k of[a+.05,r-.05])Fe(e,t,k,h+d/2,.05,p,d,p,l);for(const[k,T]of[[h+d,f],[h+.12,g?.09:.06]]){Fe(e,t,y,k,z,c,T,g?.11:.08,s);for(const C of[a+.05,r-.05])Fe(e,t,C,k,n/2,.07,T,n,l)}const O=h+.15,K=h+d-.04;for(let k=0;k<I.length-1;k++){const[T,C]=[I[k]+p/2,I[k+1]-p/2];go(e,t,[T,O,z],[C,K,z],v,s),go(e,t,[T,K,z],[C,O,z],v,s),g||u.push([t.at(T,O,z+.04),t.at(C,K,z+.04)],[t.at(T,K,z+.04),t.at(C,O,z+.04)])}for(const k of[a+.05,r-.05])go(e,t,[k,O,.08],[k,K,z-.04],v,l),go(e,t,[k,K,.08],[k,O,z-.04],v,l);if(g){const k=I.filter((T,C)=>C===0||C===I.length-1||C%2===0);for(const T of k){const C=Math.min(Math.max(T,a+.25),r-.25);Fe(e,t,C,i-.55,.05,.16,.95,.1,l),go(e,t,[C,i-.92,.1],[C,i-.1,n*.78],.11,l),go(e,t,[C,i-.13,.08],[C,i-.13,n*.85],.1,l)}}else for(const k of[a+.3,r-.3])go(e,t,[k,i-.8,.04],[k,i-.1,n*.82],.1,l);return u}const Zn=1e-9,Ta=e=>{let t=0;for(let a=0;a<e.length;a++){const r=e[a],i=e[(a+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t};function P0(e){let t=e.map(s=>[s[0],s[1]]),a=e.map((s,l)=>l),r=e.map((s,l)=>l);if(Ta(t)<0){const s=t.length;t=t.slice().reverse(),a=t.map((l,m)=>(2*s-2-m)%s),r=r.slice().reverse()}const i=[],n=[{pts:t,src:a,vid:r}];let d=0;for(;n.length&&d++<40;){const s=n.pop(),l=s.pts.length;if(l<3)continue;let m=-1;for(let f=0;f<l&&m<0;f++){const v=s.pts[(f+l-1)%l],b=s.pts[f],z=s.pts[(f+1)%l],M=[b[0]-v[0],b[1]-v[1]],I=[z[0]-b[0],z[1]-b[1]],O=Math.hypot(...M)*Math.hypot(...I);O>Zn&&(M[0]*I[1]-M[1]*I[0])/O<-.1&&(m=f)}if(m<0||l<4){i.push(s);continue}const h=s.pts[m],c=s.pts[(m+l-1)%l],y=[h[0]-c[0],h[1]-c[1]];let u=null;for(let f=0;f<l;f++){if(f===m||f===(m+l-1)%l)continue;const v=s.pts[f],b=s.pts[(f+1)%l],z=[b[0]-v[0],b[1]-v[1]],M=y[0]*z[1]-y[1]*z[0];if(Math.abs(M)<Zn)continue;const I=((v[0]-h[0])*z[1]-(v[1]-h[1])*z[0])/M,O=((v[0]-h[0])*y[1]-(v[1]-h[1])*y[0])/M;I>1e-6&&O>=-1e-6&&O<=1+1e-6&&(!u||I<u.t)&&(u={t:I,m:f,s:O,at:[h[0]+y[0]*I,h[1]+y[1]*I]})}if(!u){i.push(s);continue}const g={pts:[],src:[],vid:[]},p={pts:[],src:[],vid:[]};for(let f=m;g.pts.push(s.pts[f]),g.src.push(s.src[f]),g.vid.push(s.vid[f]),f!==u.m;f=(f+1)%l);u.s<1-1e-6?(g.pts.push(u.at),g.src.push(-1),g.vid.push(-1)):g.src[g.src.length-1]=-1,u.s<1-1e-6&&(p.pts.push(u.at),p.src.push(s.src[u.m]),p.vid.push(-1));for(let f=(u.m+1)%l;f!==m;f=(f+1)%l)p.pts.push(s.pts[f]),p.src.push(s.src[f]),p.vid.push(s.vid[f]);p.pts.push(h),p.src.push(-1),p.vid.push(s.vid[m]),n.push(g,p)}return i.push(...n),i.filter(s=>s.pts.length>=3&&Math.abs(Ta(s.pts))>.02)}const Fn=(e,t,a)=>{const r=[],i=e.length;for(let n=0;n<i;n++){const d=e[n],s=e[(n+1)%i],l=t(d),m=t(s),h=l<=1e-9,c=m<=1e-9;if(h&&r.push(d),h!==c){const y=l/(l-m),u={x:d.x+(s.x-d.x)*y,z:d.z+(s.z-d.z)*y,label:h?a:d.label};r.push(u)}}return r};function R0(e,t,a=null,r=null){const i=e.length,n=e.map((u,g)=>{const p=e[(g+1)%i],f=Math.hypot(p[0]-u[0],p[1]-u[1])||1,v=(p[0]-u[0])/f,b=(p[1]-u[1])/f;return{a:u,nx:-b,nz:v,len:f}}),d=(u,g,p)=>(g-n[u].a[0])*n[u].nx+(p-n[u].a[1])*n[u].nz,s=u=>n[u].len<1?0:t[u].over||0;let l=e.map((u,g)=>{const p=(g+i-1)%i,f=s(p),v=s(g);if(a?.has(g))return{x:u[0],z:u[1],label:`P${g}`};const b=n[p].nx*n[g].nz-n[p].nz*n[g].nx;if(Math.abs(b)<.2){const k=Math.min(f,v),T=n[p].nx+n[g].nx,C=n[p].nz+n[g].nz,pt=Math.hypot(T,C)||1;return{x:u[0]-T/pt*k,z:u[1]-C/pt*k,label:`P${g}`}}const z=(-f*n[g].nz+v*n[p].nz)/b,M=(-v*n[p].nx+f*n[g].nx)/b,I=Math.hypot(z,M),O=1.5*Math.max(f,v,.01),K=I>O?O/I:1;return{x:u[0]+z*K,z:u[1]+M*K,label:`P${g}`}});for(let u=0;u<i;u++)s(u)>0||n[u].len<.05||(l=Fn(l,g=>-d(u,g.x,g.z),`P${u}`));for(const u of r??[])l=Fn(l,g=>-((g.x-u.a[0])*u.n[0]+(g.z-u.a[1])*u.n[1]),`P${u.edge}`);const m=[],h=new Map;for(let u=0;u<i;u++){if(!t[u].eave||n[u].len<.05)continue;const g=m.find(p=>n[u].nx*n[p].nx+n[u].nz*n[p].nz>.9995&&Math.abs(d(p,n[u].a[0],n[u].a[1]))<.05);if(g!==void 0){h.get(g).push(u);continue}m.push(u),h.set(u,[u])}const c=[];let y=0;for(const u of m){let g=l;for(const p of m)if(p!==u&&(g=Fn(g,f=>d(u,f.x,f.z)-d(p,f.x,f.z),`F${p}`),g.length<3))break;if(!(g.length<3)){g=g.map(p=>({...p,d:d(u,p.x,p.z)}));for(const p of g)y=Math.max(y,p.d);c.push({edge:u,group:h.get(u),ring:g})}}return{faces:c,maxD:y,dist:d,eaves:m}}function C0(e,t,a){const r=e.length,i=e[t],n=e[(t+1)%r];if(!a.eaves.length)return[{t:0,d:0},{t:1,d:0}];const d=m=>{const h=i[0]+(n[0]-i[0])*m,c=i[1]+(n[1]-i[1])*m;let y=1/0;for(const u of a.eaves)y=Math.min(y,a.dist(u,h,c));return Math.max(0,y)},s=[0,1],l=a.eaves.map(m=>[a.dist(m,i[0],i[1]),a.dist(m,n[0],n[1])]);for(let m=0;m<l.length;m++)for(let h=m+1;h<l.length;h++){const c=l[m][0]-l[h][0],y=l[m][1]-l[h][1];if(Math.abs(c-y)<Zn)continue;const u=c/(c-y);u>1e-4&&u<1-1e-4&&s.push(u)}return s.sort((m,h)=>m-h),s.filter((m,h)=>h===0||m-s[h-1]>1e-4).map(m=>({t:m,d:d(m)}))}const so=3.2,In=.45,L0=.2,W0=.25,Pa=Math.tan(15*Math.PI/180),N0=Math.tan(22*Math.PI/180),ea=1.5,q0=.5,O0=350,D0=["insula","domus","shop","warehouse"],Ra=.12,Ca=.9,So=1.4,Jo=2.7,H0=.1,La=1.3,$0=.45,ue=.04,Se=1,j0=3,We=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},No=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],B0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],U0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],se=(e,t,a)=>Math.max(t,Math.min(a,e)),Le=[0,1,0];function ms(e){const t=e.polygon.map(u=>[u[0],u[1]]);t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop();const a=t.length,r=new Set(e.shared??[]),i=t.reduce((u,g)=>u+g[0],0)/a,n=t.reduce((u,g)=>u+g[1],0)/a,d=e.front??[i,n],s=u=>{const g=t[u],p=t[(u+1)%a],f=p[0]-g[0],v=p[1]-g[1],b=f*f+v*v||1,z=se(((d[0]-g[0])*f+(d[1]-g[1])*v)/b,0,1);return Math.hypot(d[0]-(g[0]+z*f),d[1]-(g[1]+z*v))};let l=-1;for(let u=0;u<a;u++)!r.has(u)&&(l<0||s(u)<s(l))&&(l=u);l<0&&(l=0);let m=0;for(let u=0;u<a;u++)m+=t[u][0]*t[(u+1)%a][1]-t[(u+1)%a][0]*t[u][1];m=Math.abs(m)/2;const h=t[l],c=t[(l+1)%a],y=Math.hypot(c[0]-h[0],c[1]-h[1])||1;return{poly:t,n:a,street:l,cx:i,cz:n,area:m,width:y,depth:m/y}}function G0(e,t){if(Math.max(1,e.floors|0||2)>=3)return"insula";if(e.shops)return"shop";const r=((e.seed??1)>>>3)%10;return t.area>=150&&r<2?"warehouse":t.area>=95&&t.depth>=9?"domus":"shop"}function V0(e,t,a,r=We(e.seed??1),i={}){const n=i.detail?1:0,d=n===1&&i.eaves!==!1,s=We(((e.seed??1)>>>0^2654435769)>>>0),l=ms(e),{poly:m,n:h,street:c,cx:y,cz:u}=l,g=D0.includes(e.type)?e.type:G0(e,l),p=new Set(e.shared??[]),f=Math.max(1,e.floors|0||2),v=t-ea-(e.podium??0),b=Math.max(0,e.deep??0),z=v-b,M=t+f*so;e.front;const I=new At(r()<.125?Ma[Math.floor(r()*Ma.length)]:Do[Math.floor(r()*Do.length)]),O=new At(jo[Math.floor(r()*jo.length)]).multiplyScalar(.93+r()*.12),K=o=>({eave:o.clone().multiplyScalar(1.03),ridge:o.clone().multiplyScalar(.94)}),k=O.clone().multiplyScalar(.7),T=K(O),C=K(O.clone().multiplyScalar(.94+r()*.1)),pt=Pa+r()*(N0-Pa),N=new At(n0).multiplyScalar(.95+r()*.1),Q=(g==="warehouse"?r()<.6:g==="insula"&&r()<.15)&&!e.monument;e.monument&&I.set(Bo).lerp(new At(Do[0]),.4);const it=g==="warehouse"&&Q?N:I,ft=Q?N:I,St=it.clone().multiplyScalar(.76),_t=it.clone().multiplyScalar(.88),Et=ft.clone().multiplyScalar(.88),Ft=ft.clone().multiplyScalar(.74),Y=I.clone().multiplyScalar(1.05),dt=I.clone().multiplyScalar(.86),tt=new At(Ys),Rt=new At(Js),qt=new At(e0),ct=new At(o0),L=new At(Bo);new At(ta);const D=[],at=[],Mt=[],kt=[],xt=[],zt=[],nt=[],Vt=[],Bt=[],Ot=[],wt={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let ie=0,le=0,A=0,X=0,B=0,q=0;const Lt=We(((e.seed??1)>>>0^5370206)>>>0),te=We(((e.seed??1)>>>0^239589)>>>0),ce=We(((e.seed??1)>>>0^41953)>>>0),Zt=(o,x,w,R,H,W=0,P=$t.plaster,$=null)=>{let[E,J,st]=Array.isArray(H)?H:[H,H,H],[rt,F,U]=$??[null,null,null],_=B0(No(x,o),No(w,o));U0(_,R)<0&&([x,w]=[w,x],[J,st]=[st,J],[F,U]=[U,F],_=[-_[0],-_[1],-_[2]]);const ut=Math.hypot(..._);if(!(ut<1e-9)){_=_.map(Tt=>Tt/ut);for(const[Tt,Yt,ee]of[[o,E,rt],[x,J,F],[w,st,U]])D.push(Tt[0],Tt[1],Tt[2]),at.push(_[0],_[1],_[2]),Mt.push(Yt.r,Yt.g,Yt.b),kt.push(b>0&&Tt[1]<v-1e-4?Tt[1]-v:Math.max(0,Tt[1]-t)),xt.push(W),zt.push(P),nt.push(ee?ee[0]:0,ee?ee[1]:0);ie++}},vt=(o,x,w,R,H,W,P,$)=>{Zt(o,x,w,H,W,P,$),Zt(o,w,R,H,W,P,$)},fe=(o,x,w,R,H)=>{const W=fn(o,x,w);Zt(o,x,w,Le,[H.eave,H.eave,H.ridge],0,$t.roof,[W.uv(o),W.uv(x),W.uv(w)]),R&&Zt(o,w,R,Le,[H.eave,H.ridge,H.ridge],0,$t.roof,[W.uv(o),W.uv(w),W.uv(R)])},Wt=(o,x,w)=>{w&&Vt.push([o[0],o[1],o[2],x[0],x[1],x[2],w])},Qe=O.clone().multiplyScalar(1.06),Mo=(o,x,w,R,H=T)=>{!d||!R||E0(wt.eave,o,x,w,H.eave,R==="eave"&&g==="domus"&&!e.back&&!e.court?wt.antefix:null,Qe)},Te=(o,x,w,R,H=T)=>{if(!R)return;if(!d){Wt(o,x,R);return}Mo(o,x,w,R,H);const W=fn(o,x,w),P=W.f.map(st=>-st),$=W.n,E=[$[1]*P[2]-$[2]*P[1],$[2]*P[0]-$[0]*P[2],$[0]*P[1]-$[1]*P[0]],J=(st,rt,F,U)=>[st[0]+E[0]*rt+$[0]*F+P[0]*U,st[1]+E[1]*rt+$[1]*F+P[1]*U,st[2]+E[2]*rt+$[2]*F+P[2]*U];Wt(J(o,0,-.155,.085),J(x,0,-.155,.085),R)},Ze=O.clone().multiplyScalar(.99),je=(o,x,w=ln)=>{n&&_0(wt.imbrex,o,x,Ze,w)},ko=o=>{const x=m[o],w=m[(o+1)%h],R=Math.hypot(w[0]-x[0],w[1]-x[1]),H=(w[0]-x[0])/(R||1),W=(w[1]-x[1])/(R||1);let P=W,$=-H;return(y-(x[0]+w[0])/2)*P+(u-(x[1]+w[1])/2)*$>0&&(P=-P,$=-$),{len:R,out:[P,0,$],dir:[H,0,W],sh:a?.[o]??0,at:(J,st,rt=0)=>[x[0]+H*J+P*rt,st,x[1]+W*J+$*rt]}},Jt=(o,x,w,R,H,W,P=0,$=o.sh,E=$t.plaster)=>vt(o.at(x,R,P),o.at(w,R,P),o.at(w,H,P),o.at(x,H,P),o.out,W,$,E),S=(o,x,w,R,H,W,P=ue,$=$t.window)=>{const E=o.at(x,R,P),J=o.at(w,R,P),st=o.at(w,H,P),rt=o.at(x,H,P);Zt(E,J,st,o.out,W,o.sh,$,[[0,0],[1,0],[1,1]]),Zt(E,st,rt,o.out,W,o.sh,$,[[0,0],[1,1],[0,1]])},G=o=>{const x=M-.05;if(!n){Jt(o,0,o.len,M-Se,x,St,0,o.sh,$t.band);return}Jt(o,0,o.len,M-Se,M-Se*.55,_t,0,o.sh,$t.band),Jt(o,0,o.len,M-Se*.55,x,St,0,o.sh,$t.band)},V=(o,x,w,R,H,W,P)=>{const $=[...new Set([R,H,...P.flatMap(_=>[_.y0,_.y1])])].filter(_=>_>=R&&_<=H).sort((_,ut)=>_-ut);let E=null;for(let _=0;_<$.length-1;_++){const ut=$[_],Tt=$[_+1];if(Tt-ut<1e-6)continue;const Yt=P.filter(gt=>gt.y0<=ut+1e-6&&gt.y1>=Tt-1e-6).sort((gt,ot)=>gt.s0-ot.s0);if(!Yt.length){E??=ut;continue}E!==null&&(Jt(o,x,w,E,ut,W),E=null);let ee=x;for(const gt of Yt)gt.s0>ee+1e-4&&Jt(o,ee,gt.s0,ut,Tt,W),ee=Math.max(ee,gt.s1);ee<w-1e-4&&Jt(o,ee,w,ut,Tt,W)}E!==null&&Jt(o,x,w,E,H,W);const J=W.clone().multiplyScalar(.9),st=W.clone().multiplyScalar(.78),rt=W.clone().multiplyScalar(1.02),F=o.dir,U=[-F[0],0,-F[2]];for(const _ of P){const ut=-_.depth;_.bare?S(o,_.s0,_.s1,_.y0,_.y1,_.back,ut):Jt(o,_.s0,_.s1,_.y0,_.y1,_.back,ut,1,$t.opening),vt(o.at(_.s0,_.y0),o.at(_.s0,_.y0,ut),o.at(_.s0,_.y1,ut),o.at(_.s0,_.y1),F,J,o.sh),vt(o.at(_.s1,_.y0),o.at(_.s1,_.y0,ut),o.at(_.s1,_.y1,ut),o.at(_.s1,_.y1),U,J,o.sh),vt(o.at(_.s0,_.y1),o.at(_.s1,_.y1),o.at(_.s1,_.y1,ut),o.at(_.s0,_.y1,ut),[0,-1,0],st,1),vt(o.at(_.s0,_.y0),o.at(_.s1,_.y0),o.at(_.s1,_.y0,ut),o.at(_.s0,_.y0,ut),Le,rt,o.sh);const Tt=[o.at(_.s0,_.y0,.02),o.at(_.s1,_.y0,.02),o.at(_.s1,_.y1,.02),o.at(_.s0,_.y1,.02)];for(let Yt=0;Yt<4;Yt++)Wt(Tt[Yt],Tt[(Yt+1)%4],_.bare?"fine":"frame");_.frame&&(Jt(o,_.s0-.12,_.s0,_.y0,_.y1,yt,.012),Jt(o,_.s1,_.s1+.12,_.y0,_.y1,yt,.012),Jt(o,_.s0-.12-.05,_.s1+.12+.05,_.y1,_.y1+.16,yt,.012),Wt(o.at(_.s0-.12-.05,_.y1+.16,.012+.01),o.at(_.s1+.12+.05,_.y1+.16,.012+.01),"frame"))}},ht=(o,x,w,R,H,W,P=.95)=>{const $=se(Math.floor(o.len/Jo),1,6),E=se(W,2,o.len-1),J=se(o.len/$*(R+.5),E/2+.3,o.len-E/2-.3),st=J-E/2,rt=J+E/2,F=t+H*so+.25,U=.14,_=.95;if(x.push({s0:J-.5,s1:J+.5,y0:F+U,y1:Math.min(F+U+2,M-Se),depth:.25,back:tt}),n){for(const[ut,Tt]of T0(wt.box,o,st,rt,F,P,_,qt,ct))Wt(ut,Tt,"fine");Wt(o.at(st,F+U+_+.04,P),o.at(rt,F+U+_+.04,P),"side"),Wt(o.at(st,F-.02,P+.02),o.at(rt,F-.02,P+.02),"side")}else{Jt(o,J-.5,J+.5,F+U,F+U+2,tt,ue,1,$t.opening),vt(o.at(st,F+U,0),o.at(rt,F+U,0),o.at(rt,F+U,P),o.at(st,F+U,P),Le,qt,0,$t.timber),vt(o.at(st,F,0),o.at(rt,F,0),o.at(rt,F,P),o.at(st,F,P),[0,-1,0],ct,1,$t.timber),Jt(o,st,rt,F,F+U+_,qt,P);for(const ut of[st,rt]){const Tt=ut===st?[-1,1]:[1,-1],Yt=No(o.at(Tt[0],0,0),o.at(0,0,0));vt(o.at(ut,F,0),o.at(ut,F,P),o.at(ut,F+U+_,P),o.at(ut,F+U+_,0),Yt,ct,o.sh,$t.timber),Zt(o.at(ut+Tt[1]*.25,F,0),o.at(ut+Tt[1]*.25,F,P*.9),o.at(ut+Tt[1]*.25,F-.75,0),Yt,ct,1,$t.timber)}Wt(o.at(st,F+U+_,P),o.at(rt,F+U+_,P),"corner"),Wt(o.at(st,F,P),o.at(rt,F,P),"corner"),Wt(o.at(st,F,P),o.at(st,F+U+_,P),"corner"),Wt(o.at(rt,F,P),o.at(rt,F+U+_,P),"corner")}w.push({f:H,k:R}),Ot.includes("balcony")||Ot.push("balcony")},et=Ca/2,j=(o,x,w,R=[],H=1,W=!1)=>{const P=se(Math.floor(o.len/Jo),1,6),$=o.len/P;let E=0;for(let J=H;J<f;J++)for(let st=0;st<P&&E<x;st++){if(w&&[].concat(w).some(gt=>gt.f===J&&gt.k===st)||r()<H0)continue;const rt=se($*(st+.5)+(r()-.5)*.3,et+.6,Math.max(et+.6,o.len-et-.6)),F=t+J*so+.8,U=s()<$0,_=s()<.6,ut=s()<.5?-1:1,Tt=[Ia[Math.floor(s()*4)],Ia[Math.floor(s()*4)]],Yt=U?_?[[-1,Tt[0]],[1,Tt[1]]]:[[ut,Tt[0]]]:[];if(rt-et>.3&&rt+et<o.len-.3&&!R.some(gt=>gt.s0<rt+et+.1&&gt.s1>rt-et-.1&&gt.y0<F+So&&gt.y1>F))if(E++,le++,A+=Yt.length,n){const gt=!W||d;if(R.push({s0:rt-et,s1:rt+et,y0:F,y1:F+So,depth:Ra,back:Rt,bare:!gt,frame:gt}),W||(Fe(wt.box,o,rt,F-.04,.05,Ca+.2,.08,.14,Z),B++),gt&&!Yt.length){const ot=-Ra+.015;for(const Ut of[-.5,0,.5])Wt(o.at(rt+Ut*et,F,ot),o.at(rt+Ut*et,F+So,ot),"fine")}for(const[ot,Ut]of gt?Yt:[]){q++;for(const[Gt,ne]of I0(wt.box,o,rt,F,et,ot,Ut,o.sh>.5?ct:qt))Wt(Gt,ne,"fine")}}else{S(o,rt-et,rt+et,F,F+So,Rt);for(const[gt,ot]of W?[]:Yt)ot>=90?Jt(o,rt+gt*(et+.04)+Math.min(0,gt)*.32,rt+gt*(et+.04)+Math.max(0,gt)*.32,F-.03,F+So+.03,qt,ue,o.sh,$t.timber):Jt(o,rt+Math.min(0,gt)*et,rt+Math.max(0,gt)*et,F,F+So,qt,ue*1.5,o.sh,$t.timber)}}return P},Z=L.clone().lerp(I,.35).multiplyScalar(1.1),yt=L.clone().lerp(I,.5).multiplyScalar(1.07),lt=L.clone().multiplyScalar(1.02),It=new At(t0),jt=It.clone().multiplyScalar(1.12),Ct=It.clone().multiplyScalar(1.2),mt=new At(1,1,1),Pt={amphora:new At(1.12,2.15,3.3),dolium:new At(1.36,2.95,4.3),bowl:new At(1.39,3.3,5)},Kt=(o,x,w,R,H,W)=>{const P=Lt()*Math.PI*2,$=Math.cos(P)*W,E=Math.sin(P)*W;eo(wt[o],x.at(w,R,H),[$,0,E],[0,W,0],[-E,0,$],te()<.7?Pt[o]:mt)},Dt=o=>{const x=g==="insula"||g==="shop",w=Math.min(t+(g==="warehouse"?3:x?2.75:2.5),M-Se-.05),R=[],H=(g==="warehouse"||x&&r()<.22)&&w+.45<=Math.min(t+so,M-Se)?.45:0;if(x){const E=o.len<3.4?1:se(Math.floor((o.len-.5)/3.5),1,4),J=o.len/E,st=e.shops?.92:g==="shop"?.6:.7;let rt=!1;for(let F=0;F<E;F++){const U=r()<st||F===E-1&&!rt,_=se(Math.min(3,J-.8)*(.9+r()*.1),1.1,3);if(!U||_>o.len-.5)continue;rt=!0;const ut=J*(F+.5);R.push({s0:ut-_/2,s1:ut+_/2,kind:"taberna"})}}else if(g==="domus"){const E=Math.min(1.6,o.len-1);E>.8&&(e.shops&&o.len>=9.5&&R.push({s0:o.len*.2-1.3,s1:o.len*.2+1.3,kind:"taberna"}),R.push({s0:o.len/2-E/2,s1:o.len/2+E/2,kind:"door"}),e.shops&&o.len>=9.5&&R.push({s0:o.len*.8-1.3,s1:o.len*.8+1.3,kind:"taberna"}))}else{const E=Math.min(2.8,o.len-1.2),J=o.len>=14?[.28,.72]:[.5];if(E>1)for(const st of J)R.push({s0:o.len*st-E/2,s1:o.len*st+E/2,kind:"gate"})}Jt(o,0,o.len,z,t,ft);let W=0;for(const E of R){E.s0>W+.01&&Jt(o,W,E.s0,t,w,ft),W=E.s1;const J=n===1&&E.kind==="taberna",st=J?La:q0;if(Jt(o,E.s0,E.s1,t,w,J?It:tt,-st,1,$t.opening),vt(o.at(E.s0,t),o.at(E.s0,t,-st),o.at(E.s0,w,-st),o.at(E.s0,w),o.at(1,0,0).map((F,U)=>F-o.at(0,0,0)[U]),J?jt:Et,J?.7:o.sh,J?$t.opening:$t.plaster),vt(o.at(E.s1,t),o.at(E.s1,t,-st),o.at(E.s1,w,-st),o.at(E.s1,w),o.at(0,0,0).map((F,U)=>F-o.at(1,0,0)[U]),J?jt:Et,J?.7:o.sh,J?$t.opening:$t.plaster),vt(o.at(E.s0,w),o.at(E.s1,w),o.at(E.s1,w,-st),o.at(E.s0,w,-st),[0,-1,0],Ft,1),J){vt(o.at(E.s0,t+.03),o.at(E.s1,t+.03),o.at(E.s1,t+.03,-st),o.at(E.s0,t+.03,-st),Le,Ct,.5);const F=(E.s0+E.s1)/2,U=E.s1-E.s0;if(!H){for(const gt of[E.s0-.11,E.s1+.11])Fe(wt.box,o,gt,(t+w)/2,.03,.22,w-t,.1,lt);Fe(wt.box,o,F,w+.13,.03,U+.44,.26,.12,lt),X+=3;for(const gt of[E.s0-.22,E.s1+.22])Wt(o.at(gt,t,.09),o.at(gt,w+.26,.09),"frame");Wt(o.at(E.s0-.22,w+.26,.1),o.at(E.s1+.22,w+.26,.1),"frame");for(const gt of[E.s0,E.s1])Wt(o.at(gt,t,.02),o.at(gt,w,.02),"frame")}const _=Lt()<.5?-1:1,ut=Lt()<(e.shops?.92:.6),Tt=Math.min(1.7,U*.55),Yt=F+_*(U/2-Tt/2-.25),ee=-.45;if(ut&&U>=1.8){Fe(wt.box,o,Yt,t+.86,ee,Tt,.07,.62,qt);for(const gt of[-1,1])Fe(wt.box,o,Yt+gt*(Tt/2-.12),t+.43,ee,.08,.8,.5,ct);if(X+=3,Wt(o.at(Yt-Tt/2,t+.9,ee+.32),o.at(Yt+Tt/2,t+.9,ee+.32),"fine"),d){const gt=1+Math.floor(Lt()*2);for(let ot=0;ot<gt;ot++)Kt("bowl",o,Yt+(ot-(gt-1)/2)*.55,t+.9,ee,1.25+Lt()*.3)}}if(d&&U>=1.8&&te()<.75){const gt=t+1.45,ot=-La+.2,Ut=U-.4;Fe(wt.box,o,F,gt,ot,Ut,.06,.34,ct),X++,Wt(o.at(F-Ut/2,gt+.03,ot+.18),o.at(F+Ut/2,gt+.03,ot+.18),"fine");const Gt=Math.max(2,Math.floor(Ut/.5));for(let ne=0;ne<Gt;ne++)te()<.75&&Kt(te()<.5?"bowl":"amphora",o,F-Ut/2+(ne+.5)*(Ut/Gt),gt+.03,ot,te()<.5?1.2:.55)}if(d){const gt=F-_*(U/2-.4),ot=1+Math.floor(Lt()*2.6);for(let Ut=0;Ut<ot;Ut++){const Gt=Ut===0&&Lt()<.35;Kt(Gt?"dolium":"amphora",o,gt+_*Ut*(Gt?.7:.42),t+.03,-.2-.3*Lt(),Gt?.85:1.1+Lt()*.15)}}}if(H&&E.kind!=="door"){const F=(E.s1-E.s0)*.24,U=[o.at(E.s0,w,ue),o.at(E.s0+F,w+H,ue),o.at(E.s1-F,w+H,ue),o.at(E.s1,w,ue)];vt(U[0],U[3],U[2],U[1],o.out,tt,1);for(let _=0;_<3;_++)Wt(U[_],U[_+1],"corner")}else Wt(o.at(E.s0,w,.02),o.at(E.s1,w,.02),"corner");Bt.push({center:o.at((E.s0+E.s1)/2,(t+w)/2),normal:o.out,width:E.s1-E.s0,kind:E.kind});const rt=E.kind==="taberna"&&r()<(e.shops?.28:.12)?Sa[Math.floor(r()*Sa.length)]:null;if(rt&&ce()<.35){const F=new At(rt),U=w+H+.3;vt(o.at(E.s0-.1,U,.02),o.at(E.s1+.1,U,.02),o.at(E.s1+.1,U-.6,.8),o.at(E.s0-.1,U-.6,.8),Le,F,0,$t.plaster),Wt(o.at(E.s0-.1,U-.6,.8),o.at(E.s1+.1,U-.6,.8),"side");for(const _ of[E.s0-.1,E.s1+.1])Wt(o.at(_,U,.02),o.at(_,U-.6,.8),"fine");Ot.includes("awning")||Ot.push("awning")}}W<o.len-.01&&Jt(o,W,o.len,t,w,ft);const P=M-Se,$=w;if(x&&f>=2){const E=t+so+.05;Jt(o,0,o.len,$,E,ft),Jt(o,0,o.len,E,E+.2,Y,.1),vt(o.at(0,E+.2),o.at(o.len,E+.2),o.at(o.len,E+.2,.1),o.at(0,E+.2,.1),Le,Y,0),vt(o.at(0,E),o.at(o.len,E),o.at(o.len,E,.1),o.at(0,E,.1),[0,-1,0],Y.clone().multiplyScalar(.8),1),Jt(o,0,o.len,E-.16,E,dt,ue*.5,1),Wt(o.at(0,E+.2,.11),o.at(o.len,E+.2,.11),n?"fine":"ridge"),Wt(o.at(0,E-.01,.11),o.at(o.len,E-.01,.11),"side"),Ot.push("course")}else Jt(o,0,o.len,$,P,it===ft?ft:it);if(G(o),x){const E=[],J=t+so+.05,st=[],rt=(F,U,_,ut=.95)=>ht(o,E,st,F,U,_,ut);if(g==="insula"&&o.len>=4.5){const F=We(((e.seed??1)>>>0^762304)>>>0),U=r()<(e.shops?.5:.34),_=e.shops&&F()<.6,ut=se(Math.floor(o.len/Jo),1,6);let Tt=0,Yt=1;const ee=e.balcony==="big";if(ee&&rt(Math.floor((ut-1)/2),f>=4?2:1,Math.min(5,o.len-1.2),1.3),U||_){const gt=U?r:F;Tt=Math.floor(gt()*ut),Yt=f>=4&&gt()<.4?2:1;const ot=2.2+gt()*1.2;ee||rt(Tt,Yt,ot)}if((U||_)&&e.shops&&f>=3&&ut>=4&&F()<.65){const gt=(Tt+2+Math.floor(F()*(ut-3)))%ut,ot=Yt===1?2:1,Ut=2+F()*.8;!ee&&Math.abs(gt-Tt)>=2&&rt(gt,ot,Ut)}}j(o,24,st,E),f>=2&&V(o,0,o.len,J,P,I,n?E:[])}else if(g==="domus"){if(f>=2)for(const E of o.len>8?[.25,.75]:[.3])S(o,o.len*E-.28,o.len*E+.28,M-2,M-1.35,Rt)}else if(f>=2){const E=se(Math.floor(o.len/2.6),1,6);for(let J=0;J<E;J++)S(o,o.len/E*(J+.5)-.14,o.len/E*(J+.5)+.14,M-1.75,M-.9,Rt)}};let oe=0;for(let o=0;o<h;o++){const x=m[o],w=m[(o+1)%h];oe+=x[0]*w[1]-w[0]*x[1]}const Ee=n?[]:null,Pe=(o,x,w)=>{if(!Ee)return;let R=o?o.out[0]:0,H=o?o.out[2]:0;if(o){const W=(w[1]-x[1])*Math.sign(oe),P=-(w[0]-x[0])*Math.sign(oe);W*R+P*H<=0&&(R=0,H=0)}Ee.push(wt.box.length,wt.amphora.length,wt.dolium.length,wt.bowl.length,Vt.length,R,H,x?x[0]:0,x?x[1]:0)};let Xe=-1;if(e.balcony==="big"&&e.balcony_at&&g==="insula"){let o=1/0;for(let x=0;x<h;x++){if(x===c)continue;const w=m[x],R=m[(x+1)%h];if(Math.hypot(R[0]-w[0],R[1]-w[1])<5)continue;const W=Math.hypot((w[0]+R[0])/2-e.balcony_at[0],(w[1]+R[1])/2-e.balcony_at[1]);W<o&&(o=W,Xe=x)}}const Ro=(o,x,w,R)=>{const H=se(Math.floor(o.len/Jo),1,6),W=Math.min(f-1,Math.max(R+1,f>=4?2:1));W>=1&&W>R&&ht(o,x,w,Math.floor((H-1)/2),W,Math.min(5,o.len-1.2),1.3)};for(let o=0;o<h;o++){const x=ko(o);if(Pe(x.len<.05?null:x,m[o],m[(o+1)%h]),x.len<.05)continue;if(p.has(o)){const W=e.lower?.[o];if(W===void 0||!(W<f)||g==="warehouse"||!n){Jt(x,0,x.len,z,M,it,0,0);continue}const P=t+W*so;Jt(x,0,x.len,z,P,it,0,0),G(x);const $=[],E=[];o===Xe&&Ro(x,$,E,W),x.len>=3&&g!=="domus"&&j(x,8,E,$,Math.max(1,W),o!==Xe),$.length?V(x,0,x.len,P,M-Se,it,$):Jt(x,0,x.len,P,M-Se,it),Wt(x.at(0,P+.02,.02),x.at(x.len,P+.02,.02),"side");continue}if(o===c&&x.len>2.2&&!e.monument){Dt(x);continue}G(x);const w=[],R=le,H=[];if(o===Xe&&Ro(x,w,H,0),g==="insula"&&x.len>=3?j(x,10,H,w,1,o!==Xe):g==="shop"&&x.len>=3&&f>=2?j(x,4,null,w,1,!0):g==="domus"&&x.len>=5&&f>=2&&x.len<40&&j(x,se(Math.floor(x.len/4),2,5),null,w,1,!0),n&&w.length?(Jt(x,0,x.len,z,t+so,it),V(x,0,x.len,t+so,M-Se,it,w)):Jt(x,0,x.len,z,M-Se,it),g!=="insula"){if(e.monument&&x.len>=6){const W=se(Math.floor(x.len/5.5),1,60),P=M-t>13?[.32,.68]:[.5];for(const $ of P){const E=t+(M-Se-t)*$-1.8,J=E+3.4;for(let st=0;st<W;st++){const rt=x.len/W*(st+.5);if(Jt(x,rt-.9,rt+.9,E,J,tt,ue,x.sh,$t.opening),n)for(const[F,U]of[[[rt-.9,E],[rt-.9,J]],[[rt+.9,E],[rt+.9,J]],[[rt-.9,J],[rt,J+.5]],[[rt,J+.5],[rt+.9,J]]])Wt(x.at(F[0],F[1],ue+.01),x.at(U[0],U[1],ue+.01),"frame");else Zt(x.at(rt-.9,J,ue),x.at(rt+.9,J,ue),x.at(rt,J+.6,ue),x.out,tt,1,$t.opening)}}}else if(g==="warehouse"&&x.len>=5){const W=se(Math.floor(x.len/3.2),1,4);for(let P=0;P<W;P++)S(x,x.len/W*(P+.5)-.14,x.len/W*(P+.5)+.14,M-1.75,M-.9,Rt)}else if(le===R&&x.len>=3){const W=se(Math.floor(x.len/3.6),1,8),P=M-Se-.25;for(let $=0;$<W;$++){const E=x.len/W*($+.5);if(!(x.len>=7&&Math.abs(E-x.len/2)<1.2)&&(S(x,E-.26,E+.26,P-.62,P,Rt),n))for(const[J,st]of[[[E-.26,P-.62],[E+.26,P-.62]],[[E-.26,P],[E+.26,P]]])Wt(x.at(J[0],J[1],ue+.01),x.at(st[0],st[1],ue+.01),"fine")}if(x.len>=7){const $=Math.min(2.1,P-.8-t);if($>1.6&&(Jt(x,x.len/2-.55,x.len/2+.55,t,t+$,tt,ue,x.sh,$t.opening),n)){const E=[x.at(x.len/2-.55,t,ue+.01),x.at(x.len/2-.55,t+$,ue+.01),x.at(x.len/2+.55,t+$,ue+.01),x.at(x.len/2+.55,t,ue+.01)];for(let J=0;J<3;J++)Wt(E[J],E[J+1],"frame")}}}}}Pe(null,null,null);const oo=m[c],uo=m[(c+1)%h],po=Math.hypot(uo[0]-oo[0],uo[1]-oo[1]);if(po<.05)return ua();const Ne=[(uo[0]-oo[0])/po,(uo[1]-oo[1])/po];let Re=[-Ne[1],Ne[0]];(y-oo[0])*Re[0]+(u-oo[1])*Re[1]<0&&(Re=[-Re[0],-Re[1]]);let Be=1/0,Ue=-1/0,be=1/0,Me=-1/0;for(const o of m){const x=o[0]*Ne[0]+o[1]*Ne[1],w=o[0]*Re[0]+o[1]*Re[1];Be=Math.min(Be,x),Ue=Math.max(Ue,x),be=Math.min(be,w),Me=Math.max(Me,w)}let Ht=(o,x,w)=>[o*Ne[0]+x*Re[0],w,o*Ne[1]+x*Re[1]],qe=Ue-Be,_e=Me-be;const ws=new Set(e.tight??[]),yn=new Set(e.pins??[]),Ms=new Set,zo=m.map((o,x)=>{const w=m[(x+1)%h],R=Math.hypot(w[0]-o[0],w[1]-o[1])||1,H=Math.abs(((w[0]-o[0])*Ne[0]+(w[1]-o[1])*Ne[1])/R);return{exp:p.has(x)?!1:x===c?"eave":"side",kind:x===c?"street":H>.7?"back":"side",tight:ws.has(x),len:R}}),vn=o=>Math.hypot(m[(o+1)%h][0]-m[o][0],m[(o+1)%h][1]-m[o][1]);let co=h===4?[0,1,2,3]:null;if(h===5){const o=[0,1,2,3,4].filter(x=>vn(x)<1.2);if(o.length===1){const x=o[0],w=H=>{const W=m[(H+4)%5],P=m[H],$=m[(H+1)%5];return Math.abs((P[0]-W[0])*($[1]-W[1])-(P[1]-W[1])*($[0]-W[0]))/2},R=w(x)<=w((x+1)%5)?x:(x+1)%5;w(R)<.6&&(co=[0,1,2,3,4].filter(H=>H!==R))}}const fo=co?co.map(o=>m[o]):null,bn=co?co.map((o,x)=>{const w=co[(x+1)%4];let R=o,H=-1;for(let W=o;W!==w;W=(W+1)%h)vn(W)>H&&(H=vn(W),R=W);return R}):null,ra=o=>{const x=fo[(o+3)%4],w=fo[o],R=fo[(o+1)%4];return(w[0]-x[0])*(R[1]-w[1])-(w[1]-x[1])*(R[0]-w[0])},ks=o=>{const x=fo[(o+3)%4],w=fo[o],R=fo[(o+1)%4],H=Math.hypot(w[0]-x[0],w[1]-x[1])*Math.hypot(R[0]-w[0],R[1]-w[1])||1;return Math.abs(((w[0]-x[0])*(R[0]-w[0])+(w[1]-x[1])*(R[1]-w[1]))/H)<.21},xn=bn?bn.indexOf(c):-1,ia=!!fo&&xn>=0&&[0,1,2,3].every(o=>ra(o)*ra(0)>1e-6&&ks(o));let Ge={ua:!1,ub:!1,va:zo[c].exp,vb:!1};if(ia){const o=[0,1,2,3].map(R=>fo[(xn+R)%4]),x=(R,H)=>Math.hypot(H[0]-R[0],H[1]-R[1]);qe=(x(o[0],o[1])+x(o[3],o[2]))/2,_e=(x(o[0],o[3])+x(o[1],o[2]))/2,Be=0,Ue=qe,be=0,Me=_e,Ht=(R,H,W)=>{const P=R/qe,$=H/_e;return[(1-P)*(1-$)*o[0][0]+P*(1-$)*o[1][0]+P*$*o[2][0]+(1-P)*$*o[3][0],W,(1-P)*(1-$)*o[0][1]+P*(1-$)*o[1][1]+P*$*o[2][1]+(1-P)*$*o[3][1]]};const w=R=>{const H=(xn+R)%4,W=bn[H];return zo[W].tight||yn.has(co[H])||yn.has(co[(H+1)%4])?!1:zo[W].exp};Ge={va:w(0),ub:w(1),vb:w(2),ua:w(3)}}const Co=o=>o?In:0,la={ua:[-Ne[0],0,-Ne[1]],ub:[Ne[0],0,Ne[1]],va:[-Re[0],0,-Re[1]],vb:[Re[0],0,Re[1]]},ca=(o,x,w,R)=>{const H=F=>x.some(U=>U.kind===F);R==="cross"&&x.filter(F=>F.kind==="side").length<2&&(R="gable"),R==="gable"&&!H("back")&&(R=x.some(F=>F.kind==="side"&&F.exp)?"hip":"lean"),(R==="gable"||R==="cross")&&o.some((U,_)=>{const ut=x[_],Tt=o[(_+1)%o.length];return(R==="cross"?ut.kind!=="side":ut.kind==="side")&&Math.hypot(Tt[0]-U[0],Tt[1]-U[1])>(R==="cross"?7:5.5)})&&(R="hip");const W=F=>R==="cross"?F.kind==="side":F.kind==="street"||R!=="lean"&&F.kind==="back"||R==="hip"&&F.kind==="side"&&(!!F.exp||F.len>8),P=o===m?yn:Ms,$=o.length,E=Math.sign(o.reduce((F,U,_)=>F+U[0]*o[(_+1)%$][1]-o[(_+1)%$][0]*U[1],0))||1,J=F=>{const U=o[F],_=o[(F+1)%$],ut=Math.hypot(_[0]-U[0],_[1]-U[1]);return ut>=.05&&(!x[F].exp||x[F].tight)?{a:U,n:[-(_[1]-U[1])/ut*E,(_[0]-U[0])/ut*E]}:null},st=F=>{const U=o[(F+$-1)%$],_=o[F],ut=o[(F+1)%$];return((_[0]-U[0])*(ut[1]-_[1])-(_[1]-U[1])*(ut[0]-_[0]))*E>-1e-9},rt=F=>o.findIndex(U=>Math.abs(U[0]-F[0])<.001&&Math.abs(U[1]-F[1])<.001);for(const F of P0(o)){const U=F.src.map(ot=>ot<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:W(x[ot]),over:!x[ot].exp||x[ot].tight?W0:W(x[ot])?In:L0,exp:x[ot].exp});if(!U.some(ot=>ot.eave)){let ot=-1,Ut=0;F.pts.forEach((Gt,ne)=>{const Ce=F.pts[(ne+1)%F.pts.length],re=Math.hypot(Ce[0]-Gt[0],Ce[1]-Gt[1]);!U[ne].cut&&re>Ut&&(Ut=re,ot=ne)}),ot<0&&(ot=0),U[ot].eave=!0,U[ot].over=U[ot].exp&&!(F.src[ot]>=0&&x[F.src[ot]].tight)?In:0}const _=new Set,ut=[];F.pts.forEach((ot,Ut)=>{const Gt=rt(ot);if(!(Gt<0)&&(P.has(Gt)&&_.add(Ut),!!st(Gt)))for(const ne of[(Gt+$-1)%$,Gt]){const Ce=J(ne);Ce&&!F.src.includes(ne)&&ut.push({...Ce,edge:F.pts.length})}}),U.push({eave:!1,over:0,exp:!1,cut:!0});const Tt=R0(F.pts,U,_.size?_:null,ut),ee=Tt.eaves.length===1?Math.min(pt*.85,2.4/Math.max(Tt.maxD,.1)):Math.min(pt,j0/Math.max(Tt.maxD,.1)),gt=ot=>[ot.x,w+ee*ot.d,ot.z];Tt.faces.forEach((ot,Ut)=>{const Gt=Ut%2?C:T,ne=ot.ring.length,Ce=ot.ring.reduce((Xt,ge)=>ge.d>Xt.d?ge:Xt,ot.ring[0]),re=gt(Ce),bt=Xt=>Xt[0]==="P"&&ot.group.includes(+Xt.slice(1));let Qt=null,ae=0;for(let Xt=0;Xt<ne;Xt++){const ge=ot.ring[Xt],ho=ot.ring[(Xt+1)%ne],he=Math.hypot(ho.x-ge.x,ho.z-ge.z);bt(ge.label)&&he>ae&&(ae=he,Qt=[gt(ge),gt(ho)])}if(!Qt){const Xt=F.pts[ot.edge],ge=F.pts[(ot.edge+1)%F.pts.length];Qt=[[Xt[0],w,Xt[1]],[ge[0],w,ge[1]]]}const me=fn(Qt[0],Qt[1],re),ve=Math.max(Ce.d,.1),Oe=Xt=>Gt.eave.clone().lerp(Gt.ridge,se(Xt.d/ve,0,1)),ze=ot.ring.map(gt),mo=ot.ring.map(Oe),Lo=ze.map(Xt=>me.uv(Xt));for(let Xt=1;Xt<ne-1;Xt++)Zt(ze[0],ze[Xt],ze[Xt+1],Le,[mo[0],mo[Xt],mo[Xt+1]],0,$t.roof,[Lo[0],Lo[Xt],Lo[Xt+1]]);for(let Xt=0;Xt<ne;Xt++){const ge=ot.ring[Xt],ho=ot.ring[(Xt+1)%ne],he=ze[Xt],pe=ze[(Xt+1)%ne];if(!(Math.hypot(ho.x-ge.x,ho.z-ge.z)<.02)){if(ge.label[0]==="P"){const Ae=U[+ge.label.slice(1)];if(!Ae.exp){n&&!Ae.cut&&!bt(ge.label)&&!Ae.eave&&Math.abs(he[1]-pe[1])>.3&&Wt(he,pe,"ridge");continue}if(bt(ge.label))Te(he,pe,re,Ae.exp,Gt);else if(!Ae.eave)if(je(he,pe),n){const no=(he[0]+pe[0])/2-re[0],Wo=(he[2]+pe[2])/2-re[2];let ao=pe[2]-he[2],Ao=-(pe[0]-he[0]);const Ss=Math.hypot(ao,Ao)||1;ao*no+Ao*Wo<0&&(ao=-ao,Ao=-Ao);const Xo=ln*1.05/Ss;Wt([he[0]+ao*Xo,he[1]-.03,he[2]+Ao*Xo],[pe[0]+ao*Xo,pe[1]-.03,pe[2]+Ao*Xo],"side")}else Wt(he,pe,"side")}else if(+ge.label.slice(1)>ot.edge){const Ae=Math.abs(he[1]-pe[1])<.05,no=n&&Ae?_n*.8:0;Wt([he[0],he[1]+no,he[2]],[pe[0],pe[1]+no,pe[2]],"ridge"),je(he,pe,Ae?_n:ln)}}}}),F.pts.forEach((ot,Ut)=>{if(U[Ut].eave)return;const Gt=F.pts[(Ut+1)%F.pts.length],ne=C0(F.pts,Ut,Tt),Ce=[Gt[1]-ot[1],0,-(Gt[0]-ot[0])],re=U[Ut].cut?k:it;for(let bt=0;bt<ne.length-1;bt++){const Qt=ne[bt],ae=ne[bt+1],me=[ot[0]+(Gt[0]-ot[0])*Qt.t,w-.06,ot[1]+(Gt[1]-ot[1])*Qt.t],ve=[ot[0]+(Gt[0]-ot[0])*ae.t,w-.06,ot[1]+(Gt[1]-ot[1])*ae.t];(Qt.d>1e-4||ae.d>1e-4)&&(Zt(me,ve,[me[0],w+ee*Qt.d,me[2]],Ce,re,0),Zt(ve,[ve[0],w+ee*ae.d,ve[2]],[me[0],w+ee*Qt.d,me[2]],Ce,re,0))}})}},zs=(o,x,w,R,H,W)=>{const P=H/2,$=[[-P,-P],[P,-P],[P,P],[-P,P]];for(let E=0;E<4;E++){const[J,st]=[$[E],$[(E+1)%4]],rt=No(Ht(o+(J[0]+st[0])/2,x+(J[1]+st[1])/2,0),Ht(o,x,0));vt(Ht(o+J[0],x+J[1],w),Ht(o+st[0],x+st[1],w),Ht(o+st[0],x+st[1],R),Ht(o+J[0],x+J[1],R),rt,W,.25),n&&Wt(Ht(o+J[0]*1.04,x+J[1]*1.04,w),Ht(o+J[0]*1.04,x+J[1]*1.04,R-.3),"fine")}},As=(o,x,w,R)=>{const H=R>w*3.2;r(),r();const W=We(Math.floor(Math.abs(o)*977+Math.abs(x)*131+w*7919)+17),P=W()*6.283,$=H?R:2*w,E=Ht(o,x,t-.05);eo(wt[H?"smallTree":W()<.5?"bushA":"bushB"],E,[Math.cos(P)*$,0,Math.sin(P)*$],[0,R,0],[-Math.sin(P)*$,0,Math.cos(P)*$],{r:1,g:1,b:1})},wn=(o,x,w,R,H,W)=>{const P={ua:w.ua-(R.ua?H:0),ub:w.ub+(R.ub?H:0),va:w.va-(R.va?H:0),vb:w.vb+(R.vb?H:0)},$={ua:R.ua?P.ua:(o.ua+w.ua)/2,ub:R.ub?P.ub:(o.ub+w.ub)/2,va:R.va?P.va:(o.va+w.va)/2,vb:R.vb?P.vb:(o.vb+w.vb)/2},E={ua:w.ua+.25,ub:w.ub-.25,va:w.va+.25,vb:w.vb-.25},J=Math.min($.ua-o.ua,o.ub-$.ub,$.va-o.va,o.vb-$.vb),st=se(pt*J,.35,2.4),rt=st/Math.max(J,.1),F=M+st,U=Math.max(E.ua-$.ua,$.ub-E.ub,E.va-$.va,$.vb-E.vb),_=Math.max(F-pt*U,M-.5),ut=bt=>[[bt.ua,bt.va],[bt.ub,bt.va],[bt.ub,bt.vb],[bt.ua,bt.vb]],Tt=["va","ub","vb","ua"],Yt=ut($),ee=ut(E),gt=ut(o),ot=ut(P),Ut=ut(w),Gt=Yt.map(([bt,Qt])=>Ht(bt,Qt,F)),ne=ee.map(([bt,Qt])=>Ht(bt,Qt,_)),Ce=Ht((w.ua+w.ub)/2,(w.va+w.vb)/2,0);for(let bt=0;bt<4;bt++){const Qt=(bt+1)%4,ae=Tt[bt],me=x[ae],ve=pe=>{const[Ae,no]=gt[pe];return Ht(Ae+(Ae===o.ua?-Co(x.ua):Co(x.ub)),no+(no===o.va?-Co(x.va):Co(x.vb)),M-rt*Co(me))},Oe=ve(bt),ze=ve(Qt);fe(Oe,ze,Gt[Qt],Gt[bt],bt%2?C:T),fe(ne[Qt],ne[bt],Gt[bt],Gt[Qt],bt%2?T:C),Wt(Gt[bt],Gt[Qt],"ridge"),Te(Oe,ze,Gt[bt],me,bt%2?C:T),Te(ne[Qt],ne[bt],Gt[bt],"side",bt%2?T:C),je(Gt[bt],Gt[Qt],_n),je(Oe,Gt[bt]);const mo=Math.abs((ae[0]==="u",P[ae]-$[ae])),Lo=Math.abs(E[ae]-$[ae])||1,Xt=F-(F-_)*se(mo/Lo,0,1),ge=Ht(ot[bt][0],ot[bt][1],z),ho=Ht(ot[Qt][0],ot[Qt][1],z),he=No(Ce,Ht((ot[bt][0]+ot[Qt][0])/2,(ot[bt][1]+ot[Qt][1])/2,0));if(vt(ge,ho,Ht(ot[Qt][0],ot[Qt][1],Xt),Ht(ot[bt][0],ot[bt][1],Xt),he,R[ae]?W.walk??W.wall:W.wall,R[ae]?.9:.5),R[ae]){const pe=Math.hypot(Ut[Qt][0]-Ut[bt][0],Ut[Qt][1]-Ut[bt][1]),Ae=se(Math.round(pe/W.spacing),1,W.maxGaps),no=R[Tt[Qt]]?Ae-1:Ae;for(let Wo=0;Wo<=no;Wo++){const ao=Wo/Ae;zs(Ut[bt][0]+(Ut[Qt][0]-Ut[bt][0])*ao,Ut[bt][1]+(Ut[Qt][1]-Ut[bt][1])*ao,t,_-.04,W.colSize,L)}}}vt(Ht(P.ua,P.va,t+.04),Ht(P.ub,P.va,t+.04),Ht(P.ub,P.vb,t+.04),Ht(P.ua,P.vb,t+.04),Le,W.floor,.35);const re=W.inset;if(W.fill&&W.garden){const bt=(w.ua+w.ub)/2,Qt=(w.va+w.vb)/2,ae=[[w.ua+re,w.va+re],[w.ub-re,w.va+re],[w.ub-re,w.vb-re],[w.ua+re,w.vb-re]],me=ae.map(([Oe,ze])=>Ht(Oe,ze,t+.1)),ve=ae.map(([Oe,ze])=>[Oe-bt,ze-Qt]);Zt(me[0],me[1],me[2],Le,W.fill,.15,$t.garden,[ve[0],ve[1],ve[2]]),Zt(me[0],me[2],me[3],Le,W.fill,.15,$t.garden,[ve[0],ve[2],ve[3]])}else W.fill&&vt(Ht(w.ua+re,w.va+re,t+.1),Ht(w.ub-re,w.va+re,t+.1),Ht(w.ub-re,w.vb-re,t+.1),Ht(w.ua+re,w.vb-re,t+.1),Le,W.fill,.15);if(W.shrubs){r();const bt=w.ub-w.ua,Qt=w.vb-w.va;for(let ae=0;ae<W.shrubs;ae++){const me=Math.min(.9+r()*.6,Math.min(bt,Qt)*.4),ve=ae===0?(M-t)*(.85+r()*.4)*(W.tall?1.7:1):me*(2+r())*(W.tall?1.3:1),Oe=W.shrubs>4,ze=w.ua+bt*(Oe?.12+.76*r():.3+.4*r()),mo=w.va+Qt*(Oe?.12+.76*r():.28+.44*(W.shrubs>1?ae/(W.shrubs-1):.5));(n||ae<2)&&As(ze,mo,me,ve)}}},Mn=new At(un),kn=I.clone().multiplyScalar(.93),fa=(o,x)=>{const w=o.ub-o.ua,R=o.vb-o.va,H=se(Math.min(w,R)*.3,2,3.4),W=w>=R?H*1.3:H,P=w>=R?H:H*1.3,$=(o.ua+o.ub)/2,E=(o.va+o.vb)/2;wn(o,x,{ua:$-W/2,ub:$+W/2,va:E-P/2,vb:E+P/2},{},0,{wall:kn,floor:Mn,fill:new At(s0),inset:.45,shrubs:0}),Ot.push("atrium")},zn=(o,x)=>{const w=Math.min(o.ub-o.ua,o.vb-o.va),R=e.court==="peristyle"&&w>=16,H=R?se(w*.16,3,3.8):e.court==="peristyle"?se(w*.3,2.2,4.2):se(w*.28,2.4,4.2),W=se(H-1.3,1,R?2.3:1.9),P=Math.max(0,(o.ub-o.ua-2*H)*(o.vb-o.va-2*H));wn(o,x,{ua:o.ua+H,ub:o.ub-H,va:o.va+H,vb:o.vb-H},{ua:!0,ub:!0,va:!0,vb:!0},W,{wall:kn,walk:I.clone().multiplyScalar(.78),floor:Mn,fill:new At(us),garden:!0,inset:.35,shrubs:R?se(Math.round(3+P/22),4,10):e.court==="peristyle"?se(Math.round(2+P/22),4,7):4,spacing:R?2.4:2.6,maxGaps:R?9:e.court==="peristyle"?12:4,colSize:R?.48:.42,tall:e.court==="peristyle"}),Ot.push("peristyle")},Qo={ua:Be,ub:Ue,va:be,vb:Me},ha=zo.some(o=>o.kind==="side"&&o.exp),Zo=ia&&l.area>=.8*qe*_e;if(g==="domus"){const o=Math.min(qe,_e);if(e.court==="peristyle"&&Zo&&o>=8)zn(Qo,Ge);else if(o<7.5||!Zo)ca(m,zo,M,e.roof==="lean"&&_e<=10?"lean":ha&&e.roof==="hip"?"hip":"gable");else if(_e>=17&&qe>=8){const x=be+se(qe,7.5,_e*.45);fa({ua:Be,ub:Ue,va:be,vb:x},{...Ge,vb:!1}),zn({ua:Be,ub:Ue,va:x,vb:Me},{...Ge,va:!1})}else _e>=11&&o>=8.5?zn(Qo,Ge):fa(Qo,Ge)}else if(g==="insula"&&Zo&&l.area>O0&&Math.min(qe,_e)>=11){const o=se(Math.min(qe,_e)*.27,3,5);wn(Qo,Ge,{ua:Be+o,ub:Ue-o,va:be+o,vb:Me-o},{vb:!0},Math.min(1.6,o-1.4),{wall:kn,floor:Mn,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),Ot.push("court")}else{let o=m,x=zo,w=qe;if(g==="insula"&&qe>=9.5&&r()<.14&&Zo){const H=r()<.5,W=qe*(.3+r()*.12),P=M-.85,$=H?Be+W:Ue-W,E=H?{ua:Be,ub:$,va:be,vb:Me}:{ua:$,ub:Ue,va:be,vb:Me};vt(Ht(E.ua,E.va,P),Ht(E.ub,E.va,P),Ht(E.ub,E.vb,P),Ht(E.ua,E.vb,P),Le,new At(a0),.2),vt(Ht($,be,P),Ht($,Me,P),Ht($,Me,M),Ht($,be,M),H?la.ua:la.ub,it,0);for(const F of["va","vb",H?"ua":"ub"]){if(!Ge[F])continue;const[U,_]=F==="va"?[Ht(E.ua,be,M),Ht(E.ub,be,M)]:F==="vb"?[Ht(E.ua,Me,M),Ht(E.ub,Me,M)]:[Ht(E[F],be,M),Ht(E[F],Me,M)];Wt(U,_,Ge[F])}const J=H?{ua:$,ub:Ue,va:be,vb:Me}:{ua:Be,ub:$,va:be,vb:Me},st=H?{...Ge,ua:"side"}:{...Ge,ub:"side"},rt=(F,U)=>{const _=Ht(F,U,0);return[_[0],_[2]]};o=[rt(J.ua,J.va),rt(J.ub,J.va),rt(J.ub,J.vb),rt(J.ua,J.vb)],x=[{exp:st.va,kind:"street"},{exp:st.ub,kind:"side"},{exp:st.vb,kind:"back"},{exp:st.ua,kind:"side"}],w=J.ub-J.ua,Ot.push("terrace")}const R=e.roof==="lean"&&_e<=10&&!Ot.includes("terrace")?"lean":g==="warehouse"?w>=_e?"gable":"cross":e.roof==="hip"&&ha?"hip":e.roof==="hip"&&_e>w*1.3&&r()<.5?"cross":"gable";ca(o,x,M,R)}for(let o=0;o<h;o++){const x=p.has(o),w=p.has((o+h-1)%h);if(x&&w||(x||w)&&!n)continue;const R=m[o];Vt.push([R[0],t,R[1],R[0],M-Se,R[1],x||w?"side":"corner"])}return ua();function ua(){return{positions:new Float32Array(D),normals:new Float32Array(at),colors:new Float32Array(Mt),heights:new Float32Array(kt),shades:new Float32Array(xt),mats:new Float32Array(zt),ruvs:new Float32Array(nt),pieces:wt,sides:Ee,windows:le,shutters:A,fittings:X,sills:B,leaves:q,edges:Vt,triangles:ie,type:g,openings:Bt,features:Ot}}}const K0=`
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
}`,Q0=`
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
}`;function gs(e,t){const a=e instanceof Float32Array?e:Float32Array.from(e.flat()),r=Math.floor(a.length/7),i=new Es;i.setAttribute("position",new Nt(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),i.setIndex([0,1,2,0,2,3]);const n=new _s(a,7);return i.setAttribute("aStart",new An(n,3,0)),i.setAttribute("aEnd",new An(n,3,3)),i.setAttribute("aWeight",new An(n,1,6)),t&&i.setAttribute("aHid",new ls(t,1)),i.instanceCount=r,i}function Ho(e,t=lo(),a={}){const r=new Po({uniforms:{...t,uInk:{value:new At($e)},uOpacity:{value:a.opacity??.85},uDepthBias:{value:a.depthBias??.003}},vertexShader:K0,fragmentShader:Q0,transparent:!0,depthTest:!0,depthWrite:!1,side:Vo});a.hids&&(r.defines={HIDE_NEAR:""});const i=new Ve(gs(e,a.hids),r);return i.frustumCulled=!1,i.renderOrder=2,i}const Z0=14;function X0(){const e=[],t=[],a=[],r=[],i=[];let n=0;const d=(c,y,u,g,p,f)=>{const v=[y[0]-c[0],y[1]-c[1],y[2]-c[2]],b=[u[0]-c[0],u[1]-c[1],u[2]-c[2]];let z=[v[1]*b[2]-v[2]*b[1],v[2]*b[0]-v[0]*b[2],v[0]*b[1]-v[1]*b[0]];z[0]*f[0]+z[1]*f[1]+z[2]*f[2]<0&&([y,u]=[u,y],z=z.map(I=>-I));const M=Math.hypot(...z)||1;for(const I of[c,y,u])e.push(...I),t.push(z[0]/M,z[1]/M,z[2]/M),a.push(g.r,g.g,g.b),r.push(I[1]*Z0),i.push(p);n++};return{tri:d,band:(c,y,u,g)=>{const p=c.length;for(let f=0;f<p;f++){const v=(f+1)%p,b=[(c[f][0]+y[v][0])/2,0,(c[f][2]+y[v][2])/2];d(c[f],c[v],y[v],u,g,b),d(c[f],y[v],y[f],u,g,b)}},ring:(c,y,u,g,p,f)=>Array.from({length:c},(v,b)=>{const z=g+b/c*Math.PI*2,M=y*(1+(f()-.5)*p);return[Math.cos(z)*M,u,Math.sin(z)*M]}),fan:(c,y,u,g)=>{const p=c.length;for(let f=0;f<p;f++)d(c[f],c[(f+1)%p],y,u,g,[y[0]-c[f][0],y[1]-c[f][1],y[2]-c[f][2]])},finish:()=>{const c=new Ke;return c.setAttribute("position",new Nt(new Float32Array(e),3)),c.setAttribute("normal",new Nt(new Float32Array(t),3)),c.setAttribute("color",new Nt(new Float32Array(a),3)),c.setAttribute("height",new Nt(new Float32Array(r),1)),c.setAttribute("vid",new Nt(new Float32Array(i),1)),{geometry:c,triangles:n}},count:()=>n}}function J0(e,t,a){const r=We(1e3+a*77+(t==="pine"?0:500)),i=new At(Bn[a%Bn.length]),n=i.clone().multiplyScalar(1.08),d=new At(ta);if(t==="pine"){const s=[.34,.42,.29][a%3],l=[.74,.7,.8][a%3],m=e.ring(5,.035,0,0,0,r),h=e.ring(5,.022,l,0,0,r);e.band(m,h,d,a);const c=e.ring(8,s*.55,l+.01,.2,.25,r),y=e.ring(8,s,l+.07,.2,.3,r),u=e.ring(8,s*.62,l+.12+a*.01,.2,.25,r);e.fan(c,[0,l-.03,0],i,a),e.band(c,y,i,a),e.band(y,u,n,a),e.fan(u,[0,l+.15+a*.01,0],n,a)}else{const s=[.07,.085,.06][a%3],l=[.5,.85,1,.7,.3],m=[.03,.2,.45,.72,.9],h=l.map((c,y)=>e.ring(6,s*c*(1+(a-1)*.06),m[y],y*.3+a,.18,r));e.fan(h[0],[0,0,0],d,a);for(let c=0;c<h.length-1;c++)e.band(h[c],h[c+1],c<1?d:i,a);e.fan(h[h.length-1],[0,1,0],n,a)}}function Y0(e,t){const a=X0(),r=Number.isInteger(t)?[t]:[0,1,2];for(const d of r)J0(a,e,d);const{geometry:i,triangles:n}=a.finish();return r.length===1&&i.deleteAttribute("vid"),{geometry:i,triangles:n/r.length}}function tr(e,t=lo()){const a=To(t),r=[];let i=0;for(const[n,d]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const s=e.filter(f=>(f.species==="cypress"?"cypress":"pine")===n&&(f.variant??0)%3===d);if(!s.length)continue;const{geometry:l,triangles:m}=Y0(n,d),h=new is(l,a,s.length),c=new Ye,y=new Fs,u=new Ie,g=new Ie,p=new Ie(0,1,0);s.forEach((f,v)=>{const b=Math.max(1,f.height_m||10);y.setFromAxisAngle(p,f.rot??v*2.399963),c.compose(g.set(f.x,f.y,f.z),y,u.set(b,b,b)),h.setMatrixAt(v,c)}),h.instanceMatrix.needsUpdate=!0,h.frustumCulled=!1,h.name=`trees-${n}-${d}`,r.push(h),i+=m*s.length}return{meshes:r,triangles:i}}const xe={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},Go={pine:0,cypress:1,bush:2,bark:3},er=`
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
}`,or=`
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
}`;function nr(e=lo(),t=.17){const a=f0.flat().map(r=>new At(r));return new Po({uniforms:{...e,uRamp:{value:a},uInk:{value:new At(h0)},uPaper:{value:new At(gn)}},defines:{PUSH:t.toFixed(3)},vertexShader:er,fragmentShader:or,side:Vo,transparent:!0,depthWrite:!0,depthTest:!0})}const de=(e,t,a=1)=>[e[0]+t[0]*a,e[1]+t[1]*a,e[2]+t[2]*a],Xn=(e,t,a)=>e.map((r,i)=>r+(t[i]-r)*a),we=e=>{const t=Math.hypot(...e)||1;return e.map(a=>a/t)};function oa(e,t){return a=>{let r=0;for(const{c:i,r:n}of e){const d=Math.hypot((a[0]-i[0])/n[0],(a[1]-i[1])/n[1],(a[2]-i[2])/n[2]);r+=Math.exp(-(d-1)*Math.min(n[0],n[1],n[2])/t)}return-Math.log(Math.max(r,1e-300))*t}}function Tn(e,t,a,r){let i=0,n=r;if(e(de(t,a,n))<0)return de(t,a,n);const d=24;for(let s=d-1;s>=0;s--){const l=r*s/d;if(e(de(t,a,l))<0){i=l;break}n=l}for(let s=0;s<10;s++){const l=(i+n)/2;e(de(t,a,l))<0?i=l:n=l}return de(t,a,(i+n)/2)}const Wa=(e,t,a=.004)=>we([0,1,2].map(r=>{const i=[...t],n=[...t];return i[r]+=a,n[r]-=a,e(i)-e(n)}));function na(){const e=Object.fromEntries(Object.values(xe).map(s=>[s,{pos:[],nor:[],card:[],tone:[],idx:[]}])),t=(s,l,m,h,c)=>(s.pos.push(...l),s.nor.push(...m),s.card.push(...h),s.tone.push(...c),s.pos.length/3-1);return{card:(s,l,m,h,c,y,u)=>{const g=e[s],p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([f,v])=>t(g,l,m,[f,v,h,s],[c,y,u]));g.idx.push(p[0],p[1],p[2],p[0],p[2],p[3])},limb:(s,l,m)=>{for(const h of[xe.limbInk,xe.limb]){const c=e[h];let y=0,u=null;s.forEach(({p:g,r:p},f)=>{f&&(y+=Math.hypot(...de(g,s[f-1].p,-1)));const v=we(de(s[Math.min(f+1,s.length-1)].p,s[Math.max(f-1,0)].p,-1)),b=[-1,1].map(z=>t(c,g,v,[z,y*40,p,h],[l,m,Go.bark]));u&&c.idx.push(u[0],u[1],b[1],u[0],b[1],b[0]),u=b})}},twig:(s,l)=>{const m=e[xe.twig];let h=null;s.forEach(({p:c,r:y},u)=>{const g=we(de(s[Math.min(u+1,s.length-1)].p,s[Math.max(u-1,0)].p,-1)),p=[-1,1].map(f=>t(m,c,g,[f,0,y,xe.twig],[1-u/(s.length-1),l,Go.bark]));h&&m.idx.push(h[0],h[1],p[1],h[0],p[1],p[0]),h=p})},body:(s,l,m,h)=>{const c=e[xe.body],y=s.map(({p:u,n:g})=>t(c,u,g,[0,0,.01,xe.body],[m(u,g),0,h]));for(const u of l)c.idx.push(y[u[0]],y[u[1]],y[u[2]])},finish:()=>{const s=[xe.limbInk,xe.ink,xe.limb,xe.body,xe.wash,xe.twig,xe.mark].map(y=>e[y]),l=new Ke,m=y=>new Float32Array(s.flatMap(u=>u[y]));l.setAttribute("position",new Nt(m("pos"),3)),l.setAttribute("normal",new Nt(m("nor"),3)),l.setAttribute("aCard",new Nt(m("card"),4)),l.setAttribute("aTone",new Nt(m("tone"),3));const h=[];let c=0;for(const y of s){for(const u of y.idx)h.push(c+u);c+=y.pos.length/3}return l.setIndex(h),l.userData.triangles=h.length/3,l.userData.height=1,l}}}function aa(e,t,a){const[r,i]=t.net,n=[],d=[],s=t.flat??1;for(let h=0;h<=r;h++)for(let c=0;c<i;c++){const y=h/r,u=c/i*6.283,g=Math.cos(y*Math.PI),p=Math.sin(y*Math.PI)*s+1e-4,f=t.axis?Tn(t.field,[0,t.axis[1]+(t.axis[0]-t.axis[1])*y,0],[Math.cos(u),0,Math.sin(u)],.2):Tn(t.field,t.centre,we([Math.cos(u)*p,g,Math.sin(u)*p]),t.reach),v=Wa(t.field,f);if(n.push({p:de(f,v,-(t.inset??.75)*t.size),n:v}),h){const b=(h-1)*i,z=h*i,M=(c+1)%i;d.push([b+c,z+c,z+M],[b+c,z+M,b+M])}}e.body(n,d,t.tone,t.species);const l=t.tries??5e3,m=[];for(let h=0;h<l;h++){const c=1-2*a(),y=a()*6.283,u=Math.sqrt(1-c*c),g=t.axis?we([Math.cos(y),.25,Math.sin(y)]):we([Math.cos(y)*u*(t.flat??1),c,Math.sin(y)*u*(t.flat??1)]),p=Tn(t.field,t.axis?[0,t.axis[0]+(t.axis[1]-t.axis[0])*(h?a():1),0]:t.centre,g,t.axis?.2:t.reach),f=t.size*(.65+.8*a()*a()+.15*a())*(t.taper?t.taper(p):1);if(m.some(b=>Math.hypot(b.p[0]-p[0],b.p[1]-p[1],b.p[2]-p[2])<(b.r+f)*.5*t.gap))continue;const v=Wa(t.field,p);m.push({p:de(p,v,-(t.sink??0)),r:f,n:v,seed:a()})}for(const h of m){const c=t.tone(h.p,h.n);e.card(xe.ink,h.p,h.n,h.r,c,h.seed,t.species),e.card(xe.wash,h.p,h.n,h.r,c,h.seed,t.species)}if(t.marks)for(const h of m){const c=t.tone(h.p,h.n);a()>t.marks(c,h.p)||e.card(xe.mark,de(h.p,[a()-.5,a()-.5,a()-.5],h.r),h.n,h.r*(.25+.4*a()),c,a(),t.species)}return m.length}const Na=(e,t,a,r,i,n)=>Array.from({length:n+1},(d,s)=>{const l=s/n;return{p:[0,1,2].map(m=>(1-l)*(1-l)*e[m]+2*(1-l)*l*t[m]+l*l*a[m]),r:r+(i-r)*l}}),qa=(e,t,a)=>{const r=Math.cos(a),i=Math.sin(a),n=(t[0]*e[0]+t[1]*e[1]+t[2]*e[2])*(1-r);return[e[0]*r+(t[1]*e[2]-t[2]*e[1])*i+t[0]*n,e[1]*r+(t[2]*e[0]-t[0]*e[2])*i+t[1]*n,e[2]*r+(t[0]*e[1]-t[1]*e[0])*i+t[2]*n]},Yo=(e,t)=>[Math.cos(e)*Math.cos(t),Math.sin(t),Math.sin(e)*Math.cos(t)];function tn(e,t,a,r,i,n,d=[0,0,0]){const s=.36*Math.hypot(...de(a,e,-1)),l=de(e,t,s),m=de(a,r,-s);return{r0:i,r1:n,at:h=>{const c=1-h,y=Math.sin(h*6.283)*(1-.4*h);return[0,1,2].map(u=>c*c*c*e[u]+3*c*c*h*l[u]+3*c*h*h*m[u]+h*h*h*a[u]+y*d[u])},along:h=>{const c=1-h;return we([0,1,2].map(y=>c*c*(l[y]-e[y])+2*c*h*(m[y]-l[y])+h*h*(a[y]-m[y])))},r:h=>i+(n-i)*h}}const Pn=(e,t)=>Array.from({length:t+1},(a,r)=>({p:e.at(r/t),r:e.r(r/t)}));function ar({R:e,lean:t,foot:a,inside:r,seed:i,rnd:n}){const d=[],s=p=>1+p*(2*n()-1),l=p=>{const f=n()*6.283;return[Math.cos(f)*p,.6*(n()-.5)*p,Math.sin(f)*p]},m=(p,f,v,b)=>{const z={order:p,from:f,t:v,wood:b};return d.push(z),z},h=n()*6.283,c=i%2===1,y=c?[h,h+Math.PI]:[h];for(const[p,f]of y.entries()){const v=[t+Math.cos(f)*e*(c?.36:.16),.775,Math.sin(f)*e*(c?.36:.16)],b=c?[Math.cos(f)*.045,-.03,Math.sin(f)*.045]:[0,-.03,0],z=m(0,null,0,tn(b,Yo(f+2.2,1.45),v,Yo(f,1),c?.0225:.028,.0075,l(.022))),M=c?4:6;let I=f+(c?.5*(n()-.5):n()*6.283);for(let O=0;O<M;O++){const K=O/(M-1),k=.64+.025*p+(c?.23:.24)*K+.014*n(),T=z.wood.at(k),C=Math.sqrt(1-K),pt=e*(.42+.36*C)*s(.08),N=[t+Math.cos(I)*pt+(c?T[0]-t:0)*.55,0,Math.sin(I)*pt+(c?T[2]:0)*.55],Q=Math.hypot(N[0]-t,N[2]),it=Math.min(1,e*.8/Q);N[0]=t+(N[0]-t)*it,N[2]*=it,N[1]=a(N[0],N[2])-.004;const ft=Math.atan2(N[2]-T[2],N[0]-T[0]),St=z.wood.r(k),_t=m(1,z,k,tn(T,Yo(ft+.5*(n()-.5),.72+.25*K),N,Yo(ft+.5*(n()-.5),.15+.35*K),St*(.86-.12*K),.0042,l(.02*Math.hypot(...de(N,T,-1)))));u(_t,O<2?5:4),I+=2.44*s(.12)}u(z,3,.9)}function u(p,f,v=.4){let b=n()<.5?-1:1;for(let z=0;z<f;z++,b=-b){const M=v+(.97-v)*(z+.25*n())/(f-.4),I=p.wood.at(M),O=p.wood.along(M),K=we(qa([O[0],0,O[2]],[0,1,0],b*.72*s(.2))),k=e*(.34-.14*M)*s(.18),T=de(I,K,k);T[1]=a(T[0],T[2])+.012;const C=we([K[0],.55,K[2]]),pt=r(T),N=m(2,p,M,tn(I,we(Xn(O,C,.55)),pt,we(de(we(de(pt,I,-1)),[0,.35,0])),Math.min(p.wood.r(M)*.72,.0075),.002));g(N,4)}}function g(p,f,v=.38){let b=n()<.5?-1:1;for(let z=0;z<f;z++,b=-b){const M=v+(1-v)*z/(f-.6),I=p.wood.at(M),O=p.wood.along(M),K=we(qa([O[0],0,O[2]],[0,1,0],b*.6*s(.3))),k=r(de(I,[K[0],1*s(.3),K[2]],.062*s(.3)));m(3,p,M,tn(I,we(Xn(O,we(de(k,I,-1)),.6)),k,we(de(we(de(k,I,-1)),[0,.3,0])),Math.min(p.wood.r(M)*.7,.0018),6e-4))}}return d}function sr(e=0,t=0){const a=t>0,r=t>1,i=We(4242+e*101),n=na(),d=.44+.04*i(),s=.8,l=.03*(i()-.5),m=[{c:[l,s,0],r:[d*.72,.07,d*.72]}],h=8,c=i()*6.283;for(let k=0;k<h;k++){const T=c+(k+.35*(i()-.5))/h*6.283,C=d*(.58+.12*i());m.push({c:[l+Math.cos(T)*C,s-.018-.025*i(),Math.sin(T)*C],r:[d*.33,.04+.018*i(),d*.33]})}for(let k=0;k<4;k++){const T=c+k*1.7+i(),C=d*.38*i();m.push({c:[l+Math.cos(T)*C,s+.056,Math.sin(T)*C],r:[d*.32,.052,d*.34]})}const y=oa(m,.014),u=[l,s+.02,0],g=(k,T)=>s-.012-.062*Math.pow(Math.hypot(k-l,T)/d,2),p=k=>g(k[0],k[2])+.012*Math.sin(k[0]*23+e)*Math.sin(k[2]*21+2*e)-k[1],f=k=>{const T=y(k),C=p(k),pt=Math.max(0,.03-Math.abs(T-C))/.03;return Math.max(T,C)+pt*pt*.0075},v=k=>Math.sin(k[0]*15+e*2+3*k[2])*Math.sin(k[2]*13+e+4*k[1])+.6*Math.sin(k[0]*31+1)*Math.sin(k[2]*34+9*k[1]+e);aa(n,{field:f,centre:u,reach:.6,size:r?.095:a?.044:.031,sink:r?.03:a?.012:0,gap:r?1.2:a?1.05:.95,net:r?[4,8]:a?[6,10]:[10,20],tone:(k,T)=>{const C=Math.max(0,(k[1]-g(k[0],k[2])+.02)/(s+.15-g(k[0],k[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(C,.8)+.08*T[1]+.17*v(k)))},species:Go.pine,tries:r?500:a?1500:5e3,flat:3,marks:a?null:k=>.3-.2*k},i);const z=k=>{let T=[k[0],Math.min(k[1],s+.055),k[2]];for(let C=0;C<14&&f(T)>-.01;C++)T=Xn(T,[l,s+.01,0],.07);return T},M=We(9001+e*37),I=[[9,7,4,3],[6,5,3,0],[3,2,0,0]][t],O=ar({R:d,lean:l,foot:g,inside:z,seed:e,rnd:M}),K=new Map(O.filter(k=>k.order===2).map(k=>{let T=0;for(;T<1&&k.wood.at(T)[1]<g(k.wood.at(T)[0],k.wood.at(T)[2])-.004;)T+=.05;return[k,Math.min(1,T)]}));for(const k of O){const{order:T,wood:C,from:pt}=k,N=I[T],Q=C.r0*977%1;if(N){if(T<3&&n.limb(Pn(C,N),T?.54:.58,Q),!a&&T===2&&K.get(k)<.95){const it=K.get(k);n.twig(Pn({at:ft=>C.at(it+(1-it)*ft),r:ft=>.0024-.0017*ft},N),Q)}T===3&&pt.order===2&&n.twig(Pn(C,N),Q)}}return n.finish()}function rr(e=0,t=0){const a=t>0,r=t>1,i=We(777+e*53),n=na(),d=.056+.01*i(),s=[];for(let h=0;h<9;h++){const c=h/8,y=d*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*c,.55)),.8),u=i()*6.283;s.push({c:[Math.cos(u)*y*.14,.1+.8*c,Math.sin(u)*y*.14],r:[y,.1,y]})}const l=oa(s,.008);return aa(n,{field:l,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:r?.075:a?.05:.033,taper:h=>1-.62*Math.max(0,(h[1]-.55)/.45),gap:r?.95:a?.74:.72,net:r?[5,5]:a?[7,6]:[14,9],inset:a?.05:.35,tone:(h,c)=>Math.max(0,Math.min(1,.3+.3*h[1]+.2*(c[1]+.2)+.12*Math.sin(h[1]*37+Math.atan2(h[2],h[0])*3))),species:Go.cypress,tries:a?500:3e3,marks:()=>a?0:.12},i),n.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,i()),n.finish()}function qo(e=0,t=!1,a=!1){const r=We(1777+e*71+(t?13:0)),i=na(),n=t?.42:0,d=1-n,s=t?.27:.5,l=[],m=t?7:6,h=r()*6.283;l.push({c:[0,n+d*.45,0],r:[s*.42,d*.36,s*.42]});for(let u=0;u<m;u++){const g=h+u*2.4,p=s*(.52+.22*r()),f=n+d*(.2+.42*r());l.push({c:[Math.cos(g)*p,f,Math.sin(g)*p],r:[s*(.2+.12*r()),d*(.13+.08*r()),s*(.2+.12*r())]})}l.push({c:[s*.2*(r()-.5),n+d*.82,0],r:[s*.18,d*.15,s*.18]});const c=oa(l,.012),y=(u,g)=>Math.max(0,Math.min(1,.18+.62*(u[1]-n)/d+.26*g[1]));if(aa(i,{field:c,centre:[0,n+d*.45,0],reach:1.1,size:(t?.075:.12)*(a?1.75:1),gap:a?1.1:.95,net:a?[4,6]:[8,12],tone:y,species:Go.bush,tries:a?300:1800},r),t)for(let u=0;u<(a?1:4);u++){const g=h+u*1.6,p=[.01,.3,0];i.limb(u?Na(p,[Math.cos(g)*.09,.36,Math.sin(g)*.09],[Math.cos(g)*.15,n+d*.3,Math.sin(g)*.15],.012,.004,4):Na([0,-.03,0],[.015,.15,0],[0,n+d*.4,0],.018,.009,4),.55,r())}return i.finish()}const Oo=1200,ye=(e,t,a=0)=>{let r=Math.imul(e|0,374761393)+Math.imul(t|0,668265263)+Math.imul(a|0,2147483647)|0;return r=Math.imul(r^r>>>13,1274126177),((r^r>>>16)>>>0)/4294967296};function ir(e){const t=[...e].sort((n,d)=>n[0]-d[0]||n[1]-d[1]),a=(n,d,s)=>(d[0]-n[0])*(s[1]-n[1])-(d[1]-n[1])*(s[0]-n[0]),r=[],i=[];for(const n of t){for(;r.length>=2&&a(r[r.length-2],r[r.length-1],n)<=0;)r.pop();r.push(n)}for(const n of t.reverse()){for(;i.length>=2&&a(i[i.length-2],i[i.length-1],n)<=0;)i.pop();i.push(n)}return r.slice(0,-1).concat(i.slice(0,-1))}function Rn(e,t,a){let r=!0,i=1/0;for(let n=0;n<e.length;n++){const d=e[n],s=e[(n+1)%e.length],l=s[0]-d[0],m=s[1]-d[1];l*(a-d[1])-m*(t-d[0])<0&&(r=!1);const h=Math.max(0,Math.min(1,((t-d[0])*l+(a-d[1])*m)/(l*l+m*m||1)));i=Math.min(i,Math.hypot(t-d[0]-h*l,a-d[1]-h*m))}return r?-i:i}const Oa=(e,t,a)=>{const r=Math.floor(e),i=Math.floor(t);let n=e-r,d=t-i;n=n*n*(3-2*n),d=d*d*(3-2*d);const s=ye(r,i,a),l=ye(r+1,i,a),m=ye(r,i+1,a),h=ye(r+1,i+1,a);return s+(l-s)*n+(m-s)*d+(s-l-m+h)*n*d},yo=160;function lr(e,t,a={}){if(e.length<3)return[];const r=a.reach??Oo,i=ir(e);let n=1/0,d=-1/0,s=1/0,l=-1/0;for(const[v,b]of i)n=Math.min(n,v),d=Math.max(d,v),s=Math.min(s,b),l=Math.max(l,b);const m=Do.map(v=>new At(v)),h=jo.map(v=>new At(v)),c=a.field??null,y=c?(v,b)=>c.at(v,b):(v,b)=>Rn(i,v,b);let u=0,g=0;for(const[v,b]of i)u+=v/i.length,g+=b/i.length;const p=[],f=yo/2;for(let v=Math.floor((n-r)/yo);v<=Math.ceil((d+r)/yo);v++)for(let b=Math.floor((s-r)/yo);b<=Math.ceil((l+r)/yo);b++){const z=(v+.5)*yo,M=(b+.5)*yo,I=c?y(z,M)-f*1.42:Rn(i,z,M);if(I<-f*1.5||I>r+f*1.5)continue;const O=Math.atan2(M-g,z-u)+(ye(v,b,18)-.5)*1.3,K=I<200?O:ye(v,b,4)*Math.PI,k=Math.cos(K),T=Math.sin(K),C=30+10*ye(v,b,12),pt=50+30*ye(v,b,13),N=ye(v,b,14)*C,Q=ye(v,b,15)*pt,it=f*1.42;for(let ft=Math.floor((-it-N)/C);ft*C+N<=it;ft++){const St=ft*C+N;for(const _t of[-1,1]){let Et=-it,Ft=0;for(;Et<it;){Ft++;const Y=v*7919+b*104729+ft*31+_t*17,dt=8+6*ye(Y,Ft,5),tt=9+4*ye(Y,Ft,6),Rt=Et+dt/2;Et+=dt+(ye(Y,Ft,16)<.25?.8+2.5*ye(Y,Ft,17):.15);const qt=((Rt-Q)%pt+pt)%pt;if(qt<3.5+dt/2||qt>pt-3.5-dt/2)continue;const ct=St+_t*(2.6+tt/2),L=z+k*Rt-T*ct,D=M+T*Rt+k*ct,at=dt/2,Mt=tt/2,kt=[[-at,-Mt],[at,-Mt],[at,Mt],[-at,Mt]].map(([B,q])=>[L+k*B-T*q,D+T*B+k*q]);if(kt.some(([B,q])=>Math.abs(B-z)>f-2||Math.abs(q-M)>f-2))continue;const xt=y(L,D),zt=c?3+Math.max(dt,tt)/2:14;if(xt<zt||xt>r)continue;if(c){const B=Rn(i,L,D);if(B<0&&(xt<26||B<-160))continue}const nt=xt/r,Vt=.7*Oa(L/260,D/260,21)+.3*Oa(L/90,D/90,22),Bt=.38+.42*nt;if(Vt<(nt<.15?Bt*(nt/.15)**2:Bt)||ye(Y,Ft,3)<.06+.25*nt||a.keepOut&&(a.keepOut(L,D)||kt.some(([B,q])=>a.keepOut(B,q))))continue;const Ot=t(L,D);if(Ot===null||!Number.isFinite(Ot))continue;const wt=kt.flatMap((B,q)=>{const Lt=kt[(q+1)%4];return[B,[(B[0]+Lt[0])/2,(B[1]+Lt[1])/2]]}),ie=Math.min(Ot,...wt.map(([B,q])=>t(B,q)).filter(Number.isFinite)),le=a.lowY?[[L,D],...wt].map(([B,q])=>a.lowY(B,q)).filter(Number.isFinite):[],A=le.length?Math.max(0,ie-Math.min(...le)):0,X=cr(L,D,Ot,k,T,dt,tt,ye(Y,Ft,7),ye(Y,Ft,8),ye(Y,Ft,9),ye(Y,Ft,10),ye(Y,Ft,11),m,h,Ot-ie,A);X.d=xt,p.push(X)}}}}return p}function cr(e,t,a,r,i,n,d,s,l,m,h,c,y,u,g=0,p=0){const f=-ea-g,v=3.2*(1+Math.floor(s*2.4)),b=2.4+1.2*l,z=y[Math.floor(m*y.length)],M=u[Math.floor(h*u.length)].clone().multiplyScalar(.94+.1*c),I=(ct,L,D)=>[e+r*ct-i*L,a+D,t+i*ct+r*L],O=[],K=[],k=[],T=[],C=[],pt=[],N=(ct,L,D,at,Mt,kt=[[0,0],[0,0],[0,0]])=>{const xt=[L[0]-ct[0],L[1]-ct[1],L[2]-ct[2]],zt=[D[0]-ct[0],D[1]-ct[1],D[2]-ct[2]];let nt=[xt[1]*zt[2]-xt[2]*zt[1],xt[2]*zt[0]-xt[0]*zt[2],xt[0]*zt[1]-xt[1]*zt[0]];const Vt=(ct[0]+L[0]+D[0])/3-e,Bt=(ct[2]+L[2]+D[2])/3-t;nt[0]*Vt+nt[2]*Bt+nt[1]*4<0&&([L,D]=[D,L],kt=[kt[0],kt[2],kt[1]],nt=nt.map(wt=>-wt));const Ot=Math.hypot(...nt)||1;[ct,L,D].forEach((wt,ie)=>{O.push(...wt),K.push(nt[0]/Ot,nt[1]/Ot,nt[2]/Ot),k.push(at.r,at.g,at.b),T.push(p>0&&wt[1]<a+f-1e-4?wt[1]-a-f:Math.max(0,wt[1]-a)),C.push(Mt),pt.push(...kt[ie])})},Q=n/2,it=d/2,ft=.4,St=[[-Q,-it],[Q,-it],[Q,it],[-Q,it]];for(let ct=0;ct<4;ct++){const[L,D]=[St[ct],St[(ct+1)%4]];N(I(L[0],L[1],f-p),I(D[0],D[1],f-p),I(D[0],D[1],v),z,$t.outline,[[0,0],[1,0],[1,1]]),N(I(L[0],L[1],f-p),I(D[0],D[1],v),I(L[0],L[1],v),z,$t.outline,[[0,0],[1,1],[0,1]])}const _t=I(-Q+it,0,v+b),Et=I(Q-it,0,v+b),Ft=[I(-Q-ft,-it-ft,v-.1),I(Q+ft,-it-ft,v-.1),I(Q+ft,it+ft,v-.1),I(-Q-ft,it+ft,v-.1)],Y=M.clone().multiplyScalar(.95),dt=[[0,0],[1,0],[1,1]],tt=[[0,0],[1,1],[0,1]],Rt=[[1,0],[0,1],[0,0]];N(Ft[0],Ft[1],Et,M,$t.outline,dt),N(Ft[0],Et,_t,M,$t.outline,tt),N(Ft[2],Ft[3],_t,Y,$t.outline,dt),N(Ft[2],_t,Et,Y,$t.outline,tt),N(Ft[1],Ft[2],Et,Y,$t.outlineTri,Rt),N(Ft[3],Ft[0],_t,M,$t.outlineTri,Rt);const qt=O.length/3;return{positions:new Float32Array(O),normals:new Float32Array(K),colors:new Float32Array(k),heights:new Float32Array(T),shades:new Float32Array(qt),mats:new Float32Array(C),ruvs:new Float32Array(pt),triangles:qt/3,cx:e,cz:t,g:a,foot:a+f,deep:p,corners:St.map(([ct,L])=>{const D=I(ct,L,0);return[D[0],D[2]]})}}const fr=8,Cn=new WeakMap;function hr(e){return e?Array.isArray(e)?[e]:e.type==="Polygon"?e.coordinates:e.type==="MultiPolygon"?e.coordinates.flat():[]:[]}function ur(e,t,a,r){let i=1/0,n=-1/0;for(const s of r)for(const l of s)i=Math.min(i,l[1]),n=Math.max(n,l[1]);i=Math.max(0,Math.floor(i)),n=Math.min(a-1,Math.ceil(n));const d=[];for(let s=i;s<=n;s++){const l=s+.5;d.length=0;for(const m of r)for(let h=0,c=m.length;h<c;h++){const y=m[h],u=m[(h+1)%c];y[1]<=l!=u[1]<=l&&d.push(y[0]+(l-y[1])/(u[1]-y[1])*(u[0]-y[0]))}d.sort((m,h)=>m-h);for(let m=0;m+1<d.length;m+=2){const h=Math.max(0,Math.round(d[m])),c=Math.min(t-1,Math.round(d[m+1])-1);for(let y=h;y<=c;y++)e[s*t+y]=1}}for(const s of r)for(const l of s){const m=Math.floor(l[0]),h=Math.floor(l[1]);m>=0&&h>=0&&m<t&&h<a&&(e[h*t+m]=1)}}function Da(e,t,a,r,i){let n=0;r[0]=0,i[0]=-1/0,i[1]=1/0;for(let d=1;d<t;d++){let s=(e[d]+d*d-(e[r[n]]+r[n]*r[n]))/(2*d-2*r[n]);for(;s<=i[n];)n--,s=(e[d]+d*d-(e[r[n]]+r[n]*r[n]))/(2*d-2*r[n]);n++,r[n]=d,i[n]=s,i[n+1]=1/0}n=0;for(let d=0;d<t;d++){for(;i[n+1]<d;)n++;a[d]=(d-r[n])*(d-r[n])+e[r[n]]}}function ys(e,t={}){const a=e.lots??e;if(Cn.has(a))return Cn.get(a);const r=t.pad??1500,[i,n]=e.origin,d=111320*Math.cos(n*Math.PI/180),s=110574,l=N=>[(N[0]-i)*d,-(N[1]-n)*s],m=[];for(const N of e.lots??[])m.push([N.polygon.map(l)]);for(const N of e.landmarks??[])N.polygon&&m.push(hr(N.polygon).map(Q=>Q.map(l)));for(const N of["street","squares","gardens","yard_gardens"]){const Q=e[N];if(!Q)continue;const it=Q.type==="Polygon"?[Q.coordinates]:Q.type==="MultiPolygon"?Q.coordinates:[];for(const ft of it)m.push(ft.map(St=>St.map(l)))}let h=1/0,c=1/0,y=-1/0,u=-1/0;for(const N of m)for(const Q of N[0]??[])h=Math.min(h,Q[0]),c=Math.min(c,Q[1]),y=Math.max(y,Q[0]),u=Math.max(u,Q[1]);Number.isFinite(h)||(h=-250,c=-250,y=250,u=250);const g=fr;h=Math.floor((h-r)/g)*g,c=Math.floor((c-r)/g)*g;const p=Math.ceil((y+r-h)/g)+1,f=Math.ceil((u+r-c)/g)+1,v=new Uint8Array(p*f);for(const N of m)ur(v,p,f,N.map(Q=>Q.map(it=>[(it[0]-h)/g,(it[1]-c)/g])));const b=1e12,z=Math.max(p,f),M=new Float64Array(z),I=new Float64Array(z),O=new Int32Array(z),K=new Float64Array(z+1),k=new Float64Array(p*f);for(let N=0;N<p*f;N++)k[N]=v[N]?0:b;for(let N=0;N<p;N++){for(let Q=0;Q<f;Q++)M[Q]=k[Q*p+N];Da(M,f,I,O,K);for(let Q=0;Q<f;Q++)k[Q*p+N]=I[Q]}for(let N=0;N<f;N++){for(let Q=0;Q<p;Q++)M[Q]=k[N*p+Q];Da(M,p,I,O,K);for(let Q=0;Q<p;Q++)k[N*p+Q]=I[Q]}const T=new Float32Array(p*f);for(let N=0;N<p*f;N++)T[N]=Math.sqrt(k[N])*g;const C=(N,Q)=>{const it=(N-h)/g-.5,ft=(Q-c)/g-.5,St=Math.floor(it),_t=Math.floor(ft);if(St<0||_t<0||St>=p-1||_t>=f-1)return r*2;const Et=it-St,Ft=ft-_t,Y=_t*p+St;return(T[Y]*(1-Et)+T[Y+1]*Et)*(1-Ft)+(T[Y+p]*(1-Et)+T[Y+p+1]*Et)*Ft},pt={x0:h,z0:c,cell:g,w:p,h:f,dist:T,at:C,inside:(N,Q)=>C(N,Q)<g*.5,toLngLat:(N,Q)=>[i+N/d,n-Q/s]};return Cn.set(a,pt),pt}const dr=100,pr=72,mr=40,Ln=70,gr=600,yr=300,Wn=800,vr=170,br=12,Ha=65,xr=120,$a={pine:[3,3,1],cypress:[1,1,1]},wr=.26,Mr=510,Nn=260,vs=6,kr=.5,ja=30,Ba=e=>e<0?0:e>1?1:e;function zr(e,t,a=.56){let r=e;const i=r[0],n=r[r.length-1];i[0]===n[0]&&i[1]===n[1]&&(r=r.slice(0,-1));const d=r.length,s=r.map(t),l=[{polygon:e,shared:[]}];if(d<4||d>8)return l;let m=0;for(let v=0;v<d;v++){const b=s[v],z=s[(v+1)%d],M=s[(v+2)%d],I=Math.sign((z[0]-b[0])*(M[1]-z[1])-(z[1]-b[1])*(M[0]-z[0]));if(I&&m&&I!==m)return l;m=m||I}const h=s.reduce((v,b)=>[v[0]+b[0]/d,v[1]+b[1]/d],[0,0]);let c=1/0,y=0;for(let v=0;v<d;v++){const b=s[v],z=s[(v+1)%d],M=Math.hypot(z[0]-b[0],z[1]-b[1])||1,I=Math.abs((z[0]-b[0])*(h[1]-b[1])-(z[1]-b[1])*(h[0]-b[0]))/M;c=Math.min(c,I),y=Math.max(y,I)}if(c<20)return l;const u=r.reduce((v,b)=>[v[0]+b[0]/d,v[1]+b[1]/d],[0,0]),g=r.map(v=>[u[0]+(v[0]-u[0])*a,u[1]+(v[1]-u[1])*a]),p=r.map((v,b)=>({polygon:[v,r[(b+1)%d],g[(b+1)%d],g[b]],shared:[1,3]})),f=.41*((1-a)*y)/2;return[{polygon:g,shared:[],core:!0,lift:Math.max(1,Math.ceil(f/3.2))},...p].map(v=>({...v,lift:v.lift??Math.max(1,Math.ceil(f/3.2))}))}function en(e,t=null){let a=0;for(const u of e)a+=u.triangles*3;const r=new Float32Array(a*3),i=new Int8Array(a*3),n=new Uint8Array(a*3),d=new Float32Array(a),s=new Uint8Array(a),l=new Uint8Array(a),m=new Int16Array(a*2),h=t?new Uint16Array(a):null;let c=0;e.forEach((u,g)=>{const p=u.triangles*3;r.set(u.positions,c*3),d.set(u.heights,c);for(let f=0;f<p*3;f++)i[c*3+f]=Math.round(u.normals[f]*127),n[c*3+f]=Math.round(Ba(u.colors[f])*255);for(let f=0;f<p;f++)s[c+f]=Math.round(Ba(u.shades[f])*255),l[c+f]=u.mats[f],m[(c+f)*2]=Math.max(-32767,Math.min(32767,Math.round(u.ruvs[f*2]*Uo))),m[(c+f)*2+1]=Math.max(-32767,Math.min(32767,Math.round(u.ruvs[f*2+1]*Uo))),h&&(h[c+f]=t[g]);c+=p});const y=new Ke;return y.setAttribute("position",new Nt(r,3)),y.setAttribute("normal",new Nt(i,3,!0)),y.setAttribute("color",new Nt(n,3,!0)),y.setAttribute("height",new Nt(d,1)),y.setAttribute("shade",new Nt(s,1,!0)),y.setAttribute("mat",new Nt(l,1)),y.setAttribute("ruv",new Nt(m,2)),h&&y.setAttribute("hid",new Nt(h,1)),y.userData.triangles=a/3,y}const Ua=e=>{let t=0;for(const i of e)t+=i.edges.length;const a=new Float32Array(t*7);let r=0;for(const i of e)for(const n of i.edges)a[r++]=n[0],a[r++]=n[1],a[r++]=n[2],a[r++]=n[3],a[r++]=n[4],a[r++]=n[5],a[r++]=Un[n[6]]??.5;return a};function Ga(e,t,a,r=22){const n=[],d=[],s=c=>c[0]>a[0]-500&&c[0]<a[2]+500&&c[1]>a[1]-500&&c[1]<a[3]+500;for(const c of e?.features??[]){const y=c.geometry;if(!y)continue;const u=c.properties?.kind,g=y.type==="Polygon"?[y.coordinates]:y.type==="MultiPolygon"?y.coordinates:[],p=y.type==="LineString"?[y.coordinates]:y.type==="MultiLineString"?y.coordinates:[];if(u==="area")for(const f of g)for(const v of f){const b=v.map(t);b.some(s)&&n.push(b)}for(const f of u==="river"?p:[]){const v=f.map(t);if(v.some(s))for(let b=1;b<v.length;b++)d.push([v[b-1],v[b],r+8])}}for(const c of n)for(let y=0;y<c.length;y++)d.push([c[y],c[(y+1)%c.length],r]);if(!d.length)return null;const l=new Map;for(const c of d){const[y,u,g]=c;for(let p=Math.floor((Math.min(y[0],u[0])-g)/100);p<=Math.floor((Math.max(y[0],u[0])+g)/100);p++)for(let f=Math.floor((Math.min(y[1],u[1])-g)/100);f<=Math.floor((Math.max(y[1],u[1])+g)/100);f++){const v=`${p},${f}`;l.has(v)||l.set(v,[]),l.get(v).push(c)}}const m=n.map(c=>[Math.min(...c.map(y=>y[0])),Math.min(...c.map(y=>y[1])),Math.max(...c.map(y=>y[0])),Math.max(...c.map(y=>y[1]))]),h=(c,y)=>{let u=!1;for(let g=0;g<n.length;g++){const p=n[g],f=m[g];if(!(c<f[0]||c>f[2]||y<f[1]||y>f[3]))for(let v=0,b=p.length-1;v<p.length;b=v++)p[v][1]>y!=p[b][1]>y&&c<(p[b][0]-p[v][0])*(y-p[v][1])/(p[b][1]-p[v][1])+p[v][0]&&(u=!u)}return u};return(c,y)=>{for(const[u,g,p]of l.get(`${Math.floor(c/100)},${Math.floor(y/100)}`)??[]){const f=g[0]-u[0],v=g[1]-u[1],b=Math.max(0,Math.min(1,((c-u[0])*f+(y-u[1])*v)/(f*f+v*v||1)));if(Math.hypot(c-u[0]-b*f,y-u[1]-b*v)<p)return!0}return n.length>0&&h(c,y)}}const on=9,Ar=["box","amphora","dolium","bowl"];function Sr(e,t,a=vs){const r=e.sides,i={...e.pieces};let n=e.edges;if(r&&r.length){const s=[];for(let l=0;l<r.length;l+=on){const m=r[l+5],h=r[l+6];s.push(!(m||h)||(t[0]-r[l+7])*m+(t[2]-r[l+8])*h>-(kr+a))}if(s.some(l=>!l)){const l=(m,h,c)=>{const y=[];y.push(m.slice(0,r[h]));for(let u=0,g=0;u<r.length;u+=on,g++){const p=r[u+h],f=u+on<r.length?r[u+on+h]:c;s[g]&&y.push(m.slice(p,f))}return y};for(const[m,h]of Ar.entries()){const c=e.pieces[h];if(!c?.length)continue;const y=l(c,m,c.length),u=new Array(y.reduce((p,f)=>p+f.length,0));let g=0;for(const p of y)for(const f of p)u[g++]=f;i[h]=u}n=l(e.edges,4,e.edges.length).flat()}}const d=e.pieces.eave;if(d?.length){const s=[];for(let l=0;l<d.length;l+=19){const m=t[0]-d[l+12],h=t[1]-d[l+13],c=t[2]-d[l+14],y=Math.hypot(d[l+4],d[l+6]),u=Math.hypot(d[l+8],d[l+10]),g=m*d[l+4]+h*d[l+5]+c*d[l+6]+a*y,p=m*d[l+8]+c*d[l+10]+a*u,f=b=>b>=0&&b<d.length&&d[b]===d[l]&&d[b+2]===d[l+2]&&Math.abs(Math.hypot(d[b+12]-d[l+12],d[b+13]-d[l+13],d[b+14]-d[l+14])-to)<.02,v=!f(l-19)||!f(l+19);if(g>-.3||p>-.3||v)for(let b=0;b<19;b++)s.push(d[l+b])}i.eave=s}return{pieces:i,edges:n}}const Er=4;function _r(e,t,a,r){const i=[];for(let n=0;n<e.length;n++){const d=e[n],s=e[(n+1)%e.length],l=Math.max(1,Math.ceil(Math.hypot((s[0]-d[0])*t,(s[1]-d[1])*a)/r));for(let m=0;m<l;m++)i.push([d[0]+(s[0]-d[0])*m/l,d[1]+(s[1]-d[1])*m/l])}return i}function Fr(e,t=()=>0,a={}){const[r,i]=e.origin,n=111320*Math.cos(i*Math.PI/180),d=110574,s=([S,G])=>[(S-r)*n,-(G-i)*d],l=t(r,i),m=(e.landmarks??[]).filter(S=>S.build==="hall"&&S.polygon?.length>=4).flatMap((S,G)=>{const V=Math.max(2,Math.round(S.height_m*.72/3.2)),ht={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(G+1),hall:!0};return zr(S.polygon,s).map((et,j)=>({...ht,id:j?`M${G+1}.${j}`:`M${G+1}`,polygon:et.polygon,shared:et.shared,floors:et.core||!et.lift?V:Math.max(2,V-et.lift),seed:ht.seed+j*31,hallRing:S.polygon}))}),h=S=>{const G=S.polygon.map(j=>t(...j)),V=Math.min(...G),ht=Math.max(...G),et=Math.max(V,ht-.33*S.floors*3.2);return{y:et,podium:et-V}},c=a.lowAt??null,y=(S,G)=>{const V=_r(S.polygon,n,d,Er),ht=Math.min(G,...V.map(j=>t(...j)-l)),et=c?V.map(j=>c(...j)).filter(j=>Number.isFinite(j)):[];return{podium:G-ht,deep:et.length?Math.max(0,ht-(Math.min(...et)-l)):0}},u=[...e.lots??[],...m].map(S=>{const G=S.polygon.map(s),V=ms({...S,polygon:G}),ht=S.hall?h(S):null,et=(S.hall?ht.y:S.court?Math.max(...S.polygon.map(yt=>t(...yt))):t(...S.front??S.polygon[0]))-l,j=y(S,et),Z=Math.max(ht?.podium??0,j.podium);return{lot:{...S,polygon:G,front:S.front?s(S.front):void 0,balcony_at:S.balcony_at?s(S.balcony_at):void 0,...Z>0?{podium:Z}:{},...j.deep>0?{deep:j.deep}:{}},groundY:et,shade:e.wall_shade?.[S.id],cx:V.cx,cz:V.cz,r:Math.max(...G.map(yt=>Math.hypot(yt[0]-V.cx,yt[1]-V.cz)))}}),g=(S,G,V)=>{const ht=u[S];return V0(ht.lot,ht.groundY,ht.shade,We(ht.lot.seed??1),{detail:G,eaves:V})},p=a.uniforms??lo(),f=new io;f.name="street-scene";const v=new Uint8Array(Math.max(1,u.length)),b=new da(v,v.length,1,pa,Is);b.magFilter=b.minFilter=ma,b.needsUpdate=!0,p.uNearFlags.value=b;const z=new da(Float32Array.from(u.length?u.map(S=>S.groundY):[0]),Math.max(1,u.length),1,pa,Ts);z.magFilter=z.minFilter=ma,z.needsUpdate=!0,p.uGroundY.value=z;let M=0,I=0,O=0;const K=[],k=new Ps,T=new Rs,C=new Ye,pt=(S,G=!0,V=!1,ht=!0)=>{C.multiplyMatrices(S,f.matrixWorld),k.setFromProjectionMatrix(C);for(const j of[...K,...ft,...Y])T.copy(j.geometry.boundingSphere),T.radius+=5,j.visible=[0,1,2,3].every(Z=>k.planes[Z].distanceToPoint(T.center)>=-T.radius);for(const j of[...K,...ft])j.geometry.userData.shown===0&&(j.visible=!1);if(!G&&!V)for(const j of Y)j.visible=!1;if(G)for(const j of Y)j.userData.edge&&(j.visible=!1);const et=Y.filter(j=>j.visible).length;if(V&&!G&&et>br){if(!tt&&dt.length&&(tt=new Ve(en(dt),it),tt.frustumCulled=!1,tt.name="far-roofs-all",f.add(tt)),tt){for(const j of Y)j.visible=!1;tt.visible=!0}}else tt&&(tt.visible=!1);if(G||!ht)for(const j of ft)j.visible=!1;St&&(St.visible=!G&&ht)},N={mesh:null,all:null,hids:null,total:0},Q=To(p,{hideNear:!0}),it=To(p),ft=[];let St=null,_t=0,Et=[];if(u.length){const S=u.map((lt,It)=>g(It,0,!1));Et=S.map(lt=>({bush:[...lt.pieces.bushA,...lt.pieces.bushB],smallTree:lt.pieces.smallTree}));const G=new Map,V=new Map;u.forEach((lt,It)=>{const jt=!!lt.lot.back,Ct=jt?Wn:yr,mt=jt?V:G,Pt=`${Math.floor(lt.cx/Ct)},${Math.floor(lt.cz/Ct)}`;mt.has(Pt)||mt.set(Pt,[]),mt.get(Pt).push(It)});for(const[lt,It,jt]of[[G,K,"houses"],[V,ft,"back-houses"]])for(const[Ct,mt]of lt){const Pt=en(mt.map(oe=>S[oe]),mt);Pt.computeBoundingSphere();const Kt=new Uint32Array(mt.length+1);mt.forEach((oe,Ee)=>{Kt[Ee+1]=Kt[Ee]+S[oe].triangles*3}),Pt.userData.ids=mt,Pt.userData.starts=Kt,M+=Pt.userData.triangles;const Dt=new Ve(Pt,Q);Dt.frustumCulled=!1,Dt.name=It.length||jt!=="houses"?`${jt}-${Ct}`:"houses",f.add(Dt),It.push(Dt)}O=M*3*ja;const ht=lt=>{const It=Ua(lt.map(mt=>S[mt])),jt=new Uint16Array(It.length/7);let Ct=0;for(const mt of lt)for(let Pt=0;Pt<S[mt].edges.length;Pt++)jt[Ct++]=mt;return{segs:It,hids:jt}},et=u.map((lt,It)=>It),j=ht(et.filter(lt=>!u[lt].lot.back)),Z=ht(et.filter(lt=>u[lt].lot.back));I=j.segs.length/7,N.all=j.segs.slice(),N.hids=j.hids.slice(),N.total=I;const yt=Ho(j.segs,p,{hids:j.hids});N.mesh=yt,yt.name="ink",f.add(yt),Z.segs.length&&(_t=Z.segs.length/7,St=Ho(Z.segs,p,{hids:Z.hids}),St.name="ink-back",f.add(St))}let Ft=0;const Y=[];let dt=[],tt=null;if(u.length&&a.groundFar){const S=n,G=d;let V=1/0,ht=1/0,et=-1/0,j=-1/0;for(const mt of u)V=Math.min(V,mt.cx),ht=Math.min(ht,mt.cz),et=Math.max(et,mt.cx),j=Math.max(j,mt.cz);const Z=[V-Oo,ht-Oo,et+Oo,j+Oo],yt=a.water?Ga(a.water,s,Z):null,lt=e.roads?.coordinates?.length?Ga({features:[{properties:{kind:"river"},geometry:e.roads}]},s,Z,3):null,It=yt&&lt?(mt,Pt)=>yt(mt,Pt)||lt(mt,Pt):yt??lt,jt=lr(u.map(mt=>[mt.cx,mt.cz]),(mt,Pt)=>{const Kt=a.groundFar(r+mt/S,i-Pt/G);return Kt===null||!(Kt>.5)?null:Kt-l},{keepOut:It,field:e.origin?ys(e):null,lowY:c?(mt,Pt)=>{const Kt=c(r+mt/S,i-Pt/G);return Number.isFinite(Kt)?Kt-l:null}:null});dt=jt;const Ct=new Map;for(const mt of jt){const Pt=`${mt.d<vr?"edge-":""}${Math.floor(mt.cx/Wn)},${Math.floor(mt.cz/Wn)}`;Ct.has(Pt)||Ct.set(Pt,[]),Ct.get(Pt).push(mt)}for(const[mt,Pt]of Ct){const Kt=en(Pt);Kt.computeBoundingSphere(),Ft+=Kt.userData.triangles;const Dt=new Ve(Kt,it);Dt.frustumCulled=!1,Dt.name=`far-roofs-${mt}`,f.add(Dt),Dt.userData.edge=mt.startsWith("edge-"),Y.push(Dt)}}const Rt=20,qt=Math.cos(20*Math.PI/180),ct=.42,L={eye:null,forward:null,on:!1},D=(S,G)=>{if(v[S])return!1;if(!G)return!0;const V=u[S],ht=V.cx-G.eye[0],et=V.cz-G.eye[1],j=ht*G.forward[0]+et*G.forward[1],Z=Math.hypot(ht,et);return j+V.r<-Rt?!1:!(Z>80&&j+V.r+Rt<(Z-V.r-Rt)*ct)},at=S=>{L.eye=S?.eye??null,L.forward=S?.forward??null,L.on=!0;for(const G of[...K,...ft]){const V=G.geometry,{ids:ht,starts:et}=V.userData;if(!ht)continue;let j=V.index;j||(j=new Nt(new Uint32Array(et[ht.length]),1),V.setIndex(j));const Z=j.array;let yt=0;for(let lt=0;lt<ht.length;lt++)if(D(ht[lt],S))for(let It=et[lt];It<et[lt+1];It++)Z[yt++]=It;V.setDrawRange(0,yt),V.userData.shown=yt/3,j.needsUpdate=!0}if(N.mesh){const G=N.mesh.geometry,V=N.all,ht=N.hids,et=G.getAttribute("aStart").data,j=et.array,Z=G.getAttribute("aHid").array;let yt=0;for(let lt=0;lt<N.total;lt++)if(D(ht[lt],S)){for(let It=0;It<7;It++)j[yt*7+It]=V[lt*7+It];Z[yt++]=ht[lt]}G.instanceCount=yt,et.needsUpdate=!0,G.getAttribute("aHid").needsUpdate=!0,N.shown=yt}},Mt=S=>{if(!S){(!L.on||L.eye)&&at(null);return}const G=L.eye,V=L.forward;(!G||Math.hypot(S.eye[0]-G[0],S.eye[1]-G[1])>=Rt||S.forward[0]*V[0]+S.forward[1]*V[1]<qt)&&at(S)},kt={eave:bo(k0(),it,"roof.eave.unit",2048),imbrex:bo(z0(),it,"roof.imbrex",1024),antefix:bo(A0(),it,"roof.antefix",256),box:bo(F0(),it,"box",2048)},xt=nr(p),zt=(S,G)=>{const V=bo(S,xt,G,64);return V.object.renderOrder=1,V};kt.bushA=zt(qo(0),"bush-a"),kt.bushB=zt(qo(1),"bush-b"),kt.smallTree=zt(qo(2,!0),"small-tree");for(const S of Object.values(kt))f.add(S.object);const nt={bush:zt(qo(0,!1,!0),"bush-far"),smallTree:zt(qo(2,!0,!0),"small-tree-far")};for(const S of Object.values(nt))f.add(S.object);const Vt=(S=null)=>{const G=Et.filter((V,ht)=>{if(v[ht])return!1;const et=u[ht].cx-(S?.eye[0]??0),j=u[ht].cz-(S?.eye[1]??0);return!S||et*S.forward[0]+j*S.forward[1]>-40&&Math.hypot(et,j)<Nn});for(const V of Object.keys(nt))nt[V].fill(G.map(ht=>ht[V]))};Vt();const Bt=a.kit??null,Ot=["amphora","dolium","bowl"],wt={};let ie=!1;const le={r:1,g:1,b:1},A=(S=null)=>{if(!ie)return;const G=Object.fromEntries(Object.keys(wt).map(V=>[V,[]]));Wt.forEach((V,ht)=>{if(S){const mt=V.x-S.eye[0],Pt=V.z-S.eye[1],Kt=mt*S.forward[0]+Pt*S.forward[1],Dt=Math.hypot(mt,Pt);if(Kt<-40||Dt>Mr||Dt>Ha&&Kt<Dt*wr)return}if(S&&!V.set&&ht%3!==0&&Math.hypot(V.x-S.eye[0],V.z-S.eye[1])>Nn)return;const et=V.species==="cypress"?"cypress":"pine",j=S?Math.hypot(V.x-S.eye[0],V.z-S.eye[1],p.uEye.value.y-V.y)*15/(V.height_m||10):1/0,Z=j<Ha?0:j<xr||S&&V.set&&j<Nn?1:2,yt=`${et}-${ht%$a[et][Z]}-${Z}`,lt=Math.max(1,V.height_m||10),It=ht*2.399963,jt=Math.cos(It)*lt,Ct=Math.sin(It)*lt;eo(G[yt],[V.x,V.y,V.z],[jt,0,Ct],[0,lt,0],[-Ct,0,jt],le)});for(const V of Object.keys(G))wt[V].fill([G[V]])},X=()=>{if(ie||!Bt?.ready)return!1;for(const S of Ot){const G=Bt.get(S,2)??Bt.get(S,1);G&&(kt[S]=bo(G,it,`kit.${S}`,128),f.add(kt[S].object))}for(const[S,G]of[["pine",sr],["cypress",rr]])for(const[V,ht]of $a[S].entries())for(let et=0;et<ht;et++){const j=`${S}-${et}-${V}`;wt[j]=zt(G(et,V),j),f.add(wt[j].object)}for(const S of Qe)f.remove(S),S.geometry.dispose();return Qe.length=0,ie=!0,A(),!0},B=new Map,q={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null},Lt=()=>{q.mesh&&(f.remove(q.mesh),q.mesh.geometry.dispose(),q.mesh=null),q.ink&&(f.remove(q.ink),q.ink.geometry.dispose(),q.ink.material.dispose(),q.ink=null);for(const S of Object.values(kt))S.fill([]);v.fill(0),b.needsUpdate=!0,Object.assign(q,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null})},te=({eye:S,forward:G,ahead:V=Ln,enabled:ht=!0})=>{const et=X();if(!ht||!u.length)return q.focus&&(Lt(),A(),Vt()),Mt(null),!1;et&&(q.focus=null);const j=[S[0]+G[0]*Math.min(V,Ln),S[1]+G[1]*Math.min(V,Ln)];if(q.focus&&Math.hypot(j[0]-q.focus[0],j[1]-q.focus[1])<mr){Mt({eye:S,forward:G});const lt=p.uEye.value;return q.faceEye&&Math.hypot(lt.x-q.faceEye[0],lt.y-q.faceEye[1],lt.z-q.faceEye[2])>=vs&&ce(),!1}Lt(),q.focus=j;const Z=[];if(u.forEach((lt,It)=>{if(Math.hypot(lt.cx-j[0],lt.cz-j[1])>dr)return;const Ct=lt.cx-S[0],mt=lt.cz-S[1],Pt=Math.hypot(Ct,mt)<=pr&&Ct*G[0]+mt*G[1]>-15,Kt=`${It}:${Pt?1:0}`;let Dt=B.get(Kt);Dt||(Dt=g(It,1,Pt),B.set(Kt,Dt),B.size>gr&&B.delete(B.keys().next().value)),Z.push(Dt),v[It]=255,q.windows+=Dt.windows,q.shutters+=Dt.shutters,q.balconies+=Dt.features.includes("balcony")?1:0}),b.needsUpdate=!0,at({eye:S,forward:G}),q.houses=Z.length,A({eye:S,forward:G}),Vt({eye:S,forward:G}),!Z.length)return!0;const yt=en(Z);return q.triangles=yt.userData.triangles,q.mesh=new Ve(yt,it),q.mesh.frustumCulled=!1,q.mesh.name="houses-near",f.add(q.mesh),q.list=Z,q.ink=Ho([],p),q.ink.name="ink-near",f.add(q.ink),ce(),!0};function ce(){const S=p.uEye.value,G=[S.x,S.y,S.z];q.faceEye=G;const V=q.list.map(et=>Sr(et,G)),ht=Ua(V);q.edges=ht.length/7,q.ink&&(q.ink.geometry.dispose(),q.ink.geometry=gs(ht));for(const et of Object.keys(kt))kt[et].fill(V.map(j=>j.pieces[et]??[]))}const Zt=new Map,vt=40;u.forEach((S,G)=>{const V=S.lot.polygon.map(et=>et[0]),ht=S.lot.polygon.map(et=>et[1]);for(let et=Math.floor(Math.min(...V)/vt);et<=Math.floor(Math.max(...V)/vt);et++)for(let j=Math.floor(Math.min(...ht)/vt);j<=Math.floor(Math.max(...ht)/vt);j++){const Z=`${et},${j}`;Zt.has(Z)||Zt.set(Z,[]),Zt.get(Z).push(G)}});const fe=(S,G,V)=>{for(const ht of[Math.floor((S-V)/vt),Math.floor((S+V)/vt)])for(const et of[Math.floor((G-V)/vt),Math.floor((G+V)/vt)])for(const j of Zt.get(`${ht},${et}`)??[]){const Z=u[j].lot.polygon;let yt=!1,lt=1/0;for(let It=0,jt=Z.length-1;It<Z.length;jt=It++){const[Ct,mt]=Z[It],[Pt,Kt]=Z[jt];mt>G!=Kt>G&&S<(Pt-Ct)*(G-mt)/(Kt-mt)+Ct&&(yt=!yt);const Dt=Pt-Ct,oe=Kt-mt,Ee=Math.max(0,Math.min(1,((S-Ct)*Dt+(G-mt)*oe)/(Dt*Dt+oe*oe||1)));lt=Math.min(lt,Math.hypot(S-Ct-Ee*Dt,G-mt-Ee*oe))}if(yt||lt<V)return!0}return!1},Wt=(e.trees??[]).map(S=>{const[G,V]=s([S.lng,S.lat]);return{x:G,z:V,y:t(S.lng,S.lat)-l,species:S.species,height_m:S.height_m,variant:S.variant,set:!!S.set}}).filter(S=>S.set||!fe(S.x,S.z,(S.height_m||10)*(S.species==="cypress"?.08:.2))),{meshes:Qe,triangles:Mo}=tr(Wt,p);for(const S of Qe)f.add(S);const Te=()=>ie?Object.values(wt).reduce((S,G)=>S+G.triangles(),0):Mo,Ze=()=>[...K,...ft].reduce((S,G)=>S+(G.visible?G.geometry.userData.shown??G.geometry.userData.triangles:0),0),je=()=>tt?[...Y,tt]:Y,ko=()=>je().reduce((S,G)=>S+(G.visible?G.geometry.userData.triangles:0),0),Jt=()=>{const S=Object.fromEntries(Object.entries(kt).map(([j,Z])=>[j,Z.count])),G=[...Object.values(kt),...Object.values(nt)].reduce((j,Z)=>j+Z.triangles(),0),V=[...Object.values(kt),...Object.values(nt)].filter(j=>j.count>0).length,ht=Te(),et=ie?Object.values(wt).filter(j=>j.count>0).length:Qe.length;return{houses:u.length,nearHouses:q.houses,triangles:Ze()+ko()+q.triangles+G+ht+((N.shown??I)+(St?.visible?_t:0)+q.edges)*2,ringTriangles:Ft,ringShown:ko(),ringTiles:Y.length,ringTilesShown:je().filter(j=>j.visible).length,farTriangles:M,farShown:Ze(),tiles:K.length+ft.length,tilesShown:[...K,...ft].filter(j=>j.visible).length,nearTriangles:q.triangles,pieceTriangles:G,treeTriangles:ht,trees:Object.fromEntries(Object.entries(wt).map(([j,Z])=>[j,Z.count])),inkEdges:(N.shown??I)+(St?.visible?_t:0)+q.edges,pieces:S,windows:q.windows,shutters:q.shutters,balconies:q.balconies,drawCalls:[...K,...ft].filter(j=>j.visible).length+je().filter(j=>j.visible).length+(u.length?1:0)+(St?.visible?1:0)+(q.mesh?2:0)+V+et,vertexBytes:O+q.triangles*3*ja}};return f.userData={uniforms:p,stats:Jt,baseElevation:l,origin:e.origin,local:s,updateNear:te,cull:pt,grounds:()=>({lots:u.map(S=>({id:S.lot.id,polygon:S.lot.polygon,y:S.groundY,foot:S.groundY-ea-(S.lot.podium??0),deep:S.lot.deep??0,hall:!!S.lot.hall,court:!!S.lot.court})),trees:Wt.map(S=>({x:S.x,z:S.z,y:S.y})),far:dt.map(S=>({cx:S.cx,cz:S.cz,y:S.g,foot:S.foot,deep:S.deep,corners:S.corners}))}),dispose(){Lt();for(const S of[...Object.values(kt),...Object.values(nt)])S.dispose();for(const S of Object.values(wt))S.dispose();b.dispose(),z.dispose(),f.traverse(S=>{S.geometry?.dispose?.(),S.material?.dispose?.()})}},f}const Je=e=>typeof e=="string"?e:`#${e.getHexString()}`,xo=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)];function Ir(e=512,t=20){let a=20261220;const r=()=>(a^=a<<13,a^=a>>>17,a^=a<<5,(a>>>0)%1e5/1e5),i=e/t,n=new Float32Array(t*t),d=new Float32Array(t*t),s=new Float32Array(t*t),l=new Float32Array(t*t);for(let g=0;g<t;g++)for(let p=0;p<t;p++){const f=g*t+p;n[f]=(p+.5+(r()-.5)*.9)*i,d[f]=(g+.5+(r()-.5)*.9)*i,s[f]=.94+r()*.06,l[f]=r()}const m=xo(un),h=xo($e),c=Math.SQRT1_2,y=Math.SQRT1_2,u=new Uint8Array(e*e*4);for(let g=0;g<e;g++)for(let p=0;p<e;p++){const f=Math.floor(p/i),v=Math.floor(g/i);let b=1e9,z=1e9,M=0,I=0,O=0;for(let ft=-1;ft<=1;ft++)for(let St=-1;St<=1;St++){const _t=(f+St+t)%t,Et=(v+ft+t)%t,Ft=Et*t+_t,Y=n[Ft]+(f+St-_t)*i,dt=d[Ft]+(v+ft-Et)*i,tt=Math.hypot(p+.5-Y,g+.5-dt);tt<b?(z=b,b=tt,M=Ft,I=Y,O=dt):tt<z&&(z=tt)}const K=(z-b)*.5,k=Math.max(0,1-K/.8)*.36,T=Math.max(0,1-K/5),C=((p+.5-I)*c+(g+.5-O)*y)/(b||1),pt=T*(C>0?-.06*C:-.03*C),N=s[M]*(1+pt),Q=l[M]<.45?[1,.975,.935]:l[M]>.85?[.965,.965,.96]:[.995,.985,.965],it=(g*e+p)*4;for(let ft=0;ft<3;ft++)u[it+ft]=Math.max(0,Math.min(255,Math.round(m[ft]*N*Q[ft]*(1-k)+h[ft]*k)));u[it+3]=255}return{width:e,height:e,data:u}}function Tr(e=256,t=4){let a=9071;const r=()=>(a^=a<<13,a^=a>>>17,a^=a<<5,(a>>>0)%1e5/1e5),i=xo(Eo),n=xo(us),d=xo(jn),s=xo($e),l=e/t,m=Array.from({length:t*t},()=>({dir:r()<.5,tone:r(),pitch:5+Math.floor(r()*3)})),h=new Uint8Array(e*e*4);for(let c=0;c<e;c++)for(let y=0;y<e;y++){const u=Math.floor(y/l),g=Math.floor(c/l),p=m[g*t+u],f=y-u*l,v=c-g*l,b=Math.min(f,v,l-1-f,l-1-v);let z;if(b<2)z=d;else{const O=(p.dir?f:v)%p.pitch<1?.35:0;z=i.map((k,T)=>k+(n[T]-k)*(.25+.6*p.tone)).map((k,T)=>k*(1-O)+s[T]*O*.25+k*O*.75)}const M=(c*e+y)*4;for(let I=0;I<3;I++)h[M+I]=Math.max(0,Math.min(255,Math.round(z[I])));h[M+3]=255}return{width:e,height:e,data:h}}const Va=e=>({type:"Feature",properties:{},geometry:e});function Pr(e){if(typeof document>"u")return null;const t=ys(e),{w:a,h:r,cell:i,x0:n,z0:d,dist:s}=t,l=(y,u,g)=>{let p=Math.imul(y|0,374761393)+Math.imul(u|0,668265263)+Math.imul(g,2147483647)|0;return p=Math.imul(p^p>>>13,1274126177),((p^p>>>16)>>>0)/4294967296},m=(y,u,g)=>{const p=Math.floor(y),f=Math.floor(u);let v=y-p,b=u-f;v=v*v*(3-2*v),b=b*b*(3-2*b);const z=l(p,f,g),M=l(p+1,f,g),I=l(p,f+1,g),O=l(p+1,f+1,g);return z+(M-z)*v+(I-z)*b+(z-M-I+O)*v*b},h=(y,u,g)=>{const p=Math.max(0,Math.min(1,(g-y)/(u-y)));return p*p*(3-2*p)},c=[];for(const[y,u,g]of[[fs,.76,750],[Je(jo[0]),.46,420]]){const p=document.createElement("canvas");p.width=a,p.height=r;const f=p.getContext("2d");if(!f)return null;const v=f.createImageData(a,r),[b,z,M]=xo(y);for(let K=0;K<r;K++)for(let k=0;k<a;k++){const T=n+(k+.5)*i,C=d+(K+.5)*i,pt=1+.35*(m(T/420,C/420,3)-.5)+.15*(m(T/140,C/140,4)-.5),N=1-h(-30,g*pt,s[K*a+k]),Q=(K*a+k)*4;v.data[Q]=b,v.data[Q+1]=z,v.data[Q+2]=M,v.data[Q+3]=Math.round(255*u*Math.pow(N,1.3))}f.putImageData(v,0,0);const I=n+a*i,O=d+r*i;c.push({url:p.toDataURL("image/png"),corners:[t.toLngLat(n,d),t.toLngLat(I,d),t.toLngLat(I,O),t.toLngLat(n,O)]})}return c}function Rr(e,t,a,r={}){const i=[],n=a&&e.getLayer(a)?a:void 0,d=(f,v)=>{if(!t[f])return;const b=`m0-${f}`;e.getSource(b)||e.addSource(b,{type:"geojson",data:Va(t[f])});for(const z of[].concat(v)){const M=`${b}-${z.type}`;e.addLayer({id:M,source:b,minzoom:12.8,...z},n),i.push(M)}},s=f=>["interpolate",["linear"],["zoom"],12.8,0,13.6,f],l=e.getStyle().layers.find(f=>f.type==="hillshade")?.id,m=t.origin?Pr(t):null;if(m){const[f,v]=m;for(const[b,z,M]of[["paper",f,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",v,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!z)continue;const I=`m0-${b}`;e.getSource(I)||e.addSource(I,{type:"image",url:z.url,coordinates:z.corners}),e.addLayer({id:`${I}-fill`,source:I,type:"raster",minzoom:12.5,paint:{"raster-opacity":M,"raster-fade-duration":0,"raster-resampling":"linear"}},l||n),i.push(`${I}-fill`)}}const h=f=>["interpolate",["linear"],["zoom"],12.8,0,14,f*.2,15.8,f];d("yards",{type:"fill",paint:{"fill-color":jn,"fill-opacity":h(.85),"fill-antialias":!1}});const c=f=>({type:"line",paint:{"line-color":Eo,"line-opacity":h(f),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});d("yard_gardens",[{type:"fill",paint:{"fill-color":Eo,"fill-opacity":h(.5),"fill-antialias":!1}},c(.3)]);try{t.yard_gardens&&!e.hasImage("m0-beds")&&e.addImage("m0-beds",Tr(),{pixelRatio:2}),e.getSource("m0-yard_gardens")&&(e.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},n),i.push("m0-yard_gardens-beds"))}catch{}if(t.edge_fade?.length&&!e.getSource("m0-edge-fade")){e.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:t.edge_fade.map(f=>({type:"Feature",properties:{key:f.key,fade:f.fade},geometry:f.geometry}))}});for(const[f,v,b]of[["yards",jn,.85],["yard_gardens",Eo,.6]]){const z=`m0-edge-fade-${f}`;e.addLayer({id:z,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],f],paint:{"fill-color":v,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",b*.2,["get","fade"]],15.8,["*",b,["get","fade"]]]}},n),i.push(z)}}if(d("street",{type:"fill",paint:{"fill-color":Je(un),"fill-opacity":s(.96)}}),d("gardens",[{type:"fill",paint:{"fill-color":Eo,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},c(.3)]),e.getSource("m0-gardens"))for(const[f,v]of[["m0-gardens-wall",{"line-color":Je(Do[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":$e,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])e.addLayer({id:f,source:"m0-gardens",type:"line",minzoom:14.5,paint:v},n),i.push(f);if(d("rough",[{type:"fill",paint:{"fill-color":Eo,"fill-opacity":h(.85),"fill-antialias":!1}},c(.3)]),t.roads){const f=v=>["interpolate",["exponential",2],["zoom"],12.8,v*.122,19,v*9];d("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":$e,"line-opacity":s(.22),"line-width":f(7.2),"line-blur":.4}}]),e.getSource("m0-roads")&&(e.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Je(za),"line-opacity":s(.9),"line-width":f(6),"line-blur":.3}},n),i.push("m0-roads-dust"))}d("squares",[{type:"fill",paint:{"fill-color":Je(un),"fill-opacity":s(.96)}},{type:"line",paint:{"line-color":$e,"line-opacity":s(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),d("worn",{type:"fill",paint:{"fill-color":Je(ka),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),t.sidewalk||d("dirt",{type:"fill",paint:{"fill-color":Je(za),"fill-opacity":s(.45)}});try{e.hasImage("m0-paving")||e.addImage("m0-paving",Ir(),{pixelRatio:2});const f=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const v of["street","squares"])e.getSource(`m0-${v}`)&&(e.addLayer({id:`m0-${v}-stones`,source:`m0-${v}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":f}},n),i.push(`m0-${v}-stones`))}catch{}d("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":Je(ka),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),d("carriageway",[{type:"line",minzoom:15,paint:{"line-color":$e,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const y=t.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(y==="m0-kerb"&&!e.getSource("m0-kerb")&&e.addSource("m0-kerb",{type:"geojson",data:Va(t.kerb)}),e.getSource(y)){const f=v=>["interpolate",["exponential",2],["zoom"],15,v*.5624,22,v*72];e.addLayer({id:"m0-kerb-joints",source:y,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":$e,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":f(.95),...y==="m0-kerb"?{}:{"line-offset":f(-.5)},"line-dasharray":[.12,1.6]}},n),i.push("m0-kerb-joints")}const u={type:"line",paint:{"line-color":Je(Aa),"line-opacity":s(.26),"line-width":2,"line-blur":2}};d("shadows",[{type:"fill",paint:{"fill-color":Je(Aa),"fill-opacity":s(.38),"fill-antialias":!1}},...t.shadow_edge?[]:[u]]),d("shadow_edge",u),e.getSource("m0-lots")||e.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(t.lots??[]).map(f=>({type:"Feature",properties:{id:f.id},geometry:{type:"Polygon",coordinates:[[...f.polygon,f.polygon[0]]]}}))}});const g=f=>["interpolate",["linear"],["zoom"],12.8,0,13.6,f,15.2,f,16.2,0];e.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":jo[0],"fill-opacity":g(.55),"fill-antialias":!1}},n),e.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":$e,"line-opacity":g(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},n),i.push("m0-lots-fill","m0-lots-ink"),t.street&&(e.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":$e,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},n),i.push("m0-street-ink"));let p=!1;return r.show&&r.referenceUrl&&fetch(r.referenceUrl).then(f=>f.ok?f.json():null).then(f=>{if(p||!f?.image||f.corners?.length!==4||e.getSource("m0-reference"))return;e.addSource("m0-reference",{type:"image",url:f.image,coordinates:f.corners});const v=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(b=>e.getLayer(b))??n;e.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},v),i.push("m0-reference-raster")}).catch(()=>{}),()=>{p=!0;for(const f of i)e.getLayer(f)&&e.removeLayer(f);for(const f of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])e.getSource(`m0-${f}`)&&e.removeSource(`m0-${f}`)}}const nn=(e,t)=>(e+180)/360*t,an=(e,t)=>(1-Math.asinh(Math.tan(e*Math.PI/180))/Math.PI)/2*t;async function Cr(e){const t=await createImageBitmap(new Blob([e],{type:"image/webp"})),r=(typeof OffscreenCanvas<"u"?new OffscreenCanvas(t.width,t.height):Object.assign(document.createElement("canvas"),{width:t.width,height:t.height})).getContext("2d",{willReadFrequently:!0});r.drawImage(t,0,0);const{data:i,width:n,height:d}=r.getImageData(0,0,t.width,t.height),s=new Float32Array(n*d);for(let l=0;l<s.length;l++)s[l]=i[l*4]*256+i[l*4+1]+i[l*4+2]/256-32768;return{h:s,size:n}}async function Lr(e,t,a){const r=2**a,[i,n]=[Math.floor(nn(t[0],r)),Math.floor(nn(t[2],r))],[d,s]=[Math.floor(an(t[3],r)),Math.floor(an(t[1],r))],l=new Map,m=[];for(let g=i;g<=n;g++)for(let p=d;p<=s;p++){const f=()=>e.getZxy(a,g,p).then(v=>v?.data?Cr(v.data):null);m.push(f().catch(f).catch(()=>null).then(v=>{v&&l.set(`${g}/${p}`,v)}))}await Promise.all(m);const h=(g,p)=>{const f=Math.floor(g),v=Math.floor(p),b=l.get(`${f}/${v}`);if(!b)return null;const z=Math.min(b.size-1,Math.max(0,Math.floor((g-f)*b.size))),M=Math.min(b.size-1,Math.max(0,Math.floor((p-v)*b.size)));return b.h[M*b.size+z]},c=l.values().next().value?.size||256,y=(g,p)=>{const f=Math.floor(nn(g,r)*c-.5),v=Math.floor(an(p,r)*c-.5),b=Math.floor(f/c),z=Math.floor(v/c),M=f-b*c,I=v-z*c,O=l.get(`${b}/${z}`);if(O&&O.size===c&&M>=1&&I>=1&&M<=c-3&&I<=c-3){let k=1/0;for(let T=I-1;T<=I+2;T++)for(let C=M-1,pt=T*c;C<=M+2;C++)k=Math.min(k,O.h[pt+C]);return k}let K=null;for(let k=-1;k<=2;k++)for(let T=-1;T<=2;T++){const C=h((f+T+.5)/c,(v+k+.5)/c);C!==null&&(K===null||C<K)&&(K=C)}return K},u=(g,p)=>{const f=nn(g,r)*c-.5,v=an(p,r)*c-.5,b=f-Math.floor(f),z=v-Math.floor(v),M=(T,C)=>h((Math.floor(f)+T+.5)/c,(Math.floor(v)+C+.5)/c),I=M(0,0),O=M(1,0),K=M(0,1),k=M(1,1);return I===null||O===null||K===null||k===null?I??O??K??k:(I*(1-b)+O*b)*(1-z)+(K*(1-b)+k*b)*z};return u.lowest=y,u}async function Wr(e,t,a=14,r=8){const i=new Ds(e),n=[];for(let m=a;m>=Math.max(0,a-r);m--)n.push(m);const d=await Promise.all(n.map(m=>Lr(i,t,m))),s=d[0],l=(m,h)=>s(m,h);return l.low=(m,h)=>{let c=null;for(const y of d){const u=y.lowest(m,h);u!==null&&(c===null||u<c)&&(c=u)}return c},l}const Nr=`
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
}`,qr=`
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
}`;function Or(e=96){const t=[],a=[],r=[],i=[];for(const l of[0,.5,1]){const m=t.length/3;for(let h=0;h<=e;h++){const c=-1+2*h/e;t.push(c,0,0,c,0,0),a.push(0,1),r.push(l,l)}for(let h=0;h<e;h++){const c=m+h*2;i.push(c,c+2,c+1,c+1,c+2,c+3)}}const n=new Ke;n.setAttribute("position",new wo(t,3)),n.setAttribute("aTop",new wo(a,1)),n.setAttribute("aLayer",new wo(r,1)),n.setIndex(i);const d={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new _o(.59,1/3)},uShow:{value:1},uNear:{value:new At(Ks)},uFar:{value:new At(Qs)},uFoot:{value:new At(gn)},uInk:{value:new At($e)}},s=new Ve(n,new Po({uniforms:d,vertexShader:Nr,fragmentShader:qr,transparent:!0,depthTest:!0,depthWrite:!1,side:Vo}));return s.frustumCulled=!1,s.renderOrder=-10,s.name="horizon-hills",s.userData.uniforms=d,s}const Dr=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,Hr=`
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
}`;function $r(){const e=new Ke;e.setAttribute("position",new wo([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]);const t={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new _o(.59,1/3)},uShow:{value:1},uShade:{value:new At(Zs)},uBlue:{value:new At(u0)},uPale:{value:new At(hs)},uWhite:{value:new At(d0)},uFar:{value:new At(gn)},uLine:{value:new At(p0)}},a=new Ve(e,new Po({uniforms:t,vertexShader:Dr,fragmentShader:Hr,transparent:!0,depthTest:!0,depthWrite:!1}));return a.frustumCulled=!1,a.renderOrder=-11,a.name="clouds",a.userData.uniforms=t,a}const sa=[0,10.5,22.3,33.9,48],qn=6,Ka=.17,On=.55;function $o(e,t,a){const i=[0],n=h=>[t*Math.sin(h),e*Math.cos(h)];let d=n(0);for(let h=1;h<=4096;h++){const c=n(h/4096*Math.PI*2);i.push(i[h-1]+Math.hypot(c[0]-d[0],c[1]-d[1])),d=c}const s=i[4096],l=[];let m=0;for(let h=0;h<a;h++){const c=h/a*s;for(;i[m+1]<c;)m++;const y=(c-i[m])/(i[m+1]-i[m]||1);l.push(n((m+y)/4096*Math.PI*2))}return l}function jr(e=6.7,t=sa){const a=Ko($t.stone),r=[],i=[0,0,1],n=[0,1,0],d=[0,-1,0],s=e/2,l=e*.62/2,m=.48,h=(u,g,p,f,v=0,b=1)=>a.quad([u,p,v],[g,p,v],[g,f,v],[u,f,v],i,b);for(let u=0;u<3;u++){const g=t[u],p=t[u+1],f=1.5,v=u===0?0:1.1,b=p-f,z=Math.min(g+v+(u===0?4.9:4.1),b-l-.7),M=g+v;v&&h(-s,s,g,M),h(-s,-l,M,z),h(l,s,M,z);const I=[];for(let k=0;k<=qn;k++){const T=Math.PI-k/qn*Math.PI;I.push([Math.cos(T)*l,z+Math.sin(T)*l])}for(let k=0;k<qn;k++){const[T,C]=[I[k],I[k+1]];a.quad([T[0],T[1],0],[C[0],C[1],0],[C[0],b,0],[T[0],b,0],i),a.quad([T[0],T[1],0],[C[0],C[1],0],[C[0],C[1],-1.5],[T[0],T[1],-1.5],[-(T[0]+C[0])/2,z-(T[1]+C[1])/2,0],On*.92),a.tri([T[0],T[1],-1.5],[C[0],C[1],-1.5],[0,z,-1.5],i,Ka),r.push([[T[0],T[1],.03],[C[0],C[1],.03],"arch"])}h(-s,-l,z,b),h(l,s,z,b),a.quad([-l,M,-1.5],[l,M,-1.5],[l,z,-1.5],[-l,z,-1.5],i,Ka),a.quad([-l,M,0],[-l,M,-1.5],[-l,z,-1.5],[-l,z,0],[1,0,0],On),a.quad([l,M,0],[l,M,-1.5],[l,z,-1.5],[l,z,0],[-1,0,0],On),a.quad([-l,M,0],[l,M,0],[l,M,-1.5],[-l,M,-1.5],n,1.02),r.push([[-l,M,.03],[-l,z,.03],"arch"],[[l,M,.03],[l,z,.03],"arch"]),v&&r.push([[-l,M,.03],[l,M,.03],"arch"]);for(const[k,T]of[[-l-.5,-l],[l,l+.5]])h(k,T,z-.3,z,.12,1.03);const O=.5;h(-s-m,-s+m,M,b-.6,O,1.03),a.quad([-s-m,M,0],[-s-m,M,O],[-s-m,b-.6,O],[-s-m,b-.6,0],[-1,0,0],.95),a.quad([-s+m,M,0],[-s+m,M,O],[-s+m,b-.6,O],[-s+m,b-.6,0],[1,0,0],.95),h(-s-m-.14,-s+m+.14,b-.6,b,O+.1,1.05),r.push([[-s-m,M,O],[-s-m,b-.6,O],"column"],[[-s+m,M,O],[-s+m,b-.6,O],"column"]);const K=.62;h(-s,s,b,p,K,1.04),a.quad([-s,b,0],[s,b,0],[s,b,K],[-s,b,K],d,.8),a.quad([-s,p,0],[s,p,0],[s,p,K],[-s,p,K],n,1.06),r.push([[-s,b,K],[s,b,K],"band"],[[-s,p,K],[s,p,K],"course"])}const c=t[3],y=t[4];return h(-s,s,c,y-1.4),h(-s-.42,-s+.42,c+1,y-1.4,.3,1.03),a.quad([-s-.42,c+1,0],[-s-.42,c+1,.3],[-s-.42,y-1.4,.3],[-s-.42,y-1.4,0],[-1,0,0],.95),a.quad([-s+.42,c+1,0],[-s+.42,c+1,.3],[-s+.42,y-1.4,.3],[-s+.42,y-1.4,0],[1,0,0],.95),r.push([[-s-.42,c+1,.3],[-s-.42,y-1.4,.3],"column"],[[-s+.42,c+1,.3],[-s+.42,y-1.4,.3],"column"]),h(-s,s,c,c+1,.3,1.03),a.quad([-s,c+1,0],[s,c+1,0],[s,c+1,.3],[-s,c+1,.3],n,1.06),r.push([[-s,c+1,.3],[s,c+1,.3],"band"]),h(-s,s,y-1.4,y,.7,1.05),a.quad([-s,y-1.4,0],[s,y-1.4,0],[s,y-1.4,.7],[-s,y-1.4,.7],d,.8),r.push([[-s,y-1.4,.7],[s,y-1.4,.7],"band"],[[-s,y,.7],[s,y,.7],"rim"]),{geometry:a.finish(),edges:r}}const sn={rim:Un.landmark*1.5,course:Un.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function Br(e={},t=lo()){const a=(e.length_m??188)/2,r=(e.width_m??156)/2,i=e.height_m??48,n=e.bays??80,d=sa.map(Y=>Y*i/48),s=$o(a,r,n),l=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]),{geometry:m,edges:h}=jr(l,d),c=To(t),y=new At(Bo),u=new io;u.name="amphitheatre";const g=[],p=[],f=[];for(let Y=0;Y<n;Y++){const dt=s[Y],tt=s[(Y+1)%n],Rt=Math.hypot(tt[0]-dt[0],tt[1]-dt[1]),qt=(tt[0]-dt[0])/Rt,ct=(tt[1]-dt[1])/Rt,L=[(dt[0]+tt[0])/2,(dt[1]+tt[1])/2];let D=[ct,-qt];D[0]*L[0]+D[1]*L[1]<0&&(D=[-D[0],-D[1]]);const at=[qt,0,ct],Mt=[D[0],0,D[1]],xt=at[2]*Mt[0]-at[0]*Mt[2]>0?-1:1,zt=Rt/l*xt,nt={o:[L[0],0,L[1]],x:[at[0]*zt,0,at[2]*zt],z:Mt};f.push(nt),eo(g,nt.o,nt.x,[0,1,0],nt.z,y);for(const[Vt,Bt,Ot]of h){const wt=A=>[nt.o[0]+nt.x[0]*A[0]+nt.z[0]*A[2],A[1],nt.o[2]+nt.x[2]*A[0]+nt.z[2]*A[2]],ie=wt(Vt),le=wt(Bt);p.push(ie[0],ie[1],ie[2],le[0],le[1],le[2],sn[Ot]??1)}}const v=bo(m,c,"arcade.bay",n);v.fill([g]),u.add(v.object);const b=[],z=[],M=[],I=[];let O=0;const K=new At(Yn),k=(Y,dt,tt,Rt,qt)=>{const ct=[dt[0]-Y[0],dt[1]-Y[1],dt[2]-Y[2]],L=[tt[0]-Y[0],tt[1]-Y[1],tt[2]-Y[2]];let D=[ct[1]*L[2]-ct[2]*L[1],ct[2]*L[0]-ct[0]*L[2],ct[0]*L[1]-ct[1]*L[0]];D[0]*qt[0]+D[1]*qt[1]+D[2]*qt[2]<0&&([dt,tt]=[tt,dt],D=D.map(Mt=>-Mt));const at=Math.hypot(...D)||1;for(const Mt of[Y,dt,tt])b.push(...Mt),z.push(D[0]/at,D[1]/at,D[2]/at),M.push(Rt.r,Rt.g,Rt.b),I.push(Math.max(0,Mt[1]));O++},T=Y=>y.clone().multiplyScalar(Y),C=Math.min(a,r)*.69,pt=1.5,N=[[0,i,null],[2.6,i,T(1.03)],[2.6,i*.86,T(.92)],[13,i*.74,T(.97)],[13,i*.66,T(.88)],[C*.55,i*.36,T(.99)],[C-4,i*.09,T(.95)],[C,i*.09,T(1)],[C,pt,T(.86)]],Q=(Y,dt)=>$o(a-Y,r-Y,n).map(tt=>[tt[0],dt,tt[1]]);let it=Q(N[0][0],N[0][1]);for(let Y=1;Y<N.length;Y++){const dt=Q(N[Y][0],N[Y][1]);for(let tt=0;tt<n;tt++){const Rt=(tt+1)%n,ct=Math.abs(N[Y][1]-N[Y-1][1])<1e-6?[0,1,0]:[-it[tt][0],Math.abs(N[Y][0]-N[Y-1][0])>.1?Math.hypot(it[tt][0],it[tt][2]):0,-it[tt][2]];k(it[tt],it[Rt],dt[Rt],N[Y][2],ct),k(it[tt],dt[Rt],dt[tt],N[Y][2],ct)}if(Y===3||Y===5||Y===6)for(let tt=0;tt<n;tt++){const Rt=(tt+1)%n;p.push(...dt[tt],...dt[Rt],sn.seat)}if(Y===1)for(let tt=0;tt<n;tt++){const Rt=(tt+1)%n;p.push(...dt[tt],...dt[Rt],sn.band)}it=dt}for(let Y=0;Y<n;Y++)k(it[Y],it[(Y+1)%n],[0,pt,0],K,[0,1,0]);const ft=T(.5);for(let Y=0;Y<n;Y+=2){const dt=f[Y],tt=d[3]+(i-d[3])*.42,Rt=.75,qt=(L,D)=>[dt.o[0]+dt.x[0]*L+dt.z[0]*.06,D,dt.o[2]+dt.x[2]*L+dt.z[2]*.06],ct=[qt(-Rt,tt),qt(Rt,tt),qt(Rt,tt+1.7),qt(-Rt,tt+1.7)];k(ct[0],ct[1],ct[2],ft,dt.z),k(ct[0],ct[2],ct[3],ft,dt.z);for(let L=0;L<4;L++)p.push(...ct[L],...ct[(L+1)%4],sn.window)}const St=new Ke,_t=b.length/3;St.setAttribute("position",new Nt(new Float32Array(b),3)),St.setAttribute("normal",new Nt(new Float32Array(z),3)),St.setAttribute("color",new Nt(new Float32Array(M),3)),St.setAttribute("height",new Nt(new Float32Array(I),1)),St.setAttribute("mat",new Nt(new Float32Array(_t).fill($t.stone),1)),St.setAttribute("ruv",new Nt(new Float32Array(_t*2),2));const Et=new Ve(St,c);Et.name="bowl",u.add(Et);const Ft=Ho(new Float32Array(p),{...t,uInkFade:{value:new _o(2600,7e3)}},{opacity:.8});return Ft.name="amphitheatre-ink",u.add(Ft),u.traverse(Y=>{Y.frustumCulled=!1}),u.userData={triangles:n*m.userData.triangles+O+p.length/7*2,edges:p.length/7,dispose(){v.dispose(),St.dispose(),c.dispose(),Ft.geometry.dispose(),Ft.material.dispose()}},u}const Ur=e=>(e.onBeforeCompile=t=>{t.fragmentShader=t.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;")},e.customProgramCacheKey=()=>"far-icon-fade",e),Gr="#a68a6c";function Vr(e={},t=lo()){const a=(e.length_m??188)/2,r=(e.width_m??156)/2,i=e.heightScale??2.1,n=(e.height_m??48)*i,d=e.bays??16,s=sa.map(L=>L*n/48),l=$o(a,r,d),m=new At(Bo),h=new At(Yn),c=new At(Gr),y=[],u=[],g=[],p=[],f=[];let v=0;const b=(L,D,at,Mt,kt)=>{const xt=[D[0]-L[0],D[1]-L[1],D[2]-L[2]],zt=[at[0]-L[0],at[1]-L[1],at[2]-L[2]];let nt=[xt[1]*zt[2]-xt[2]*zt[1],xt[2]*zt[0]-xt[0]*zt[2],xt[0]*zt[1]-xt[1]*zt[0]];nt[0]*kt[0]+nt[1]*kt[1]+nt[2]*kt[2]<0&&([D,at]=[at,D],nt=nt.map(Bt=>-Bt));const Vt=Math.hypot(...nt)||1;for(const Bt of[L,D,at])y.push(...Bt),u.push(nt[0]/Vt,nt[1]/Vt,nt[2]/Vt),g.push(Mt.r,Mt.g,Mt.b),p.push(Math.max(0,Bt[1]));v++},z=(L,D,at,Mt,kt,xt)=>{b(L,D,at,kt,xt),b(L,at,Mt,kt,xt)},M=(L,D,at)=>f.push(L[0],L[1],L[2],D[0],D[1],D[2],at),I=L=>m.clone().multiplyScalar(L);for(let L=0;L<d;L++){const D=l[L],at=l[(L+1)%d],Mt=Math.hypot(at[0]-D[0],at[1]-D[1]),kt=[(D[0]+at[0])/2,(D[1]+at[1])/2];let xt=[(at[1]-D[1])/Mt,-(at[0]-D[0])/Mt];xt[0]*kt[0]+xt[1]*kt[1]<0&&(xt=[-xt[0],-xt[1]]);const zt=[xt[0],0,xt[1]],nt=(Bt,Ot,wt=0)=>[D[0]+(at[0]-D[0])*Bt+xt[0]*wt,Ot,D[1]+(at[1]-D[1])*Bt+xt[1]*wt];z(nt(0,0),nt(1,0),nt(1,n),nt(0,n),m,zt);const Vt=.6;for(let Bt=0;Bt<3;Bt++){const Ot=s[Bt],wt=s[Bt+1],ie=wt-Ot,le=Ot+(Bt===0?0:.12*ie),A=wt-.14*ie,X=.27,B=X*Mt,q=Math.max(le+.2*ie,A-B),Lt=[],te=.35;z(nt(.5-X,le,te),nt(.5+X,le,te),nt(.5+X,q,te),nt(.5-X,q,te),c,zt);const ce=5;for(let vt=0;vt<=ce;vt++){const fe=Math.PI-vt/ce*Math.PI;Lt.push([.5+Math.cos(fe)*X,q+Math.sin(fe)*(A-q)])}for(let vt=0;vt<ce;vt++)b(nt(.5,q,te),nt(Lt[vt][0],Lt[vt][1],te),nt(Lt[vt+1][0],Lt[vt+1][1],te),c,zt);const Zt=[[.5-X,le],...Lt,[.5+X,le]];for(let vt=0;vt+1<Zt.length;vt++)M(nt(Zt[vt][0],Zt[vt][1],Vt),nt(Zt[vt+1][0],Zt[vt+1][1],Vt),vo.arch);Bt>0&&M(nt(0,le,Vt),nt(1,le,Vt),vo.sill),M(nt(0,wt,Vt),nt(1,wt,Vt),vo.course)}if(L%2===0){const Bt=s[3]+(n-s[3])*.38,Ot=(n-s[3])*.24;z(nt(.42,Bt,.35),nt(.58,Bt,.35),nt(.58,Bt+Ot,.35),nt(.42,Bt+Ot,.35),c,zt)}M(nt(0,n,Vt),nt(1,n,Vt),vo.rim),M(nt(0,0,Vt),nt(1,0,Vt),vo.rim)}const O=d*2,K=Math.min(a,r)*.69,k=[[0,n,null],[3,n,I(1.03)],[4.5,n*.92,I(.78)],[16,n*.84,I(.95)],[K*.6,n*.68,I(.9)],[K-3,n*.6,I(.86)],[K,n*.56,I(.74)]],T=(L,D)=>$o(a-L,r-L,O).map(at=>[at[0],D,at[1]]);let C=T(k[0][0],k[0][1]);for(let L=1;L<k.length;L++){const D=T(k[L][0],k[L][1]);for(let at=0;at<O;at++){const Mt=(at+1)%O,xt=Math.abs(k[L][1]-k[L-1][1])<1e-6?[0,1,0]:[-C[at][0],Math.hypot(C[at][0],C[at][2])*.3,-C[at][2]];z(C[at],C[Mt],D[Mt],D[at],k[L][2],xt)}if(L===1||L===3||L===k.length-1)for(let at=0;at<O;at++)M(D[at],D[(at+1)%O],L===1?vo.course:vo.seat);C=D}for(let L=0;L<O;L++)b(C[L],C[(L+1)%O],[0,n*.56,0],h,[0,1,0]);const pt=new Ke,N=y.length/3;pt.setAttribute("position",new Nt(new Float32Array(y),3)),pt.setAttribute("normal",new Nt(new Float32Array(u),3)),pt.setAttribute("color",new Nt(new Float32Array(g),3)),pt.setAttribute("height",new Nt(new Float32Array(p),1)),pt.setAttribute("mat",new Nt(new Float32Array(N).fill($t.stone),1)),pt.setAttribute("ruv",new Nt(new Float32Array(N*2),2));const Q=Ur(To(t)),it=new Ve(pt,Q);it.name="amphitheatre-far-wash";const ft=$o(a,r,O),St=[],_t=[],Et=[];for(const[L,D]of ft){const at=Math.hypot(L/(r*r),D/(a*a))||1,Mt=L/(r*r)/at,kt=D/(a*a)/at;St.push(L,0,D,L,n,D),_t.push(Mt*.7,-.7,kt*.7,Mt*.7,.7,kt*.7)}const Ft=St.length/3,Y=Ft+1;St.push(0,n,0,0,0,0),_t.push(0,1,0,0,-1,0);for(let L=0;L<O;L++){const D=(L+1)%O,[at,Mt,kt,xt]=[2*L,2*L+1,2*D,2*D+1];Et.push(at,kt,xt,at,xt,Mt,Mt,xt,Ft,kt,at,Y)}const dt=new Ke;dt.setAttribute("position",new Nt(new Float32Array(St),3)),dt.setAttribute("normal",new Nt(new Float32Array(_t),3)),dt.setIndex(Et);{const L=zt=>new Ie(St[3*zt],St[3*zt+1],St[3*zt+2]),[D,at,Mt]=[L(Et[0]),L(Et[1]),L(Et[2])],kt=at.clone().sub(D).cross(Mt.clone().sub(D)),xt=D.clone().add(at).add(Mt);if(kt.x*xt.x+kt.z*xt.z<0){for(let zt=0;zt<Et.length;zt+=3)[Et[zt+1],Et[zt+2]]=[Et[zt+2],Et[zt+1]];dt.setIndex(Et)}}const tt=new Po({uniforms:{uResolution:t.uResolution,uFade:t.uFade,uOpacity:{value:1},uOutlinePx:{value:2.2},uInk:{value:new At($e)}},vertexShader:`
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
      }`,side:Cs,transparent:!0,depthWrite:!1}),Rt=new Ve(dt,tt);Rt.name="amphitheatre-far-outline";const qt=Ho(new Float32Array(f),t,{opacity:.92,depthBias:.02});qt.material.onBeforeCompile=L=>{L.fragmentShader=L.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","vec3 p3 = fract(floor(gl_FragCoord.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); if (fract((p3.x + p3.y) * p3.z) < 1.0 - uFade) discard;")},qt.material.customProgramCacheKey=()=>"far-icon-ink",qt.name="amphitheatre-far-ink";const ct=new io;return ct.name="amphitheatre-far",ct.add(it,Rt,qt),ct.traverse(L=>{L.frustumCulled=!1}),ct.userData={triangles:v+Et.length/3+f.length/7*2,edges:f.length/7,heightScale:i,dispose(){pt.dispose(),Q.dispose(),dt.dispose(),tt.dispose(),qt.geometry.dispose(),qt.material.dispose()}},ct}const vo={rim:1.5,course:.75,sill:.5,arch:.55,seat:.7};function Kr(e){const t=e.geometry,a=new Ke,r=t.attributes.position.clone();e.updateMatrixWorld(!0),r.applyMatrix4(e.matrixWorld),a.setAttribute("position",r),t.index&&a.setIndex(t.index.clone());const i=r.count,n=t.attributes.color,d=new Float32Array(i*3);for(let s=0;s<i;s++)d[s*3]=n?n.getX(s):1,d[s*3+1]=n?n.getY(s):1,d[s*3+2]=n?n.getZ(s):1;return a.setAttribute("color",new Nt(d,3)),a.computeVertexNormals(),a.setAttribute("height",new Nt(new Float32Array(i).fill(10),1)),a.setAttribute("mat",new Nt(new Float32Array(i),1)),a.setAttribute("ruv",new Nt(new Float32Array(i*2),2)),a.computeBoundingBox(),a.userData.triangles=(t.index?t.index.count:i)/3,a.userData.height=a.boundingBox.max.y,a}function Qr(e){const t=e.attributes.position,a=e.attributes.color;let r=1/0,i=-1/0;for(let h=0;h<t.count;h++)a.getY(h)>a.getX(h)&&(r=Math.min(r,t.getY(h)),i=Math.max(i,t.getY(h)));const n=new At(i0),d=new At(Bn[0]),s=new At(r0),l=new At(ta),m=new At;for(let h=0;h<t.count;h++){if(a.getY(h)>a.getX(h)){const c=(t.getY(h)-r)/Math.max(1e-6,i-r);c<.5?m.copy(n).lerp(d,c*2):m.copy(d).lerp(s,(c-.5)*2)}else m.copy(l);a.setXYZ(h,m.r,m.g,m.b)}return a.needsUpdate=!0,e}function Zr(e,t){const a=new Map,r={ready:!1,failed:!1,get(i,n=1){for(const d of[n,1,2,0])if(a.has(`${i}_LOD${d}`))return a.get(`${i}_LOD${d}`);return null}};return new cs().load(e,i=>{i.scene.traverse(n=>{if(!n.isMesh)return;const d=Kr(n);a.set(n.name,/^(pine|cypress)_/.test(n.name)?Qr(d):d)}),r.ready=!0,t?.()},void 0,()=>{r.failed=!0,console.warn("[city kit] failed to load",e)}),r}function Xr(e,t){const a=[];for(const r of Object.values(e??{}))for(const i of t){const n=r?.[i];n?.author&&a.push(`${i}: ${n.author} (${String(n.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return a.length?`Kit models, made low poly: ${a.join(", ")}`:""}const rn=Array.isArray(hn?.landmarks)?hn.landmarks:[],Dn=Array.isArray(hn?.cities)?hn.cities:[],He=10,Hn=2,Qa="#6babbc",Za=13.5,Xa=28,mn=40,Jr=e=>Xa+(mn-Xa)*ke(4,10,e),Yr=32,Ja=[11.5,13.3],Ya=[13.2,13.7],ti=e=>1-ke(Ya[0],Ya[1],e),ts=0,$n=16.6,ei=55,oi=6e3,ni=40075e3;function ke(e,t,a){const r=Math.min(1,Math.max(0,(a-e)/(t-e)));return r*r*(3-2*r)}const ai="#ecdcb8",si="#d8b26e",bs="#4e3a2a",ri=35,es=.35,xs=.7,ii=e=>es+(xs-es)*ke(mn,mn*4,e),li=.07,ci=.12,os=(e,t)=>ni*Math.cos(e*Math.PI/180)/(512*Math.pow(2,t)),fi=(e,t,a=mn)=>Math.max(1,a*t/(Number(e)||100)),hi=(e,t)=>!Number.isFinite(t)||(e.from??-1/0)<=t&&t<=(e.to??1/0),ui=(e,t,a)=>Math.sin(e*.045+Math.sin(a*.03)*2.1)*.5+Math.sin(a*.052+t*.04+1.7)*.35+Math.sin((e+a)*.11+.6)*.15,Jn=new rs({color:bs,transparent:!0,opacity:xs}),di=(e,t)=>{e.onBeforeCompile=a=>{a.uniforms.uFade=t,a.fragmentShader=a.fragmentShader.replace("void main() {",`uniform float uFade;
float fadeHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  if (fadeHash(floor(gl_FragCoord.xy)) >= uFade) discard;`)},e.customProgramCacheKey=()=>"landmark-dither"},pi=(e,t,a,r=null,i=null,n=null)=>{const d=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();d.deleteAttribute("uv");const s=d.attributes.position,l=new At(t),m=new Float32Array(s.count*3),h=new Float32Array(s.count),c=new Ie;for(let g=0;g<s.count;g++){c.fromBufferAttribute(s,g).applyMatrix4(e.matrixWorld);const p=r&&i?i(c):0,f=r?1-.4*p:1+li*ui(c.x,c.y,c.z)-ci*(1-Math.min(1,c.y/(a*.35)));m[g*3]=l.r*f,m[g*3+1]=l.g*(r?1-.46*p:f),m[g*3+2]=l.b*(r?1-.54*p:f),h[g]=Math.max(0,c.y)}d.setAttribute("color",new Nt(m,3)),d.computeVertexNormals(),e.geometry=d,r?(d.setAttribute("height",new Nt(h,1)),e.material=To(r.uniforms)):(e.material=new ns({vertexColors:!0,flatShading:!0}),n&&di(e.material,n));const y=new ss(d,ri);if(r){const g=y.attributes.position,p=[],f=new Ie,v=new Ie;for(let b=0;b<g.count;b+=2){f.fromBufferAttribute(g,b).applyMatrix4(e.matrixWorld),v.fromBufferAttribute(g,b+1).applyMatrix4(e.matrixWorld);const z=f.distanceTo(v);Math.max(f.y,v.y)>a*.8&&(z<2||Math.abs(f.y-v.y)>z*.7)||p.push(g.getX(b),g.getY(b),g.getZ(b),g.getX(b+1),g.getY(b+1),g.getZ(b+1))}y.setAttribute("position",new wo(p,3))}const u=new as(y,Jn);e.add(u)},mi=(e,t,a=null)=>{const r=e.scene;r.updateMatrixWorld(!0);const i=new Os().setFromObject(r),n=i.getSize(new Ie),d=n.x>n.z?"x":"z",s=(Number(t.length_m)||100)/Math.max(n.x,n.z),l=i.getCenter(new Ie),m=new io;r.position.set(-l.x,-i.min.y,-l.z),m.add(r),m.scale.setScalar(s);const h=d==="x"?Math.PI/2:0;m.rotation.y=h-(Number(t.bearing)||0)*Math.PI/180,m.updateMatrixWorld(!0);const c=n.y*s,y=new Set(Array.isArray(t.ground)?t.ground:[]),u={value:1},g=[];m.traverse(v=>{v.isMesh&&g.push(v)});let p=null;if(a){const v=Math.max(n.x,n.z)*s/2,b=Math.min(n.x,n.z)*s/2,z=-m.rotation.y,M=Math.cos(z),I=Math.sin(z),O=C=>{const pt=C.x*M+C.z*I,N=-C.x*I+C.z*M;return d==="x"?Math.hypot(pt/v,N/b):Math.hypot(pt/b,N/v)},K=1.5,k=[],T=new Ie;for(const C of g){const pt=C.geometry.attributes.position;for(let N=0;N<pt.count;N++){T.fromBufferAttribute(pt,N).applyMatrix4(C.matrixWorld);const Q=Math.max(0,Math.floor(T.y/K));k[Q]=Math.max(k[Q]??0,O(T))}}p=C=>{const pt=Math.max(0,Math.floor(C.y/K)),N=Math.max(k[pt]??0,k[pt+1]??0,k[pt-1]??0)||1,Q=(N-O(C))/N;return ke(.004,.02,Q)*(1-ke(.1,.16,Q))}}for(const v of g){const b=`${v.name} ${v.material?.name||""}`;pi(v,[...y].some(z=>b.includes(z))?a?Yn:si:a?Bo:ai,c,a,p,u)}m.traverse(v=>{v.frustumCulled=!1});const f=new io;return f.add(m),f.userData.fade=a?a.uniforms.uFade:u,f};function Si(e,{beforeId:t,year:a}={}){let r=Number(a);const i=new ga,n=new Ls;n.add(new Ws(16777215,1.9));const d=new Ns(16774102,1.6);d.position.set(-.6,1,-.5),n.add(d);let s=null;const l=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),m=l?lo():null,h=l?{uniforms:{...m,uFade:{value:1},uRise:{value:1}}}:null,c=l?new io:null;if(c){c.name="horizon",c.add($r()),c.add(Or()),c.visible=!1,n.add(c);const A=()=>{try{e.setSky({"sky-color":hs,"horizon-color":gn,"fog-color":fs,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};e.isStyleLoaded?.()&&A(),e.once("load",A),e.once("idle",A);const X=()=>{const B=e.getZoom()>=15?"none":"visible";for(const q of["mountains","forests","chart-ridges","chart-tufts"])try{e.getLayer(q)&&(e.getLayoutProperty(q,"visibility")??"visible")!==B&&e.setLayoutProperty(q,"visibility",B)}catch{}};e.on("zoomend",X),e.on("idle",X)}const y=new Map,u=A=>{const X=y.get(A.id);if(X)return typeof X=="string"?null:X;if(h&&A.city_look?.kind==="amphitheatre"){const B=Br({length_m:A.length_m,...A.city_look},h.uniforms);B.rotation.y=-((Number(A.bearing)||0)*Math.PI)/180;const q=new io;return q.add(B),q.userData.fade=h.uniforms.uFade,q.visible=!1,n.add(q),y.set(A.id,q),q}return y.set(A.id,"pending"),new cs().load(A.model,B=>{const q=mi(B,A,h);q.visible=!1,n.add(q),y.set(A.id,q),e.triggerRepaint()},void 0,()=>{y.set(A.id,"failed"),console.warn("[map-landmarks] model failed to load",A.model)}),null},g=new ga,p=lo();p.uMPerW.value=0,p.uCenterW.value=1,p.uSunDir.value=new Ie(-.8,.45,.4).normalize(),p.uShadeMul.value=ds("#d2b088");const f=new Map,v=A=>{if(A.city_look?.kind!=="amphitheatre")return null;let X=f.get(A.id);return X||(X=Vr({length_m:A.length_m,width_m:A.city_look.width_m,height_m:A.city_look.height_m,bays:A.city_look.far_bays??16},p),X.matrixAutoUpdate=!1,X.visible=!1,n.add(X),f.set(A.id,X)),X},b=new Ye,z=new Ye,M="landmarks-credit",I=[...new Set(rn.map(A=>A.attribution).filter(Boolean))].join(" · ");try{e.addSource(M,{type:"geojson",attribution:I,data:{type:"FeatureCollection",features:rn.map(A=>({type:"Feature",properties:{id:A.id},geometry:{type:"Point",coordinates:[A.lng,A.lat]}}))}}),e.addLayer({id:M,type:"circle",source:M,minzoom:ts,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const O=A=>({dem:`city-dem-${A.id}`,water:`city-water-${A.id}`});for(const A of Dn){const{dem:X,water:B}=O(A);try{if(A.terrain&&!e.getSource(X)&&(e.addSource(X,{type:"raster-dem",url:`pmtiles://${location.origin}${A.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:A.terrain_maxzoom||12,attribution:A.attribution||""}),e.addSource(`${X}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${A.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:A.terrain_maxzoom||12}),e.addLayer({id:`${X}-shade`,type:"hillshade",source:`${X}-shade`,minzoom:He-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],He-1,0,He+1,.5],"hillshade-illumination-direction":315}},t&&e.getLayer(t)?t:void 0)),A.water&&!e.getSource(B)){e.addSource(B,{type:"geojson",data:`${location.origin}${A.water}`});const q=t&&e.getLayer(t)?t:void 0;e.addLayer({id:`${B}-area`,type:"fill",source:B,minzoom:He-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":Qa,"fill-opacity":["interpolate",["linear"],["zoom"],He-1,0,He,1]}},q),e.addLayer({id:`${B}-river`,type:"line",source:B,minzoom:He-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":Qa,"line-width":["interpolate",["exponential",2],["zoom"],He-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],He-1,0,He,1]}},q),e.addLayer({id:`${B}-ink`,type:"line",source:B,minzoom:He,filter:["==",["get","kind"],"area"],paint:{"line-color":bs,"line-width":.8,"line-opacity":.6}},q)}}catch(q){console.warn("[map-landmarks] city pack left out",A.id,q)}}let K=null;const k=()=>{if(e.getZoom()<He)return null;const{lng:A,lat:X}=e.getCenter();return Dn.find(B=>B.terrain&&A>=B.bbox[0]&&A<=B.bbox[2]&&X>=B.bbox[1]&&X<=B.bbox[3])||null},T=l&&/[?&]ref=1\b/.test(location.search),C=13.3,pt=18.2,N=17,Q=14.2,it=15.9,ft=16.2,St=A=>{if(!l)return Hn;const X=Math.min(1,Math.max(0,(A-12)/(C-12)));return Math.round((Hn+(1-Hn)*X)*4)/4};let _t=null;const Et=()=>{const A=k(),X=A?O(A).dem:null,B=X?St(e.getZoom()):null;if(!(X===K&&B===_t)){K=X,_t=B;try{e.setTerrain(X?{source:X,exaggeration:B}:null)}catch{}}};e.on("moveend",Et),e.on("zoomend",Et),l&&e.on("zoom",Et),Et();const Ft=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),Y=new Map,dt=A=>{if(!A.fabric||A.fabric_preview&&!Ft)return null;const X=Y.get(A.id);return X?X==="pending"?null:X:(Y.set(A.id,"pending"),fetch(A.fabric).then(B=>B.json()).then(B=>{Y.set(A.id,{boxes:B.boxes||[],group:null,grounded:!1,origin:{lng:A.fabric_origin[0],lat:A.fabric_origin[1]}}),e.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",A.id)),null)},tt=(A,X)=>{try{const B=e.queryTerrainElevation([A,X]);return Number.isFinite(B)?Math.max(0,B):null}catch{return null}},Rt=A=>{const X=!!e.terrain&&tt(A.origin.lng,A.origin.lat)!==null;return A.group&&(A.grounded||!X)||(A.group&&(n.remove(A.group),A.group.traverse(B=>{B.geometry?.dispose?.(),B.material?.dispose?.()})),A.group=Gs(A.boxes,A.origin,X?(B,q)=>tt(B,q)??0:()=>0),A.grounded=X,A.group.visible=!1,n.add(A.group)),A.group},qt="/timemap/assets/kit/kit-roman.glb",ct=["amphora","dolium","bowl"],L=l?Zr(qt,()=>e.triggerRepaint()):null;l&&fetch("/timemap/assets/kit/credits.json").then(A=>A.ok?A.json():null).then(A=>{const X=Xr(A,ct),B=Dn.find(Zt=>Zt.plan||Zt.street_m0);if(!X||!B||e.getSource("city-kit-credit"))return;const[q,Lt,te,ce]=B.bbox;e.addSource("city-kit-credit",{type:"geojson",attribution:X,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(q+te)/2,(Lt+ce)/2]}}}),e.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:pt-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const D=new Map,at=A=>{const X=A.plan||A.street_m0;if(!l||!X)return null;const B=D.get(A.id);return B?B==="pending"?null:B:(D.set(A.id,"pending"),fetch(X).then(q=>q.json()).then(q=>{const Lt={data:q,dem:null,group:null,grounded:!1,retry:!0,removeGround:Rr(e,q,t,A.reference?{referenceUrl:A.reference,show:T}:void 0)};D.set(A.id,Lt),e.triggerRepaint();const te=q.lots.flatMap(fe=>fe.polygon).concat([q.origin]),ce=te.map(fe=>fe[0]),Zt=te.map(fe=>fe[1]),vt=A.water?fetch(`${location.origin}${A.water}`).then(fe=>fe.json()).catch(()=>null):Promise.resolve(null);Promise.all([Wr(`${location.origin}${A.terrain}`,[Math.min(...ce)-.019,Math.min(...Zt)-.014,Math.max(...ce)+.019,Math.max(...Zt)+.014],A.terrain_maxzoom||12),vt]).then(([fe,Wt])=>{Lt.water=Wt,Lt.dem=fe,Lt.grounded=!1,Lt.retry=!0,e.triggerRepaint()}).catch(fe=>console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",fe))}).catch(()=>console.warn("[map-landmarks] street failed to load",A.id)),null)};l&&typeof window<"u"&&(window.__m0=D);const Mt=A=>{const X=!!e.terrain&&_t===1&&(A.dem||(tt(...A.data.origin)??0)>.5);if(A.group&&(A.grounded||!X||!A.retry))return A.group;A.group&&(n.remove(A.group),A.group.userData.dispose());let B=0;const q=A.dem?(ce,Zt)=>A.dem(ce,Zt):tt,Lt=X?q(...A.data.origin)??0:0,te=(ce,Zt)=>{const vt=q(ce,Zt);return vt===null||vt<=.5?(B++,Lt):vt};return A.group=Fr(A.data,X?te:()=>0,{uniforms:m,kit:L,groundFar:X&&A.dem?A.dem:null,lowAt:X&&A.dem?.low?A.dem.low:null,water:A.water??null}),A.grounded=X&&B===0,A.retry=!1,A.group.visible=!1,n.add(A.group),A.group},kt=()=>{for(const A of D.values())if(A!=="pending"&&(A.data.views?.hero||A.data.view))return A.data.views?.hero||A.data.view;return null};e.on("idle",()=>{for(const A of[...Y.values(),...D.values()])A==="pending"||!A.group||A.grounded||!e.terrain||(A.retry=!0,e.triggerRepaint())});let xt=[];const zt={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(A,X){s=new qs({canvas:A.getCanvas(),context:X,antialias:!0}),s.autoClear=!1,s.info.autoReset=!1},render(A,X){if(!s)return;const B=e.getZoom();if(xt=[],B<ts)return;s.info.reset();const q=e.getCanvas(),Lt=q.clientWidth,te=q.clientHeight,ce=e.getCenter(),Zt=os(ce.lat,B),vt=e.transform?.cameraToCenterDistance||1.5*te,fe=.5*te/vt,Wt=vt*Zt,Qe=e.getBearing()*Math.PI/180,Mo=e.getPitch()*Math.PI/180,Te=[Math.sin(Qe),-Math.cos(Qe)],Ze=Wt*Math.sin(Mo),je=(Z,yt)=>{const lt=(Z-ce.lng)*111320*Math.cos(ce.lat*Math.PI/180)+Te[0]*Ze,It=-(yt-ce.lat)*110574+Te[1]*Ze;return Math.hypot(lt,It,Wt*Math.cos(Mo))};if(m){const Z=m;Z.uCenterW.value=vt,Z.uMPerW.value=Zt;const yt=v0(Wt);Z.uHaze.value.set(yt.haze[0],yt.haze[1]),Z.uInkFade.value.set(yt.ink[0],yt.ink[1]),Z.uResolution.value.set(A.drawingBufferWidth,A.drawingBufferHeight),Z.uPx.value=(1.5+.5*ke(17.5,19,B))*(window.devicePixelRatio||1)*(.27+.73*ke(14.5,17.5,B))*(1+.12*ke(18,19.2,B))}const ko=Z=>{if(!e.terrain)return 0;const yt=(Number(Z.length_m)||100)*.9/111320;let lt=1/0;for(let It=0;It<8;It++){const jt=It/8*Math.PI*2;try{const Ct=e.queryTerrainElevation([Z.lng+yt*Math.cos(jt)/Math.cos(Z.lat*Math.PI/180),Z.lat+yt*Math.sin(jt)]);Number.isFinite(Ct)&&(lt=Math.min(lt,Ct))}catch{}}return Number.isFinite(lt)?Math.max(0,lt):0},Jt=Z=>{if(!l||!e.terrain||!Z.city_look)return null;for(const yt of D.values()){if(yt==="pending"||!yt.dem)continue;const lt=yt.dem(Z.lng,Z.lat);if(Number.isFinite(lt)&&lt>.5)return lt*(_t??1)}return null},S=X?.shaderData?.variantName==="globe",G=X&&X.defaultProjectionData?X.defaultProjectionData.mainMatrix:X;let V=!1,ht=null;const et=l?k():null,j=et?at(et):null;if(j&&B>=Q){const Z=Mt(j);n.children.forEach(Pe=>{Pe.isGroup&&Pe!==c&&(Pe.visible=Pe===Z)}),Z.updateMatrixWorld(!0);const[yt,lt]=j.data.origin,It=Z.userData.baseElevation;i.projectionMatrix=new Ye().fromArray(G).multiply(new Ye().fromArray(Sn([yt,lt],It,S)));const jt=Z.userData.uniforms,Ct=new ya(0,0,1,0).applyMatrix4(i.projectionMatrix.clone().invert());Math.abs(Ct.w)>1e-12&&jt.uEye.value.set(Ct.x/Ct.w,Ct.y/Ct.w,Ct.z/Ct.w);const mt=ke(14.5,17.5,B);jt.uFade.value=j.grounded?1:0;const[Pt,Kt]=Z.userData.local([ce.lng,ce.lat]);Z.userData.updateNear({eye:[Pt-Te[0]*Ze,Kt-Te[1]*Ze],forward:Te,ahead:Ze*.6,enabled:j.grounded&&B>=pt});for(const Pe of["ink","ink-near","ink-back"]){const Xe=Z.getObjectByName(Pe);Xe&&(Xe.material.uniforms.uOpacity.value=.25+.65*mt)}const Dt=new ya(Pt+Te[0]*6e4,0,Kt+Te[1]*6e4,1).applyMatrix4(i.projectionMatrix);let oe=null;for(const Pe of c.children)oe=Pe.userData.uniforms,oe.uHorizon.value=Dt.w>0?Dt.y/Dt.w:2,oe.uBearing.value=Qe,oe.uTanHalf.value.set(fe*(Lt/te),fe),oe.uShow.value=ke(16,17.5,B);c.visible=Dt.w>0&&oe.uHorizon.value<1.05&&B>=16;const Ee=Math.max(.02,ke(Q,it,B));jt.uRise.value=Ee,Z.scale.set(1,1,1),Z.updateMatrixWorld(!0),Z.userData.cull(i.projectionMatrix,c.visible&&B>=17,B<N,B>=Q+1.2),s.resetState(),B<ft&&e.terrain&&s.clearDepth(),jt.uDeep.value=B<ft&&e.terrain?0:1,s.render(n,i),l&&typeof window<"u"&&(window.__cityCam=i.projectionMatrix.clone()),c.visible=!1,V=!0,ht=Z.userData.stats()}else if(B>=Za&&!l){const Z=k(),yt=Z?dt(Z):null;if(yt){const lt=Rt(yt);n.children.forEach(jt=>{jt.isGroup&&(jt.visible=jt===lt)}),lt.userData.ink.opacity=.25+.3*ke(Za,16.5,B),lt.updateMatrixWorld(!0);const It=e.terrain?tt(yt.origin.lng,yt.origin.lat)??0:0;i.projectionMatrix=new Ye().fromArray(G).multiply(new Ye().fromArray(Sn([yt.origin.lng,yt.origin.lat],It,S))),s.resetState(),e.terrain&&s.clearDepth(),s.render(n,i),V=!0}}for(const Z of rn){if(!hi(Z,r))continue;const yt=os(Z.lat,B),lt=Number(Z.length_m)||100,It=V&&Z.city_look?1:fi(lt,yt,Jr(B)),jt=lt*It/yt,Ct=e.project([Z.lng,Z.lat]);if(Ct.x<-jt||Ct.x>Lt+jt||Ct.y<-jt||Ct.y>te+jt)continue;const mt=V?null:v(Z),Pt=mt?ti(B):0;xt.push({lm:Z,x:Ct.x,y:Ct.y,r:Math.max(jt*.55,14)});const Kt=Pt<1?u(Z):null;if(Kt){n.children.forEach(oe=>{oe.isGroup&&(oe.visible=oe===Kt)}),Kt.scale.setScalar(It),Kt.updateMatrixWorld(!0),Kt.userData.fade&&(Kt.userData.fade.value=1-Pt),Jn.opacity=(1-Pt)*ii(jt)*(l?.55+.45*(1-ke(150,450,je(Z.lng,Z.lat))):1);const Dt=Kt.getObjectByName("amphitheatre-ink");if(Dt){const oe=6.7*te/(Math.max(1,je(Z.lng,Z.lat))*2*fe);Dt.userData.ownFade||(Dt.material.uniforms.uFade={value:1},Dt.userData.ownFade=!0),Dt.material.uniforms.uOpacity.value=(1-Pt)*(.3+.5*ke(4,18,oe))}i.projectionMatrix=new Ye().fromArray(G).multiply(new Ye().fromArray(Sn([Z.lng,Z.lat],Jt(Z)??ko(Z),S))),s.resetState(),e.terrain&&!V&&s.clearDepth(),s.render(n,i)}if(Pt>0){const Dt=ke(Ja[0],Ja[1],B),oe=90-e.getPitch(),Ee=Math.min(oe,Yr),Pe=(Ee+(oe-Ee)*Dt)*Math.PI/180,Xe=1+(1/mt.userData.heightScale-1)*Dt;b.makeRotationY((e.getBearing()-(Number(Z.bearing)||0))*Math.PI/180),z.makeScale(1,Xe,1),mt.matrix.makeRotationX(Pe).multiply(b).multiply(z),mt.matrixWorldNeedsUpdate=!0,mt.updateMatrixWorld(!0);const Ro=jt/lt;g.projectionMatrix.set(2*Ro/Lt,0,0,2*Ct.x/Lt-1,0,2*Ro/te,0,1-2*Ct.y/te,0,0,-1/(2*lt),.3,0,0,0,1);const oo=typeof window<"u"&&window.devicePixelRatio||1;p.uFade.value=Pt,p.uResolution.value.set(A.drawingBufferWidth,A.drawingBufferHeight),p.uPx.value=oo*(.85+.35*ke(30,90,jt));const uo=mt.getObjectByName("amphitheatre-far-outline").material.uniforms;uo.uOutlinePx.value=oo*1.4,uo.uOpacity.value=Pt,mt.getObjectByName("amphitheatre-far-ink").material.uniforms.uOpacity.value=.92*Pt,n.children.forEach(po=>{po.isGroup&&(po.visible=po===mt)}),s.resetState(),s.clearDepth(),s.render(n,g)}}s.resetState(),l&&typeof window<"u"&&(window.__cityStats={calls:s.info.render.calls,triangles:s.info.render.triangles,city:ht})}};e.addLayer(zt);const nt=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],Vt=()=>nt.some(A=>e[A]?.isEnabled?.()),Bt=A=>xt.find(X=>Math.hypot(A.x-X.x,A.y-X.y)<=X.r);let Ot=!1;const wt=A=>{const X=nt.filter(Lt=>e[Lt]?.isEnabled?.());X.forEach(Lt=>e[Lt].disable()),Ot=!0;const B=()=>{Ot=!1,X.forEach(Lt=>e[Lt]?.enable?.())};e.once("moveend",B);const q=l?kt():null;if(q){q.fov&&e.setVerticalFieldOfView(q.fov),e.flyTo({center:q.center,zoom:Math.min(q.zoom,e.getMaxZoom()),pitch:q.pitch,bearing:q.bearing,duration:7e3,essential:!0});return}e.flyTo({center:[A.lng,A.lat],zoom:Math.min($n,e.getMaxZoom()),pitch:ei,bearing:e.getBearing(),duration:oi,essential:!0})},ie=A=>{if(Ot||!Vt())return;const X=Bt(A.point);X&&e.getZoom()<$n-.5&&wt(X.lm)},le=A=>{const X=!Ot&&Vt()&&Bt(A.point)&&e.getZoom()<$n-.5;e.getCanvas().style.cursor=X?"pointer":""};return e.on("click",ie),e.on("mousemove",le),{setYear(A){r=Number(A),e.triggerRepaint()},flyTo(A){const X=rn.find(B=>B.id===A);X&&wt(X)},destroy(){e.off("click",ie),e.off("mousemove",le),e.off("moveend",Et),e.off("zoomend",Et),e.off("zoom",Et);for(const A of D.values())A!=="pending"&&A.removeGround?.();try{K&&e.setTerrain(null)}catch{}try{e.getLayer("map-landmarks")&&e.removeLayer("map-landmarks")}catch{}try{e.getLayer(M)&&e.removeLayer(M),e.getSource(M)&&e.removeSource(M)}catch{}n.traverse(A=>{A.geometry?.dispose?.(),A.material!==Jn&&A.material?.dispose?.()})}}}export{Dn as CITIES,He as CITY_ZOOM,Za as FABRIC_ZOOM,Yr as FAR_ELEV,Ya as FAR_FADE,Ja as FAR_MORPH,Xa as ICON_MIN_PX,mn as ICON_PX,rn as LANDMARKS,Si as addMapLandmarks,ti as farShare,Jr as iconPx,fi as iconScale,ii as inkAt,os as metresPerPixel,hi as standsIn};
