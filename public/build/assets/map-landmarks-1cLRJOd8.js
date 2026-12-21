import{Color as _t,BufferGeometry as Xe,Float32BufferAttribute as So,Mesh as to,MeshLambertMaterial as ps,DoubleSide as Yo,LineSegments as ms,EdgesGeometry as gs,LineBasicMaterial as ys,Group as fo,Vector3 as je,Vector2 as Ao,ShaderMaterial as No,InstancedMesh as vs,InstancedBufferAttribute as bs,BufferAttribute as Ct,InstancedBufferGeometry as Ds,InstancedInterleavedBuffer as Hs,InterleavedBufferAttribute as Tn,Matrix4 as oo,Quaternion as $s,DataTexture as xa,RedFormat as Ma,UnsignedByteType as js,NearestFilter as ka,FloatType as Us,Frustum as Bs,Sphere as Gs,BackSide as Vs,Camera as za,Scene as Ks,AmbientLight as Qs,DirectionalLight as Zs,WebGLRenderer as Xs,Vector4 as Aa,Box3 as Js}from"./three.module-CpB-wl7P.js";import{G as ws}from"./GLTFLoader-Cx-cYDhM.js";import{a as Pn}from"./maplibre-compat-DILjYZnq.js";import{_ as Sa}from"./vite-helpers-DqutJMZx.js";import{w as Ys}from"./lesson-map-BO5P7KfZ.js";import"./map-chart-C0PXYa8d.js";import"./i18n-DoByrmTl.js";import"./map-prefetch-KJHYwTeZ.js";import"./scene-animation-C_juPhwG.js";import"./easing-HS2C6-zA.js";const t0=[{id:"colosseum",name:"Colosseum",model:"/timemap/assets/landmarks/colosseum.glb",attribution:"Colosseum model: Carlos.Maciel (Sketchfab), CC BY 4.0",lng:12.49231,lat:41.89019,bearing:115.7,length_m:188,from:80,to:null,ground:["colisand"],city_look:{kind:"amphitheatre",width_m:156,height_m:48,bays:80},accuracy:"Whole building as finished under Titus (opened 80 AD): four storeys, 188 x 156 m, 48 m high. Shown from 80 AD on, in every later year too, as Rome's icon (Bart 2026-12-19: Rome is always shown). The outer ring on the south side fell in the 1349 earthquake, so after 1349 this intact model is not right: a ruin model is still to find."}],e0=[{id:"rome",name:"Rome",bbox:[12.25,41.7,12.75,42.05],terrain:"/map-cities/rome/terrain.pmtiles",terrain_maxzoom:14,water:"/map-cities/rome/water.geojson",attribution:"Elevation: Mapzen Terrain Tiles (SRTM and others)",fabric:"/map-cities/rome/fabric-look-test.json",fabric_origin:[12.492346,41.890267],fabric_preview:!0,plan:"/map-cities/rome/plan.json",reference:"/map-cities/rome/reference.json"}],yn={landmarks:t0,cities:e0},_a=["#ecdcb8","#e6cfa4","#efe2c6","#dfc497","#e9d6b0"],Ea=["#c8835f","#bf7756","#cf9068","#b86f4f"],o0="#4e3a2a",Fa=.4,n0=.45,Ia=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},a0=(e,t,o)=>{const r=o<8?2+Math.floor(e()*2):3+Math.floor(e()*3);return Math.min(r*3.3,6+Math.max(t,o))};function s0(e,t,o=()=>0){const r=111320*Math.cos(t.lat*Math.PI/180),i=110574,n=o(t.lng,t.lat),h=Ia(e.length*7919),s=[],l=[],p=new _t,u=(k,E,O,V)=>{s.push(...k,...E,...O);for(let S=0;S<3;S++)l.push(V.r,V.g,V.b)},f=(k,E,O,V,S)=>{u(k,E,O,S),u(k,O,V,S)},y=k=>Math.hypot((k[0]-t.lng)*r,(k[1]-t.lat)*i),d=Math.min(...[0,1].map(k=>Math.max(...e.map(E=>Math.abs((E[k]-(k?t.lat:t.lng))*(k?i:r))))))||1,g=Ia(4243),m=e.filter(k=>{const E=y(k)/d;return E<.6||g()>(E-.6)/.4});for(const[k,E,O,V,S,T]of m){const L=T&&T>3?Math.min(T,30):a0(h,O,V),st=(k-t.lng)*r,W=-(E-t.lat)*i,$=o(k,E)-n,rt=S*Math.PI/180,ct=[Math.sin(rt),-Math.cos(rt)],Et=[Math.cos(rt),Math.sin(rt)],Pt=(It,tt,jt)=>[st+ct[0]*It+Et[0]*tt,jt,W+ct[1]*It+Et[1]*tt],St=O/2,Rt=V/2;p.set(_a[Math.floor(h()*_a.length)]).multiplyScalar(.94+h()*.1);const X=p.clone().multiplyScalar(.9),gt=[[-St,-Rt],[St,-Rt],[St,Rt],[-St,Rt]];for(let It=0;It<4;It++){const[tt,jt]=gt[It],[Xt,Wt]=gt[(It+1)%4],Ft=$+L*.3;f(Pt(tt,jt,$),Pt(Xt,Wt,$),Pt(Xt,Wt,Ft),Pt(tt,jt,Ft),X),f(Pt(tt,jt,Ft),Pt(Xt,Wt,Ft),Pt(Xt,Wt,$+L),Pt(tt,jt,$+L),p)}const Y=new _t(Ea[Math.floor(h()*Ea.length)]).multiplyScalar(.95+h()*.1),Nt=Y.clone().multiplyScalar(.82),Ut=St+Fa,ut=Rt+Fa,C=Math.min(ut*n0,6),D=Math.max(0,Ut-ut),at=$+L+C,wt=[Pt(-Ut,-ut,$+L),Pt(Ut,-ut,$+L),Pt(Ut,ut,$+L),Pt(-Ut,ut,$+L)],$t=Pt(-D,0,at),xt=Pt(D,0,at);f(wt[0],wt[1],xt,$t,Y),f(wt[2],wt[3],$t,xt,Nt),u(wt[1],wt[2],xt,Y),u(wt[3],wt[0],$t,Nt)}const c=new Xe;c.setAttribute("position",new So(s,3)),c.setAttribute("color",new So(l,3)),c.computeVertexNormals();const v=new to(c,new ps({vertexColors:!0,flatShading:!0,side:Yo})),b=new ms(new gs(c,30),new ys({color:o0,transparent:!0,opacity:.45})),z=new fo;return z.add(v,b),z.traverse(k=>{k.frustumCulled=!1}),z.userData.ink=b.material,z}const r0="#eee0c6",xs="#ead6b8",Ms="#cbe4f8",Mn="#f4f1e6",i0="#b4c296",l0="#c6d1bd",c0="#dfeaf2",Ge="#3a2a1e",Vo=["#fbf0d9","#f8e9cb","#f8e8c8","#fcf3e0","#f6e4c0","#f9ecd2","#fbf1dc","#f7e6c5"],Ta=["#f2d7a8","#efcaa8"],Qo=["#eeaa7f","#e9a174","#f0b086","#e3976c","#f2b48b"],Zo="#faebd3",ia="#e6c88e",vn="#fbf3e6",Pa="#fff8ef",Ra="#ecdcbc",Po="#d9e3bd",Qn="#eadcbd",La="#7c7690",f0="#fdf5e8",h0=.3,Ca={lift:.3,sat:1.05},u0="#8f7862",d0="#8f7862",p0="#6b5747",m0="#b98a5c",g0="#9a6f47",y0="#e2ab85",v0="#efe2c6",Wa=["#f6eeda","#edd9b8","#e6c4a2"],b0="#b9cfd2",ks="#c3d2a0",Zn=["#999e50","#8a9248","#a3a657"],w0="#c4c56f",x0="#717a40",la="#a07c58",M0={azimuth:315,altitude:50},k0=(e=M0)=>{const t=e.azimuth*Math.PI/180,o=e.altitude*Math.PI/180;return new je(Math.sin(t)*Math.cos(o),Math.sin(o),-Math.cos(t)*Math.cos(o)).normalize()},Xn={landmark:1.6,eave:1.55,corner:1.05,side:1.15,ridge:.95,frame:.85,fine:.7,scallop:.7},z0=[["#7d7434","#a39c4d","#c3ba60","#dfd27c"],["#454a26","#636a35","#828648","#a5a561"],["#6d6c36","#a19c58","#cbc070","#e2d98c"],["#6b4a38","#9a7150","#bd8f63","#d6b084"]],A0="#2a1c11",S0="#a9d6f5",_0="#fdfbf6",E0="#9fbfd6",Na=.045,F0=.06,no=.48,I0=.42,Rn=.52,Jn=.15,T0=.045,Xo=64,Bt={plaster:0,roof:1,timber:2,stone:3,cover:5,band:6,window:7,opening:8,outline:9,outlineTri:10,garden:11},Yn=[650,3600],ta=[500,1300],P0=e=>({haze:[Math.max(Yn[0],e*1.3),Math.max(Yn[1],e*3)],ink:[Math.max(ta[0],e*1.2),Math.max(ta[1],e*2.6)]}),ho=()=>({uCenterW:{value:1e9},uMPerW:{value:0},uHaze:{value:new Ao(...Yn)},uInkFade:{value:new Ao(...ta)},uPx:{value:1},uResolution:{value:new Ao(1,1)},uFade:{value:1},uSunDir:{value:k0()},uHazeCol:{value:new _t(r0)},uShadeMul:{value:zs()},uNearFlags:{value:null},uGroundY:{value:null},uRise:{value:1},uDeep:{value:0},uFlat:{value:new Ao(Ca.lift,Ca.sat)},uEye:{value:new je(0,1e6,0)}});function zs(e=f0){const t=new _t(e);return new je(t.r,t.g,t.b)}const R0=`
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
}`,L0=`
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
const float ROUND = ${Jn.toFixed(3)};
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
  vec2 gq0 = q * vec2(${no.toFixed(2)}, ${Rn.toFixed(2)}) + id * 3.7;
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
  c3 = mix(c3, pen3, mix(0.7, 0.92, penSee) * max(cliff, 0.85 * edge));   // the arc of each lower end, in ink (12-21 flat look: the pen draws the tiles now the light does less, 0.55)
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
      vec2 perM = 1.0 / vec2(${no.toFixed(2)}, ${Rn.toFixed(2)});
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
    float t = vRuv.y / ${I0.toFixed(2)};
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
    float big = smoothstep(1.5, 5.0, 1.0 / max(fwb.x, fwb.y));   // 12-21 (Astra round 3): the pen stays on the far blocks longer (2.5-7), no confetti town
    col = mix(col, col * vec3(0.5, 0.4, 0.33), 0.62 * pe * big);   // 12-21 flat look: lighter (0.75 of a darker pen): from the mid view the town beyond read as a wire net (Astra)
  }

  col *= 1.0 - ${F0.toFixed(2)} * (1.0 - min(1.0, vHeight / 4.0));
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
      col *= mix(vec3(1.0), vec3(0.88, 0.81, 0.71), plasterish);
      float bsp = 0.5 * exp2(floor(log2(max(dist, 8.0) / 16.0)));
      float bc = (along * 0.8 + vWorld.y) / bsp;
      float bw = max(fwidth(bc), 1e-5);
      float bpx = (0.5 - abs(fract(bc) - 0.5)) / bw;                  // pixels to the stroke's middle
      float bline = 1.0 - smoothstep(0.7, 1.6, bpx);                   // a stroke a good 2 px wide: whole, never a row of dots
      float keep = step(0.45, hash(vec2(floor(bc + 0.5), 5.7)));       // one stroke in two, at random
      float bsee = smoothstep(8.0, 13.0, 1.0 / bw) * (1.0 - smoothstep(90.0, 160.0, dist));
      col = mix(col, col * vec3(0.62, 0.52, 0.42), 0.36 * bline * keep * bsee * plasterish);   // 12-21 (Astra round 3): the hatching under the eaves from further off (14-20 px a stroke) and darker (0.22)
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

  // Bart 12-21, "the preferred flat look": a transparent wash on white paper. The colour loses a little of its strength and
  // the paper shows through the lights (not the pen and the deep shade: a dark stays a dark), so the town reads as the
  // target's pale cream and peach instead of a rendered beige and brick.
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(lum), col, uFlat.y);
  col += (1.0 - col) * uFlat.x * smoothstep(0.04, 0.35, lum) * (0.35 + 0.65 * smoothstep(0.35, 0.7, lum));   // the paler a wash, the more paper: the walls go to cream, the roofs keep their clay
  float haze = uMPerW > 0.0 ? smoothstep(uHaze.x, uHaze.y, vW * uMPerW) : 0.0;
  col = mix(col, uHazeCol, haze * 0.85);
  // and the paper itself: a fine tooth and a softer cloud, fixed to the sheet (the screen), as a painting's paper is
  vec2 sp = gl_FragCoord.xy;
  col *= 1.0 + 0.012 * (vnoise(sp * 0.4) - 0.5) + 0.025 * (vnoise(sp * 0.06 + 11.0) - 0.5);   // step 10: a finer tooth (0.03 read as stipple)

  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;function Wo(e=ho(),t={}){const o=new No({uniforms:e,vertexShader:R0,fragmentShader:L0,vertexColors:!0,side:Yo,transparent:!1,depthWrite:!0,depthTest:!0});return o.defines={},t.variants&&(o.defines.VARIANTS=""),t.hideNear&&(o.defines.HIDE_NEAR=""),o}const qa=19,Oa=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],C0=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],W0=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2];function tn(e=0){const t=[],o=[],r=[],i=[];let n=0;const h=(p,u,f,y,d=1,g=null)=>{let m=C0(Oa(u,p),Oa(f,p)),[c,v,b]=g??[[0,0],[0,0],[0,0]];const z=W0(m,y)<0;z&&([u,f]=[f,u],[v,b]=[b,v],m=m.map(S=>-S));const k=Math.hypot(...m);if(k<1e-12)return;let[E,O,V]=Array.isArray(d)?d:[d,d,d];z&&([O,V]=[V,O]);for(const[S,T,L]of[[p,c,E],[u,v,O],[f,b,V]])t.push(S[0],S[1],S[2]),o.push(m[0]/k,m[1]/k,m[2]/k),r.push(L,L,L),i.push(T[0],T[1]);n++};return{tri:h,quad:(p,u,f,y,d,g=1,m=null)=>{h(p,u,f,d,g,m&&[m[0],m[1],m[2]]),h(p,f,y,d,g,m&&[m[0],m[2],m[3]])},finish:()=>{const p=new Xe,u=t.length/3;return p.setAttribute("position",new Ct(new Float32Array(t),3)),p.setAttribute("normal",new Ct(new Float32Array(o),3)),p.setAttribute("color",new Ct(new Float32Array(r),3)),p.setAttribute("height",new Ct(new Float32Array(u).fill(10),1)),p.setAttribute("mat",new Ct(new Float32Array(u).fill(e),1)),p.setAttribute("ruv",new Ct(new Float32Array(i),2)),p.userData.triangles=n,p},count:()=>n}}function ao(e,t,o,r,i,n){e.push(o[0],o[1],o[2],0,r[0],r[1],r[2],0,i[0],i[1],i[2],0,t[0],t[1],t[2],1,n.r,n.g,n.b)}function ko(e,t,o,r=256){let i=null;const n=new fo;n.name=`piece-${o}`;const h=s=>{i&&(n.remove(i),i.dispose()),i=new vs(e,t,s),i.instanceColor=new bs(new Float32Array(s*3),3),i.frustumCulled=!1,i.name=o,i.count=0,n.add(i)};return h(r),{object:n,get mesh(){return i},get count(){return i.count},triangles:()=>i.count*(e.userData.triangles??0),fill(s){let l=0;for(const y of s)l+=y.length/qa;l>i.instanceMatrix.count&&h(Math.ceil(l*1.3));const p=i.instanceMatrix.array,u=i.instanceColor.array;let f=0;for(const y of s)for(let d=0;d<y.length;d+=qa,f++){for(let g=0;g<16;g++)p[f*16+g]=y[d+g];u[f*3]=y[d+16],u[f*3+1]=y[d+17],u[f*3+2]=y[d+18]}i.count=l,i.visible=l>0,i.instanceMatrix.needsUpdate=!0,i.instanceColor.needsUpdate=!0},dispose(){i.dispose(),e.dispose()}}}const pn=.15,Ln=.17,As=(e,t)=>Array.from({length:t+1},(o,r)=>{const i=Math.PI*(1-r/t);return[Math.cos(i)*e,Math.sin(i)*e]});function N0(){const e=tn(Bt.plaster),t=Jn+.004,o=-.1,r=.08,i=As(1,4).map(([s,l])=>[s*no*.47,l*Jn-t]);for(let s=0;s<4;s++){const[l,p]=[i[s],i[s+1]],u=[(l[0]+p[0])/2,(l[1]+p[1])/2+t,0];e.quad([l[0],l[1],o],[p[0],p[1],o],[p[0],p[1],r],[l[0],l[1],r],u,1)}const n=[0,-t+.012,r];for(let s=0;s<4;s++)e.tri(n,[i[s][0],i[s][1],r],[i[s+1][0],i[s+1][1],r],[0,0,1],[.12,s===0?.3:.38,s===3?.3:.38]);const h=no/2;return e.quad([-h,-t,r+.01],[h,-t,r+.01],[h,-.004,-.06],[-h,-.004,-.06],[0,1,1],.6),e.finish()}function q0(){const e=tn(Bt.cover),t=As(1,4);for(let o=0;o<4;o++){const[r,i]=[t[o],t[o+1]],n=[(r[0]+i[0])/2,(r[1]+i[1])/2,0];e.quad([r[0],r[1],0],[i[0],i[1],0],[i[0],i[1],1],[r[0],r[1],1],n,1,[[0,0],[0,0],[0,Xo],[0,Xo]])}for(const[o,r]of[[0,-1],[1,1]])for(let i=1;i<4;i++)e.tri([t[0][0],t[0][1],o],[t[i][0],t[i][1],o],[t[i+1][0],t[i+1][1],o],[0,0,r],.9);return e.finish()}function O0(){const e=tn(Bt.plaster),t=[[-.07,0],[-.11,.13],[-.08,.23],[0,.3],[.08,.23],[.11,.13],[.07,0]],o=.06,r=.01;for(let i=0;i<t.length-1;i++){e.tri([0,0,o],[t[i][0],t[i][1],o],[t[i+1][0],t[i+1][1],o],[0,0,1],1);const n=[(t[i][0]+t[i+1][0])/2,(t[i][1]+t[i+1][1])/2-.12,0];e.quad([t[i][0],t[i][1],r],[t[i+1][0],t[i+1][1],r],[t[i+1][0],t[i+1][1],o],[t[i][0],t[i][1],o],n,.85)}return e.tri([t[0][0],0,r],[t[3][0],t[3][1],r],[t[6][0],0,r],[0,0,-1],.8),e.tri([t[1][0],t[1][1],r],[t[3][0],t[3][1],r],[t[5][0],t[5][1],r],[0,0,-1],.8),e.finish()}const Ro=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Lo=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],mn=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],bn=e=>{const t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function gn(e,t,o){const r=Ro(t,e),i=Math.hypot(...r)||1,n=[r[0]/i,r[1]/i,r[2]/i],h=Ro(o,e),s=mn(h,n),l=bn([h[0]-n[0]*s,h[1]-n[1]*s,h[2]-n[2]*s]);let p=Lo(n,l);return p[1]<0&&(p=p.map(u=>-u)),{e:n,f:l,n:p,len:i,uv:u=>{const f=Ro(u,e);return[mn(f,n)-i/2,mn(f,l)]}}}const D0=e=>e<.5?0:2*Math.floor((e/2-.16)/no)+1;function H0(e,t,o,r,i,n=null,h=i){const s=gn(t,o,r),l=D0(s.len),p=s.f.map(m=>-m),u=s.n,f=Lo(u,p),y=[0,1,0],d=bn([s.e[0],0,s.e[2]]);let g=Lo(d,y);mn(g,p)<0&&(g=g.map(m=>-m));for(let m=-(l-1)/2;m<=(l-1)/2;m++){const c=s.len/2+m*no,v=[t[0]+s.e[0]*c,t[1]+s.e[1]*c,t[2]+s.e[2]*c];ao(e,v,f,u,p,i),n&&ao(n,[v[0]+u[0]*.02,v[1]+u[1]*.02,v[2]+u[2]*.02],Lo(y,g),y,g,h)}return l}function $0(e,t,o,r,i=pn){const n=Math.hypot(...Ro(o,t));if(n<.3)return;const h=.8*i/n,s=Ro(o,t);t=[t[0]-s[0]*h,t[1]-s[1]*h,t[2]-s[2]*h],o=[o[0]+s[0]*h,o[1]+s[1]*h,o[2]+s[2]*h];const l=Ro(o,t);let p=Lo([0,1,0],l);Math.hypot(...p)<1e-6&&(p=[1,0,0]),p=bn(p);const u=bn(Lo(l,p)),f=.25*i;ao(e,[t[0]-u[0]*f,t[1]-u[1]*f,t[2]-u[2]*f],p.map(y=>y*i),u.map(y=>y*i),l,r)}function j0(){const e=tn(Bt.timber),t=.5,o=[[[-t,-t,t],[t,-t,t],[t,t,t],[-t,t,t],[0,0,1],1],[[-t,-t,-t],[t,-t,-t],[t,t,-t],[-t,t,-t],[0,0,-1],1],[[t,-t,-t],[t,-t,t],[t,t,t],[t,t,-t],[1,0,0],1],[[-t,-t,-t],[-t,-t,t],[-t,t,t],[-t,t,-t],[-1,0,0],1],[[-t,t,-t],[t,t,-t],[t,t,t],[-t,t,t],[0,1,0],1.04],[[-t,-t,-t],[t,-t,-t],[t,-t,t],[-t,-t,t],[0,-1,0],.78]];for(const[r,i,n,h,s,l]of o)e.quad(r,i,n,h,s,l);return e.finish()}const wn=[0,1,0],co=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],ea=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function $e(e,t,o,r,i,n,h,s,l){ao(e,t.at(o,r,i),co(t.dir,n),co(wn,h),co(t.out,s),l)}function wo(e,t,o,r,i,n){const h=t.at(o[0],o[1],o[2]),s=t.at(r[0],r[1],r[2]),l=[s[0]-h[0],s[1]-h[1],s[2]-h[2]],p=Math.hypot(...l);if(p<1e-6)return;let u=ea(l,Math.abs(l[1])/p>.99?t.out:wn);const f=Math.hypot(...u)||1;u=co(u,i/f);let y=ea(u,l);const d=Math.hypot(...y)||1;y=co(y,i/d),ao(e,[(h[0]+s[0])/2,(h[1]+s[1])/2,(h[2]+s[2])/2],l,y,u,n)}const Qe={w:.36,h:1.15,t:.04},Da=[0,20,150,168];function U0(e,t,o,r,i,n,h,s){const l=h*Math.PI/180,p=-n*Math.cos(l),u=Math.sin(l),f=[o+n*i,.03],y=f[0]+p*Qe.w/2,d=f[1]+u*Qe.w/2,g=[t.dir[0]*p+t.out[0]*u,0,t.dir[2]*p+t.out[2]*u];let m=ea(g,wn);m[0]*t.out[0]+m[2]*t.out[2]<0&&(m=co(m,-1)),ao(e,t.at(y,r+Qe.h/2,d),co(g,Qe.w),co(wn,Qe.h),co(m,Qe.t),s);const c=[];for(const b of[.22,.78]){const z=r+Qe.h*b,k=E=>{const O=t.at(f[0]+p*Qe.w*E,z,f[1]+u*Qe.w*E);return[O[0]+m[0]*.03,O[1],O[2]+m[2]*.03]};c.push([k(.08),k(.92)])}const v=b=>{const z=t.at(f[0]+p*Qe.w*.5,b,f[1]+u*Qe.w*.5);return[z[0]+m[0]*.03,z[1],z[2]+m[2]*.03]};return c.push([v(r+.04),v(r+Qe.h-.04)]),c}function B0(e,t,o,r,i,n,h,s,l){const u=i+.14,f=r-o,y=(o+r)/2,d=[],g=f>3.6,m=g?.13:.08,c=g?.12:.08,v=g?.085:.05;$e(e,t,y,i+.14/2+.02,n/2,f,.1,n,s);const b=g?Math.max(5,Math.round(f/.9)+1):f>2.8?4:3;for(let S=0;S<b;S++)$e(e,t,o+.12+(f-.24)*S/(b-1),i-.05,(n+.12)/2,.12,.14,n+.12,l);g&&$e(e,t,y,i-.02,n+.02,f+.1,.2,.1,l);const z=n-.05,k=g?Math.max(3,Math.round(f/1.25)):0,E=g?Array.from({length:k+1},(S,T)=>o+.06+(f-.12)*T/k):f>2.6?[o+.05,y,r-.05]:[o+.05,r-.05];for(const S of E)$e(e,t,S,u+h/2+(g?.06:0),z,m,h+(g?.12:0),m,s);for(const S of[o+.05,r-.05])$e(e,t,S,u+h/2,.05,m,h,m,l);for(const[S,T]of[[u+h,c],[u+.12,g?.09:.06]]){$e(e,t,y,S,z,f,T,g?.11:.08,s);for(const L of[o+.05,r-.05])$e(e,t,L,S,n/2,.07,T,n,l)}const O=u+.15,V=u+h-.04;for(let S=0;S<E.length-1;S++){const[T,L]=[E[S]+m/2,E[S+1]-m/2];wo(e,t,[T,O,z],[L,V,z],v,s),wo(e,t,[T,V,z],[L,O,z],v,s),g||d.push([t.at(T,O,z+.04),t.at(L,V,z+.04)],[t.at(T,V,z+.04),t.at(L,O,z+.04)])}for(const S of[o+.05,r-.05])wo(e,t,[S,O,.08],[S,V,z-.04],v,l),wo(e,t,[S,V,.08],[S,O,z-.04],v,l);if(g){const S=E.filter((T,L)=>L===0||L===E.length-1||L%2===0);for(const T of S){const L=Math.min(Math.max(T,o+.25),r-.25);$e(e,t,L,i-.55,.05,.16,.95,.1,l),wo(e,t,[L,i-.92,.1],[L,i-.1,n*.78],.11,l),wo(e,t,[L,i-.13,.08],[L,i-.13,n*.85],.1,l)}}else for(const S of[o+.3,r-.3])wo(e,t,[S,i-.8,.04],[S,i-.1,n*.82],.1,l);return d}const oa=1e-9,Ha=e=>{let t=0;for(let o=0;o<e.length;o++){const r=e[o],i=e[(o+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t};function G0(e){let t=e.map(s=>[s[0],s[1]]),o=e.map((s,l)=>l),r=e.map((s,l)=>l);if(Ha(t)<0){const s=t.length;t=t.slice().reverse(),o=t.map((l,p)=>(2*s-2-p)%s),r=r.slice().reverse()}const i=[],n=[{pts:t,src:o,vid:r}];let h=0;for(;n.length&&h++<40;){const s=n.pop(),l=s.pts.length;if(l<3)continue;let p=-1;for(let c=0;c<l&&p<0;c++){const v=s.pts[(c+l-1)%l],b=s.pts[c],z=s.pts[(c+1)%l],k=[b[0]-v[0],b[1]-v[1]],E=[z[0]-b[0],z[1]-b[1]],O=Math.hypot(...k)*Math.hypot(...E);O>oa&&(k[0]*E[1]-k[1]*E[0])/O<-.1&&(p=c)}if(p<0||l<4){i.push(s);continue}const u=s.pts[p],f=s.pts[(p+l-1)%l],y=[u[0]-f[0],u[1]-f[1]];let d=null;for(let c=0;c<l;c++){if(c===p||c===(p+l-1)%l)continue;const v=s.pts[c],b=s.pts[(c+1)%l],z=[b[0]-v[0],b[1]-v[1]],k=y[0]*z[1]-y[1]*z[0];if(Math.abs(k)<oa)continue;const E=((v[0]-u[0])*z[1]-(v[1]-u[1])*z[0])/k,O=((v[0]-u[0])*y[1]-(v[1]-u[1])*y[0])/k;E>1e-6&&O>=-1e-6&&O<=1+1e-6&&(!d||E<d.t)&&(d={t:E,m:c,s:O,at:[u[0]+y[0]*E,u[1]+y[1]*E]})}if(!d){i.push(s);continue}const g={pts:[],src:[],vid:[]},m={pts:[],src:[],vid:[]};for(let c=p;g.pts.push(s.pts[c]),g.src.push(s.src[c]),g.vid.push(s.vid[c]),c!==d.m;c=(c+1)%l);d.s<1-1e-6?(g.pts.push(d.at),g.src.push(-1),g.vid.push(-1)):g.src[g.src.length-1]=-1,d.s<1-1e-6&&(m.pts.push(d.at),m.src.push(s.src[d.m]),m.vid.push(-1));for(let c=(d.m+1)%l;c!==p;c=(c+1)%l)m.pts.push(s.pts[c]),m.src.push(s.src[c]),m.vid.push(s.vid[c]);m.pts.push(u),m.src.push(-1),m.vid.push(s.vid[p]),n.push(g,m)}return i.push(...n),i.filter(s=>s.pts.length>=3&&Math.abs(Ha(s.pts))>.02)}const Cn=(e,t,o)=>{const r=[],i=e.length;for(let n=0;n<i;n++){const h=e[n],s=e[(n+1)%i],l=t(h),p=t(s),u=l<=1e-9,f=p<=1e-9;if(u&&r.push(h),u!==f){const y=l/(l-p),d={x:h.x+(s.x-h.x)*y,z:h.z+(s.z-h.z)*y,label:u?o:h.label};r.push(d)}}return r};function V0(e,t,o=null,r=null){const i=e.length,n=e.map((d,g)=>{const m=e[(g+1)%i],c=Math.hypot(m[0]-d[0],m[1]-d[1])||1,v=(m[0]-d[0])/c,b=(m[1]-d[1])/c;return{a:d,nx:-b,nz:v,len:c}}),h=(d,g,m)=>(g-n[d].a[0])*n[d].nx+(m-n[d].a[1])*n[d].nz,s=d=>n[d].len<1?0:t[d].over||0;let l=e.map((d,g)=>{const m=(g+i-1)%i,c=s(m),v=s(g);if(o?.has(g))return{x:d[0],z:d[1],label:`P${g}`};const b=n[m].nx*n[g].nz-n[m].nz*n[g].nx;if(Math.abs(b)<.2){const S=Math.min(c,v),T=n[m].nx+n[g].nx,L=n[m].nz+n[g].nz,st=Math.hypot(T,L)||1;return{x:d[0]-T/st*S,z:d[1]-L/st*S,label:`P${g}`}}const z=(-c*n[g].nz+v*n[m].nz)/b,k=(-v*n[m].nx+c*n[g].nx)/b,E=Math.hypot(z,k),O=1.5*Math.max(c,v,.01),V=E>O?O/E:1;return{x:d[0]+z*V,z:d[1]+k*V,label:`P${g}`}});for(let d=0;d<i;d++)s(d)>0||n[d].len<.05||(l=Cn(l,g=>-h(d,g.x,g.z),`P${d}`));for(const d of r??[])l=Cn(l,g=>-((g.x-d.a[0])*d.n[0]+(g.z-d.a[1])*d.n[1]),`P${d.edge}`);const p=[],u=new Map;for(let d=0;d<i;d++){if(!t[d].eave||n[d].len<.05)continue;const g=p.find(m=>n[d].nx*n[m].nx+n[d].nz*n[m].nz>.9995&&Math.abs(h(m,n[d].a[0],n[d].a[1]))<.05);if(g!==void 0){u.get(g).push(d);continue}p.push(d),u.set(d,[d])}const f=[];let y=0;for(const d of p){let g=l;for(const m of p)if(m!==d&&(g=Cn(g,c=>h(d,c.x,c.z)-h(m,c.x,c.z),`F${m}`),g.length<3))break;if(!(g.length<3)){g=g.map(m=>({...m,d:h(d,m.x,m.z)}));for(const m of g)y=Math.max(y,m.d);f.push({edge:d,group:u.get(d),ring:g})}}return{faces:f,maxD:y,dist:h,eaves:p}}function K0(e,t,o){const r=e.length,i=e[t],n=e[(t+1)%r];if(!o.eaves.length)return[{t:0,d:0},{t:1,d:0}];const h=p=>{const u=i[0]+(n[0]-i[0])*p,f=i[1]+(n[1]-i[1])*p;let y=1/0;for(const d of o.eaves)y=Math.min(y,o.dist(d,u,f));return Math.max(0,y)},s=[0,1],l=o.eaves.map(p=>[o.dist(p,i[0],i[1]),o.dist(p,n[0],n[1])]);for(let p=0;p<l.length;p++)for(let u=p+1;u<l.length;u++){const f=l[p][0]-l[u][0],y=l[p][1]-l[u][1];if(Math.abs(f-y)<oa)continue;const d=f/(f-y);d>1e-4&&d<1-1e-4&&s.push(d)}return s.sort((p,u)=>p-u),s.filter((p,u)=>u===0||p-s[u-1]>1e-4).map(p=>({t:p,d:h(p)}))}const lo=3.2,Wn=.45,Q0=.2,Z0=.25,$a=Math.tan(15*Math.PI/180),X0=Math.tan(22*Math.PI/180),ca=1.5,J0=12,Y0=60;let ja=0;function Ss(e,t,o="house"){const r=Math.min(Number.isFinite(e)?Math.max(0,e):0,J0),i=Math.min(Number.isFinite(t)?Math.max(0,t):0,Y0);return(r!==e&&e>0||i!==t&&t>0)&&(!ja&&typeof console<"u"&&console.warn(`[city] ${o}: walls ${e?.toFixed?.(1)} m + ${t?.toFixed?.(1)} m under the ground cut to ${r.toFixed(1)} + ${i.toFixed(1)} (a bad ground height; more may follow unlogged)`),ja++),{podium:r,deep:i}}const tr=.5,er=350,or=["insula","domus","shop","warehouse"],Ua=.12,Ba=.9,Io=1.4,an=2.7,nr=.1,Ga=1.3,ar=.45,we=.04,He=1,sr=3,Ve=e=>{let t=e>>>0||1;return()=>(t^=t<<13,t^=t>>>17,t^=t<<5,(t>>>0)%1e5/1e5)},$o=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],rr=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],ir=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],fe=(e,t,o)=>Math.max(t,Math.min(o,e)),Be=[0,1,0];function _s(e){const t=e.polygon.map(d=>[d[0],d[1]]);t.length>1&&t[0][0]===t[t.length-1][0]&&t[0][1]===t[t.length-1][1]&&t.pop();const o=t.length,r=new Set(e.shared??[]),i=t.reduce((d,g)=>d+g[0],0)/o,n=t.reduce((d,g)=>d+g[1],0)/o,h=e.front??[i,n],s=d=>{const g=t[d],m=t[(d+1)%o],c=m[0]-g[0],v=m[1]-g[1],b=c*c+v*v||1,z=fe(((h[0]-g[0])*c+(h[1]-g[1])*v)/b,0,1);return Math.hypot(h[0]-(g[0]+z*c),h[1]-(g[1]+z*v))};let l=-1;for(let d=0;d<o;d++)!r.has(d)&&(l<0||s(d)<s(l))&&(l=d);l<0&&(l=0);let p=0;for(let d=0;d<o;d++)p+=t[d][0]*t[(d+1)%o][1]-t[(d+1)%o][0]*t[d][1];p=Math.abs(p)/2;const u=t[l],f=t[(l+1)%o],y=Math.hypot(f[0]-u[0],f[1]-u[1])||1;return{poly:t,n:o,street:l,cx:i,cz:n,area:p,width:y,depth:p/y}}function lr(e,t){if(Math.max(1,e.floors|0||2)>=3)return"insula";if(e.shops)return"shop";const r=((e.seed??1)>>>3)%10;return t.area>=150&&r<2?"warehouse":t.area>=95&&t.depth>=9?"domus":"shop"}function cr(e,t,o,r=Ve(e.seed??1),i={}){const n=i.detail?1:0,h=n===1&&i.eaves!==!1,s=Ve(((e.seed??1)>>>0^2654435769)>>>0),l=_s(e),{poly:p,n:u,street:f,cx:y,cz:d}=l,g=or.includes(e.type)?e.type:lr(e,l),m=new Set(e.shared??[]),c=Math.max(1,e.floors|0||2),v=t-ca-(e.podium??0),b=Math.max(0,e.deep??0),z=v-b,k=t+c*lo;e.front;const E=new _t(r()<.125?Ta[Math.floor(r()*Ta.length)]:Vo[Math.floor(r()*Vo.length)]),O=new _t(Qo[Math.floor(r()*Qo.length)]).multiplyScalar(.93+r()*.12),V=a=>({eave:a.clone().multiplyScalar(1.03),ridge:a.clone().multiplyScalar(.94)}),S=O.clone().multiplyScalar(.7),T=V(O),L=V(O.clone().multiplyScalar(.94+r()*.1)),st=$a+r()*(X0-$a),W=new _t(y0).multiplyScalar(.95+r()*.1),$=(g==="warehouse"?r()<.6:g==="insula"&&r()<.15)&&!e.monument;e.monument&&E.set(Zo).lerp(new _t(Vo[0]),.4);const rt=g==="warehouse"&&$?W:E,ct=$?W:E,Et=rt.clone().multiplyScalar(.76),Pt=rt.clone().multiplyScalar(.88),St=ct.clone().multiplyScalar(.88),Rt=ct.clone().multiplyScalar(.74),X=E.clone().multiplyScalar(1.05),gt=E.clone().multiplyScalar(.86),Y=new _t(d0),Nt=new _t(u0),Ut=new _t(m0),ut=new _t(g0),C=new _t(Zo);new _t(la);const D=[],at=[],wt=[],$t=[],xt=[],It=[],tt=[],jt=[],Xt=[],Wt=[],Ft={eave:[],imbrex:[],antefix:[],box:[],amphora:[],dolium:[],bowl:[],bushA:[],bushB:[],smallTree:[]};let Me=0,ye=0,ze=0,he=0,ee=0,me=0;const ge=Ve(((e.seed??1)>>>0^5370206)>>>0),Ae=Ve(((e.seed??1)>>>0^239589)>>>0),Ce=Ve(((e.seed??1)>>>0^41953)>>>0),ft=(a,w,M,R,H,q=0,P=Bt.plaster,j=null)=>{let[_,Z,it]=Array.isArray(H)?H:[H,H,H],[lt,I,G]=j??[null,null,null],F=rr($o(w,a),$o(M,a));ir(F,R)<0&&([w,M]=[M,w],[Z,it]=[it,Z],[I,G]=[G,I],F=[-F[0],-F[1],-F[2]]);const mt=Math.hypot(...F);if(!(mt<1e-9)){F=F.map(Lt=>Lt/mt);for(const[Lt,Yt,ne]of[[a,_,lt],[w,Z,I],[M,it,G]])D.push(Lt[0],Lt[1],Lt[2]),at.push(F[0],F[1],F[2]),wt.push(Yt.r,Yt.g,Yt.b),$t.push(b>0&&Lt[1]<v-1e-4?Lt[1]-v:Math.max(0,Lt[1]-t)),xt.push(q),It.push(P),tt.push(ne?ne[0]:0,ne?ne[1]:0);Me++}},qt=(a,w,M,R,H,q,P,j)=>{ft(a,w,M,H,q,P,j),ft(a,M,R,H,q,P,j)},x=(a,w,M,R,H)=>{const q=gn(a,w,M);ft(a,w,M,Be,[H.eave,H.eave,H.ridge],0,Bt.roof,[q.uv(a),q.uv(w),q.uv(M)]),R&&ft(a,M,R,Be,[H.eave,H.ridge,H.ridge],0,Bt.roof,[q.uv(a),q.uv(M),q.uv(R)])},N=(a,w,M)=>{M&&jt.push([a[0],a[1],a[2],w[0],w[1],w[2],M])},Q=O.clone().multiplyScalar(1.06),yt=(a,w,M,R,H=T)=>{!h||!R||H0(Ft.eave,a,w,M,H.eave,R==="eave"&&g==="domus"&&!e.back&&!e.court?Ft.antefix:null,Q)},zt=(a,w,M,R,H=T)=>{if(!R)return;if(!h){N(a,w,R);return}yt(a,w,M,R,H);const q=gn(a,w,M),P=q.f.map(it=>-it),j=q.n,_=[j[1]*P[2]-j[2]*P[1],j[2]*P[0]-j[0]*P[2],j[0]*P[1]-j[1]*P[0]],Z=(it,lt,I,G)=>[it[0]+_[0]*lt+j[0]*I+P[0]*G,it[1]+_[1]*lt+j[1]*I+P[1]*G,it[2]+_[2]*lt+j[2]*I+P[2]*G];N(Z(a,0,-.155,.085),Z(w,0,-.155,.085),R)},ae=O.clone().multiplyScalar(.99),Kt=(a,w,M=pn)=>{n&&$0(Ft.imbrex,a,w,ae,M)},Te=a=>{const w=p[a],M=p[(a+1)%u],R=Math.hypot(M[0]-w[0],M[1]-w[1]),H=(M[0]-w[0])/(R||1),q=(M[1]-w[1])/(R||1);let P=q,j=-H;return(y-(w[0]+M[0])/2)*P+(d-(w[1]+M[1])/2)*j>0&&(P=-P,j=-j),{len:R,out:[P,0,j],dir:[H,0,q],sh:o?.[a]??0,at:(Z,it,lt=0)=>[w[0]+H*Z+P*lt,it,w[1]+q*Z+j*lt]}},Dt=(a,w,M,R,H,q,P=0,j=a.sh,_=Bt.plaster)=>qt(a.at(w,R,P),a.at(M,R,P),a.at(M,H,P),a.at(w,H,P),a.out,q,j,_),ue=(a,w,M,R,H,q,P=we,j=Bt.window)=>{const _=a.at(w,R,P),Z=a.at(M,R,P),it=a.at(M,H,P),lt=a.at(w,H,P);ft(_,Z,it,a.out,q,a.sh,j,[[0,0],[1,0],[1,1]]),ft(_,it,lt,a.out,q,a.sh,j,[[0,0],[1,1],[0,1]])},Je=a=>{const w=k-.05;if(!n){Dt(a,0,a.len,k-He,w,Et,0,a.sh,Bt.band);return}Dt(a,0,a.len,k-He,k-He*.55,Pt,0,a.sh,Bt.band),Dt(a,0,a.len,k-He*.55,w,Et,0,a.sh,Bt.band)},so=(a,w,M,R,H,q,P)=>{const j=[...new Set([R,H,...P.flatMap(F=>[F.y0,F.y1])])].filter(F=>F>=R&&F<=H).sort((F,mt)=>F-mt);let _=null;for(let F=0;F<j.length-1;F++){const mt=j[F],Lt=j[F+1];if(Lt-mt<1e-6)continue;const Yt=P.filter(vt=>vt.y0<=mt+1e-6&&vt.y1>=Lt-1e-6).sort((vt,et)=>vt.s0-et.s0);if(!Yt.length){_??=mt;continue}_!==null&&(Dt(a,w,M,_,mt,q),_=null);let ne=w;for(const vt of Yt)vt.s0>ne+1e-4&&Dt(a,ne,vt.s0,mt,Lt,q),ne=Math.max(ne,vt.s1);ne<M-1e-4&&Dt(a,ne,M,mt,Lt,q)}_!==null&&Dt(a,w,M,_,H,q);const Z=q.clone().multiplyScalar(.9),it=q.clone().multiplyScalar(.78),lt=q.clone().multiplyScalar(1.02),I=a.dir,G=[-I[0],0,-I[2]];for(const F of P){const mt=-F.depth;F.bare?ue(a,F.s0,F.s1,F.y0,F.y1,F.back,mt):Dt(a,F.s0,F.s1,F.y0,F.y1,F.back,mt,1,Bt.opening),qt(a.at(F.s0,F.y0),a.at(F.s0,F.y0,mt),a.at(F.s0,F.y1,mt),a.at(F.s0,F.y1),I,Z,a.sh),qt(a.at(F.s1,F.y0),a.at(F.s1,F.y0,mt),a.at(F.s1,F.y1,mt),a.at(F.s1,F.y1),G,Z,a.sh),qt(a.at(F.s0,F.y1),a.at(F.s1,F.y1),a.at(F.s1,F.y1,mt),a.at(F.s0,F.y1,mt),[0,-1,0],it,1),qt(a.at(F.s0,F.y0),a.at(F.s1,F.y0),a.at(F.s1,F.y0,mt),a.at(F.s0,F.y0,mt),Be,lt,a.sh);const Lt=[a.at(F.s0,F.y0,.02),a.at(F.s1,F.y0,.02),a.at(F.s1,F.y1,.02),a.at(F.s0,F.y1,.02)];for(let Yt=0;Yt<4;Yt++)N(Lt[Yt],Lt[(Yt+1)%4],F.bare?"fine":"frame");F.frame&&(Dt(a,F.s0-.12,F.s0,F.y0,F.y1,A,.012),Dt(a,F.s1,F.s1+.12,F.y0,F.y1,A,.012),Dt(a,F.s0-.12-.05,F.s1+.12+.05,F.y1,F.y1+.16,A,.012),N(a.at(F.s0-.12-.05,F.y1+.16,.012+.01),a.at(F.s1+.12+.05,F.y1+.16,.012+.01),"frame"))}},uo=(a,w,M,R,H,q,P=.95)=>{const j=fe(Math.floor(a.len/an),1,6),_=fe(q,2,a.len-1),Z=fe(a.len/j*(R+.5),_/2+.3,a.len-_/2-.3),it=Z-_/2,lt=Z+_/2,I=t+H*lo+.25,G=.14,F=.95;if(w.push({s0:Z-.5,s1:Z+.5,y0:I+G,y1:Math.min(I+G+2,k-He),depth:.25,back:Y}),n){for(const[mt,Lt]of B0(Ft.box,a,it,lt,I,P,F,Ut,ut))N(mt,Lt,"fine");N(a.at(it,I+G+F+.04,P),a.at(lt,I+G+F+.04,P),"side"),N(a.at(it,I-.02,P+.02),a.at(lt,I-.02,P+.02),"side")}else{Dt(a,Z-.5,Z+.5,I+G,I+G+2,Y,we,1,Bt.opening),qt(a.at(it,I+G,0),a.at(lt,I+G,0),a.at(lt,I+G,P),a.at(it,I+G,P),Be,Ut,0,Bt.timber),qt(a.at(it,I,0),a.at(lt,I,0),a.at(lt,I,P),a.at(it,I,P),[0,-1,0],ut,1,Bt.timber),Dt(a,it,lt,I,I+G+F,Ut,P);for(const mt of[it,lt]){const Lt=mt===it?[-1,1]:[1,-1],Yt=$o(a.at(Lt[0],0,0),a.at(0,0,0));qt(a.at(mt,I,0),a.at(mt,I,P),a.at(mt,I+G+F,P),a.at(mt,I+G+F,0),Yt,ut,a.sh,Bt.timber),ft(a.at(mt+Lt[1]*.25,I,0),a.at(mt+Lt[1]*.25,I,P*.9),a.at(mt+Lt[1]*.25,I-.75,0),Yt,ut,1,Bt.timber)}N(a.at(it,I+G+F,P),a.at(lt,I+G+F,P),"corner"),N(a.at(it,I,P),a.at(lt,I,P),"corner"),N(a.at(it,I,P),a.at(it,I+G+F,P),"corner"),N(a.at(lt,I,P),a.at(lt,I+G+F,P),"corner")}M.push({f:H,k:R}),Wt.includes("balcony")||Wt.push("balcony")},te=Ba/2,Ne=(a,w,M,R=[],H=1,q=!1)=>{const P=fe(Math.floor(a.len/an),1,6),j=a.len/P;let _=0;for(let Z=H;Z<c;Z++)for(let it=0;it<P&&_<w;it++){if(M&&[].concat(M).some(vt=>vt.f===Z&&vt.k===it)||r()<nr)continue;const lt=fe(j*(it+.5)+(r()-.5)*.3,te+.6,Math.max(te+.6,a.len-te-.6)),I=t+Z*lo+.8,G=s()<ar,F=s()<.6,mt=s()<.5?-1:1,Lt=[Da[Math.floor(s()*4)],Da[Math.floor(s()*4)]],Yt=G?F?[[-1,Lt[0]],[1,Lt[1]]]:[[mt,Lt[0]]]:[];if(lt-te>.3&&lt+te<a.len-.3&&!R.some(vt=>vt.s0<lt+te+.1&&vt.s1>lt-te-.1&&vt.y0<I+Io&&vt.y1>I))if(_++,ye++,ze+=Yt.length,n){const vt=!q||h;if(R.push({s0:lt-te,s1:lt+te,y0:I,y1:I+Io,depth:Ua,back:Nt,bare:!vt,frame:vt}),q||($e(Ft.box,a,lt,I-.04,.05,Ba+.2,.08,.14,_o),ee++),vt&&!Yt.length){const et=-Ua+.015;for(const Vt of[-.5,0,.5])N(a.at(lt+Vt*te,I,et),a.at(lt+Vt*te,I+Io,et),"fine")}for(const[et,Vt]of vt?Yt:[]){me++;for(const[Qt,le]of U0(Ft.box,a,lt,I,te,et,Vt,a.sh>.5?ut:Ut))N(Qt,le,"fine")}}else{ue(a,lt-te,lt+te,I,I+Io,Nt);for(const[vt,et]of q?[]:Yt)et>=90?Dt(a,lt+vt*(te+.04)+Math.min(0,vt)*.32,lt+vt*(te+.04)+Math.max(0,vt)*.32,I-.03,I+Io+.03,Ut,we,a.sh,Bt.timber):Dt(a,lt+Math.min(0,vt)*te,lt+Math.max(0,vt)*te,I,I+Io,Ut,we*1.5,a.sh,Bt.timber)}}return P},_o=C.clone().lerp(E,.35).multiplyScalar(1.1),A=C.clone().lerp(E,.5).multiplyScalar(1.07),U=C.clone().multiplyScalar(1.02),B=new _t(p0),J=B.clone().multiplyScalar(1.12),ot=B.clone().multiplyScalar(1.2),K=new _t(1,1,1),At={amphora:new _t(1.12,2.15,3.3),dolium:new _t(1.36,2.95,4.3),bowl:new _t(1.39,3.3,5)},Tt=(a,w,M,R,H,q)=>{const P=ge()*Math.PI*2,j=Math.cos(P)*q,_=Math.sin(P)*q;ao(Ft[a],w.at(M,R,H),[j,0,_],[0,q,0],[-_,0,j],Ae()<.7?At[a]:K)},dt=a=>{const w=g==="insula"||g==="shop",M=Math.min(t+(g==="warehouse"?3:w?2.75:2.5),k-He-.05),R=[],H=(g==="warehouse"||w&&r()<.22)&&M+.45<=Math.min(t+lo,k-He)?.45:0;if(w){const _=a.len<3.4?1:fe(Math.floor((a.len-.5)/3.5),1,4),Z=a.len/_,it=e.shops?.92:g==="shop"?.6:.7;let lt=!1;for(let I=0;I<_;I++){const G=r()<it||I===_-1&&!lt,F=fe(Math.min(3,Z-.8)*(.9+r()*.1),1.1,3);if(!G||F>a.len-.5)continue;lt=!0;const mt=Z*(I+.5);R.push({s0:mt-F/2,s1:mt+F/2,kind:"taberna"})}}else if(g==="domus"){const _=Math.min(1.6,a.len-1);_>.8&&(e.shops&&a.len>=9.5&&R.push({s0:a.len*.2-1.3,s1:a.len*.2+1.3,kind:"taberna"}),R.push({s0:a.len/2-_/2,s1:a.len/2+_/2,kind:"door"}),e.shops&&a.len>=9.5&&R.push({s0:a.len*.8-1.3,s1:a.len*.8+1.3,kind:"taberna"}))}else{const _=Math.min(2.8,a.len-1.2),Z=a.len>=14?[.28,.72]:[.5];if(_>1)for(const it of Z)R.push({s0:a.len*it-_/2,s1:a.len*it+_/2,kind:"gate"})}Dt(a,0,a.len,z,t,ct);let q=0;for(const _ of R){_.s0>q+.01&&Dt(a,q,_.s0,t,M,ct),q=_.s1;const Z=n===1&&_.kind==="taberna",it=Z?Ga:tr;if(Dt(a,_.s0,_.s1,t,M,Z?B:Y,-it,1,Bt.opening),qt(a.at(_.s0,t),a.at(_.s0,t,-it),a.at(_.s0,M,-it),a.at(_.s0,M),a.at(1,0,0).map((I,G)=>I-a.at(0,0,0)[G]),Z?J:St,Z?.7:a.sh,Z?Bt.opening:Bt.plaster),qt(a.at(_.s1,t),a.at(_.s1,t,-it),a.at(_.s1,M,-it),a.at(_.s1,M),a.at(0,0,0).map((I,G)=>I-a.at(1,0,0)[G]),Z?J:St,Z?.7:a.sh,Z?Bt.opening:Bt.plaster),qt(a.at(_.s0,M),a.at(_.s1,M),a.at(_.s1,M,-it),a.at(_.s0,M,-it),[0,-1,0],Rt,1),Z){qt(a.at(_.s0,t+.03),a.at(_.s1,t+.03),a.at(_.s1,t+.03,-it),a.at(_.s0,t+.03,-it),Be,ot,.5);const I=(_.s0+_.s1)/2,G=_.s1-_.s0;if(!H){for(const vt of[_.s0-.11,_.s1+.11])$e(Ft.box,a,vt,(t+M)/2,.03,.22,M-t,.1,U);$e(Ft.box,a,I,M+.13,.03,G+.44,.26,.12,U),he+=3;for(const vt of[_.s0-.22,_.s1+.22])N(a.at(vt,t,.09),a.at(vt,M+.26,.09),"frame");N(a.at(_.s0-.22,M+.26,.1),a.at(_.s1+.22,M+.26,.1),"frame");for(const vt of[_.s0,_.s1])N(a.at(vt,t,.02),a.at(vt,M,.02),"frame")}const F=ge()<.5?-1:1,mt=ge()<(e.shops?.92:.6),Lt=Math.min(1.7,G*.55),Yt=I+F*(G/2-Lt/2-.25),ne=-.45;if(mt&&G>=1.8){$e(Ft.box,a,Yt,t+.86,ne,Lt,.07,.62,Ut);for(const vt of[-1,1])$e(Ft.box,a,Yt+vt*(Lt/2-.12),t+.43,ne,.08,.8,.5,ut);if(he+=3,N(a.at(Yt-Lt/2,t+.9,ne+.32),a.at(Yt+Lt/2,t+.9,ne+.32),"fine"),h){const vt=1+Math.floor(ge()*2);for(let et=0;et<vt;et++)Tt("bowl",a,Yt+(et-(vt-1)/2)*.55,t+.9,ne,1.25+ge()*.3)}}if(h&&G>=1.8&&Ae()<.75){const vt=t+1.45,et=-Ga+.2,Vt=G-.4;$e(Ft.box,a,I,vt,et,Vt,.06,.34,ut),he++,N(a.at(I-Vt/2,vt+.03,et+.18),a.at(I+Vt/2,vt+.03,et+.18),"fine");const Qt=Math.max(2,Math.floor(Vt/.5));for(let le=0;le<Qt;le++)Ae()<.75&&Tt(Ae()<.5?"bowl":"amphora",a,I-Vt/2+(le+.5)*(Vt/Qt),vt+.03,et,Ae()<.5?1.2:.55)}if(h){const vt=I-F*(G/2-.4),et=1+Math.floor(ge()*2.6);for(let Vt=0;Vt<et;Vt++){const Qt=Vt===0&&ge()<.35;Tt(Qt?"dolium":"amphora",a,vt+F*Vt*(Qt?.7:.42),t+.03,-.2-.3*ge(),Qt?.85:1.1+ge()*.15)}}}if(H&&_.kind!=="door"){const I=(_.s1-_.s0)*.24,G=[a.at(_.s0,M,we),a.at(_.s0+I,M+H,we),a.at(_.s1-I,M+H,we),a.at(_.s1,M,we)];qt(G[0],G[3],G[2],G[1],a.out,Y,1);for(let F=0;F<3;F++)N(G[F],G[F+1],"corner")}else N(a.at(_.s0,M,.02),a.at(_.s1,M,.02),"corner");Xt.push({center:a.at((_.s0+_.s1)/2,(t+M)/2),normal:a.out,width:_.s1-_.s0,kind:_.kind});const lt=_.kind==="taberna"&&r()<(e.shops?.28:.12)?Wa[Math.floor(r()*Wa.length)]:null;if(lt&&Ce()<.35){const I=new _t(lt),G=M+H+.3;qt(a.at(_.s0-.1,G,.02),a.at(_.s1+.1,G,.02),a.at(_.s1+.1,G-.6,.8),a.at(_.s0-.1,G-.6,.8),Be,I,0,Bt.plaster),N(a.at(_.s0-.1,G-.6,.8),a.at(_.s1+.1,G-.6,.8),"side");for(const F of[_.s0-.1,_.s1+.1])N(a.at(F,G,.02),a.at(F,G-.6,.8),"fine");Wt.includes("awning")||Wt.push("awning")}}q<a.len-.01&&Dt(a,q,a.len,t,M,ct);const P=k-He,j=M;if(w&&c>=2){const _=t+lo+.05;Dt(a,0,a.len,j,_,ct),Dt(a,0,a.len,_,_+.2,X,.1),qt(a.at(0,_+.2),a.at(a.len,_+.2),a.at(a.len,_+.2,.1),a.at(0,_+.2,.1),Be,X,0),qt(a.at(0,_),a.at(a.len,_),a.at(a.len,_,.1),a.at(0,_,.1),[0,-1,0],X.clone().multiplyScalar(.8),1),Dt(a,0,a.len,_-.16,_,gt,we*.5,1),N(a.at(0,_+.2,.11),a.at(a.len,_+.2,.11),n?"fine":"ridge"),N(a.at(0,_-.01,.11),a.at(a.len,_-.01,.11),"side"),Wt.push("course")}else Dt(a,0,a.len,j,P,rt===ct?ct:rt);if(Je(a),w){const _=[],Z=t+lo+.05,it=[],lt=(I,G,F,mt=.95)=>uo(a,_,it,I,G,F,mt);if(g==="insula"&&a.len>=4.5){const I=Ve(((e.seed??1)>>>0^762304)>>>0),G=r()<(e.shops?.5:.34),F=e.shops&&I()<.6,mt=fe(Math.floor(a.len/an),1,6);let Lt=0,Yt=1;const ne=e.balcony==="big";if(ne&&lt(Math.floor((mt-1)/2),c>=4?2:1,Math.min(5,a.len-1.2),1.3),G||F){const vt=G?r:I;Lt=Math.floor(vt()*mt),Yt=c>=4&&vt()<.4?2:1;const et=2.2+vt()*1.2;ne||lt(Lt,Yt,et)}if((G||F)&&e.shops&&c>=3&&mt>=4&&I()<.65){const vt=(Lt+2+Math.floor(I()*(mt-3)))%mt,et=Yt===1?2:1,Vt=2+I()*.8;!ne&&Math.abs(vt-Lt)>=2&&lt(vt,et,Vt)}}Ne(a,24,it,_),c>=2&&so(a,0,a.len,Z,P,E,n?_:[])}else if(g==="domus"){if(c>=2)for(const _ of a.len>8?[.25,.75]:[.3])ue(a,a.len*_-.28,a.len*_+.28,k-2,k-1.35,Nt)}else if(c>=2){const _=fe(Math.floor(a.len/2.6),1,6);for(let Z=0;Z<_;Z++)ue(a,a.len/_*(Z+.5)-.14,a.len/_*(Z+.5)+.14,k-1.75,k-.9,Nt)}};let nt=0;for(let a=0;a<u;a++){const w=p[a],M=p[(a+1)%u];nt+=w[0]*M[1]-M[0]*w[1]}const ht=n?[]:null,Mt=(a,w,M)=>{if(!ht)return;let R=a?a.out[0]:0,H=a?a.out[2]:0;if(a){const q=(M[1]-w[1])*Math.sign(nt),P=-(M[0]-w[0])*Math.sign(nt);q*R+P*H<=0&&(R=0,H=0)}ht.push(Ft.box.length,Ft.amphora.length,Ft.dolium.length,Ft.bowl.length,jt.length,R,H,w?w[0]:0,w?w[1]:0)};let bt=-1;if(e.balcony==="big"&&e.balcony_at&&g==="insula"){let a=1/0;for(let w=0;w<u;w++){if(w===f)continue;const M=p[w],R=p[(w+1)%u];if(Math.hypot(R[0]-M[0],R[1]-M[1])<5)continue;const q=Math.hypot((M[0]+R[0])/2-e.balcony_at[0],(M[1]+R[1])/2-e.balcony_at[1]);q<a&&(a=q,bt=w)}}const pt=(a,w,M,R)=>{const H=fe(Math.floor(a.len/an),1,6),q=Math.min(c-1,Math.max(R+1,c>=4?2:1));q>=1&&q>R&&uo(a,w,M,Math.floor((H-1)/2),q,Math.min(5,a.len-1.2),1.3)};for(let a=0;a<u;a++){const w=Te(a);if(Mt(w.len<.05?null:w,p[a],p[(a+1)%u]),w.len<.05)continue;if(m.has(a)){const q=e.lower?.[a];if(q===void 0||!(q<c)||g==="warehouse"||!n){Dt(w,0,w.len,z,k,rt,0,0);continue}const P=t+q*lo;Dt(w,0,w.len,z,P,rt,0,0),Je(w);const j=[],_=[];a===bt&&pt(w,j,_,q),w.len>=3&&g!=="domus"&&Ne(w,8,_,j,Math.max(1,q),a!==bt),j.length?so(w,0,w.len,P,k-He,rt,j):Dt(w,0,w.len,P,k-He,rt),N(w.at(0,P+.02,.02),w.at(w.len,P+.02,.02),"side");continue}if(a===f&&w.len>2.2&&!e.monument){dt(w);continue}Je(w);const M=[],R=ye,H=[];if(a===bt&&pt(w,M,H,0),g==="insula"&&w.len>=3?Ne(w,10,H,M,1,a!==bt):g==="shop"&&w.len>=3&&c>=2?Ne(w,4,null,M,1,!0):g==="domus"&&w.len>=5&&c>=2&&w.len<40&&Ne(w,fe(Math.floor(w.len/4),2,5),null,M,1,!0),n&&M.length?(Dt(w,0,w.len,z,t+lo,rt),so(w,0,w.len,t+lo,k-He,rt,M)):Dt(w,0,w.len,z,k-He,rt),g!=="insula"){if(e.monument&&w.len>=6){const q=fe(Math.floor(w.len/5.5),1,60),P=k-t>13?[.32,.68]:[.5];for(const j of P){const _=t+(k-He-t)*j-1.8,Z=_+3.4;for(let it=0;it<q;it++){const lt=w.len/q*(it+.5);if(Dt(w,lt-.9,lt+.9,_,Z,Y,we,w.sh,Bt.opening),n)for(const[I,G]of[[[lt-.9,_],[lt-.9,Z]],[[lt+.9,_],[lt+.9,Z]],[[lt-.9,Z],[lt,Z+.5]],[[lt,Z+.5],[lt+.9,Z]]])N(w.at(I[0],I[1],we+.01),w.at(G[0],G[1],we+.01),"frame");else ft(w.at(lt-.9,Z,we),w.at(lt+.9,Z,we),w.at(lt,Z+.6,we),w.out,Y,1,Bt.opening)}}}else if(g==="warehouse"&&w.len>=5){const q=fe(Math.floor(w.len/3.2),1,4);for(let P=0;P<q;P++)ue(w,w.len/q*(P+.5)-.14,w.len/q*(P+.5)+.14,k-1.75,k-.9,Nt)}else if(ye===R&&w.len>=3){const q=fe(Math.floor(w.len/3.6),1,8),P=k-He-.25;for(let j=0;j<q;j++){const _=w.len/q*(j+.5);if(!(w.len>=7&&Math.abs(_-w.len/2)<1.2)&&(ue(w,_-.26,_+.26,P-.62,P,Nt),n))for(const[Z,it]of[[[_-.26,P-.62],[_+.26,P-.62]],[[_-.26,P],[_+.26,P]]])N(w.at(Z[0],Z[1],we+.01),w.at(it[0],it[1],we+.01),"fine")}if(w.len>=7){const j=Math.min(2.1,P-.8-t);if(j>1.6&&(Dt(w,w.len/2-.55,w.len/2+.55,t,t+j,Y,we,w.sh,Bt.opening),n)){const _=[w.at(w.len/2-.55,t,we+.01),w.at(w.len/2-.55,t+j,we+.01),w.at(w.len/2+.55,t+j,we+.01),w.at(w.len/2+.55,t,we+.01)];for(let Z=0;Z<3;Z++)N(_[Z],_[Z+1],"frame")}}}}}Mt(null,null,null);const Ot=p[f],Gt=p[(f+1)%u],se=Math.hypot(Gt[0]-Ot[0],Gt[1]-Ot[1]);if(se<.05)return wa();const oe=[(Gt[0]-Ot[0])/se,(Gt[1]-Ot[1])/se];let re=[-oe[1],oe[0]];(y-Ot[0])*re[0]+(d-Ot[1])*re[1]<0&&(re=[-re[0],-re[1]]);let ve=1/0,de=-1/0,ie=1/0,Fe=-1/0;for(const a of p){const w=a[0]*oe[0]+a[1]*oe[1],M=a[0]*re[0]+a[1]*re[1];ve=Math.min(ve,w),de=Math.max(de,w),ie=Math.min(ie,M),Fe=Math.max(Fe,M)}let Ht=(a,w,M)=>[a*oe[0]+w*re[0],M,a*oe[1]+w*re[1]],qe=de-ve,Pe=Fe-ie;const qo=new Set(e.tight??[]),kn=new Set(e.pins??[]),Cs=new Set,Eo=p.map((a,w)=>{const M=p[(w+1)%u],R=Math.hypot(M[0]-a[0],M[1]-a[1])||1,H=Math.abs(((M[0]-a[0])*oe[0]+(M[1]-a[1])*oe[1])/R);return{exp:m.has(w)?!1:w===f?"eave":"side",kind:w===f?"street":H>.7?"back":"side",tight:qo.has(w),len:R}}),zn=a=>Math.hypot(p[(a+1)%u][0]-p[a][0],p[(a+1)%u][1]-p[a][1]);let po=u===4?[0,1,2,3]:null;if(u===5){const a=[0,1,2,3,4].filter(w=>zn(w)<1.2);if(a.length===1){const w=a[0],M=H=>{const q=p[(H+4)%5],P=p[H],j=p[(H+1)%5];return Math.abs((P[0]-q[0])*(j[1]-q[1])-(P[1]-q[1])*(j[0]-q[0]))/2},R=M(w)<=M((w+1)%5)?w:(w+1)%5;M(R)<.6&&(po=[0,1,2,3,4].filter(H=>H!==R))}}const mo=po?po.map(a=>p[a]):null,An=po?po.map((a,w)=>{const M=po[(w+1)%4];let R=a,H=-1;for(let q=a;q!==M;q=(q+1)%u)zn(q)>H&&(H=zn(q),R=q);return R}):null,pa=a=>{const w=mo[(a+3)%4],M=mo[a],R=mo[(a+1)%4];return(M[0]-w[0])*(R[1]-M[1])-(M[1]-w[1])*(R[0]-M[0])},Ws=a=>{const w=mo[(a+3)%4],M=mo[a],R=mo[(a+1)%4],H=Math.hypot(M[0]-w[0],M[1]-w[1])*Math.hypot(R[0]-M[0],R[1]-M[1])||1;return Math.abs(((M[0]-w[0])*(R[0]-M[0])+(M[1]-w[1])*(R[1]-M[1]))/H)<.21},Sn=An?An.indexOf(f):-1,ma=!!mo&&Sn>=0&&[0,1,2,3].every(a=>pa(a)*pa(0)>1e-6&&Ws(a));let Ye={ua:!1,ub:!1,va:Eo[f].exp,vb:!1};if(ma){const a=[0,1,2,3].map(R=>mo[(Sn+R)%4]),w=(R,H)=>Math.hypot(H[0]-R[0],H[1]-R[1]);qe=(w(a[0],a[1])+w(a[3],a[2]))/2,Pe=(w(a[0],a[3])+w(a[1],a[2]))/2,ve=0,de=qe,ie=0,Fe=Pe,Ht=(R,H,q)=>{const P=R/qe,j=H/Pe;return[(1-P)*(1-j)*a[0][0]+P*(1-j)*a[1][0]+P*j*a[2][0]+(1-P)*j*a[3][0],q,(1-P)*(1-j)*a[0][1]+P*(1-j)*a[1][1]+P*j*a[2][1]+(1-P)*j*a[3][1]]};const M=R=>{const H=(Sn+R)%4,q=An[H];return Eo[q].tight||kn.has(po[H])||kn.has(po[(H+1)%4])?!1:Eo[q].exp};Ye={va:M(0),ub:M(1),vb:M(2),ua:M(3)}}const Oo=a=>a?Wn:0,ga={ua:[-oe[0],0,-oe[1]],ub:[oe[0],0,oe[1]],va:[-re[0],0,-re[1]],vb:[re[0],0,re[1]]},ya=(a,w,M,R)=>{const H=I=>w.some(G=>G.kind===I);R==="cross"&&w.filter(I=>I.kind==="side").length<2&&(R="gable"),R==="gable"&&!H("back")&&(R=w.some(I=>I.kind==="side"&&I.exp)?"hip":"lean"),(R==="gable"||R==="cross")&&a.some((G,F)=>{const mt=w[F],Lt=a[(F+1)%a.length];return(R==="cross"?mt.kind!=="side":mt.kind==="side")&&Math.hypot(Lt[0]-G[0],Lt[1]-G[1])>(R==="cross"?7:5.5)})&&(R="hip");const q=I=>R==="cross"?I.kind==="side":I.kind==="street"||R!=="lean"&&I.kind==="back"||R==="hip"&&I.kind==="side"&&(!!I.exp||I.len>8),P=a===p?kn:Cs,j=a.length,_=Math.sign(a.reduce((I,G,F)=>I+G[0]*a[(F+1)%j][1]-a[(F+1)%j][0]*G[1],0))||1,Z=I=>{const G=a[I],F=a[(I+1)%j],mt=Math.hypot(F[0]-G[0],F[1]-G[1]);return mt>=.05&&(!w[I].exp||w[I].tight)?{a:G,n:[-(F[1]-G[1])/mt*_,(F[0]-G[0])/mt*_]}:null},it=I=>{const G=a[(I+j-1)%j],F=a[I],mt=a[(I+1)%j];return((F[0]-G[0])*(mt[1]-F[1])-(F[1]-G[1])*(mt[0]-F[0]))*_>-1e-9},lt=I=>a.findIndex(G=>Math.abs(G[0]-I[0])<.001&&Math.abs(G[1]-I[1])<.001);for(const I of G0(a)){const G=I.src.map(et=>et<0?{eave:!1,over:0,exp:!1,cut:!0}:{eave:q(w[et]),over:!w[et].exp||w[et].tight?Z0:q(w[et])?Wn:Q0,exp:w[et].exp});if(!G.some(et=>et.eave)){let et=-1,Vt=0;I.pts.forEach((Qt,le)=>{const Ue=I.pts[(le+1)%I.pts.length],pe=Math.hypot(Ue[0]-Qt[0],Ue[1]-Qt[1]);!G[le].cut&&pe>Vt&&(Vt=pe,et=le)}),et<0&&(et=0),G[et].eave=!0,G[et].over=G[et].exp&&!(I.src[et]>=0&&w[I.src[et]].tight)?Wn:0}const F=new Set,mt=[];I.pts.forEach((et,Vt)=>{const Qt=lt(et);if(!(Qt<0)&&(P.has(Qt)&&F.add(Vt),!!it(Qt)))for(const le of[(Qt+j-1)%j,Qt]){const Ue=Z(le);Ue&&!I.src.includes(le)&&mt.push({...Ue,edge:I.pts.length})}}),G.push({eave:!1,over:0,exp:!1,cut:!0});const Lt=V0(I.pts,G,F.size?F:null,mt),ne=Lt.eaves.length===1?Math.min(st*.85,2.4/Math.max(Lt.maxD,.1)):Math.min(st,sr/Math.max(Lt.maxD,.1)),vt=et=>[et.x,M+ne*et.d,et.z];Lt.faces.forEach((et,Vt)=>{const Qt=Vt%2?L:T,le=et.ring.length,Ue=et.ring.reduce((Jt,_e)=>_e.d>Jt.d?_e:Jt,et.ring[0]),pe=vt(Ue),kt=Jt=>Jt[0]==="P"&&et.group.includes(+Jt.slice(1));let Zt=null,ce=0;for(let Jt=0;Jt<le;Jt++){const _e=et.ring[Jt],go=et.ring[(Jt+1)%le],be=Math.hypot(go.x-_e.x,go.z-_e.z);kt(_e.label)&&be>ce&&(ce=be,Zt=[vt(_e),vt(go)])}if(!Zt){const Jt=I.pts[et.edge],_e=I.pts[(et.edge+1)%I.pts.length];Zt=[[Jt[0],M,Jt[1]],[_e[0],M,_e[1]]]}const Se=gn(Zt[0],Zt[1],pe),Ie=Math.max(Ue.d,.1),Ke=Jt=>Qt.eave.clone().lerp(Qt.ridge,fe(Jt.d/Ie,0,1)),Oe=et.ring.map(vt),bo=et.ring.map(Ke),Do=Oe.map(Jt=>Se.uv(Jt));for(let Jt=1;Jt<le-1;Jt++)ft(Oe[0],Oe[Jt],Oe[Jt+1],Be,[bo[0],bo[Jt],bo[Jt+1]],0,Bt.roof,[Do[0],Do[Jt],Do[Jt+1]]);for(let Jt=0;Jt<le;Jt++){const _e=et.ring[Jt],go=et.ring[(Jt+1)%le],be=Oe[Jt],ke=Oe[(Jt+1)%le];if(!(Math.hypot(go.x-_e.x,go.z-_e.z)<.02)){if(_e.label[0]==="P"){const De=G[+_e.label.slice(1)];if(!De.exp){n&&!De.cut&&!kt(_e.label)&&!De.eave&&Math.abs(be[1]-ke[1])>.3&&N(be,ke,"ridge");continue}if(kt(_e.label))zt(be,ke,pe,De.exp,Qt);else if(!De.eave)if(Kt(be,ke),n){const ro=(be[0]+ke[0])/2-pe[0],Ho=(be[2]+ke[2])/2-pe[2];let io=ke[2]-be[2],Fo=-(ke[0]-be[0]);const Os=Math.hypot(io,Fo)||1;io*ro+Fo*Ho<0&&(io=-io,Fo=-Fo);const nn=pn*1.05/Os;N([be[0]+io*nn,be[1]-.03,be[2]+Fo*nn],[ke[0]+io*nn,ke[1]-.03,ke[2]+Fo*nn],"side")}else N(be,ke,"side")}else if(+_e.label.slice(1)>et.edge){const De=Math.abs(be[1]-ke[1])<.05,ro=n&&De?Ln*.8:0;N([be[0],be[1]+ro,be[2]],[ke[0],ke[1]+ro,ke[2]],"ridge"),Kt(be,ke,De?Ln:pn)}}}}),I.pts.forEach((et,Vt)=>{if(G[Vt].eave)return;const Qt=I.pts[(Vt+1)%I.pts.length],le=K0(I.pts,Vt,Lt),Ue=[Qt[1]-et[1],0,-(Qt[0]-et[0])],pe=G[Vt].cut?S:rt;for(let kt=0;kt<le.length-1;kt++){const Zt=le[kt],ce=le[kt+1],Se=[et[0]+(Qt[0]-et[0])*Zt.t,M-.06,et[1]+(Qt[1]-et[1])*Zt.t],Ie=[et[0]+(Qt[0]-et[0])*ce.t,M-.06,et[1]+(Qt[1]-et[1])*ce.t];(Zt.d>1e-4||ce.d>1e-4)&&(ft(Se,Ie,[Se[0],M+ne*Zt.d,Se[2]],Ue,pe,0),ft(Ie,[Ie[0],M+ne*ce.d,Ie[2]],[Se[0],M+ne*Zt.d,Se[2]],Ue,pe,0))}})}},Ns=(a,w,M,R,H,q)=>{const P=H/2,j=[[-P,-P],[P,-P],[P,P],[-P,P]];for(let _=0;_<4;_++){const[Z,it]=[j[_],j[(_+1)%4]],lt=$o(Ht(a+(Z[0]+it[0])/2,w+(Z[1]+it[1])/2,0),Ht(a,w,0));qt(Ht(a+Z[0],w+Z[1],M),Ht(a+it[0],w+it[1],M),Ht(a+it[0],w+it[1],R),Ht(a+Z[0],w+Z[1],R),lt,q,.25),n&&N(Ht(a+Z[0]*1.04,w+Z[1]*1.04,M),Ht(a+Z[0]*1.04,w+Z[1]*1.04,R-.3),"fine")}},qs=(a,w,M,R)=>{const H=R>M*3.2;r(),r();const q=Ve(Math.floor(Math.abs(a)*977+Math.abs(w)*131+M*7919)+17),P=q()*6.283,j=H?R:2*M,_=Ht(a,w,t-.05);ao(Ft[H?"smallTree":q()<.5?"bushA":"bushB"],_,[Math.cos(P)*j,0,Math.sin(P)*j],[0,R,0],[-Math.sin(P)*j,0,Math.cos(P)*j],{r:1,g:1,b:1})},_n=(a,w,M,R,H,q)=>{const P={ua:M.ua-(R.ua?H:0),ub:M.ub+(R.ub?H:0),va:M.va-(R.va?H:0),vb:M.vb+(R.vb?H:0)},j={ua:R.ua?P.ua:(a.ua+M.ua)/2,ub:R.ub?P.ub:(a.ub+M.ub)/2,va:R.va?P.va:(a.va+M.va)/2,vb:R.vb?P.vb:(a.vb+M.vb)/2},_={ua:M.ua+.25,ub:M.ub-.25,va:M.va+.25,vb:M.vb-.25},Z=Math.min(j.ua-a.ua,a.ub-j.ub,j.va-a.va,a.vb-j.vb),it=fe(st*Z,.35,2.4),lt=it/Math.max(Z,.1),I=k+it,G=Math.max(_.ua-j.ua,j.ub-_.ub,_.va-j.va,j.vb-_.vb),F=Math.max(I-st*G,k-.5),mt=kt=>[[kt.ua,kt.va],[kt.ub,kt.va],[kt.ub,kt.vb],[kt.ua,kt.vb]],Lt=["va","ub","vb","ua"],Yt=mt(j),ne=mt(_),vt=mt(a),et=mt(P),Vt=mt(M),Qt=Yt.map(([kt,Zt])=>Ht(kt,Zt,I)),le=ne.map(([kt,Zt])=>Ht(kt,Zt,F)),Ue=Ht((M.ua+M.ub)/2,(M.va+M.vb)/2,0);for(let kt=0;kt<4;kt++){const Zt=(kt+1)%4,ce=Lt[kt],Se=w[ce],Ie=ke=>{const[De,ro]=vt[ke];return Ht(De+(De===a.ua?-Oo(w.ua):Oo(w.ub)),ro+(ro===a.va?-Oo(w.va):Oo(w.vb)),k-lt*Oo(Se))},Ke=Ie(kt),Oe=Ie(Zt);x(Ke,Oe,Qt[Zt],Qt[kt],kt%2?L:T),x(le[Zt],le[kt],Qt[kt],Qt[Zt],kt%2?T:L),N(Qt[kt],Qt[Zt],"ridge"),zt(Ke,Oe,Qt[kt],Se,kt%2?L:T),zt(le[Zt],le[kt],Qt[kt],"side",kt%2?T:L),Kt(Qt[kt],Qt[Zt],Ln),Kt(Ke,Qt[kt]);const bo=Math.abs((ce[0]==="u",P[ce]-j[ce])),Do=Math.abs(_[ce]-j[ce])||1,Jt=I-(I-F)*fe(bo/Do,0,1),_e=Ht(et[kt][0],et[kt][1],z),go=Ht(et[Zt][0],et[Zt][1],z),be=$o(Ue,Ht((et[kt][0]+et[Zt][0])/2,(et[kt][1]+et[Zt][1])/2,0));if(qt(_e,go,Ht(et[Zt][0],et[Zt][1],Jt),Ht(et[kt][0],et[kt][1],Jt),be,R[ce]?q.walk??q.wall:q.wall,R[ce]?.9:.5),R[ce]){const ke=Math.hypot(Vt[Zt][0]-Vt[kt][0],Vt[Zt][1]-Vt[kt][1]),De=fe(Math.round(ke/q.spacing),1,q.maxGaps),ro=R[Lt[Zt]]?De-1:De;for(let Ho=0;Ho<=ro;Ho++){const io=Ho/De;Ns(Vt[kt][0]+(Vt[Zt][0]-Vt[kt][0])*io,Vt[kt][1]+(Vt[Zt][1]-Vt[kt][1])*io,t,F-.04,q.colSize,C)}}}qt(Ht(P.ua,P.va,t+.04),Ht(P.ub,P.va,t+.04),Ht(P.ub,P.vb,t+.04),Ht(P.ua,P.vb,t+.04),Be,q.floor,.35);const pe=q.inset;if(q.fill&&q.garden){const kt=(M.ua+M.ub)/2,Zt=(M.va+M.vb)/2,ce=[[M.ua+pe,M.va+pe],[M.ub-pe,M.va+pe],[M.ub-pe,M.vb-pe],[M.ua+pe,M.vb-pe]],Se=ce.map(([Ke,Oe])=>Ht(Ke,Oe,t+.1)),Ie=ce.map(([Ke,Oe])=>[Ke-kt,Oe-Zt]);ft(Se[0],Se[1],Se[2],Be,q.fill,.15,Bt.garden,[Ie[0],Ie[1],Ie[2]]),ft(Se[0],Se[2],Se[3],Be,q.fill,.15,Bt.garden,[Ie[0],Ie[2],Ie[3]])}else q.fill&&qt(Ht(M.ua+pe,M.va+pe,t+.1),Ht(M.ub-pe,M.va+pe,t+.1),Ht(M.ub-pe,M.vb-pe,t+.1),Ht(M.ua+pe,M.vb-pe,t+.1),Be,q.fill,.15);if(q.shrubs){r();const kt=M.ub-M.ua,Zt=M.vb-M.va;for(let ce=0;ce<q.shrubs;ce++){const Se=Math.min(.9+r()*.6,Math.min(kt,Zt)*.4),Ie=ce===0?(k-t)*(.85+r()*.4)*(q.tall?1.7:1):Se*(2+r())*(q.tall?1.3:1),Ke=q.shrubs>4,Oe=M.ua+kt*(Ke?.12+.76*r():.3+.4*r()),bo=M.va+Zt*(Ke?.12+.76*r():.28+.44*(q.shrubs>1?ce/(q.shrubs-1):.5));(n||ce<2)&&qs(Oe,bo,Se,Ie)}}},En=new _t(vn),Fn=E.clone().multiplyScalar(.93),va=(a,w)=>{const M=a.ub-a.ua,R=a.vb-a.va,H=fe(Math.min(M,R)*.3,2,3.4),q=M>=R?H*1.3:H,P=M>=R?H:H*1.3,j=(a.ua+a.ub)/2,_=(a.va+a.vb)/2;_n(a,w,{ua:j-q/2,ub:j+q/2,va:_-P/2,vb:_+P/2},{},0,{wall:Fn,floor:En,fill:new _t(b0),inset:.45,shrubs:0}),Wt.push("atrium")},In=(a,w)=>{const M=Math.min(a.ub-a.ua,a.vb-a.va),R=e.court==="peristyle"&&M>=16,H=R?fe(M*.16,3,3.8):e.court==="peristyle"?fe(M*.3,2.2,4.2):fe(M*.28,2.4,4.2),q=fe(H-1.3,1,R?2.3:1.9),P=Math.max(0,(a.ub-a.ua-2*H)*(a.vb-a.va-2*H));_n(a,w,{ua:a.ua+H,ub:a.ub-H,va:a.va+H,vb:a.vb-H},{ua:!0,ub:!0,va:!0,vb:!0},q,{wall:Fn,walk:E.clone().multiplyScalar(.78),floor:En,fill:new _t(ks),garden:!0,inset:.35,shrubs:R?fe(Math.round(3+P/22),4,10):e.court==="peristyle"?fe(Math.round(2+P/22),4,7):4,spacing:R?2.4:2.6,maxGaps:R?9:e.court==="peristyle"?12:4,colSize:R?.48:.42,tall:e.court==="peristyle"}),Wt.push("peristyle")},en={ua:ve,ub:de,va:ie,vb:Fe},ba=Eo.some(a=>a.kind==="side"&&a.exp),on=ma&&l.area>=.8*qe*Pe;if(g==="domus"){const a=Math.min(qe,Pe);if(e.court==="peristyle"&&on&&a>=8)In(en,Ye);else if(a<7.5||!on)ya(p,Eo,k,e.roof==="lean"&&Pe<=10?"lean":ba&&e.roof==="hip"?"hip":"gable");else if(Pe>=17&&qe>=8){const w=ie+fe(qe,7.5,Pe*.45);va({ua:ve,ub:de,va:ie,vb:w},{...Ye,vb:!1}),In({ua:ve,ub:de,va:w,vb:Fe},{...Ye,va:!1})}else Pe>=11&&a>=8.5?In(en,Ye):va(en,Ye)}else if(g==="insula"&&on&&l.area>er&&Math.min(qe,Pe)>=11){const a=fe(Math.min(qe,Pe)*.27,3,5);_n(en,Ye,{ua:ve+a,ub:de-a,va:ie+a,vb:Fe-a},{vb:!0},Math.min(1.6,a-1.4),{wall:Fn,floor:En,fill:null,inset:0,shrubs:0,spacing:3,maxGaps:4,colSize:.6}),Wt.push("court")}else{let a=p,w=Eo,M=qe;if(g==="insula"&&qe>=9.5&&r()<.14&&on){const H=r()<.5,q=qe*(.3+r()*.12),P=k-.85,j=H?ve+q:de-q,_=H?{ua:ve,ub:j,va:ie,vb:Fe}:{ua:j,ub:de,va:ie,vb:Fe};qt(Ht(_.ua,_.va,P),Ht(_.ub,_.va,P),Ht(_.ub,_.vb,P),Ht(_.ua,_.vb,P),Be,new _t(v0),.2),qt(Ht(j,ie,P),Ht(j,Fe,P),Ht(j,Fe,k),Ht(j,ie,k),H?ga.ua:ga.ub,rt,0);for(const I of["va","vb",H?"ua":"ub"]){if(!Ye[I])continue;const[G,F]=I==="va"?[Ht(_.ua,ie,k),Ht(_.ub,ie,k)]:I==="vb"?[Ht(_.ua,Fe,k),Ht(_.ub,Fe,k)]:[Ht(_[I],ie,k),Ht(_[I],Fe,k)];N(G,F,Ye[I])}const Z=H?{ua:j,ub:de,va:ie,vb:Fe}:{ua:ve,ub:j,va:ie,vb:Fe},it=H?{...Ye,ua:"side"}:{...Ye,ub:"side"},lt=(I,G)=>{const F=Ht(I,G,0);return[F[0],F[2]]};a=[lt(Z.ua,Z.va),lt(Z.ub,Z.va),lt(Z.ub,Z.vb),lt(Z.ua,Z.vb)],w=[{exp:it.va,kind:"street"},{exp:it.ub,kind:"side"},{exp:it.vb,kind:"back"},{exp:it.ua,kind:"side"}],M=Z.ub-Z.ua,Wt.push("terrace")}const R=e.roof==="lean"&&Pe<=10&&!Wt.includes("terrace")?"lean":g==="warehouse"?M>=Pe?"gable":"cross":e.roof==="hip"&&ba?"hip":e.roof==="hip"&&Pe>M*1.3&&r()<.5?"cross":"gable";ya(a,w,k,R)}for(let a=0;a<u;a++){const w=m.has(a),M=m.has((a+u-1)%u);if(w&&M||(w||M)&&!n)continue;const R=p[a];jt.push([R[0],t,R[1],R[0],k-He,R[1],w||M?"side":"corner"])}return wa();function wa(){return{positions:new Float32Array(D),normals:new Float32Array(at),colors:new Float32Array(wt),heights:new Float32Array($t),shades:new Float32Array(xt),mats:new Float32Array(It),ruvs:new Float32Array(tt),pieces:Ft,sides:ht,windows:ye,shutters:ze,fittings:he,sills:ee,leaves:me,edges:jt,triangles:Me,type:g,openings:Xt,features:Wt}}}const fr=`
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
}`,hr=`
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
}`;function Es(e,t){const o=e instanceof Float32Array?e:Float32Array.from(e.flat()),r=Math.floor(o.length/7),i=new Ds;i.setAttribute("position",new Ct(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),i.setIndex([0,1,2,0,2,3]);const n=new Hs(o,7);return i.setAttribute("aStart",new Tn(n,3,0)),i.setAttribute("aEnd",new Tn(n,3,3)),i.setAttribute("aWeight",new Tn(n,1,6)),t&&i.setAttribute("aHid",new bs(t,1)),i.instanceCount=r,i}function Co(e,t=ho(),o={}){const r=new No({uniforms:{...t,uInk:{value:new _t(Ge)},uOpacity:{value:o.opacity??.85},uDepthBias:{value:o.depthBias??.003}},vertexShader:fr,fragmentShader:hr,transparent:!0,depthTest:!0,depthWrite:!1,side:Yo});o.hids&&(r.defines={HIDE_NEAR:""});const i=new to(Es(e,o.hids),r);return i.frustumCulled=!1,i.renderOrder=2,i}const ur=14;function dr(){const e=[],t=[],o=[],r=[],i=[];let n=0;const h=(f,y,d,g,m,c)=>{const v=[y[0]-f[0],y[1]-f[1],y[2]-f[2]],b=[d[0]-f[0],d[1]-f[1],d[2]-f[2]];let z=[v[1]*b[2]-v[2]*b[1],v[2]*b[0]-v[0]*b[2],v[0]*b[1]-v[1]*b[0]];z[0]*c[0]+z[1]*c[1]+z[2]*c[2]<0&&([y,d]=[d,y],z=z.map(E=>-E));const k=Math.hypot(...z)||1;for(const E of[f,y,d])e.push(...E),t.push(z[0]/k,z[1]/k,z[2]/k),o.push(g.r,g.g,g.b),r.push(E[1]*ur),i.push(m);n++};return{tri:h,band:(f,y,d,g)=>{const m=f.length;for(let c=0;c<m;c++){const v=(c+1)%m,b=[(f[c][0]+y[v][0])/2,0,(f[c][2]+y[v][2])/2];h(f[c],f[v],y[v],d,g,b),h(f[c],y[v],y[c],d,g,b)}},ring:(f,y,d,g,m,c)=>Array.from({length:f},(v,b)=>{const z=g+b/f*Math.PI*2,k=y*(1+(c()-.5)*m);return[Math.cos(z)*k,d,Math.sin(z)*k]}),fan:(f,y,d,g)=>{const m=f.length;for(let c=0;c<m;c++)h(f[c],f[(c+1)%m],y,d,g,[y[0]-f[c][0],y[1]-f[c][1],y[2]-f[c][2]])},finish:()=>{const f=new Xe;return f.setAttribute("position",new Ct(new Float32Array(e),3)),f.setAttribute("normal",new Ct(new Float32Array(t),3)),f.setAttribute("color",new Ct(new Float32Array(o),3)),f.setAttribute("height",new Ct(new Float32Array(r),1)),f.setAttribute("vid",new Ct(new Float32Array(i),1)),{geometry:f,triangles:n}},count:()=>n}}function pr(e,t,o){const r=Ve(1e3+o*77+(t==="pine"?0:500)),i=new _t(Zn[o%Zn.length]),n=i.clone().multiplyScalar(1.08),h=new _t(la);if(t==="pine"){const s=[.34,.42,.29][o%3],l=[.74,.7,.8][o%3],p=e.ring(5,.035,0,0,0,r),u=e.ring(5,.022,l,0,0,r);e.band(p,u,h,o);const f=e.ring(8,s*.55,l+.01,.2,.25,r),y=e.ring(8,s,l+.07,.2,.3,r),d=e.ring(8,s*.62,l+.12+o*.01,.2,.25,r);e.fan(f,[0,l-.03,0],i,o),e.band(f,y,i,o),e.band(y,d,n,o),e.fan(d,[0,l+.15+o*.01,0],n,o)}else{const s=[.07,.085,.06][o%3],l=[.5,.85,1,.7,.3],p=[.03,.2,.45,.72,.9],u=l.map((f,y)=>e.ring(6,s*f*(1+(o-1)*.06),p[y],y*.3+o,.18,r));e.fan(u[0],[0,0,0],h,o);for(let f=0;f<u.length-1;f++)e.band(u[f],u[f+1],f<1?h:i,o);e.fan(u[u.length-1],[0,1,0],n,o)}}function mr(e,t){const o=dr(),r=Number.isInteger(t)?[t]:[0,1,2];for(const h of r)pr(o,e,h);const{geometry:i,triangles:n}=o.finish();return r.length===1&&i.deleteAttribute("vid"),{geometry:i,triangles:n/r.length}}function gr(e,t=ho()){const o=Wo(t),r=[];let i=0;for(const[n,h]of[["pine",0],["pine",1],["pine",2],["cypress",0],["cypress",1],["cypress",2]]){const s=e.filter(c=>(c.species==="cypress"?"cypress":"pine")===n&&(c.variant??0)%3===h);if(!s.length)continue;const{geometry:l,triangles:p}=mr(n,h),u=new vs(l,o,s.length),f=new oo,y=new $s,d=new je,g=new je,m=new je(0,1,0);s.forEach((c,v)=>{const b=Math.max(1,c.height_m||10);y.setFromAxisAngle(m,c.rot??v*2.399963),f.compose(g.set(c.x,c.y,c.z),y,d.set(b,b,b)),u.setMatrixAt(v,f)}),u.instanceMatrix.needsUpdate=!0,u.frustumCulled=!1,u.name=`trees-${n}-${h}`,r.push(u),i+=p*s.length}return{meshes:r,triangles:i}}const Re={ink:0,body:1,wash:2,mark:3,limbInk:4,limb:5,twig:6},Jo={pine:0,cypress:1,bush:2,bark:3},yr=`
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
}`,vr=`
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
}`;function br(e=ho(),t=.17){const o=z0.flat().map(r=>new _t(r));return new No({uniforms:{...e,uRamp:{value:o},uInk:{value:new _t(A0)},uPaper:{value:new _t(Mn)}},defines:{PUSH:t.toFixed(3)},vertexShader:yr,fragmentShader:vr,side:Yo,transparent:!0,depthWrite:!0,depthTest:!0})}const xe=(e,t,o=1)=>[e[0]+t[0]*o,e[1]+t[1]*o,e[2]+t[2]*o],na=(e,t,o)=>e.map((r,i)=>r+(t[i]-r)*o),Le=e=>{const t=Math.hypot(...e)||1;return e.map(o=>o/t)};function fa(e,t){return o=>{let r=0;for(const{c:i,r:n}of e){const h=Math.hypot((o[0]-i[0])/n[0],(o[1]-i[1])/n[1],(o[2]-i[2])/n[2]);r+=Math.exp(-(h-1)*Math.min(n[0],n[1],n[2])/t)}return-Math.log(Math.max(r,1e-300))*t}}function Nn(e,t,o,r){let i=0,n=r;if(e(xe(t,o,n))<0)return xe(t,o,n);const h=24;for(let s=h-1;s>=0;s--){const l=r*s/h;if(e(xe(t,o,l))<0){i=l;break}n=l}for(let s=0;s<10;s++){const l=(i+n)/2;e(xe(t,o,l))<0?i=l:n=l}return xe(t,o,(i+n)/2)}const Va=(e,t,o=.004)=>Le([0,1,2].map(r=>{const i=[...t],n=[...t];return i[r]+=o,n[r]-=o,e(i)-e(n)}));function ha(){const e=Object.fromEntries(Object.values(Re).map(s=>[s,{pos:[],nor:[],card:[],tone:[],idx:[]}])),t=(s,l,p,u,f)=>(s.pos.push(...l),s.nor.push(...p),s.card.push(...u),s.tone.push(...f),s.pos.length/3-1);return{card:(s,l,p,u,f,y,d)=>{const g=e[s],m=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([c,v])=>t(g,l,p,[c,v,u,s],[f,y,d]));g.idx.push(m[0],m[1],m[2],m[0],m[2],m[3])},limb:(s,l,p)=>{for(const u of[Re.limbInk,Re.limb]){const f=e[u];let y=0,d=null;s.forEach(({p:g,r:m},c)=>{c&&(y+=Math.hypot(...xe(g,s[c-1].p,-1)));const v=Le(xe(s[Math.min(c+1,s.length-1)].p,s[Math.max(c-1,0)].p,-1)),b=[-1,1].map(z=>t(f,g,v,[z,y*40,m,u],[l,p,Jo.bark]));d&&f.idx.push(d[0],d[1],b[1],d[0],b[1],b[0]),d=b})}},twig:(s,l)=>{const p=e[Re.twig];let u=null;s.forEach(({p:f,r:y},d)=>{const g=Le(xe(s[Math.min(d+1,s.length-1)].p,s[Math.max(d-1,0)].p,-1)),m=[-1,1].map(c=>t(p,f,g,[c,0,y,Re.twig],[1-d/(s.length-1),l,Jo.bark]));u&&p.idx.push(u[0],u[1],m[1],u[0],m[1],m[0]),u=m})},body:(s,l,p,u)=>{const f=e[Re.body],y=s.map(({p:d,n:g})=>t(f,d,g,[0,0,.01,Re.body],[p(d,g),0,u]));for(const d of l)f.idx.push(y[d[0]],y[d[1]],y[d[2]])},finish:()=>{const s=[Re.limbInk,Re.ink,Re.limb,Re.body,Re.wash,Re.twig,Re.mark].map(y=>e[y]),l=new Xe,p=y=>new Float32Array(s.flatMap(d=>d[y]));l.setAttribute("position",new Ct(p("pos"),3)),l.setAttribute("normal",new Ct(p("nor"),3)),l.setAttribute("aCard",new Ct(p("card"),4)),l.setAttribute("aTone",new Ct(p("tone"),3));const u=[];let f=0;for(const y of s){for(const d of y.idx)u.push(f+d);f+=y.pos.length/3}return l.setIndex(u),l.userData.triangles=u.length/3,l.userData.height=1,l}}}function ua(e,t,o){const[r,i]=t.net,n=[],h=[],s=t.flat??1;for(let u=0;u<=r;u++)for(let f=0;f<i;f++){const y=u/r,d=f/i*6.283,g=Math.cos(y*Math.PI),m=Math.sin(y*Math.PI)*s+1e-4,c=t.axis?Nn(t.field,[0,t.axis[1]+(t.axis[0]-t.axis[1])*y,0],[Math.cos(d),0,Math.sin(d)],.2):Nn(t.field,t.centre,Le([Math.cos(d)*m,g,Math.sin(d)*m]),t.reach),v=Va(t.field,c);if(n.push({p:xe(c,v,-(t.inset??.75)*t.size),n:v}),u){const b=(u-1)*i,z=u*i,k=(f+1)%i;h.push([b+f,z+f,z+k],[b+f,z+k,b+k])}}e.body(n,h,t.tone,t.species);const l=t.tries??5e3,p=[];for(let u=0;u<l;u++){const f=1-2*o(),y=o()*6.283,d=Math.sqrt(1-f*f),g=t.axis?Le([Math.cos(y),.25,Math.sin(y)]):Le([Math.cos(y)*d*(t.flat??1),f,Math.sin(y)*d*(t.flat??1)]),m=Nn(t.field,t.axis?[0,t.axis[0]+(t.axis[1]-t.axis[0])*(u?o():1),0]:t.centre,g,t.axis?.2:t.reach),c=t.size*(.65+.8*o()*o()+.15*o())*(t.taper?t.taper(m):1);if(p.some(b=>Math.hypot(b.p[0]-m[0],b.p[1]-m[1],b.p[2]-m[2])<(b.r+c)*.5*t.gap))continue;const v=Va(t.field,m);p.push({p:xe(m,v,-(t.sink??0)),r:c,n:v,seed:o()})}for(const u of p){const f=t.tone(u.p,u.n);e.card(Re.ink,u.p,u.n,u.r,f,u.seed,t.species),e.card(Re.wash,u.p,u.n,u.r,f,u.seed,t.species)}if(t.marks)for(const u of p){const f=t.tone(u.p,u.n);o()>t.marks(f,u.p)||e.card(Re.mark,xe(u.p,[o()-.5,o()-.5,o()-.5],u.r),u.n,u.r*(.25+.4*o()),f,o(),t.species)}return p.length}const Ka=(e,t,o,r,i,n)=>Array.from({length:n+1},(h,s)=>{const l=s/n;return{p:[0,1,2].map(p=>(1-l)*(1-l)*e[p]+2*(1-l)*l*t[p]+l*l*o[p]),r:r+(i-r)*l}}),Qa=(e,t,o)=>{const r=Math.cos(o),i=Math.sin(o),n=(t[0]*e[0]+t[1]*e[1]+t[2]*e[2])*(1-r);return[e[0]*r+(t[1]*e[2]-t[2]*e[1])*i+t[0]*n,e[1]*r+(t[2]*e[0]-t[0]*e[2])*i+t[1]*n,e[2]*r+(t[0]*e[1]-t[1]*e[0])*i+t[2]*n]},sn=(e,t)=>[Math.cos(e)*Math.cos(t),Math.sin(t),Math.sin(e)*Math.cos(t)];function rn(e,t,o,r,i,n,h=[0,0,0]){const s=.36*Math.hypot(...xe(o,e,-1)),l=xe(e,t,s),p=xe(o,r,-s);return{r0:i,r1:n,at:u=>{const f=1-u,y=Math.sin(u*6.283)*(1-.4*u);return[0,1,2].map(d=>f*f*f*e[d]+3*f*f*u*l[d]+3*f*u*u*p[d]+u*u*u*o[d]+y*h[d])},along:u=>{const f=1-u;return Le([0,1,2].map(y=>f*f*(l[y]-e[y])+2*f*u*(p[y]-l[y])+u*u*(o[y]-p[y])))},r:u=>i+(n-i)*u}}const qn=(e,t)=>Array.from({length:t+1},(o,r)=>({p:e.at(r/t),r:e.r(r/t)}));function wr({R:e,lean:t,foot:o,inside:r,seed:i,rnd:n}){const h=[],s=m=>1+m*(2*n()-1),l=m=>{const c=n()*6.283;return[Math.cos(c)*m,.6*(n()-.5)*m,Math.sin(c)*m]},p=(m,c,v,b)=>{const z={order:m,from:c,t:v,wood:b};return h.push(z),z},u=n()*6.283,f=i%2===1,y=f?[u,u+Math.PI]:[u];for(const[m,c]of y.entries()){const v=[t+Math.cos(c)*e*(f?.36:.16),.775,Math.sin(c)*e*(f?.36:.16)],b=f?[Math.cos(c)*.045,-.03,Math.sin(c)*.045]:[0,-.03,0],z=p(0,null,0,rn(b,sn(c+2.2,1.45),v,sn(c,1),f?.0225:.028,.0075,l(.022))),k=f?4:6;let E=c+(f?.5*(n()-.5):n()*6.283);for(let O=0;O<k;O++){const V=O/(k-1),S=.64+.025*m+(f?.23:.24)*V+.014*n(),T=z.wood.at(S),L=Math.sqrt(1-V),st=e*(.42+.36*L)*s(.08),W=[t+Math.cos(E)*st+(f?T[0]-t:0)*.55,0,Math.sin(E)*st+(f?T[2]:0)*.55],$=Math.hypot(W[0]-t,W[2]),rt=Math.min(1,e*.8/$);W[0]=t+(W[0]-t)*rt,W[2]*=rt,W[1]=o(W[0],W[2])-.004;const ct=Math.atan2(W[2]-T[2],W[0]-T[0]),Et=z.wood.r(S),Pt=p(1,z,S,rn(T,sn(ct+.5*(n()-.5),.72+.25*V),W,sn(ct+.5*(n()-.5),.15+.35*V),Et*(.86-.12*V),.0042,l(.02*Math.hypot(...xe(W,T,-1)))));d(Pt,O<2?5:4),E+=2.44*s(.12)}d(z,3,.9)}function d(m,c,v=.4){let b=n()<.5?-1:1;for(let z=0;z<c;z++,b=-b){const k=v+(.97-v)*(z+.25*n())/(c-.4),E=m.wood.at(k),O=m.wood.along(k),V=Le(Qa([O[0],0,O[2]],[0,1,0],b*.72*s(.2))),S=e*(.34-.14*k)*s(.18),T=xe(E,V,S);T[1]=o(T[0],T[2])+.012;const L=Le([V[0],.55,V[2]]),st=r(T),W=p(2,m,k,rn(E,Le(na(O,L,.55)),st,Le(xe(Le(xe(st,E,-1)),[0,.35,0])),Math.min(m.wood.r(k)*.72,.0075),.002));g(W,4)}}function g(m,c,v=.38){let b=n()<.5?-1:1;for(let z=0;z<c;z++,b=-b){const k=v+(1-v)*z/(c-.6),E=m.wood.at(k),O=m.wood.along(k),V=Le(Qa([O[0],0,O[2]],[0,1,0],b*.6*s(.3))),S=r(xe(E,[V[0],1*s(.3),V[2]],.062*s(.3)));p(3,m,k,rn(E,Le(na(O,Le(xe(S,E,-1)),.6)),S,Le(xe(Le(xe(S,E,-1)),[0,.3,0])),Math.min(m.wood.r(k)*.7,.0018),6e-4))}}return h}function xr(e=0,t=0){const o=t>0,r=t>1,i=Ve(4242+e*101),n=ha(),h=.44+.04*i(),s=.8,l=.03*(i()-.5),p=[{c:[l,s,0],r:[h*.72,.07,h*.72]}],u=8,f=i()*6.283;for(let S=0;S<u;S++){const T=f+(S+.35*(i()-.5))/u*6.283,L=h*(.58+.12*i());p.push({c:[l+Math.cos(T)*L,s-.018-.025*i(),Math.sin(T)*L],r:[h*.33,.04+.018*i(),h*.33]})}for(let S=0;S<4;S++){const T=f+S*1.7+i(),L=h*.38*i();p.push({c:[l+Math.cos(T)*L,s+.056,Math.sin(T)*L],r:[h*.32,.052,h*.34]})}const y=fa(p,.014),d=[l,s+.02,0],g=(S,T)=>s-.012-.062*Math.pow(Math.hypot(S-l,T)/h,2),m=S=>g(S[0],S[2])+.012*Math.sin(S[0]*23+e)*Math.sin(S[2]*21+2*e)-S[1],c=S=>{const T=y(S),L=m(S),st=Math.max(0,.03-Math.abs(T-L))/.03;return Math.max(T,L)+st*st*.0075},v=S=>Math.sin(S[0]*15+e*2+3*S[2])*Math.sin(S[2]*13+e+4*S[1])+.6*Math.sin(S[0]*31+1)*Math.sin(S[2]*34+9*S[1]+e);ua(n,{field:c,centre:d,reach:.6,size:r?.095:o?.044:.031,sink:r?.03:o?.012:0,gap:r?1.2:o?1.05:.95,net:r?[4,8]:o?[6,10]:[10,20],tone:(S,T)=>{const L=Math.max(0,(S[1]-g(S[0],S[2])+.02)/(s+.15-g(S[0],S[2])));return Math.max(.05,Math.min(1,.3+.52*Math.pow(L,.8)+.08*T[1]+.17*v(S)))},species:Jo.pine,tries:r?500:o?1500:5e3,flat:3,marks:o?null:S=>.3-.2*S},i);const z=S=>{let T=[S[0],Math.min(S[1],s+.055),S[2]];for(let L=0;L<14&&c(T)>-.01;L++)T=na(T,[l,s+.01,0],.07);return T},k=Ve(9001+e*37),E=[[9,7,4,3],[6,5,3,0],[3,2,0,0]][t],O=wr({R:h,lean:l,foot:g,inside:z,seed:e,rnd:k}),V=new Map(O.filter(S=>S.order===2).map(S=>{let T=0;for(;T<1&&S.wood.at(T)[1]<g(S.wood.at(T)[0],S.wood.at(T)[2])-.004;)T+=.05;return[S,Math.min(1,T)]}));for(const S of O){const{order:T,wood:L,from:st}=S,W=E[T],$=L.r0*977%1;if(W){if(T<3&&n.limb(qn(L,W),T?.54:.58,$),!o&&T===2&&V.get(S)<.95){const rt=V.get(S);n.twig(qn({at:ct=>L.at(rt+(1-rt)*ct),r:ct=>.0024-.0017*ct},W),$)}T===3&&st.order===2&&n.twig(qn(L,W),$)}}return n.finish()}function Mr(e=0,t=0){const o=t>0,r=t>1,i=Ve(777+e*53),n=ha(),h=.056+.01*i(),s=[];for(let u=0;u<9;u++){const f=u/8,y=h*Math.pow(Math.sin(Math.PI*Math.pow(.1+.88*f,.55)),.8),d=i()*6.283;s.push({c:[Math.cos(d)*y*.14,.1+.8*f,Math.sin(d)*y*.14],r:[y,.1,y]})}const l=fa(s,.008);return ua(n,{field:l,centre:[0,.5,0],axis:[.05,.96],reach:.55,size:r?.075:o?.05:.033,taper:u=>1-.62*Math.max(0,(u[1]-.55)/.45),gap:r?.95:o?.74:.72,net:r?[5,5]:o?[7,6]:[14,9],inset:o?.05:.35,tone:(u,f)=>Math.max(0,Math.min(1,.3+.3*u[1]+.2*(f[1]+.2)+.12*Math.sin(u[1]*37+Math.atan2(u[2],u[0])*3))),species:Jo.cypress,tries:o?500:3e3,marks:()=>o?0:.12},i),n.limb([{p:[0,-.03,0],r:.014},{p:[0,.09,0],r:.012}],.4,i()),n.finish()}function kr(e=0,t=!1,o=!1){const r=Ve(1777+e*71+(t?13:0)),i=ha(),n=t?.42:0,h=1-n,s=t?.27:.5,l=[],p=t?7:6,u=r()*6.283;l.push({c:[0,n+h*.45,0],r:[s*.42,h*.36,s*.42]});for(let d=0;d<p;d++){const g=u+d*2.4,m=s*(.52+.22*r()),c=n+h*(.2+.42*r());l.push({c:[Math.cos(g)*m,c,Math.sin(g)*m],r:[s*(.2+.12*r()),h*(.13+.08*r()),s*(.2+.12*r())]})}l.push({c:[s*.2*(r()-.5),n+h*.82,0],r:[s*.18,h*.15,s*.18]});const f=fa(l,.012),y=(d,g)=>Math.max(0,Math.min(1,.18+.62*(d[1]-n)/h+.26*g[1]));if(ua(i,{field:f,centre:[0,n+h*.45,0],reach:1.1,size:(t?.075:.12)*(o?1.75:1),gap:o?1.1:.95,net:o?[4,6]:[8,12],tone:y,species:Jo.bush,tries:o?300:1800},r),t)for(let d=0;d<(o?1:4);d++){const g=u+d*1.6,m=[.01,.3,0];i.limb(d?Ka(m,[Math.cos(g)*.09,.36,Math.sin(g)*.09],[Math.cos(g)*.15,n+h*.3,Math.sin(g)*.15],.012,.004,4):Ka([0,-.03,0],[.015,.15,0],[0,n+h*.4,0],.018,.009,4),.55,r())}return i.finish()}const aa={pine:[3,3,1],cypress:[1,1,1]},zr={pine:xr,cypress:Mr,bush:kr};function Fs(){const e=[["bush-0","bush",[0]],["bush-1","bush",[1]],["small-tree","bush",[2,!0]],["bush-far","bush",[0,!1,!0]],["small-tree-far","bush",[2,!0,!0]]];for(const t of["pine","cypress"])for(const[o,r]of aa[t].entries())for(let i=0;i<r;i++)e.push([`${t}-${i}-${o}`,t,[i,o]]);return e}const sa=(e,t)=>zr[e](...t);function Ar(e){const t=new Xe;return t.setAttribute("position",new Ct(e.position,3)),t.setAttribute("normal",new Ct(e.normal,3)),t.setAttribute("aCard",new Ct(e.aCard,4)),t.setAttribute("aTone",new Ct(e.aTone,3)),t.setIndex(new Ct(e.index,1)),Object.assign(t.userData,e.userData),t}let ln=null;const zo=new Map,Sr=()=>zo;function _r(){if(ln)return ln;const e=Fs();return ln=new Promise(t=>{const o=n=>{let h=n;const s=()=>{for(;h<e.length&&zo.has(e[h][0]);)h++;if(h>=e.length){t(zo);return}const[l,p,u]=e[h++];zo.set(l,sa(p,u)),setTimeout(s,0)};s()};let r=null;try{r=typeof Worker<"u"?new Worker(new URL("/build/assets/plant-worker-DLH5Ql4z.js",import.meta.url),{type:"module"}):null}catch{r=null}if(!r){o(0);return}let i=e.length;r.onmessage=({data:n})=>{if(zo.has(n.key))return;const h=e.find(s=>s[0]===n.key);zo.set(n.key,n.error?sa(h[1],h[2]):Ar(n.plant)),--i===0&&(r.terminate(),t(zo))},r.onerror=()=>{r.terminate(),o(0)},r.postMessage({list:e})}),ln}const Go=1200,Ee=(e,t,o=0)=>{let r=Math.imul(e|0,374761393)+Math.imul(t|0,668265263)+Math.imul(o|0,2147483647)|0;return r=Math.imul(r^r>>>13,1274126177),((r^r>>>16)>>>0)/4294967296};function Er(e){const t=[...e].sort((n,h)=>n[0]-h[0]||n[1]-h[1]),o=(n,h,s)=>(h[0]-n[0])*(s[1]-n[1])-(h[1]-n[1])*(s[0]-n[0]),r=[],i=[];for(const n of t){for(;r.length>=2&&o(r[r.length-2],r[r.length-1],n)<=0;)r.pop();r.push(n)}for(const n of t.reverse()){for(;i.length>=2&&o(i[i.length-2],i[i.length-1],n)<=0;)i.pop();i.push(n)}return r.slice(0,-1).concat(i.slice(0,-1))}function On(e,t,o){let r=!0,i=1/0;for(let n=0;n<e.length;n++){const h=e[n],s=e[(n+1)%e.length],l=s[0]-h[0],p=s[1]-h[1];l*(o-h[1])-p*(t-h[0])<0&&(r=!1);const u=Math.max(0,Math.min(1,((t-h[0])*l+(o-h[1])*p)/(l*l+p*p||1)));i=Math.min(i,Math.hypot(t-h[0]-u*l,o-h[1]-u*p))}return r?-i:i}const Za=(e,t,o)=>{const r=Math.floor(e),i=Math.floor(t);let n=e-r,h=t-i;n=n*n*(3-2*n),h=h*h*(3-2*h);const s=Ee(r,i,o),l=Ee(r+1,i,o),p=Ee(r,i+1,o),u=Ee(r+1,i+1,o);return s+(l-s)*n+(p-s)*h+(s-l-p+u)*n*h},xo=160;function*Fr(e,t,o={}){if(e.length<3)return[];const r=o.reach??Go,i=Er(e);let n=1/0,h=-1/0,s=1/0,l=-1/0;for(const[v,b]of i)n=Math.min(n,v),h=Math.max(h,v),s=Math.min(s,b),l=Math.max(l,b);const p=Vo.map(v=>new _t(v)),u=Qo.map(v=>new _t(v)),f=o.field??null,y=f?(v,b)=>f.at(v,b):(v,b)=>On(i,v,b);let d=0,g=0;for(const[v,b]of i)d+=v/i.length,g+=b/i.length;const m=[],c=xo/2;for(let v=Math.floor((n-r)/xo);v<=Math.ceil((h+r)/xo);v++)for(let b=Math.floor((s-r)/xo);b<=Math.ceil((l+r)/xo);b++){const z=(v+.5)*xo,k=(b+.5)*xo,E=f?y(z,k)-c*1.42:On(i,z,k);if(E<-c*1.5||E>r+c*1.5)continue;yield;const O=Math.atan2(k-g,z-d)+(Ee(v,b,18)-.5)*1.3,V=E<200?O:Ee(v,b,4)*Math.PI,S=Math.cos(V),T=Math.sin(V),L=30+10*Ee(v,b,12),st=50+30*Ee(v,b,13),W=Ee(v,b,14)*L,$=Ee(v,b,15)*st,rt=c*1.42;for(let ct=Math.floor((-rt-W)/L);ct*L+W<=rt;ct++){const Et=ct*L+W;for(const Pt of[-1,1]){let St=-rt,Rt=0;for(;St<rt;){Rt++;const X=v*7919+b*104729+ct*31+Pt*17,gt=8+6*Ee(X,Rt,5),Y=9+4*Ee(X,Rt,6),Nt=St+gt/2;St+=gt+(Ee(X,Rt,16)<.25?.8+2.5*Ee(X,Rt,17):.15);const Ut=((Nt-$)%st+st)%st;if(Ut<3.5+gt/2||Ut>st-3.5-gt/2)continue;const ut=Et+Pt*(2.6+Y/2),C=z+S*Nt-T*ut,D=k+T*Nt+S*ut,at=gt/2,wt=Y/2,$t=[[-at,-wt],[at,-wt],[at,wt],[-at,wt]].map(([ee,me])=>[C+S*ee-T*me,D+T*ee+S*me]);if($t.some(([ee,me])=>Math.abs(ee-z)>c-2||Math.abs(me-k)>c-2))continue;const xt=y(C,D),It=f?3+Math.max(gt,Y)/2:14;if(xt<It||xt>r)continue;if(f){const ee=On(i,C,D);if(ee<0&&(xt<26||ee<-160))continue}const tt=xt/r,jt=.7*Za(C/260,D/260,21)+.3*Za(C/90,D/90,22),Xt=.38+.42*tt;if(jt<(tt<.15?Xt*(tt/.15)**2:Xt)||Ee(X,Rt,3)<.06+.25*tt||o.keepOut&&(o.keepOut(C,D)||$t.some(([ee,me])=>o.keepOut(ee,me))))continue;const Wt=t(C,D);if(Wt===null||!Number.isFinite(Wt))continue;const Ft=$t.flatMap((ee,me)=>{const ge=$t[(me+1)%4];return[ee,[(ee[0]+ge[0])/2,(ee[1]+ge[1])/2]]}),Me=Math.min(Wt,...Ft.map(([ee,me])=>t(ee,me)).filter(Number.isFinite)),ye=o.lowY?[[C,D],...Ft].map(([ee,me])=>o.lowY(ee,me)).filter(Number.isFinite):[],ze=Ss(Wt-Me,ye.length?Math.max(0,Me-Math.min(...ye)):0,"far roof"),he=Ir(C,D,Wt,S,T,gt,Y,Ee(X,Rt,7),Ee(X,Rt,8),Ee(X,Rt,9),Ee(X,Rt,10),Ee(X,Rt,11),p,u,ze.podium,ze.deep);he.d=xt,m.push(he)}}}}return m}function Ir(e,t,o,r,i,n,h,s,l,p,u,f,y,d,g=0,m=0){const c=-ca-g,v=3.2*(1+Math.floor(s*2.4)),b=2.4+1.2*l,z=y[Math.floor(p*y.length)],k=d[Math.floor(u*d.length)].clone().multiplyScalar(.94+.1*f),E=(ut,C,D)=>[e+r*ut-i*C,o+D,t+i*ut+r*C],O=[],V=[],S=[],T=[],L=[],st=[],W=(ut,C,D,at,wt,$t=[[0,0],[0,0],[0,0]])=>{const xt=[C[0]-ut[0],C[1]-ut[1],C[2]-ut[2]],It=[D[0]-ut[0],D[1]-ut[1],D[2]-ut[2]];let tt=[xt[1]*It[2]-xt[2]*It[1],xt[2]*It[0]-xt[0]*It[2],xt[0]*It[1]-xt[1]*It[0]];const jt=(ut[0]+C[0]+D[0])/3-e,Xt=(ut[2]+C[2]+D[2])/3-t;tt[0]*jt+tt[2]*Xt+tt[1]*4<0&&([C,D]=[D,C],$t=[$t[0],$t[2],$t[1]],tt=tt.map(Ft=>-Ft));const Wt=Math.hypot(...tt)||1;[ut,C,D].forEach((Ft,Me)=>{O.push(...Ft),V.push(tt[0]/Wt,tt[1]/Wt,tt[2]/Wt),S.push(at.r,at.g,at.b),T.push(m>0&&Ft[1]<o+c-1e-4?Ft[1]-o-c:Math.max(0,Ft[1]-o)),L.push(wt),st.push(...$t[Me])})},$=n/2,rt=h/2,ct=.4,Et=[[-$,-rt],[$,-rt],[$,rt],[-$,rt]];for(let ut=0;ut<4;ut++){const[C,D]=[Et[ut],Et[(ut+1)%4]];W(E(C[0],C[1],c-m),E(D[0],D[1],c-m),E(D[0],D[1],v),z,Bt.outline,[[0,0],[1,0],[1,1]]),W(E(C[0],C[1],c-m),E(D[0],D[1],v),E(C[0],C[1],v),z,Bt.outline,[[0,0],[1,1],[0,1]])}const Pt=E(-$+rt,0,v+b),St=E($-rt,0,v+b),Rt=[E(-$-ct,-rt-ct,v-.1),E($+ct,-rt-ct,v-.1),E($+ct,rt+ct,v-.1),E(-$-ct,rt+ct,v-.1)],X=k.clone().multiplyScalar(.95),gt=[[0,0],[1,0],[1,1]],Y=[[0,0],[1,1],[0,1]],Nt=[[1,0],[0,1],[0,0]];W(Rt[0],Rt[1],St,k,Bt.outline,gt),W(Rt[0],St,Pt,k,Bt.outline,Y),W(Rt[2],Rt[3],Pt,X,Bt.outline,gt),W(Rt[2],Pt,St,X,Bt.outline,Y),W(Rt[1],Rt[2],St,X,Bt.outlineTri,Nt),W(Rt[3],Rt[0],Pt,k,Bt.outlineTri,Nt);const Ut=O.length/3;return{positions:new Float32Array(O),normals:new Float32Array(V),colors:new Float32Array(S),heights:new Float32Array(T),shades:new Float32Array(Ut),mats:new Float32Array(L),ruvs:new Float32Array(st),triangles:Ut/3,cx:e,cz:t,g:o,foot:o+c,deep:m,corners:Et.map(([ut,C])=>{const D=E(ut,C,0);return[D[0],D[2]]})}}const Tr=8,Dn=new WeakMap;function Pr(e){return e?Array.isArray(e)?[e]:e.type==="Polygon"?e.coordinates:e.type==="MultiPolygon"?e.coordinates.flat():[]:[]}function Rr(e,t,o,r){let i=1/0,n=-1/0;for(const s of r)for(const l of s)i=Math.min(i,l[1]),n=Math.max(n,l[1]);i=Math.max(0,Math.floor(i)),n=Math.min(o-1,Math.ceil(n));const h=[];for(let s=i;s<=n;s++){const l=s+.5;h.length=0;for(const p of r)for(let u=0,f=p.length;u<f;u++){const y=p[u],d=p[(u+1)%f];y[1]<=l!=d[1]<=l&&h.push(y[0]+(l-y[1])/(d[1]-y[1])*(d[0]-y[0]))}h.sort((p,u)=>p-u);for(let p=0;p+1<h.length;p+=2){const u=Math.max(0,Math.round(h[p])),f=Math.min(t-1,Math.round(h[p+1])-1);for(let y=u;y<=f;y++)e[s*t+y]=1}}for(const s of r)for(const l of s){const p=Math.floor(l[0]),u=Math.floor(l[1]);p>=0&&u>=0&&p<t&&u<o&&(e[u*t+p]=1)}}function Xa(e,t,o,r,i){let n=0;r[0]=0,i[0]=-1/0,i[1]=1/0;for(let h=1;h<t;h++){let s=(e[h]+h*h-(e[r[n]]+r[n]*r[n]))/(2*h-2*r[n]);for(;s<=i[n];)n--,s=(e[h]+h*h-(e[r[n]]+r[n]*r[n]))/(2*h-2*r[n]);n++,r[n]=h,i[n]=s,i[n+1]=1/0}n=0;for(let h=0;h<t;h++){for(;i[n+1]<h;)n++;o[h]=(h-r[n])*(h-r[n])+e[r[n]]}}function Is(e,t={}){const o=e.lots??e;if(Dn.has(o))return Dn.get(o);const r=t.pad??1500,[i,n]=e.origin,h=111320*Math.cos(n*Math.PI/180),s=110574,l=W=>[(W[0]-i)*h,-(W[1]-n)*s],p=[];for(const W of e.lots??[])p.push([W.polygon.map(l)]);for(const W of e.landmarks??[])W.polygon&&p.push(Pr(W.polygon).map($=>$.map(l)));for(const W of["street","squares","gardens","yard_gardens"]){const $=e[W];if(!$)continue;const rt=$.type==="Polygon"?[$.coordinates]:$.type==="MultiPolygon"?$.coordinates:[];for(const ct of rt)p.push(ct.map(Et=>Et.map(l)))}let u=1/0,f=1/0,y=-1/0,d=-1/0;for(const W of p)for(const $ of W[0]??[])u=Math.min(u,$[0]),f=Math.min(f,$[1]),y=Math.max(y,$[0]),d=Math.max(d,$[1]);Number.isFinite(u)||(u=-250,f=-250,y=250,d=250);const g=Tr;u=Math.floor((u-r)/g)*g,f=Math.floor((f-r)/g)*g;const m=Math.ceil((y+r-u)/g)+1,c=Math.ceil((d+r-f)/g)+1,v=new Uint8Array(m*c);for(const W of p)Rr(v,m,c,W.map($=>$.map(rt=>[(rt[0]-u)/g,(rt[1]-f)/g])));const b=1e12,z=Math.max(m,c),k=new Float64Array(z),E=new Float64Array(z),O=new Int32Array(z),V=new Float64Array(z+1),S=new Float64Array(m*c);for(let W=0;W<m*c;W++)S[W]=v[W]?0:b;for(let W=0;W<m;W++){for(let $=0;$<c;$++)k[$]=S[$*m+W];Xa(k,c,E,O,V);for(let $=0;$<c;$++)S[$*m+W]=E[$]}for(let W=0;W<c;W++){for(let $=0;$<m;$++)k[$]=S[W*m+$];Xa(k,m,E,O,V);for(let $=0;$<m;$++)S[W*m+$]=E[$]}const T=new Float32Array(m*c);for(let W=0;W<m*c;W++)T[W]=Math.sqrt(S[W])*g;const L=(W,$)=>{const rt=(W-u)/g-.5,ct=($-f)/g-.5,Et=Math.floor(rt),Pt=Math.floor(ct);if(Et<0||Pt<0||Et>=m-1||Pt>=c-1)return r*2;const St=rt-Et,Rt=ct-Pt,X=Pt*m+Et;return(T[X]*(1-St)+T[X+1]*St)*(1-Rt)+(T[X+m]*(1-St)+T[X+m+1]*St)*Rt},st={x0:u,z0:f,cell:g,w:m,h:c,dist:T,at:L,inside:(W,$)=>L(W,$)<g*.5,toLngLat:(W,$)=>[i+W/h,n-$/s]};return Dn.set(o,st),st}const Lr=100,Cr=72,Wr=40,To=70,Nr=600,qr=300,Hn=800,Or=170,Dr=12,Ja=65,Hr=120,$r=.26,jr=510,$n=260,Ts=6,Ur=.5,Ya=30,ts=e=>e<0?0:e>1?1:e;function Br(e,t,o=.56){let r=e;const i=r[0],n=r[r.length-1];i[0]===n[0]&&i[1]===n[1]&&(r=r.slice(0,-1));const h=r.length,s=r.map(t),l=[{polygon:e,shared:[]}];if(h<4||h>8)return l;let p=0;for(let v=0;v<h;v++){const b=s[v],z=s[(v+1)%h],k=s[(v+2)%h],E=Math.sign((z[0]-b[0])*(k[1]-z[1])-(z[1]-b[1])*(k[0]-z[0]));if(E&&p&&E!==p)return l;p=p||E}const u=s.reduce((v,b)=>[v[0]+b[0]/h,v[1]+b[1]/h],[0,0]);let f=1/0,y=0;for(let v=0;v<h;v++){const b=s[v],z=s[(v+1)%h],k=Math.hypot(z[0]-b[0],z[1]-b[1])||1,E=Math.abs((z[0]-b[0])*(u[1]-b[1])-(z[1]-b[1])*(u[0]-b[0]))/k;f=Math.min(f,E),y=Math.max(y,E)}if(f<20)return l;const d=r.reduce((v,b)=>[v[0]+b[0]/h,v[1]+b[1]/h],[0,0]),g=r.map(v=>[d[0]+(v[0]-d[0])*o,d[1]+(v[1]-d[1])*o]),m=r.map((v,b)=>({polygon:[v,r[(b+1)%h],g[(b+1)%h],g[b]],shared:[1,3]})),c=.41*((1-o)*y)/2;return[{polygon:g,shared:[],core:!0,lift:Math.max(1,Math.ceil(c/3.2))},...m].map(v=>({...v,lift:v.lift??Math.max(1,Math.ceil(c/3.2))}))}function cn(e,t=null){let o=0;for(const d of e)o+=d.triangles*3;const r=new Float32Array(o*3),i=new Int8Array(o*3),n=new Uint8Array(o*3),h=new Float32Array(o),s=new Uint8Array(o),l=new Uint8Array(o),p=new Int16Array(o*2),u=t?new Uint16Array(o):null;let f=0;e.forEach((d,g)=>{const m=d.triangles*3;r.set(d.positions,f*3),h.set(d.heights,f);for(let c=0;c<m*3;c++)i[f*3+c]=Math.round(d.normals[c]*127),n[f*3+c]=Math.round(ts(d.colors[c])*255);for(let c=0;c<m;c++)s[f+c]=Math.round(ts(d.shades[c])*255),l[f+c]=d.mats[c],p[(f+c)*2]=Math.max(-32767,Math.min(32767,Math.round(d.ruvs[c*2]*Xo))),p[(f+c)*2+1]=Math.max(-32767,Math.min(32767,Math.round(d.ruvs[c*2+1]*Xo))),u&&(u[f+c]=t[g]);f+=m});const y=new Xe;return y.setAttribute("position",new Ct(r,3)),y.setAttribute("normal",new Ct(i,3,!0)),y.setAttribute("color",new Ct(n,3,!0)),y.setAttribute("height",new Ct(h,1)),y.setAttribute("shade",new Ct(s,1,!0)),y.setAttribute("mat",new Ct(l,1)),y.setAttribute("ruv",new Ct(p,2)),u&&y.setAttribute("hid",new Ct(u,1)),y.userData.triangles=o/3,y}const es=e=>{let t=0;for(const i of e)t+=i.edges.length;const o=new Float32Array(t*7);let r=0;for(const i of e)for(const n of i.edges)o[r++]=n[0],o[r++]=n[1],o[r++]=n[2],o[r++]=n[3],o[r++]=n[4],o[r++]=n[5],o[r++]=Xn[n[6]]??.5;return o};function os(e,t,o,r=22){const n=[],h=[],s=f=>f[0]>o[0]-500&&f[0]<o[2]+500&&f[1]>o[1]-500&&f[1]<o[3]+500;for(const f of e?.features??[]){const y=f.geometry;if(!y)continue;const d=f.properties?.kind,g=y.type==="Polygon"?[y.coordinates]:y.type==="MultiPolygon"?y.coordinates:[],m=y.type==="LineString"?[y.coordinates]:y.type==="MultiLineString"?y.coordinates:[];if(d==="area")for(const c of g)for(const v of c){const b=v.map(t);b.some(s)&&n.push(b)}for(const c of d==="river"?m:[]){const v=c.map(t);if(v.some(s))for(let b=1;b<v.length;b++)h.push([v[b-1],v[b],r+8])}}for(const f of n)for(let y=0;y<f.length;y++)h.push([f[y],f[(y+1)%f.length],r]);if(!h.length)return null;const l=new Map;for(const f of h){const[y,d,g]=f;for(let m=Math.floor((Math.min(y[0],d[0])-g)/100);m<=Math.floor((Math.max(y[0],d[0])+g)/100);m++)for(let c=Math.floor((Math.min(y[1],d[1])-g)/100);c<=Math.floor((Math.max(y[1],d[1])+g)/100);c++){const v=`${m},${c}`;l.has(v)||l.set(v,[]),l.get(v).push(f)}}const p=n.map(f=>[Math.min(...f.map(y=>y[0])),Math.min(...f.map(y=>y[1])),Math.max(...f.map(y=>y[0])),Math.max(...f.map(y=>y[1]))]),u=(f,y)=>{let d=!1;for(let g=0;g<n.length;g++){const m=n[g],c=p[g];if(!(f<c[0]||f>c[2]||y<c[1]||y>c[3]))for(let v=0,b=m.length-1;v<m.length;b=v++)m[v][1]>y!=m[b][1]>y&&f<(m[b][0]-m[v][0])*(y-m[v][1])/(m[b][1]-m[v][1])+m[v][0]&&(d=!d)}return d};return(f,y)=>{for(const[d,g,m]of l.get(`${Math.floor(f/100)},${Math.floor(y/100)}`)??[]){const c=g[0]-d[0],v=g[1]-d[1],b=Math.max(0,Math.min(1,((f-d[0])*c+(y-d[1])*v)/(c*c+v*v||1)));if(Math.hypot(f-d[0]-b*c,y-d[1]-b*v)<m)return!0}return n.length>0&&u(f,y)}}const fn=9,Gr=["box","amphora","dolium","bowl"];function Vr(e,t,o=Ts){const r=e.sides,i={...e.pieces};let n=e.edges;if(r&&r.length){const s=[];for(let l=0;l<r.length;l+=fn){const p=r[l+5],u=r[l+6];s.push(!(p||u)||(t[0]-r[l+7])*p+(t[2]-r[l+8])*u>-(Ur+o))}if(s.some(l=>!l)){const l=(p,u,f)=>{const y=[];y.push(p.slice(0,r[u]));for(let d=0,g=0;d<r.length;d+=fn,g++){const m=r[d+u],c=d+fn<r.length?r[d+fn+u]:f;s[g]&&y.push(p.slice(m,c))}return y};for(const[p,u]of Gr.entries()){const f=e.pieces[u];if(!f?.length)continue;const y=l(f,p,f.length),d=new Array(y.reduce((m,c)=>m+c.length,0));let g=0;for(const m of y)for(const c of m)d[g++]=c;i[u]=d}n=l(e.edges,4,e.edges.length).flat()}}const h=e.pieces.eave;if(h?.length){const s=[];for(let l=0;l<h.length;l+=19){const p=t[0]-h[l+12],u=t[1]-h[l+13],f=t[2]-h[l+14],y=Math.hypot(h[l+4],h[l+6]),d=Math.hypot(h[l+8],h[l+10]),g=p*h[l+4]+u*h[l+5]+f*h[l+6]+o*y,m=p*h[l+8]+f*h[l+10]+o*d,c=b=>b>=0&&b<h.length&&h[b]===h[l]&&h[b+2]===h[l+2]&&Math.abs(Math.hypot(h[b+12]-h[l+12],h[b+13]-h[l+13],h[b+14]-h[l+14])-no)<.02,v=!c(l-19)||!c(l+19);if(g>-.3||m>-.3||v)for(let b=0;b<19;b++)s.push(h[l+b])}i.eave=s}return{pieces:i,edges:n}}const Kr=4;function Qr(e,t,o,r){const i=[];for(let n=0;n<e.length;n++){const h=e[n],s=e[(n+1)%e.length],l=Math.max(1,Math.ceil(Math.hypot((s[0]-h[0])*t,(s[1]-h[1])*o)/r));for(let p=0;p<l;p++)i.push([h[0]+(s[0]-h[0])*p/l,h[1]+(s[1]-h[1])*p/l])}return i}function Zr(e,t=()=>0,o={}){const r=Ps(e,t,o);let i=r.next();for(;!i.done;)i=r.next();return i.value}function*Ps(e,t=()=>0,o={}){const[r,i]=e.origin,n=111320*Math.cos(i*Math.PI/180),h=110574,s=([A,U])=>[(A-r)*n,-(U-i)*h],l=t(r,i),p=(e.landmarks??[]).filter(A=>A.build==="hall"&&A.polygon?.length>=4).flatMap((A,U)=>{const B=Math.max(2,Math.round(A.height_m*.72/3.2)),J={type:"warehouse",monument:!0,roof:"hip",shops:!1,seed:7919*(U+1),hall:!0};return Br(A.polygon,s).map((ot,K)=>({...J,id:K?`M${U+1}.${K}`:`M${U+1}`,polygon:ot.polygon,shared:ot.shared,floors:ot.core||!ot.lift?B:Math.max(2,B-ot.lift),seed:J.seed+K*31,hallRing:A.polygon}))}),u=A=>{const U=A.polygon.map(K=>t(...K)),B=Math.min(...U),J=Math.max(...U),ot=Math.max(B,J-.33*A.floors*3.2);return{y:ot,podium:ot-B}},f=o.lowAt??null,y=(A,U)=>{const B=Qr(A.polygon,n,h,Kr),J=Math.min(U,...B.map(K=>t(...K)-l)),ot=f?B.map(K=>f(...K)).filter(K=>Number.isFinite(K)):[];return{podium:U-J,deep:ot.length?Math.max(0,J-(Math.min(...ot)-l)):0}},d=[];for(const A of[...e.lots??[],...p]){yield;const U=A.polygon.map(s),B=_s({...A,polygon:U}),J=A.hall?u(A):null,ot=(A.hall?J.y:A.court?Math.max(...A.polygon.map(dt=>t(...dt))):t(...A.front??A.polygon[0]))-l,K=y(A,ot),{podium:At,deep:Tt}=Ss(Math.max(J?.podium??0,K.podium),K.deep,`lot ${A.id}`);d.push({lot:{...A,polygon:U,front:A.front?s(A.front):void 0,balcony_at:A.balcony_at?s(A.balcony_at):void 0,...At>0?{podium:At}:{},...Tt>0?{deep:Tt}:{}},groundY:ot,shade:e.wall_shade?.[A.id],cx:B.cx,cz:B.cz,r:Math.max(...U.map(dt=>Math.hypot(dt[0]-B.cx,dt[1]-B.cz)))})}const g=(A,U,B)=>{const J=d[A];return cr(J.lot,J.groundY,J.shade,Ve(J.lot.seed??1),{detail:U,eaves:B})},m=o.uniforms??ho(),c=new fo;c.name="street-scene";const v=new Uint8Array(Math.max(1,d.length)),b=new xa(v,v.length,1,Ma,js);b.magFilter=b.minFilter=ka,b.needsUpdate=!0,m.uNearFlags.value=b;const z=new xa(Float32Array.from(d.length?d.map(A=>A.groundY):[0]),Math.max(1,d.length),1,Ma,Us);z.magFilter=z.minFilter=ka,z.needsUpdate=!0,m.uGroundY.value=z;let k=0,E=0,O=0;const V=[],S=new Bs,T=new Gs,L=new oo,st=(A,U=!0,B=!1,J=!0)=>{L.multiplyMatrices(A,c.matrixWorld),S.setFromProjectionMatrix(L);for(const K of[...V,...ct,...X])T.copy(K.geometry.boundingSphere),T.radius+=5,K.visible=[0,1,2,3].every(At=>S.planes[At].distanceToPoint(T.center)>=-T.radius);for(const K of[...V,...ct])K.geometry.userData.shown===0&&(K.visible=!1);if(!U&&!B)for(const K of X)K.visible=!1;if(U)for(const K of X)K.userData.edge&&(K.visible=!1);const ot=X.filter(K=>K.visible).length;if(B&&!U&&ot>Dr){if(!Y&&gt.length&&(Y=new to(cn(gt),rt),Y.frustumCulled=!1,Y.name="far-roofs-all",c.add(Y)),Y){for(const K of X)K.visible=!1;Y.visible=!0}}else Y&&(Y.visible=!1);if(U||!J)for(const K of ct)K.visible=!1;Et&&(Et.visible=!U&&J)},W={mesh:null,all:null,hids:null,total:0},$=Wo(m,{hideNear:!0}),rt=Wo(m),ct=[];let Et=null,Pt=0,St=[];if(d.length){const A=[];for(let dt=0;dt<d.length;dt++)A.push(g(dt,0,!1)),yield;St=A.map(dt=>({bush:[...dt.pieces.bushA,...dt.pieces.bushB],smallTree:dt.pieces.smallTree}));const U=new Map,B=new Map;d.forEach((dt,nt)=>{const ht=!!dt.lot.back,Mt=ht?Hn:qr,bt=ht?B:U,pt=`${Math.floor(dt.cx/Mt)},${Math.floor(dt.cz/Mt)}`;bt.has(pt)||bt.set(pt,[]),bt.get(pt).push(nt)});for(const[dt,nt,ht]of[[U,V,"houses"],[B,ct,"back-houses"]])for(const[Mt,bt]of dt){const pt=cn(bt.map(se=>A[se]),bt);pt.computeBoundingSphere();const Ot=new Uint32Array(bt.length+1);bt.forEach((se,oe)=>{Ot[oe+1]=Ot[oe]+A[se].triangles*3}),pt.userData.ids=bt,pt.userData.starts=Ot,k+=pt.userData.triangles;const Gt=new to(pt,$);Gt.frustumCulled=!1,Gt.name=nt.length||ht!=="houses"?`${ht}-${Mt}`:"houses",c.add(Gt),nt.push(Gt),yield}O=k*3*Ya;const J=dt=>{const nt=es(dt.map(bt=>A[bt])),ht=new Uint16Array(nt.length/7);let Mt=0;for(const bt of dt)for(let pt=0;pt<A[bt].edges.length;pt++)ht[Mt++]=bt;return{segs:nt,hids:ht}},ot=d.map((dt,nt)=>nt),K=J(ot.filter(dt=>!d[dt].lot.back));yield;const At=J(ot.filter(dt=>d[dt].lot.back));yield,E=K.segs.length/7,W.all=K.segs.slice(),W.hids=K.hids.slice(),W.total=E;const Tt=Co(K.segs,m,{hids:K.hids});yield,W.mesh=Tt,Tt.name="ink",c.add(Tt),At.segs.length&&(Pt=At.segs.length/7,Et=Co(At.segs,m,{hids:At.hids}),Et.name="ink-back",c.add(Et))}let Rt=0;const X=[];let gt=[],Y=null;if(d.length&&o.groundFar){const A=n,U=h;let B=1/0,J=1/0,ot=-1/0,K=-1/0;for(const pt of d)B=Math.min(B,pt.cx),J=Math.min(J,pt.cz),ot=Math.max(ot,pt.cx),K=Math.max(K,pt.cz);const At=[B-Go,J-Go,ot+Go,K+Go],Tt=o.water?os(o.water,s,At):null;yield;const dt=e.roads?.coordinates?.length?os({features:[{properties:{kind:"river"},geometry:e.roads}]},s,At,3):null,nt=Tt&&dt?(pt,Ot)=>Tt(pt,Ot)||dt(pt,Ot):Tt??dt;yield;const ht=e.origin?Is(e):null;yield;const Mt=yield*Fr(d.map(pt=>[pt.cx,pt.cz]),(pt,Ot)=>{const Gt=o.groundFar(r+pt/A,i-Ot/U);return Gt===null||!(Gt>.5)?null:Gt-l},{keepOut:nt,field:ht,lowY:f?(pt,Ot)=>{const Gt=f(r+pt/A,i-Ot/U);return Number.isFinite(Gt)?Gt-l:null}:null});gt=Mt;const bt=new Map;for(const pt of Mt){const Ot=`${pt.d<Or?"edge-":""}${Math.floor(pt.cx/Hn)},${Math.floor(pt.cz/Hn)}`;bt.has(Ot)||bt.set(Ot,[]),bt.get(Ot).push(pt)}for(const[pt,Ot]of bt){const Gt=cn(Ot);Gt.computeBoundingSphere(),Rt+=Gt.userData.triangles;const se=new to(Gt,rt);se.frustumCulled=!1,se.name=`far-roofs-${pt}`,c.add(se),se.userData.edge=pt.startsWith("edge-"),X.push(se),yield}}const Nt=20,Ut=Math.cos(20*Math.PI/180),ut=.42,C={eye:null,forward:null,on:!1},D=(A,U)=>{if(v[A])return!1;if(!U)return!0;const B=d[A],J=B.cx-U.eye[0],ot=B.cz-U.eye[1],K=J*U.forward[0]+ot*U.forward[1],At=Math.hypot(J,ot);return K+B.r<-Nt?!1:!(At>80&&K+B.r+Nt<(At-B.r-Nt)*ut)},at=new Uint8Array(d.length),wt=new Uint8Array(d.length);let $t=!1;const xt=A=>{C.eye=A?.eye??null,C.forward=A?.forward??null,C.on=!0,wt.set(at);for(let J=0;J<d.length;J++)at[J]=D(J,A)?1:0;const U=!$t;$t=!0;let B=U;for(const J of[...V,...ct]){const ot=J.geometry,{ids:K,starts:At}=ot.userData;if(!K||!U&&ot.index&&!K.some(ht=>at[ht]!==wt[ht]))continue;B=!0;let Tt=ot.index;Tt||(Tt=new Ct(new Uint32Array(At[K.length]),1),ot.setIndex(Tt));const dt=Tt.array;let nt=0;for(let ht=0;ht<K.length;ht++)if(at[K[ht]])for(let Mt=At[ht];Mt<At[ht+1];Mt++)dt[nt++]=Mt;ot.setDrawRange(0,nt),ot.userData.shown=nt/3,Tt.needsUpdate=!0}if(W.mesh&&B){const J=W.mesh.geometry,ot=W.all,K=W.hids,At=J.getAttribute("aStart").data,Tt=At.array,dt=J.getAttribute("aHid").array;let nt=0;for(let ht=0;ht<W.total;ht++)if(at[K[ht]]){for(let Mt=0;Mt<7;Mt++)Tt[nt*7+Mt]=ot[ht*7+Mt];dt[nt++]=K[ht]}J.instanceCount=nt,At.needsUpdate=!0,J.getAttribute("aHid").needsUpdate=!0,W.shown=nt}},It=A=>{if(!A){(!C.on||C.eye)&&xt(null);return}const U=C.eye,B=C.forward;(!U||Math.hypot(A.eye[0]-U[0],A.eye[1]-U[1])>=Nt||A.forward[0]*B[0]+A.forward[1]*B[1]<Ut)&&xt(A)},tt={eave:ko(N0(),rt,"roof.eave.unit",2048),imbrex:ko(q0(),rt,"roof.imbrex",1024),antefix:ko(O0(),rt,"roof.antefix",256),box:ko(j0(),rt,"box",2048)},jt=new Map;for(const[A,U,B]of Fs()){for(;!o.plants?.has(A)&&o.plantsPending?.();)yield"wait";if(o.plants?.has(A)){jt.set(A,o.plants.get(A));continue}jt.set(A,sa(U,B)),yield}const Xt=br(m),Wt=(A,U)=>{const B=ko(A,Xt,U,64);return B.object.renderOrder=1,B};tt.bushA=Wt(jt.get("bush-0"),"bush-a"),tt.bushB=Wt(jt.get("bush-1"),"bush-b"),tt.smallTree=Wt(jt.get("small-tree"),"small-tree");for(const A of Object.values(tt))c.add(A.object);const Ft={bush:Wt(jt.get("bush-far"),"bush-far"),smallTree:Wt(jt.get("small-tree-far"),"small-tree-far")};for(const A of Object.values(Ft))c.add(A.object);const Me=(A=null)=>{const U=St.filter((B,J)=>{if(v[J])return!1;const ot=d[J].cx-(A?.eye[0]??0),K=d[J].cz-(A?.eye[1]??0);return!A||ot*A.forward[0]+K*A.forward[1]>-40&&Math.hypot(ot,K)<$n});for(const B of Object.keys(Ft))Ft[B].fill(U.map(J=>J[B]))};Me();const ye=o.kit??null,ze=["amphora","dolium","bowl"],he={};let ee=!1;const me={r:1,g:1,b:1},ge=(A=null)=>{if(!ee)return;const U=Object.fromEntries(Object.keys(he).map(B=>[B,[]]));Dt.forEach((B,J)=>{if(A){const bt=B.x-A.eye[0],pt=B.z-A.eye[1],Ot=bt*A.forward[0]+pt*A.forward[1],Gt=Math.hypot(bt,pt);if(Ot<-40||Gt>jr||Gt>Ja&&Ot<Gt*$r)return}if(A&&!B.set&&J%3!==0&&Math.hypot(B.x-A.eye[0],B.z-A.eye[1])>$n)return;const ot=B.species==="cypress"?"cypress":"pine",K=A?Math.hypot(B.x-A.eye[0],B.z-A.eye[1],m.uEye.value.y-B.y)*15/(B.height_m||10):1/0,At=K<Ja?0:K<Hr||A&&B.set&&K<$n?1:2,Tt=`${ot}-${J%aa[ot][At]}-${At}`,dt=Math.max(1,B.height_m||10),nt=J*2.399963,ht=Math.cos(nt)*dt,Mt=Math.sin(nt)*dt;ao(U[Tt],[B.x,B.y,B.z],[ht,0,Mt],[0,dt,0],[-Mt,0,ht],me)});for(const B of Object.keys(U))he[B].fill([U[B]])},Ae=()=>{if(ee||!ye?.ready)return!1;for(const A of ze){const U=ye.get(A,2)??ye.get(A,1);U&&(tt[A]=ko(U,rt,`kit.${A}`,128),c.add(tt[A].object))}for(const A of["pine","cypress"])for(const[U,B]of aa[A].entries())for(let J=0;J<B;J++){const ot=`${A}-${J}-${U}`;he[ot]=Wt(jt.get(ot),ot),c.add(he[ot].object)}for(const A of ue)c.remove(A),A.geometry.dispose();return ue.length=0,ee=!0,ge(),!0},Ce=new Map,ft={focus:null,mesh:null,ink:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null},qt=()=>{ft.mesh&&(c.remove(ft.mesh),ft.mesh.geometry.dispose(),ft.mesh=null),ft.ink&&(c.remove(ft.ink),ft.ink.geometry.dispose(),ft.ink.material.dispose(),ft.ink=null);for(const A of Object.values(tt))A.fill([]);v.fill(0),b.needsUpdate=!0,Object.assign(ft,{focus:null,houses:0,triangles:0,edges:0,windows:0,shutters:0,balconies:0,list:[],faceEye:null})},x=(A,U,B)=>{const J=[];return d.forEach((ot,K)=>{if(Math.hypot(ot.cx-B[0],ot.cz-B[1])>Lr)return;const Tt=ot.cx-A[0],dt=ot.cz-A[1];J.push([K,Math.hypot(Tt,dt)<=Cr&&Tt*U[0]+dt*U[1]>-15])}),J},N=(A,U)=>{const B=`${A}:${U?1:0}`;let J=Ce.get(B);return J||(J=g(A,1,U),Ce.set(B,J),Ce.size>Nr&&Ce.delete(Ce.keys().next().value)),J},Q=({eye:A,forward:U,ahead:B=To},J=1/0)=>{if(!d.length)return!0;const ot=[A[0]+U[0]*Math.min(B,To),A[1]+U[1]*Math.min(B,To)];for(const[K,At]of x(A,U,ot))if(!Ce.has(`${K}:${At?1:0}`)){if(performance.now()>J)return!1;N(K,At)}return!0},yt=({eye:A,forward:U,ahead:B=To,enabled:J=!0,budget:ot=1/0})=>{const K=Ae();if(!J||!d.length)return ft.focus&&(qt(),ge(),Me()),It(null),!1;K&&(ft.focus=null);const At=[A[0]+U[0]*Math.min(B,To),A[1]+U[1]*Math.min(B,To)];if(ft.focus&&Math.hypot(At[0]-ft.focus[0],At[1]-ft.focus[1])<Wr){It({eye:A,forward:U});const ht=m.uEye.value;return ft.faceEye&&Math.hypot(ht.x-ft.faceEye[0],ht.y-ft.faceEye[1],ht.z-ft.faceEye[2])>=Ts&&zt(),!1}const Tt=x(A,U,At);if(ot<1/0){const ht=performance.now()+ot;for(const[Mt,bt]of Tt)if(!Ce.has(`${Mt}:${bt?1:0}`)){if(performance.now()>ht)return It({eye:A,forward:U}),c.userData.nearPending=!0,!1;N(Mt,bt)}}c.userData.nearPending=!1,qt(),ft.focus=At;const dt=[];for(const[ht,Mt]of Tt){const bt=N(ht,Mt);dt.push(bt),v[ht]=255,ft.windows+=bt.windows,ft.shutters+=bt.shutters,ft.balconies+=bt.features.includes("balcony")?1:0}if(b.needsUpdate=!0,xt({eye:A,forward:U}),ft.houses=dt.length,ge({eye:A,forward:U}),Me({eye:A,forward:U}),!dt.length)return!0;const nt=cn(dt);return ft.triangles=nt.userData.triangles,ft.mesh=new to(nt,rt),ft.mesh.frustumCulled=!1,ft.mesh.name="houses-near",c.add(ft.mesh),ft.list=dt,ft.ink=Co([],m),ft.ink.name="ink-near",c.add(ft.ink),zt(),!0};function zt(){const A=m.uEye.value,U=[A.x,A.y,A.z];ft.faceEye=U;const B=ft.list.map(ot=>Vr(ot,U)),J=es(B);ft.edges=J.length/7,ft.ink&&(ft.ink.geometry.dispose(),ft.ink.geometry=Es(J));for(const ot of Object.keys(tt))tt[ot].fill(B.map(K=>K.pieces[ot]??[]))}const ae=new Map,Kt=40;d.forEach((A,U)=>{const B=A.lot.polygon.map(ot=>ot[0]),J=A.lot.polygon.map(ot=>ot[1]);for(let ot=Math.floor(Math.min(...B)/Kt);ot<=Math.floor(Math.max(...B)/Kt);ot++)for(let K=Math.floor(Math.min(...J)/Kt);K<=Math.floor(Math.max(...J)/Kt);K++){const At=`${ot},${K}`;ae.has(At)||ae.set(At,[]),ae.get(At).push(U)}});const Te=(A,U,B)=>{for(const J of[Math.floor((A-B)/Kt),Math.floor((A+B)/Kt)])for(const ot of[Math.floor((U-B)/Kt),Math.floor((U+B)/Kt)])for(const K of ae.get(`${J},${ot}`)??[]){const At=d[K].lot.polygon;let Tt=!1,dt=1/0;for(let nt=0,ht=At.length-1;nt<At.length;ht=nt++){const[Mt,bt]=At[nt],[pt,Ot]=At[ht];bt>U!=Ot>U&&A<(pt-Mt)*(U-bt)/(Ot-bt)+Mt&&(Tt=!Tt);const Gt=pt-Mt,se=Ot-bt,oe=Math.max(0,Math.min(1,((A-Mt)*Gt+(U-bt)*se)/(Gt*Gt+se*se||1)));dt=Math.min(dt,Math.hypot(A-Mt-oe*Gt,U-bt-oe*se))}if(Tt||dt<B)return!0}return!1},Dt=[];for(const A of e.trees??[]){const[U,B]=s([A.lng,A.lat]),J={x:U,z:B,y:t(A.lng,A.lat)-l,species:A.species,height_m:A.height_m,variant:A.variant,set:!!A.set};(J.set||!Te(J.x,J.z,(J.height_m||10)*(J.species==="cypress"?.08:.2)))&&Dt.push(J),Dt.length%16===0&&(yield)}const{meshes:ue,triangles:Je}=gr(Dt,m);for(const A of ue)c.add(A);const so=()=>ee?Object.values(he).reduce((A,U)=>A+U.triangles(),0):Je,uo=()=>[...V,...ct].reduce((A,U)=>A+(U.visible?U.geometry.userData.shown??U.geometry.userData.triangles:0),0),te=()=>Y?[...X,Y]:X,Ne=()=>te().reduce((A,U)=>A+(U.visible?U.geometry.userData.triangles:0),0),_o=()=>{const A=Object.fromEntries(Object.entries(tt).map(([K,At])=>[K,At.count])),U=[...Object.values(tt),...Object.values(Ft)].reduce((K,At)=>K+At.triangles(),0),B=[...Object.values(tt),...Object.values(Ft)].filter(K=>K.count>0).length,J=so(),ot=ee?Object.values(he).filter(K=>K.count>0).length:ue.length;return{houses:d.length,nearHouses:ft.houses,triangles:uo()+Ne()+ft.triangles+U+J+((W.shown??E)+(Et?.visible?Pt:0)+ft.edges)*2,ringTriangles:Rt,ringShown:Ne(),ringTiles:X.length,ringTilesShown:te().filter(K=>K.visible).length,farTriangles:k,farShown:uo(),tiles:V.length+ct.length,tilesShown:[...V,...ct].filter(K=>K.visible).length,nearTriangles:ft.triangles,pieceTriangles:U,treeTriangles:J,trees:Object.fromEntries(Object.entries(he).map(([K,At])=>[K,At.count])),inkEdges:(W.shown??E)+(Et?.visible?Pt:0)+ft.edges,pieces:A,windows:ft.windows,shutters:ft.shutters,balconies:ft.balconies,drawCalls:[...V,...ct].filter(K=>K.visible).length+te().filter(K=>K.visible).length+(d.length?1:0)+(Et?.visible?1:0)+(ft.mesh?2:0)+B+ot,vertexBytes:O+ft.triangles*3*Ya}};return c.userData={uniforms:m,stats:_o,baseElevation:l,origin:e.origin,local:s,updateNear:yt,nearPending:!1,prepareNear:Q,cull:st,grounds:()=>({lots:d.map(A=>({id:A.lot.id,polygon:A.lot.polygon,y:A.groundY,foot:A.groundY-ca-(A.lot.podium??0),deep:A.lot.deep??0,hall:!!A.lot.hall,court:!!A.lot.court})),trees:Dt.map(A=>({x:A.x,z:A.z,y:A.y})),far:gt.map(A=>({cx:A.cx,cz:A.cz,y:A.g,foot:A.foot,deep:A.deep,corners:A.corners}))}),dispose(){qt();for(const A of[...Object.values(tt),...Object.values(Ft)])A.dispose();for(const A of Object.values(he))A.dispose();b.dispose(),z.dispose(),c.traverse(A=>{A.geometry?.dispose?.(),A.material?.dispose?.()})}},c}const Xr=12;function Jr(e,t,o,r){const i=t/110574,n=t/(111320*Math.cos(e.lat*Math.PI/180));let h=0,s=0;for(let l=0;l<9;l++){const p=l/8*Math.PI*2,u=l===8?0:1,f=e.lng+u*Math.cos(p)*n,y=e.lat+u*Math.sin(p)*i,d=o?o(f,y):null;if(o&&!(d>.5))continue;h++;const g=r(f,y);g>.5&&(d===null||Math.abs(g-d)<=Xr)&&s++}return s>=h*.75}const eo=e=>typeof e=="string"?e:`#${e.getHexString()}`,vo=e=>[parseInt(e.slice(1,3),16),parseInt(e.slice(3,5),16),parseInt(e.slice(5,7),16)];function Yr(e=512,t=20){let o=20261220;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=e/t,n=new Float32Array(t*t),h=new Float32Array(t*t),s=new Float32Array(t*t),l=new Float32Array(t*t);for(let g=0;g<t;g++)for(let m=0;m<t;m++){const c=g*t+m;n[c]=(m+.5+(r()-.5)*.9)*i,h[c]=(g+.5+(r()-.5)*.9)*i,s[c]=.94+r()*.06,l[c]=r()}const p=vo(vn),u=vo(Ge),f=Math.SQRT1_2,y=Math.SQRT1_2,d=new Uint8Array(e*e*4);for(let g=0;g<e;g++)for(let m=0;m<e;m++){const c=Math.floor(m/i),v=Math.floor(g/i);let b=1e9,z=1e9,k=0,E=0,O=0;for(let ct=-1;ct<=1;ct++)for(let Et=-1;Et<=1;Et++){const Pt=(c+Et+t)%t,St=(v+ct+t)%t,Rt=St*t+Pt,X=n[Rt]+(c+Et-Pt)*i,gt=h[Rt]+(v+ct-St)*i,Y=Math.hypot(m+.5-X,g+.5-gt);Y<b?(z=b,b=Y,k=Rt,E=X,O=gt):Y<z&&(z=Y)}const V=(z-b)*.5,S=Math.max(0,1-V/.8)*.36,T=Math.max(0,1-V/5),L=((m+.5-E)*f+(g+.5-O)*y)/(b||1),st=T*(L>0?-.06*L:-.03*L),W=s[k]*(1+st),$=l[k]<.45?[1,.975,.935]:l[k]>.85?[.965,.965,.96]:[.995,.985,.965],rt=(g*e+m)*4;for(let ct=0;ct<3;ct++)d[rt+ct]=Math.max(0,Math.min(255,Math.round(p[ct]*W*$[ct]*(1-S)+u[ct]*S)));d[rt+3]=255}return{width:e,height:e,data:d}}function ti(e=64,t=8){const o=vo(Ge),r=new Uint8Array(e*e*4);for(let i=0;i<e;i++)for(let n=0;n<e;n++){const h=(n+i)%t,s=Math.floor((n+i)/t),l=.75+.25*Math.sin(s*2.3+i*.09),p=Math.max(0,1-Math.abs(h-1)/1.1)*l,u=(i*e+n)*4;for(let f=0;f<3;f++)r[u+f]=o[f];r[u+3]=Math.round(255*p)}return{width:e,height:e,data:r}}function ei(e=256,t=4){let o=9071;const r=()=>(o^=o<<13,o^=o>>>17,o^=o<<5,(o>>>0)%1e5/1e5),i=vo(Po),n=vo(ks),h=vo(Qn),s=vo(Ge),l=e/t,p=Array.from({length:t*t},()=>({dir:r()<.5,tone:r(),pitch:5+Math.floor(r()*3)})),u=new Uint8Array(e*e*4);for(let f=0;f<e;f++)for(let y=0;y<e;y++){const d=Math.floor(y/l),g=Math.floor(f/l),m=p[g*t+d],c=y-d*l,v=f-g*l,b=Math.min(c,v,l-1-c,l-1-v);let z;if(b<2)z=h;else{const O=(m.dir?c:v)%m.pitch<1?.35:0;z=i.map((S,T)=>S+(n[T]-S)*(.25+.6*m.tone)).map((S,T)=>S*(1-O)+s[T]*O*.25+S*O*.75)}const k=(f*e+y)*4;for(let E=0;E<3;E++)u[k+E]=Math.max(0,Math.min(255,Math.round(z[E])));u[k+3]=255}return{width:e,height:e,data:u}}const ns=e=>({type:"Feature",properties:{},geometry:e});function oi(e){if(typeof document>"u")return null;const t=Is(e),{w:o,h:r,cell:i,x0:n,z0:h,dist:s}=t,l=(y,d,g)=>{let m=Math.imul(y|0,374761393)+Math.imul(d|0,668265263)+Math.imul(g,2147483647)|0;return m=Math.imul(m^m>>>13,1274126177),((m^m>>>16)>>>0)/4294967296},p=(y,d,g)=>{const m=Math.floor(y),c=Math.floor(d);let v=y-m,b=d-c;v=v*v*(3-2*v),b=b*b*(3-2*b);const z=l(m,c,g),k=l(m+1,c,g),E=l(m,c+1,g),O=l(m+1,c+1,g);return z+(k-z)*v+(E-z)*b+(z-k-E+O)*v*b},u=(y,d,g)=>{const m=Math.max(0,Math.min(1,(g-y)/(d-y)));return m*m*(3-2*m)},f=[];for(const[y,d,g]of[[xs,.76,750],[eo(Qo[0]),.46,420]]){const m=document.createElement("canvas");m.width=o,m.height=r;const c=m.getContext("2d");if(!c)return null;const v=c.createImageData(o,r),[b,z,k]=vo(y);for(let V=0;V<r;V++)for(let S=0;S<o;S++){const T=n+(S+.5)*i,L=h+(V+.5)*i,st=1+.35*(p(T/420,L/420,3)-.5)+.15*(p(T/140,L/140,4)-.5),W=1-u(-30,g*st,s[V*o+S]),$=(V*o+S)*4;v.data[$]=b,v.data[$+1]=z,v.data[$+2]=k,v.data[$+3]=Math.round(255*d*Math.pow(W,1.3))}c.putImageData(v,0,0);const E=n+o*i,O=h+r*i;f.push({url:m.toDataURL("image/png"),corners:[t.toLngLat(n,h),t.toLngLat(E,h),t.toLngLat(E,O),t.toLngLat(n,O)]})}return f}function ni(e,t,o,r={}){const i=[],n=o&&e.getLayer(o)?o:void 0,h=(c,v)=>{if(!t[c])return;const b=`m0-${c}`;e.getSource(b)||e.addSource(b,{type:"geojson",data:ns(t[c])});for(const z of[].concat(v)){const k=`${b}-${z.type}`;e.addLayer({id:k,source:b,minzoom:12.8,...z},n),i.push(k)}},s=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c],l=e.getStyle().layers.find(c=>c.type==="hillshade")?.id,p=t.origin?oi(t):null;if(p){const[c,v]=p;for(const[b,z,k]of[["paper",c,["interpolate",["linear"],["zoom"],12.5,0,14,1,16,1,17.5,.62]],["roofwash",v,["interpolate",["linear"],["zoom"],12.5,0,13.5,1,15.5,1,16.8,0]]]){if(!z)continue;const E=`m0-${b}`;e.getSource(E)||e.addSource(E,{type:"image",url:z.url,coordinates:z.corners}),e.addLayer({id:`${E}-fill`,source:E,type:"raster",minzoom:12.5,paint:{"raster-opacity":k,"raster-fade-duration":0,"raster-resampling":"linear"}},l||n),i.push(`${E}-fill`)}}const u=c=>["interpolate",["linear"],["zoom"],12.8,0,14,c*.2,15.8,c];h("yards",{type:"fill",paint:{"fill-color":Qn,"fill-opacity":u(.85),"fill-antialias":!1}});const f=c=>({type:"line",paint:{"line-color":Po,"line-opacity":u(c),"line-width":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40],"line-blur":["interpolate",["exponential",2],["zoom"],14,3,16.5,16,18,40]}});h("yard_gardens",[{type:"fill",paint:{"fill-color":Po,"fill-opacity":u(.5),"fill-antialias":!1}},f(.3)]);try{t.yard_gardens&&!e.hasImage("m0-beds")&&e.addImage("m0-beds",ei(),{pixelRatio:2}),e.getSource("m0-yard_gardens")&&(e.addLayer({id:"m0-yard_gardens-beds",source:"m0-yard_gardens",type:"fill",minzoom:16.6,paint:{"fill-pattern":"m0-beds","fill-opacity":["interpolate",["linear"],["zoom"],16.6,0,17.4,.6,18,.6,19,.35],"fill-antialias":!1}},n),i.push("m0-yard_gardens-beds"))}catch{}if(t.edge_fade?.length&&!e.getSource("m0-edge-fade")){e.addSource("m0-edge-fade",{type:"geojson",data:{type:"FeatureCollection",features:t.edge_fade.map(c=>({type:"Feature",properties:{key:c.key,fade:c.fade},geometry:c.geometry}))}});for(const[c,v,b]of[["yards",Qn,.85],["yard_gardens",Po,.6]]){const z=`m0-edge-fade-${c}`;e.addLayer({id:z,source:"m0-edge-fade",type:"fill",minzoom:12.8,filter:["==",["get","key"],c],paint:{"fill-color":v,"fill-antialias":!1,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,14,["*",b*.2,["get","fade"]],15.8,["*",b,["get","fade"]]]}},n),i.push(z)}}if(h("street",{type:"fill",paint:{"fill-color":eo(vn),"fill-opacity":s(.96)}}),h("gardens",[{type:"fill",paint:{"fill-color":Po,"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.32,16.5,.4,18,.7]}},f(.3)]),e.getSource("m0-gardens"))for(const[c,v]of[["m0-gardens-wall",{"line-color":eo(Vo[0]),"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.9],"line-width":["interpolate",["exponential",2],["zoom"],15,1,17,2.6,19,7]}],["m0-gardens-wall-ink",{"line-color":Ge,"line-opacity":["interpolate",["linear"],["zoom"],14.5,0,15.5,.45],"line-width":["interpolate",["linear"],["zoom"],15,.4,17,.8,19,1.1],"line-offset":["interpolate",["exponential",2],["zoom"],15,.5,17,1.3,19,3.5]}]])e.addLayer({id:c,source:"m0-gardens",type:"line",minzoom:14.5,paint:v},n),i.push(c);if(h("rough",[{type:"fill",paint:{"fill-color":Po,"fill-opacity":u(.85),"fill-antialias":!1}},f(.3)]),t.roads){const c=v=>["interpolate",["exponential",2],["zoom"],12.8,v*.122,19,v*9];h("roads",[{type:"line",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":Ge,"line-opacity":s(.22),"line-width":c(7.2),"line-blur":.4}}]),e.getSource("m0-roads")&&(e.addLayer({id:"m0-roads-dust",source:"m0-roads",type:"line",minzoom:12.8,layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":eo(Ra),"line-opacity":s(.9),"line-width":c(6),"line-blur":.3}},n),i.push("m0-roads-dust"))}h("squares",[{type:"fill",paint:{"fill-color":eo(vn),"fill-opacity":s(.96)}},{type:"line",paint:{"line-color":Ge,"line-opacity":s(.3),"line-width":["interpolate",["linear"],["zoom"],13,.4,17,1]}}]),h("worn",{type:"fill",paint:{"fill-color":eo(Pa),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.55,16.6,.55,17.4,0]}}),t.sidewalk||h("dirt",{type:"fill",paint:{"fill-color":eo(Ra),"fill-opacity":s(.45)}});try{e.hasImage("m0-paving")||e.addImage("m0-paving",Yr(),{pixelRatio:2});const c=["interpolate",["linear"],["zoom"],16.4,0,17.4,1];for(const v of["street","squares"])e.getSource(`m0-${v}`)&&(e.addLayer({id:`m0-${v}-stones`,source:`m0-${v}`,type:"fill",minzoom:16.4,paint:{"fill-pattern":"m0-paving","fill-opacity":c}},n),i.push(`m0-${v}-stones`))}catch{}h("sidewalk",[{type:"fill",minzoom:15,paint:{"fill-color":eo(Pa),"fill-opacity":["interpolate",["linear"],["zoom"],15,0,16.5,1]}}]),h("carriageway",[{type:"line",minzoom:15,paint:{"line-color":Ge,"line-opacity":["interpolate",["linear"],["zoom"],15,0,17,.45,19,.6],"line-width":["interpolate",["linear"],["zoom"],16,.5,19,1.2,20.5,1.7]}}]);const y=t.kerb?.coordinates?.length?"m0-kerb":"m0-carriageway";if(y==="m0-kerb"&&!e.getSource("m0-kerb")&&e.addSource("m0-kerb",{type:"geojson",data:ns(t.kerb)}),e.getSource(y)){const c=v=>["interpolate",["exponential",2],["zoom"],15,v*.5624,22,v*72];e.addLayer({id:"m0-kerb-joints",source:y,type:"line",minzoom:17.5,layout:{"line-cap":"butt"},paint:{"line-color":Ge,"line-opacity":["interpolate",["linear"],["zoom"],17.5,0,18.5,.6],"line-width":c(.95),...y==="m0-kerb"?{}:{"line-offset":c(-.5)},"line-dasharray":[.12,1.6]}},n),i.push("m0-kerb-joints")}const d={type:"line",paint:{"line-color":eo(La),"line-opacity":s(.26),"line-width":2,"line-blur":2}};h("shadows",[{type:"fill",paint:{"fill-color":eo(La),"fill-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.38,16,.38,17,.28],"fill-antialias":!1}},...t.shadow_edge?[]:[d]]),h("shadow_edge",d),t.shadows&&(e.hasImage("m0-hatch")||e.addImage("m0-hatch",ti(),{pixelRatio:2}),e.addLayer({id:"m0-shadows-hatch",source:"m0-shadows",type:"fill",minzoom:16,paint:{"fill-pattern":"m0-hatch","fill-opacity":["interpolate",["linear"],["zoom"],16,0,17,h0],"fill-antialias":!1}},n),i.push("m0-shadows-hatch")),e.getSource("m0-lots")||e.addSource("m0-lots",{type:"geojson",data:{type:"FeatureCollection",features:(t.lots??[]).map(c=>({type:"Feature",properties:{id:c.id},geometry:{type:"Polygon",coordinates:[[...c.polygon,c.polygon[0]]]}}))}});const g=c=>["interpolate",["linear"],["zoom"],12.8,0,13.6,c,15.2,c,16.2,0];e.addLayer({id:"m0-lots-fill",source:"m0-lots",type:"fill",minzoom:12.8,maxzoom:16.5,paint:{"fill-color":Qo[0],"fill-opacity":g(.55),"fill-antialias":!1}},n),e.addLayer({id:"m0-lots-ink",source:"m0-lots",type:"line",minzoom:12.8,maxzoom:16.5,paint:{"line-color":Ge,"line-opacity":g(.7),"line-width":["interpolate",["linear"],["zoom"],13,.4,15,.9]}},n),i.push("m0-lots-fill","m0-lots-ink"),t.street&&(e.addLayer({id:"m0-street-ink",source:"m0-street",type:"line",minzoom:12.8,paint:{"line-color":Ge,"line-opacity":["interpolate",["linear"],["zoom"],12.8,0,13.6,.6,16,.35],"line-width":["interpolate",["linear"],["zoom"],13,.5,17,1.2]}},n),i.push("m0-street-ink"));let m=!1;return r.show&&r.referenceUrl&&fetch(r.referenceUrl).then(c=>c.ok?c.json():null).then(c=>{if(m||!c?.image||c.corners?.length!==4||e.getSource("m0-reference"))return;e.addSource("m0-reference",{type:"image",url:c.image,coordinates:c.corners});const v=["m0-gardens-fill","m0-street-fill","m0-lots-fill"].find(b=>e.getLayer(b))??n;e.addLayer({id:"m0-reference-raster",source:"m0-reference",type:"raster",paint:{"raster-opacity":.6,"raster-fade-duration":0}},v),i.push("m0-reference-raster")}).catch(()=>{}),()=>{m=!0;for(const c of i)e.getLayer(c)&&e.removeLayer(c);for(const c of["roads","lots","paper","roofwash","edge-fade","street","rough","yards","yard_gardens","gardens","squares","worn","dirt","sidewalk","carriageway","kerb","shadows","shadow_edge","reference"])e.getSource(`m0-${c}`)&&e.removeSource(`m0-${c}`)}}const hn=(e,t)=>(e+180)/360*t,un=(e,t)=>(1-Math.asinh(Math.tan(e*Math.PI/180))/Math.PI)/2*t;let yo=null,jn=!1,ai=1;const jo=new Map,si=(e,t)=>{if(!yo&&!jn)try{yo=new Worker(new URL("/build/assets/dem-worker-C755rLOv.js",import.meta.url),{type:"module"}),yo.onmessage=({data:r})=>{const i=jo.get(r.id);i&&(jo.delete(r.id),r.error?i.reject(new Error(r.error)):i.resolve({h:r.h,size:r.size,dropped:r.dropped}))},yo.onerror=r=>{jn=!0,yo=null;for(const i of jo.values())i.reject(r instanceof Error?r:new Error("dem worker failed"));jo.clear()}}catch{jn=!0,yo=null}if(!yo)return null;const o=ai++;return new Promise((r,i)=>{jo.set(o,{resolve:r,reject:i}),yo.postMessage({id:o,bytes:e,...t},[e])})};async function ri(e,t={}){if(typeof Worker<"u"){const i=e.slice(0),n=si(i,t);if(n)try{return await n}catch{}}const[{decodeTerrarium:o},{default:r}]=await Promise.all([Sa(()=>import("./terrarium-decode-DWDIj_3B.js"),[]),Sa(()=>import("./webp_dec-CsSnlxvL.js"),[])]);return o(e,{...t,wasm:r})}const Uo=new Map,ii=256,li=(e,t,o,r,i,n)=>{const h=`${t}|${o}/${r}/${i}`;let s=Uo.get(h);if(!s){const l=()=>e.getZxy(o,r,i).then(p=>p?.data?n(p.data,{z:o,y:i}):null);s=l().catch(l).catch(()=>null),Uo.set(h,s),Uo.size>ii&&Uo.delete(Uo.keys().next().value)}return s};async function ci(e,t,o,r,i,n){const h=2**o,[s,l]=[Math.floor(hn(t[0],h)),Math.floor(hn(t[2],h))],[p,u]=[Math.floor(un(t[3],h)),Math.floor(un(t[1],h))],f=new Map,y=[];for(let v=s;v<=l;v++)for(let b=p;b<=u;b++)y.push(li(e,r,o,v,b,i).then(z=>{z&&(f.set(`${v}/${b}`,z),z.dropped&&n(o,v,b,z.dropped))}));await Promise.all(y);const d=(v,b)=>{const z=Math.floor(v),k=Math.floor(b),E=f.get(`${z}/${k}`);if(!E)return null;const O=Math.min(E.size-1,Math.max(0,Math.floor((v-z)*E.size))),V=Math.min(E.size-1,Math.max(0,Math.floor((b-k)*E.size))),S=E.h[V*E.size+O];return Number.isNaN(S)?null:S},g=f.values().next().value?.size||256,m=(v,b)=>{const z=Math.floor(hn(v,h)*g-.5),k=Math.floor(un(b,h)*g-.5),E=Math.floor(z/g),O=Math.floor(k/g),V=z-E*g,S=k-O*g,T=f.get(`${E}/${O}`);if(T&&T.size===g&&V>=1&&S>=1&&V<=g-3&&S<=g-3){let st=1/0;for(let W=S-1;W<=S+2;W++)for(let $=V-1,rt=W*g;$<=V+2;$++){const ct=T.h[rt+$];ct<st&&(st=ct)}return st===1/0?null:st}let L=null;for(let st=-1;st<=2;st++)for(let W=-1;W<=2;W++){const $=d((z+W+.5)/g,(k+st+.5)/g);$!==null&&(L===null||$<L)&&(L=$)}return L},c=(v,b)=>{const z=hn(v,h)*g-.5,k=un(b,h)*g-.5,E=z-Math.floor(z),O=k-Math.floor(k),V=(W,$)=>d((Math.floor(z)+W+.5)/g,(Math.floor(k)+$+.5)/g),S=V(0,0),T=V(1,0),L=V(0,1),st=V(1,1);return S===null||T===null||L===null||st===null?S??T??L??st:(S*(1-E)+T*E)*(1-O)+(L*(1-E)+st*E)*O};return c.lowest=m,c}async function fi(e,t,o=14,r=8,{source:i=null,decode:n=ri}={}){const h=new Ys(i??e),s=[];for(let g=o;g>=Math.max(0,o-r);g--)s.push(g);let l=0;const p=(g,m,c,v)=>{l||console.warn(`[dem-sampler] ${v} impossible heights dropped in tile ${g}/${m}/${c} (and any more below)`),l+=v},u=typeof e=="string"?e:i?.getKey?.()??"dem",f=await Promise.all(s.map(g=>ci(h,t,g,u,n,p))),y=f[0],d=(g,m)=>y(g,m);return d.low=(g,m)=>{let c=null;for(const v of f){const b=v.lowest(g,m);b!==null&&(c===null||b<c)&&(c=b)}return c},d.dropped=()=>l,d}const hi=`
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
}`,ui=`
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
}`;function di(e=96){const t=[],o=[],r=[],i=[];for(const l of[0,.5,1]){const p=t.length/3;for(let u=0;u<=e;u++){const f=-1+2*u/e;t.push(f,0,0,f,0,0),o.push(0,1),r.push(l,l)}for(let u=0;u<e;u++){const f=p+u*2;i.push(f,f+2,f+1,f+1,f+2,f+3)}}const n=new Xe;n.setAttribute("position",new So(t,3)),n.setAttribute("aTop",new So(o,1)),n.setAttribute("aLayer",new So(r,1)),n.setIndex(i);const h={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new Ao(.59,1/3)},uShow:{value:1},uNear:{value:new _t(i0)},uFar:{value:new _t(l0)},uFoot:{value:new _t(Mn)},uInk:{value:new _t(Ge)}},s=new to(n,new No({uniforms:h,vertexShader:hi,fragmentShader:ui,transparent:!0,depthTest:!0,depthWrite:!1,side:Yo}));return s.frustumCulled=!1,s.renderOrder=-10,s.name="horizon-hills",s.userData.uniforms=h,s}const pi=`
varying vec2 vNdc;
void main() {
  vNdc = position.xy;
  gl_Position = vec4(position.xy, 0.99997, 1.0);
}`,mi=`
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
}`;function gi(){const e=new Xe;e.setAttribute("position",new So([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),e.setIndex([0,1,2,0,2,3]);const t={uHorizon:{value:0},uBearing:{value:0},uTanHalf:{value:new Ao(.59,1/3)},uShow:{value:1},uShade:{value:new _t(c0)},uBlue:{value:new _t(S0)},uPale:{value:new _t(Ms)},uWhite:{value:new _t(_0)},uFar:{value:new _t(Mn)},uLine:{value:new _t(E0)}},o=new to(e,new No({uniforms:t,vertexShader:pi,fragmentShader:mi,transparent:!0,depthTest:!0,depthWrite:!1}));return o.frustumCulled=!1,o.renderOrder=-11,o.name="clouds",o.userData.uniforms=t,o}const da=[0,10.5,22.3,33.9,48],Un=6,as=.17,Bn=.55;function Ko(e,t,o){const i=[0],n=u=>[t*Math.sin(u),e*Math.cos(u)];let h=n(0);for(let u=1;u<=4096;u++){const f=n(u/4096*Math.PI*2);i.push(i[u-1]+Math.hypot(f[0]-h[0],f[1]-h[1])),h=f}const s=i[4096],l=[];let p=0;for(let u=0;u<o;u++){const f=u/o*s;for(;i[p+1]<f;)p++;const y=(f-i[p])/(i[p+1]-i[p]||1);l.push(n((p+y)/4096*Math.PI*2))}return l}function yi(e=6.7,t=da){const o=tn(Bt.stone),r=[],i=[0,0,1],n=[0,1,0],h=[0,-1,0],s=e/2,l=e*.62/2,p=.48,u=(d,g,m,c,v=0,b=1)=>o.quad([d,m,v],[g,m,v],[g,c,v],[d,c,v],i,b);for(let d=0;d<3;d++){const g=t[d],m=t[d+1],c=1.5,v=d===0?0:1.1,b=m-c,z=Math.min(g+v+(d===0?4.9:4.1),b-l-.7),k=g+v;v&&u(-s,s,g,k),u(-s,-l,k,z),u(l,s,k,z);const E=[];for(let S=0;S<=Un;S++){const T=Math.PI-S/Un*Math.PI;E.push([Math.cos(T)*l,z+Math.sin(T)*l])}for(let S=0;S<Un;S++){const[T,L]=[E[S],E[S+1]];o.quad([T[0],T[1],0],[L[0],L[1],0],[L[0],b,0],[T[0],b,0],i),o.quad([T[0],T[1],0],[L[0],L[1],0],[L[0],L[1],-1.5],[T[0],T[1],-1.5],[-(T[0]+L[0])/2,z-(T[1]+L[1])/2,0],Bn*.92),o.tri([T[0],T[1],-1.5],[L[0],L[1],-1.5],[0,z,-1.5],i,as),r.push([[T[0],T[1],.03],[L[0],L[1],.03],"arch"])}u(-s,-l,z,b),u(l,s,z,b),o.quad([-l,k,-1.5],[l,k,-1.5],[l,z,-1.5],[-l,z,-1.5],i,as),o.quad([-l,k,0],[-l,k,-1.5],[-l,z,-1.5],[-l,z,0],[1,0,0],Bn),o.quad([l,k,0],[l,k,-1.5],[l,z,-1.5],[l,z,0],[-1,0,0],Bn),o.quad([-l,k,0],[l,k,0],[l,k,-1.5],[-l,k,-1.5],n,1.02),r.push([[-l,k,.03],[-l,z,.03],"arch"],[[l,k,.03],[l,z,.03],"arch"]),v&&r.push([[-l,k,.03],[l,k,.03],"arch"]);for(const[S,T]of[[-l-.5,-l],[l,l+.5]])u(S,T,z-.3,z,.12,1.03);const O=.5;u(-s-p,-s+p,k,b-.6,O,1.03),o.quad([-s-p,k,0],[-s-p,k,O],[-s-p,b-.6,O],[-s-p,b-.6,0],[-1,0,0],.95),o.quad([-s+p,k,0],[-s+p,k,O],[-s+p,b-.6,O],[-s+p,b-.6,0],[1,0,0],.95),u(-s-p-.14,-s+p+.14,b-.6,b,O+.1,1.05),r.push([[-s-p,k,O],[-s-p,b-.6,O],"column"],[[-s+p,k,O],[-s+p,b-.6,O],"column"]);const V=.62;u(-s,s,b,m,V,1.04),o.quad([-s,b,0],[s,b,0],[s,b,V],[-s,b,V],h,.8),o.quad([-s,m,0],[s,m,0],[s,m,V],[-s,m,V],n,1.06),r.push([[-s,b,V],[s,b,V],"band"],[[-s,m,V],[s,m,V],"course"])}const f=t[3],y=t[4];return u(-s,s,f,y-1.4),u(-s-.42,-s+.42,f+1,y-1.4,.3,1.03),o.quad([-s-.42,f+1,0],[-s-.42,f+1,.3],[-s-.42,y-1.4,.3],[-s-.42,y-1.4,0],[-1,0,0],.95),o.quad([-s+.42,f+1,0],[-s+.42,f+1,.3],[-s+.42,y-1.4,.3],[-s+.42,y-1.4,0],[1,0,0],.95),r.push([[-s-.42,f+1,.3],[-s-.42,y-1.4,.3],"column"],[[-s+.42,f+1,.3],[-s+.42,y-1.4,.3],"column"]),u(-s,s,f,f+1,.3,1.03),o.quad([-s,f+1,0],[s,f+1,0],[s,f+1,.3],[-s,f+1,.3],n,1.06),r.push([[-s,f+1,.3],[s,f+1,.3],"band"]),u(-s,s,y-1.4,y,.7,1.05),o.quad([-s,y-1.4,0],[s,y-1.4,0],[s,y-1.4,.7],[-s,y-1.4,.7],h,.8),r.push([[-s,y-1.4,.7],[s,y-1.4,.7],"band"],[[-s,y,.7],[s,y,.7],"rim"]),{geometry:o.finish(),edges:r}}const dn={rim:Xn.landmark*1.5,course:Xn.landmark,band:1,arch:1.35,column:.9,window:1.2,seat:.7};function vi(e={},t=ho()){const o=(e.length_m??188)/2,r=(e.width_m??156)/2,i=e.height_m??48,n=e.bays??80,h=da.map(X=>X*i/48),s=Ko(o,r,n),l=Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1]),{geometry:p,edges:u}=yi(l,h),f=Wo(t),y=new _t(Zo),d=new fo;d.name="amphitheatre";const g=[],m=[],c=[];for(let X=0;X<n;X++){const gt=s[X],Y=s[(X+1)%n],Nt=Math.hypot(Y[0]-gt[0],Y[1]-gt[1]),Ut=(Y[0]-gt[0])/Nt,ut=(Y[1]-gt[1])/Nt,C=[(gt[0]+Y[0])/2,(gt[1]+Y[1])/2];let D=[ut,-Ut];D[0]*C[0]+D[1]*C[1]<0&&(D=[-D[0],-D[1]]);const at=[Ut,0,ut],wt=[D[0],0,D[1]],xt=at[2]*wt[0]-at[0]*wt[2]>0?-1:1,It=Nt/l*xt,tt={o:[C[0],0,C[1]],x:[at[0]*It,0,at[2]*It],z:wt};c.push(tt),ao(g,tt.o,tt.x,[0,1,0],tt.z,y);for(const[jt,Xt,Wt]of u){const Ft=ze=>[tt.o[0]+tt.x[0]*ze[0]+tt.z[0]*ze[2],ze[1],tt.o[2]+tt.x[2]*ze[0]+tt.z[2]*ze[2]],Me=Ft(jt),ye=Ft(Xt);m.push(Me[0],Me[1],Me[2],ye[0],ye[1],ye[2],dn[Wt]??1)}}const v=ko(p,f,"arcade.bay",n);v.fill([g]),d.add(v.object);const b=[],z=[],k=[],E=[];let O=0;const V=new _t(ia),S=(X,gt,Y,Nt,Ut)=>{const ut=[gt[0]-X[0],gt[1]-X[1],gt[2]-X[2]],C=[Y[0]-X[0],Y[1]-X[1],Y[2]-X[2]];let D=[ut[1]*C[2]-ut[2]*C[1],ut[2]*C[0]-ut[0]*C[2],ut[0]*C[1]-ut[1]*C[0]];D[0]*Ut[0]+D[1]*Ut[1]+D[2]*Ut[2]<0&&([gt,Y]=[Y,gt],D=D.map(wt=>-wt));const at=Math.hypot(...D)||1;for(const wt of[X,gt,Y])b.push(...wt),z.push(D[0]/at,D[1]/at,D[2]/at),k.push(Nt.r,Nt.g,Nt.b),E.push(Math.max(0,wt[1]));O++},T=X=>y.clone().multiplyScalar(X),L=Math.min(o,r)*.69,st=1.5,W=[[0,i,null],[2.6,i,T(1.03)],[2.6,i*.86,T(.92)],[13,i*.74,T(.97)],[13,i*.66,T(.88)],[L*.55,i*.36,T(.99)],[L-4,i*.09,T(.95)],[L,i*.09,T(1)],[L,st,T(.86)]],$=(X,gt)=>Ko(o-X,r-X,n).map(Y=>[Y[0],gt,Y[1]]);let rt=$(W[0][0],W[0][1]);for(let X=1;X<W.length;X++){const gt=$(W[X][0],W[X][1]);for(let Y=0;Y<n;Y++){const Nt=(Y+1)%n,ut=Math.abs(W[X][1]-W[X-1][1])<1e-6?[0,1,0]:[-rt[Y][0],Math.abs(W[X][0]-W[X-1][0])>.1?Math.hypot(rt[Y][0],rt[Y][2]):0,-rt[Y][2]];S(rt[Y],rt[Nt],gt[Nt],W[X][2],ut),S(rt[Y],gt[Nt],gt[Y],W[X][2],ut)}if(X===3||X===5||X===6)for(let Y=0;Y<n;Y++){const Nt=(Y+1)%n;m.push(...gt[Y],...gt[Nt],dn.seat)}if(X===1)for(let Y=0;Y<n;Y++){const Nt=(Y+1)%n;m.push(...gt[Y],...gt[Nt],dn.band)}rt=gt}for(let X=0;X<n;X++)S(rt[X],rt[(X+1)%n],[0,st,0],V,[0,1,0]);const ct=T(.5);for(let X=0;X<n;X+=2){const gt=c[X],Y=h[3]+(i-h[3])*.42,Nt=.75,Ut=(C,D)=>[gt.o[0]+gt.x[0]*C+gt.z[0]*.06,D,gt.o[2]+gt.x[2]*C+gt.z[2]*.06],ut=[Ut(-Nt,Y),Ut(Nt,Y),Ut(Nt,Y+1.7),Ut(-Nt,Y+1.7)];S(ut[0],ut[1],ut[2],ct,gt.z),S(ut[0],ut[2],ut[3],ct,gt.z);for(let C=0;C<4;C++)m.push(...ut[C],...ut[(C+1)%4],dn.window)}const Et=new Xe,Pt=b.length/3;Et.setAttribute("position",new Ct(new Float32Array(b),3)),Et.setAttribute("normal",new Ct(new Float32Array(z),3)),Et.setAttribute("color",new Ct(new Float32Array(k),3)),Et.setAttribute("height",new Ct(new Float32Array(E),1)),Et.setAttribute("mat",new Ct(new Float32Array(Pt).fill(Bt.stone),1)),Et.setAttribute("ruv",new Ct(new Float32Array(Pt*2),2));const St=new to(Et,f);St.name="bowl",d.add(St);const Rt=Co(new Float32Array(m),{...t,uInkFade:{value:new Ao(2600,7e3)}},{opacity:.8});return Rt.name="amphitheatre-ink",d.add(Rt),d.traverse(X=>{X.frustumCulled=!1}),d.userData={triangles:n*p.userData.triangles+O+m.length/7*2,edges:m.length/7,dispose(){v.dispose(),Et.dispose(),f.dispose(),Rt.geometry.dispose(),Rt.material.dispose()}},d}const bi=e=>(e.onBeforeCompile=t=>{t.fragmentShader=t.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","if (hash(floor(gl_FragCoord.xy)) < 1.0 - uFade) discard;")},e.customProgramCacheKey=()=>"far-icon-fade",e),wi="#a68a6c";function xi(e={},t=ho()){const o=(e.length_m??188)/2,r=(e.width_m??156)/2,i=e.heightScale??2.1,n=(e.height_m??48)*i,h=e.bays??16,s=da.map(C=>C*n/48),l=Ko(o,r,h),p=new _t(Zo),u=new _t(ia),f=new _t(wi),y=[],d=[],g=[],m=[],c=[];let v=0;const b=(C,D,at,wt,$t)=>{const xt=[D[0]-C[0],D[1]-C[1],D[2]-C[2]],It=[at[0]-C[0],at[1]-C[1],at[2]-C[2]];let tt=[xt[1]*It[2]-xt[2]*It[1],xt[2]*It[0]-xt[0]*It[2],xt[0]*It[1]-xt[1]*It[0]];tt[0]*$t[0]+tt[1]*$t[1]+tt[2]*$t[2]<0&&([D,at]=[at,D],tt=tt.map(Xt=>-Xt));const jt=Math.hypot(...tt)||1;for(const Xt of[C,D,at])y.push(...Xt),d.push(tt[0]/jt,tt[1]/jt,tt[2]/jt),g.push(wt.r,wt.g,wt.b),m.push(Math.max(0,Xt[1]));v++},z=(C,D,at,wt,$t,xt)=>{b(C,D,at,$t,xt),b(C,at,wt,$t,xt)},k=(C,D,at)=>c.push(C[0],C[1],C[2],D[0],D[1],D[2],at),E=C=>p.clone().multiplyScalar(C);for(let C=0;C<h;C++){const D=l[C],at=l[(C+1)%h],wt=Math.hypot(at[0]-D[0],at[1]-D[1]),$t=[(D[0]+at[0])/2,(D[1]+at[1])/2];let xt=[(at[1]-D[1])/wt,-(at[0]-D[0])/wt];xt[0]*$t[0]+xt[1]*$t[1]<0&&(xt=[-xt[0],-xt[1]]);const It=[xt[0],0,xt[1]],tt=(Xt,Wt,Ft=0)=>[D[0]+(at[0]-D[0])*Xt+xt[0]*Ft,Wt,D[1]+(at[1]-D[1])*Xt+xt[1]*Ft];z(tt(0,0),tt(1,0),tt(1,n),tt(0,n),p,It);const jt=.6;for(let Xt=0;Xt<3;Xt++){const Wt=s[Xt],Ft=s[Xt+1],Me=Ft-Wt,ye=Wt+(Xt===0?0:.12*Me),ze=Ft-.14*Me,he=.27,ee=he*wt,me=Math.max(ye+.2*Me,ze-ee),ge=[],Ae=.35;z(tt(.5-he,ye,Ae),tt(.5+he,ye,Ae),tt(.5+he,me,Ae),tt(.5-he,me,Ae),f,It);const Ce=5;for(let qt=0;qt<=Ce;qt++){const x=Math.PI-qt/Ce*Math.PI;ge.push([.5+Math.cos(x)*he,me+Math.sin(x)*(ze-me)])}for(let qt=0;qt<Ce;qt++)b(tt(.5,me,Ae),tt(ge[qt][0],ge[qt][1],Ae),tt(ge[qt+1][0],ge[qt+1][1],Ae),f,It);const ft=[[.5-he,ye],...ge,[.5+he,ye]];for(let qt=0;qt+1<ft.length;qt++)k(tt(ft[qt][0],ft[qt][1],jt),tt(ft[qt+1][0],ft[qt+1][1],jt),Mo.arch);Xt>0&&k(tt(0,ye,jt),tt(1,ye,jt),Mo.sill),k(tt(0,Ft,jt),tt(1,Ft,jt),Mo.course)}if(C%2===0){const Xt=s[3]+(n-s[3])*.38,Wt=(n-s[3])*.24;z(tt(.42,Xt,.35),tt(.58,Xt,.35),tt(.58,Xt+Wt,.35),tt(.42,Xt+Wt,.35),f,It)}k(tt(0,n,jt),tt(1,n,jt),Mo.rim),k(tt(0,0,jt),tt(1,0,jt),Mo.rim)}const O=h*2,V=Math.min(o,r)*.69,S=[[0,n,null],[3,n,E(1.03)],[4.5,n*.92,E(.78)],[16,n*.84,E(.95)],[V*.6,n*.68,E(.9)],[V-3,n*.6,E(.86)],[V,n*.56,E(.74)]],T=(C,D)=>Ko(o-C,r-C,O).map(at=>[at[0],D,at[1]]);let L=T(S[0][0],S[0][1]);for(let C=1;C<S.length;C++){const D=T(S[C][0],S[C][1]);for(let at=0;at<O;at++){const wt=(at+1)%O,xt=Math.abs(S[C][1]-S[C-1][1])<1e-6?[0,1,0]:[-L[at][0],Math.hypot(L[at][0],L[at][2])*.3,-L[at][2]];z(L[at],L[wt],D[wt],D[at],S[C][2],xt)}if(C===1||C===3||C===S.length-1)for(let at=0;at<O;at++)k(D[at],D[(at+1)%O],C===1?Mo.course:Mo.seat);L=D}for(let C=0;C<O;C++)b(L[C],L[(C+1)%O],[0,n*.56,0],u,[0,1,0]);const st=new Xe,W=y.length/3;st.setAttribute("position",new Ct(new Float32Array(y),3)),st.setAttribute("normal",new Ct(new Float32Array(d),3)),st.setAttribute("color",new Ct(new Float32Array(g),3)),st.setAttribute("height",new Ct(new Float32Array(m),1)),st.setAttribute("mat",new Ct(new Float32Array(W).fill(Bt.stone),1)),st.setAttribute("ruv",new Ct(new Float32Array(W*2),2));const $=bi(Wo(t)),rt=new to(st,$);rt.name="amphitheatre-far-wash";const ct=Ko(o,r,O),Et=[],Pt=[],St=[];for(const[C,D]of ct){const at=Math.hypot(C/(r*r),D/(o*o))||1,wt=C/(r*r)/at,$t=D/(o*o)/at;Et.push(C,0,D,C,n,D),Pt.push(wt*.7,-.7,$t*.7,wt*.7,.7,$t*.7)}const Rt=Et.length/3,X=Rt+1;Et.push(0,n,0,0,0,0),Pt.push(0,1,0,0,-1,0);for(let C=0;C<O;C++){const D=(C+1)%O,[at,wt,$t,xt]=[2*C,2*C+1,2*D,2*D+1];St.push(at,$t,xt,at,xt,wt,wt,xt,Rt,$t,at,X)}const gt=new Xe;gt.setAttribute("position",new Ct(new Float32Array(Et),3)),gt.setAttribute("normal",new Ct(new Float32Array(Pt),3)),gt.setIndex(St);{const C=It=>new je(Et[3*It],Et[3*It+1],Et[3*It+2]),[D,at,wt]=[C(St[0]),C(St[1]),C(St[2])],$t=at.clone().sub(D).cross(wt.clone().sub(D)),xt=D.clone().add(at).add(wt);if($t.x*xt.x+$t.z*xt.z<0){for(let It=0;It<St.length;It+=3)[St[It+1],St[It+2]]=[St[It+2],St[It+1]];gt.setIndex(St)}}const Y=new No({uniforms:{uResolution:t.uResolution,uFade:t.uFade,uOpacity:{value:1},uOutlinePx:{value:2.2},uInk:{value:new _t(Ge)}},vertexShader:`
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
      }`,side:Vs,transparent:!0,depthWrite:!1}),Nt=new to(gt,Y);Nt.name="amphitheatre-far-outline";const Ut=Co(new Float32Array(c),t,{opacity:.92,depthBias:.02});Ut.material.onBeforeCompile=C=>{C.fragmentShader=C.fragmentShader.replace("if (hash(floor(gl_FragCoord.xy)) >= uFade) discard;","vec3 p3 = fract(floor(gl_FragCoord.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); if (fract((p3.x + p3.y) * p3.z) < 1.0 - uFade) discard;")},Ut.material.customProgramCacheKey=()=>"far-icon-ink",Ut.name="amphitheatre-far-ink";const ut=new fo;return ut.name="amphitheatre-far",ut.add(rt,Nt,Ut),ut.traverse(C=>{C.frustumCulled=!1}),ut.userData={triangles:v+St.length/3+c.length/7*2,edges:c.length/7,heightScale:i,dispose(){st.dispose(),$.dispose(),gt.dispose(),Y.dispose(),Ut.geometry.dispose(),Ut.material.dispose()}},ut}const Mo={rim:1.5,course:.75,sill:.5,arch:.55,seat:.7};function Mi(e){const t=e.geometry,o=new Xe,r=t.attributes.position.clone();e.updateMatrixWorld(!0),r.applyMatrix4(e.matrixWorld),o.setAttribute("position",r),t.index&&o.setIndex(t.index.clone());const i=r.count,n=t.attributes.color,h=new Float32Array(i*3);for(let s=0;s<i;s++)h[s*3]=n?n.getX(s):1,h[s*3+1]=n?n.getY(s):1,h[s*3+2]=n?n.getZ(s):1;return o.setAttribute("color",new Ct(h,3)),o.computeVertexNormals(),o.setAttribute("height",new Ct(new Float32Array(i).fill(10),1)),o.setAttribute("mat",new Ct(new Float32Array(i),1)),o.setAttribute("ruv",new Ct(new Float32Array(i*2),2)),o.computeBoundingBox(),o.userData.triangles=(t.index?t.index.count:i)/3,o.userData.height=o.boundingBox.max.y,o}function ki(e){const t=e.attributes.position,o=e.attributes.color;let r=1/0,i=-1/0;for(let u=0;u<t.count;u++)o.getY(u)>o.getX(u)&&(r=Math.min(r,t.getY(u)),i=Math.max(i,t.getY(u)));const n=new _t(x0),h=new _t(Zn[0]),s=new _t(w0),l=new _t(la),p=new _t;for(let u=0;u<t.count;u++){if(o.getY(u)>o.getX(u)){const f=(t.getY(u)-r)/Math.max(1e-6,i-r);f<.5?p.copy(n).lerp(h,f*2):p.copy(h).lerp(s,(f-.5)*2)}else p.copy(l);o.setXYZ(u,p.r,p.g,p.b)}return o.needsUpdate=!0,e}function zi(e,t){const o=new Map,r={ready:!1,failed:!1,get(i,n=1){for(const h of[n,1,2,0])if(o.has(`${i}_LOD${h}`))return o.get(`${i}_LOD${h}`);return null}};return new ws().load(e,i=>{i.scene.traverse(n=>{if(!n.isMesh)return;const h=Mi(n);o.set(n.name,/^(pine|cypress)_/.test(n.name)?ki(h):h)}),r.ready=!0,t?.()},void 0,()=>{r.failed=!0,console.warn("[city kit] failed to load",e)}),r}function Ai(e,t){const o=[];for(const r of Object.values(e??{}))for(const i of t){const n=r?.[i];n?.author&&o.push(`${i}: ${n.author} (${String(n.license||"").replace(/-(\d)/," $1").replace("CC-BY","CC BY")})`)}return o.length?`Kit models, made low poly: ${o.join(", ")}`:""}const Bo=Array.isArray(yn?.landmarks)?yn.landmarks:[],Gn=Array.isArray(yn?.cities)?yn.cities:[],Ze=10,Vn=2,ss="#6babbc",rs=13.5,is=28,xn=40,Si=e=>is+(xn-is)*We(4,10,e),_i=32,ls=[11.5,13.3],cs=[13.2,13.7],Ei=e=>1-We(cs[0],cs[1],e),fs=0,Kn=16.6,Fi=55,Ii=6e3,Ti=40075e3;function We(e,t,o){const r=Math.min(1,Math.max(0,(o-e)/(t-e)));return r*r*(3-2*r)}const Pi="#ecdcb8",Ri="#d8b26e",Rs="#4e3a2a",Li=35,hs=.35,Ls=.7,Ci=e=>hs+(Ls-hs)*We(xn,xn*4,e),Wi=.07,Ni=.12,us=(e,t)=>Ti*Math.cos(e*Math.PI/180)/(512*Math.pow(2,t)),qi=(e,t,o=xn)=>Math.max(1,o*t/(Number(e)||100)),ds=(e,t)=>!Number.isFinite(t)||(e.from??-1/0)<=t&&t<=(e.to??1/0),Oi=(e,t,o)=>Math.sin(e*.045+Math.sin(o*.03)*2.1)*.5+Math.sin(o*.052+t*.04+1.7)*.35+Math.sin((e+o)*.11+.6)*.15,ra=new ys({color:Rs,transparent:!0,opacity:Ls}),Di=(e,t)=>{e.onBeforeCompile=o=>{o.uniforms.uFade=t,o.fragmentShader=o.fragmentShader.replace("void main() {",`uniform float uFade;
float fadeHash(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
void main() {
  if (fadeHash(floor(gl_FragCoord.xy)) >= uFade) discard;`)},e.customProgramCacheKey=()=>"landmark-dither"},Hi=(e,t,o,r=null,i=null,n=null)=>{const h=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();h.deleteAttribute("uv");const s=h.attributes.position,l=new _t(t),p=new Float32Array(s.count*3),u=new Float32Array(s.count),f=new je;for(let g=0;g<s.count;g++){f.fromBufferAttribute(s,g).applyMatrix4(e.matrixWorld);const m=r&&i?i(f):0,c=r?1-.4*m:1+Wi*Oi(f.x,f.y,f.z)-Ni*(1-Math.min(1,f.y/(o*.35)));p[g*3]=l.r*c,p[g*3+1]=l.g*(r?1-.46*m:c),p[g*3+2]=l.b*(r?1-.54*m:c),u[g]=Math.max(0,f.y)}h.setAttribute("color",new Ct(p,3)),h.computeVertexNormals(),e.geometry=h,r?(h.setAttribute("height",new Ct(u,1)),e.material=Wo(r.uniforms)):(e.material=new ps({vertexColors:!0,flatShading:!0}),n&&Di(e.material,n));const y=new gs(h,Li);if(r){const g=y.attributes.position,m=[],c=new je,v=new je;for(let b=0;b<g.count;b+=2){c.fromBufferAttribute(g,b).applyMatrix4(e.matrixWorld),v.fromBufferAttribute(g,b+1).applyMatrix4(e.matrixWorld);const z=c.distanceTo(v);Math.max(c.y,v.y)>o*.8&&(z<2||Math.abs(c.y-v.y)>z*.7)||m.push(g.getX(b),g.getY(b),g.getZ(b),g.getX(b+1),g.getY(b+1),g.getZ(b+1))}y.setAttribute("position",new So(m,3))}const d=new ms(y,ra);e.add(d)},$i=(e,t,o=null)=>{const r=e.scene;r.updateMatrixWorld(!0);const i=new Js().setFromObject(r),n=i.getSize(new je),h=n.x>n.z?"x":"z",s=(Number(t.length_m)||100)/Math.max(n.x,n.z),l=i.getCenter(new je),p=new fo;r.position.set(-l.x,-i.min.y,-l.z),p.add(r),p.scale.setScalar(s);const u=h==="x"?Math.PI/2:0;p.rotation.y=u-(Number(t.bearing)||0)*Math.PI/180,p.updateMatrixWorld(!0);const f=n.y*s,y=new Set(Array.isArray(t.ground)?t.ground:[]),d={value:1},g=[];p.traverse(v=>{v.isMesh&&g.push(v)});let m=null;if(o){const v=Math.max(n.x,n.z)*s/2,b=Math.min(n.x,n.z)*s/2,z=-p.rotation.y,k=Math.cos(z),E=Math.sin(z),O=L=>{const st=L.x*k+L.z*E,W=-L.x*E+L.z*k;return h==="x"?Math.hypot(st/v,W/b):Math.hypot(st/b,W/v)},V=1.5,S=[],T=new je;for(const L of g){const st=L.geometry.attributes.position;for(let W=0;W<st.count;W++){T.fromBufferAttribute(st,W).applyMatrix4(L.matrixWorld);const $=Math.max(0,Math.floor(T.y/V));S[$]=Math.max(S[$]??0,O(T))}}m=L=>{const st=Math.max(0,Math.floor(L.y/V)),W=Math.max(S[st]??0,S[st+1]??0,S[st-1]??0)||1,$=(W-O(L))/W;return We(.004,.02,$)*(1-We(.1,.16,$))}}for(const v of g){const b=`${v.name} ${v.material?.name||""}`;Hi(v,[...y].some(z=>b.includes(z))?o?ia:Ri:o?Zo:Pi,f,o,m,d)}p.traverse(v=>{v.frustumCulled=!1});const c=new fo;return c.add(p),c.userData.fade=o?o.uniforms.uFade:d,c};function Yi(e,{beforeId:t,year:o}={}){let r=Number(o);const i=new za,n=new Ks;n.add(new Qs(16777215,1.9));const h=new Zs(16774102,1.6);h.position.set(-.6,1,-.5),n.add(h);let s=null;const l=typeof location<"u"&&/[?&]lookTest=street\b/.test(location.search),p=l?ho():null,u=l?{uniforms:{...p,uFade:{value:1},uRise:{value:1}}}:null,f=l?new fo:null;if(f){f.name="horizon",f.add(gi()),f.add(di()),f.visible=!1,n.add(f);const x=()=>{try{e.setSky({"sky-color":Ms,"horizon-color":Mn,"fog-color":xs,"sky-horizon-blend":.85,"horizon-fog-blend":.75,"fog-ground-blend":.25,"atmosphere-blend":0})}catch{}};e.isStyleLoaded?.()&&x(),e.once("load",x),e.once("idle",x);const N=()=>{const Q=e.getZoom()>=15?"none":"visible";for(const yt of["mountains","forests","chart-ridges","chart-tufts"])try{e.getLayer(yt)&&(e.getLayoutProperty(yt,"visibility")??"visible")!==Q&&e.setLayoutProperty(yt,"visibility",Q)}catch{}};e.on("zoomend",N),e.on("idle",N)}const y=new Map,d=x=>{const N=y.get(x.id);if(N)return typeof N=="string"?null:N;if(u&&x.city_look?.kind==="amphitheatre"){const Q=vi({length_m:x.length_m,...x.city_look},u.uniforms);Q.rotation.y=-((Number(x.bearing)||0)*Math.PI)/180;const yt=new fo;return yt.add(Q),yt.userData.fade=u.uniforms.uFade,yt.visible=!1,n.add(yt),y.set(x.id,yt),yt}return y.set(x.id,"pending"),new ws().load(x.model,Q=>{const yt=$i(Q,x,u);yt.visible=!1,n.add(yt),y.set(x.id,yt),e.triggerRepaint()},void 0,()=>{y.set(x.id,"failed"),console.warn("[map-landmarks] model failed to load",x.model)}),null},g=new za,m=ho();m.uMPerW.value=0,m.uCenterW.value=1,m.uSunDir.value=new je(-.8,.45,.4).normalize(),m.uShadeMul.value=zs("#d2b088");const c=new Map,v=x=>{if(x.city_look?.kind!=="amphitheatre")return null;let N=c.get(x.id);return N||(N=xi({length_m:x.length_m,width_m:x.city_look.width_m,height_m:x.city_look.height_m,bays:x.city_look.far_bays??16},m),N.matrixAutoUpdate=!1,N.visible=!1,n.add(N),c.set(x.id,N)),N},b=new oo,z=new oo,k="landmarks-credit",E=[...new Set(Bo.map(x=>x.attribution).filter(Boolean))].join(" · ");try{e.addSource(k,{type:"geojson",attribution:E,data:{type:"FeatureCollection",features:Bo.map(x=>({type:"Feature",properties:{id:x.id},geometry:{type:"Point",coordinates:[x.lng,x.lat]}}))}}),e.addLayer({id:k,type:"circle",source:k,minzoom:fs,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}catch{}const O=x=>({dem:`city-dem-${x.id}`,water:`city-water-${x.id}`});for(const x of Gn){const{dem:N,water:Q}=O(x);try{if(x.terrain&&!e.getSource(N)&&(e.addSource(N,{type:"raster-dem",url:`pmtiles://${location.origin}${x.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:x.terrain_maxzoom||12,attribution:x.attribution||""}),e.addSource(`${N}-shade`,{type:"raster-dem",url:`pmtiles://${location.origin}${x.terrain}`,encoding:"terrarium",tileSize:256,maxzoom:x.terrain_maxzoom||12}),e.addLayer({id:`${N}-shade`,type:"hillshade",source:`${N}-shade`,minzoom:Ze-1,paint:{"hillshade-shadow-color":"rgba(78, 58, 42, 0.55)","hillshade-highlight-color":"rgba(246, 241, 228, 0.45)","hillshade-accent-color":"rgba(78, 58, 42, 0.25)","hillshade-exaggeration":["interpolate",["linear"],["zoom"],Ze-1,0,Ze+1,.5],"hillshade-illumination-direction":315}},t&&e.getLayer(t)?t:void 0)),x.water&&!e.getSource(Q)){e.addSource(Q,{type:"geojson",data:`${location.origin}${x.water}`});const yt=t&&e.getLayer(t)?t:void 0;e.addLayer({id:`${Q}-area`,type:"fill",source:Q,minzoom:Ze-1,filter:["==",["get","kind"],"area"],paint:{"fill-color":ss,"fill-opacity":["interpolate",["linear"],["zoom"],Ze-1,0,Ze,1]}},yt),e.addLayer({id:`${Q}-river`,type:"line",source:Q,minzoom:Ze-1,filter:["==",["get","kind"],"river"],layout:{"line-join":"round","line-cap":"round"},paint:{"line-color":ss,"line-width":["interpolate",["exponential",2],["zoom"],Ze-1,1,14,8,17,60],"line-opacity":["interpolate",["linear"],["zoom"],Ze-1,0,Ze,1]}},yt),e.addLayer({id:`${Q}-ink`,type:"line",source:Q,minzoom:Ze,filter:["==",["get","kind"],"area"],paint:{"line-color":Rs,"line-width":.8,"line-opacity":.6}},yt)}}catch(yt){console.warn("[map-landmarks] city pack left out",x.id,yt)}}let V=null;const S=()=>{if(e.getZoom()<Ze)return null;const{lng:x,lat:N}=e.getCenter();return Gn.find(Q=>Q.terrain&&x>=Q.bbox[0]&&x<=Q.bbox[2]&&N>=Q.bbox[1]&&N<=Q.bbox[3])||null},T=l&&/[?&]ref=1\b/.test(location.search),L=13.3,st=18.2,W=17,$=14.2,rt=15.9,ct=16.2,Et=x=>{if(!l)return Vn;const N=Math.min(1,Math.max(0,(x-12)/(L-12)));return Math.round((Vn+(1-Vn)*N)*4)/4};let Pt=null;const St=()=>{const x=S(),N=x?O(x).dem:null,Q=N?Et(e.getZoom()):null;if(!(N===V&&Q===Pt)){V=N,Pt=Q;try{e.setTerrain(N?{source:N,exaggeration:Q}:null)}catch{}}};e.on("moveend",St),e.on("zoomend",St),l&&(e.on("zoom",St),e.on("move",St)),St();const Rt=typeof location<"u"&&/[?&]lookTest\b/.test(location.search),X=new Map,gt=x=>{if(!x.fabric||x.fabric_preview&&!Rt)return null;const N=X.get(x.id);return N?N==="pending"?null:N:(X.set(x.id,"pending"),fetch(x.fabric).then(Q=>Q.json()).then(Q=>{X.set(x.id,{boxes:Q.boxes||[],group:null,grounded:!1,origin:{lng:x.fabric_origin[0],lat:x.fabric_origin[1]}}),e.triggerRepaint()}).catch(()=>console.warn("[map-landmarks] houses failed to load",x.id)),null)},Y=(x,N)=>{try{const Q=e.queryTerrainElevation([x,N]);return Number.isFinite(Q)?Math.max(0,Q):null}catch{return null}},Nt=x=>{const N=!!e.terrain&&Y(x.origin.lng,x.origin.lat)!==null;return x.group&&(x.grounded||!N)||(x.group&&(n.remove(x.group),x.group.traverse(Q=>{Q.geometry?.dispose?.(),Q.material?.dispose?.()})),x.group=s0(x.boxes,x.origin,N?(Q,yt)=>Y(Q,yt)??0:()=>0),x.grounded=N,x.group.visible=!1,n.add(x.group)),x.group},Ut="/timemap/assets/kit/kit-roman.glb",ut=["amphora","dolium","bowl"],C=l?zi(Ut,()=>e.triggerRepaint()):null;l&&fetch("/timemap/assets/kit/credits.json").then(x=>x.ok?x.json():null).then(x=>{const N=Ai(x,ut),Q=Gn.find(Te=>Te.plan||Te.street_m0);if(!N||!Q||e.getSource("city-kit-credit"))return;const[yt,zt,ae,Kt]=Q.bbox;e.addSource("city-kit-credit",{type:"geojson",attribution:N,data:{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[(yt+ae)/2,(zt+Kt)/2]}}}),e.addLayer({id:"city-kit-credit",type:"circle",source:"city-kit-credit",minzoom:st-1.5,paint:{"circle-opacity":0,"circle-stroke-opacity":0,"circle-radius":1}})}).catch(()=>{});const D=new Map,at=x=>{const N=x.plan||x.street_m0;if(!l||!N)return null;const Q=D.get(x.id);if(Q)return Q==="pending"?null:Q;D.set(x.id,"pending");for(const yt of Bo)if(yt.city_look&&ds(yt,r)){const zt=d(yt);zt&&(zt.visible=!1)}return fetch(N).then(yt=>yt.json()).then(yt=>{const zt={data:yt,dem:null,group:null,grounded:!1,retry:!0,removeGround:ni(e,yt,t,x.reference?{referenceUrl:x.reference,show:T}:void 0)};D.set(x.id,zt),e.triggerRepaint();const ae=yt.lots.flatMap(ue=>ue.polygon).concat([yt.origin]),Kt=ae.map(ue=>ue[0]),Te=ae.map(ue=>ue[1]),Dt=x.water?fetch(`${location.origin}${x.water}`).then(ue=>ue.json()).catch(()=>null):Promise.resolve(null);zt.demWait=!0,_r().then(()=>{zt.plantsIn=!0},()=>{zt.plantsIn=!0}),Promise.all([fi(`${location.origin}${x.terrain}`,[Math.min(...Kt)-.019,Math.min(...Te)-.014,Math.max(...Kt)+.019,Math.max(...Te)+.014],x.terrain_maxzoom||12),Dt]).then(([ue,Je])=>{zt.water=Je,zt.dem=ue,zt.demWait=!1,zt.grounded=!1,zt.retry=!0,It(zt),e.triggerRepaint()}).catch(ue=>{zt.demWait=!1,e.triggerRepaint(),console.warn("[map-landmarks] street ground heights failed, using the drawn terrain",ue)})}).catch(()=>console.warn("[map-landmarks] street failed to load",x.id)),null};l&&typeof window<"u"&&(window.__m0=D);const wt=6,$t=(x,N)=>typeof requestIdleCallback=="function"&&!N?requestIdleCallback(x,{timeout:100}):setTimeout(x,N),xt=(x,N)=>{if(!x.steps)return!0;const Q=performance.now(),yt=Q+N;let zt;do zt=x.steps.next();while(!zt.done&&zt.value!=="wait"&&performance.now()<yt);return typeof window<"u"&&(window.__citySlices??=[]).push(performance.now()-Q),zt.done?(x.steps=null,x.group=zt.value,x.grounded=!0,x.retry=!1,x.group.visible=!1,n.add(x.group),e.triggerRepaint(),!0):!1},It=x=>{if(x.group||x.steps||!x.dem)return;const N=x.dem(...x.data.origin)??0,Q=(zt,ae)=>{const Kt=x.dem(zt,ae);return Kt===null||Kt<=.5?N:Kt};x.steps=Ps(x.data,Q,{uniforms:p,kit:C,groundFar:x.dem,lowAt:x.dem.low??null,water:x.water??null,plants:Sr(),plantsPending:()=>!x.plantsIn});const yt=zt=>{if(!x.steps)return;const ae=zt&&!zt.didTimeout?Math.min(12,Math.max(wt,zt.timeRemaining())):wt;xt(x,ae)||$t(yt,x.plantsIn?0:16)};$t(yt,0)};let tt=null,jt=-1;const Xt=x=>{tt??=Co([],p);const N=new Set([...s.compile(x,i),...s.compile(tt,i,n)]),Q=()=>[...N].map(Kt=>s.properties.get(Kt)?.currentProgram).filter(Boolean),yt=()=>{for(const Kt of Q())Kt.getUniforms?.()};if(!s.extensions.has("KHR_parallel_shader_compile")){setTimeout(yt,0);return}let zt=0;const ae=()=>{Q().every(Kt=>Kt.isReady?.()!==!1)||++zt>200?yt():setTimeout(ae,10)};setTimeout(ae,10)};let Wt=null;const Ft=(x,N)=>{const Q=!Wt;if(Wt={group:x,view:N},!Q)return;const yt=()=>{const zt=Wt;if(zt){if(zt.group.userData.prepareNear(zt.view,performance.now()+wt)){Wt=null;return}setTimeout(yt,0)}};setTimeout(yt,0)},Me=x=>{if(x.demWait)return null;if(x.dem)return It(x),xt(x,3*wt)?x.group:(e.triggerRepaint(),null);const N=!!e.terrain&&Pt===1&&(x.dem||(Y(...x.data.origin)??0)>.5);if(x.group&&(x.grounded||!N||!x.retry))return x.group;x.group&&(n.remove(x.group),x.group.userData.dispose());let Q=0;const yt=x.dem?(Kt,Te)=>x.dem(Kt,Te):Y,zt=N?yt(...x.data.origin)??0:0,ae=(Kt,Te)=>{const Dt=yt(Kt,Te);return Dt===null||Dt<=.5?(Q++,zt):Dt};return x.group=Zr(x.data,N?ae:()=>0,{uniforms:p,kit:C,groundFar:N&&x.dem?x.dem:null,lowAt:N&&x.dem?.low?x.dem.low:null,water:x.water??null}),x.grounded=N&&Q===0,x.retry=!1,x.group.visible=!1,n.add(x.group),x.group},ye=()=>{for(const x of D.values())if(x!=="pending"&&(x.data.views?.hero||x.data.view))return x.data.views?.hero||x.data.view;return null};e.on("idle",()=>{for(const x of[...X.values(),...D.values()])x==="pending"||!x.group||x.grounded||!e.terrain||(x.retry=!0,e.triggerRepaint())});let ze=[];const he={id:"map-landmarks",type:"custom",renderingMode:"3d",onAdd(x,N){s=new Xs({canvas:x.getCanvas(),context:N,antialias:!0}),s.autoClear=!1,s.info.autoReset=!1,l&&typeof window<"u"&&(window.__cityRenderer=s)},render(x,N){if(!s)return;const Q=e.getZoom();if(ze=[],Q<fs)return;s.info.reset();const yt=e.getCanvas(),zt=yt.clientWidth,ae=yt.clientHeight,Kt=e.getCenter(),Te=us(Kt.lat,Q),Dt=e.transform?.cameraToCenterDistance||1.5*ae,ue=.5*ae/Dt,Je=Dt*Te,so=e.getBearing()*Math.PI/180,uo=e.getPitch()*Math.PI/180,te=[Math.sin(so),-Math.cos(so)],Ne=Je*Math.sin(uo),_o=(nt,ht)=>{const Mt=(nt-Kt.lng)*111320*Math.cos(Kt.lat*Math.PI/180)+te[0]*Ne,bt=-(ht-Kt.lat)*110574+te[1]*Ne;return Math.hypot(Mt,bt,Je*Math.cos(uo))};if(p){const nt=p;nt.uCenterW.value=Dt,nt.uMPerW.value=Te;const ht=P0(Je);nt.uHaze.value.set(ht.haze[0],ht.haze[1]),nt.uInkFade.value.set(ht.ink[0],ht.ink[1]),nt.uResolution.value.set(x.drawingBufferWidth,x.drawingBufferHeight),nt.uPx.value=(1.5+.5*We(17.5,19,Q))*(window.devicePixelRatio||1)*(.27+.73*We(14.5,17.5,Q))*(1+.12*We(18,19.2,Q))}const A=nt=>{if(!e.terrain)return 0;const ht=(Number(nt.length_m)||100)*.9/111320;let Mt=1/0;for(let bt=0;bt<8;bt++){const pt=bt/8*Math.PI*2;try{const Ot=e.queryTerrainElevation([nt.lng+ht*Math.cos(pt)/Math.cos(nt.lat*Math.PI/180),nt.lat+ht*Math.sin(pt)]);Number.isFinite(Ot)&&(Mt=Math.min(Mt,Ot))}catch{}}return Number.isFinite(Mt)?Math.max(0,Mt):0},U=nt=>{if(!l||!e.terrain||!nt.city_look)return null;for(const ht of D.values()){if(ht==="pending"||!ht.dem)continue;const Mt=ht.dem(nt.lng,nt.lat);if(Number.isFinite(Mt)&&Mt>.5)return Mt*(Pt??1)}return null},B=N?.shaderData?.variantName==="globe",J=N&&N.defaultProjectionData?N.defaultProjectionData.mainMatrix:N;let ot=!1,K=null;const At=l?S():null,Tt=At?at(At):null;for(const nt of D.values())nt!=="pending"&&(nt!==Tt||Q<ct||!e.terrain)&&(nt.drawn=!1);if(Tt&&jt!==n.children.length){jt=n.children.length;try{Xt(n)}catch{}s.resetState()}Tt&&Tt.steps&&Q<$&&xt(Tt,wt);const dt=Tt&&Q>=$?Me(Tt):null;if(dt){n.children.forEach(de=>{de.isGroup&&de!==f&&(de.visible=de===dt)}),dt.updateMatrixWorld(!0);const[nt,ht]=Tt.data.origin,Mt=dt.userData.baseElevation;i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Pn([nt,ht],Mt,B)));const bt=dt.userData.uniforms,pt=new Aa(0,0,1,0).applyMatrix4(i.projectionMatrix.clone().invert());Math.abs(pt.w)>1e-12&&bt.uEye.value.set(pt.x/pt.w,pt.y/pt.w,pt.z/pt.w),bt.uFade.value=Tt.grounded?1:0;const[Ot,Gt]=dt.userData.local([Kt.lng,Kt.lat]),se={eye:[Ot-te[0]*Ne,Gt-te[1]*Ne],forward:te,ahead:Ne*.6,enabled:Tt.grounded&&Q>=st,budget:8};if(Tt.grounded&&Q<st&&dt.userData.prepareNear){const de=Math.pow(2,Q-st),ie=Ne*de;Ft(dt,{eye:[Ot-te[0]*ie,Gt-te[1]*ie],forward:te,ahead:ie*.6})}dt.userData.updateNear(se),dt.userData.nearPending&&e.triggerRepaint();for(const de of["ink","ink-near","ink-back"]){const ie=dt.getObjectByName(de);ie&&(ie.material.uniforms.uOpacity.value=.3+.6*We(14.8,17.5,Q))}const oe=new Aa(Ot+te[0]*6e4,0,Gt+te[1]*6e4,1).applyMatrix4(i.projectionMatrix);let re=null;for(const de of f.children)re=de.userData.uniforms,re.uHorizon.value=oe.w>0?oe.y/oe.w:2,re.uBearing.value=so,re.uTanHalf.value.set(ue*(zt/ae),ue),re.uShow.value=We(16,17.5,Q);f.visible=oe.w>0&&re.uHorizon.value<1.05&&Q>=16;const ve=Math.max(.02,We($,rt,Q));if(bt.uRise.value=ve,dt.scale.set(1,1,1),dt.updateMatrixWorld(!0),dt.userData.cull(i.projectionMatrix,f.visible&&Q>=17,Q<W,Q>=$+1.2),s.resetState(),Q<ct&&e.terrain&&s.clearDepth(),Q>=ct&&e.terrain&&!Tt.drawn){const de=O(At).dem;let ie=!1;try{ie=e.isSourceLoaded(de)}catch{}Tt.drawn=ie&&Jr(Kt,Math.min(400,.3*ae*Te),Tt.dem,Y)}!Tt.drawn&&Q>=ct&&e.triggerRepaint(),bt.uDeep.value=Q>=ct&&e.terrain&&Pt===1&&Tt.grounded&&Tt.drawn?1:0,s.render(n,i),l&&typeof window<"u"&&(window.__cityCam=i.projectionMatrix.clone()),f.visible=!1,ot=!0,K=dt.userData.stats()}else if(Q>=rs&&!l){const nt=S(),ht=nt?gt(nt):null;if(ht){const Mt=Nt(ht);n.children.forEach(pt=>{pt.isGroup&&(pt.visible=pt===Mt)}),Mt.userData.ink.opacity=.25+.3*We(rs,16.5,Q),Mt.updateMatrixWorld(!0);const bt=e.terrain?Y(ht.origin.lng,ht.origin.lat)??0:0;i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Pn([ht.origin.lng,ht.origin.lat],bt,B))),s.resetState(),e.terrain&&s.clearDepth(),s.render(n,i),ot=!0}}for(const nt of Bo){if(!ds(nt,r))continue;const ht=us(nt.lat,Q),Mt=Number(nt.length_m)||100,bt=ot&&nt.city_look?1:qi(Mt,ht,Si(Q)),pt=Mt*bt/ht,Ot=e.project([nt.lng,nt.lat]);if(Ot.x<-pt||Ot.x>zt+pt||Ot.y<-pt||Ot.y>ae+pt)continue;const Gt=ot?null:v(nt),se=Gt?Ei(Q):0;ze.push({lm:nt,x:Ot.x,y:Ot.y,r:Math.max(pt*.55,14)});const oe=se<1?d(nt):null;if(oe){n.children.forEach(ve=>{ve.isGroup&&(ve.visible=ve===oe)}),oe.scale.setScalar(bt),oe.updateMatrixWorld(!0),oe.userData.fade&&(oe.userData.fade.value=1-se),ra.opacity=(1-se)*Ci(pt)*(l?.55+.45*(1-We(150,450,_o(nt.lng,nt.lat))):1);const re=oe.getObjectByName("amphitheatre-ink");if(re){const ve=6.7*ae/(Math.max(1,_o(nt.lng,nt.lat))*2*ue);re.userData.ownFade||(re.material.uniforms.uFade={value:1},re.userData.ownFade=!0),re.material.uniforms.uOpacity.value=(1-se)*(.3+.5*We(4,18,ve))}i.projectionMatrix=new oo().fromArray(J).multiply(new oo().fromArray(Pn([nt.lng,nt.lat],U(nt)??A(nt),B))),s.resetState(),e.terrain&&!ot&&s.clearDepth(),s.render(n,i)}if(se>0){const re=We(ls[0],ls[1],Q),ve=90-e.getPitch(),de=Math.min(ve,_i),ie=(de+(ve-de)*re)*Math.PI/180,Fe=1+(1/Gt.userData.heightScale-1)*re;b.makeRotationY((e.getBearing()-(Number(nt.bearing)||0))*Math.PI/180),z.makeScale(1,Fe,1),Gt.matrix.makeRotationX(ie).multiply(b).multiply(z),Gt.matrixWorldNeedsUpdate=!0,Gt.updateMatrixWorld(!0);const Ht=pt/Mt;g.projectionMatrix.set(2*Ht/zt,0,0,2*Ot.x/zt-1,0,2*Ht/ae,0,1-2*Ot.y/ae,0,0,-1/(2*Mt),.3,0,0,0,1);const qe=typeof window<"u"&&window.devicePixelRatio||1;m.uFade.value=se,m.uResolution.value.set(x.drawingBufferWidth,x.drawingBufferHeight),m.uPx.value=qe*(.85+.35*We(30,90,pt));const Pe=Gt.getObjectByName("amphitheatre-far-outline").material.uniforms;Pe.uOutlinePx.value=qe*1.4,Pe.uOpacity.value=se,Gt.getObjectByName("amphitheatre-far-ink").material.uniforms.uOpacity.value=.92*se,n.children.forEach(qo=>{qo.isGroup&&(qo.visible=qo===Gt)}),s.resetState(),s.clearDepth(),s.render(n,g)}}s.resetState(),l&&typeof window<"u"&&(window.__cityStats={calls:s.info.render.calls,triangles:s.info.render.triangles,city:K})}};e.addLayer(he);const ee=["dragPan","scrollZoom","boxZoom","dragRotate","keyboard","doubleClickZoom","touchZoomRotate","touchPitch"],me=()=>ee.some(x=>e[x]?.isEnabled?.()),ge=x=>ze.find(N=>Math.hypot(x.x-N.x,x.y-N.y)<=N.r);let Ae=!1;const Ce=x=>{const N=ee.filter(zt=>e[zt]?.isEnabled?.());N.forEach(zt=>e[zt].disable()),Ae=!0;const Q=()=>{Ae=!1,N.forEach(zt=>e[zt]?.enable?.())};e.once("moveend",Q);const yt=l?ye():null;if(yt){yt.fov&&e.setVerticalFieldOfView(yt.fov),e.flyTo({center:yt.center,zoom:Math.min(yt.zoom,e.getMaxZoom()),pitch:yt.pitch,bearing:yt.bearing,duration:7e3,essential:!0});return}e.flyTo({center:[x.lng,x.lat],zoom:Math.min(Kn,e.getMaxZoom()),pitch:Fi,bearing:e.getBearing(),duration:Ii,essential:!0})},ft=x=>{if(Ae||!me())return;const N=ge(x.point);N&&e.getZoom()<Kn-.5&&Ce(N.lm)},qt=x=>{const N=!Ae&&me()&&ge(x.point)&&e.getZoom()<Kn-.5;e.getCanvas().style.cursor=N?"pointer":""};return e.on("click",ft),e.on("mousemove",qt),{setYear(x){r=Number(x),e.triggerRepaint()},flyTo(x){const N=Bo.find(Q=>Q.id===x);N&&Ce(N)},destroy(){e.off("click",ft),e.off("mousemove",qt),e.off("moveend",St),e.off("zoomend",St),e.off("zoom",St),e.off("move",St);for(const x of D.values())x!=="pending"&&x.removeGround?.();try{V&&e.setTerrain(null)}catch{}try{e.getLayer("map-landmarks")&&e.removeLayer("map-landmarks")}catch{}try{e.getLayer(k)&&e.removeLayer(k),e.getSource(k)&&e.removeSource(k)}catch{}n.traverse(x=>{x.geometry?.dispose?.(),x.material!==ra&&x.material?.dispose?.()})}}}export{Gn as CITIES,Ze as CITY_ZOOM,rs as FABRIC_ZOOM,_i as FAR_ELEV,cs as FAR_FADE,ls as FAR_MORPH,is as ICON_MIN_PX,xn as ICON_PX,Bo as LANDMARKS,Yi as addMapLandmarks,Ei as farShare,Si as iconPx,qi as iconScale,Ci as inkAt,us as metresPerPixel,ds as standsIn};
