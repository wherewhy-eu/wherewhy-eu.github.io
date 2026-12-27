// where&why Lab · kit · series temporais por zona
(function(){
const PC='https://planetarycomputer.microsoft.com/api/',COL='io-lulc-annual-v02',BUILT=7;
const slim=f=>{const g=turf.simplify(turf.feature(f.geometry),{tolerance:.00005,highQuality:false});return{type:'Feature',properties:{},geometry:g.geometry}};
const pool=async(jobs,n)=>{const out=[];let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<jobs.length){const k=i++;out[k]=await jobs[k]()}}));return out};
// Cobertura do solo anual, 10 m. Percentagem de pixeis validos classificados como area construida.
async function landcover(zones,outer,signal){
 const r=await fetch(PC+'stac/v1/search',{method:'POST',signal,headers:{'content-type':'application/json'},body:JSON.stringify({collections:[COL],intersects:turf.bboxPolygon(turf.bbox(outer)).geometry,limit:200})});if(!r.ok)throw new Error('STAC '+r.status);
 const items=(await r.json()).features.map(f=>({id:f.id,y:+f.id.slice(-4)})),years=[...new Set(items.map(i=>i.y))].sort(),acc={};let failed=0;const jobs=[];
 for(const z of zones){const body=JSON.stringify(slim(z.f));for(const it of items)jobs.push(async()=>{try{const s=await fetch(PC+'data/v1/item/statistics?collection='+COL+'&item='+it.id+'&assets=data&categorical=true&max_size=1024',{method:'POST',signal,headers:{'content-type':'application/json'},body});
  if(!s.ok)throw new Error(s.status);const h=(await s.json()).properties?.statistics?.data_b1?.histogram;if(!h)return;const a=(acc[z.k]??={})[it.y]??={n:0,b:0};h[1].forEach((c,i)=>{if(c===0||c===10)return;a.n+=h[0][i];if(c===BUILT)a.b+=h[0][i]})}catch(e){if(signal?.aborted)throw e;failed++}})}
 await pool(jobs,8);
 return{years,failed,requests:jobs.length,items:items.map(i=>i.id),series:zones.map(z=>({k:z.k,km2:z.km2,v:years.map(y=>{const a=acc[z.k]?.[y];return a&&a.n?100*a.b/a.n:null})}))}}
// Cores sobrias: so a area construida se destaca
const rgba=(h,a=255)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).concat(a),CMAP=encodeURIComponent(JSON.stringify({0:[0,0,0,0],1:rgba('#dbe7f3'),2:rgba('#d3e3da'),4:rgba('#d3e3da'),5:rgba('#ece9df'),7:rgba('#e09f1f'),8:rgba('#e4e7ea'),9:rgba('#e4e7ea'),10:[0,0,0,0],11:rgba('#ece9df')}));
const tile=(item)=>PC+'data/v1/collections/'+COL+'/items/'+item+'/tiles/WebMercatorQuad/{z}/{x}/{y}@1x?assets=data&colormap='+CMAP;
// Usos ao longo do tempo no OpenStreetMap (Overpass). O grupo de controlo sao equipamentos que mudam pouco:
// se cresce tanto como os usos, o aumento pode ser so mapeamento.
const G={restauracao:t=>/^(restaurant|cafe|bar|pub|fast_food|ice_cream)$/.test(t.amenity),alojamento:t=>/^(hotel|guest_house|hostel|motel|apartment)$/.test(t.tourism),comercio:t=>t.shop&&t.shop!=='vacant',controlo:t=>/^(place_of_worship|school|kindergarten|townhall|library|fire_station|post_office)$/.test(t.amenity)};
const EP=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'];
async function osmHistory(zones,outer,dates,signal,progress,done={}){const b=turf.bbox(outer),bb=[b[1],b[0],b[3],b[2]].map(v=>v.toFixed(5)).join(','),out=[];const has=zones.map(z=>[z.k,WWUrban.inside(z.f)]);
 for(const d of dates){if(done[d]){out.push(done[d]);continue}progress?.(d);let j=null;for(let k=0;k<5&&!j;k++){try{const r=await fetch(EP[k%EP.length],{method:'POST',signal,body:new URLSearchParams({data:`[out:json][timeout:50][date:"${d}T00:00:00Z"];(nwr["amenity"~"^(restaurant|cafe|bar|pub|fast_food|ice_cream|place_of_worship|school|kindergarten|townhall|library|fire_station|post_office)$"](${bb});nwr["shop"](${bb});nwr["tourism"~"^(hotel|guest_house|hostel|motel|apartment)$"](${bb}););out tags center;`})});const x=await r.text();if(r.ok&&x.trim()[0]==='{'){j=JSON.parse(x);if(j.remark)j=null}}catch(e){if(signal?.aborted)throw e}if(!j)await new Promise(r=>setTimeout(r,5000*2**k))}
  if(!j)throw new Error('Overpass indisponivel em '+d);const c={};for(const[k]of has)c[k]={restauracao:0,alojamento:0,comercio:0,controlo:0};
  for(const e of j.elements){const p=e.center?[e.center.lon,e.center.lat]:[e.lon,e.lat];if(p[0]==null)continue;const z=has.find(h=>h[1](p));if(!z)continue;for(const g in G)if(G[g](e.tags||{}))c[z[0]][g]++}out.push(done[d]={d,c})}
 return out}
window.WWSeries={landcover,osmHistory,tile,GROUPS:{restauracao:'Food and drink',alojamento:'Accommodation',comercio:'Retail',controlo:'Control group'}};
})();
