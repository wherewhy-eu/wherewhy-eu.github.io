// where&why Lab · kit · regras de leitura. Descrevem, nao explicam causas nem recomendam.
// PRESSUPOSTOS provisorios, por calibrar: media dos 2 ultimos anos contra media dos 2 primeiros, minimo de 1 ponto percentual, 2x a oscilacao anual tipica, zona com pelo menos 2 ha, saturacao a partir de 95%.
(function(){
const RULE={minPP:1,times:2,minKm2:.02,satPct:95,minUses:20,stepPct:60,v:'leitura_v03'};
const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[s.length>>1]:null};
function change(v,km2){const w=v.filter(x=>x!=null);if(w.length<4)return{s:'sem'};if(km2<RULE.minKm2)return{s:'pequena',d:w.at(-1)-w[0]};if(Math.min(w[0],w.at(-1))>=RULE.satPct)return{s:'saturada',d:w.at(-1)-w[0]};
 const df=w.slice(1).map((x,i)=>x-w[i]),d=w.at(-1)-w[0],noise=med(df.map(Math.abs)),m=(w.at(-1)+w.at(-2)-w[0]-w[1])/2;const big=Math.max(...df.map(x=>x*Math.sign(d))),flag=Math.abs(m)>=RULE.minPP&&Math.abs(m)>RULE.times*noise&&m*d>0;return{s:!flag?'oscila':big>=RULE.stepPct/100*Math.abs(d)?'salto':m>0?'sobe':'desce',d,m,noise}}
const TXT={sobe:'rise beyond yearly fluctuation, to be confirmed on imagery',desce:'fall to be confirmed, usually a classification effect',salto:'one-year jump, check imagery: works or a classification change',oscila:'within yearly fluctuation',saturada:'already almost fully built up, the series cannot show works or densification',pequena:'zone too small to read',sem:'not enough data'};
// Mudanca nos usos face ao grupo de controlo
function uses(h,k){const a=h[0].c[k],b=h.at(-1).c[k];if(!a||!b)return{s:'sem'};const t=x=>x.restauracao+x.alojamento+x.comercio,u0=t(a),u1=t(b),c0=a.controlo,c1=b.controlo;if(u0<RULE.minUses||c0<5)return{s:'poucos',u0,u1,c0,c1};const ru=u1/u0-1,rc=c1/c0-1;return{s:ru>2*Math.max(rc,0)+.1?'usos':'mapeamento',u0,u1,c0,c1,ru,rc}}
const UTX={usos:'recorded uses grew more than the control group, to be confirmed',mapeamento:'inconclusive, cannot be told apart from more complete mapping',poucos:'too few records to read',sem:'no data'};
window.WWReading={RULE,change,TXT,uses,UTX};
})();
