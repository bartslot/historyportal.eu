import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { makeWind } from './wind.js'
const V = window.__view = { wind: 1, dir: 0, ink: 1, spin: 0, shot: 'bust' }
const meta = window.__meta, bytes = window.__bin
// everything that differs per character comes from characters/<name>.json, carried in model.json
const F_ = meta.face, f = x => { const s = String(+x.toFixed(6)); return /[.e]/.test(s) ? s : s + '.' }
const rgb = h => `vec3(${[1, 3, 5].map(i => f(parseInt(h.slice(i, i + 2), 16) / 255)).join(',')})`, col = (k, i) => rgb(i == null ? meta.paint[k] : meta.paint[k][i])
const canvas = document.querySelector('canvas')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true })
renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace
const at = (n, T) => new T(bytes, meta.at[n][0], meta.at[n][1])
const g = new THREE.BufferGeometry()
g.setAttribute('position', new THREE.BufferAttribute(at('position', Float32Array), 3))
g.setAttribute('rest', new THREE.BufferAttribute(at('position', Float32Array).slice(), 3))   // features and washes stay on the skin while it moves
g.setAttribute('normal', new THREE.BufferAttribute(at('normal', Float32Array), 3))
g.setAttribute('uv', new THREE.BufferAttribute(at('uv', Float32Array), 2))
g.setAttribute('cls', new THREE.BufferAttribute(at('cls', Uint8Array), 1))
g.setAttribute('seg', new THREE.BufferAttribute(at('skin', Uint16Array), 4))
g.setAttribute('wgt', new THREE.BufferAttribute(at('weight', Uint16Array), 4, true))
g.setAttribute('strand', new THREE.BufferAttribute(at('strand', Float32Array), 3))
g.setAttribute('border', new THREE.BufferAttribute(at('border', Float32Array), 1))
g.setIndex(new THREE.BufferAttribute(at('index', Uint32Array), 1))
// face: shapes are added on the processor, then only the face's normals are worked out again
const P0 = g.attributes.position.array.slice(), N0 = g.attributes.normal.array.slice(), mid = at('mid', Uint32Array), morph = at('morph', Int16Array), weld = at('weld', Uint32Array), cavi = at('cavi', Uint32Array)
const ACC = new Float32Array(3 * (weld.reduce((a, b) => Math.max(a, b), 0) + 1)); let ACC0
const faceIdx = g.index.array.subarray(0, meta.ftri * 3)
const geoN = p => { ACC.fill(0); for (let i = 0; i < faceIdx.length; i += 3) { const a = faceIdx[i] * 3, b = faceIdx[i + 1] * 3, c = faceIdx[i + 2] * 3
  const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]
  const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const k of [a, b, c]) { const w = weld[k / 3] * 3; ACC[w] += x; ACC[w + 1] += y; ACC[w + 2] += z } } return ACC }
let faceKey = ''
V.face = {}; V.talk = null
function setFace() {
  const key = JSON.stringify(V.face); if (key === faceKey) return; faceKey = key
  const p = g.attributes.position.array, n = g.attributes.normal.array, M = mid.length
  for (let i = 0; i < M; i++) { const k = mid[i] * 3; p[k] = P0[k]; p[k + 1] = P0[k + 1]; p[k + 2] = P0[k + 2] }
  for (const [name, w] of Object.entries(V.face)) { const s = meta.shapes.indexOf(name); if (s < 0 || !w || /^eye/.test(name)) continue; const q = w * meta.mscale, o = s * M * 3
    for (let i = 0; i < M; i++) { const k = mid[i] * 3; p[k] += morph[o + i * 3] * q; p[k + 1] += morph[o + i * 3 + 1] * q; p[k + 2] += morph[o + i * 3 + 2] * q } }
  if (!ACC0) ACC0 = geoN(P0).slice(); const A = geoN(p)
  for (let i = 0; i < M; i++) { const k = mid[i] * 3, w = weld[mid[i]] * 3; let l0 = Math.hypot(ACC0[w], ACC0[w + 1], ACC0[w + 2]) || 1, l1 = Math.hypot(A[w], A[w + 1], A[w + 2]) || 1
    let x = N0[k] + A[w] / l1 - ACC0[w] / l0, y = N0[k + 1] + A[w + 1] / l1 - ACC0[w + 1] / l0, z = N0[k + 2] + A[w + 2] / l1 - ACC0[w + 2] / l0; const l = Math.hypot(x, y, z) || 1; n[k] = x / l; n[k + 1] = y / l; n[k + 2] = z / l }
  const B = g.attributes.border.array, { rows, n: ns } = meta.cav
  for (let i = 0; i < ns; i++) { const u = cavi[i] * 3, l = cavi[(rows - 1) * ns + i] * 3, h = Math.hypot(p[u + 1] - p[l + 1], p[u + 2] - p[l + 2]); for (let r = 0; r < rows; r++) B[cavi[r * ns + i]] = h * 1000   /* how far the lips are apart here */ }
  g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.border.needsUpdate = true
}
const wind = makeWind(meta.chains)
const bones = new THREE.DataTexture(wind.data, wind.count, 3, THREE.RGBAFormat, THREE.FloatType)
const tex = new THREE.Texture(window.__tex); tex.flipY = false; tex.anisotropy = 8; tex.generateMipmaps = true
tex.minFilter = THREE.LinearMipmapLinearFilter; tex.needsUpdate = true
const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float fbm(vec3 p){return .5*n3(p)+.28*n3(p*2.1+3.)+.14*n3(p*4.3+7.)+.08*n3(p*9.1);}`
const paint = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, side: THREE.DoubleSide,
  uniforms: { map: { value: tex }, bones: { value: bones }, light: { value: new THREE.Vector3() }, time: { value: 0 }, gust: { value: 0 }, penW: { value: 2 }, gape: { value: 0 }, cdir: { value: new THREE.Vector3(1, 0, 0) }, lid: { value: new THREE.Vector2(1, 1) }, look: { value: new THREE.Vector2() }, wdir: { value: new THREE.Vector3(0, 1, 0) } },
  vertexShader: `uniform sampler2D bones;uniform vec2 look;uniform vec3 cdir;uniform float time,gust;uniform vec3 wdir;in vec3 rest,strand;out vec3 vS;in float cls,border;out float vB;in vec4 seg;in vec4 wgt;
  out vec3 vN;out vec3 vV;out vec3 vP;out vec2 vUv;flat out float vC;out vec3 vL;out vec3 vW;out vec3 vE;
  vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
  void main(){vE=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vec3 p=position,n=normal,dp=vec3(0),dn=vec3(0);
    if(cls==2.)for(int i=0;i<4;i++){float w=wgt[i];if(w<=0.)continue;int s=int(seg[i]);
      vec3 r=texelFetch(bones,ivec2(s,0),0).xyz,c=texelFetch(bones,ivec2(s,1),0).xyz;vec4 q=texelFetch(bones,ivec2(s,2),0);
      dp+=w*(rot(q,p-r)+c-p);dn+=w*(rot(q,n)-n);}
    if(cls==7.){float s=p.y<0.?-1.:1.;vec3 C=vec3(${f(meta.eyes.c[0][0])},${f(F_.eye.y)}*s,${f(F_.eye.z)}),r=p-C;float a=look.x*.26*s*s-s*-.42*smoothstep(.45,.97,cdir.y*s),b=look.y*.2;r.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*r.xy;r.xz=mat2(cos(b),sin(b),-sin(b),cos(b))*r.xz;dp=C+r-p;}
    if(cls==0.){float k=smoothstep(.09,-.16,p.z)*smoothstep(.2,.14,abs(p.y));k*=k;
      float ph=dot(p,wdir)*22.-time*5.2+p.z*9.;float inw=mix(.12,1.,smoothstep(-.35,.25,dot(normal,wdir)));dp+=wdir*inw*gust*k*(.016+.009*sin(ph)+.004*sin(ph*2.3+1.));dp.xy+=n.xy*gust*k*.005*(1.+sin(ph*1.4));}
    p+=dp;vL=p;vW=normal;n=normalize(n+dn);vP=rest;vS=strand;vN=normalize(normalMatrix*n);vec4 mv=modelViewMatrix*vec4(p,1.);vV=-mv.xyz;vUv=uv;vC=cls;vB=border;gl_Position=projectionMatrix*mv;}`,
  fragmentShader: `precision highp float;uniform sampler2D map;uniform vec3 light;uniform vec2 lid,look;uniform vec3 cdir;uniform float gape;uniform float penW;in vec3 vN;in vec3 vV;in vec3 vP;in vec2 vUv;in float vB;in vec3 vL;in vec3 vW;in vec3 vS;flat in float vC;in vec3 vE;
  layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;${NOISE}
  // The face is drawn with a pen on the model: brows, eyes, nose and mouth, measured from the approved sheet
  float pen(float d,float w){float a=max(fwidth(d),1e-5);return smoothstep(a*.6,-a*.6,d-w);}
  void lids(float e,float op,out float up,out float lo){float k=max(1.-e*e,0.),tilt=.0005*e;lo=tilt-.0008-.0036*pow(k,.8);up=max(tilt-.0006+${f(F_.eye.open)}*op*pow(k,.62)-.0030*(1.-min(op,1.))*k,lo);}
  // the eyeball: white, a dark iris and a light that stays where the lamp is when the eye turns
  void eyeball(inout vec3 base,inout vec3 shade,inout float ink){
    float s=vP.y<0.?-1.:1.;vec3 C=vec3(${f(meta.eyes.c[0][0])},${f(F_.eye.y)}*s,${f(F_.eye.z)});vec3 q=(vP-C)/${f(meta.eyes.r)},w=(vL-C)/${f(meta.eyes.r)};float up,lo;lids((vL.y*s-${f(F_.eye.y)})/${f(F_.eye.half)},s>0.?lid.x:lid.y,up,lo);
    base=mix(vec3(.995,.99,.98),vec3(.80,.83,.88),smoothstep(.0022,.0006,up-(vL.z-${f(F_.eye.z)}))*.75);
    float d=acos(clamp(q.x,-1.,1.))*${f(meta.eyes.r)},R=${f(F_.iris)};float iris=pen(d,R);base=mix(base,mix(${col('iris', 0)},${col('iris', 1)},smoothstep(-.2,.2,q.z)),iris);
    ink=max(pen(d,R*.5),pen(abs(d-R+.0002),.0003));float hi=pen(length((w.yz-vec2(-.0012*s,.0013)/${f(meta.eyes.r)}))*${f(meta.eyes.r)},.00085);base=mix(base,vec3(1.),hi);shade=base;ink*=1.-hi;}
  float calm=0.;
  void face(vec3 q,inout vec3 base,inout vec3 shade,inout float ink,inout vec3 n){
    float s=q.y<0.?-1.:1.,y=q.y*s,z=q.z-${f(F_.eye.z)};vec2 j=vec2(n3(q*300.)-.5,n3(q*300.+5.)-.5)*.00035;j*=1.-.65*smoothstep(.0085,.0065,abs(z+.0005));y+=j.x;z+=j.y;
    float side=smoothstep(.72,.98,cdir.y*s);float u=(y-${f(F_.eye.y)});u*=u>0.?1.-.33*side:1.;z*=1.-.2*side;   /* from the side the opening reads wider and taller, as it is drawn */                                             // from the pupil, outwards
    // brow: blunt near the nose, thin at the temple
    float t=(u-(${f(F_.brow.start)}))/(${f(F_.brow.length)}*(1.-.2*side));if(t>-.02&&t<1.){float top=mix(${f(F_.brow.top[0])},${f(F_.brow.top[1])},pow(max(t,0.),4.6))+${f(F_.brow.arch[0])}*sin(t*2.7),bot=mix(${f(F_.brow.bottom[0])},${f(F_.brow.bottom[1])},pow(max(t,0.),2.2))+${f(F_.brow.arch[1])}*sin(t*2.55);
      ink=max(ink,pen(max(z-top,bot-z),0.)*step(0.,t+.01));}
    calm=side*smoothstep(3.4,2.6,length(vec2(u/${f(F_.eye.half)},z/.0065)));float so=smoothstep(mix(2.3,3.6,side),1.5,length(vec2(u/${f(F_.eye.half)},z/.0065)));n=normalize(mix(n,normalize(vec3(n.x*.2,n.y*.2+.25,1.)),.85*so));shade=mix(shade,base,so);      // no shadows pooled in the eye socket
    // eye: an opening in the skin between the lids; the eyeball is a loose ball behind it
    float op=s>0.?lid.x:lid.y,e=u/${f(F_.eye.half)};float k=1.-e*e;float tilt=.0005*e;
    float up,lo;lids(e,op,up,lo);float hole=min(up-z,z-lo);if(abs(e)<1.&&hole>0.&&up-lo>.0002){
      vec3 C=vec3(${f(meta.eyes.c[0][0])},${f(F_.eye.y)}*s,${f(F_.eye.z)}),rd=normalize(vL-vE),oc=vE-C;float bb=dot(oc,rd),h=bb*bb-dot(oc,oc)+${f((meta.eyes.r * .975) ** 2)};     // does the eye sit behind this spot? if not, this is the soft corner
      if(h<0.){calm=1.;base=shade=base*vec3(1.,.93,.89);}else{if(hole>fwidth(z)*1.2)discard;base=mix(base,vec3(.9,.9,.91),.6);shade=base;}}
    float ea=clamp(e,-1.02,1.14),kk=max(1.-ea*ea,0.);float uu=tilt-.0006+${f(F_.eye.open)}*op*pow(kk,.62)-.0030*(1.-min(op,1.))*kk;uu=max(uu,tilt-.0008-.0036*pow(kk,.8));if(e>1.)uu+=(e-1.)*-.004;
    if(e>-1.04&&e<1.16)ink=max(ink,pen(abs(z-uu-.0002),.00058*(1.+.5*side)*(.5+.6*smoothstep(-1.,.4,e))*smoothstep(1.16,.8,e)*smoothstep(-1.,-.84,e)));
    if(abs(e-.15)<.62)ink=max(ink,.75*pen(abs(z-(tilt-.0010-.0036*pow(max(k,0.),.8))),.00015*(1.-abs(e-.15)/.62)));
    // nose
    float zn=q.z-${f(F_.nose.z)};vec2 a=vec2(y-${f(F_.nose.y)},zn);float arc=.0010*(1.-pow(a.x/.0027,2.));if(abs(a.x)<.0029)ink=max(ink,pen(abs(a.y-arc),.00058*(1.-.6*abs(a.x)/.0029)));
    if(q.y>0.){float m=min(seg(vec2(q.y,q.z),vec2(.0092,.4178),vec2(.0076,.4120)),min(seg(vec2(q.y,q.z),vec2(.0076,.4120),vec2(.0078,.4060)),seg(vec2(q.y,q.z),vec2(.0078,.4060),vec2(.0084,.4035))));ink=max(ink,pen(m,.00022*smoothstep(.4180,.4120,q.z)*smoothstep(.4030,.4080,q.z))*smoothstep(.20,.08,abs(cdir.y)));}      // one side of the nose, seen from the front
    // mouth: the line sits on the cut between the lips
    float my=q.y/${f(F_.mouth.half)},zm=q.z-(${f(F_.mouth.z)}+.0005*exp(-my*my*9.)*(1.-.9*exp(-my*my*90.))-.0009*my*my);if(abs(my)<1.02)ink=max(ink,pen(abs(zm),.00026+.0002*max(1.-my*my,0.))*smoothstep(1.02,.98,abs(my)));
    if(abs(q.y)<.0046)ink=max(ink,pen(abs(q.z-${f(F_.mouth.z - .0065)}+.0003*my),.00028*(1.-abs(q.y)/.0050)));
    // a little warmth in the cheeks and the tip of the nose
    float w=exp(-pow(length(vec2(y-.0215,q.z-.3985)/vec2(.0115,.0075)),2.))+.8*exp(-pow(length(vec2(y,q.z-.3975)/vec2(.006,.005)),2.));w*=.55+.6*fbm(q*120.);
    base=mix(base,base*vec3(1.,.90,.85),clamp(w,0.,1.)*.75);}
${F_.jaw_line ? `float jawz(float x){${F_.jaw_line.slice(1).map((b, i) => { const a = F_.jaw_line[i]; return `if(x>${f(b[0])})return mix(${f(b[1])},${f(a[1])},clamp((x-${f(b[0])})/${f(a[0] - b[0])},0.,1.));` }).join('')}return ${f(F_.jaw_line.at(-1)[1])};}` : ''}
  void main(){vec3 n=normalize(vN);float back=smoothstep(-.12,-.35,dot(n,normalize(vV)));if(dot(n,vV)<0.)n=-n;int c=int(vC+.5);vec3 t=texture(map,vUv).rgb;float lum=dot(t,vec3(.3,.59,.11));
    vec3 P=vP*(c==0?vec3(1.15,1.15,.38):vec3(1.));float big=fbm(P*26.),mid=fbm(P*70.+5.),fine=n3(P*700.);
    float d=dot(n,light)+(big-.5)*.22+(mid-.5)*.12;              // light falls smoothly; the noise only frays the edge of a wash
    vec3 base,shade;float cut=.12,ink=0.,gran=.05,soft=.07,hat=0.;
    if(c==0){base=${col('cloth', 0)};shade=${col('cloth', 1)};cut=.16;gran=.02;ink=smoothstep(.60,.40,lum)*.9*(1.-smoothstep(.245,.255,vP.z)*step(length(vP.xy+vec2(.01,0.)),.085));soft=.10;if(vP.z>.262){ink=max(ink,pen(abs(vB-.0062-(mid-.5)*.0008),.00028)*.85);ink=max(ink,pen(vB,.00035));}      // the collar: its edge and the seam along it
      float a=vP.z<.08&&abs(vP.y)<.17?atan(vP.y,vP.x)*.085:dot(vP,vec3(.5,.62,.6));float cell=a*330.+n3(vP*40.)*1.6;hat=smoothstep(.30,.16,abs(fract(cell)-.5)*1.6)*smoothstep(.50,.62,n3(vec3(floor(cell)*7.3,vP.z*26.,2.)))*smoothstep(.02,-.22,d-cut);}
    else if(c==1||c==5){base=${col('skin', 0)};shade=${col('skin', 1)};cut=-.34;gran=.03;soft=.17;d-=(big-.5)*.17;if(c==1)cut=mix(cut-.24,mix(-.10,.55,smoothstep(.343,.361,vP.z+(big-.5)*.030+(mid-.5)*.010))+.9*smoothstep(.352,.366,vP.z),${F_.jaw_line ? `max(smoothstep(.0,.0016,jawz(vP.x)-vP.z+(mid-.5)*.002),step(abs(vP.y),.0325)*step(vP.x,.0095)*smoothstep(.3875,.3835,vP.z))*smoothstep(.058,.046,vP.x)` : `smoothstep(.366,.350,vP.z)*smoothstep(.052,.036,vP.x)`});
      if(c==1&&vB>8.){vec2 p=vec2((vP.x-(${f(F_.ear?.x ?? 0)})),vP.z-${f(F_.ear?.z ?? 0)})/${f(F_.ear?.height ?? 1)};cut=-9.;float ew=smoothstep(.25,.5,abs(vW.y));      // the ear: the fold along the rim and the shell
        vec2 a=(p-vec2(.01,.06))/vec2(.16,.27),b=(p-vec2(.03,-.04))/vec2(.11,.16);ink=max(ink,pen(max(abs(length(a)-1.)*.18,max(.05-p.y,p.x-.13)),.011)*ew);ink=max(ink,pen(max(abs(length(b)-1.)*.12,p.x-.03),.011)*ew);
        base=mix(base,shade,.55*smoothstep(.17,.05,length((p-vec2(.03,-.05))*vec2(1.3,1.))));shade=base;}
      if(c==1&&vB<8.)ink=smoothstep(.50,.34,lum)*(vP.z>.29?0.:1.)*.9;
      if(c==1&&vP.x>.015&&vP.z>.362&&vP.z<.440&&abs(vP.y)<.0365){ink=0.;face(vP,base,shade,ink,n);}
      if(c==1){float jl=1.,jn=0.;${(F_.jaw_line || []).slice(1).map((b, i) => `{float d=seg(vP.xz,vec2(${f(F_.jaw_line[i][0])},${f(F_.jaw_line[i][1])}),vec2(${f(b[0])},${f(b[1])}));jl=min(jl,d);}`).join('')}
        if(abs(vP.y)>.010&&jl<.01)ink=max(ink,pen(jl,mix(.00022,.00085,smoothstep(.006,.045,vP.x))*smoothstep(.010,.016,abs(vP.y))*smoothstep(.12,.35,cdir.y*sign(vP.y))-.0002*(1.-smoothstep(.12,.35,cdir.y*sign(vP.y)))));      // the jaw, up to the ear
        if(vP.x>-.01&&vP.z<.3385&&vP.z>.322)ink=max(ink,.85*pen(seg(vec2(abs(vP.y),vP.z),vec2(.0140,.3375),vec2(.0098,.3245)),.00020));}        // two strokes on the neck
    }
    else if(c==2){base=${col('hair', 0)};shade=${col('hair', 1)};cut=.16;gran=.07;soft=.12;
      float gv=vB+(mid-.5)*.5,groove=.35*smoothstep(.15,1.3,gv)+.65*smoothstep(.62,.80,gv);d-=groove*.55-.12*smoothstep(-.2,-1.2,gv);     // paint gathers in the grooves between the locks
      float gl=max(length(vec2(length(dFdx(vS)),length(dFdy(vS)))),1e-5),far=length(vS)/gl,deep=smoothstep(.0,.55,vB+(n3(vP*24.+3.)-.5)*.35);          // one stroke along the bottom of a groove, thicker where it is deep
      float w1=penW*(.16+.46*deep);ink=smoothstep(w1+.6,w1-.6,far)*smoothstep(.02,.16,deep)*smoothstep(.0,.0016,gl/max(penW,1.))*.94;
      float v=big+.25*(mid-.5);base=mix(base,${col('hair', 2)},smoothstep(.46,.60,v)*.8);base=mix(base,${col('hair', 3)},smoothstep(.42,.32,v)*.5);
      shade=mix(shade,${col('hair', 4)},(.35*smoothstep(.5,1.5,gv)+.55*smoothstep(1.02,1.18,gv)));float inner=smoothstep(.0492,.0472,length(vP.xy+vec2(.018,0.))+(mid-.5)*.012+(big-.5)*.014-clamp(vB,-1.,2.)*.004)*smoothstep(.412,.398,vP.z);base=mix(base,${col('hair', 4)}*1.35,inner*.85);shade=mix(shade,${col('hair', 4)},inner);      /* the hair against the neck lies in the dark */
      float eo=length(vec3(vP.x-(${f(F_.ear?.x ?? 9)}),vP.z-${f(F_.ear?.z ?? 9)},abs(vP.y)-${f(F_.ear?.y ?? 9)})/${f(F_.ear?.height ?? 1)}/vec3(.46,.58,.62))+(mid-.5)*.25;if(eo<1.)discard;      // room for the ear: no hair through its shell
      ink*=smoothstep(1.3,1.9,eo);float dk=smoothstep(1.75,1.15,eo+(big-.5)*.5);base=mix(base,${col('hair', 4)}*1.25,dk);shade=mix(shade,${col('hair', 4)},dk);      // and the hair behind it lies in its shade
      if(back>0.){base=mix(base,${col('hair', 4)}*1.25,back);shade=mix(shade,${col('hair', 4)},back);ink*=1.-back;}}      // the inside of the hair
    else if(c==7){eyeball(base,shade,ink);cut=-9.;gran=0.;n=vec3(0.,.3,.95);calm=1.;}
    else if(c==3){base=${col('belt', 0)};shade=${col('belt', 1)};gran=.08;if(lum>.5)base=${col('buckle')};}
    else if(c==6&&(gape<.06||vB<1.)){base=shade=${col('skin', 0)};cut=-9.;n=vec3(0.,0.,1.);c=1;}      // lips that touch: no mouth behind them
    else if(c==6){base=shade=vec3(.33,.12,.11);gran=.03;if(vL.z>.3787-60.*vP.y*vP.y*.1&&abs(vL.y)<.0165-.0002/max(gape,.1))base=shade=vec3(.975,.96,.93);else if(length((vL.yz-vec2(0.,.3655))*vec2(1.,1.5))<.0085)base=shade=vec3(.62,.27,.24);}
    else {base=vP.z<${f(meta.paint.boots_below)}?${col('boots')}:${col('legs')};shade=base*vec3(.68,.63,.60);gran=.08;soft=.10;cut=.18;ink=smoothstep(.24,.14,lum)*.9;
      float cell=vP.z*210.+vP.y*60.+n3(vP*50.)*2.;hat=smoothstep(.34,.18,abs(fract(cell)-.5)*1.7)*smoothstep(.50,.62,n3(vP*60.+floor(cell)*3.))*smoothstep(-.05,-.35,d-cut);}
    float e=smoothstep(cut+soft,cut-soft*.4,d);
    vec3 col=mix(base,shade,e*(c==0?.75:c==1?.62:.85));
    if(c!=6)col=mix(col,shade*.93,smoothstep(.05,.0,abs(d-cut-soft*.25))*(c==1||c==5?.05:.2));                                // pigment settles at the edge of the second wash
    float deep=smoothstep(cut-.30,cut-.62,d);col=mix(col,shade*(c==1||c==5?vec3(.93,.86,.82):vec3(.80,.77,.77)),deep*.55);
    float tide=fbm(vP*30.+11.);if(c!=6)col*=1.+(tide-.45)*(c==0?.05:c==1||c==5?.08:.22);
    col*=1.+gran*((mid-.5)*1.4+(fine-.5)*.8);ink=max(ink,hat*.62);
    if(${!!meta.lacing}&&c<2&&vP.z<.3&&vP.z>.2445&&abs(vP.y)<.0215&&vP.x>0.){ink=0.;float q=clamp((vP.z-.246)/.054,0.,1.);float l=.0012-.0107*q,r=.0012+.0108*q;vec2 p=vP.yz+vec2(n3(vP*420.)-.5,n3(vP*420.+9.)-.5)*.0007;
      if(vP.y>l&&vP.y<r)col=mix(${col('skin', 0)},${col('skin', 1)},.35*smoothstep(.294,.280,vP.z));else col=${col('cloth', 0)}*(1.+.02*(fine-.5));
      float s=min(min(seg(p,vec2(-.015,.2972),vec2(.0172,.2806)),seg(p,vec2(.0174,.2972),vec2(-.0142,.2806))),min(seg(p,vec2(.0142,.2806),vec2(-.0105,.2645)),seg(p,vec2(-.0118,.2806),vec2(.0128,.2645))));
      float v=min(seg(p,vec2(-.0095,.3),vec2(.0012,.246)),seg(p,vec2(.012,.3),vec2(.0012,.246)));
      ink=max(smoothstep(.00072,.00048,s),smoothstep(.00045,.00022,v));}
    o0=vec4(col,1.-ink);if(c==1)n=normalize(mix(n,vec3(0.,0.,1.),smoothstep(.386,.380,vP.z)*smoothstep(.030,.022,vP.x)*smoothstep(.290,.296,vP.z)));      // the neck stays one surface: no line inside it
    if(c==1)calm=max(calm,vB>8.?1.:smoothstep(.040,.012,vP.x)*smoothstep(.366,.380,vP.z)*smoothstep(.440,.418,vP.z));      // the ear grows out of the cheek: no seam
    n=normalize(mix(n,vec3(0.,0.,1.),calm));
    o1=vec4(n.xy*.5+.5,(c==7||c==1?1.:vC)/8.+.0625,1.);}`,
})
const mesh = new THREE.Mesh(g, paint); mesh.frustumCulled = false
const scene = new THREE.Scene(); scene.add(mesh)
const cam = new THREE.PerspectiveCamera(24, 1, .1, 20); cam.up.set(0, 0, 1)
const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true
const SHOT = meta.views
V.go = s => { const [a, b] = SHOT[V.shot = s]; cam.position.set(...a); ctl.target.set(...b); fit() }
let rt
const post = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false,
  uniforms: { a: { value: null }, b: { value: null }, z: { value: null }, px: { value: new THREE.Vector2() }, w: { value: 2 }, nf: { value: new THREE.Vector2(.1, 20) }, inkOn: { value: 1 }, grain: { value: 4 } },
  vertexShader: 'out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `precision highp float;uniform sampler2D a,b,z;uniform vec2 px,nf;uniform float w,inkOn,grain;in vec2 u;out vec4 o;${NOISE}
  float dz(vec2 p){float d=texture(z,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
  vec3 nn(vec4 q){vec2 e=q.xy*2.-1.;return vec3(e,sqrt(max(0.,1.-dot(e,e))));}
  void main(){vec4 A=texture(a,u),B=texture(b,u);float cov=B.a;float D=dz(u);vec3 N=nn(B);float C=floor(B.z*8.);
    vec2 q=u/px;float wob=n3(vec3(q/(w*22.),1.)),wob2=n3(vec3(q/(w*60.),4.));
    float R=w*(.34+.34*wob),r=w*(.24+.22*wob2);
    float con=0.,inn=0.,conc=0.,chin=0.;const int K=16;
    for(int i=0;i<K;i++){float t=float(i)/float(K)*6.28318;vec2 s=vec2(cos(t),sin(t));
      vec4 F=texture(b,u+s*R*px);con+=abs(F.a-cov);
      if(C==1.&&s.y>.75){vec4 J=texture(b,u+s*w*vec2(.6,1.5)*px);if(J.a>.5&&floor(J.z*8.)==1.&&dz(u+s*w*vec2(.6,1.5)*px)-D<-.009&&(N.z<.998||nn(J).z<.998))chin=1.;}      // the jaw over the neck, not the neck over itself
      vec2 p=u+s*r*px;vec4 G=texture(b,p);if(G.a>.5&&cov>.5){float g=dz(p)-D;                // only the nearer side carries the line
        float cl=floor(G.z*8.);float jump=C==1.&&cl==1.?smoothstep(.009,.014,g):smoothstep(.006,.012,g);if(cl!=C&&!(C+cl==7.))jump=max(jump,step(C,cl)*.9);if(C==1.&&cl==1.&&(N.z>.998||nn(G).z>.998))jump=0.;if(C+cl==7.)jump=0.;      // nor round the eyeball, the lids have their own; two bits of the same neck or ear: never a line between them
        inn=max(inn,jump);
        vec3 M=nn(G);if(!(C==1.&&cl==1.&&(N.z>.998||M.z>.998)))conc=max(conc,(1.-dot(M,N))*step(0.,dot(M-N,vec3(-s,0.)))*step(g,.006));}}
    float line=smoothstep(.6,4.5,con);
    float thin=max(inn,smoothstep(C==5.?.07:.16,C==5.?.2:.34,conc)*(C==5.?.8:C==1.||C==6.?.5:C==0.?.0:.8));
    float skip=smoothstep(.80,.70,n3(vec3(q/(w*34.),9.)));                                     // the pen lifts here and there
    thin*=mix(1.,skip,C==2.?.6:.45);
    float drawn=cov>.5?1.-A.a:0.;
    thin=max(thin,chin);float k=max(line,max(thin,drawn*.95));
    vec3 paper=vec3(.988,.976,.973)*(1.-.03*(fbm(vec3(q/(grain*1.5),2.))-.4));
    vec3 col=mix(paper,A.rgb*(1.-.07*(fbm(vec3(q/grain,6.))-.45)),cov);
    vec3 ink=vec3(.125,.095,.08)*(1.+.4*wob);
    o=vec4(mix(col,ink,clamp(k,0.,1.)*inkOn),1.);}`,
})
const quad = new THREE.Scene(); quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post)); const qc = new THREE.Camera()
function fit() {
  const W = canvas.clientWidth, H = canvas.clientHeight, s = window.__ss || Math.min(2.5, Math.max(2, devicePixelRatio))
  renderer.setPixelRatio(s); renderer.setSize(W, H, false); const x = Math.round(W * s), y = Math.round(H * s)
  rt?.dispose(); rt = new THREE.WebGLRenderTarget(x, y, { count: 2, samples: window.__msaa ?? 4, type: THREE.UnsignedByteType, depthTexture: new THREE.DepthTexture(x, y, THREE.UnsignedIntType) })
  rt.textures.forEach(t => { t.minFilter = t.magFilter = THREE.LinearFilter })
  post.uniforms.a.value = rt.textures[0]; post.uniforms.b.value = rt.textures[1]; post.uniforms.z.value = rt.depthTexture
  post.uniforms.px.value.set(1 / x, 1 / y); V.H = y; V.S = s
  cam.aspect = W / H; cam.fov = V.fov || 24; cam.updateProjectionMatrix()
}
let clock = 0
let held = 0
V.step = real => {
  held += real; const dt = V.twos && held < 1 / 12 ? 0 : held; if (dt) held = 0      // on twos: he moves 12 times a second, your turning stays smooth
  clock += dt; const d = V.dir * Math.PI / 180
  if (dt) wind.step(dt, [Math.cos(d), Math.sin(d), .08], V.wind); bones.needsUpdate = true
  const U = paint.uniforms; U.time.value = clock; U.gust.value = wind.gust * V.wind; U.wdir.value.set(Math.cos(d), Math.sin(d), 0)
  const pxu = V.H / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.distanceTo(ctl.target)), pen = Math.min(3.4 * V.S, Math.max(1.25 * V.S, .00115 * pxu)) * (V.pen || 1)   // a line keeps its size on the figure
  paint.uniforms.cdir.value.copy(cam.position).sub(ctl.target).normalize(); post.uniforms.w.value = pen; paint.uniforms.penW.value = pen; post.uniforms.grain.value = 2.2 * V.S
  if (V.spin) mesh.rotation.z += real * V.spin
  if (!V.fixed && dt) mood(dt); const F = n => V.face[n] || 0, open = s => Math.max(0, (1 + .28 * F('eyeWide' + s) - .42 * F('eyeSquint' + s) - .12 * F('cheekSquint' + s)) * (1 - Math.min(1, F('eyeBlink' + s))))
  U.lid.value.set(open('Left'), open('Right')); U.look.value.set(F('eyeLookOutLeft') - F('eyeLookInLeft'), F('eyeLookUpLeft') - F('eyeLookDownLeft'))
  U.gape.value = F('jawOpen') + F('viseme_aa') + .5 * (F('mouthLowerDownLeft') + F('mouthUpperUpLeft'))      // lips closed: nothing of the inside shows
  setFace(); ctl.update(); cam.updateMatrixWorld()
  U.light.value.set(-.5, .62, .6).normalize()
  renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, cam)
  renderer.setRenderTarget(null); post.uniforms.inkOn.value = V.ink; renderer.render(quad, qc)
}
const both = (n, a, b = a) => ({ [n + 'Left']: a, [n + 'Right']: b })
export const EMO = {
  calm: {},
  joy: { ...both('mouthSmile', 1.15, 1.05), ...both('cheekSquint', .9), ...both('eyeSquint', .1), jawOpen: .22, ...both('mouthUpperUp', .4), ...both('browOuterUp', .5) },
  wonder: { browInnerUp: 1.6, ...both('browOuterUp', 1.7), ...both('eyeWide', 1.25), jawOpen: .36, mouthFunnel: .5, mouthPucker: .25 },
  fear: { browInnerUp: 1.2, browTilt: 1, ...both('eyeWide', 1.4), ...both('mouthStretch', 1.2), jawOpen: .2, ...both('mouthLowerDown', .9), ...both('mouthFrown', .5) },
  sadness: { browInnerUp: .7, browTilt: 1.2, ...both('eyeSquint', .3), ...both('mouthFrown', 1), mouthShrugLower: .7, ...both('eyeBlink', .16), ...both('eyeLookDown', .3) },
  anger: { ...both('browDown', 1.7), browTilt: -.75, ...both('eyeSquint', .8), ...both('noseSneer', 1.2), ...both('mouthPress', .5), ...both('mouthFrown', .7), mouthShrugLower: .35 },
  resolve: { ...both('browDown', .8), browTilt: -.25, ...both('eyeSquint', .35), ...both('mouthPress', .5), ...both('mouthSmile', .22, .05) },
  blink: { ...both('eyeBlink', 1) }, smile: { ...both('mouthSmile', .7, .6), ...both('cheekSquint', .4), ...both('eyeSquint', .3) }, ah: { viseme_aa: .8 },
}
V.mood = 'calm'; V.seq = null; V.blinks = true; const cur = {}
function mood(dt) { // eases towards the chosen expression, with a blink now and then
  if (V.seq) for (const [t, n] of V.seq) if (clock >= t) V.mood = n
  const T = EMO[V.mood] || {}, k = 1 - Math.exp(-dt * 9)
  for (const n of new Set([...Object.keys(cur), ...Object.keys(T)])) { cur[n] = (cur[n] || 0) + ((T[n] || 0) - (cur[n] || 0)) * k; if (Math.abs(cur[n]) < .002 && !T[n]) delete cur[n] }
  const f = { ...cur }, c = clock % 6.1, b = V.blinks ? Math.max(0, ...[1.4, 4.9].map(s => { const u = (c - s) / .25; return u > 0 && u < 1 ? Math.min(1, Math.min(u, 1 - u) * 3.2) : 0 })) : 0
  if (b) for (const e of ['eyeBlinkLeft', 'eyeBlinkRight']) f[e] = Math.max(f[e] || 0, b), f[e.replace('Blink', 'Wide')] = (f[e.replace('Blink', 'Wide')] || 0) * (1 - b), f[e.replace('Blink', 'Squint')] = (f[e.replace('Blink', 'Squint')] || 0) * (1 - b)
  V.face = f }
V.emo = n => EMO[n]; V.cam = cam; V.ctl = ctl; V.fit = fit; V.mesh = mesh
addEventListener('resize', fit); V.go(V.shot); V.dir = -115
if (!window.__manual) { let last = performance.now(); const loop = n => { V.step(Math.min(.05, (n - last) / 1000)); last = n; requestAnimationFrame(loop) }; requestAnimationFrame(loop) }
window.__ready = true
