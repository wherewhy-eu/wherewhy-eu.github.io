// where&why Lab · kit · utilitarios comuns
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nf=(v,d=0)=>v==null||!isFinite(v)?'no data':v.toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d});
const sg=(v,d=1)=>v==null||!isFinite(v)?'no data':(v>0?'+':v<0?'−':'')+nf(Math.abs(v),d);
const save=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e3)};
const csv=rows=>'\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');
const names=new Intl.DisplayNames(['en'],{type:'region'}),country=c=>{try{return names.of(c)}catch{return c}};
// Adaptador de limites: ArcGIS REST ao vivo. Outros tipos juntam-se aqui, com a mesma assinatura.
async function arcgis(layer,{where='1=1',fields,extra={},signal}){const out=[];for(let k=0;k<5000;k+=500){const r=await fetch(layer+'/query?'+new URLSearchParams({where,outFields:fields,outSR:4326,geometryPrecision:6,f:'geojson',orderByFields:'OBJECTID',resultRecordCount:500,resultOffset:k,...extra}),{signal});const j=await r.json();if(j.error)throw new Error(j.error.message);out.push(...j.features.filter(f=>f.geometry));if(!(j.exceededTransferLimit||j.properties?.exceededTransferLimit))break}return out}
window.WWCore={esc,nf,sg,save,csv,country,arcgis};
})();
