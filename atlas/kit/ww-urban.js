// where&why Lab · kit · leitura urbana por zonas (OpenStreetMap via OpenMapTiles z14), so a pedido.
// Correspondencia com ww_functional_taxonomy_v01: restauracao=food_service; alojamento=hospitality; comercio=food_retail+nonfood_retail+retail_complex;
// servicos=education+health+public_services e parte de personal_services; cultura=culture e parte de entertainment.
(function(){
const Z=14,N=2**Z,EXT=4096,MAX_TILES=64;
const FAM={restauracao:'Food and drink',alojamento:'Accommodation',comercio:'Retail',servicos:'Services and facilities',cultura:'Culture and worship'};
const S=s=>new Set(s.split(' '));
const BY={restauracao:S('restaurant cafe bar beer pub fast_food ice_cream biergarten food_court'),alojamento:S('lodging hotel hostel guest_house motel apartment chalet campsite camp_site alpine_hut'),
servicos:S('school college university kindergarten hospital doctors dentist clinic pharmacy library bank post post_office town_hall townhall police fire_station courthouse community_centre nursing_home childcare veterinary'),
cultura:S('museum art_gallery gallery theatre cinema arts_centre attraction castle monument memorial archaeological_site place_of_worship ruins')};
const SHOP=S('shop grocery clothing_store alcohol_shop bakery butcher convenience supermarket mall department_store books music car bicycle hairdresser laundry gift jewelry jewellery shoes');
const SKIP=S('bus railway parking bicycle_parking motorcycle_parking entrance gate toll_booth cycle_barrier lift_gate bollard bench drinking_water toilets waste_basket recycling post_box telephone atm information picnic_site shelter swimming_pool pitch playground park garden stadium sports_centre dog_park golf cemetery harbor aerialway fuel charging_station office information_board');
function family(c,s){if(SKIP.has(c)||SKIP.has(s))return null;for(const k in BY)if(BY[k].has(s)||BY[k].has(c))return k;return SHOP.has(c)||SHOP.has(s)?'comercio':null}
const tx=l=>(l+180)/360*N,ty=a=>{const r=a*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*N};
const ll=(x,y)=>[x/N*360-180,Math.atan(Math.sinh(Math.PI*(1-2*y/N)))*180/Math.PI];
function clip(r){const e=[[p=>p.x>=0,(a,b)=>cut(a,b,'x',0)],[p=>p.x<=EXT,(a,b)=>cut(a,b,'x',EXT)],[p=>p.y>=0,(a,b)=>cut(a,b,'y',0)],[p=>p.y<=EXT,(a,b)=>cut(a,b,'y',EXT)]];
 for(const[i,c]of e){const o=[];for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length];if(i(a)){o.push(a);if(!i(b))o.push(c(a,b))}else if(i(b))o.push(c(a,b))}r=o;if(!r.length)break}return r}
function cut(a,b,k,v){const t=(v-a[k])/(b[k]-a[k]),o=k==='x'?'y':'x';return{[k]:v,[o]:a[o]+t*(b[o]-a[o])}}
const signed=r=>{let s=0;for(let i=0,n=r.length;i<n;i++){const a=r[i],b=r[(i+1)%n];s+=a.x*b.y-b.x*a.y}return s/2};
function inside(f){const b=turf.bbox(f);return p=>p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3]&&turf.booleanPointInPolygon(p,f)}
const merge=a=>a.length<2?a[0]||null:turf.union(turf.featureCollection(a));
// Recorta pelo contorno da leitura, para nao mostrar os quadrados dos mosaicos
function trimTo(c,outer){const f={type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:c}},a=turf.bbox(f),b=turf.bbox(outer);if(a[0]>b[2]||a[2]<b[0]||a[1]>b[3]||a[3]<b[1])return null;try{return turf.intersect(turf.featureCollection([f,outer]))}catch{return null}}
let libs,tj;
const load=()=>libs||(libs=Promise.all([import('https://esm.sh/@mapbox/vector-tile@2.0.3'),import('https://esm.sh/pbf@4.0.1')]).then(([v,p])=>({VT:v.VectorTile,Pbf:p.default||p.PbfReader})).catch(e=>{libs=null;throw e}));
const tileUrl=()=>tj||(tj=fetch('https://tiles.openfreemap.org/planet').then(r=>r.json()).then(j=>j.tiles[0]).catch(e=>{tj=null;throw e}));
// Zonas: bem, tampao oficial (sem o bem) e envolvente artificial medida para fora do limite
function zones({core,buffer,point,metres}){
 const seed=core||buffer?merge([core,buffer].filter(Boolean)):turf.point(point),outer=turf.buffer(seed,metres/1000,{units:'kilometers',steps:16}),z=[];
 if(core)z.push({k:'core',f:core});
 if(buffer){const net=core?turf.difference(turf.featureCollection([buffer,core])):buffer;if(net)z.push({k:'buffer',f:net})}
 const ring=core||buffer?turf.difference(turf.featureCollection([outer,seed])):outer;if(ring)z.push({k:'ring',f:ring});
 z.forEach(q=>q.km2=turf.area(q.f)/1e6);return{outer,zones:z}}
// Leitura urbana. Acima de MAX_TILES devolve tooBig, sem inventar valores
async function run({outer,zones,signal}){
 const b=turf.bbox(outer),x0=Math.floor(tx(b[0])),x1=Math.floor(tx(b[2])),y0=Math.floor(ty(b[3])),y1=Math.floor(ty(b[1])),n=(x1-x0+1)*(y1-y0+1);
 if(n>MAX_TILES)return{tooBig:true,tiles:n};
 const [{VT,Pbf},url]=await Promise.all([load(),tileUrl()]);
 zones.forEach(z=>{z.has=inside(z.f);z.built=0;z.uses=Object.fromEntries(Object.keys(FAM).map(k=>[k,0]))});
 const zone=p=>zones.find(z=>z.has(p));
 const g={buildings:[],pois:[],green:[],walk:[]},seen=new Set(),unk={};
 const jobs=[];for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)jobs.push([x,y]);
 let failed=0;
 const work=async()=>{for(let j;j=jobs.shift();){const[X,Y]=j;let buf;try{const r=await fetch(url.replace('{z}',Z).replace('{x}',X).replace('{y}',Y),{signal});if(!r.ok)throw 0;buf=await r.arrayBuffer()}catch(e){if(signal?.aborted)throw e;failed++;continue}
  const t=new VT(new Pbf(new Uint8Array(buf))),L=t.layers,to=p=>ll(X+p.x/EXT,Y+p.y/EXT);
  const lat=ll(X,Y+.5)[1],m2=(40075016.686*Math.cos(lat*Math.PI/180)/N/EXT)**2;
  const polys=(l,test,fn,raw)=>{if(!l)return;const s=EXT/l.extent;for(let i=0;i<l.length;i++){const f=l.feature(i);if(f.type!==3||!test(f.properties))continue;let out=null;const parts=[];for(const r0 of f.loadGeometry()){const o=signed(r0);let r=clip(r0.slice(0,-1).map(p=>({x:p.x*s,y:p.y*s})));if(r.length<3)continue;if(o>0){out=[r];parts.push(out)}else if(out)out.push(r)}
   for(const p of parts){const a=p.reduce((q,r,i)=>q+(i?-1:1)*Math.abs(signed(r)),0)*m2;if(a<=0)continue;if(raw){raw(p.map(r=>{const q=r.map(to);q.push(q[0]);return q}));continue}const c=p[0].reduce((q,v)=>({x:q.x+v.x/p[0].length,y:q.y+v.y/p[0].length}),{x:0,y:0}),z=zone(to(c));if(z)fn(z,a,p.map(r=>{const q=r.map(to);q.push(q[0]);return q}),f.properties)}}};
  polys(L.building,()=>true,(z,a,c)=>{z.built+=a;g.buildings.push({type:'Feature',properties:{z:z.k},geometry:{type:'Polygon',coordinates:c}})});
  polys(L.landcover,p=>p.class==='wood'||p.class==='grass',(z,a,c)=>{},(c)=>{const f=trimTo(c,outer);if(f)g.green.push(f)});
  const P=L.poi;if(P)for(let i=0;i<P.length;i++){const f=P.feature(i),p=f.properties,v=f.loadGeometry()[0][0],s=EXT/P.extent;if(v.x<0||v.y<0||v.x>=P.extent||v.y>=P.extent)continue;const q=to({x:v.x*s,y:v.y*s}),z=zone(q);if(!z)continue;const k=family(p.class,p.subclass);if(!k){unk[p.class+'/'+p.subclass]=(unk[p.class+'/'+p.subclass]||0)+1;continue}
   const id=f.id?String(f.id):q.join()+p.name;if(seen.has(id))continue;seen.add(id);z.uses[k]++;g.pois.push({type:'Feature',properties:{f:k,n:p['name:latin']||p.name||'',z:z.k,t:p.subclass||p.class},geometry:{type:'Point',coordinates:q}})}
  const T=L.transportation;if(T)for(let i=0;i<T.length;i++){const f=T.feature(i);if(f.type!==2||f.properties.class!=='path')continue;const s=EXT/T.extent;for(const l of f.loadGeometry()){const c=l.map(v=>to({x:v.x*s,y:v.y*s}));if(zone(c[c.length>>1]))g.walk.push({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:c}})}}
 }};
 await Promise.all(Array.from({length:6},work));
 zones.forEach(z=>{z.total=Object.values(z.uses).reduce((a,b)=>a+b,0);z.builtPct=100*z.built/1e6/z.km2;z.perKm2=z.total/z.km2;z.visitPct=z.total?100*(z.uses.restauracao+z.uses.alojamento)/z.total:null});
 return{g,tiles:n,failed,other:unk,snapshot:(url.match(/planet\/(\d{8})/)||[])[1]||null};
}
window.WWUrban={run,zones,FAM,merge,inside,MAX_TILES};
})();
