(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lang=document.documentElement.lang,GA=document.body.dataset.ga;
/* menu */
const nav=$('#nav'),mb=$('#mb');
const close=()=>{nav.classList.remove('open');mb.setAttribute('aria-expanded','false')};
mb.addEventListener('click',()=>mb.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
/* analytics: parte solo con ID configurato e consenso dato */
let on=false;window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
const get=(s,k)=>{try{return s.getItem(k)}catch(e){return null}},set=(s,k,v)=>{try{s.setItem(k,v)}catch(e){}};
function start(){if(on||!GA)return;on=true;gtag('js',new Date());gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
 gtag('set','linker',{domains:['book.octorate.com'],decorate_forms:true});gtag('config',GA);
 const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.append(s)}
const ev=(n,p)=>{if(on)gtag('event',n,{site_language:lang,transport_type:'beacon',...p})};
const ck=$('#ck');
if(GA&&ck){const c=get(localStorage,'ds-consent');if(c==='1')start();else if(c!=='0')ck.hidden=false;
 ck.addEventListener('click',e=>{const b=e.target.closest('[data-ck]');if(!b)return;set(localStorage,'ds-consent',b.dataset.ck);ck.hidden=true;if(b.dataset.ck==='1')start();else if(on)location.reload()});
 $('#ckOpen')?.addEventListener('click',()=>{ck.hidden=false})}
/* prenotazione */
const z=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
const parse=v=>{const[a,b,c]=v.split('-').map(Number);return new Date(a,b-1,c)},add=(v,n)=>{const d=parse(v);d.setDate(d.getDate()+n);return iso(d)};
const today=iso(new Date()),fmt=v=>parse(v).toLocaleDateString(lang==='en'?'en-GB':lang,{day:'numeric',month:'short',year:'numeric'});
$$('form.bk').forEach(f=>{
 f.noValidate=true;
 const a=f.elements.checkin,b=f.elements.checkout,p=f.elements.pax,m=$('.msg',f);
 a.min=today;b.min=add(today,1);
 let s={};try{s=JSON.parse(get(sessionStorage,'ds-stay')||'{}')}catch(e){}
 if(s.in>=today&&s.out>s.in){a.value=s.in;b.value=s.out}
 if(s.pax&&[...p.options].some(o=>o.value===String(s.pax)))p.value=s.pax;
 const nights=()=>Math.round((parse(b.value)-parse(a.value))/864e5);
 function up(){
  if(a.value){b.min=add(a.value,1);if(b.value&&b.value<=a.value)b.value=add(a.value,2)}
  [a,b].forEach(i=>i.parentNode.classList.toggle('has',!!i.value));m.classList.remove('err');
  if(a.value&&b.value){const n=nights();m.textContent=n+' '+(n===1?f.dataset.n1:f.dataset.n2)+'. '+m.dataset.d}else m.textContent=m.dataset.d;
  set(sessionStorage,'ds-stay',JSON.stringify({in:a.value,out:b.value,pax:p.value}));
  $$('[data-wa]').forEach(w=>{const t=a.value&&b.value?w.dataset.wa+DATES(fmt(a.value),fmt(b.value),p.value):w.dataset.wa;w.href=w.href.split('?')[0]+'?text='+encodeURIComponent(t)});
 }
 a.addEventListener('change',()=>{up();if(a.value>=today&&!b.value)try{b.showPicker()}catch(e){b.focus()}});
 b.addEventListener('change',up);p.addEventListener('change',up);up();
 $$('.fld',f).forEach(x=>x.addEventListener('click',()=>{const i=$('input',x);if(i)try{i.showPicker()}catch(e){i.focus()}}));
 f.addEventListener('submit',e=>{
  const bad=!a.value||a.value<today?a:!b.value||b.value<=a.value?b:null;
  if(bad){e.preventDefault();m.textContent=f.dataset.err;m.classList.add('err');bad.focus();return}
  ev('begin_checkout',{room:f.dataset.room||'any',checkin:a.value,checkout:b.value,nights:nights(),guests:+p.value});
 });
});
function DATES(a,b,p){return({it:` Date: ${a} - ${b}, ospiti: ${p}.`,en:` Dates: ${a} - ${b}, guests: ${p}.`,es:` Fechas: ${a} - ${b}, huéspedes: ${p}.`})[lang]}
/* eventi sui clic */
document.addEventListener('click',e=>{const x=e.target.closest('[data-ev]');if(x)ev(x.dataset.ev,{position:x.dataset.pos||''})});
/* mappa a richiesta */
$('#mapBtn')?.addEventListener('click',()=>{const m=$('#map'),i=document.createElement('iframe');i.src=m.dataset.src;i.title=m.dataset.title;i.referrerPolicy='no-referrer-when-downgrade';i.allowFullscreen=true;m.replaceChildren(i);ev('map_open',{})});
})();
