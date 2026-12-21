import{Color as St,BufferGeometry as Xe,Float32BufferAttribute as Ao,Mesh as to,MeshLambertMaterial as da,DoubleSide as Yo,LineSegments as pa,EdgesGeometry as ma,LineBasicMaterial as ga,Group as fo,Vector3 as je,Vector2 as Po,ShaderMaterial as No,InstancedMesh as ya,InstancedBufferAttribute as va,BufferAttribute as Ct,InstancedBufferGeometry as Oa,InstancedInterleavedBuffer as Da,InterleavedBufferAttribute as Tn,Matrix4 as oo,Quaternion as $a,DataTexture as ws,RedFormat as Ms,UnsignedByteType as Ha,NearestFilter as ks,FloatType as ja,Frustum as Ua,Sphere as Ba,BackSide as Ga,Camera as zs,Scene as Va,AmbientLight as Ka,DirectionalLight as Qa,WebGLRenderer as Za,Vector4 as As,Box3 as Xa}from"./three.module-CpB-wl7P.js";import{G as ba}from"./GLTFLoader-Cx-cYDhM.js";import{a as Pn}from"./maplibre-compat-DILjYZnq.js";import{_ as Ss}from"./vite-helpers-DqutJMZx.js";import{w as Ja}from"./lesson-map-Ey1TtnbV.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const Ya=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],t0=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],yn={landmarks:Ya,cities:t0},_s=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],Es=["#c8835f","#bf7756","#cf9068","#b86f4f"],e0="#4e3a2a",Fs=.4,o0=.45,Is=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},n0=(e,t,o)=>{const r=o<8?2+Math.floor(e()*2):3+Math.floor(e()*3);return Math.min(r*3.3,6+Math.max(t,o))};function s0(e,t,o=()=>0){const r=111320*Math.cos(t.lat*Math.PI/180),i=110574,s=o(t.lng,t.lat),h=Is(e.length*7919),a=[],l=[],m=new St,d=(k,E,O,V)=>{a.push(...k,...E,...O);for(let S=0;S<3;S++)l.push(V.r,V.g,V.b)},f=(k,E,O,V,S)=>{d(k,E,O,S),d(k,O,V,S)},y=k=>Math.hypot((k[0]-t.lng)*r,(k[1]-t.lat)*i),u=Math.min(...[0,1].map(k=>Math.max(...e.map(E=>Math.abs((E[k]-(k?t.lat:t.lng))*(k?i:r))))))||1,g=Is(4243),p=e.filter(k=>{const E=y(k)/u;return E<.6||g()>(E-.6)/.4});for(const[k,E,O,V,S,T]of p){const C=T&&T>3?Math.min(T,30):n0(h,O,V),st=(k-t.lng)*r,W=-(E-t.lat)*i,H=o(k,E)-s,at=S*Math.PI/180,ft=[Math.sin(at),-Math.cos(at)],_t=[Math.cos(at),Math.sin(at)],Tt=(It,Y,jt)=>[st+ft[0]*It+_t[0]*Y,jt,W+ft[1]*It+_t[1]*Y],Ft=O/2,Pt=V/2;m.set(_s[Math.floor(h()*_s.length)]).multiplyScalar(.94+h()*.1);const X=m.clone().multiplyScalar(.9),gt=[[-Ft,-Pt],[Ft,-Pt],[Ft,Pt],[-Ft,Pt]];for(let It=0;It<4;It++){const[Y,jt]=gt[It],[Xt,Lt]=gt[(It+1)%4],Et=H+C*.3;f(Tt(Y,jt,H),Tt(Xt,Lt,H),Tt(Xt,Lt,Et),Tt(Y,jt,Et),X),f(Tt(Y,jt,Et),Tt(Xt,Lt,Et),Tt(Xt,Lt,H+C),Tt(Y,jt,H+C),m)}const tt=new St(Es[Math.floor(h()*Es.length)]).multiplyScalar(.95+h()*.1),Wt=tt.clone().multiplyScalar(.82),Ut=Ft+Fs,ut=Pt+Fs,L=Math.min(ut*o0,6),D=Math.max(0,Ut-ut),nt=H+C+L,xt=[Tt(-Ut,-ut,H+C),Tt(Ut,-ut,H+C),Tt(Ut,ut,H+C),Tt(-Ut,ut,H+C)],Ht=Tt(-D,0,nt),wt=Tt(D,0,nt);f(xt[0],xt[1],wt,Ht,tt),f(xt[2],xt[3],Ht,wt,Wt),d(xt[1],xt[2],wt,tt),d(xt[3],xt[0],Ht,Wt)}const c=new Xe;c.setAttribute("position",new Ao(a,3)),c.setAttribute("color",new Ao(l,3)),c.computeVertexNormals();const v=new to(c,new da({vertexColors:!0,flatShading:!0,side:Yo})),b=new pa(new ma(c,30),new ga({color:e0,transparent:!0,opacity:.45})),z=new fo;return z.add(v,b),z.traverse(k=>{k.frustumCulled=!1}),z.userData.ink=b.material,z}const a0="#eee0c6",xa="#ead6b8",wa="#cbe4f8",Mn="#f4f1e6",r0="#b4c296",i0="#c6d1bd",l0="#dfeaf2",Ze="#3a2a1e",Vo=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],Ts=["#f2d7a8","#efcaa8"],Qo=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],Zo="#faebd3",is="#e6c88e",vn="#fbf3e6",Ps="#fff8ef",Rs="#ecdcbc",To="#d9e3bd",Qn="#eadcbd",Cs="#7c7690",c0="#fdf5e8",f0="#8f7862",h0="#8f7862",u0="#6b5747",d0="#b98a5c",p0="#9a6f47",m0="#e2ab85",g0="#efe2c6",Ls=["#f6eeda","#edd9b8","#e6c4a2"],y0="#b9cfd2",Ma="#c3d2a0",Zn=["#999e50","#8a9248","#a3a657"],v0="#c4c56f",b0="#717a40",ls="#a07c58",x0={azimuth:315,altitude:50},w0=(e=x0)=>{const t=e.azimuth*Math.PI/180,o=e.altitude*Math.PI/180;return new je(Math.sin(t)*Math.cos(o),Math.sin(o),-Math.cos(t)*Math.cos(o)).normalize()},Xn={landmark:1.6,eave:1.65,corner:1.3,side:1.4,ridge:1.1,frame:.85,fine:.7,scallop:.7},M0=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],k0="#2a1c11",z0="#a9d6f5",A0="#fdfbf6",S0="#9fbfd6",Ws=.045,_0=.06,no=.48,E0=.42,Rn=.52,Jn=.15,F0=.045,Xo=64,Bt={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},Yn=[650,3600],ts=[500,1300],I0=e=>({haze:[Math.max(Yn[0],e*1.3),Math.max(Yn[1],e*3)],ink:[Math.max(ts[0],e*1.2),Math.max(ts[1],e*2.6)]}),ho=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new Po(...Yn)},uInkFade:{value:new Po(...ts)},uPx:{value:1},uResolution:{value:new Po(1,1)},uFade:{value:1},uSunDir:{value:w0()},uHazeCol:{value:new St(a0)},uShadeMul:{value:ka()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uDeep:{value:0},uEye:{value:new je(0,1e6,0)}});function ka(e=c0){const t=new St(e);return new je(t.r,t.g,t.b)}const T0=`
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
  vec2 uv2 = ruv / ${Xo.toFixed(1)};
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
}`,P0=`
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
const float ROUND = ${Jn.toFixed(3)};
const float LIP = ${F0.toFixed(3)};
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
  vec2 gq0 = q * vec2(${no.toFixed(2)}, ${Rn.toFixed(2)}) + id * 3.7;
  float mott = vnoise(gq0 * 9.0) * 0.6 + vnoise(gq0 * 23.0) * 0.4 - 0.5;
  clay *= 1.0 + 0.22 * mott;
  clay *= 1.0 - 0.16 * smoothstep(0.55, 1.0, q.y);                    // dirt washed down against the tile above

  float dark = 0.38 * (1.0 - smoothstep(0.30, 0.92, lit)) + 0.32 * shadow;
  vec3 c3 = clay * mix(vec3(1.0), vec3(0.58, 0.42, 0.36), clamp(dark * 1.7, 0.0, 1.0));
  c3 *= 1.0 + 0.16 * smoothstep(0.86, 0.99, lit) * (1.0 - shadow);     // the light on the round
  c3 = mix(c3, clay * vec3(0.30, 0.19, 0.15), 0.85 * smoothstep(0.62, 0.95, depth));   // the channel
  vec3 pen3 = vec3(0.075, 0.042, 0.028);
  float mPx = ${no.toFixed(2)} * fw.x;                                   // metres to a pixel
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

  vec3 col = vColor * (1.0 + ${Ws.toFixed(3)} * drift(vWorld));

  if (abs(vMat - 1.0) < 0.5) {
    // The roof field, drawn as the target's pen draws a near roof: every curved tile a little barrel, lit on its round
    // and darker into the joints, its lower end a scalloped arc, and a fine pen line along that arc and up every joint
    // (the course lines the target inks one by one). Tile to tile the clay varies. Everything fades with the size of
    // a course on screen, so a far roof is a calm wash.
    vec2 t = vRuv / vec2(${no.toFixed(2)}, ${Rn.toFixed(2)});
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
      vec2 perM = 1.0 / vec2(${no.toFixed(2)}, ${Rn.toFixed(2)});
      vec3 V = normalize(vWorld - uEye);
      vec2 dir = vec2(dot(V, Eu), dot(V, Sv)) * perM / max(-dot(V, N), 0.2);   // tiles travelled per metre of depth
      vec3 sun = normalize(uSunDir);
      vec3 L = vec3(dot(sun, Eu), dot(sun, Sv), max(dot(sun, N), 0.25));
      vec3 base = vColor * (1.0 + ${Ws.toFixed(3)} * drift(vWorld)) * (1.0 + 0.14 * tilePatch);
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
    float t = vRuv.y / ${E0.toFixed(2)};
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

  col *= 1.0 - ${_0.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
}`;function Wo(e=ho(),t={}){const o=new No({uniforms:e,vertexShader:T0,fragmentShader:P0,vertexColors:!0,side:Yo,transparent:!1,depthWrite:!0,depthTest:!0});return o.defines={},t.variants&&(o.defines.VARIANTS=""),t.hideNear&&(o.defines.HIDE_NEAR=""),o}const Ns=19,qs=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],R0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],C0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function tn(e=0){const t=[],o=[],r=[],i=[];let s=0;const h=(m,d,f,y,u=1,g=null)=>{let p=R0(qs(d,m),qs(f,m)),[c,v,b]=g??[[0,0],[0,0],[0,0]];const z=C0(p,y)<0;z&&([d,f]=[f,d],[v,b]=[b,v],p=p.map(S=>-S));const k=Math.hypot(...p);if(k<1e-12)return;let[E,O,V]=Array.isArray(u)?u:[u,u,u];z&&([O,V]=[V,O]);for(const[S,T,C]of[[m,c,E],[d,v,O],[f,b,V]])t.push(S[0],S[1],S[2]),o.push(p[0]/k,p[1]/k,p[2]/k),r.push(C,C,C),i.push(T[0],T[1]);s++};return{tri:h,quad:(m,d,f,y,u,g=1,p=null)=>{h(m,d,f,u,g,p&&[p[0],p[1],p[2]]),h(m,f,y,u,g,p&&[p[0],p[2],p[3]])},finish:()=>{const m=new Xe,d=t.length/3;return m.setAttribute("position",new Ct(new Float32Array(t),3)),m.setAttribute("normal",new Ct(new Float32Array(o),3)),m.setAttribute("color",new Ct(new Float32Array(r),3)),m.setAttribute("height",new Ct(new Float32Array(d).fill(10),1)),m.setAttribute("mat",new Ct(new Float32Array(d).fill(e),1)),m.setAttribute("ruv",new Ct(new Float32Array(i),2)),m.userData.triangles=s,m},count:()=>s}}function so(e,t,o,r,i,s){e.push(o[0],o[1],o[2],0,r[0],r[1],r[2],0,i[0],i[1],i[2],0,t[0],t[1],t[2],1,s.r,s.g,s.b)}function Mo(e,t,o,r=256){let i=null;const s=new fo;s.name=`piece-${o}`;const h=a=>{i&&(s.remove(i),i.dispose()),i=new ya(e,t,a),i.instanceColor=new va(new Float32Array(a*3),3),i.frustumCulled=!1,i.name=o,i.count=0,s.add(i)};return h(r),{object:s,get mesh(){return i},get count(){return i.count},triangles:()=>i.count*(e.userData.triangles??0),fill(a){let l=0;for(const y of a)l+=y.length/Ns;l>i.instanceMatrix.count&&h(Math.ceil(l*1.3));const m=i.instanceMatrix.array,d=i.instanceColor.array;let f=0;for(const y of a)for(let u=0;u<y.length;u+=Ns,f++){for(let g=0;g<16;g++)m[f*16+g]=y[u+g];d[f*3]=y[u+16],d[f*3+1]=y[u+17],d[f*3+2]=y[u+18]}i.count=l,i.visible=l>0,i.instanceMatrix.needsUpdate=!0,i.instanceColor.needsUpdate=!0},dispose(){i.dispose(),e.dispose()}}}const pn=.15,Cn=.17,za=(e,t)=>Array.from({length:t+1},(o,r)=>{const i=Math.PI*(1-r/t);return[Math.cos(i)*e,Math.sin(i)*e]});function L0(){const e=tn(Bt.plaster),t=Jn+.004,o=-.1,r=.08,i=za(1,4).map(([a,l])=>[a*no*.47,l*Jn-t]);for(let a=0;a<4;a++){const[l,m]=[i[a],i[a+1]],d=[(l[0]+m[0])/2,(l[1]+m[1])/2+t,0];e.quad([l[0],l[1],o],[m[0],m[1],o],[m[0],m[1],r],[l[0],l[1],r],d,1)}const s=[0,-t+.012,r];for(let a=0;a<4;a++)e.tri(s,[i[a][0],i[a][1],r],[i[a+1][0],i[a+1][1],r],[0,0,1],[.12,a===0?.3:.38,a===3?.3:.38]);const h=no/2;return e.quad([-h,-t,r+.01],[h,-t,r+.01],[h,-.004,-.06],[-h,-.004,-.06],[0,1,1],.6),e.finish()}function W0(){const e=tn(Bt.cover),t=za(1,4);for(let o=0;o<4;o++){const[r,i]=[t[o],t[o+1]],s=[(r[0]+i[0])/2,(r[1]+i[1])/2,0];e.quad([r[0],r[1],0],[i[0],i[1],0],[i[0],i[1],1],[r[0],r[1],1],s,1,[[0,0],[0,0],[0,Xo],[0,Xo]])}for(const[o,r]of[[0,-1],[1,1]])for(let i=1;i<4;i++)e.tri([t[0][0],t[0][1],o],[t[i][0],t[i][1],o],[t[i+1][0],t[i+1][1],o],[0,0,r],.9);return e.finish()}function N0(){const e=tn(Bt.plaster),t=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],o=.06,r=.01;for(let i=0;i<t.length-1;i++){e.tri([0,0,o],[t[i][0],t[i][1],o],[t[i+1][0],t[i+1][1],o],[0,0,1],1);const s=[(t[i][0]+t[i+1][0])/2,(t[i][1]+t[i+1][1])/2-.12,0];e.quad([t[i][0],t[i][1],r],[t[i+1][0],t[i+1][1],r],[t[i+1][0],t[i+1][1],o],[t[i][0],t[i][1],o],s,.85)}return e.tri([t[0][0],0,r],[t[3][0],t[3][1],r],[t[6][0],0,r],[0,0,-1],.8),e.tri([t[1][0],t[1][1],r],[t[3][0],t[3][1],r],[t[5][0],t[5][1],r],[0,0,-1],.8),e.finish()}const Ro=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Co=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],mn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],bn=e=>{const t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function gn(e,t,o){const r=Ro(t,e),i=Math.hypot(...r)||1,s=[r[0]/i,r[1]/i,r[2]/i],h=Ro(o,e),a=mn(h,s),l=bn([h[0]-s[0]*a,h[1]-s[1]*a,h[2]-s[2]*a]);let m=Co(s,l);return m[1]<0&&(m=m.map(d=>-d)),{e:s,f:l,n:m,len:i,uv:d=>{const f=Ro(d,e);return[mn(f,s)-i/2,mn(f,l)]}}}const q0=e=>e<.5?0:2*Math.floor((e/2-.16)/no)+1;function O0(e,t,o,r,i,s=null,h=i){const a=gn(t,o,r),l=q0(a.len),m=a.f.map(p=>-p),d=a.n,f=Co(d,m),y=[0,1,0],u=bn([a.e[0],0,a.e[2]]);let g=Co(u,y);mn(g,m)<0&&(g=g.map(p=>-p));for(let p=-(l-1)/2;p<=(l-1)/2;p++){const c=a.len/2+p*no,v=[t[0]+a.e[0]*c,t[1]+a.e[1]*c,t[2]+a.e[2]*c];so(e,v,f,d,m,i),s&&so(s,[v[0]+d[0]*.02,v[1]+d[1]*.02,v[2]+d[2]*.02],Co(y,g),y,g,h)}return l}function D0(e,t,o,r,i=pn){const s=Math.hypot(...Ro(o,t));if(s<.3)return;const h=.8*i/s,a=Ro(o,t);t=[t[0]-a[0]*h,t[1]-a[1]*h,t[2]-a[2]*h],o=[o[0]+a[0]*h,o[1]+a[1]*h,o[2]+a[2]*h];const l=Ro(o,t);let m=Co([0,1,0],l);Math.hypot(...m)<1e-6&&(m=[1,0,0]),m=bn(m);const d=bn(Co(l,m)),f=.25*i;so(e,[t[0]-d[0]*f,t[1]-d[1]*f,t[2]-d[2]*f],m.map(y=>y*i),d.map(y=>y*i),l,r)}function $0(){const e=tn(Bt.timber),t=.5,o=[[[-t,-t,t],[t,-t,t],[t,t,t],[-t,t,t],[0,0,1],1],[[-t,-t,-t],[t,-t,-t],[t,t,-t],[-t,t,-t],[0,0,-1],1],[[t,-t,-t],[t,-t,t],[t,t,t],[t,t,-t],[1,0,0],1],[[-t,-t,-t],[-t,-t,t],[-t,t,t],[-t,t,-t],[-1,0,0],1],[[-t,t,-t],[t,t,-t],[t,t,t],[-t,t,t],[0,1,0],1.04],[[-t,-t,-t],[t,-t,-t],[t,-t,t],[-t,-t,t],[0,-1,0],.78]];for(const[r,i,s,h,a,l]of o)e.quad(r,i,s,h,a,l);return e.finish()}const xn=[0,1,0],co=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],es=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function He(e,t,o,r,i,s,h,a,l){so(e,t.at(o,r,i),co(t.dir,s),co(xn,h),co(t.out,a),l)}function bo(e,t,o,r,i,s){const h=t.at(o[0],o[1],o[2]),a=t.at(r[0],r[1],r[2]),l=[a[0]-h[0],a[1]-h[1],a[2]-h[2]],m=Math.hypot(...l);if(m<1e-6)return;let d=es(l,Math.abs(l[1])/m>.99?t.out:xn);const f=Math.hypot(...d)||1;d=co(d,i/f);let y=es(d,l);const u=Math.hypot(...y)||1;y=co(y,i/u),so(e,[(h[0]+a[0])/2,(h[1]+a[1])/2,(h[2]+a[2])/2],l,y,d,s)}const Ke={w:.36,h:1.15,t:.04},Os=[0,20,150,168];function H0(e,t,o,r,i,s,h,a){const l=h*Math.PI/180,m=-s*Math.cos(l),d=Math.sin(l),f=[o+s*i,.03],y=f[0]+m*Ke.w/2,u=f[1]+d*Ke.w/2,g=[t.dir[0]*m+t.out[0]*d,0,t.dir[2]*m+t.out[2]*d];let p=es(g,xn);p[0]*t.out[0]+p[2]*t.out[2]<0&&(p=co(p,-1)),so(e,t.at(y,r+Ke.h/2,u),co(g,Ke.w),co(xn,Ke.h),co(p,Ke.t),a);const c=[];for(const b of[.22,.78]){const z=r+Ke.h*b,k=E=>{const O=t.at(f[0]+m*Ke.w*E,z,f[1]+d*Ke.w*E);return[O[0]+p[0]*.03,O[1],O[2]+p[2]*.03]};c.push([k(.08),k(.92)])}const v=b=>{const z=t.at(f[0]+m*Ke.w*.5,b,f[1]+d*Ke.w*.5);return[z[0]+p[0]*.03,z[1],z[2]+p[2]*.03]};return c.push([v(r+.04),v(r+Ke.h-.04)]),c}function j0(e,t,o,r,i,s,h,a,l){const d=i+.14,f=r-o,y=(o+r)/2,u=[],g=f>3.6,p=g?.13:.08,c=g?.12:.08,v=g?.085:.05;He(e,t,y,i+.14/2+.02,s/2,f,.1,s,a);const b=g?Math.max(5,Math.round(f/.9)+1):f>2.8?4:3;for(let S=0;S<b;S++)He(e,t,o+.12+(f-.24)*S/(b-1),i-.05,(s+.12)/2,.12,.14,s+.12,l);g&&He(e,t,y,i-.02,s+.02,f+.1,.2,.1,l);const z=s-.05,k=g?Math.max(3,Math.round(f/1.25)):0,E=g?Array.from({length:k+1},(S,T)=>o+.06+(f-.12)*T/k):f>2.6?[o+.05,y,r-.05]:[o+.05,r-.05];for(const S of E)He(e,t,S,d+h/2+(g?.06:0),z,p,h+(g?.12:0),p,a);for(const S of[o+.05,r-.05])He(e,t,S,d+h/2,.05,p,h,p,l);for(const[S,T]of[[d+h,c],[d+.12,g?.09:.06]]){He(e,t,y,S,z,f,T,g?.11:.08,a);for(const C of[o+.05,r-.05])He(e,t,C,S,s/2,.07,T,s,l)}const O=d+.15,V=d+h-.04;for(let S=0;S<E.length-1;S++){const[T,C]=[E[S]+p/2,E[S+1]-p/2];bo(e,t,[T,O,z],[C,V,z],v,a),bo(e,t,[T,V,z],[C,O,z],v,a),g||u.push([t.at(T,O,z+.04),t.at(C,V,z+.04)],[t.at(T,V,z+.04),t.at(C,O,z+.04)])}for(const S of[o+.05,r-.05])bo(e,t,[S,O,.08],[S,V,z-.04],v,l),bo(e,t,[S,V,.08],[S,O,z-.04],v,l);if(g){const S=E.filter((T,C)=>C===0||C===E.length-1||C%2===0);for(const T of S){const C=Math.min(Math.max(T,o+.25),r-.25);He(e,t,C,i-.55,.05,.16,.95,.1,l),bo(e,t,[C,i-.92,.1],[C,i-.1,s*.78],.11,l),bo(e,t,[C,i-.13,.08],[C,i-.13,s*.85],.1,l)}}else for(const S of[o+.3,r-.3])bo(e,t,[S,i-.8,.04],[S,i-.1,s*.82],.1,l);return u}const os=1e-9,Ds=e=>{let t=0;for(let o=0;o<e.length;o++){const r=e[o],i=e[(o+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t};function U0(e){let t=e.map(a=>[a[0],a[1]]),o=e.map((a,l)=>l),r=e.map((a,l)=>l);if(Ds(t)<0){const a=t.length;t=t.slice().reverse(),o=t.map((l,m)=>(2*a-2-m)%a),r=r.slice().reverse()}const i=[],s=[{pts:t,src:o,vid:r}];let h=0;for(;s.length&&h++<40;){const a=s.pop(),l=a.pts.length;if(l<3)continue;let m=-1;for(let c=0;c<l&&m<0;c++){const v=a.pts[(c+l-1)%l],b=a.pts[c],z=a.pts[(c+1)%l],k=[b[0]-v[0],b[1]-v[1]],E=[z[0]-b[0],z[1]-b[1]],O=Math.hypot(...k)*Math.hypot(...E);O>os&&(k[0]*E[1]-k[1]*E[0])/O<-.1&&(m=c)}if(m<0||l<4){i.push(a);continue}const d=a.pts[m],f=a.pts[(m+l-1)%l],y=[d[0]-f[0],d[1]-f[1]];let u=null;for(let c=0;c<l;c++){if(c===m||c===(m+l-1)%l)continue;const v=a.pts[c],b=a.pts[(c+1)%l],z=[b[0]-v[0],b[1]-v[1]],k=y[0]*z[1]-y[1]*z[0];if(Math.abs(k)<os)continue;const E=((v[0]-d[0])*z[1]-(v[1]-d[1])*z[0])/k,O=((v[0]-d[0])*y[1]-(v[1]-d[1])*y[0])/k;E>1e-6&&O>=-1e-6&&O<=1+1e-6&&(!u||E<u.t)&&(u={t:E,m:c,s:O,at:[d[0]+y[0]*E,d[1]+y[1]*E]})}if(!u){i.push(a);continue}const g={pts:[],src:[],vid:[]},p={pts:[],src:[],vid:[]};for(let c=m;g.pts.push(a.pts[c]),g.src.push(a.src[c]),g.vid.push(a.vid[c]),c!==u.m;c=(c+1)%l);u.s<1-1e-6?(g.pts.push(u.at),g.src.push(-1),g.vid.push(-1)):g.src[g.src.length-1]=-1,u.s<1-1e-6&&(p.pts.push(u.at),p.src.push(a.src[u.m]),p.vid.push(-1));for(let c=(u.m+1)%l;c!==m;c=(c+1)%l)p.pts.push(a.pts[c]),p.src.push(a.src[c]),p.vid.push(a.vid[c]);p.pts.push(d),p.src.push(-1),p.vid.push(a.vid[m]),s.push(g,p)}return i.push(...s),i.filter(a=>a.pts.length>=3&&Math.abs(Ds(a.pts))>.02)}const Ln=(e,t,o)=>{const r=[],i=e.length;for(let s=0;s<i;s++){const h=e[s],a=e[(s+1)%i],l=t(h),m=t(a),d=l<=1e-9,f=m<=1e-9;if(d&&r.push(h),d!==f){const y=l/(l-m),u={x:h.x+(a.x-h.x)*y,z:h.z+(a.z-h.z)*y,label:d?o:h.label};r.push(u)}}return r};function B0(e,t,o=null,r=null){const i=e.length,s=e.map((u,g)=>{const p=e[(g+1)%i],c=Math.hypot(p[0]-u[0],p[1]-u[1])||1,v=(p[0]-u[0])/c,b=(p[1]-u[1])/c;return{a:u,nx:-b,nz:v,len:c}}),h=(u,g,p)=>(g-s[u].a[0])*s[u].nx+(p-s[u].a[1])*s[u].nz,a=u=>s[u].len<1?0:t[u].over||0;let l=e.map((u,g)=>{const p=(g+i-1)%i,c=a(p),v=a(g);if(o?.has(g))return{x:u[0],z:u[1],label:`P${g}`};const b=s[p].nx*s[g].nz-s[p].nz*s[g].nx;if(Math.abs(b)<.2){const S=Math.min(c,v),T=s[p].nx+s[g].nx,C=s[p].nz+s[g].nz,st=Math.hypot(T,C)||1;return{x:u[0]-T/st*S,z:u[1]-C/st*S,label:`P${g}`}}const z=(-c*s[g].nz+v*s[p].nz)/b,k=(-v*s[p].nx+c*s[g].nx)/b,E=Math.hypot(z,k),O=1.5*Math.max(c,v,.01),V=E>O?O/E:1;return{x:u[0]+z*V,z:u[1]+k*V,label:`P${g}`}});for(let u=0;u<i;u++)a(u)>0||s[u].len<.05||(l=Ln(l,g=>-h(u,g.x,g.z),`P${u}`));for(const u of r??[])l=Ln(l,g=>-((g.x-u.a[0])*u.n[0]+(g.z-u.a[1])*u.n[1]),`P${u.edge}`);const m=[],d=new Map;for(let u=0;u<i;u++){if(!t[u].eave||s[u].len<.05)continue;const g=m.find(p=>s[u].nx*s[p].nx+s[u].nz*s[p].nz>.9995&&Math.abs(h(p,s[u].a[0],s[u].a[1]))<.05);if(g!==void 0){d.get(g).push(u);continue}m.push(u),d.set(u,[u])}const f=[];let y=0;for(const u of m){let g=l;for(const p of m)if(p!==u&&(g=Ln(g,c=>h(u,c.x,c.z)-h(p,c.x,c.z),`F${p}`),g.length<3))break;if(!(g.length<3)){g=g.map(p=>({...p,d:h(u,p.x,p.z)}));for(const p of g)y=Math.max(y,p.d);f.push({edge:u,group:d.get(u),ring:g})}}return{faces:f,maxD:y,dist:h,eaves:m}}function G0(e,t,o){const r=e.length,i=e[t],s=e[(t+1)%r];if(!o.eaves.length)return[{t:0,d:0},{t:1,d:0}];const h=m=>{const d=i[0]+(s[0]-i[0])*m,f=i[1]+(s[1]-i[1])*m;let y=1/0;for(const u of o.eaves)y=Math.min(y,o.dist(u,d,f));return Math.max(0,y)},a=[0,1],l=o.eaves.map(m=>[o.dist(m,i[0],i[1]),o.dist(m,s[0],s[1])]);for(let m=0;m<l.length;m++)for(let d=m+1;d<l.length;d++){const f=l[m][0]-l[d][0],y=l[m][1]-l[d][1];if(Math.abs(f-y)<os)continue;const u=f/(f-y);u>1e-4&&u<1-1e-4&&a.push(u)}return a.sort((m,d)=>m-d),a.filter((m,d)=>d===0||m-a[d-1]>1e-4).map(m=>({t:m,d:h(m)}))}const lo=3.2,Wn=.45,V0=.2,K0=.25,$s=Math.tan(15*Math.PI/180),Q0=Math.tan(22*Math.PI/180),cs=1.5,Z0=12,X0=60;let Hs=0;function Aa(e,t,o="house"){const r=Math.min(Number.isFinite(e)?Math.max(0,e):0,Z0),i=Math.min(Number.isFinite(t)?Math.max(0,t):0,X0);return(r!==e&&e>0||i!==t&&t>0)&&(!Hs&&typeof console<"u"&&console.warn(`[city] ${o}: walls ${e?.toFixed?.(1)} m + ${t?.toFixed?.(1)} m under the ground cut to ${r.toFixed(1)} + ${i.toFixed(1)} (a bad ground height; more may follow unlogged)`),Hs++),{podium:r,deep:i}}const J0=.5,Y0=350,tr=["insula","domus","shop","warehouse"],js=.12,Us=.9,Fo=1.4,sn=2.7,er=.1,Bs=1.3,or=.45,xe=.04,$e=1,nr=3,Ge=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},Ho=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],sr=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],ar=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ce=(e,t,o)=>Math.max(t,Math.min(o,e)),Be=[0,1,0];function Sa(e){const t=e.polygon.map(u=>[u[0],u[1]]);t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop();const o=t.length,r=new Set(e.shared??[]),i=t.reduce((u,g)=>u+g[0],0)/o,s=t.reduce((u,g)=>u+g[1],0)/o,h=e.front??[i,s],a=u=>{const g=t[u],p=t[(u+1)%o],c=p[0]-g[0],v=p[1]-g[1],b=c*c+v*v||1,z=ce(((h[0]-g[0])*c+(h[1]-g[1])*v)/b,0,1);return Math.hypot(h[0]-(g[0]+z*c),h[1]-(g[1]+z*v))};let l=-1;for(let u=0;u<o;u++)!r.has(u)&&(l<0||a(u)<a(l))&&(l=u);l<0&&(l=0);let m=0;for(let u=0;u<o;u++)m+=t[u][0]*t[(u+1)%o][1]-t[(u+1)%o][0]*t[u][1];m=Math.abs(m)/2;const d=t[l],f=t[(l+1)%o],y=Math.hypot(f[0]-d[0],f[1]-d[1])||1;return{poly:t,n:o,street:l,cx:i,cz:s,area:m,width:y,depth:m/y}}function rr(e,t){if(Math.max(1,e.floors|0||2)>=3)return"insula";if(e.shops)return"shop";const r=((e.seed??1)>>>3)%10;return t.area>=150&&r<2?"warehouse":t.area>=95&&t.depth>=9?"domus":"shop"}function ir(e,t,o,r=Ge(e.seed??1),i={}){const s=i.detail?1:0,h=s===1&&i.eaves!==!1,a=Ge(((e.seed??1)>>>0^2654435769)>>>0),l=Sa(e),{poly:m,n:d,street:f,cx:y,cz:u}=l,g=tr.includes(e.type)?e.type:rr(e,l),p=new Set(e.shared??[]),c=Math.max(1,e.floors|0||2),v=t-cs-(e.podium??0),b=Math.max(0,e.deep??0),z=v-b,k=t+c*lo;e.front;const E=new St(r()<.125?Ts[Math.floor(r()*Ts.length)]:Vo[Math.floor(r()*Vo.length)]),O=new St(Qo[Math.floor(r()*Qo.length)]).multiplyScalar(.93+r()*.12),V=n=>({eave:n.clone().multiplyScalar(1.03),ridge:n.clone().multiplyScalar(.94)}),S=O.clone().multiplyScalar(.7),T=V(O),C=V(O.clone().multiplyScalar(.94+r()*.1)),st=$s+r()*(Q0-$s),W=new St(m0).multiplyScalar(.95+r()*.1),H=(g==="warehouse"?r()<.6:g==="insula"&&r()<.15)&&!e.monument;e.monument&&E.set(Zo).lerp(new St(Vo[0]),.4);const at=g==="warehouse"&&H?W:E,ft=H?W:E,_t=at.clone().multiplyScalar(.76),Tt=at.clone().multiplyScalar(.88),Ft=ft.clone().multiplyScalar(.88),Pt=ft.clone().multiplyScalar(.74),X=E.clone().multiplyScalar(1.05),gt=E.clone().multiplyScalar(.86),tt=new St(h0),Wt=new St(f0),Ut=new St(d0),ut=new St(p0),L=new St(Zo);new St(ls);const D=[],nt=[],xt=[],Ht=[],wt=[],It=[],Y=[],jt=[],Xt=[],Lt=[],Et={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let Me=0,ye=0,ze=0,fe=0,ee=0,me=0;const ge=Ge(((e.seed??1)>>>0^5370206)>>>0),Ae=Ge(((e.seed??1)>>>0^239589)>>>0),Re=Ge(((e.seed??1)>>>0^41953)>>>0),ct=(n,x,M,R,$,q=0,P=Bt.plaster,j=null)=>{let[_,Z,rt]=Array.isArray($)?$:[$,$,$],[it,I,G]=j??[null,null,null],F=sr(Ho(x,n),Ho(M,n));ar(F,R)<0&&([x,M]=[M,x],[Z,rt]=[rt,Z],[I,G]=[G,I],F=[-F[0],-F[1],-F[2]]);const mt=Math.hypot(...F);if(!(mt<1e-9)){F=F.map(Rt=>Rt/mt);for(const[Rt,Yt,se]of[[n,_,it],[x,Z,I],[M,rt,G]])D.push(Rt[0],Rt[1],Rt[2]),nt.push(F[0],F[1],F[2]),xt.push(Yt.r,Yt.g,Yt.b),Ht.push(b>0&&Rt[1]<v-1e-4?Rt[1]-v:Math.max(0,Rt[1]-t)),wt.push(q),It.push(P),Y.push(se?se[0]:0,se?se[1]:0);Me++}},Nt=(n,x,M,R,$,q,P,j)=>{ct(n,x,M,$,q,P,j),ct(n,M,R,$,q,P,j)},w=(n,x,M,R,$)=>{const q=gn(n,x,M);ct(n,x,M,Be,[$.eave,$.eave,$.ridge],0,Bt.roof,[q.uv(n),q.uv(x),q.uv(M)]),R&&ct(n,M,R,Be,[$.eave,$.ridge,$.ridge],0,Bt.roof,[q.uv(n),q.uv(M),q.uv(R)])},N=(n,x,M)=>{M&&jt.push([n[0],n[1],n[2],x[0],x[1],x[2],M])},Q=O.clone().multiplyScalar(1.06),yt=(n,x,M,R,$=T)=>{!h||!R||O0(Et.eave,n,x,M,$.eave,R==="eave"&&g==="domus"&&!e.back&&!e.court?Et.antefix:null,Q)},zt=(n,x,M,R,$=T)=>{if(!R)return;if(!h){N(n,x,R);return}yt(n,x,M,R,$);const q=gn(n,x,M),P=q.f.map(rt=>-rt),j=q.n,_=[j[1]*P[2]-j[2]*P[1],j[2]*P[0]-j[0]*P[2],j[0]*P[1]-j[1]*P[0]],Z=(rt,it,I,G)=>[rt[0]+_[0]*it+j[0]*I+P[0]*G,rt[1]+_[1]*it+j[1]*I+P[1]*G,rt[2]+_[2]*it+j[2]*I+P[2]*G];N(Z(n,0,-.155,.085),Z(x,0,-.155,.085),R)},ae=O.clone().multiplyScalar(.99),Qt=(n,x,M=pn)=>{s&&D0(Et.imbrex,n,x,ae,M)},Ce=n=>{const x=m[n],M=m[(n+1)%d],R=Math.hypot(M[0]-x[0],M[1]-x[1]),$=(M[0]-x[0])/(R||1),q=(M[1]-x[1])/(R||1);let P=q,j=-$;return(y-(x[0]+M[0])/2)*P+(u-(x[1]+M[1])/2)*j>0&&(P=-P,j=-j),{len:R,out:[P,0,j],dir:[$,0,q],sh:o?.[n]??0,at:(Z,rt,it=0)=>[x[0]+$*Z+P*it,rt,x[1]+q*Z+j*it]}},qt=(n,x,M,R,$,q,P=0,j=n.sh,_=Bt.plaster)=>Nt(n.at(x,R,P),n.at(M,R,P),n.at(M,$,P),n.at(x,$,P),n.out,q,j,_),he=(n,x,M,R,$,q,P=xe,j=Bt.window)=>{const _=n.at(x,R,P),Z=n.at(M,R,P),rt=n.at(M,$,P),it=n.at(x,$,P);ct(_,Z,rt,n.out,q,n.sh,j,[[0,0],[1,0],[1,1]]),ct(_,rt,it,n.out,q,n.sh,j,[[0,0],[1,1],[0,1]])},Je=n=>{const x=k-.05;if(!s){qt(n,0,n.len,k-$e,x,_t,0,n.sh,Bt.band);return}qt(n,0,n.len,k-$e,k-$e*.55,Tt,0,n.sh,Bt.band),qt(n,0,n.len,k-$e*.55,x,_t,0,n.sh,Bt.band)},ao=(n,x,M,R,$,q,P)=>{const j=[...new Set([R,$,...P.flatMap(F=>[F.y0,F.y1])])].filter(F=>F>=R&&F<=$).sort((F,mt)=>F-mt);let _=null;for(let F=0;F<j.length-1;F++){const mt=j[F],Rt=j[F+1];if(Rt-mt<1e-6)continue;const Yt=P.filter(vt=>vt.y0<=mt+1e-6&&vt.y1>=Rt-1e-6).sort((vt,et)=>vt.s0-et.s0);if(!Yt.length){_??=mt;continue}_!==null&&(qt(n,x,M,_,mt,q),_=null);let se=x;for(const vt of Yt)vt.s0>se+1e-4&&qt(n,se,vt.s0,mt,Rt,q),se=Math.max(se,vt.s1);se<M-1e-4&&qt(n,se,M,mt,Rt,q)}_!==null&&qt(n,x,M,_,$,q);const Z=q.clone().multiplyScalar(.9),rt=q.clone().multiplyScalar(.78),it=q.clone().multiplyScalar(1.02),I=n.dir,G=[-I[0],0,-I[2]];for(const F of P){const mt=-F.depth;F.bare?he(n,F.s0,F.s1,F.y0,F.y1,F.back,mt):qt(n,F.s0,F.s1,F.y0,F.y1,F.back,mt,1,Bt.opening),Nt(n.at(F.s0,F.y0),n.at(F.s0,F.y0,mt),n.at(F.s0,F.y1,mt),n.at(F.s0,F.y1),I,Z,n.sh),Nt(n.at(F.s1,F.y0),n.at(F.s1,F.y0,mt),n.at(F.s1,F.y1,mt),n.at(F.s1,F.y1),G,Z,n.sh),Nt(n.at(F.s0,F.y1),n.at(F.s1,F.y1),n.at(F.s1,F.y1,mt),n.at(F.s0,F.y1,mt),[0,-1,0],rt,1),Nt(n.at(F.s0,F.y0),n.at(F.s1,F.y0),n.at(F.s1,F.y0,mt),n.at(F.s0,F.y0,mt),Be,it,n.sh);const Rt=[n.at(F.s0,F.y0,.02),n.at(F.s1,F.y0,.02),n.at(F.s1,F.y1,.02),n.at(F.s0,F.y1,.02)];for(let Yt=0;Yt<4;Yt++)N(Rt[Yt],Rt[(Yt+1)%4],F.bare?"fine":"frame");F.frame&&(qt(n,F.s0-.12,F.s0,F.y0,F.y1,A,.012),qt(n,F.s1,F.s1+.12,F.y0,F.y1,A,.012),qt(n,F.s0-.12-.05,F.s1+.12+.05,F.y1,F.y1+.16,A,.012),N(n.at(F.s0-.12-.05,F.y1+.16,.012+.01),n.at(F.s1+.12+.05,F.y1+.16,.012+.01),"frame"))}},uo=(n,x,M,R,$,q,P=.95)=>{const j=ce(Math.floor(n.len/sn),1,6),_=ce(q,2,n.len-1),Z=ce(n.len/j*(R+.5),_/2+.3,n.len-_/2-.3),rt=Z-_/2,it=Z+_/2,I=t+$*lo+.25,G=.14,F=.95;if(x.push({s0:Z-.5,s1:Z+.5,y0:I+G,y1:Math.min(I+G+2,k-$e),depth:.25,back:tt}),s){for(const[mt,Rt]of j0(Et.box,n,rt,it,I,P,F,Ut,ut))N(mt,Rt,"fine");N(n.at(rt,I+G+F+.04,P),n.at(it,I+G+F+.04,P),"side"),N(n.at(rt,I-.02,P+.02),n.at(it,I-.02,P+.02),"side")}else{qt(n,Z-.5,Z+.5,I+G,I+G+2,tt,xe,1,Bt.opening),Nt(n.at(rt,I+G,0),n.at(it,I+G,0),n.at(it,I+G,P),n.at(rt,I+G,P),Be,Ut,0,Bt.timber),Nt(n.at(rt,I,0),n.at(it,I,0),n.at(it,I,P),n.at(rt,I,P),[0,-1,0],ut,1,Bt.timber),qt(n,rt,it,I,I+G+F,Ut,P);for(const mt of[rt,it]){const Rt=mt===rt?[-1,1]:[1,-1],Yt=Ho(n.at(Rt[0],0,0),n.at(0,0,0));Nt(n.at(mt,I,0),n.at(mt,I,P),n.at(mt,I+G+F,P),n.at(mt,I+G+F,0),Yt,ut,n.sh,Bt.timber),ct(n.at(mt+Rt[1]*.25,I,0),n.at(mt+Rt[1]*.25,I,P*.9),n.at(mt+Rt[1]*.25,I-.75,0),Yt,ut,1,Bt.timber)}N(n.at(rt,I+G+F,P),n.at(it,I+G+F,P),"corner"),N(n.at(rt,I,P),n.at(it,I,P),"corner"),N(n.at(rt,I,P),n.at(rt,I+G+F,P),"corner"),N(n.at(it,I,P),n.at(it,I+G+F,P),"corner")}M.push({f:$,k:R}),Lt.includes("balcony")||Lt.push("balcony")},te=Us/2,Ne=(n,x,M,R=[],$=1,q=!1)=>{const P=ce(Math.floor(n.len/sn),1,6),j=n.len/P;let _=0;for(let Z=$;Z<c;Z++)for(let rt=0;rt<P&&_<x;rt++){if(M&&[].concat(M).some(vt=>vt.f===Z&&vt.k===rt)||r()<er)continue;const it=ce(j*(rt+.5)+(r()-.5)*.3,te+.6,Math.max(te+.6,n.len-te-.6)),I=t+Z*lo+.8,G=a()<or,F=a()<.6,mt=a()<.5?-1:1,Rt=[Os[Math.floor(a()*4)],Os[Math.floor(a()*4)]],Yt=G?F?[[-1,Rt[0]],[1,Rt[1]]]:[[mt,Rt[0]]]:[];if(it-te>.3&&it+te<n.len-.3&&!R.some(vt=>vt.s0<it+te+.1&&vt.s1>it-te-.1&&vt.y0<I+Fo&&vt.y1>I))if(_++,ye++,ze+=Yt.length,s){const vt=!q||h;if(R.push({s0:it-te,s1:it+te,y0:I,y1:I+Fo,depth:js,back:Wt,bare:!vt,frame:vt}),q||(He(Et.box,n,it,I-.04,.05,Us+.2,.08,.14,So),ee++),vt&&!Yt.length){const et=-js+.015;for(const Vt of[-.5,0,.5])N(n.at(it+Vt*te,I,et),n.at(it+Vt*te,I+Fo,et),"fine")}for(const[et,Vt]of vt?Yt:[]){me++;for(const[Kt,ie]of H0(Et.box,n,it,I,te,et,Vt,n.sh>.5?ut:Ut))N(Kt,ie,"fine")}}else{he(n,it-te,it+te,I,I+Fo,Wt);for(const[vt,et]of q?[]:Yt)et>=90?qt(n,it+vt*(te+.04)+Math.min(0,vt)*.32,it+vt*(te+.04)+Math.max(0,vt)*.32,I-.03,I+Fo+.03,Ut,xe,n.sh,Bt.timber):qt(n,it+Math.min(0,vt)*te,it+Math.max(0,vt)*te,I,I+Fo,Ut,xe*1.5,n.sh,Bt.timber)}}return P},So=L.clone().lerp(E,.35).multiplyScalar(1.1),A=L.clone().lerp(E,.5).multiplyScalar(1.07),U=L.clone().multiplyScalar(1.02),B=new St(u0),J=B.clone().multiplyScalar(1.12),ot=B.clone().multiplyScalar(1.2),K=new St(1,1,1),At={amphora:new St(1.12,2.15,3.3),dolium:new St(1.36,2.95,4.3),bowl:new St(1.39,3.3,5)},Ot=(n,x,M,R,$,q)=>{const P=ge()*Math.PI*2,j=Math.cos(P)*q,_=Math.sin(P)*q;so(Et[n],x.at(M,R,$),[j,0,_],[0,q,0],[-_,0,j],Ae()<.7?At[n]:K)},dt=n=>{const x=g==="insula"||g==="shop",M=Math.min(t+(g==="warehouse"?3:x?2.75:2.5),k-$e-.05),R=[],$=(g==="warehouse"||x&&r()<.22)&&M+.45<=Math.min(t+lo,k-$e)?.45:0;if(x){const _=n.len<3.4?1:ce(Math.floor((n.len-.5)/3.5),1,4),Z=n.len/_,rt=e.shops?.92:g==="shop"?.6:.7;let it=!1;for(let I=0;I<_;I++){const G=r()<rt||I===_-1&&!it,F=ce(Math.min(3,Z-.8)*(.9+r()*.1),1.1,3);if(!G||F>n.len-.5)continue;it=!0;const mt=Z*(I+.5);R.push({s0:mt-F/2,s1:mt+F/2,kind:"taberna"})}}else if(g==="domus"){const _=Math.min(1.6,n.len-1);_>.8&&(e.shops&&n.len>=9.5&&R.push({s0:n.len*.2-1.3,s1:n.len*.2+1.3,kind:"taberna"}),R.push({s0:n.len/2-_/2,s1:n.len/2+_/2,kind:"door"}),e.shops&&n.len>=9.5&&R.push({s0:n.len*.8-1.3,s1:n.len*.8+1.3,kind:"taberna"}))}else{const _=Math.min(2.8,n.len-1.2),Z=n.len>=14?[.28,.72]:[.5];if(_>1)for(const rt of Z)R.push({s0:n.len*rt-_/2,s1:n.len*rt+_/2,kind:"gate"})}qt(n,0,n.len,z,t,ft);let q=0;for(const _ of R){_.s0>q+.01&&qt(n,q,_.s0,t,M,ft),q=_.s1;const Z=s===1&&_.kind==="taberna",rt=Z?Bs:J0;if(qt(n,_.s0,_.s1,t,M,Z?B:tt,-rt,1,Bt.opening),Nt(n.at(_.s0,t),n.at(_.s0,t,-rt),n.at(_.s0,M,-rt),n.at(_.s0,M),n.at(1,0,0).map((I,G)=>I-n.at(0,0,0)[G]),Z?J:Ft,Z?.7:n.sh,Z?Bt.opening:Bt.plaster),Nt(n.at(_.s1,t),n.at(_.s1,t,-rt),n.at(_.s1,M,-rt),n.at(_.s1,M),n.at(0,0,0).map((I,G)=>I-n.at(1,0,0)[G]),Z?J:Ft,Z?.7:n.sh,Z?Bt.opening:Bt.plaster),Nt(n.at(_.s0,M),n.at(_.s1,M),n.at(_.s1,M,-rt),n.at(_.s0,M,-rt),[0,-1,0],Pt,1),Z){Nt(n.at(_.s0,t+.03),n.at(_.s1,t+.03),n.at(_.s1,t+.03,-rt),n.at(_.s0,t+.03,-rt),Be,ot,.5);const I=(_.s0+_.s1)/2,G=_.s1-_.s0;if(!$){for(const vt of[_.s0-.11,_.s1+.11])He(Et.box,n,vt,(t+M)/2,.03,.22,M-t,.1,U);He(Et.box,n,I,M+.13,.03,G+.44,.26,.12,U),fe+=3;for(const vt of[_.s0-.22,_.s1+.22])N(n.at(vt,t,.09),n.at(vt,M+.26,.09),"frame");N(n.at(_.s0-.22,M+.26,.1),n.at(_.s1+.22,M+.26,.1),"frame");for(const vt of[_.s0,_.s1])N(n.at(vt,t,.02),n.at(vt,M,.02),"frame")}const F=ge()<.5?-1:1,mt=ge()<(e.shops?.92:.6),Rt=Math.min(1.7,G*.55),Yt=I+F*(G/2-Rt/2-.25),se=-.45;if(mt&&G>=1.8){He(Et.box,n,Yt,t+.86,se,Rt,.07,.62,Ut);for(const vt of[-1,1])He(Et.box,n,Yt+vt*(Rt/2-.12),t+.43,se,.08,.8,.5,ut);if(fe+=3,N(n.at(Yt-Rt/2,t+.9,se+.32),n.at(Yt+Rt/2,t+.9,se+.32),"fine"),h){const vt=1+Math.floor(ge()*2);for(let et=0;et<vt;et++)Ot("bowl",n,Yt+(et-(vt-1)/2)*.55,t+.9,se,1.25+ge()*.3)}}if(h&&G>=1.8&&Ae()<.75){const vt=t+1.45,et=-Bs+.2,Vt=G-.4;He(Et.box,n,I,vt,et,Vt,.06,.34,ut),fe++,N(n.at(I-Vt/2,vt+.03,et+.18),n.at(I+Vt/2,vt+.03,et+.18),"fine");const Kt=Math.max(2,Math.floor(Vt/.5));for(let ie=0;ie<Kt;ie++)Ae()<.75&&Ot(Ae()<.5?"bowl":"amphora",n,I-Vt/2+(ie+.5)*(Vt/Kt),vt+.03,et,Ae()<.5?1.2:.55)}if(h){const vt=I-F*(G/2-.4),et=1+Math.floor(ge()*2.6);for(let Vt=0;Vt<et;Vt++){const Kt=Vt===0&&ge()<.35;Ot(Kt?"dolium":"amphora",n,vt+F*Vt*(Kt?.7:.42),t+.03,-.2-.3*ge(),Kt?.85:1.1+ge()*.15)}}}if($&&_.kind!=="door"){const I=(_.s1-_.s0)*.24,G=[n.at(_.s0,M,xe),n.at(_.s0+I,M+$,xe),n.at(_.s1-I,M+$,xe),n.at(_.s1,M,xe)];Nt(G[0],G[3],G[2],G[1],n.out,tt,1);for(let F=0;F<3;F++)N(G[F],G[F+1],"corner")}else N(n.at(_.s0,M,.02),n.at(_.s1,M,.02),"corner");Xt.push({center:n.at((_.s0+_.s1)/2,(t+M)/2),normal:n.out,width:_.s1-_.s0,kind:_.kind});const it=_.kind==="taberna"&&r()<(e.shops?.28:.12)?Ls[Math.floor(r()*Ls.length)]:null;if(it&&Re()<.35){const I=new St(it),G=M+$+.3;Nt(n.at(_.s0-.1,G,.02),n.at(_.s1+.1,G,.02),n.at(_.s1+.1,G-.6,.8),n.at(_.s0-.1,G-.6,.8),Be,I,0,Bt.plaster),N(n.at(_.s0-.1,G-.6,.8),n.at(_.s1+.1,G-.6,.8),"side");for(const F of[_.s0-.1,_.s1+.1])N(n.at(F,G,.02),n.at(F,G-.6,.8),"fine");Lt.includes("awning")||Lt.push("awning")}}q<n.len-.01&&qt(n,q,n.len,t,M,ft);const P=k-$e,j=M;if(x&&c>=2){const _=t+lo+.05;qt(n,0,n.len,j,_,ft),qt(n,0,n.len,_,_+.2,X,.1),Nt(n.at(0,_+.2),n.at(n.len,_+.2),n.at(n.len,_+.2,.1),n.at(0,_+.2,.1),Be,X,0),Nt(n.at(0,_),n.at(n.len,_),n.at(n.len,_,.1),n.at(0,_,.1),[0,-1,0],X.clone().multiplyScalar(.8),1),qt(n,0,n.len,_-.16,_,gt,xe*.5,1),N(n.at(0,_+.2,.11),n.at(n.len,_+.2,.11),s?"fine":"ridge"),N(n.at(0,_-.01,.11),n.at(n.len,_-.01,.11),"side"),Lt.push("course")}else qt(n,0,n.len,j,P,at===ft?ft:at);if(Je(n),x){const _=[],Z=t+lo+.05,rt=[],it=(I,G,F,mt=.95)=>uo(n,_,rt,I,G,F,mt);if(g==="insula"&&n.len>=4.5){const I=Ge(((e.seed??1)>>>0^762304)>>>0),G=r()<(e.shops?.5:.34),F=e.shops&&I()<.6,mt=ce(Math.floor(n.len/sn),1,6);let Rt=0,Yt=1;const se=e.balcony==="big";if(se&&it(Math.floor((mt-1)/2),c>=4?2:1,Math.min(5,n.len-1.2),1.3),G||F){const vt=G?r:I;Rt=Math.floor(vt()*mt),Yt=c>=4&&vt()<.4?2:1;const et=2.2+vt()*1.2;se||it(Rt,Yt,et)}if((G||F)&&e.shops&&c>=3&&mt>=4&&I()<.65){const vt=(Rt+2+Math.floor(I()*(mt-3)))%mt,et=Yt===1?2:1,Vt=2+I()*.8;!se&&Math.abs(vt-Rt)>=2&&it(vt,et,Vt)}}Ne(n,24,rt,_),c>=2&&ao(n,0,n.len,Z,P,E,s?_:[])}else if(g==="domus"){if(c>=2)for(const _ of n.len>8?[.25,.75]:[.3])he(n,n.len*_-.28,n.len*_+.28,k-2,k-1.35,Wt)}else if(c>=2){const _=ce(Math.floor(n.len/2.6),1,6);for(let Z=0;Z<_;Z++)he(n,n.len/_*(Z+.5)-.14,n.len/_*(Z+.5)+.14,k-1.75,k-.9,Wt)}};let lt=0;for(let n=0;n<d;n++){const x=m[n],M=m[(n+1)%d];lt+=x[0]*M[1]-M[0]*x[1]}const ht=s?[]:null,Mt=(n,x,M)=>{if(!ht)return;let R=n?n.out[0]:0,$=n?n.out[2]:0;if(n){const q=(M[1]-x[1])*Math.sign(lt),P=-(M[0]-x[0])*Math.sign(lt);q*R+P*$<=0&&(R=0,$=0)}ht.push(Et.box.length,Et.amphora.length,Et.dolium.length,Et.bowl.length,jt.length,R,$,x?x[0]:0,x?x[1]:0)};let bt=-1;if(e.balcony==="big"&&e.balcony_at&&g==="insula"){let n=1/0;for(let x=0;x<d;x++){if(x===f)continue;const M=m[x],R=m[(x+1)%d];if(Math.hypot(R[0]-M[0],R[1]-M[1])<5)continue;const q=Math.hypot((M[0]+R[0])/2-e.balcony_at[0],(M[1]+R[1])/2-e.balcony_at[1]);q<n&&(n=q,bt=x)}}const pt=(n,x,M,R)=>{const $=ce(Math.floor(n.len/sn),1,6),q=Math.min(c-1,Math.max(R+1,c>=4?2:1));q>=1&&q>R&&uo(n,x,M,Math.floor(($-1)/2),q,Math.min(5,n.len-1.2),1.3)};for(let n=0;n<d;n++){const x=Ce(n);if(Mt(x.len<.05?null:x,m[n],m[(n+1)%d]),x.len<.05)continue;if(p.has(n)){const q=e.lower?.[n];if(q===void 0||!(q<c)||g==="warehouse"||!s){qt(x,0,x.len,z,k,at,0,0);continue}const P=t+q*lo;qt(x,0,x.len,z,P,at,0,0),Je(x);const j=[],_=[];n===bt&&pt(x,j,_,q),x.len>=3&&g!=="domus"&&Ne(x,8,_,j,Math.max(1,q),n!==bt),j.length?ao(x,0,x.len,P,k-$e,at,j):qt(x,0,x.len,P,k-$e,at),N(x.at(0,P+.02,.02),x.at(x.len,P+.02,.02),"side");continue}if(n===f&&x.len>2.2&&!e.monument){dt(x);continue}Je(x);const M=[],R=ye,$=[];if(n===bt&&pt(x,M,$,0),g==="insula"&&x.len>=3?Ne(x,10,$,M,1,n!==bt):g==="shop"&&x.len>=3&&c>=2?Ne(x,4,null,M,1,!0):g==="domus"&&x.len>=5&&c>=2&&x.len<40&&Ne(x,ce(Math.floor(x.len/4),2,5),null,M,1,!0),s&&M.length?(qt(x,0,x.len,z,t+lo,at),ao(x,0,x.len,t+lo,k-$e,at,M)):qt(x,0,x.len,z,k-$e,at),g!=="insula"){if(e.monument&&x.len>=6){const q=ce(Math.floor(x.len/5.5),1,60),P=k-t>13?[.32,.68]:[.5];for(const j of P){const _=t+(k-$e-t)*j-1.8,Z=_+3.4;for(let rt=0;rt<q;rt++){const it=x.len/q*(rt+.5);if(qt(x,it-.9,it+.9,_,Z,tt,xe,x.sh,Bt.opening),s)for(const[I,G]of[[[it-.9,_],[it-.9,Z]],[[it+.9,_],[it+.9,Z]],[[it-.9,Z],[it,Z+.5]],[[it,Z+.5],[it+.9,Z]]])N(x.at(I[0],I[1],xe+.01),x.at(G[0],G[1],xe+.01),"frame");else ct(x.at(it-.9,Z,xe),x.at(it+.9,Z,xe),x.at(it,Z+.6,xe),x.out,tt,1,Bt.opening)}}}else if(g==="warehouse"&&x.len>=5){const q=ce(Math.floor(x.len/3.2),1,4);for(let P=0;P<q;P++)he(x,x.len/q*(P+.5)-.14,x.len/q*(P+.5)+.14,k-1.75,k-.9,Wt)}else if(ye===R&&x.len>=3){const q=ce(Math.floor(x.len/3.6),1,8),P=k-$e-.25;for(let j=0;j<q;j++){const _=x.len/q*(j+.5);if(!(x.len>=7&&Math.abs(_-x.len/2)<1.2)&&(he(x,_-.26,_+.26,P-.62,P,Wt),s))for(const[Z,rt]of[[[_-.26,P-.62],[_+.26,P-.62]],[[_-.26,P],[_+.26,P]]])N(x.at(Z[0],Z[1],xe+.01),x.at(rt[0],rt[1],xe+.01),"fine")}if(x.len>=7){const j=Math.min(2.1,P-.8-t);if(j>1.6&&(qt(x,x.len/2-.55,x.len/2+.55,t,t+j,tt,xe,x.sh,Bt.opening),s)){const _=[x.at(x.len/2-.55,t,xe+.01),x.at(x.len/2-.55,t+j,xe+.01),x.at(x.len/2+.55,t+j,xe+.01),x.at(x.len/2+.55,t,xe+.01)];for(let Z=0;Z<3;Z++)N(_[Z],_[Z+1],"frame")}}}}}Mt(null,null,null);const $t=m[f],Gt=m[(f+1)%d],oe=Math.hypot(Gt[0]-$t[0],Gt[1]-$t[1]);if(oe<.05)return xs();const re=[(Gt[0]-$t[0])/oe,(Gt[1]-$t[1])/oe];let ue=[-re[1],re[0]];(y-$t[0])*ue[0]+(u-$t[1])*ue[1]<0&&(ue=[-ue[0],-ue[1]]);let de=1/0,Le=-1/0,ne=1/0,ve=-1/0;for(const n of m){const x=n[0]*re[0]+n[1]*re[1],M=n[0]*ue[0]+n[1]*ue[1];de=Math.min(de,x),Le=Math.max(Le,x),ne=Math.min(ne,M),ve=Math.max(ve,M)}let Dt=(n,x,M)=>[n*re[0]+x*ue[0],M,n*re[1]+x*ue[1]],qe=Le-de,Ie=ve-ne;const qo=new Set(e.tight??[]),kn=new Set(e.pins??[]),Ca=new Set,_o=m.map((n,x)=>{const M=m[(x+1)%d],R=Math.hypot(M[0]-n[0],M[1]-n[1])||1,$=Math.abs(((M[0]-n[0])*re[0]+(M[1]-n[1])*re[1])/R);return{exp:p.has(x)?!1:x===f?"eave":"side",kind:x===f?"street":$>.7?"back":"side",tight:qo.has(x),len:R}}),zn=n=>Math.hypot(m[(n+1)%d][0]-m[n][0],m[(n+1)%d][1]-m[n][1]);let po=d===4?[0,1,2,3]:null;if(d===5){const n=[0,1,2,3,4].filter(x=>zn(x)<1.2);if(n.length===1){const x=n[0],M=$=>{const q=m[($+4)%5],P=m[$],j=m[($+1)%5];return Math.abs((P[0]-q[0])*(j[1]-q[1])-(P[1]-q[1])*(j[0]-q[0]))/2},R=M(x)<=M((x+1)%5)?x:(x+1)%5;M(R)<.6&&(po=[0,1,2,3,4].filter($=>$!==R))}}const mo=po?po.map(n=>m[n]):null,An=po?po.map((n,x)=>{const M=po[(x+1)%4];let R=n,$=-1;for(let q=n;q!==M;q=(q+1)%d)zn(q)>$&&($=zn(q),R=q);return R}):null,ps=n=>{const x=mo[(n+3)%4],M=mo[n],R=mo[(n+1)%4];return(M[0]-x[0])*(R[1]-M[1])-(M[1]-x[1])*(R[0]-M[0])},La=n=>{const x=mo[(n+3)%4],M=mo[n],R=mo[(n+1)%4],$=Math.hypot(M[0]-x[0],M[1]-x[1])*Math.hypot(R[0]-M[0],R[1]-M[1])||1;return Math.abs(((M[0]-x[0])*(R[0]-M[0])+(M[1]-x[1])*(R[1]-M[1]))/$)<.21},Sn=An?An.indexOf(f):-1,ms=!!mo&&Sn>=0&&[0,1,2,3].every(n=>ps(n)*ps(0)>1e-6&&La(n));let Ye={ua:!1,ub:!1,va:_o[f].exp,vb:!1};if(ms){const n=[0,1,2,3].map(R=>mo[(Sn+R)%4]),x=(R,$)=>Math.hypot($[0]-R[0],$[1]-R[1]);qe=(x(n[0],n[1])+x(n[3],n[2]))/2,Ie=(x(n[0],n[3])+x(n[1],n[2]))/2,de=0,Le=qe,ne=0,ve=Ie,Dt=(R,$,q)=>{const P=R/qe,j=$/Ie;return[(1-P)*(1-j)*n[0][0]+P*(1-j)*n[1][0]+P*j*n[2][0]+(1-P)*j*n[3][0],q,(1-P)*(1-j)*n[0][1]+P*(1-j)*n[1][1]+P*j*n[2][1]+(1-P)*j*n[3][1]]};const M=R=>{const $=(Sn+R)%4,q=An[$];return _o[q].tight||kn.has(po[$])||kn.has(po[($+1)%4])?!1:_o[q].exp};Ye={va:M(0),ub:M(1),vb:M(2),ua:M(3)}}const Oo=n=>n?Wn:0,gs={ua:[-re[0],0,-re[1]],ub:[re[0],0,re[1]],va:[-ue[0],0,-ue[1]],vb:[ue[0],0,ue[1]]},ys=(n,x,M,R)=>{const $=I=>x.some(G=>G.kind===I);R==="cross"&&x.filter(I=>I.kind==="side").length<2&&(R="gable"),R==="gable"&&!$("back")&&(R=x.some(I=>I.kind==="side"&&I.exp)?"hip":"lean"),(R==="gable"||R==="cross")&&n.some((G,F)=>{const mt=x[F],Rt=n[(F+1)%n.length];return(R==="cross"?mt.kind!=="side":mt.kind==="side")&&Math.hypot(Rt[0]-G[0],Rt[1]-G[1])>(R==="cross"?7:5.5)})&&(R="hip");const q=I=>R==="cross"?I.kind==="side":I.kind==="street"||R!=="lean"&&I.kind==="back"||R==="hip"&&I.kind==="side"&&(!!I.exp||I.len>8),P=n===m?kn:Ca,j=n.length,_=Math.sign(n.reduce((I,G,F)=>I+G[0]*n[(F+1)%j][1]-n[(F+1)%j][0]*G[1],0))||1,Z=I=>{const G=n[I],F=n[(I+1)%j],mt=Math.hypot(F[0]-G[0],F[1]-G[1]);return mt>=.05&&(!x[I].exp||x[I].tight)?{a:G,n:[-(F[1]-G[1])/mt*_,(F[0]-G[0])/mt*_]}:null},rt=I=>{const G=n[(I+j-1)%j],F=n[I],mt=n[(I+1)%j];return((F[0]-G[0])*(mt[1]-F[1])-(F[1]-G[1])*(mt[0]-F[0]))*_>-1e-9},it=I=>n.findIndex(G=>Math.abs(G[0]-I[0])<.001&&Math.abs(G[1]-I[1])<.001);for(const I of U0(n)){const G=I.src.map(et=>et<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:q(x[et]),over:!x[et].exp||x[et].tight?K0:q(x[et])?Wn:V0,exp:x[et].exp});if(!G.some(et=>et.eave)){let et=-1,Vt=0;I.pts.forEach((Kt,ie)=>{const Ue=I.pts[(ie+1)%I.pts.length],pe=Math.hypot(Ue[0]-Kt[0],Ue[1]-Kt[1]);!G[ie].cut&&pe>Vt&&(Vt=pe,et=ie)}),et<0&&(et=0),G[et].eave=!0,G[et].over=G[et].exp&&!(I.src[et]>=0&&x[I.src[et]].tight)?Wn:0}const F=new Set,mt=[];I.pts.forEach((et,Vt)=>{const Kt=it(et);if(!(Kt<0)&&(P.has(Kt)&&F.add(Vt),!!rt(Kt)))for(const ie of[(Kt+j-1)%j,Kt]){const Ue=Z(ie);Ue&&!I.src.includes(ie)&&mt.push({...Ue,edge:I.pts.length})}}),G.push({eave:!1,over:0,exp:!1,cut:!0});const Rt=B0(I.pts,G,F.size?F:null,mt),se=Rt.eaves.length===1?Math.min(st*.85,2.4/Math.max(Rt.maxD,.1)):Math.min(st,nr/Math.max(Rt.maxD,.1)),vt=et=>[et.x,M+se*et.d,et.z];Rt.faces.forEach((et,Vt)=>{const Kt=Vt%2?C:T,ie=et.ring.length,Ue=et.ring.reduce((Jt,_e)=>_e.d>Jt.d?_e:Jt,et.ring[0]),pe=vt(Ue),kt=Jt=>Jt[0]==="P"&&et.group.includes(+Jt.slice(1));let Zt=null,le=0;for(let Jt=0;Jt<ie;Jt++){const _e=et.ring[Jt],go=et.ring[(Jt+1)%ie],be=Math.hypot(go.x-_e.x,go.z-_e.z);kt(_e.label)&&be>le&&(le=be,Zt=[vt(_e),vt(go)])}if(!Zt){const Jt=I.pts[et.edge],_e=I.pts[(et.edge+1)%I.pts.length];Zt=[[Jt[0],M,Jt[1]],[_e[0],M,_e[1]]]}const Se=gn(Zt[0],Zt[1],pe),Fe=Math.max(Ue.d,.1),Ve=Jt=>Kt.eave.clone().lerp(Kt.ridge,ce(Jt.d/Fe,0,1)),Oe=et.ring.map(vt),vo=et.ring.map(Ve),Do=Oe.map(Jt=>Se.uv(Jt));for(let Jt=1;Jt<ie-1;Jt++)ct(Oe[0],Oe[Jt],Oe[Jt+1],Be,[vo[0],vo[Jt],vo[Jt+1]],0,Bt.roof,[Do[0],Do[Jt],Do[Jt+1]]);for(let Jt=0;Jt<ie;Jt++){const _e=et.ring[Jt],go=et.ring[(Jt+1)%ie],be=Oe[Jt],ke=Oe[(Jt+1)%ie];if(!(Math.hypot(go.x-_e.x,go.z-_e.z)<.02)){if(_e.label[0]==="P"){const De=G[+_e.label.slice(1)];if(!De.exp){s&&!De.cut&&!kt(_e.label)&&!De.eave&&Math.abs(be[1]-ke[1])>.3&&N(be,ke,"ridge");continue}if(kt(_e.label))zt(be,ke,pe,De.exp,Kt);else if(!De.eave)if(Qt(be,ke),s){const ro=(be[0]+ke[0])/2-pe[0],$o=(be[2]+ke[2])/2-pe[2];let io=ke[2]-be[2],Eo=-(ke[0]-be[0]);const qa=Math.hypot(io,Eo)||1;io*ro+Eo*$o<0&&(io=-io,Eo=-Eo);const nn=pn*1.05/qa;N([be[0]+io*nn,be[1]-.03,be[2]+Eo*nn],[ke[0]+io*nn,ke[1]-.03,ke[2]+Eo*nn],"side")}else N(be,ke,"side")}else if(+_e.label.slice(1)>et.edge){const De=Math.abs(be[1]-ke[1])<.05,ro=s&&De?Cn*.8:0;N([be[0],be[1]+ro,be[2]],[ke[0],ke[1]+ro,ke[2]],"ridge"),Qt(be,ke,De?Cn:pn)}}}}),I.pts.forEach((et,Vt)=>{if(G[Vt].eave)return;const Kt=I.pts[(Vt+1)%I.pts.length],ie=G0(I.pts,Vt,Rt),Ue=[Kt[1]-et[1],0,-(Kt[0]-et[0])],pe=G[Vt].cut?S:at;for(let kt=0;kt<ie.length-1;kt++){const Zt=ie[kt],le=ie[kt+1],Se=[et[0]+(Kt[0]-et[0])*Zt.t,M-.06,et[1]+(Kt[1]-et[1])*Zt.t],Fe=[et[0]+(Kt[0]-et[0])*le.t,M-.06,et[1]+(Kt[1]-et[1])*le.t];(Zt.d>1e-4||le.d>1e-4)&&(ct(Se,Fe,[Se[0],M+se*Zt.d,Se[2]],Ue,pe,0),ct(Fe,[Fe[0],M+se*le.d,Fe[2]],[Se[0],M+se*Zt.d,Se[2]],Ue,pe,0))}})}},Wa=(n,x,M,R,$,q)=>{const P=$/2,j=[[-P,-P],[P,-P],[P,P],[-P,P]];for(let _=0;_<4;_++){const[Z,rt]=[j[_],j[(_+1)%4]],it=Ho(Dt(n+(Z[0]+rt[0])/2,x+(Z[1]+rt[1])/2,0),Dt(n,x,0));Nt(Dt(n+Z[0],x+Z[1],M),Dt(n+rt[0],x+rt[1],M),Dt(n+rt[0],x+rt[1],R),Dt(n+Z[0],x+Z[1],R),it,q,.25),s&&N(Dt(n+Z[0]*1.04,x+Z[1]*1.04,M),Dt(n+Z[0]*1.04,x+Z[1]*1.04,R-.3),"fine")}},Na=(n,x,M,R)=>{const $=R>M*3.2;r(),r();const q=Ge(Math.floor(Math.abs(n)*977+Math.abs(x)*131+M*7919)+17),P=q()*6.283,j=$?R:2*M,_=Dt(n,x,t-.05);so(Et[$?"smallTree":q()<.5?"bushA":"bushB"],_,[Math.cos(P)*j,0,Math.sin(P)*j],[0,R,0],[-Math.sin(P)*j,0,Math.cos(P)*j],{r:1,g:1,b:1})},_n=(n,x,M,R,$,q)=>{const P={ua:M.ua-(R.ua?$:0),ub:M.ub+(R.ub?$:0),va:M.va-(R.va?$:0),vb:M.vb+(R.vb?$:0)},j={ua:R.ua?P.ua:(n.ua+M.ua)/2,ub:R.ub?P.ub:(n.ub+M.ub)/2,va:R.va?P.va:(n.va+M.va)/2,vb:R.vb?P.vb:(n.vb+M.vb)/2},_={ua:M.ua+.25,ub:M.ub-.25,va:M.va+.25,vb:M.vb-.25},Z=Math.min(j.ua-n.ua,n.ub-j.ub,j.va-n.va,n.vb-j.vb),rt=ce(st*Z,.35,2.4),it=rt/Math.max(Z,.1),I=k+rt,G=Math.max(_.ua-j.ua,j.ub-_.ub,_.va-j.va,j.vb-_.vb),F=Math.max(I-st*G,k-.5),mt=kt=>[[kt.ua,kt.va],[kt.ub,kt.va],[kt.ub,kt.vb],[kt.ua,kt.vb]],Rt=["va","ub","vb","ua"],Yt=mt(j),se=mt(_),vt=mt(n),et=mt(P),Vt=mt(M),Kt=Yt.map(([kt,Zt])=>Dt(kt,Zt,I)),ie=se.map(([kt,Zt])=>Dt(kt,Zt,F)),Ue=Dt((M.ua+M.ub)/2,(M.va+M.vb)/2,0);for(let kt=0;kt<4;kt++){const Zt=(kt+1)%4,le=Rt[kt],Se=x[le],Fe=ke=>{const[De,ro]=vt[ke];return Dt(De+(De===n.ua?-Oo(x.ua):Oo(x.ub)),ro+(ro===n.va?-Oo(x.va):Oo(x.vb)),k-it*Oo(Se))},Ve=Fe(kt),Oe=Fe(Zt);w(Ve,Oe,Kt[Zt],Kt[kt],kt%2?C:T),w(ie[Zt],ie[kt],Kt[kt],Kt[Zt],kt%2?T:C),N(Kt[kt],Kt[Zt],"ridge"),zt(Ve,Oe,Kt[kt],Se,kt%2?C:T),zt(ie[Zt],ie[kt],Kt[kt],"side",kt%2?T:C),Qt(Kt[kt],Kt[Zt],Cn),Qt(Ve,Kt[kt]);const vo=Math.abs((le[0]==="u",P[le]-j[le])),Do=Math.abs(_[le]-j[le])||1,Jt=I-(I-F)*ce(vo/Do,0,1),_e=Dt(et[kt][0],et[kt][1],z),go=Dt(et[Zt][0],et[Zt][1],z),be=Ho(Ue,Dt((et[kt][0]+et[Zt][0])/2,(et[kt][1]+et[Zt][1])/2,0));if(Nt(_e,go,Dt(et[Zt][0],et[Zt][1],Jt),Dt(et[kt][0],et[kt][1],Jt),be,R[le]?q.walk??q.wall:q.wall,R[le]?.9:.5),R[le]){const ke=Math.hypot(Vt[Zt][0]-Vt[kt][0],Vt[Zt][1]-Vt[kt][1]),De=ce(Math.round(ke/q.spacing),1,q.maxGaps),ro=R[Rt[Zt]]?De-1:De;for(let $o=0;$o<=ro;$o++){const io=$o/De;Wa(Vt[kt][0]+(Vt[Zt][0]-Vt[kt][0])*io,Vt[kt][1]+(Vt[Zt][1]-Vt[kt][1])*io,t,F-.04,q.colSize,L)}}}Nt(Dt(P.ua,P.va,t+.04),Dt(P.ub,P.va,t+.04),Dt(P.ub,P.vb,t+.04),Dt(P.ua,P.vb,t+.04),Be,q.floor,.35);const pe=q.inset;if(q.fill&&q.garden){const kt=(M.ua+M.ub)/2,Zt=(M.va+M.vb)/2,le=[[M.ua+pe,M.va+pe],[M.ub-pe,M.va+pe],[M.ub-pe,M.vb-pe],[M.ua+pe,M.vb-pe]],Se=le.map(([Ve,Oe])=>Dt(Ve,Oe,t+.1)),Fe=le.map(([Ve,Oe])=>[Ve-kt,Oe-Zt]);ct(Se[0],Se[1],Se[2],Be,q.fill,.15,Bt.garden,[Fe[0],Fe[1],Fe[2]]),ct(Se[0],Se[2],Se[3],Be,q.fill,.15,Bt.garden,[Fe[0],Fe[2],Fe[3]])}else q.fill&&Nt(Dt(M.ua+pe,M.va+pe,t+.1),Dt(M.ub-pe,M.va+pe,t+.1),Dt(M.ub-pe,M.vb-pe,t+.1),Dt(M.ua+pe,M.vb-pe,t+.1),Be,q.fill,.15);if(q.shrubs){r();const kt=M.ub-M.ua,Zt=M.vb-M.va;for(let le=0;le<q.shrubs;le++){const Se=Math.min(.9+r()*.6,Math.min(kt,Zt)*.4),Fe=le===0?(k-t)*(.85+r()*.4)*(q.tall?1.7:1):Se*(2+r())*(q.tall?1.3:1),Ve=q.shrubs>4,Oe=M.ua+kt*(Ve?.12+.76*r():.3+.4*r()),vo=M.va+Zt*(Ve?.12+.76*r():.28+.44*(q.shrubs>1?le/(q.shrubs-1):.5));(s||le<2)&&Na(Oe,vo,Se,Fe)}}},En=new St(vn),Fn=E.clone().multiplyScalar(.93),vs=(n,x)=>{const M=n.ub-n.ua,R=n.vb-n.va,$=ce(Math.min(M,R)*.3,2,3.4),q=M>=R?$*1.3:$,P=M>=R?$:$*1.3,j=(n.ua+n.ub)/2,_=(n.va+n.vb)/2;_n(n,x,{ua:j-q/2,ub:j+q/2,va:_-P/2,vb:_+P/2},{},0,{wall:Fn,floor:En,fill:new St(y0),inset:.45,shrubs:0}),Lt.push("atrium")},In=(n,x)=>{const M=Math.min(n.ub-n.ua,n.vb-n.va),R=e.court==="peristyle"&&M>=16,$=R?ce(M*.16,3,3.8):e.court==="peristyle"?ce(M*.3,2.2,4.2):ce(M*.28,2.4,4.2),q=ce($-1.3,1,R?2.3:1.9),P=Math.max(0,(n.ub-n.ua-2*$)*(n.vb-n.va-2*$));_n(n,x,{ua:n.ua+$,ub:n.ub-$,va:n.va+$,vb:n.vb-$},{ua:!0,ub:!0,va:!0,vb:!0},q,{wall:Fn,walk:E.clone().multiplyScalar(.78),floor:En,fill:new St(Ma),garden:!0,inset:.35,shrubs:R?ce(Math.round(3+P/22),4,10):e.court==="peristyle"?ce(Math.round(2+P/22),4,7):4,spacing:R?2.4:2.6,maxGaps:R?9:e.court==="peristyle"?12:4,colSize:R?.48:.42,tall:e.court==="peristyle"}),Lt.push("peristyle")},en={ua:de,ub:Le,va:ne,vb:ve},bs=_o.some(n=>n.kind==="side"&&n.exp),on=ms&&l.area>=.8*qe*Ie;if(g==="domus"){const n=Math.min(qe,Ie);if(e.court==="peristyle"&&on&&n>=8)In(en,Ye);else if(n<7.5||!on)ys(m,_o,k,e.roof==="lean"&&Ie<=10?"lean":bs&&e.roof==="hip"?"hip":"gable");else if(Ie>=17&&qe>=8){const x=ne+ce(qe,7.5,Ie*.45);vs({ua:de,ub:Le,va:ne,vb:x},{...Ye,vb:!1}),In({ua:de,ub:Le,va:x,vb:ve},{...Ye,va:!1})}else Ie>=11&&n>=8.5?In(en,Ye):vs(en,Ye)}else if(g==="insula"&&on&&l.area>Y0&&Math.min(qe,Ie)>=11){const n=ce(Math.min(qe,Ie)*.27,3,5);_n(en,Ye,{ua:de+n,ub:Le-n,va:ne+n,vb:ve-n},{vb:!0},Math.min(1.6,n-1.4),{wall:Fn,floor:En,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),Lt.push("court")}else{let n=m,x=_o,M=qe;if(g==="insula"&&qe>=9.5&&r()<.14&&on){const $=r()<.5,q=qe*(.3+r()*.12),P=k-.85,j=$?de+q:Le-q,_=$?{ua:de,ub:j,va:ne,vb:ve}:{ua:j,ub:Le,va:ne,vb:ve};Nt(Dt(_.ua,_.va,P),Dt(_.ub,_.va,P),Dt(_.ub,_.vb,P),Dt(_.ua,_.vb,P),Be,new St(g0),.2),Nt(Dt(j,ne,P),Dt(j,ve,P),Dt(j,ve,k),Dt(j,ne,k),$?gs.ua:gs.ub,at,0);for(const I of["va","vb",$?"ua":"ub"]){if(!Ye[I])continue;const[G,F]=I==="va"?[Dt(_.ua,ne,k),Dt(_.ub,ne,k)]:I==="vb"?[Dt(_.ua,ve,k),Dt(_.ub,ve,k)]:[Dt(_[I],ne,k),Dt(_[I],ve,k)];N(G,F,Ye[I])}const Z=$?{ua:j,ub:Le,va:ne,vb:ve}:{ua:de,ub:j,va:ne,vb:ve},rt=$?{...Ye,ua:"side"}:{...Ye,ub:"side"},it=(I,G)=>{const F=Dt(I,G,0);return[F[0],F[2]]};n=[it(Z.ua,Z.va),it(Z.ub,Z.va),it(Z.ub,Z.vb),it(Z.ua,Z.vb)],x=[{exp:rt.va,kind:"street"},{exp:rt.ub,kind:"side"},{exp:rt.vb,kind:"back"},{exp:rt.ua,kind:"side"}],M=Z.ub-Z.ua,Lt.push("terrace")}const R=e.roof==="lean"&&Ie<=10&&!Lt.includes("terrace")?"lean":g==="warehouse"?M>=Ie?"gable":"cross":e.roof==="hip"&&bs?"hip":e.roof==="hip"&&Ie>M*1.3&&r()<.5?"cross":"gable";ys(n,x,k,R)}for(let n=0;n<d;n++){const x=p.has(n),M=p.has((n+d-1)%d);if(x&&M||(x||M)&&!s)continue;const R=m[n];jt.push([R[0],t,R[1],R[0],k-$e,R[1],x||M?"side":"corner"])}return xs();function xs(){return{positions:new Float32Array(D),normals:new Float32Array(nt),colors:new Float32Array(xt),heights:new Float32Array(Ht),shades:new Float32Array(wt),mats:new Float32Array(It),ruvs:new Float32Array(Y),pieces:Et,sides:ht,windows:ye,shutters:ze,fittings:fe,sills:ee,leaves:me,edges:jt,triangles:Me,type:g,openings:Xt,features:Lt}}}const lr=`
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
}`,cr=`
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
}`;function _a(e,t){const o=e instanceof Float32Array?e:Float32Array.from(e.flat()),r=Math.floor(o.length/7),i=new Oa;i.setAttribute("position",new Ct(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),i.setIndex([0,1,2,0,2,3]);const s=new Da(o,7);return i.setAttribute("aStart",new Tn(s,3,0)),i.setAttribute("aEnd",new Tn(s,3,3)),i.setAttribute("aWeight",new Tn(s,1,6)),t&&i.setAttribute("aHid",new va(t,1)),i.instanceCount=r,i}function Lo(e,t=ho(),o={}){const r=new No({uniforms:{...t,uInk:{value:new St(Ze)},uOpacity:{value:o.opacity??.85},uDepthBias:{value:o.depthBias??.003}},vertexShader:lr,fragmentShader:cr,transparent:!0,depthTest:!0,depthWrite:!1,side:Yo});o.hids&&(r.defines={HIDE_NEAR:""});const i=new to(_a(e,o.hids),r);return i.frustumCulled=!1,i.renderOrder=2,i}const fr=14;function hr(){const e=[],t=[],o=[],r=[],i=[];let s=0;const h=(f,y,u,g,p,c)=>{const v=[y[0]-f[0],y[1]-f[1],y[2]-f[2]],b=[u[0]-f[0],u[1]-f[1],u[2]-f[2]];let z=[v[1]*b[2]-v[2]*b[1],v[2]*b[0]-v[0]*b[2],v[0]*b[1]-v[1]*b[0]];z[0]*c[0]+z[1]*c[1]+z[2]*c[2]<0&&([y,u]=[u,y],z=z.map(E=>-E));const k=Math.hypot(...z)||1;for(const E of[f,y,u])e.push(...E),t.push(z[0]/k,z[1]/k,z[2]/k),o.push(g.r,g.g,g.b),r.push(E[1]*fr),i.push(p);s++};return{tri:h,band:(f,y,u,g)=>{const p=f.length;for(let c=0;c<p;c++){const v=(c+1)%p,b=[(f[c][0]+y[v][0])/2,0,(f[c][2]+y[v][2])/2];h(f[c],f[v],y[v],u,g,b),h(f[c],y[v],y[c],u,g,b)}},ring:(f,y,u,g,p,c)=>Array.from({length:f},(v,b)=>{const z=g+b/f*Math.PI*2,k=y*(1+(c()-.5)*p);return[Math.cos(z)*k,u,Math.sin(z)*k]}),fan:(f,y,u,g)=>{const p=f.length;for(let c=0;c<p;c++)h(f[c],f[(c+1)%p],y,u,g,[y[0]-f[c][0],y[1]-f[c][1],y[2]-f[c][2]])},finish:()=>{const f=new Xe;return f.setAttribute("position",new Ct(new Float32Array(e),3)),f.setAttribute("normal",new Ct(new Float32Array(t),3)),f.setAttribute("color",new Ct(new Float32Array(o),3)),f.setAttribute("height",new Ct(new Float32Array(r),1)),f.setAttribute("vid",new Ct(new Float32Array(i),1)),{geometry:f,triangles:s}},count:()=>s}}function ur(e,t,o){const r=Ge(1e3+o*77+(t==="pine"?0:500)),i=new St(Zn[o%Zn.length]),s=i.clone().multiplyScalar(1.08),h=new St(ls);if(t==="pine"){const a=[.34,.42,.29][o%3],l=[.74,.7,.8][o%3],m=e.ring(5,.035,0,0,0,r),d=e.ring(5,.022,l,0,0,r);e.band(m,d,h,o);const f=e.ring(8,a*.55,l+.01,.2,.25,r),y=e.ring(8,a,l+.07,.2,.3,r),u=e.ring(8,a*.62,l+.12+o*.01,.2,.25,r);e.fan(f,[0,l-.03,0],i,o),e.band(f,y,i,o),e.band(y,u,s,o),e.fan(u,[0,l+.15+o*.01,0],s,o)}else{const a=[.07,.085,.06][o%3],l=[.5,.85,1,.7,.3],m=[.03,.2,.45,.72,.9],d=l.map((f,y)=>e.ring(6,a*f*(1+(o-1)*.06),m[y],y*.3+o,.18,r));e.fan(d[0],[0,0,0],h,o);for(let f=0;f<d.length-1;f++)e.band(d[f],d[f+1],f<1?h:i,o);e.fan(d[d.length-1],[0,1,0],s,o)}}function dr(e,t){const o=hr(),r=Number.isInteger(t)?[t]:[0,1,2];for(const h of r)ur(o,e,h);const{geometry:i,triangles:s}=o.finish();return r.length===1&&i.deleteAttribute("vid"),{geometry:i,triangles:s/r.length}}function pr(e,t=ho()){const o=Wo(t),r=[];let i=0;for(const[s,h]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const a=e.filter(c=>(c.species==="cypress"?"cypress":"pine")===s&&(c.variant??0)%3===h);if(!a.length)continue;const{geometry:l,triangles:m}=dr(s,h),d=new ya(l,o,a.length),f=new oo,y=new $a,u=new je,g=new je,p=new je(0,1,0);a.forEach((c,v)=>{const b=Math.max(1,c.height_m||10);y.setFromAxisAngle(p,c.rot??v*2.399963),f.compose(g.set(c.x,c.y,c.z),y,u.set(b,b,b)),d.setMatrixAt(v,f)}),d.instanceMatrix.needsUpdate=!0,d.frustumCulled=!1,d.name=`trees-${s}-${h}`,r.push(d),i+=m*a.length}return{meshes:r,triangles:i}}const Te={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},Jo={pine:0,cypress:1,bush:2,bark:3},mr=`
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
}`,gr=`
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
}`;function yr(e=ho(),t=.17){const o=M0.flat().map(r=>new St(r));return new No({uniforms:{...e,uRamp:{value:o},uInk:{value:new St(k0)},uPaper:{value:new St(Mn)}},defines:{PUSH:t.toFixed(3)},vertexShader:mr,fragmentShader:gr,side:Yo,transparent:!0,depthWrite:!0,depthTest:!0})}const we=(e,t,o=1)=>[e[0]+t[0]*o,e[1]+t[1]*o,e[2]+t[2]*o],ns=(e,t,o)=>e.map((r,i)=>r+(t[i]-r)*o),Pe=e=>{const t=Math.hypot(...e)||1;return e.map(o=>o/t)};function fs(e,t){return o=>{let r=0;for(const{c:i,r:s}of e){const h=Math.hypot((o[0]-i[0])/s[0],(o[1]-i[1])/s[1],(o[2]-i[2])/s[2]);r+=Math.exp(-(h-1)*Math.min(s[0],s[1],s[2])/t)}return-Math.log(Math.max(r,1e-300))*t}}function Nn(e,t,o,r){let i=0,s=r;if(e(we(t,o,s))<0)return we(t,o,s);const h=24;for(let a=h-1;a>=0;a--){const l=r*a/h;if(e(we(t,o,l))<0){i=l;break}s=l}for(let a=0;a<10;a++){const l=(i+s)/2;e(we(t,o,l))<0?i=l:s=l}return we(t,o,(i+s)/2)}const Gs=(e,t,o=.004)=>Pe([0,1,2].map(r=>{const i=[...t],s=[...t];return i[r]+=o,s[r]-=o,e(i)-e(s)}));function hs(){const e=Object.fromEntries(Object.values(Te).map(a=>[a,{pos:[],nor:[],card:[],tone:[],idx:[]}])),t=(a,l,m,d,f)=>(a.pos.push(...l),a.nor.push(...m),a.card.push(...d),a.tone.push(...f),a.pos.length/3-1);return{card:(a,l,m,d,f,y,u)=>{const g=e[a],p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([c,v])=>t(g,l,m,[c,v,d,a],[f,y,u]));g.idx.push(p[0],p[1],p[2],p[0],p[2],p[3])},limb:(a,l,m)=>{for(const d of[Te.limbInk,Te.limb]){const f=e[d];let y=0,u=null;a.forEach(({p:g,r:p},c)=>{c&&(y+=Math.hypot(...we(g,a[c-1].p,-1)));const v=Pe(we(a[Math.min(c+1,a.length-1)].p,a[Math.max(c-1,0)].p,-1)),b=[-1,1].map(z=>t(f,g,v,[z,y*40,p,d],[l,m,Jo.bark]));u&&f.idx.push(u[0],u[1],b[1],u[0],b[1],b[0]),u=b})}},twig:(a,l)=>{const m=e[Te.twig];let d=null;a.forEach(({p:f,r:y},u)=>{const g=Pe(we(a[Math.min(u+1,a.length-1)].p,a[Math.max(u-1,0)].p,-1)),p=[-1,1].map(c=>t(m,f,g,[c,0,y,Te.twig],[1-u/(a.length-1),l,Jo.bark]));d&&m.idx.push(d[0],d[1],p[1],d[0],p[1],p[0]),d=p})},body:(a,l,m,d)=>{const f=e[Te.body],y=a.map(({p:u,n:g})=>t(f,u,g,[0,0,.01,Te.body],[m(u,g),0,d]));for(const u of l)f.idx.push(y[u[0]],y[u[1]],y[u[2]])},finish:()=>{const a=[Te.limbInk,Te.ink,Te.limb,Te.body,Te.wash,Te.twig,Te.mark].map(y=>e[y]),l=new Xe,m=y=>new Float32Array(a.flatMap(u=>u[y]));l.setAttribute("position",new Ct(m("pos"),3)),l.setAttribute("normal",new Ct(m("nor"),3)),l.setAttribute("aCard",new Ct(m("card"),4)),l.setAttribute("aTone",new Ct(m("tone"),3));const d=[];let f=0;for(const y of a){for(const u of y.idx)d.push(f+u);f+=y.pos.length/3}return l.setIndex(d),l.userData.triangles=d.length/3,l.userData.height=1,l}}}function us(e,t,o){const[r,i]=t.net,s=[],h=[],a=t.flat??1;for(let d=0;d<=r;d++)for(let f=0;f<i;f++){const y=d/r,u=f/i*6.283,g=Math.cos(y*Math.PI),p=Math.sin(y*Math.PI)*a+1e-4,c=t.axis?Nn(t.field,[0,t.axis[1]+(t.axis[0]-t.axis[1])*y,0],[Math.cos(u),0,Math.sin(u)],.2):Nn(t.field,t.centre,Pe([Math.cos(u)*p,g,Math.sin(u)*p]),t.reach),v=Gs(t.field,c);if(s.push({p:we(c,v,-(t.inset??.75)*t.size),n:v}),d){const b=(d-1)*i,z=d*i,k=(f+1)%i;h.push([b+f,z+f,z+k],[b+f,z+k,b+k])}}e.body(s,h,t.tone,t.species);const l=t.tries??5e3,m=[];for(let d=0;d<l;d++){const f=1-2*o(),y=o()*6.283,u=Math.sqrt(1-f*f),g=t.axis?Pe([Math.cos(y),.25,Math.sin(y)]):Pe([Math.cos(y)*u*(t.flat??1),f,Math.sin(y)*u*(t.flat??1)]),p=Nn(t.field,t.axis?[0,t.axis[0]+(t.axis[1]-t.axis[0])*(d?o():1),0]:t.centre,g,t.axis?.2:t.reach),c=t.size*(.65+.8*o()*o()+.15*o())*(t.taper?t.taper(p):1);if(m.some(b=>Math.hypot(b.p[0]-p[0],b.p[1]-p[1],b.p[2]-p[2])<(b.r+c)*.5*t.gap))continue;const v=Gs(t.field,p);m.push({p:we(p,v,-(t.sink??0)),r:c,n:v,seed:o()})}for(const d of m){const f=t.tone(d.p,d.n);e.card(Te.ink,d.p,d.n,d.r,f,d.seed,t.species),e.card(Te.wash,d.p,d.n,d.r,f,d.seed,t.species)}if(t.marks)for(const d of m){const f=t.tone(d.p,d.n);o()>t.marks(f,d.p)||e.card(Te.mark,we(d.p,[o()-.5,o()-.5,o()-.5],d.r),d.n,d.r*(.25+.4*o()),f,o(),t.species)}return m.length}const Vs=(e,t,o,r,i,s)=>Array.from({length:s+1},(h,a)=>{const l=a/s;return{p:[0,1,2].map(m=>(1-l)*(1-l)*e[m]+2*(1-l)*l*t[m]+l*l*o[m]),r:r+(i-r)*l}}),Ks=(e,t,o)=>{const r=Math.cos(o),i=Math.sin(o),s=(t[0]*e[0]+t[1]*e[1]+t[2]*e[2])*(1-r);return[e[0]*r+(t[1]*e[2]-t[2]*e[1])*i+t[0]*s,e[1]*r+(t[2]*e[0]-t[0]*e[2])*i+t[1]*s,e[2]*r+(t[0]*e[1]-t[1]*e[0])*i+t[2]*s]},an=(e,t)=>[Math.cos(e)*Math.cos(t),Math.sin(t),Math.sin(e)*Math.cos(t)];function rn(e,t,o,r,i,s,h=[0,0,0]){const a=.36*Math.hypot(...we(o,e,-1)),l=we(e,t,a),m=we(o,r,-a);return{r0:i,r1:s,at:d=>{const f=1-d,y=Math.sin(d*6.283)*(1-.4*d);return[0,1,2].map(u=>f*f*f*e[u]+3*f*f*d*l[u]+3*f*d*d*m[u]+d*d*d*o[u]+y*h[u])},along:d=>{const f=1-d;return Pe([0,1,2].map(y=>f*f*(l[y]-e[y])+2*f*d*(m[y]-l[y])+d*d*(o[y]-m[y])))},r:d=>i+(s-i)*d}}const qn=(e,t)=>Array.from({length:t+1},(o,r)=>({p:e.at(r/t),r:e.r(r/t)}));function vr({R:e,lean:t,foot:o,inside:r,seed:i,rnd:s}){const h=[],a=p=>1+p*(2*s()-1),l=p=>{const c=s()*6.283;return[Math.cos(c)*p,.6*(s()-.5)*p,Math.sin(c)*p]},m=(p,c,v,b)=>{const z={order:p,from:c,t:v,wood:b};return h.push(z),z},d=s()*6.283,f=i%2===1,y=f?[d,d+Math.PI]:[d];for(const[p,c]of y.entries()){const v=[t+Math.cos(c)*e*(f?.36:.16),.775,Math.sin(c)*e*(f?.36:.16)],b=f?[Math.cos(c)*.045,-.03,Math.sin(c)*.045]:[0,-.03,0],z=m(0,null,0,rn(b,an(c+2.2,1.45),v,an(c,1),f?.0225:.028,.0075,l(.022))),k=f?4:6;let E=c+(f?.5*(s()-.5):s()*6.283);for(let O=0;O<k;O++){const V=O/(k-1),S=.64+.025*p+(f?.23:.24)*V+.014*s(),T=z.wood.at(S),C=Math.sqrt(1-V),st=e*(.42+.36*C)*a(.08),W=[t+Math.cos(E)*st+(f?T[0]-t:0)*.55,0,Math.sin(E)*st+(f?T[2]:0)*.55],H=Math.hypot(W[0]-t,W[2]),at=Math.min(1,e*.8/H);W[0]=t+(W[0]-t)*at,W[2]*=at,W[1]=o(W[0],W[2])-.004;const ft=Math.atan2(W[2]-T[2],W[0]-T[0]),_t=z.wood.r(S),Tt=m(1,z,S,rn(T,an(ft+.5*(s()-.5),.72+.25*V),W,an(ft+.5*(s()-.5),.15+.35*V),_t*(.86-.12*V),.0042,l(.02*Math.hypot(...we(W,T,-1)))));u(Tt,O<2?5:4),E+=2.44*a(.12)}u(z,3,.9)}function u(p,c,v=.4){let b=s()<.5?-1:1;for(let z=0;z<c;z++,b=-b){const k=v+(.97-v)*(z+.25*s())/(c-.4),E=p.wood.at(k),O=p.wood.along(k),V=Pe(Ks([O[0],0,O[2]],[0,1,0],b*.72*a(.2))),S=e*(.34-.14*k)*a(.18),T=we(E,V,S);T[1]=o(T[0],T[2])+.012;const C=Pe([V[0],.55,V[2]]),st=r(T),W=m(2,p,k,rn(E,Pe(ns(O,C,.55)),st,Pe(we(Pe(we(st,E,-1)),[0,.35,0])),Math.min(p.wood.r(k)*.72,.0075),.002));g(W,4)}}function g(p,c,v=.38){let b=s()<.5?-1:1;for(let z=0;z<c;z++,b=-b){const k=v+(1-v)*z/(c-.6),E=p.wood.at(k),O=p.wood.along(k),V=Pe(Ks([O[0],0,O[2]],[0,1,0],b*.6*a(.3))),S=r(we(E,[V[0],1*a(.3),V[2]],.062*a(.3)));m(3,p,k,rn(E,Pe(ns(O,Pe(we(S,E,-1)),.6)),S,Pe(we(Pe(we(S,E,-1)),[0,.3,0])),Math.min(p.wood.r(k)*.7,.0018),6e-4))}}return h}function br(e=0,t=0){const o=t>0,r=t>1,i=Ge(4242+e*101),s=hs(),h=.44+.04*i(),a=.8,l=.03*(i()-.5),m=[{c:[l,a,0],r:[h*.72,.07,h*.72]}],d=8,f=i()*6.283;for(let S=0;S<d;S++){const T=f+(S+.35*(i()-.5))/d*6.283,C=h*(.58+.12*i());m.push({c:[l+Math.cos(T)*C,a-.018-.025*i(),Math.sin(T)*C],r:[h*.33,.04+.018*i(),h*.33]})}for(let S=0;S<4;S++){const T=f+S*1.7+i(),C=h*.38*i();m.push({c:[l+Math.cos(T)*C,a+.056,Math.sin(T)*C],r:[h*.32,.052,h*.34]})}const y=fs(m,.014),u=[l,a+.02,0],g=(S,T)=>a-.012-.062*Math.pow(Math.hypot(S-l,T)/h,2),p=S=>g(S[0],S[2])+.012*Math.sin(S[0]*23+e)*Math.sin(S[2]*21+2*e)-S[1],c=S=>{const T=y(S),C=p(S),st=Math.max(0,.03-Math.abs(T-C))/.03;return Math.max(T,C)+st*st*.0075},v=S=>Math.sin(S[0]*15+e*2+3*S[2])*Math.sin(S[2]*13+e+4*S[1])+.6*Math.sin(S[0]*31+1)*Math.sin(S[2]*34+9*S[1]+e);us(s,{field:c,centre:u,reach:.6,size:r?.095:o?.044:.031,sink:r?.03:o?.012:0,gap:r?1.2:o?1.05:.95,net:r?[4,8]:o?[6,10]:[10,20],tone:(S,T)=>{const C=Math.max(0,(S[1]-g(S[0],S[2])+.02)/(a+.15-g(S[0],S[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(C,.8)+.08*T[1]+.17*v(S)))},species:Jo.pine,tries:r?500:o?1500:5e3,flat:3,marks:o?null:S=>.3-.2*S},i);const z=S=>{let T=[S[0],Math.min(S[1],a+.055),S[2]];for(let C=0;C<14&&c(T)>-.01;C++)T=ns(T,[l,a+.01,0],.07);return T},k=Ge(9001+e*37),E=[[9,7,4,3],[6,5,3,0],[3,2,0,0]][t],O=vr({R:h,lean:l,foot:g,inside:z,seed:e,rnd:k}),V=new Map(O.filter(S=>S.order===2).map(S=>{let T=0;for(;T<1&&S.wood.at(T)[1]<g(S.wood.at(T)[0],S.wood.at(T)[2])-.004;)T+=.05;return[S,Math.min(1,T)]}));for(const S of O){const{order:T,wood:C,from:st}=S,W=E[T],H=C.r0*977%1;if(W){if(T<3&&s.limb(qn(C,W),T?.54:.58,H),!o&&T===2&&V.get(S)<.95){const at=V.get(S);s.twig(qn({at:ft=>C.at(at+(1-at)*ft),r:ft=>.0024-.0017*ft},W),H)}T===3&&st.order===2&&s.twig(qn(C,W),H)}}return s.finish()}function xr(e=0,t=0){const o=t>0,r=t>1,i=Ge(777+e*53),s=hs(),h=.056+.01*i(),a=[];for(let d=0;d<9;d++){const f=d/8,y=h*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*f,.55)),.8),u=i()*6.283;a.push({c:[Math.cos(u)*y*.14,.1+.8*f,Math.sin(u)*y*.14],r:[y,.1,y]})}const l=fs(a,.008);return us(s,{field:l,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:r?.075:o?.05:.033,taper:d=>1-.62*Math.max(0,(d[1]-.55)/.45),gap:r?.95:o?.74:.72,net:r?[5,5]:o?[7,6]:[14,9],inset:o?.05:.35,tone:(d,f)=>Math.max(0,Math.min(1,.3+.3*d[1]+.2*(f[1]+.2)+.12*Math.sin(d[1]*37+Math.atan2(d[2],d[0])*3))),species:Jo.cypress,tries:o?500:3e3,marks:()=>o?0:.12},i),s.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,i()),s.finish()}function wr(e=0,t=!1,o=!1){const r=Ge(1777+e*71+(t?13:0)),i=hs(),s=t?.42:0,h=1-s,a=t?.27:.5,l=[],m=t?7:6,d=r()*6.283;l.push({c:[0,s+h*.45,0],r:[a*.42,h*.36,a*.42]});for(let u=0;u<m;u++){const g=d+u*2.4,p=a*(.52+.22*r()),c=s+h*(.2+.42*r());l.push({c:[Math.cos(g)*p,c,Math.sin(g)*p],r:[a*(.2+.12*r()),h*(.13+.08*r()),a*(.2+.12*r())]})}l.push({c:[a*.2*(r()-.5),s+h*.82,0],r:[a*.18,h*.15,a*.18]});const f=fs(l,.012),y=(u,g)=>Math.max(0,Math.min(1,.18+.62*(u[1]-s)/h+.26*g[1]));if(us(i,{field:f,centre:[0,s+h*.45,0],reach:1.1,size:(t?.075:.12)*(o?1.75:1),gap:o?1.1:.95,net:o?[4,6]:[8,12],tone:y,species:Jo.bush,tries:o?300:1800},r),t)for(let u=0;u<(o?1:4);u++){const g=d+u*1.6,p=[.01,.3,0];i.limb(u?Vs(p,[Math.cos(g)*.09,.36,Math.sin(g)*.09],[Math.cos(g)*.15,s+h*.3,Math.sin(g)*.15],.012,.004,4):Vs([0,-.03,0],[.015,.15,0],[0,s+h*.4,0],.018,.009,4),.55,r())}return i.finish()}const ss={pine:[3,3,1],cypress:[1,1,1]},Mr={pine:br,cypress:xr,bush:wr};function Ea(){const e=[["bush-0","bush",[0]],["bush-1","bush",[1]],["small-tree","bush",[2,!0]],["bush-far","bush",[0,!1,!0]],["small-tree-far","bush",[2,!0,!0]]];for(const t of["pine","cypress"])for(const[o,r]of ss[t].entries())for(let i=0;i<r;i++)e.push([`${t}-${i}-${o}`,t,[i,o]]);return e}const as=(e,t)=>Mr[e](...t);function kr(e){const t=new Xe;return t.setAttribute("position",new Ct(e.position,3)),t.setAttribute("normal",new Ct(e.normal,3)),t.setAttribute("aCard",new Ct(e.aCard,4)),t.setAttribute("aTone",new Ct(e.aTone,3)),t.setIndex(new Ct(e.index,1)),Object.assign(t.userData,e.userData),t}let ln=null;const ko=new Map,zr=()=>ko;function Ar(){if(ln)return ln;const e=Ea();return ln=new Promise(t=>{const o=s=>{let h=s;const a=()=>{for(;h<e.length&&ko.has(e[h][0]);)h++;if(h>=e.length){t(ko);return}const[l,m,d]=e[h++];ko.set(l,as(m,d)),setTimeout(a,0)};a()};let r=null;try{r=typeof Worker<"u"?new Worker(new URL("/build/assets/plant-worker-DLH5Ql4z.js",import.meta.url),{type:"module"}):null}catch{r=null}if(!r){o(0);return}let i=e.length;r.onmessage=({data:s})=>{if(ko.has(s.key))return;const h=e.find(a=>a[0]===s.key);ko.set(s.key,s.error?as(h[1],h[2]):kr(s.plant)),--i===0&&(r.terminate(),t(ko))},r.onerror=()=>{r.terminate(),o(0)},r.postMessage({list:e})}),ln}const Go=1200,Ee=(e,t,o=0)=>{let r=Math.imul(e|0,374761393)+Math.imul(t|0,668265263)+Math.imul(o|0,2147483647)|0;return r=Math.imul(r^r>>>13,1274126177),((r^r>>>16)>>>0)/4294967296};function Sr(e){const t=[...e].sort((s,h)=>s[0]-h[0]||s[1]-h[1]),o=(s,h,a)=>(h[0]-s[0])*(a[1]-s[1])-(h[1]-s[1])*(a[0]-s[0]),r=[],i=[];for(const s of t){for(;r.length>=2&&o(r[r.length-2],r[r.length-1],s)<=0;)r.pop();r.push(s)}for(const s of t.reverse()){for(;i.length>=2&&o(i[i.length-2],i[i.length-1],s)<=0;)i.pop();i.push(s)}return r.slice(0,-1).concat(i.slice(0,-1))}function On(e,t,o){let r=!0,i=1/0;for(let s=0;s<e.length;s++){const h=e[s],a=e[(s+1)%e.length],l=a[0]-h[0],m=a[1]-h[1];l*(o-h[1])-m*(t-h[0])<0&&(r=!1);const d=Math.max(0,Math.min(1,((t-h[0])*l+(o-h[1])*m)/(l*l+m*m||1)));i=Math.min(i,Math.hypot(t-h[0]-d*l,o-h[1]-d*m))}return r?-i:i}const Qs=(e,t,o)=>{const r=Math.floor(e),i=Math.floor(t);let s=e-r,h=t-i;s=s*s*(3-2*s),h=h*h*(3-2*h);const a=Ee(r,i,o),l=Ee(r+1,i,o),m=Ee(r,i+1,o),d=Ee(r+1,i+1,o);return a+(l-a)*s+(m-a)*h+(a-l-m+d)*s*h},xo=160;function*_r(e,t,o={}){if(e.length<3)return[];const r=o.reach??Go,i=Sr(e);let s=1/0,h=-1/0,a=1/0,l=-1/0;for(const[v,b]of i)s=Math.min(s,v),h=Math.max(h,v),a=Math.min(a,b),l=Math.max(l,b);const m=Vo.map(v=>new St(v)),d=Qo.map(v=>new St(v)),f=o.field??null,y=f?(v,b)=>f.at(v,b):(v,b)=>On(i,v,b);let u=0,g=0;for(const[v,b]of i)u+=v/i.length,g+=b/i.length;const p=[],c=xo/2;for(let v=Math.floor((s-r)/xo);v<=Math.ceil((h+r)/xo);v++)for(let b=Math.floor((a-r)/xo);b<=Math.ceil((l+r)/xo);b++){const z=(v+.5)*xo,k=(b+.5)*xo,E=f?y(z,k)-c*1.42:On(i,z,k);if(E<-c*1.5||E>r+c*1.5)continue;yield;const O=Math.atan2(k-g,z-u)+(Ee(v,b,18)-.5)*1.3,V=E<200?O:Ee(v,b,4)*Math.PI,S=Math.cos(V),T=Math.sin(V),C=30+10*Ee(v,b,12),st=50+30*Ee(v,b,13),W=Ee(v,b,14)*C,H=Ee(v,b,15)*st,at=c*1.42;for(let ft=Math.floor((-at-W)/C);ft*C+W<=at;ft++){const _t=ft*C+W;for(const Tt of[-1,1]){let Ft=-at,Pt=0;for(;Ft<at;){Pt++;const X=v*7919+b*104729+ft*31+Tt*17,gt=8+6*Ee(X,Pt,5),tt=9+4*Ee(X,Pt,6),Wt=Ft+gt/2;Ft+=gt+(Ee(X,Pt,16)<.25?.8+2.5*Ee(X,Pt,17):.15);const Ut=((Wt-H)%st+st)%st;if(Ut<3.5+gt/2||Ut>st-3.5-gt/2)continue;const ut=_t+Tt*(2.6+tt/2),L=z+S*Wt-T*ut,D=k+T*Wt+S*ut,nt=gt/2,xt=tt/2,Ht=[[-nt,-xt],[nt,-xt],[nt,xt],[-nt,xt]].map(([ee,me])=>[L+S*ee-T*me,D+T*ee+S*me]);if(Ht.some(([ee,me])=>Math.abs(ee-z)>c-2||Math.abs(me-k)>c-2))continue;const wt=y(L,D),It=f?3+Math.max(gt,tt)/2:14;if(wt<It||wt>r)continue;if(f){const ee=On(i,L,D);if(ee<0&&(wt<26||ee<-160))continue}const Y=wt/r,jt=.7*Qs(L/260,D/260,21)+.3*Qs(L/90,D/90,22),Xt=.38+.42*Y;if(jt<(Y<.15?Xt*(Y/.15)**2:Xt)||Ee(X,Pt,3)<.06+.25*Y||o.keepOut&&(o.keepOut(L,D)||Ht.some(([ee,me])=>o.keepOut(ee,me))))continue;const Lt=t(L,D);if(Lt===null||!Number.isFinite(Lt))continue;const Et=Ht.flatMap((ee,me)=>{const ge=Ht[(me+1)%4];return[ee,[(ee[0]+ge[0])/2,(ee[1]+ge[1])/2]]}),Me=Math.min(Lt,...Et.map(([ee,me])=>t(ee,me)).filter(Number.isFinite)),ye=o.lowY?[[L,D],...Et].map(([ee,me])=>o.lowY(ee,me)).filter(Number.isFinite):[],ze=Aa(Lt-Me,ye.length?Math.max(0,Me-Math.min(...ye)):0,"far roof"),fe=Er(L,D,Lt,S,T,gt,tt,Ee(X,Pt,7),Ee(X,Pt,8),Ee(X,Pt,9),Ee(X,Pt,10),Ee(X,Pt,11),m,d,ze.podium,ze.deep);fe.d=wt,p.push(fe)}}}}return p}function Er(e,t,o,r,i,s,h,a,l,m,d,f,y,u,g=0,p=0){const c=-cs-g,v=3.2*(1+Math.floor(a*2.4)),b=2.4+1.2*l,z=y[Math.floor(m*y.length)],k=u[Math.floor(d*u.length)].clone().multiplyScalar(.94+.1*f),E=(ut,L,D)=>[e+r*ut-i*L,o+D,t+i*ut+r*L],O=[],V=[],S=[],T=[],C=[],st=[],W=(ut,L,D,nt,xt,Ht=[[0,0],[0,0],[0,0]])=>{const wt=[L[0]-ut[0],L[1]-ut[1],L[2]-ut[2]],It=[D[0]-ut[0],D[1]-ut[1],D[2]-ut[2]];let Y=[wt[1]*It[2]-wt[2]*It[1],wt[2]*It[0]-wt[0]*It[2],wt[0]*It[1]-wt[1]*It[0]];const jt=(ut[0]+L[0]+D[0])/3-e,Xt=(ut[2]+L[2]+D[2])/3-t;Y[0]*jt+Y[2]*Xt+Y[1]*4<0&&([L,D]=[D,L],Ht=[Ht[0],Ht[2],Ht[1]],Y=Y.map(Et=>-Et));const Lt=Math.hypot(...Y)||1;[ut,L,D].forEach((Et,Me)=>{O.push(...Et),V.push(Y[0]/Lt,Y[1]/Lt,Y[2]/Lt),S.push(nt.r,nt.g,nt.b),T.push(p>0&&Et[1]<o+c-1e-4?Et[1]-o-c:Math.max(0,Et[1]-o)),C.push(xt),st.push(...Ht[Me])})},H=s/2,at=h/2,ft=.4,_t=[[-H,-at],[H,-at],[H,at],[-H,at]];for(let ut=0;ut<4;ut++){const[L,D]=[_t[ut],_t[(ut+1)%4]];W(E(L[0],L[1],c-p),E(D[0],D[1],c-p),E(D[0],D[1],v),z,Bt.outline,[[0,0],[1,0],[1,1]]),W(E(L[0],L[1],c-p),E(D[0],D[1],v),E(L[0],L[1],v),z,Bt.outline,[[0,0],[1,1],[0,1]])}const Tt=E(-H+at,0,v+b),Ft=E(H-at,0,v+b),Pt=[E(-H-ft,-at-ft,v-.1),E(H+ft,-at-ft,v-.1),E(H+ft,at+ft,v-.1),E(-H-ft,at+ft,v-.1)],X=k.clone().multiplyScalar(.95),gt=[[0,0],[1,0],[1,1]],tt=[[0,0],[1,1],[0,1]],Wt=[[1,0],[0,1],[0,0]];W(Pt[0],Pt[1],Ft,k,Bt.outline,gt),W(Pt[0],Ft,Tt,k,Bt.outline,tt),W(Pt[2],Pt[3],Tt,X,Bt.outline,gt),W(Pt[2],Tt,Ft,X,Bt.outline,tt),W(Pt[1],Pt[2],Ft,X,Bt.outlineTri,Wt),W(Pt[3],Pt[0],Tt,k,Bt.outlineTri,Wt);const Ut=O.length/3;return{positions:new Float32Array(O),normals:new Float32Array(V),colors:new Float32Array(S),heights:new Float32Array(T),shades:new Float32Array(Ut),mats:new Float32Array(C),ruvs:new Float32Array(st),triangles:Ut/3,cx:e,cz:t,g:o,foot:o+c,deep:p,corners:_t.map(([ut,L])=>{const D=E(ut,L,0);return[D[0],D[2]]})}}const Fr=8,Dn=new WeakMap;function Ir(e){return e?Array.isArray(e)?[e]:e.type==="Polygon"?e.coordinates:e.type==="MultiPolygon"?e.coordinates.flat():[]:[]}function Tr(e,t,o,r){let i=1/0,s=-1/0;for(const a of r)for(const l of a)i=Math.min(i,l[1]),s=Math.max(s,l[1]);i=Math.max(0,Math.floor(i)),s=Math.min(o-1,Math.ceil(s));const h=[];for(let a=i;a<=s;a++){const l=a+.5;h.length=0;for(const m of r)for(let d=0,f=m.length;d<f;d++){const y=m[d],u=m[(d+1)%f];y[1]<=l!=u[1]<=l&&h.push(y[0]+(l-y[1])/(u[1]-y[1])*(u[0]-y[0]))}h.sort((m,d)=>m-d);for(let m=0;m+1<h.length;m+=2){const d=Math.max(0,Math.round(h[m])),f=Math.min(t-1,Math.round(h[m+1])-1);for(let y=d;y<=f;y++)e[a*t+y]=1}}for(const a of r)for(const l of a){const m=Math.floor(l[0]),d=Math.floor(l[1]);m>=0&&d>=0&&m<t&&d<o&&(e[d*t+m]=1)}}function Zs(e,t,o,r,i){let s=0;r[0]=0,i[0]=-1/0,i[1]=1/0;for(let h=1;h<t;h++){let a=(e[h]+h*h-(e[r[s]]+r[s]*r[s]))/(2*h-2*r[s]);for(;a<=i[s];)s--,a=(e[h]+h*h-(e[r[s]]+r[s]*r[s]))/(2*h-2*r[s]);s++,r[s]=h,i[s]=a,i[s+1]=1/0}s=0;for(let h=0;h<t;h++){for(;i[s+1]<h;)s++;o[h]=(h-r[s])*(h-r[s])+e[r[s]]}}function Fa(e,t={}){const o=e.lots??e;if(Dn.has(o))return Dn.get(o);const r=t.pad??1500,[i,s]=e.origin,h=111320*Math.cos(s*Math.PI/180),a=110574,l=W=>[(W[0]-i)*h,-(W[1]-s)*a],m=[];for(const W of e.lots??[])m.push([W.polygon.map(l)]);for(const W of e.landmarks??[])W.polygon&&m.push(Ir(W.polygon).map(H=>H.map(l)));for(const W of["street","squares","gardens","yard_gardens"]){const H=e[W];if(!H)continue;const at=H.type==="Polygon"?[H.coordinates]:H.type==="MultiPolygon"?H.coordinates:[];for(const ft of at)m.push(ft.map(_t=>_t.map(l)))}let d=1/0,f=1/0,y=-1/0,u=-1/0;for(const W of m)for(const H of W[0]??[])d=Math.min(d,H[0]),f=Math.min(f,H[1]),y=Math.max(y,H[0]),u=Math.max(u,H[1]);Number.isFinite(d)||(d=-250,f=-250,y=250,u=250);const g=Fr;d=Math.floor((d-r)/g)*g,f=Math.floor((f-r)/g)*g;const p=Math.ceil((y+r-d)/g)+1,c=Math.ceil((u+r-f)/g)+1,v=new Uint8Array(p*c);for(const W of m)Tr(v,p,c,W.map(H=>H.map(at=>[(at[0]-d)/g,(at[1]-f)/g])));const b=1e12,z=Math.max(p,c),k=new Float64Array(z),E=new Float64Array(z),O=new Int32Array(z),V=new Float64Array(z+1),S=new Float64Array(p*c);for(let W=0;W<p*c;W++)S[W]=v[W]?0:b;for(let W=0;W<p;W++){for(let H=0;H<c;H++)k[H]=S[H*p+W];Zs(k,c,E,O,V);for(let H=0;H<c;H++)S[H*p+W]=E[H]}for(let W=0;W<c;W++){for(let H=0;H<p;H++)k[H]=S[W*p+H];Zs(k,p,E,O,V);for(let H=0;H<p;H++)S[W*p+H]=E[H]}const T=new Float32Array(p*c);for(let W=0;W<p*c;W++)T[W]=Math.sqrt(S[W])*g;const C=(W,H)=>{const at=(W-d)/g-.5,ft=(H-f)/g-.5,_t=Math.floor(at),Tt=Math.floor(ft);if(_t<0||Tt<0||_t>=p-1||Tt>=c-1)return r*2;const Ft=at-_t,Pt=ft-Tt,X=Tt*p+_t;return(T[X]*(1-Ft)+T[X+1]*Ft)*(1-Pt)+(T[X+p]*(1-Ft)+T[X+p+1]*Ft)*Pt},st={x0:d,z0:f,cell:g,w:p,h:c,dist:T,at:C,inside:(W,H)=>C(W,H)<g*.5,toLngLat:(W,H)=>[i+W/h,s-H/a]};return Dn.set(o,st),st}const Pr=100,Rr=72,Cr=40,Io=70,Lr=600,Wr=300,$n=800,Nr=170,qr=12,Xs=65,Or=120,Dr=.26,$r=510,Hn=260,Ia=6,Hr=.5,Js=30,Ys=e=>e<0?0:e>1?1:e;function jr(e,t,o=.56){let r=e;const i=r[0],s=r[r.length-1];i[0]===s[0]&&i[1]===s[1]&&(r=r.slice(0,-1));const h=r.length,a=r.map(t),l=[{polygon:e,shared:[]}];if(h<4||h>8)return l;let m=0;for(let v=0;v<h;v++){const b=a[v],z=a[(v+1)%h],k=a[(v+2)%h],E=Math.sign((z[0]-b[0])*(k[1]-z[1])-(z[1]-b[1])*(k[0]-z[0]));if(E&&m&&E!==m)return l;m=m||E}const d=a.reduce((v,b)=>[v[0]+b[0]/h,v[1]+b[1]/h],[0,0]);let f=1/0,y=0;for(let v=0;v<h;v++){const b=a[v],z=a[(v+1)%h],k=Math.hypot(z[0]-b[0],z[1]-b[1])||1,E=Math.abs((z[0]-b[0])*(d[1]-b[1])-(z[1]-b[1])*(d[0]-b[0]))/k;f=Math.min(f,E),y=Math.max(y,E)}if(f<20)return l;const u=r.reduce((v,b)=>[v[0]+b[0]/h,v[1]+b[1]/h],[0,0]),g=r.map(v=>[u[0]+(v[0]-u[0])*o,u[1]+(v[1]-u[1])*o]),p=r.map((v,b)=>({polygon:[v,r[(b+1)%h],g[(b+1)%h],g[b]],shared:[1,3]})),c=.41*((1-o)*y)/2;return[{polygon:g,shared:[],core:!0,lift:Math.max(1,Math.ceil(c/3.2))},...p].map(v=>({...v,lift:v.lift??Math.max(1,Math.ceil(c/3.2))}))}function cn(e,t=null){let o=0;for(const u of e)o+=u.triangles*3;const r=new Float32Array(o*3),i=new Int8Array(o*3),s=new Uint8Array(o*3),h=new Float32Array(o),a=new Uint8Array(o),l=new Uint8Array(o),m=new Int16Array(o*2),d=t?new Uint16Array(o):null;let f=0;e.forEach((u,g)=>{const p=u.triangles*3;r.set(u.positions,f*3),h.set(u.heights,f);for(let c=0;c<p*3;c++)i[f*3+c]=Math.round(u.normals[c]*127),s[f*3+c]=Math.round(Ys(u.colors[c])*255);for(let c=0;c<p;c++)a[f+c]=Math.round(Ys(u.shades[c])*255),l[f+c]=u.mats[c],m[(f+c)*2]=Math.max(-32767,Math.min(32767,Math.round(u.ruvs[c*2]*Xo))),m[(f+c)*2+1]=Math.max(-32767,Math.min(32767,Math.round(u.ruvs[c*2+1]*Xo))),d&&(d[f+c]=t[g]);f+=p});const y=new Xe;return y.setAttribute("position",new Ct(r,3)),y.setAttribute("normal",new Ct(i,3,!0)),y.setAttribute("color",new Ct(s,3,!0)),y.setAttribute("height",new Ct(h,1)),y.setAttribute("shade",new Ct(a,1,!0)),y.setAttribute("mat",new Ct(l,1)),y.setAttribute("ruv",new Ct(m,2)),d&&y.setAttribute("hid",new Ct(d,1)),y.userData.triangles=o/3,y}const ta=e=>{let t=0;for(const i of e)t+=i.edges.length;const o=new Float32Array(t*7);let r=0;for(const i of e)for(const s of i.edges)o[r++]=s[0],o[r++]=s[1],o[r++]=s[2],o[r++]=s[3],o[r++]=s[4],o[r++]=s[5],o[r++]=Xn[s[6]]??.5;return o};function ea(e,t,o,r=22){const s=[],h=[],a=f=>f[0]>o[0]-500&&f[0]<o[2]+500&&f[1]>o[1]-500&&f[1]<o[3]+500;for(const f of e?.features??[]){const y=f.geometry;if(!y)continue;const u=f.properties?.kind,g=y.type==="Polygon"?[y.coordinates]:y.type==="MultiPolygon"?y.coordinates:[],p=y.type==="LineString"?[y.coordinates]:y.type==="MultiLineString"?y.coordinates:[];if(u==="area")for(const c of g)for(const v of c){const b=v.map(t);b.some(a)&&s.push(b)}for(const c of u==="river"?p:[]){const v=c.map(t);if(v.some(a))for(let b=1;b<v.length;b++)h.push([v[b-1],v[b],r+8])}}for(const f of s)for(let y=0;y<f.length;y++)h.push([f[y],f[(y+1)%f.length],r]);if(!h.length)return null;const l=new Map;for(const f of h){const[y,u,g]=f;for(let p=Math.floor((Math.min(y[0],u[0])-g)/100);p<=Math.floor((Math.max(y[0],u[0])+g)/100);p++)for(let c=Math.floor((Math.min(y[1],u[1])-g)/100);c<=Math.floor((Math.max(y[1],u[1])+g)/100);c++){const v=`${p},${c}`;l.has(v)||l.set(v,[]),l.get(v).push(f)}}const m=s.map(f=>[Math.min(...f.map(y=>y[0])),Math.min(...f.map(y=>y[1])),Math.max(...f.map(y=>y[0])),Math.max(...f.map(y=>y[1]))]),d=(f,y)=>{let u=!1;for(let g=0;g<s.length;g++){const p=s[g],c=m[g];if(!(f<c[0]||f>c[2]||y<c[1]||y>c[3]))for(let v=0,b=p.length-1;v<p.length;b=v++)p[v][1]>y!=p[b][1]>y&&f<(p[b][0]-p[v][0])*(y-p[v][1])/(p[b][1]-p[v][1])+p[v][0]&&(u=!u)}return u};return(f,y)=>{for(const[u,g,p]of l.get(`${Math.floor(f/100)},${Math.floor(y/100)}`)??[]){const c=g[0]-u[0],v=g[1]-u[1],b=Math.max(0,Math.min(1,((f-u[0])*c+(y-u[1])*v)/(c*c+v*v||1)));if(Math.hypot(f-u[0]-b*c,y-u[1]-b*v)<p)return!0}return s.length>0&&d(f,y)}}const fn=9,Ur=["box","amphora","dolium","bowl"];function Br(e,t,o=Ia){const r=e.sides,i={...e.pieces};let s=e.edges;if(r&&r.length){const a=[];for(let l=0;l<r.length;l+=fn){const m=r[l+5],d=r[l+6];a.push(!(m||d)||(t[0]-r[l+7])*m+(t[2]-r[l+8])*d>-(Hr+o))}if(a.some(l=>!l)){const l=(m,d,f)=>{const y=[];y.push(m.slice(0,r[d]));for(let u=0,g=0;u<r.length;u+=fn,g++){const p=r[u+d],c=u+fn<r.length?r[u+fn+d]:f;a[g]&&y.push(m.slice(p,c))}return y};for(const[m,d]of Ur.entries()){const f=e.pieces[d];if(!f?.length)continue;const y=l(f,m,f.length),u=new Array(y.reduce((p,c)=>p+c.length,0));let g=0;for(const p of y)for(const c of p)u[g++]=c;i[d]=u}s=l(e.edges,4,e.edges.length).flat()}}const h=e.pieces.eave;if(h?.length){const a=[];for(let l=0;l<h.length;l+=19){const m=t[0]-h[l+12],d=t[1]-h[l+13],f=t[2]-h[l+14],y=Math.hypot(h[l+4],h[l+6]),u=Math.hypot(h[l+8],h[l+10]),g=m*h[l+4]+d*h[l+5]+f*h[l+6]+o*y,p=m*h[l+8]+f*h[l+10]+o*u,c=b=>b>=0&&b<h.length&&h[b]===h[l]&&h[b+2]===h[l+2]&&Math.abs(Math.hypot(h[b+12]-h[l+12],h[b+13]-h[l+13],h[b+14]-h[l+14])-no)<.02,v=!c(l-19)||!c(l+19);if(g>-.3||p>-.3||v)for(let b=0;b<19;b++)a.push(h[l+b])}i.eave=a}return{pieces:i,edges:s}}const Gr=4;function Vr(e,t,o,r){const i=[];for(let s=0;s<e.length;s++){const h=e[s],a=e[(s+1)%e.length],l=Math.max(1,Math.ceil(Math.hypot((a[0]-h[0])*t,(a[1]-h[1])*o)/r));for(let m=0;m<l;m++)i.push([h[0]+(a[0]-h[0])*m/l,h[1]+(a[1]-h[1])*m/l])}return i}function Kr(e,t=()=>0,o={}){const r=Ta(e,t,o);let i=r.next();for(;!i.done;)i=r.next();return i.value}function*Ta(e,t=()=>0,o={}){const[r,i]=e.origin,s=111320*Math.cos(i*Math.PI/180),h=110574,a=([A,U])=>[(A-r)*s,-(U-i)*h],l=t(r,i),m=(e.landmarks??[]).filter(A=>A.build==="hall"&&A.polygon?.length>=4).flatMap((A,U)=>{const B=Math.max(2,Math.round(A.height_m*.72/3.2)),J={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(U+1),hall:!0};return jr(A.polygon,a).map((ot,K)=>({...J,id:K?`M${U+1}.${K}`:`M${U+1}`,polygon:ot.polygon,shared:ot.shared,floors:ot.core||!ot.lift?B:Math.max(2,B-ot.lift),seed:J.seed+K*31,hallRing:A.polygon}))}),d=A=>{const U=A.polygon.map(K=>t(...K)),B=Math.min(...U),J=Math.max(...U),ot=Math.max(B,J-.33*A.floors*3.2);return{y:ot,podium:ot-B}},f=o.lowAt??null,y=(A,U)=>{const B=Vr(A.polygon,s,h,Gr),J=Math.min(U,...B.map(K=>t(...K)-l)),ot=f?B.map(K=>f(...K)).filter(K=>Number.isFinite(K)):[];return{podium:U-J,deep:ot.length?Math.max(0,J-(Math.min(...ot)-l)):0}},u=[];for(const A of[...e.lots??[],...m]){yield;const U=A.polygon.map(a),B=Sa({...A,polygon:U}),J=A.hall?d(A):null,ot=(A.hall?J.y:A.court?Math.max(...A.polygon.map(dt=>t(...dt))):t(...A.front??A.polygon[0]))-l,K=y(A,ot),{podium:At,deep:Ot}=Aa(Math.max(J?.podium??0,K.podium),K.deep,`lot ${A.id}`);u.push({lot:{...A,polygon:U,front:A.front?a(A.front):void 0,balcony_at:A.balcony_at?a(A.balcony_at):void 0,...At>0?{podium:At}:{},...Ot>0?{deep:Ot}:{}},groundY:ot,shade:e.wall_shade?.[A.id],cx:B.cx,cz:B.cz,r:Math.max(...U.map(dt=>Math.hypot(dt[0]-B.cx,dt[1]-B.cz)))})}const g=(A,U,B)=>{const J=u[A];return ir(J.lot,J.groundY,J.shade,Ge(J.lot.seed??1),{detail:U,eaves:B})},p=o.uniforms??ho(),c=new fo;c.name="street-scene";const v=new Uint8Array(Math.max(1,u.length)),b=new ws(v,v.length,1,Ms,Ha);b.magFilter=b.minFilter=ks,b.needsUpdate=!0,p.uNearFlags.value=b;const z=new ws(Float32Array.from(u.length?u.map(A=>A.groundY):[0]),Math.max(1,u.length),1,Ms,ja);z.magFilter=z.minFilter=ks,z.needsUpdate=!0,p.uGroundY.value=z;let k=0,E=0,O=0;const V=[],S=new Ua,T=new Ba,C=new oo,st=(A,U=!0,B=!1,J=!0)=>{C.multiplyMatrices(A,c.matrixWorld),S.setFromProjectionMatrix(C);for(const K of[...V,...ft,...X])T.copy(K.geometry.boundingSphere),T.radius+=5,K.visible=[0,1,2,3].every(At=>S.planes[At].distanceToPoint(T.center)>=-T.radius);for(const K of[...V,...ft])K.geometry.userData.shown===0&&(K.visible=!1);if(!U&&!B)for(const K of X)K.visible=!1;if(U)for(const K of X)K.userData.edge&&(K.visible=!1);const ot=X.filter(K=>K.visible).length;if(B&&!U&&ot>qr){if(!tt&&gt.length&&(tt=new to(cn(gt),at),tt.frustumCulled=!1,tt.name="far-roofs-all",c.add(tt)),tt){for(const K of X)K.visible=!1;tt.visible=!0}}else tt&&(tt.visible=!1);if(U||!J)for(const K of ft)K.visible=!1;_t&&(_t.visible=!U&&J)},W={mesh:null,all:null,hids:null,total:0},H=Wo(p,{hideNear:!0}),at=Wo(p),ft=[];let _t=null,Tt=0,Ft=[];if(u.length){const A=[];for(let dt=0;dt<u.length;dt++)A.push(g(dt,0,!1)),yield;Ft=A.map(dt=>({bush:[...dt.pieces.bushA,...dt.pieces.bushB],smallTree:dt.pieces.smallTree}));const U=new Map,B=new Map;u.forEach((dt,lt)=>{const ht=!!dt.lot.back,Mt=ht?$n:Wr,bt=ht?B:U,pt=`${Math.floor(dt.cx/Mt)},${Math.floor(dt.cz/Mt)}`;bt.has(pt)||bt.set(pt,[]),bt.get(pt).push(lt)});for(const[dt,lt,ht]of[[U,V,"houses"],[B,ft,"back-houses"]])for(const[Mt,bt]of dt){const pt=cn(bt.map(oe=>A[oe]),bt);pt.computeBoundingSphere();const $t=new Uint32Array(bt.length+1);bt.forEach((oe,re)=>{$t[re+1]=$t[re]+A[oe].triangles*3}),pt.userData.ids=bt,pt.userData.starts=$t,k+=pt.userData.triangles;const Gt=new to(pt,H);Gt.frustumCulled=!1,Gt.name=lt.length||ht!=="houses"?`${ht}-${Mt}`:"houses",c.add(Gt),lt.push(Gt),yield}O=k*3*Js;const J=dt=>{const lt=ta(dt.map(bt=>A[bt])),ht=new Uint16Array(lt.length/7);let Mt=0;for(const bt of dt)for(let pt=0;pt<A[bt].edges.length;pt++)ht[Mt++]=bt;return{segs:lt,hids:ht}},ot=u.map((dt,lt)=>lt),K=J(ot.filter(dt=>!u[dt].lot.back));yield;const At=J(ot.filter(dt=>u[dt].lot.back));yield,E=K.segs.length/7,W.all=K.segs.slice(),W.hids=K.hids.slice(),W.total=E;const Ot=Lo(K.segs,p,{hids:K.hids});yield,W.mesh=Ot,Ot.name="ink",c.add(Ot),At.segs.length&&(Tt=At.segs.length/7,_t=Lo(At.segs,p,{hids:At.hids}),_t.name="ink-back",c.add(_t))}let Pt=0;const X=[];let gt=[],tt=null;if(u.length&&o.groundFar){const A=s,U=h;let B=1/0,J=1/0,ot=-1/0,K=-1/0;for(const pt of u)B=Math.min(B,pt.cx),J=Math.min(J,pt.cz),ot=Math.max(ot,pt.cx),K=Math.max(K,pt.cz);const At=[B-Go,J-Go,ot+Go,K+Go],Ot=o.water?ea(o.water,a,At):null;yield;const dt=e.roads?.coordinates?.length?ea({features:[{properties:{kind:"river"},geometry:e.roads}]},a,At,3):null,lt=Ot&&dt?(pt,$t)=>Ot(pt,$t)||dt(pt,$t):Ot??dt;yield;const ht=e.origin?Fa(e):null;yield;const Mt=yield*_r(u.map(pt=>[pt.cx,pt.cz]),(pt,$t)=>{const Gt=o.groundFar(r+pt/A,i-$t/U);return Gt===null||!(Gt>.5)?null:Gt-l},{keepOut:lt,field:ht,lowY:f?(pt,$t)=>{const Gt=f(r+pt/A,i-$t/U);return Number.isFinite(Gt)?Gt-l:null}:null});gt=Mt;const bt=new Map;for(const pt of Mt){const $t=`${pt.d<Nr?"edge-":""}${Math.floor(pt.cx/$n)},${Math.floor(pt.cz/$n)}`;bt.has($t)||bt.set($t,[]),bt.get($t).push(pt)}for(const[pt,$t]of bt){const Gt=cn($t);Gt.computeBoundingSphere(),Pt+=Gt.userData.triangles;const oe=new to(Gt,at);oe.frustumCulled=!1,oe.name=`far-roofs-${pt}`,c.add(oe),oe.userData.edge=pt.startsWith("edge-"),X.push(oe),yield}}const Wt=20,Ut=Math.cos(20*Math.PI/180),ut=.42,L={eye:null,forward:null,on:!1},D=(A,U)=>{if(v[A])return!1;if(!U)return!0;const B=u[A],J=B.cx-U.eye[0],ot=B.cz-U.eye[1],K=J*U.forward[0]+ot*U.forward[1],At=Math.hypot(J,ot);return K+B.r<-Wt?!1:!(At>80&&K+B.r+Wt<(At-B.r-Wt)*ut)},nt=new Uint8Array(u.length),xt=new Uint8Array(u.length);let Ht=!1;const wt=A=>{L.eye=A?.eye??null,L.forward=A?.forward??null,L.on=!0,xt.set(nt);for(let J=0;J<u.length;J++)nt[J]=D(J,A)?1:0;const U=!Ht;Ht=!0;let B=U;for(const J of[...V,...ft]){const ot=J.geometry,{ids:K,starts:At}=ot.userData;if(!K||!U&&ot.index&&!K.some(ht=>nt[ht]!==xt[ht]))continue;B=!0;let Ot=ot.index;Ot||(Ot=new Ct(new Uint32Array(At[K.length]),1),ot.setIndex(Ot));const dt=Ot.array;let lt=0;for(let ht=0;ht<K.length;ht++)if(nt[K[ht]])for(let Mt=At[ht];Mt<At[ht+1];Mt++)dt[lt++]=Mt;ot.setDrawRange(0,lt),ot.userData.shown=lt/3,Ot.needsUpdate=!0}if(W.mesh&&B){const J=W.mesh.geometry,ot=W.all,K=W.hids,At=J.getAttribute("aStart").data,Ot=At.array,dt=J.getAttribute("aHid").array;let lt=0;for(let ht=0;ht<W.total;ht++)if(nt[K[ht]]){for(let Mt=0;Mt<7;Mt++)Ot[lt*7+Mt]=ot[ht*7+Mt];dt[lt++]=K[ht]}J.instanceCount=lt,At.needsUpdate=!0,J.getAttribute("aHid").needsUpdate=!0,W.shown=lt}},It=A=>{if(!A){(!L.on||L.eye)&&wt(null);return}const U=L.eye,B=L.forward;(!U||Math.hypot(A.eye[0]-U[0],A.eye[1]-U[1])>=Wt||A.forward[0]*B[0]+A.forward[1]*B[1]<Ut)&&wt(A)},Y={eave:Mo(L0(),at,"roof.eave.unit",2048),imbrex:Mo(W0(),at,"roof.imbrex",1024),antefix:Mo(N0(),at,"roof.antefix",256),box:Mo($0(),at,"box",2048)},jt=new Map;for(const[A,U,B]of Ea()){for(;!o.plants?.has(A)&&o.plantsPending?.();)yield"wait";if(o.plants?.has(A)){jt.set(A,o.plants.get(A));continue}jt.set(A,as(U,B)),yield}const Xt=yr(p),Lt=(A,U)=>{const B=Mo(A,Xt,U,64);return B.object.renderOrder=1,B};Y.bushA=Lt(jt.get("bush-0"),"bush-a"),Y.bushB=Lt(jt.get("bush-1"),"bush-b"),Y.smallTree=Lt(jt.get("small-tree"),"small-tree");for(const A of Object.values(Y))c.add(A.object);const Et={bush:Lt(jt.get("bush-far"),"bush-far"),smallTree:Lt(jt.get("small-tree-far"),"small-tree-far")};for(const A of Object.values(Et))c.add(A.object);const Me=(A=null)=>{const U=Ft.filter((B,J)=>{if(v[J])return!1;const ot=u[J].cx-(A?.eye[0]??0),K=u[J].cz-(A?.eye[1]??0);return!A||ot*A.forward[0]+K*A.forward[1]>-40&&Math.hypot(ot,K)<Hn});for(const B of Object.keys(Et))Et[B].fill(U.map(J=>J[B]))};Me();const ye=o.kit??null,ze=["amphora","dolium","bowl"],fe={};let ee=!1;const me={r:1,g:1,b:1},ge=(A=null)=>{if(!ee)return;const U=Object.fromEntries(Object.keys(fe).map(B=>[B,[]]));qt.forEach((B,J)=>{if(A){const bt=B.x-A.eye[0],pt=B.z-A.eye[1],$t=bt*A.forward[0]+pt*A.forward[1],Gt=Math.hypot(bt,pt);if($t<-40||Gt>$r||Gt>Xs&&$t<Gt*Dr)return}if(A&&!B.set&&J%3!==0&&Math.hypot(B.x-A.eye[0],B.z-A.eye[1])>Hn)return;const ot=B.species==="cypress"?"cypress":"pine",K=A?Math.hypot(B.x-A.eye[0],B.z-A.eye[1],p.uEye.value.y-B.y)*15/(B.height_m||10):1/0,At=K<Xs?0:K<Or||A&&B.set&&K<Hn?1:2,Ot=`${ot}-${J%ss[ot][At]}-${At}`,dt=Math.max(1,B.height_m||10),lt=J*2.399963,ht=Math.cos(lt)*dt,Mt=Math.sin(lt)*dt;so(U[Ot],[B.x,B.y,B.z],[ht,0,Mt],[0,dt,0],[-Mt,0,ht],me)});for(const B of Object.keys(U))fe[B].fill([U[B]])},Ae=()=>{if(ee||!ye?.ready)return!1;for(const A of ze){const U=ye.get(A,2)??ye.get(A,1);U&&(Y[A]=Mo(U,at,`kit.${A}`,128),c.add(Y[A].object))}for(const A of["pine","cypress"])for(const[U,B]of ss[A].entries())for(let J=0;J<B;J++){const ot=`${A}-${J}-${U}`;fe[ot]=Lt(jt.get(ot),ot),c.add(fe[ot].object)}for(const A of he)c.remove(A),A.geometry.dispose();return he.length=0,ee=!0,ge(),!0},Re=new Map,ct={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null},Nt=()=>{ct.mesh&&(c.remove(ct.mesh),ct.mesh.geometry.dispose(),ct.mesh=null),ct.ink&&(c.remove(ct.ink),ct.ink.geometry.dispose(),ct.ink.material.dispose(),ct.ink=null);for(const A of Object.values(Y))A.fill([]);v.fill(0),b.needsUpdate=!0,Object.assign(ct,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null})},w=(A,U,B)=>{const J=[];return u.forEach((ot,K)=>{if(Math.hypot(ot.cx-B[0],ot.cz-B[1])>Pr)return;const Ot=ot.cx-A[0],dt=ot.cz-A[1];J.push([K,Math.hypot(Ot,dt)<=Rr&&Ot*U[0]+dt*U[1]>-15])}),J},N=(A,U)=>{const B=`${A}:${U?1:0}`;let J=Re.get(B);return J||(J=g(A,1,U),Re.set(B,J),Re.size>Lr&&Re.delete(Re.keys().next().value)),J},Q=({eye:A,forward:U,ahead:B=Io},J=1/0)=>{if(!u.length)return!0;const ot=[A[0]+U[0]*Math.min(B,Io),A[1]+U[1]*Math.min(B,Io)];for(const[K,At]of w(A,U,ot))if(!Re.has(`${K}:${At?1:0}`)){if(performance.now()>J)return!1;N(K,At)}return!0},yt=({eye:A,forward:U,ahead:B=Io,enabled:J=!0,budget:ot=1/0})=>{const K=Ae();if(!J||!u.length)return ct.focus&&(Nt(),ge(),Me()),It(null),!1;K&&(ct.focus=null);const At=[A[0]+U[0]*Math.min(B,Io),A[1]+U[1]*Math.min(B,Io)];if(ct.focus&&Math.hypot(At[0]-ct.focus[0],At[1]-ct.focus[1])<Cr){It({eye:A,forward:U});const ht=p.uEye.value;return ct.faceEye&&Math.hypot(ht.x-ct.faceEye[0],ht.y-ct.faceEye[1],ht.z-ct.faceEye[2])>=Ia&&zt(),!1}const Ot=w(A,U,At);if(ot<1/0){const ht=performance.now()+ot;for(const[Mt,bt]of Ot)if(!Re.has(`${Mt}:${bt?1:0}`)){if(performance.now()>ht)return It({eye:A,forward:U}),c.userData.nearPending=!0,!1;N(Mt,bt)}}c.userData.nearPending=!1,Nt(),ct.focus=At;const dt=[];for(const[ht,Mt]of Ot){const bt=N(ht,Mt);dt.push(bt),v[ht]=255,ct.windows+=bt.windows,ct.shutters+=bt.shutters,ct.balconies+=bt.features.includes("balcony")?1:0}if(b.needsUpdate=!0,wt({eye:A,forward:U}),ct.houses=dt.length,ge({eye:A,forward:U}),Me({eye:A,forward:U}),!dt.length)return!0;const lt=cn(dt);return ct.triangles=lt.userData.triangles,ct.mesh=new to(lt,at),ct.mesh.frustumCulled=!1,ct.mesh.name="houses-near",c.add(ct.mesh),ct.list=dt,ct.ink=Lo([],p),ct.ink.name="ink-near",c.add(ct.ink),zt(),!0};function zt(){const A=p.uEye.value,U=[A.x,A.y,A.z];ct.faceEye=U;const B=ct.list.map(ot=>Br(ot,U)),J=ta(B);ct.edges=J.length/7,ct.ink&&(ct.ink.geometry.dispose(),ct.ink.geometry=_a(J));for(const ot of Object.keys(Y))Y[ot].fill(B.map(K=>K.pieces[ot]??[]))}const ae=new Map,Qt=40;u.forEach((A,U)=>{const B=A.lot.polygon.map(ot=>ot[0]),J=A.lot.polygon.map(ot=>ot[1]);for(let ot=Math.floor(Math.min(...B)/Qt);ot<=Math.floor(Math.max(...B)/Qt);ot++)for(let K=Math.floor(Math.min(...J)/Qt);K<=Math.floor(Math.max(...J)/Qt);K++){const At=`${ot},${K}`;ae.has(At)||ae.set(At,[]),ae.get(At).push(U)}});const Ce=(A,U,B)=>{for(const J of[Math.floor((A-B)/Qt),Math.floor((A+B)/Qt)])for(const ot of[Math.floor((U-B)/Qt),Math.floor((U+B)/Qt)])for(const K of ae.get(`${J},${ot}`)??[]){const At=u[K].lot.polygon;let Ot=!1,dt=1/0;for(let lt=0,ht=At.length-1;lt<At.length;ht=lt++){const[Mt,bt]=At[lt],[pt,$t]=At[ht];bt>U!=$t>U&&A<(pt-Mt)*(U-bt)/($t-bt)+Mt&&(Ot=!Ot);const Gt=pt-Mt,oe=$t-bt,re=Math.max(0,Math.min(1,((A-Mt)*Gt+(U-bt)*oe)/(Gt*Gt+oe*oe||1)));dt=Math.min(dt,Math.hypot(A-Mt-re*Gt,U-bt-re*oe))}if(Ot||dt<B)return!0}return!1},qt=[];for(const A of e.trees??[]){const[U,B]=a([A.lng,A.lat]),J={x:U,z:B,y:t(A.lng,A.lat)-l,species:A.species,height_m:A.height_m,variant:A.variant,set:!!A.set};(J.set||!Ce(J.x,J.z,(J.height_m||10)*(J.species==="cypress"?.08:.2)))&&qt.push(J),qt.length%16===0&&(yield)}const{meshes:he,triangles:Je}=pr(qt,p);for(const A of he)c.add(A);const ao=()=>ee?Object.values(fe).reduce((A,U)=>A+U.triangles(),0):Je,uo=()=>[...V,...ft].reduce((A,U)=>A+(U.visible?U.geometry.userData.shown??U.geometry.userData.triangles:0),0),te=()=>tt?[...X,tt]:X,Ne=()=>te().reduce((A,U)=>A+(U.visible?U.geometry.userData.triangles:0),0),So=()=>{const A=Object.fromEntries(Object.entries(Y).map(([K,At])=>[K,At.count])),U=[...Object.values(Y),...Object.values(Et)].reduce((K,At)=>K+At.triangles(),0),B=[...Object.values(Y),...Object.values(Et)].filter(K=>K.count>0).length,J=ao(),ot=ee?Object.values(fe).filter(K=>K.count>0).length:he.length;return{houses:u.length,nearHouses:ct.houses,triangles:uo()+Ne()+ct.triangles+U+J+((W.shown??E)+(_t?.visible?Tt:0)+ct.edges)*2,ringTriangles:Pt,ringShown:Ne(),ringTiles:X.length,ringTilesShown:te().filter(K=>K.visible).length,farTriangles:k,farShown:uo(),tiles:V.length+ft.length,tilesShown:[...V,...ft].filter(K=>K.visible).length,nearTriangles:ct.triangles,pieceTriangles:U,treeTriangles:J,trees:Object.fromEntries(Object.entries(fe).map(([K,At])=>[K,At.count])),inkEdges:(W.shown??E)+(_t?.visible?Tt:0)+ct.edges,pieces:A,windows:ct.windows,shutters:ct.shutters,balconies:ct.balconies,drawCalls:[...V,...ft].filter(K=>K.visible).length+te().filter(K=>K.visible).length+(u.length?1:0)+(_t?.visible?1:0)+(ct.mesh?2:0)+B+ot,vertexBytes:O+ct.triangles*3*Js}};return c.userData={uniforms:p,stats:So,baseElevation:l,origin:e.origin,local:a,updateNear:yt,nearPending:!1,prepareNear:Q,cull:st,grounds:()=>({lots:u.map(A=>({id:A.lot.id,polygon:A.lot.polygon,y:A.groundY,foot:A.groundY-cs-(A.lot.podium??0),deep:A.lot.deep??0,hall:!!A.lot.hall,court:!!A.lot.court})),trees:qt.map(A=>({x:A.x,z:A.z,y:A.y})),far:gt.map(A=>({cx:A.cx,cz:A.cz,y:A.g,foot:A.foot,deep:A.deep,corners:A.corners}))}),dispose(){Nt();for(const A of[...Object.values(Y),...Object.values(Et)])A.dispose();for(const A of Object.values(fe))A.dispose();b.dispose(),z.dispose(),c.traverse(A=>{A.geometry?.dispose?.(),A.material?.dispose?.()})}},c}const eo=e=>typeof e=="string"?e:`#${e.getHexString()}`,zo=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)];function Qr(e=512,t=20){let o=20261220;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=e/t,s=new Float32Array(t*t),h=new Float32Array(t*t),a=new Float32Array(t*t),l=new Float32Array(t*t);for(let g=0;g<t;g++)for(let p=0;p<t;p++){const c=g*t+p;s[c]=(p+.5+(r()-.5)*.9)*i,h[c]=(g+.5+(r()-.5)*.9)*i,a[c]=.94+r()*.06,l[c]=r()}const m=zo(vn),d=zo(Ze),f=Math.SQRT1_2,y=Math.SQRT1_2,u=new Uint8Array(e*e*4);for(let g=0;g<e;g++)for(let p=0;p<e;p++){const c=Math.floor(p/i),v=Math.floor(g/i);let b=1e9,z=1e9,k=0,E=0,O=0;for(let ft=-1;ft<=1;ft++)for(let _t=-1;_t<=1;_t++){const Tt=(c+_t+t)%t,Ft=(v+ft+t)%t,Pt=Ft*t+Tt,X=s[Pt]+(c+_t-Tt)*i,gt=h[Pt]+(v+ft-Ft)*i,tt=Math.hypot(p+.5-X,g+.5-gt);tt<b?(z=b,b=tt,k=Pt,E=X,O=gt):tt<z&&(z=tt)}const V=(z-b)*.5,S=Math.max(0,1-V/.8)*.36,T=Math.max(0,1-V/5),C=((p+.5-E)*f+(g+.5-O)*y)/(b||1),st=T*(C>0?-.06*C:-.03*C),W=a[k]*(1+st),H=l[k]<.45?[1,.975,.935]:l[k]>.85?[.965,.965,.96]:[.995,.985,.965],at=(g*e+p)*4;for(let ft=0;ft<3;ft++)u[at+ft]=Math.max(0,Math.min(255,Math.round(m[ft]*W*H[ft]*(1-S)+d[ft]*S)));u[at+3]=255}return{width:e,height:e,data:u}}function Zr(e=256,t=4){let o=9071;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=zo(To),s=zo(Ma),h=zo(Qn),a=zo(Ze),l=e/t,m=Array.from({length:t*t},()=>({dir:r()<.5,tone:r(),pitch:5+Math.floor(r()*3)})),d=new Uint8Array(e*e*4);for(let f=0;f<e;f++)for(let y=0;y<e;y++){const u=Math.floor(y/l),g=Math.floor(f/l),p=m[g*t+u],c=y-u*l,v=f-g*l,b=Math.min(c,v,l-1-c,l-1-v);let z;if(b<2)z=h;else{const O=(p.dir?c:v)%p.pitch<1?.35:0;z=i.map((S,T)=>S+(s[T]-S)*(.25+.6*p.tone)).map((S,T)=>S*(1-O)+a[T]*O*.25+S*O*.75)}const k=(f*e+y)*4;for(let E=0;E<3;E++)d[k+E]=Math.max(0,Math.min(255,Math.round(z[E])));d[k+3]=255}return{width:e,height:e,data:d}}const oa=e=>({type:"Feature",properties:{},geometry:e});function Xr(e){if(typeof document>"u")return null;const t=Fa(e),{w:o,h:r,cell:i,x0:s,z0:h,dist:a}=t,l=(y,u,g)=>{let p=Math.imul(y|0,374761393)+Math.imul(u|0,668265263)+Math.imul(g,2147483647)|0;return p=Math.imul(p^p>>>13,1274126177),((p^p>>>16)>>>0)/4294967296},m=(y,u,g)=>{const p=Math.floor(y),c=Math.floor(u);let v=y-p,b=u-c;v=v*v*(3-2*v),b=b*b*(3-2*b);const z=l(p,c,g),k=l(p+1,c,g),E=l(p,c+1,g),O=l(p+1,c+1,g);return z+(k-z)*v+(E-z)*b+(z-k-E+O)*v*b},d=(y,u,g)=>{const p=Math.max(0,Math.min(1,(g-y)/(u-y)));return p*p*(3-2*p)},f=[];for(const[y,u,g]of[[xa,.76,750],[eo(Qo[0]),.46,420]]){const p=document.createElement("canvas");p.width=o,p.height=r;const c=p.getContext("2d");if(!c)return null;const v=c.createImageData(o,r),[b,z,k]=zo(y);for(let V=0;V<r;V++)for(let S=0;S<o;S++){const T=s+(S+.5)*i,C=h+(V+.5)*i,st=1+.35*(m(T/420,C/420,3)-.5)+.15*(m(T/140,C/140,4)-.5),W=1-d(-30,g*st,a[V*o+S]),H=(V*o+S)*4;v.data[H]=b,v.data[H+1]=z,v.data[H+2]=k,v.data[H+3]=Math.round(255*u*Math.pow(W,1.3))}c.putImageData(v,0,0);const E=s+o*i,O=h+r*i;f.push({url:p.toDataURL("image/png"),corners:[t.toLngLat(s,h),t.toLngLat(E,h),t.toLngLat(E,O),t.toLngLat(s,O)]})}return f}function Jr(e,t,o,r={}){const i=[],s=o&&e.getLayer(o)?o:void 0,h=(c,v)=>{if(!t[c])return;const b=`m0-${c}`;e.getSource(b)||e.addSource(b,{type:"geojson",data:oa(t[c])});for(const z of[].concat(v)){const k=`${b}-${z.type}`;e.addLayer({id:k,source:b,minzoom:12.8,...z},s),i.push(k)}},a=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c],l=e.getStyle().layers.find(c=>c.type==="hillshade")?.id,m=t.origin?Xr(t):null;if(m){const[c,v]=m;for(const[b,z,k]of[["paper",c,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",v,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!z)continue;const E=`m0-${b}`;e.getSource(E)||e.addSource(E,{type:"image",url:z.url,coordinates:z.corners}),e.addLayer({id:`${E}-fill`,source:E,type:"raster",minzoom:12.5,paint:{"raster-opacity":k,"raster-fade-duration":0,"raster-resampling":"linear"}},l||s),i.push(`${E}-fill`)}}const d=c=>["interpolate",["linear"],["zoom"],12.8,0,14,c*.2,15.8,c];h("yards",{type:"fill",paint:{"fill-color":Qn,"fill-opacity":d(.85),"fill-antialias":!1}});const f=c=>({type:"line",paint:{"line-color":To,"line-opacity":d(c),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});h("yard_gardens",[{type:"fill",paint:{"fill-color":To,"fill-opacity":d(.5),"fill-antialias":!1}},f(.3)]);try{t.yard_gardens&&!e.hasImage("m0-beds")&&e.addImage("m0-beds",Zr(),{pixelRatio:2}),e.getSource("m0-yard_gardens")&&(e.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},s),i.push("m0-yard_gardens-beds"))}catch{}if(t.edge_fade?.length&&!e.getSource("m0-edge-fade")){e.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:t.edge_fade.map(c=>({type:"Feature",properties:{key:c.key,fade:c.fade},geometry:c.geometry}))}});for(const[c,v,b]of[["yards",Qn,.85],["yard_gardens",To,.6]]){const z=`m0-edge-fade-${c}`;e.addLayer({id:z,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],c],paint:{"fill-color":v,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",b*.2,["get","fade"]],15.8,["*",b,["get","fade"]]]}},s),i.push(z)}}if(h("street",{type:"fill",paint:{"fill-color":eo(vn),"fill-opacity":a(.96)}}),h("gardens",[{type:"fill",paint:{"fill-color":To,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},f(.3)]),e.getSource("m0-gardens"))for(const[c,v]of[["m0-gardens-wall",{"line-color":eo(Vo[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":Ze,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])e.addLayer({id:c,source:"m0-gardens",type:"line",minzoom:14.5,paint:v},s),i.push(c);if(h("rough",[{type:"fill",paint:{"fill-color":To,"fill-opacity":d(.85),"fill-antialias":!1}},f(.3)]),t.roads){const c=v=>["interpolate",["exponential",2],["zoom"],12.8,v*.122,19,v*9];h("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Ze,"line-opacity":a(.22),"line-width":c(7.2),"line-blur":.4}}]),e.getSource("m0-roads")&&(e.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":eo(Rs),"line-opacity":a(.9),"line-width":c(6),"line-blur":.3}},s),i.push("m0-roads-dust"))}h("squares",[{type:"fill",paint:{"fill-color":eo(vn),"fill-opacity":a(.96)}},{type:"line",paint:{"line-color":Ze,"line-opacity":a(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),h("worn",{type:"fill",paint:{"fill-color":eo(Ps),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),t.sidewalk||h("dirt",{type:"fill",paint:{"fill-color":eo(Rs),"fill-opacity":a(.45)}});try{e.hasImage("m0-paving")||e.addImage("m0-paving",Qr(),{pixelRatio:2});const c=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const v of["street","squares"])e.getSource(`m0-${v}`)&&(e.addLayer({id:`m0-${v}-stones`,source:`m0-${v}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":c}},s),i.push(`m0-${v}-stones`))}catch{}h("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":eo(Ps),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),h("carriageway",[{type:"line",minzoom:15,paint:{"line-color":Ze,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const y=t.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(y==="m0-kerb"&&!e.getSource("m0-kerb")&&e.addSource("m0-kerb",{type:"geojson",data:oa(t.kerb)}),e.getSource(y)){const c=v=>["interpolate",["exponential",2],["zoom"],15,v*.5624,22,v*72];e.addLayer({id:"m0-kerb-joints",source:y,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":Ze,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":c(.95),...y==="m0-kerb"?{}:{"line-offset":c(-.5)},"line-dasharray":[.12,1.6]}},s),i.push("m0-kerb-joints")}const u={type:"line",paint:{"line-color":eo(Cs),"line-opacity":a(.26),"line-width":2,"line-blur":2}};h("shadows",[{type:"fill",paint:{"fill-color":eo(Cs),"fill-opacity":a(.38),"fill-antialias":!1}},...t.shadow_edge?[]:[u]]),h("shadow_edge",u),e.getSource("m0-lots")||e.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(t.lots??[]).map(c=>({type:"Feature",properties:{id:c.id},geometry:{type:"Polygon",coordinates:[[...c.polygon,c.polygon[0]]]}}))}});const g=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c,15.2,c,16.2,0];e.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":Qo[0],"fill-opacity":g(.55),"fill-antialias":!1}},s),e.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":Ze,"line-opacity":g(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},s),i.push("m0-lots-fill","m0-lots-ink"),t.street&&(e.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":Ze,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},s),i.push("m0-street-ink"));let p=!1;return r.show&&r.referenceUrl&&fetch(r.referenceUrl).then(c=>c.ok?c.json():null).then(c=>{if(p||!c?.image||c.corners?.length!==4||e.getSource("m0-reference"))return;e.addSource("m0-reference",{type:"image",url:c.image,coordinates:c.corners});const v=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(b=>e.getLayer(b))??s;e.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},v),i.push("m0-reference-raster")}).catch(()=>{}),()=>{p=!0;for(const c of i)e.getLayer(c)&&e.removeLayer(c);for(const c of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])e.getSource(`m0-${c}`)&&e.removeSource(`m0-${c}`)}}const hn=(e,t)=>(e+180)/360*t,un=(e,t)=>(1-Math.asinh(Math.tan(e*Math.PI/180))/Math.PI)/2*t;let yo=null,jn=!1,Yr=1;const jo=new Map,ti=(e,t)=>{if(!yo&&!jn)try{yo=new Worker(new URL("/build/assets/dem-worker-C755rLOv.js",import.meta.url),{type:"module"}),yo.onmessage=({data:r})=>{const i=jo.get(r.id);i&&(jo.delete(r.id),r.error?i.reject(new Error(r.error)):i.resolve({h:r.h,size:r.size,dropped:r.dropped}))},yo.onerror=r=>{jn=!0,yo=null;for(const i of jo.values())i.reject(r instanceof Error?r:new Error("dem worker failed"));jo.clear()}}catch{jn=!0,yo=null}if(!yo)return null;const o=Yr++;return new Promise((r,i)=>{jo.set(o,{resolve:r,reject:i}),yo.postMessage({id:o,bytes:e,...t},[e])})};async function ei(e,t={}){if(typeof Worker<"u"){const i=e.slice(0),s=ti(i,t);if(s)try{return await s}catch{}}const[{decodeTerrarium:o},{default:r}]=await Promise.all([Ss(()=>import("./terrarium-decode-DWDIj_3B.js"),[]),Ss(()=>import("./webp_dec-CsSnlxvL.js"),[])]);return o(e,{...t,wasm:r})}const Uo=new Map,oi=256,ni=(e,t,o,r,i,s)=>{const h=`${t}|${o}/${r}/${i}`;let a=Uo.get(h);if(!a){const l=()=>e.getZxy(o,r,i).then(m=>m?.data?s(m.data,{z:o,y:i}):null);a=l().catch(l).catch(()=>null),Uo.set(h,a),Uo.size>oi&&Uo.delete(Uo.keys().next().value)}return a};async function si(e,t,o,r,i,s){const h=2**o,[a,l]=[Math.floor(hn(t[0],h)),Math.floor(hn(t[2],h))],[m,d]=[Math.floor(un(t[3],h)),Math.floor(un(t[1],h))],f=new Map,y=[];for(let v=a;v<=l;v++)for(let b=m;b<=d;b++)y.push(ni(e,r,o,v,b,i).then(z=>{z&&(f.set(`${v}/${b}`,z),z.dropped&&s(o,v,b,z.dropped))}));await Promise.all(y);const u=(v,b)=>{const z=Math.floor(v),k=Math.floor(b),E=f.get(`${z}/${k}`);if(!E)return null;const O=Math.min(E.size-1,Math.max(0,Math.floor((v-z)*E.size))),V=Math.min(E.size-1,Math.max(0,Math.floor((b-k)*E.size))),S=E.h[V*E.size+O];return Number.isNaN(S)?null:S},g=f.values().next().value?.size||256,p=(v,b)=>{const z=Math.floor(hn(v,h)*g-.5),k=Math.floor(un(b,h)*g-.5),E=Math.floor(z/g),O=Math.floor(k/g),V=z-E*g,S=k-O*g,T=f.get(`${E}/${O}`);if(T&&T.size===g&&V>=1&&S>=1&&V<=g-3&&S<=g-3){let st=1/0;for(let W=S-1;W<=S+2;W++)for(let H=V-1,at=W*g;H<=V+2;H++){const ft=T.h[at+H];ft<st&&(st=ft)}return st===1/0?null:st}let C=null;for(let st=-1;st<=2;st++)for(let W=-1;W<=2;W++){const H=u((z+W+.5)/g,(k+st+.5)/g);H!==null&&(C===null||H<C)&&(C=H)}return C},c=(v,b)=>{const z=hn(v,h)*g-.5,k=un(b,h)*g-.5,E=z-Math.floor(z),O=k-Math.floor(k),V=(W,H)=>u((Math.floor(z)+W+.5)/g,(Math.floor(k)+H+.5)/g),S=V(0,0),T=V(1,0),C=V(0,1),st=V(1,1);return S===null||T===null||C===null||st===null?S??T??C??st:(S*(1-E)+T*E)*(1-O)+(C*(1-E)+st*E)*O};return c.lowest=p,c}async function ai(e,t,o=14,r=8,{source:i=null,decode:s=ei}={}){const h=new Ja(i??e),a=[];for(let g=o;g>=Math.max(0,o-r);g--)a.push(g);let l=0;const m=(g,p,c,v)=>{l||console.warn(`[dem-sampler] ${v} impossible heights dropped in tile ${g}/${p}/${c} (and any more below)`),l+=v},d=typeof e=="string"?e:i?.getKey?.()??"dem",f=await Promise.all(a.map(g=>si(h,t,g,d,s,m))),y=f[0],u=(g,p)=>y(g,p);return u.low=(g,p)=>{let c=null;for(const v of f){const b=v.lowest(g,p);b!==null&&(c===null||b<c)&&(c=b)}return c},u.dropped=()=>l,u}const ri=`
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
}`,ii=`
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
}`;function li(e=96){const t=[],o=[],r=[],i=[];for(const l of[0,.5,1]){const m=t.length/3;for(let d=0;d<=e;d++){const f=-1+2*d/e;t.push(f,0,0,f,0,0),o.push(0,1),r.push(l,l)}for(let d=0;d<e;d++){const f=m+d*2;i.push(f,f+2,f+1,f+1,f+2,f+3)}}const s=new Xe;s.setAttribute("position",new Ao(t,3)),s.setAttribute("aTop",new Ao(o,1)),s.setAttribute("aLayer",new Ao(r,1)),s.setIndex(i);const h={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new Po(.59,1/3)},uShow:{value:1},uNear:{value:new St(r0)},uFar:{value:new St(i0)},uFoot:{value:new St(Mn)},uInk:{value:new St(Ze)}},a=new to(s,new No({uniforms:h,vertexShader:ri,fragmentShader:ii,transparent:!0,depthTest:!0,depthWrite:!1,side:Yo}));return a.frustumCulled=!1,a.renderOrder=-10,a.name="horizon-hills",a.userData.uniforms=h,a}const ci=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,fi=`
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
}`;function hi(){const e=new Xe;e.setAttribute("position",new Ao([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]);const t={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new Po(.59,1/3)},uShow:{value:1},uShade:{value:new St(l0)},uBlue:{value:new St(z0)},uPale:{value:new St(wa)},uWhite:{value:new St(A0)},uFar:{value:new St(Mn)},uLine:{value:new St(S0)}},o=new to(e,new No({uniforms:t,vertexShader:ci,fragmentShader:fi,transparent:!0,depthTest:!0,depthWrite:!1}));return o.frustumCulled=!1,o.renderOrder=-11,o.name="clouds",o.userData.uniforms=t,o}const ds=[0,10.5,22.3,33.9,48],Un=6,na=.17,Bn=.55;function Ko(e,t,o){const i=[0],s=d=>[t*Math.sin(d),e*Math.cos(d)];let h=s(0);for(let d=1;d<=4096;d++){const f=s(d/4096*Math.PI*2);i.push(i[d-1]+Math.hypot(f[0]-h[0],f[1]-h[1])),h=f}const a=i[4096],l=[];let m=0;for(let d=0;d<o;d++){const f=d/o*a;for(;i[m+1]<f;)m++;const y=(f-i[m])/(i[m+1]-i[m]||1);l.push(s((m+y)/4096*Math.PI*2))}return l}function ui(e=6.7,t=ds){const o=tn(Bt.stone),r=[],i=[0,0,1],s=[0,1,0],h=[0,-1,0],a=e/2,l=e*.62/2,m=.48,d=(u,g,p,c,v=0,b=1)=>o.quad([u,p,v],[g,p,v],[g,c,v],[u,c,v],i,b);for(let u=0;u<3;u++){const g=t[u],p=t[u+1],c=1.5,v=u===0?0:1.1,b=p-c,z=Math.min(g+v+(u===0?4.9:4.1),b-l-.7),k=g+v;v&&d(-a,a,g,k),d(-a,-l,k,z),d(l,a,k,z);const E=[];for(let S=0;S<=Un;S++){const T=Math.PI-S/Un*Math.PI;E.push([Math.cos(T)*l,z+Math.sin(T)*l])}for(let S=0;S<Un;S++){const[T,C]=[E[S],E[S+1]];o.quad([T[0],T[1],0],[C[0],C[1],0],[C[0],b,0],[T[0],b,0],i),o.quad([T[0],T[1],0],[C[0],C[1],0],[C[0],C[1],-1.5],[T[0],T[1],-1.5],[-(T[0]+C[0])/2,z-(T[1]+C[1])/2,0],Bn*.92),o.tri([T[0],T[1],-1.5],[C[0],C[1],-1.5],[0,z,-1.5],i,na),r.push([[T[0],T[1],.03],[C[0],C[1],.03],"arch"])}d(-a,-l,z,b),d(l,a,z,b),o.quad([-l,k,-1.5],[l,k,-1.5],[l,z,-1.5],[-l,z,-1.5],i,na),o.quad([-l,k,0],[-l,k,-1.5],[-l,z,-1.5],[-l,z,0],[1,0,0],Bn),o.quad([l,k,0],[l,k,-1.5],[l,z,-1.5],[l,z,0],[-1,0,0],Bn),o.quad([-l,k,0],[l,k,0],[l,k,-1.5],[-l,k,-1.5],s,1.02),r.push([[-l,k,.03],[-l,z,.03],"arch"],[[l,k,.03],[l,z,.03],"arch"]),v&&r.push([[-l,k,.03],[l,k,.03],"arch"]);for(const[S,T]of[[-l-.5,-l],[l,l+.5]])d(S,T,z-.3,z,.12,1.03);const O=.5;d(-a-m,-a+m,k,b-.6,O,1.03),o.quad([-a-m,k,0],[-a-m,k,O],[-a-m,b-.6,O],[-a-m,b-.6,0],[-1,0,0],.95),o.quad([-a+m,k,0],[-a+m,k,O],[-a+m,b-.6,O],[-a+m,b-.6,0],[1,0,0],.95),d(-a-m-.14,-a+m+.14,b-.6,b,O+.1,1.05),r.push([[-a-m,k,O],[-a-m,b-.6,O],"column"],[[-a+m,k,O],[-a+m,b-.6,O],"column"]);const V=.62;d(-a,a,b,p,V,1.04),o.quad([-a,b,0],[a,b,0],[a,b,V],[-a,b,V],h,.8),o.quad([-a,p,0],[a,p,0],[a,p,V],[-a,p,V],s,1.06),r.push([[-a,b,V],[a,b,V],"band"],[[-a,p,V],[a,p,V],"course"])}const f=t[3],y=t[4];return d(-a,a,f,y-1.4),d(-a-.42,-a+.42,f+1,y-1.4,.3,1.03),o.quad([-a-.42,f+1,0],[-a-.42,f+1,.3],[-a-.42,y-1.4,.3],[-a-.42,y-1.4,0],[-1,0,0],.95),o.quad([-a+.42,f+1,0],[-a+.42,f+1,.3],[-a+.42,y-1.4,.3],[-a+.42,y-1.4,0],[1,0,0],.95),r.push([[-a-.42,f+1,.3],[-a-.42,y-1.4,.3],"column"],[[-a+.42,f+1,.3],[-a+.42,y-1.4,.3],"column"]),d(-a,a,f,f+1,.3,1.03),o.quad([-a,f+1,0],[a,f+1,0],[a,f+1,.3],[-a,f+1,.3],s,1.06),r.push([[-a,f+1,.3],[a,f+1,.3],"band"]),d(-a,a,y-1.4,y,.7,1.05),o.quad([-a,y-1.4,0],[a,y-1.4,0],[a,y-1.4,.7],[-a,y-1.4,.7],h,.8),r.push([[-a,y-1.4,.7],[a,y-1.4,.7],"band"],[[-a,y,.7],[a,y,.7],"rim"]),{geometry:o.finish(),edges:r}}const dn={rim:Xn.landmark*1.5,course:Xn.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function di(e={},t=ho()){const o=(e.length_m??188)/2,r=(e.width_m??156)/2,i=e.height_m??48,s=e.bays??80,h=ds.map(X=>X*i/48),a=Ko(o,r,s),l=Math.hypot(a[1][0]-a[0][0],a[1][1]-a[0][1]),{geometry:m,edges:d}=ui(l,h),f=Wo(t),y=new St(Zo),u=new fo;u.name="amphitheatre";const g=[],p=[],c=[];for(let X=0;X<s;X++){const gt=a[X],tt=a[(X+1)%s],Wt=Math.hypot(tt[0]-gt[0],tt[1]-gt[1]),Ut=(tt[0]-gt[0])/Wt,ut=(tt[1]-gt[1])/Wt,L=[(gt[0]+tt[0])/2,(gt[1]+tt[1])/2];let D=[ut,-Ut];D[0]*L[0]+D[1]*L[1]<0&&(D=[-D[0],-D[1]]);const nt=[Ut,0,ut],xt=[D[0],0,D[1]],wt=nt[2]*xt[0]-nt[0]*xt[2]>0?-1:1,It=Wt/l*wt,Y={o:[L[0],0,L[1]],x:[nt[0]*It,0,nt[2]*It],z:xt};c.push(Y),so(g,Y.o,Y.x,[0,1,0],Y.z,y);for(const[jt,Xt,Lt]of d){const Et=ze=>[Y.o[0]+Y.x[0]*ze[0]+Y.z[0]*ze[2],ze[1],Y.o[2]+Y.x[2]*ze[0]+Y.z[2]*ze[2]],Me=Et(jt),ye=Et(Xt);p.push(Me[0],Me[1],Me[2],ye[0],ye[1],ye[2],dn[Lt]??1)}}const v=Mo(m,f,"arcade.bay",s);v.fill([g]),u.add(v.object);const b=[],z=[],k=[],E=[];let O=0;const V=new St(is),S=(X,gt,tt,Wt,Ut)=>{const ut=[gt[0]-X[0],gt[1]-X[1],gt[2]-X[2]],L=[tt[0]-X[0],tt[1]-X[1],tt[2]-X[2]];let D=[ut[1]*L[2]-ut[2]*L[1],ut[2]*L[0]-ut[0]*L[2],ut[0]*L[1]-ut[1]*L[0]];D[0]*Ut[0]+D[1]*Ut[1]+D[2]*Ut[2]<0&&([gt,tt]=[tt,gt],D=D.map(xt=>-xt));const nt=Math.hypot(...D)||1;for(const xt of[X,gt,tt])b.push(...xt),z.push(D[0]/nt,D[1]/nt,D[2]/nt),k.push(Wt.r,Wt.g,Wt.b),E.push(Math.max(0,xt[1]));O++},T=X=>y.clone().multiplyScalar(X),C=Math.min(o,r)*.69,st=1.5,W=[[0,i,null],[2.6,i,T(1.03)],[2.6,i*.86,T(.92)],[13,i*.74,T(.97)],[13,i*.66,T(.88)],[C*.55,i*.36,T(.99)],[C-4,i*.09,T(.95)],[C,i*.09,T(1)],[C,st,T(.86)]],H=(X,gt)=>Ko(o-X,r-X,s).map(tt=>[tt[0],gt,tt[1]]);let at=H(W[0][0],W[0][1]);for(let X=1;X<W.length;X++){const gt=H(W[X][0],W[X][1]);for(let tt=0;tt<s;tt++){const Wt=(tt+1)%s,ut=Math.abs(W[X][1]-W[X-1][1])<1e-6?[0,1,0]:[-at[tt][0],Math.abs(W[X][0]-W[X-1][0])>.1?Math.hypot(at[tt][0],at[tt][2]):0,-at[tt][2]];S(at[tt],at[Wt],gt[Wt],W[X][2],ut),S(at[tt],gt[Wt],gt[tt],W[X][2],ut)}if(X===3||X===5||X===6)for(let tt=0;tt<s;tt++){const Wt=(tt+1)%s;p.push(...gt[tt],...gt[Wt],dn.seat)}if(X===1)for(let tt=0;tt<s;tt++){const Wt=(tt+1)%s;p.push(...gt[tt],...gt[Wt],dn.band)}at=gt}for(let X=0;X<s;X++)S(at[X],at[(X+1)%s],[0,st,0],V,[0,1,0]);const ft=T(.5);for(let X=0;X<s;X+=2){const gt=c[X],tt=h[3]+(i-h[3])*.42,Wt=.75,Ut=(L,D)=>[gt.o[0]+gt.x[0]*L+gt.z[0]*.06,D,gt.o[2]+gt.x[2]*L+gt.z[2]*.06],ut=[Ut(-Wt,tt),Ut(Wt,tt),Ut(Wt,tt+1.7),Ut(-Wt,tt+1.7)];S(ut[0],ut[1],ut[2],ft,gt.z),S(ut[0],ut[2],ut[3],ft,gt.z);for(let L=0;L<4;L++)p.push(...ut[L],...ut[(L+1)%4],dn.window)}const _t=new Xe,Tt=b.length/3;_t.setAttribute("position",new Ct(new Float32Array(b),3)),_t.setAttribute("normal",new Ct(new Float32Array(z),3)),_t.setAttribute("color",new Ct(new Float32Array(k),3)),_t.setAttribute("height",new Ct(new Float32Array(E),1)),_t.setAttribute("mat",new Ct(new Float32Array(Tt).fill(Bt.stone),1)),_t.setAttribute("ruv",new Ct(new Float32Array(Tt*2),2));const Ft=new to(_t,f);Ft.name="bowl",u.add(Ft);const Pt=Lo(new Float32Array(p),{...t,uInkFade:{value:new Po(2600,7e3)}},{opacity:.8});return Pt.name="amphitheatre-ink",u.add(Pt),u.traverse(X=>{X.frustumCulled=!1}),u.userData={triangles:s*m.userData.triangles+O+p.length/7*2,edges:p.length/7,dispose(){v.dispose(),_t.dispose(),f.dispose(),Pt.geometry.dispose(),Pt.material.dispose()}},u}const pi=e=>(e.onBeforeCompile=t=>{t.fragmentShader=t.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;")},e.customProgramCacheKey=()=>"far-icon-fade",e),mi="#a68a6c";function gi(e={},t=ho()){const o=(e.length_m??188)/2,r=(e.width_m??156)/2,i=e.heightScale??2.1,s=(e.height_m??48)*i,h=e.bays??16,a=ds.map(L=>L*s/48),l=Ko(o,r,h),m=new St(Zo),d=new St(is),f=new St(mi),y=[],u=[],g=[],p=[],c=[];let v=0;const b=(L,D,nt,xt,Ht)=>{const wt=[D[0]-L[0],D[1]-L[1],D[2]-L[2]],It=[nt[0]-L[0],nt[1]-L[1],nt[2]-L[2]];let Y=[wt[1]*It[2]-wt[2]*It[1],wt[2]*It[0]-wt[0]*It[2],wt[0]*It[1]-wt[1]*It[0]];Y[0]*Ht[0]+Y[1]*Ht[1]+Y[2]*Ht[2]<0&&([D,nt]=[nt,D],Y=Y.map(Xt=>-Xt));const jt=Math.hypot(...Y)||1;for(const Xt of[L,D,nt])y.push(...Xt),u.push(Y[0]/jt,Y[1]/jt,Y[2]/jt),g.push(xt.r,xt.g,xt.b),p.push(Math.max(0,Xt[1]));v++},z=(L,D,nt,xt,Ht,wt)=>{b(L,D,nt,Ht,wt),b(L,nt,xt,Ht,wt)},k=(L,D,nt)=>c.push(L[0],L[1],L[2],D[0],D[1],D[2],nt),E=L=>m.clone().multiplyScalar(L);for(let L=0;L<h;L++){const D=l[L],nt=l[(L+1)%h],xt=Math.hypot(nt[0]-D[0],nt[1]-D[1]),Ht=[(D[0]+nt[0])/2,(D[1]+nt[1])/2];let wt=[(nt[1]-D[1])/xt,-(nt[0]-D[0])/xt];wt[0]*Ht[0]+wt[1]*Ht[1]<0&&(wt=[-wt[0],-wt[1]]);const It=[wt[0],0,wt[1]],Y=(Xt,Lt,Et=0)=>[D[0]+(nt[0]-D[0])*Xt+wt[0]*Et,Lt,D[1]+(nt[1]-D[1])*Xt+wt[1]*Et];z(Y(0,0),Y(1,0),Y(1,s),Y(0,s),m,It);const jt=.6;for(let Xt=0;Xt<3;Xt++){const Lt=a[Xt],Et=a[Xt+1],Me=Et-Lt,ye=Lt+(Xt===0?0:.12*Me),ze=Et-.14*Me,fe=.27,ee=fe*xt,me=Math.max(ye+.2*Me,ze-ee),ge=[],Ae=.35;z(Y(.5-fe,ye,Ae),Y(.5+fe,ye,Ae),Y(.5+fe,me,Ae),Y(.5-fe,me,Ae),f,It);const Re=5;for(let Nt=0;Nt<=Re;Nt++){const w=Math.PI-Nt/Re*Math.PI;ge.push([.5+Math.cos(w)*fe,me+Math.sin(w)*(ze-me)])}for(let Nt=0;Nt<Re;Nt++)b(Y(.5,me,Ae),Y(ge[Nt][0],ge[Nt][1],Ae),Y(ge[Nt+1][0],ge[Nt+1][1],Ae),f,It);const ct=[[.5-fe,ye],...ge,[.5+fe,ye]];for(let Nt=0;Nt+1<ct.length;Nt++)k(Y(ct[Nt][0],ct[Nt][1],jt),Y(ct[Nt+1][0],ct[Nt+1][1],jt),wo.arch);Xt>0&&k(Y(0,ye,jt),Y(1,ye,jt),wo.sill),k(Y(0,Et,jt),Y(1,Et,jt),wo.course)}if(L%2===0){const Xt=a[3]+(s-a[3])*.38,Lt=(s-a[3])*.24;z(Y(.42,Xt,.35),Y(.58,Xt,.35),Y(.58,Xt+Lt,.35),Y(.42,Xt+Lt,.35),f,It)}k(Y(0,s,jt),Y(1,s,jt),wo.rim),k(Y(0,0,jt),Y(1,0,jt),wo.rim)}const O=h*2,V=Math.min(o,r)*.69,S=[[0,s,null],[3,s,E(1.03)],[4.5,s*.92,E(.78)],[16,s*.84,E(.95)],[V*.6,s*.68,E(.9)],[V-3,s*.6,E(.86)],[V,s*.56,E(.74)]],T=(L,D)=>Ko(o-L,r-L,O).map(nt=>[nt[0],D,nt[1]]);let C=T(S[0][0],S[0][1]);for(let L=1;L<S.length;L++){const D=T(S[L][0],S[L][1]);for(let nt=0;nt<O;nt++){const xt=(nt+1)%O,wt=Math.abs(S[L][1]-S[L-1][1])<1e-6?[0,1,0]:[-C[nt][0],Math.hypot(C[nt][0],C[nt][2])*.3,-C[nt][2]];z(C[nt],C[xt],D[xt],D[nt],S[L][2],wt)}if(L===1||L===3||L===S.length-1)for(let nt=0;nt<O;nt++)k(D[nt],D[(nt+1)%O],L===1?wo.course:wo.seat);C=D}for(let L=0;L<O;L++)b(C[L],C[(L+1)%O],[0,s*.56,0],d,[0,1,0]);const st=new Xe,W=y.length/3;st.setAttribute("position",new Ct(new Float32Array(y),3)),st.setAttribute("normal",new Ct(new Float32Array(u),3)),st.setAttribute("color",new Ct(new Float32Array(g),3)),st.setAttribute("height",new Ct(new Float32Array(p),1)),st.setAttribute("mat",new Ct(new Float32Array(W).fill(Bt.stone),1)),st.setAttribute("ruv",new Ct(new Float32Array(W*2),2));const H=pi(Wo(t)),at=new to(st,H);at.name="amphitheatre-far-wash";const ft=Ko(o,r,O),_t=[],Tt=[],Ft=[];for(const[L,D]of ft){const nt=Math.hypot(L/(r*r),D/(o*o))||1,xt=L/(r*r)/nt,Ht=D/(o*o)/nt;_t.push(L,0,D,L,s,D),Tt.push(xt*.7,-.7,Ht*.7,xt*.7,.7,Ht*.7)}const Pt=_t.length/3,X=Pt+1;_t.push(0,s,0,0,0,0),Tt.push(0,1,0,0,-1,0);for(let L=0;L<O;L++){const D=(L+1)%O,[nt,xt,Ht,wt]=[2*L,2*L+1,2*D,2*D+1];Ft.push(nt,Ht,wt,nt,wt,xt,xt,wt,Pt,Ht,nt,X)}const gt=new Xe;gt.setAttribute("position",new Ct(new Float32Array(_t),3)),gt.setAttribute("normal",new Ct(new Float32Array(Tt),3)),gt.setIndex(Ft);{const L=It=>new je(_t[3*It],_t[3*It+1],_t[3*It+2]),[D,nt,xt]=[L(Ft[0]),L(Ft[1]),L(Ft[2])],Ht=nt.clone().sub(D).cross(xt.clone().sub(D)),wt=D.clone().add(nt).add(xt);if(Ht.x*wt.x+Ht.z*wt.z<0){for(let It=0;It<Ft.length;It+=3)[Ft[It+1],Ft[It+2]]=[Ft[It+2],Ft[It+1]];gt.setIndex(Ft)}}const tt=new No({uniforms:{uResolution:t.uResolution,uFade:t.uFade,uOpacity:{value:1},uOutlinePx:{value:2.2},uInk:{value:new St(Ze)}},vertexShader:`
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
      }`,side:Ga,transparent:!0,depthWrite:!1}),Wt=new to(gt,tt);Wt.name="amphitheatre-far-outline";const Ut=Lo(new Float32Array(c),t,{opacity:.92,depthBias:.02});Ut.material.onBeforeCompile=L=>{L.fragmentShader=L.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","vec3 p3 = fract(floor(gl_FragCoord.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); if (fract((p3.x + p3.y) * p3.z) < 1.0 - uFade) discard;")},Ut.material.customProgramCacheKey=()=>"far-icon-ink",Ut.name="amphitheatre-far-ink";const ut=new fo;return ut.name="amphitheatre-far",ut.add(at,Wt,Ut),ut.traverse(L=>{L.frustumCulled=!1}),ut.userData={triangles:v+Ft.length/3+c.length/7*2,edges:c.length/7,heightScale:i,dispose(){st.dispose(),H.dispose(),gt.dispose(),tt.dispose(),Ut.geometry.dispose(),Ut.material.dispose()}},ut}const wo={rim:1.5,course:.75,sill:.5,arch:.55,seat:.7};function yi(e){const t=e.geometry,o=new Xe,r=t.attributes.position.clone();e.updateMatrixWorld(!0),r.applyMatrix4(e.matrixWorld),o.setAttribute("position",r),t.index&&o.setIndex(t.index.clone());const i=r.count,s=t.attributes.color,h=new Float32Array(i*3);for(let a=0;a<i;a++)h[a*3]=s?s.getX(a):1,h[a*3+1]=s?s.getY(a):1,h[a*3+2]=s?s.getZ(a):1;return o.setAttribute("color",new Ct(h,3)),o.computeVertexNormals(),o.setAttribute("height",new Ct(new Float32Array(i).fill(10),1)),o.setAttribute("mat",new Ct(new Float32Array(i),1)),o.setAttribute("ruv",new Ct(new Float32Array(i*2),2)),o.computeBoundingBox(),o.userData.triangles=(t.index?t.index.count:i)/3,o.userData.height=o.boundingBox.max.y,o}function vi(e){const t=e.attributes.position,o=e.attributes.color;let r=1/0,i=-1/0;for(let d=0;d<t.count;d++)o.getY(d)>o.getX(d)&&(r=Math.min(r,t.getY(d)),i=Math.max(i,t.getY(d)));const s=new St(b0),h=new St(Zn[0]),a=new St(v0),l=new St(ls),m=new St;for(let d=0;d<t.count;d++){if(o.getY(d)>o.getX(d)){const f=(t.getY(d)-r)/Math.max(1e-6,i-r);f<.5?m.copy(s).lerp(h,f*2):m.copy(h).lerp(a,(f-.5)*2)}else m.copy(l);o.setXYZ(d,m.r,m.g,m.b)}return o.needsUpdate=!0,e}function bi(e,t){const o=new Map,r={ready:!1,failed:!1,get(i,s=1){for(const h of[s,1,2,0])if(o.has(`${i}_LOD${h}`))return o.get(`${i}_LOD${h}`);return null}};return new ba().load(e,i=>{i.scene.traverse(s=>{if(!s.isMesh)return;const h=yi(s);o.set(s.name,/^(pine|cypress)_/.test(s.name)?vi(h):h)}),r.ready=!0,t?.()},void 0,()=>{r.failed=!0,console.warn("[city kit] failed to load",e)}),r}function xi(e,t){const o=[];for(const r of Object.values(e??{}))for(const i of t){const s=r?.[i];s?.author&&o.push(`${i}: ${s.author} (${String(s.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return o.length?`Kit models, made low poly: ${o.join(", ")}`:""}const Bo=Array.isArray(yn?.landmarks)?yn.landmarks:[],Gn=Array.isArray(yn?.cities)?yn.cities:[],Qe=10,Vn=2,sa="#6babbc",aa=13.5,ra=28,wn=40,wi=e=>ra+(wn-ra)*We(4,10,e),Mi=32,ia=[11.5,13.3],la=[13.2,13.7],ki=e=>1-We(la[0],la[1],e),ca=0,Kn=16.6,zi=55,Ai=6e3,Si=40075e3;function We(e,t,o){const r=Math.min(1,Math.max(0,(o-e)/(t-e)));return r*r*(3-2*r)}const _i="#ecdcb8",Ei="#d8b26e",Pa="#4e3a2a",Fi=35,fa=.35,Ra=.7,Ii=e=>fa+(Ra-fa)*We(wn,wn*4,e),Ti=.07,Pi=.12,ha=(e,t)=>Si*Math.cos(e*Math.PI/180)/(512*Math.pow(2,t)),Ri=(e,t,o=wn)=>Math.max(1,o*t/(Number(e)||100)),ua=(e,t)=>!Number.isFinite(t)||(e.from??-1/0)<=t&&t<=(e.to??1/0),Ci=(e,t,o)=>Math.sin(e*.045+Math.sin(o*.03)*2.1)*.5+Math.sin(o*.052+t*.04+1.7)*.35+Math.sin((e+o)*.11+.6)*.15,rs=new ga({color:Pa,transparent:!0,opacity:Ra}),Li=(e,t)=>{e.onBeforeCompile=o=>{o.uniforms.uFade=t,o.fragmentShader=o.fragmentShader.replace("void main() {",`uniform float uFade;
float fadeHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  if (fadeHash(floor(gl_FragCoord.xy)) >= uFade) discard;`)},e.customProgramCacheKey=()=>"landmark-dither"},Wi=(e,t,o,r=null,i=null,s=null)=>{const h=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();h.deleteAttribute("uv");const a=h.attributes.position,l=new St(t),m=new Float32Array(a.count*3),d=new Float32Array(a.count),f=new je;for(let g=0;g<a.count;g++){f.fromBufferAttribute(a,g).applyMatrix4(e.matrixWorld);const p=r&&i?i(f):0,c=r?1-.4*p:1+Ti*Ci(f.x,f.y,f.z)-Pi*(1-Math.min(1,f.y/(o*.35)));m[g*3]=l.r*c,m[g*3+1]=l.g*(r?1-.46*p:c),m[g*3+2]=l.b*(r?1-.54*p:c),d[g]=Math.max(0,f.y)}h.setAttribute("color",new Ct(m,3)),h.computeVertexNormals(),e.geometry=h,r?(h.setAttribute("height",new Ct(d,1)),e.material=Wo(r.uniforms)):(e.material=new da({vertexColors:!0,flatShading:!0}),s&&Li(e.material,s));const y=new ma(h,Fi);if(r){const g=y.attributes.position,p=[],c=new je,v=new je;for(let b=0;b<g.count;b+=2){c.fromBufferAttribute(g,b).applyMatrix4(e.matrixWorld),v.fromBufferAttribute(g,b+1).applyMatrix4(e.matrixWorld);const z=c.distanceTo(v);Math.max(c.y,v.y)>o*.8&&(z<2||Math.abs(c.y-v.y)>z*.7)||p.push(g.getX(b),g.getY(b),g.getZ(b),g.getX(b+1),g.getY(b+1),g.getZ(b+1))}y.setAttribute("position",new Ao(p,3))}const u=new pa(y,rs);e.add(u)},Ni=(e,t,o=null)=>{const r=e.scene;r.updateMatrixWorld(!0);const i=new Xa().setFromObject(r),s=i.getSize(new je),h=s.x>s.z?"x":"z",a=(Number(t.length_m)||100)/Math.max(s.x,s.z),l=i.getCenter(new je),m=new fo;r.position.set(-l.x,-i.min.y,-l.z),m.add(r),m.scale.setScalar(a);const d=h==="x"?Math.PI/2:0;m.rotation.y=d-(Number(t.bearing)||0)*Math.PI/180,m.updateMatrixWorld(!0);const f=s.y*a,y=new Set(Array.isArray(t.ground)?t.ground:[]),u={value:1},g=[];m.traverse(v=>{v.isMesh&&g.push(v)});let p=null;if(o){const v=Math.max(s.x,s.z)*a/2,b=Math.min(s.x,s.z)*a/2,z=-m.rotation.y,k=Math.cos(z),E=Math.sin(z),O=C=>{const st=C.x*k+C.z*E,W=-C.x*E+C.z*k;return h==="x"?Math.hypot(st/v,W/b):Math.hypot(st/b,W/v)},V=1.5,S=[],T=new je;for(const C of g){const st=C.geometry.attributes.position;for(let W=0;W<st.count;W++){T.fromBufferAttribute(st,W).applyMatrix4(C.matrixWorld);const H=Math.max(0,Math.floor(T.y/V));S[H]=Math.max(S[H]??0,O(T))}}p=C=>{const st=Math.max(0,Math.floor(C.y/V)),W=Math.max(S[st]??0,S[st+1]??0,S[st-1]??0)||1,H=(W-O(C))/W;return We(.004,.02,H)*(1-We(.1,.16,H))}}for(const v of g){const b=`${v.name} ${v.material?.name||""}`;Wi(v,[...y].some(z=>b.includes(z))?o?is:Ei:o?Zo:_i,f,o,p,u)}m.traverse(v=>{v.frustumCulled=!1});const c=new fo;return c.add(m),c.userData.fade=o?o.uniforms.uFade:u,c};function Ki(e,{beforeId:t,year:o}={}){let r=Number(o);const i=new zs,s=new Va;s.add(new Ka(16777215,1.9));const h=new Qa(16774102,1.6);h.position.set(-.6,1,-.5),s.add(h);let a=null;const l=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),m=l?ho():null,d=l?{uniforms:{...m,uFade:{value:1},uRise:{value:1}}}:null,f=l?new fo:null;if(f){f.name="horizon",f.add(hi()),f.add(li()),f.visible=!1,s.add(f);const w=()=>{try{e.setSky({"sky-color":wa,"horizon-color":Mn,"fog-color":xa,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};e.isStyleLoaded?.()&&w(),e.once("load",w),e.once("idle",w);const N=()=>{const Q=e.getZoom()>=15?"none":"visible";for(const yt of["mountains","forests","chart-ridges","chart-tufts"])try{e.getLayer(yt)&&(e.getLayoutProperty(yt,"visibility")??"visible")!==Q&&e.setLayoutProperty(yt,"visibility",Q)}catch{}};e.on("zoomend",N),e.on("idle",N)}const y=new Map,u=w=>{const N=y.get(w.id);if(N)return typeof N=="string"?null:N;if(d&&w.city_look?.kind==="amphitheatre"){const Q=di({length_m:w.length_m,...w.city_look},d.uniforms);Q.rotation.y=-((Number(w.bearing)||0)*Math.PI)/180;const yt=new fo;return yt.add(Q),yt.userData.fade=d.uniforms.uFade,yt.visible=!1,s.add(yt),y.set(w.id,yt),yt}return y.set(w.id,"pending"),new ba().load(w.model,Q=>{const yt=Ni(Q,w,d);yt.visible=!1,s.add(yt),y.set(w.id,yt),e.triggerRepaint()},void 0,()=>{y.set(w.id,"failed"),console.warn("[map-landmarks] model failed to load",w.model)}),null},g=new zs,p=ho();p.uMPerW.value=0,p.uCenterW.value=1,p.uSunDir.value=new je(-.8,.45,.4).normalize(),p.uShadeMul.value=ka("#d2b088");const c=new Map,v=w=>{if(w.city_look?.kind!=="amphitheatre")return null;let N=c.get(w.id);return N||(N=gi({length_m:w.length_m,width_m:w.city_look.width_m,height_m:w.city_look.height_m,bays:w.city_look.far_bays??16},p),N.matrixAutoUpdate=!1,N.visible=!1,s.add(N),c.set(w.id,N)),N},b=new oo,z=new oo,k="landmarks-credit",E=[...new Set(Bo.map(w=>w.attribution).filter(Boolean))].join(" · ");try{e.addSource(k,{type:"geojson",attribution:E,data:{type:"FeatureCollection",features:Bo.map(w=>({type:"Feature",properties:{id:w.id},geometry:{type:"Point",coordinates:[w.lng,w.lat]}}))}}),e.addLayer({id:k,type:"circle",source:k,minzoom:ca,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const O=w=>({dem:`city-dem-${w.id}`,water:`city-water-${w.id}`});for(const w of Gn){const{dem:N,water:Q}=O(w);try{if(w.terrain&&!e.getSource(N)&&(e.addSource(N,{type:"raster-dem",url:`pmtiles://${location.origin}${w.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:w.terrain_maxzoom||12,attribution:w.attribution||""}),e.addSource(`${N}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${w.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:w.terrain_maxzoom||12}),e.addLayer({id:`${N}-shade`,type:"hillshade",source:`${N}-shade`,minzoom:Qe-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],Qe-1,0,Qe+1,.5],"hillshade-illumination-direction":315}},t&&e.getLayer(t)?t:void 0)),w.water&&!e.getSource(Q)){e.addSource(Q,{type:"geojson",data:`${location.origin}${w.water}`});const yt=t&&e.getLayer(t)?t:void 0;e.addLayer({id:`${Q}-area`,type:"fill",source:Q,minzoom:Qe-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":sa,"fill-opacity":["interpolate",["linear"],["zoom"],Qe-1,0,Qe,1]}},yt),e.addLayer({id:`${Q}-river`,type:"line",source:Q,minzoom:Qe-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":sa,"line-width":["interpolate",["exponential",2],["zoom"],Qe-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],Qe-1,0,Qe,1]}},yt),e.addLayer({id:`${Q}-ink`,type:"line",source:Q,minzoom:Qe,filter:["==",["get","kind"],"area"],paint:{"line-color":Pa,"line-width":.8,"line-opacity":.6}},yt)}}catch(yt){console.warn("[map-landmarks] city pack left out",w.id,yt)}}let V=null;const S=()=>{if(e.getZoom()<Qe)return null;const{lng:w,lat:N}=e.getCenter();return Gn.find(Q=>Q.terrain&&w>=Q.bbox[0]&&w<=Q.bbox[2]&&N>=Q.bbox[1]&&N<=Q.bbox[3])||null},T=l&&/[?&]ref=1\b/.test(location.search),C=13.3,st=18.2,W=17,H=14.2,at=15.9,ft=16.2,_t=w=>{if(!l)return Vn;const N=Math.min(1,Math.max(0,(w-12)/(C-12)));return Math.round((Vn+(1-Vn)*N)*4)/4};let Tt=null;const Ft=()=>{const w=S(),N=w?O(w).dem:null,Q=N?_t(e.getZoom()):null;if(!(N===V&&Q===Tt)){V=N,Tt=Q;try{e.setTerrain(N?{source:N,exaggeration:Q}:null)}catch{}}};e.on("moveend",Ft),e.on("zoomend",Ft),l&&e.on("zoom",Ft),Ft();const Pt=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),X=new Map,gt=w=>{if(!w.fabric||w.fabric_preview&&!Pt)return null;const N=X.get(w.id);return N?N==="pending"?null:N:(X.set(w.id,"pending"),fetch(w.fabric).then(Q=>Q.json()).then(Q=>{X.set(w.id,{boxes:Q.boxes||[],group:null,grounded:!1,origin:{lng:w.fabric_origin[0],lat:w.fabric_origin[1]}}),e.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",w.id)),null)},tt=(w,N)=>{try{const Q=e.queryTerrainElevation([w,N]);return Number.isFinite(Q)?Math.max(0,Q):null}catch{return null}},Wt=w=>{const N=!!e.terrain&&tt(w.origin.lng,w.origin.lat)!==null;return w.group&&(w.grounded||!N)||(w.group&&(s.remove(w.group),w.group.traverse(Q=>{Q.geometry?.dispose?.(),Q.material?.dispose?.()})),w.group=s0(w.boxes,w.origin,N?(Q,yt)=>tt(Q,yt)??0:()=>0),w.grounded=N,w.group.visible=!1,s.add(w.group)),w.group},Ut="/timemap/assets/kit/kit-roman.glb",ut=["amphora","dolium","bowl"],L=l?bi(Ut,()=>e.triggerRepaint()):null;l&&fetch("/timemap/assets/kit/credits.json").then(w=>w.ok?w.json():null).then(w=>{const N=xi(w,ut),Q=Gn.find(Ce=>Ce.plan||Ce.street_m0);if(!N||!Q||e.getSource("city-kit-credit"))return;const[yt,zt,ae,Qt]=Q.bbox;e.addSource("city-kit-credit",{type:"geojson",attribution:N,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(yt+ae)/2,(zt+Qt)/2]}}}),e.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:st-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const D=new Map,nt=w=>{const N=w.plan||w.street_m0;if(!l||!N)return null;const Q=D.get(w.id);if(Q)return Q==="pending"?null:Q;D.set(w.id,"pending");for(const yt of Bo)if(yt.city_look&&ua(yt,r)){const zt=u(yt);zt&&(zt.visible=!1)}return fetch(N).then(yt=>yt.json()).then(yt=>{const zt={data:yt,dem:null,group:null,grounded:!1,retry:!0,removeGround:Jr(e,yt,t,w.reference?{referenceUrl:w.reference,show:T}:void 0)};D.set(w.id,zt),e.triggerRepaint();const ae=yt.lots.flatMap(he=>he.polygon).concat([yt.origin]),Qt=ae.map(he=>he[0]),Ce=ae.map(he=>he[1]),qt=w.water?fetch(`${location.origin}${w.water}`).then(he=>he.json()).catch(()=>null):Promise.resolve(null);zt.demWait=!0,Ar().then(()=>{zt.plantsIn=!0},()=>{zt.plantsIn=!0}),Promise.all([ai(`${location.origin}${w.terrain}`,[Math.min(...Qt)-.019,Math.min(...Ce)-.014,Math.max(...Qt)+.019,Math.max(...Ce)+.014],w.terrain_maxzoom||12),qt]).then(([he,Je])=>{zt.water=Je,zt.dem=he,zt.demWait=!1,zt.grounded=!1,zt.retry=!0,It(zt),e.triggerRepaint()}).catch(he=>{zt.demWait=!1,e.triggerRepaint(),console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",he)})}).catch(()=>console.warn("[map-landmarks] street failed to load",w.id)),null};l&&typeof window<"u"&&(window.__m0=D);const xt=6,Ht=(w,N)=>typeof requestIdleCallback=="function"&&!N?requestIdleCallback(w,{timeout:100}):setTimeout(w,N),wt=(w,N)=>{if(!w.steps)return!0;const Q=performance.now(),yt=Q+N;let zt;do zt=w.steps.next();while(!zt.done&&zt.value!=="wait"&&performance.now()<yt);return typeof window<"u"&&(window.__citySlices??=[]).push(performance.now()-Q),zt.done?(w.steps=null,w.group=zt.value,w.grounded=!0,w.retry=!1,w.group.visible=!1,s.add(w.group),e.triggerRepaint(),!0):!1},It=w=>{if(w.group||w.steps||!w.dem)return;const N=w.dem(...w.data.origin)??0,Q=(zt,ae)=>{const Qt=w.dem(zt,ae);return Qt===null||Qt<=.5?N:Qt};w.steps=Ta(w.data,Q,{uniforms:m,kit:L,groundFar:w.dem,lowAt:w.dem.low??null,water:w.water??null,plants:zr(),plantsPending:()=>!w.plantsIn});const yt=zt=>{if(!w.steps)return;const ae=zt&&!zt.didTimeout?Math.min(12,Math.max(xt,zt.timeRemaining())):xt;wt(w,ae)||Ht(yt,w.plantsIn?0:16)};Ht(yt,0)};let Y=null,jt=-1;const Xt=w=>{Y??=Lo([],m);const N=new Set([...a.compile(w,i),...a.compile(Y,i,s)]),Q=()=>[...N].map(Qt=>a.properties.get(Qt)?.currentProgram).filter(Boolean),yt=()=>{for(const Qt of Q())Qt.getUniforms?.()};if(!a.extensions.has("KHR_parallel_shader_compile")){setTimeout(yt,0);return}let zt=0;const ae=()=>{Q().every(Qt=>Qt.isReady?.()!==!1)||++zt>200?yt():setTimeout(ae,10)};setTimeout(ae,10)};let Lt=null;const Et=(w,N)=>{const Q=!Lt;if(Lt={group:w,view:N},!Q)return;const yt=()=>{const zt=Lt;if(zt){if(zt.group.userData.prepareNear(zt.view,performance.now()+xt)){Lt=null;return}setTimeout(yt,0)}};setTimeout(yt,0)},Me=w=>{if(w.demWait)return null;if(w.dem)return It(w),wt(w,3*xt)?w.group:(e.triggerRepaint(),null);const N=!!e.terrain&&Tt===1&&(w.dem||(tt(...w.data.origin)??0)>.5);if(w.group&&(w.grounded||!N||!w.retry))return w.group;w.group&&(s.remove(w.group),w.group.userData.dispose());let Q=0;const yt=w.dem?(Qt,Ce)=>w.dem(Qt,Ce):tt,zt=N?yt(...w.data.origin)??0:0,ae=(Qt,Ce)=>{const qt=yt(Qt,Ce);return qt===null||qt<=.5?(Q++,zt):qt};return w.group=Kr(w.data,N?ae:()=>0,{uniforms:m,kit:L,groundFar:N&&w.dem?w.dem:null,lowAt:N&&w.dem?.low?w.dem.low:null,water:w.water??null}),w.grounded=N&&Q===0,w.retry=!1,w.group.visible=!1,s.add(w.group),w.group},ye=()=>{for(const w of D.values())if(w!=="pending"&&(w.data.views?.hero||w.data.view))return w.data.views?.hero||w.data.view;return null};e.on("idle",()=>{for(const w of[...X.values(),...D.values()])w==="pending"||!w.group||w.grounded||!e.terrain||(w.retry=!0,e.triggerRepaint())});let ze=[];const fe={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(w,N){a=new Za({canvas:w.getCanvas(),context:N,antialias:!0}),a.autoClear=!1,a.info.autoReset=!1,l&&typeof window<"u"&&(window.__cityRenderer=a)},render(w,N){if(!a)return;const Q=e.getZoom();if(ze=[],Q<ca)return;a.info.reset();const yt=e.getCanvas(),zt=yt.clientWidth,ae=yt.clientHeight,Qt=e.getCenter(),Ce=ha(Qt.lat,Q),qt=e.transform?.cameraToCenterDistance||1.5*ae,he=.5*ae/qt,Je=qt*Ce,ao=e.getBearing()*Math.PI/180,uo=e.getPitch()*Math.PI/180,te=[Math.sin(ao),-Math.cos(ao)],Ne=Je*Math.sin(uo),So=(lt,ht)=>{const Mt=(lt-Qt.lng)*111320*Math.cos(Qt.lat*Math.PI/180)+te[0]*Ne,bt=-(ht-Qt.lat)*110574+te[1]*Ne;return Math.hypot(Mt,bt,Je*Math.cos(uo))};if(m){const lt=m;lt.uCenterW.value=qt,lt.uMPerW.value=Ce;const ht=I0(Je);lt.uHaze.value.set(ht.haze[0],ht.haze[1]),lt.uInkFade.value.set(ht.ink[0],ht.ink[1]),lt.uResolution.value.set(w.drawingBufferWidth,w.drawingBufferHeight),lt.uPx.value=(1.5+.5*We(17.5,19,Q))*(window.devicePixelRatio||1)*(.27+.73*We(14.5,17.5,Q))*(1+.12*We(18,19.2,Q))}const A=lt=>{if(!e.terrain)return 0;const ht=(Number(lt.length_m)||100)*.9/111320;let Mt=1/0;for(let bt=0;bt<8;bt++){const pt=bt/8*Math.PI*2;try{const $t=e.queryTerrainElevation([lt.lng+ht*Math.cos(pt)/Math.cos(lt.lat*Math.PI/180),lt.lat+ht*Math.sin(pt)]);Number.isFinite($t)&&(Mt=Math.min(Mt,$t))}catch{}}return Number.isFinite(Mt)?Math.max(0,Mt):0},U=lt=>{if(!l||!e.terrain||!lt.city_look)return null;for(const ht of D.values()){if(ht==="pending"||!ht.dem)continue;const Mt=ht.dem(lt.lng,lt.lat);if(Number.isFinite(Mt)&&Mt>.5)return Mt*(Tt??1)}return null},B=N?.shaderData?.variantName==="globe",J=N&&N.defaultProjectionData?N.defaultProjectionData.mainMatrix:N;let ot=!1,K=null;const At=l?S():null,Ot=At?nt(At):null;if(Ot&&jt!==s.children.length){jt=s.children.length;try{Xt(s)}catch{}a.resetState()}Ot&&Ot.steps&&Q<H&&wt(Ot,xt);const dt=Ot&&Q>=H?Me(Ot):null;if(dt){s.children.forEach(ne=>{ne.isGroup&&ne!==f&&(ne.visible=ne===dt)}),dt.updateMatrixWorld(!0);const[lt,ht]=Ot.data.origin,Mt=dt.userData.baseElevation;i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Pn([lt,ht],Mt,B)));const bt=dt.userData.uniforms,pt=new As(0,0,1,0).applyMatrix4(i.projectionMatrix.clone().invert());Math.abs(pt.w)>1e-12&&bt.uEye.value.set(pt.x/pt.w,pt.y/pt.w,pt.z/pt.w);const $t=We(14.5,17.5,Q);bt.uFade.value=Ot.grounded?1:0;const[Gt,oe]=dt.userData.local([Qt.lng,Qt.lat]),re={eye:[Gt-te[0]*Ne,oe-te[1]*Ne],forward:te,ahead:Ne*.6,enabled:Ot.grounded&&Q>=st,budget:8};if(Ot.grounded&&Q<st&&dt.userData.prepareNear){const ne=Math.pow(2,Q-st),ve=Ne*ne;Et(dt,{eye:[Gt-te[0]*ve,oe-te[1]*ve],forward:te,ahead:ve*.6})}dt.userData.updateNear(re),dt.userData.nearPending&&e.triggerRepaint();for(const ne of["ink","ink-near","ink-back"]){const ve=dt.getObjectByName(ne);ve&&(ve.material.uniforms.uOpacity.value=.25+.65*$t)}const ue=new As(Gt+te[0]*6e4,0,oe+te[1]*6e4,1).applyMatrix4(i.projectionMatrix);let de=null;for(const ne of f.children)de=ne.userData.uniforms,de.uHorizon.value=ue.w>0?ue.y/ue.w:2,de.uBearing.value=ao,de.uTanHalf.value.set(he*(zt/ae),he),de.uShow.value=We(16,17.5,Q);f.visible=ue.w>0&&de.uHorizon.value<1.05&&Q>=16;const Le=Math.max(.02,We(H,at,Q));bt.uRise.value=Le,dt.scale.set(1,1,1),dt.updateMatrixWorld(!0),dt.userData.cull(i.projectionMatrix,f.visible&&Q>=17,Q<W,Q>=H+1.2),a.resetState(),Q<ft&&e.terrain&&a.clearDepth(),bt.uDeep.value=Q>=ft&&e.terrain&&Tt===1&&Ot.grounded?1:0,a.render(s,i),l&&typeof window<"u"&&(window.__cityCam=i.projectionMatrix.clone()),f.visible=!1,ot=!0,K=dt.userData.stats()}else if(Q>=aa&&!l){const lt=S(),ht=lt?gt(lt):null;if(ht){const Mt=Wt(ht);s.children.forEach(pt=>{pt.isGroup&&(pt.visible=pt===Mt)}),Mt.userData.ink.opacity=.25+.3*We(aa,16.5,Q),Mt.updateMatrixWorld(!0);const bt=e.terrain?tt(ht.origin.lng,ht.origin.lat)??0:0;i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Pn([ht.origin.lng,ht.origin.lat],bt,B))),a.resetState(),e.terrain&&a.clearDepth(),a.render(s,i),ot=!0}}for(const lt of Bo){if(!ua(lt,r))continue;const ht=ha(lt.lat,Q),Mt=Number(lt.length_m)||100,bt=ot&&lt.city_look?1:Ri(Mt,ht,wi(Q)),pt=Mt*bt/ht,$t=e.project([lt.lng,lt.lat]);if($t.x<-pt||$t.x>zt+pt||$t.y<-pt||$t.y>ae+pt)continue;const Gt=ot?null:v(lt),oe=Gt?ki(Q):0;ze.push({lm:lt,x:$t.x,y:$t.y,r:Math.max(pt*.55,14)});const re=oe<1?u(lt):null;if(re){s.children.forEach(de=>{de.isGroup&&(de.visible=de===re)}),re.scale.setScalar(bt),re.updateMatrixWorld(!0),re.userData.fade&&(re.userData.fade.value=1-oe),rs.opacity=(1-oe)*Ii(pt)*(l?.55+.45*(1-We(150,450,So(lt.lng,lt.lat))):1);const ue=re.getObjectByName("amphitheatre-ink");if(ue){const de=6.7*ae/(Math.max(1,So(lt.lng,lt.lat))*2*he);ue.userData.ownFade||(ue.material.uniforms.uFade={value:1},ue.userData.ownFade=!0),ue.material.uniforms.uOpacity.value=(1-oe)*(.3+.5*We(4,18,de))}i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Pn([lt.lng,lt.lat],U(lt)??A(lt),B))),a.resetState(),e.terrain&&!ot&&a.clearDepth(),a.render(s,i)}if(oe>0){const ue=We(ia[0],ia[1],Q),de=90-e.getPitch(),Le=Math.min(de,Mi),ne=(Le+(de-Le)*ue)*Math.PI/180,ve=1+(1/Gt.userData.heightScale-1)*ue;b.makeRotationY((e.getBearing()-(Number(lt.bearing)||0))*Math.PI/180),z.makeScale(1,ve,1),Gt.matrix.makeRotationX(ne).multiply(b).multiply(z),Gt.matrixWorldNeedsUpdate=!0,Gt.updateMatrixWorld(!0);const Dt=pt/Mt;g.projectionMatrix.set(2*Dt/zt,0,0,2*$t.x/zt-1,0,2*Dt/ae,0,1-2*$t.y/ae,0,0,-1/(2*Mt),.3,0,0,0,1);const qe=typeof window<"u"&&window.devicePixelRatio||1;p.uFade.value=oe,p.uResolution.value.set(w.drawingBufferWidth,w.drawingBufferHeight),p.uPx.value=qe*(.85+.35*We(30,90,pt));const Ie=Gt.getObjectByName("amphitheatre-far-outline").material.uniforms;Ie.uOutlinePx.value=qe*1.4,Ie.uOpacity.value=oe,Gt.getObjectByName("amphitheatre-far-ink").material.uniforms.uOpacity.value=.92*oe,s.children.forEach(qo=>{qo.isGroup&&(qo.visible=qo===Gt)}),a.resetState(),a.clearDepth(),a.render(s,g)}}a.resetState(),l&&typeof window<"u"&&(window.__cityStats={calls:a.info.render.calls,triangles:a.info.render.triangles,city:K})}};e.addLayer(fe);const ee=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],me=()=>ee.some(w=>e[w]?.isEnabled?.()),ge=w=>ze.find(N=>Math.hypot(w.x-N.x,w.y-N.y)<=N.r);let Ae=!1;const Re=w=>{const N=ee.filter(zt=>e[zt]?.isEnabled?.());N.forEach(zt=>e[zt].disable()),Ae=!0;const Q=()=>{Ae=!1,N.forEach(zt=>e[zt]?.enable?.())};e.once("moveend",Q);const yt=l?ye():null;if(yt){yt.fov&&e.setVerticalFieldOfView(yt.fov),e.flyTo({center:yt.center,zoom:Math.min(yt.zoom,e.getMaxZoom()),pitch:yt.pitch,bearing:yt.bearing,duration:7e3,essential:!0});return}e.flyTo({center:[w.lng,w.lat],zoom:Math.min(Kn,e.getMaxZoom()),pitch:zi,bearing:e.getBearing(),duration:Ai,essential:!0})},ct=w=>{if(Ae||!me())return;const N=ge(w.point);N&&e.getZoom()<Kn-.5&&Re(N.lm)},Nt=w=>{const N=!Ae&&me()&&ge(w.point)&&e.getZoom()<Kn-.5;e.getCanvas().style.cursor=N?"pointer":""};return e.on("click",ct),e.on("mousemove",Nt),{setYear(w){r=Number(w),e.triggerRepaint()},flyTo(w){const N=Bo.find(Q=>Q.id===w);N&&Re(N)},destroy(){e.off("click",ct),e.off("mousemove",Nt),e.off("moveend",Ft),e.off("zoomend",Ft),e.off("zoom",Ft);for(const w of D.values())w!=="pending"&&w.removeGround?.();try{V&&e.setTerrain(null)}catch{}try{e.getLayer("map-landmarks")&&e.removeLayer("map-landmarks")}catch{}try{e.getLayer(k)&&e.removeLayer(k),e.getSource(k)&&e.removeSource(k)}catch{}s.traverse(w=>{w.geometry?.dispose?.(),w.material!==rs&&w.material?.dispose?.()})}}}export{Gn as CITIES,Qe as CITY_ZOOM,aa as FABRIC_ZOOM,Mi as FAR_ELEV,la as FAR_FADE,ia as FAR_MORPH,ra as ICON_MIN_PX,wn as ICON_PX,Bo as LANDMARKS,Ki as addMapLandmarks,ki as farShare,wi as iconPx,Ri as iconScale,Ii as inkAt,ha as metresPerPixel,ua as standsIn};
