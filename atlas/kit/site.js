// where&why · camada do atlas publicado no site: seta para voltar e, em telemovel, mapa inteiro com painel que sobe. O motor do atlas nao muda.
(function(){const $=s=>document.querySelector(s),side=$('#side'),brand=$('#brand'),map=window.WW_MAP,mq=matchMedia('(max-width:800px)');
// Voltar: a pagina de onde se veio, se for do site; senao, a pagina Heritage.
const back=Object.assign(document.createElement('a'),{id:'back',title:'Back'});let from='';try{const r=new URL(document.referrer);if(r.origin===location.origin&&r.pathname!==location.pathname)from=r.href}catch{}
back.href=from||'../heritage.html#atlas';back.setAttribute('aria-label','Back to the previous page');back.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
back.onclick=e=>{if(from&&history.length>1&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();history.back()}};brand.prepend(back);
// Painel: peek (so o titulo), half e full
const grab=Object.assign(document.createElement('button'),{id:'grab',type:'button',innerHTML:'<i></i><b></b><span></span>'});side.prepend(grab);
const key=Object.assign(document.createElement('button'),{id:'key',type:'button',textContent:'Key'});key.setAttribute('aria-expanded','false');document.body.append(key);const legend=$('#legend');key.onclick=()=>key.setAttribute('aria-expanded',legend.classList.toggle('open'));
let st='peek';const H=()=>innerHeight,px=s=>s==='full'?H()-64:s==='half'?Math.round(Math.max(H()*.48,Math.min(240,H()-64))):96;
const size=h=>document.body.style.setProperty('--sh',h+'px'),go=s=>{st=s;side.dataset.s=s;size(px(s));grab.setAttribute('aria-expanded',s!=='peek');grab.setAttribute('aria-label',s==='peek'?'Open the panel: '+$('#grab b').textContent:'Close the panel');if(s==='peek')side.scrollTop=0;else if(mq.matches){const a=$('.maplibregl-ctrl-attrib');a?.classList.remove('maplibregl-compact-show');a?.removeAttribute('open')}};
const txt=(e,t)=>{if(e.textContent!==t)e.textContent=t},label=()=>{const on=!$('#site').hidden,h=$('#site h2');txt($('#grab b'),on&&h?h.textContent:$('#home h1').textContent);txt($('#grab span'),on?'See the reading':$('#cnt').textContent+' · Search or browse')};
let was=!$('#site').hidden;new MutationObserver(()=>{label();const on=!$('#site').hidden;if(on&&(!was||st!=='half')&&open!==$('#site h2')?.textContent)go('half');open=on?$('#site h2')?.textContent:'';was=on}).observe($('#site'),{attributes:true,childList:true});let open='';
new MutationObserver(label).observe($('#cnt'),{childList:true});
let d=null,moved=false;grab.onpointerdown=e=>{d={y:e.clientY,h:side.offsetHeight,t:performance.now()};moved=false;grab.setPointerCapture(e.pointerId)};
grab.onpointermove=e=>{if(!d)return;const k=d.y-e.clientY;if(!moved&&Math.abs(k)<6)return;moved=true;side.classList.add('drag');side.dataset.s='half';size(Math.max(96,Math.min(px('full'),d.h+k)))};
const end=e=>{if(!d)return;side.classList.remove('drag');if(moved){const h=side.offsetHeight,v=(d.y-e.clientY)/(performance.now()-d.t),p=h+v*180;go(['peek','half','full'].reduce((a,b)=>Math.abs(px(b)-p)<Math.abs(px(a)-p)?b:a))}d=null};grab.onpointerup=end;grab.onpointercancel=end;
grab.onclick=()=>{if(moved){moved=false;return}go(st==='peek'?'half':'peek')};
$('#q').addEventListener('focus',()=>{if(mq.matches)go('full')});
// O mapa enquadra na parte que fica a vista
if(map){const fit=map.fitBounds.bind(map),ease=map.easeTo.bind(map),vis=()=>{if(st==='full')go('half');return px(st)};
map.fitBounds=(b,o={},e)=>fit(b,mq.matches?{...o,padding:{top:70,left:34,right:34,bottom:Math.min(vis()+34,H()-150)}}:o,e);
map.easeTo=(o,e)=>ease(mq.matches&&o.center&&!o.offset&&!o.around&&!e?{...o,offset:[0,-vis()/2+27]}:o,e);
map.on('dragstart',()=>{if(mq.matches&&$('#site').hidden&&st!=='peek')go('peek')});
if(mq.matches&&!/sitio=/.test(location.hash))map.fitBounds([[-10,35.5],[31,61]],{duration:0})}
const lay=()=>{if(mq.matches)document.body.append(brand);else grab.after(brand);go(st)};mq.addEventListener('change',lay);addEventListener('resize',()=>{if(!d)size(px(st))});label();lay()})();
