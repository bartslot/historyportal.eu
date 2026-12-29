const {chromium}=require('/private/tmp/colosseum-preview/node_modules/playwright');const city=process.argv[2];
(async()=>{const b=await chromium.launch({headless:true,channel:'chromium',args:['--use-angle=metal','--mute-audio']});const p=await b.newPage({viewport:{width:1400,height:788}});
await p.addInitScript(()=>{window.__l=[];const P=WebGL2RenderingContext.prototype,l=P.linkProgram;P.linkProgram=function(x){__l.push([performance.now(),window.lm?.map?.isMoving?.()??null,window.lm?.map?.getZoom?.()??null]);return l.call(this,x)}});
await p.goto('http://localhost:5197/cities.html?lookTest=street&city='+city);await p.waitForFunction(()=>window.lm?.map?.loaded?.()&&lm.landmarks,null,{timeout:40000});await p.waitForTimeout(15000);
const a=await p.evaluate(()=>({n:__l.length,moving:__l.filter(x=>x[1]).length}));
const f=await p.evaluate(()=>new Promise(r=>{const m=lm.map,c=m.getCenter(),v={center:c,zoom:m.getZoom(),pitch:m.getPitch(),bearing:m.getBearing()};m.jumpTo({center:[c.lng-8,c.lat+5],zoom:4,pitch:0});setTimeout(()=>{const n=__l.length;m.flyTo({...v,duration:7000});m.once('moveend',()=>setTimeout(()=>r({second:__l.length-n}),2000))},4000)}));
console.log(city,'on opening the page: programs',a.n,'of which while the camera moved',a.moving,'| flight again from zoom 4:',f.second);await b.close()})().catch(e=>{console.log(e.message);process.exit(1)})
