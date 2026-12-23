// ms per frame of each part: draw + wait for the GPU (readPixels), part on / part off in turn. node parts.cjs <who> <city> [zoomDelta] [dsf]
const { chromium } = require('/private/tmp/colosseum-preview/node_modules/playwright');const[,,who,id,dz='0',dsf='1']=process.argv;setTimeout(()=>{console.log(who,'HARD STOP');process.exit(2)},110000);
(async()=>{const o={headless:true,args:['--use-angle=metal','--mute-audio']};if(who==='brave')o.executablePath='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';else o.channel='chromium';const b=await chromium.launch(o);const p=await b.newPage({viewport:{width:1672,height:941},deviceScaleFactor:+dsf});
p.on('console',m=>/shader|glsl|program/i.test(m.text())&&console.log('CONSOLE',m.text().slice(0,300)));
await p.goto('http://localhost:5197/cities.html?lookTest=street');await p.waitForFunction(()=>window.lm?.map?.loaded?.()&&window.goCity&&lm.landmarks,null,{timeout:30000});
await p.evaluate(id=>{goCity(id)},id);await p.waitForTimeout(13000);
if(+dz){await p.evaluate(d=>{lm.map.jumpTo({zoom:lm.map.getZoom()+d})},+dz);await p.waitForTimeout(3000)}
const r=await p.evaluate(async id=>{
 const m=lm.map,gl=m.painter.context.gl,px=new Uint8Array(4),st=__m0.get(id);
 const root='/@fs/private/tmp/colosseum-preview/resources/js/timemap/city/';const W=await import(root+'wash-look.js'),P=await import(root+'piece-look.js');let R={};try{R=await import(root+'roof-look.js')}catch(e){}
 let g=st.group;if(!g){g=st.people?.holder;while(g&&g.name!=='street-scene')g=g.parent}
 let scene=g;while(scene.parent)scene=scene.parent;
 const names={};g.traverse(o=>{if(o.isMesh||o.isLineSegments||o.isPoints)names[o.name||'(none)']=(names[o.name||'(none)']||0)+1});
 const by=f=>{const a=[];scene.traverse(o=>{if((o.isMesh||o.isLineSegments||o.isPoints)&&f(o))a.push(o)});return a};
 const under=n=>by(o=>{for(let q=o;q;q=q.parent)if(q.name===n)return true;return false});
 const named=(...n)=>by(o=>n.includes(o.name));
 const frame=()=>{const t=performance.now();m.redraw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-t};
 const med=a=>{a=[...a].sort((x,y)=>x-y);return a[a.length>>1]};
 const run=n=>{for(let i=0;i<5;i++)frame();const a=[];for(let i=0;i<n;i++)a.push(frame());return med(a)};
 const hide=l=>({n:l.length,off(){this.k=l.map(o=>o.layers.mask);l.forEach(o=>{o.layers.mask=0})},on(){l.forEach((o,i)=>{o.layers.mask=this.k[i]})}});
 const mats=new Set();scene.traverse(o=>{for(const x of [o.material].flat())if(x?.fragmentShader)mats.add(x)});
 const block=(...s)=>{const l=[...mats].filter(x=>s.some(q=>q&&x.fragmentShader.includes(q)));const src=l.map(x=>x.fragmentShader);return{n:l.length,off(){l.forEach((x,i)=>{let t=src[i];for(const q of s)if(q)t=t.replace(q,'');x.fragmentShader=t;x.needsUpdate=true})},on(){l.forEach((x,i)=>{x.fragmentShader=src[i];x.needsUpdate=true})}}};
 const swap=f=>{const l=[...mats].filter(x=>f(x.fragmentShader)!==x.fragmentShader),src=l.map(x=>x.fragmentShader);return{n:l.length,off(){l.forEach((x,i)=>{x.fragmentShader=f(src[i]);x.needsUpdate=true})},on(){l.forEach((x,i)=>{x.fragmentShader=src[i];x.needsUpdate=true})}}};
 const people=()=>{const q=st.people;if(!q)return null;const h=hide(under('people'));const u=q.update;return{n:h.n,off(){h.off();q.update=()=>false},on(){h.on();q.update=u}}};
 const parts={
  'everything of the city':hide(by(()=>true)),'people':people(),'streets':hide(named('streets')),'shore+quays':hide(named('shore','quays')),
  'hills+sky':hide(under('horizon').concat(named('horizon-hills','clouds'))),'pen lines':hide(named('ink','ink-near','ink-back')),'houses near':hide(named('houses-near')),
  'wash block':block(W.WASH_LOOK_MAIN),'wall block':block(W.WALL_LOOK_MAIN),'piece block':block(P.PIECE_LOOK_MAIN),
  'roof drawing':swap(t=>t.replace(/roofCol = rf(Roof|Cover|Flat|Clay)\(.*\);/g,'roofCol = vColor;')),'wash+wall+piece+roof':swap(t=>{for(const q of[W.WASH_LOOK_MAIN,W.WALL_LOOK_MAIN,P.PIECE_LOOK_MAIN])t=t.replace(q,'');return t.replace(/roofCol = rf(Roof|Cover|Flat|Clay)\(.*\);/g,'roofCol = vColor;')}),
 };
 const base0=run(40);const out={};const t0=performance.now();
 for(const[k,q]of Object.entries(parts)){if(!q||!q.n){out[k]='none';continue}const d=[];for(let r=0;r<4;r++){const a=run(14);q.off();const c=run(14);q.on();d.push(a-c)}out[k]=[+med(d).toFixed(2),'spread '+Math.min(...d).toFixed(2)+'..'+Math.max(...d).toFixed(2),'n'+q.n];if(performance.now()-t0>75000){out.stopped=k;break}}
 return{base0:+base0.toFixed(2),base1:+run(40).toFixed(2),out,names,rootNames:scene.children.map(c=>c.name||c.type),mats:mats.size,stats:{c:__cityStats.calls,t:__cityStats.triangles}};
},id);console.log(who,id,'dz',dz,'dsf',dsf,JSON.stringify(r,null,1));
await Promise.race([b.close(),new Promise(r=>setTimeout(r,3000))]);process.exit(0)})().catch(x=>{console.error(x);process.exit(1)});
