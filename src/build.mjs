// Genera il sito statico in dist/. Nessuna dipendenza: node src/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {CFG} from './config.mjs';
import {ROOMS} from './rooms.mjs';
import {IMG,SIZES} from './images.mjs';
import {T} from './text.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'..'),dist=path.join(root,'dist');
const read=f=>fs.readFileSync(path.join(here,f),'utf8');
const DIM=JSON.parse(read('dims.json'));
const css=read('style.css').replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s*\n\s*/g,'');
const LANGS=['it','en','es'];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const li={it:1,en:2,es:3};

const urls={
 home:Object.fromEntries(LANGS.map(l=>[l,T[l].base])),
 rooms:Object.fromEntries(LANGS.map(l=>[l,`${T[l].base}${T[l].rooms}/`])),
 room:r=>Object.fromEntries(LANGS.map(l=>[l,`${T[l].base}${T[l].rooms}/${r.slug[l]}/`])),
};
const src=(id,w)=>`/img/${IMG[id][0]}-${w}.webp`;
const img=(id,l,sizes,{eager=false,cls=''}={})=>{const [w,h]=DIM[id];
 return `<img${cls?` class="${cls}"`:''} src="${src(id,960)}" srcset="${SIZES.map(s=>`${src(id,s)} ${Math.min(s,w)}w`).join(', ')}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(IMG[id][li[l]])}"${eager?' fetchpriority="high"':' loading="lazy" decoding="async"'}>`};
const typeOf=(r,t)=>t.type[r.type];
const bedOf=(r,t)=>t.bed[r.bed]+(r.bunk?t.and+t.bed.bunk:'');
const cap=s=>s[0].toUpperCase()+s.slice(1);
const wa=text=>`https://wa.me/${CFG.wa}?text=${encodeURIComponent(text)}`;
const ICON={wa:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.2 1.800 2.800 4.500 3.900 1.700.7 2.300.8 3.200.6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.300-.2-.500-.300Z"/></svg>'};

function form(l,{room=null,id='prenota'}={}){const t=T[l],f=t.form,max=room?room.max:8,def=2;
 return `<form class="bk" id="${id}" action="${CFG.engine}" method="get" data-err="${esc(f.err)}" data-n1="${f.nights[0]}" data-n2="${f.nights[1]}"${room?` data-room="${room.n}"`:''}>
<input type="hidden" name="codice" value="${CFG.engineCode}"><input type="hidden" name="lang" value="${t.engine}">${room?`<input type="hidden" name="room" value="${room.engine}">`:''}
<div class="fld"><label for="${id}-in">${f.in}</label><input id="${id}-in" name="checkin" type="date" required><span class="ph" aria-hidden="true">${f.date}</span></div>
<div class="fld"><label for="${id}-out">${f.out}</label><input id="${id}-out" name="checkout" type="date" required><span class="ph" aria-hidden="true">${f.date}</span></div>
<div class="fld pax"><label for="${id}-pax">${f.pax}</label><select id="${id}-pax" name="pax">${Array.from({length:max},(_,i)=>i+1).map(n=>`<option value="${n}"${n===def?' selected':''}>${f.g(n)}</option>`).join('')}</select></div>
<button class="btn" type="submit">${room?esc(t.r.book(room.n)):f.go}</button>
<p class="msg" role="status" aria-live="polite" data-d="${esc(room?t.r.note:f.note)}">${esc(room?t.r.note:f.note)}</p>
</form>`}

const langNav=(l,alt)=>`<div class="lang" role="navigation" aria-label="${T[l].lang}">${LANGS.map(x=>`<a href="${alt?alt[x]:urls.home[x]}" hreflang="${x}" lang="${x}"${x===l?' aria-current="true"':''} title="${T[x].name}"><abbr title="${T[x].name}">${x.toUpperCase()}</abbr></a>`).join('')}</div>`;

function header(l,alt,bookHref){const t=T[l],b=t.base,n=t.nav;
 return `<a class="skip" href="#main">${t.skip}</a><header><div class="wrap bar">
<a class="brand" href="${b}" aria-label="Domus Stefania, home"><img src="/img/domus-stefania-pittogramma-terra.webp" width="38" height="35" alt=""><span>DOMUS STEFANIA</span></a>
<nav id="nav" aria-label="Menu"><ul><li><a href="${urls.rooms[l]}">${n.rooms}</a></li><li><a href="${b}#posizione">${n.location}</a></li><li><a href="${b}#servizi">${n.services}</a></li><li><a href="${b}#recensioni">${n.reviews}</a></li><li><a href="${b}#contatti">${n.contact}</a></li></ul></nav>
${langNav(l,alt)}
<a class="btn hb" href="${bookHref}" data-ev="book_direct_click" data-pos="header">${t.book}</a>
<button class="mb" id="mb" aria-label="${t.menu}" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
</div></header>`}

function footer(l,bookHref,waText){const t=T[l],b=t.base;
 return `<footer><div class="wrap"><div class="cols">
<div><img src="/img/domus-stefania-pittogramma.webp" width="72" height="67" alt="" loading="lazy"><p class="fb">DOMUS STEFANIA</p><p>${t.foot.tag}</p></div>
<div><h2>${t.nav.rooms}</h2><ul>${ROOMS.map(r=>`<li><a href="${urls.room(r)[l]}">${t.room} ${r.n}, ${typeOf(r,t).toLowerCase()}</a></li>`).join('')}</ul></div>
<div><h2>${t.nav.contact}</h2><ul><li><a href="tel:${CFG.phone}" data-ev="phone_click" data-pos="footer">${CFG.phoneLabel}</a></li><li><a href="mailto:${CFG.email}" data-ev="email_click" data-pos="footer">${CFG.email}</a></li><li>Via Tunisi, 4 · 00192 Roma</li></ul></div>
<div><h2>${t.foot.follow}</h2><ul><li><a href="https://www.instagram.com/domusstefania">Instagram</a></li><li><a href="https://www.facebook.com/share/1ADHkLyDA2/">Facebook</a></li></ul></div>
</div><div class="legal"><span>Domus Stefania Srl · P. IVA 17686701008 · CIR 058091-AFF-06869 · CIN IT058091B4QE2SZDKE</span><span><a href="${b}#condizioni">${t.foot.cond}</a> · <a href="/privacy-e-cookies" hreflang="it">${t.foot.priv}</a>${CFG.ga4?` · <button type="button" id="ckOpen">${t.ck.m}</button>`:''}</span></div></div></footer>
<div class="mbar"><a class="btn" href="${bookHref}" data-ev="book_direct_click" data-pos="mobile_bar">${t.book}</a><a class="wa" href="${wa(waText)}" data-ev="whatsapp_click" data-pos="mobile_bar" data-wa="${esc(waText)}" aria-label="${t.c.wa}">${ICON.wa}</a></div>
${CFG.ga4?`<div class="ck" id="ck" role="region" aria-label="Cookie" hidden><p>${t.ck.t} <a href="/privacy-e-cookies">${t.ck.p}</a></p><div><button type="button" class="btn ghost" data-ck="0">${t.ck.n}</button><button type="button" class="btn" data-ck="1">${t.ck.y}</button></div></div>`:''}`}

const pages=[];
function page({l,url,alt,title,desc,body,ld,ogImg='/img/domus-stefania-guest-house-vatican-museums.jpg',preload,book='#prenota',waText,noindex}){const t=T[l];
 const alts=alt?LANGS.map(x=>`<link rel="alternate" hreflang="${x}" href="${CFG.site}${alt[x]}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${CFG.site}${alt.en}">`:'';
 const html=`<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
${noindex?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${CFG.site}${url}">`}${alts}
<meta property="og:type" content="website"><meta property="og:site_name" content="Domus Stefania"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${CFG.site}${url}"><meta property="og:image" content="${CFG.site}${ogImg}"><meta property="og:locale" content="${t.locale}">${LANGS.filter(x=>x!==l).map(x=>`<meta property="og:locale:alternate" content="${T[x].locale}">`).join('')}<meta name="twitter:card" content="summary_large_image">
<meta name="google-site-verification" content="${CFG.gsc}"><meta name="theme-color" content="#efecde"><meta name="format-detection" content="telephone=no">
<link rel="icon" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/dunbar-bold.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin>
${preload||''}<style>${css}</style>${ld?`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>`:''}</head>
<body${CFG.ga4?` data-ga="${CFG.ga4}"`:''}>${header(l,alt,book)}<main id="main">${body}</main>${footer(l,book,waText||t.wa)}<script src="/app.js" defer></script></body></html>`;
 const f=url.endsWith('/')?path.join(dist,url,'index.html'):path.join(dist,url+'.html');
 fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html);
 if(!noindex)pages.push({url,alt});
}
const pre=(id,sizes)=>`<link rel="preload" as="image" type="image/webp" fetchpriority="high" imagesrcset="${SIZES.map(s=>`${src(id,s)} ${s}w`).join(', ')}" imagesizes="${sizes}">`;

const ORG=CFG.site+'/#lodging';
const roomLd=(r,l)=>{const t=T[l];return {'@type':'HotelRoom','@id':CFG.site+urls.room(r)[l]+'#room',name:`${t.room} ${r.n}, ${typeOf(r,t).toLowerCase()}`,url:CFG.site+urls.room(r)[l],description:r.lead[l],image:r.img.slice(0,4).map(i=>CFG.site+src(i,1600)),
 floorSize:{'@type':'QuantitativeValue',value:r.sqm,unitCode:'MTK'},occupancy:{'@type':'QuantitativeValue',maxValue:r.max,unitCode:'C62'},
 bed:[{'@type':'BedDetails',numberOfBeds:1,typeOfBed:r.bed==='king'?'King':'Queen'},...(r.bunk?[{'@type':'BedDetails',numberOfBeds:1,typeOfBed:'Bunk bed'}]:[])],
 amenityFeature:[...t.am.slice(0,9),r.extra[l]].map(a=>({'@type':'LocationFeatureSpecification',name:a,value:true}))}};
const lodging=l=>({'@type':'BedAndBreakfast','@id':ORG,name:'Domus Stefania',alternateName:'Vatican Domus Stefania Guest House',description:T[l].desc,url:CFG.site+T[l].base,telephone:CFG.phone,email:CFG.email,
 image:['83cd1f','9cd639','e281fa','4fcc96'].map(i=>CFG.site+src(i,1600)),logo:CFG.site+'/img/domus-stefania-logo.png',
 address:{'@type':'PostalAddress',streetAddress:'Via Tunisi 4',postalCode:'00192',addressLocality:'Roma',addressRegion:'RM',addressCountry:'IT'},geo:{'@type':'GeoCoordinates',latitude:CFG.lat,longitude:CFG.lng},hasMap:CFG.google,
 checkinTime:'15:00',checkoutTime:'10:00',numberOfRooms:5,petsAllowed:false,smokingAllowed:false,currenciesAccepted:'EUR',availableLanguage:['it','en','es'],
 identifier:{'@type':'PropertyValue',propertyID:'CIN',value:'IT058091B4QE2SZDKE'},legalName:'Domus Stefania Srl',vatID:'IT17686701008',
 sameAs:['https://www.instagram.com/domusstefania',CFG.booking],amenityFeature:T[l].am.map(a=>({'@type':'LocationFeatureSpecification',name:a,value:true})),
 potentialAction:{'@type':'ReserveAction',target:{'@type':'EntryPoint',urlTemplate:`${CFG.engine}?codice=${CFG.engineCode}&lang=${T[l].engine}`,actionPlatform:['http://schema.org/DesktopWebPlatform','http://schema.org/MobileWebPlatform']},result:{'@type':'LodgingReservation'}}});
const crumbs=(l,items)=>({'@type':'BreadcrumbList',itemListElement:items.map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:CFG.site+u}))});

const card=(r,l,sizes)=>{const t=T[l];return `<a class="room" href="${urls.room(r)[l]}"><div class="ph4">${img(r.img[0],l,sizes)}</div><div class="bd"><p class="tone"><i style="background:${r.color}"></i>${r.tone[l]}</p><h3>${t.room} ${r.n}, ${typeOf(r,t).toLowerCase()}</h3><p class="mt">${r.sqm} m² · ${t.upto(r.max)}</p><p class="mt">${cap(bedOf(r,t))}</p><span class="more">${t.see}</span></div></a>`};
const dist4=t=>`<ul class="dist">${t.dist.map(([p,m,d])=>`<li><b>${m}</b><span>${p}<small>${d}</small></span></li>`).join('')}</ul>`;
const mapBox=t=>`<div class="map" id="map" data-src="https://www.google.com/maps?q=${encodeURIComponent('Domus Stefania Vatican Guest House, Via Tunisi 4, Roma')}&amp;z=16&amp;output=embed" data-title="${esc(t.mapT)}">${MAPIMG}<div class="mapc"><button type="button" class="btn" id="mapBtn">${t.map}</button><a class="btn light" href="${CFG.google}" target="_blank" rel="noopener" data-ev="map_click">${t.mapO}</a><p>${t.mapN}</p></div></div>`;
let MAPIMG='';
const dec=(n,l)=>l==='en'?String(n):String(n).replace('.',',');

fs.rmSync(dist,{recursive:true,force:true});fs.cpSync(path.join(root,'static'),dist,{recursive:true});fs.copyFileSync(path.join(here,'app.js'),path.join(dist,'app.js'));

for(const l of LANGS){const t=T[l],b=t.base,S=CFG.scores;
 MAPIMG=img('a84a98',l,'(max-width:900px) 100vw, 50vw');
 const hs='(max-width:800px) 100vw, 62vw';
 page({l,url:b,alt:urls.home,title:t.title,desc:t.desc,preload:pre('83cd1f',hs),ld:{'@context':'https://schema.org','@graph':[{...lodging(l),containsPlace:ROOMS.map(r=>({'@id':CFG.site+urls.room(r)[l]+'#room','@type':'HotelRoom',name:`${t.room} ${r.n}`,url:CFG.site+urls.room(r)[l]}))},{'@type':'WebSite','@id':CFG.site+'/#website',url:CFG.site+'/',name:'Domus Stefania',inLanguage:LANGS,publisher:{'@id':ORG}}]},
 body:`<div class="wrap"><div class="hero"><div class="tile main">${img('83cd1f',l,hs,{eager:true})}<div class="copy"><h1>${esc(t.h1)}</h1><p>${t.sub}</p></div></div>
<a class="tile side" href="${urls.room(ROOMS[4])[l]}">${img('e281fa',l,'(max-width:800px) 50vw, 36vw')}<span class="tag">${t.cap3}</span></a><a class="tile side" href="#posizione">${img('be0c2a',l,'(max-width:800px) 50vw, 36vw')}<span class="tag">${t.cap2}</span></a></div></div>
<div class="book">${form(l)}<p class="alt">${t.form.alt} <a href="${wa(t.wa)}" data-ev="whatsapp_click" data-pos="booking" data-wa="${esc(t.wa)}">WhatsApp</a> · <a href="tel:${CFG.phone}" data-ev="phone_click" data-pos="booking">${CFG.phoneLabel}</a></p></div>
<section class="tight"><div class="wrap"><h2>${t.why.h}</h2><ul class="why">${t.why.items.map(([h,p])=>`<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul></div></section>
<section id="camere"><div class="wrap"><div class="head"><h2>${t.roomsH}</h2><p>${t.roomsP}</p></div><div class="rooms">${ROOMS.map(r=>card(r,l,'(max-width:600px) 100vw, (max-width:900px) 50vw, 40vw')).join('')}</div><p class="after"><a class="btn ghost" href="${urls.rooms[l]}">${t.compare}</a></p></div></section>
<section id="posizione"><div class="wrap"><div class="head"><h2>${t.locH}</h2><p>${t.locP}</p></div><div class="loc"><div class="pan">${dist4(t)}<p class="fine">${t.distN}</p></div>${mapBox(t)}</div>
<div class="arr"><h3>${t.arrH}</h3><div>${t.arr.map(([h,p],i)=>`<details${i===0?' open':''}><summary>${h}</summary><p>${p}</p></details>`).join('')}<p class="fine">${t.arrN}</p></div></div></div></section>
<section id="servizi"><div class="wrap"><div class="head"><h2>${t.svcH}</h2><p>${t.svcP}</p></div><div class="svc">${[['1bd286',CFG.transfer,'transfer_click'],['d6487e',CFG.tours,'tour_click'],['06370e',wa(t.svc[2][2]+' · Domus Stefania'),'whatsapp_click']].map(([i,u,e],k)=>`<article class="card"><div class="ph3">${img(i,l,'(max-width:900px) 100vw, 33vw')}</div><div class="bd"><h3>${t.svc[k][0]}</h3><p>${t.svc[k][1]}</p><a class="btn ghost" href="${u}" data-ev="${e}" data-pos="services" target="_blank" rel="noopener">${t.svc[k][2]}</a></div></article>`).join('')}</div></div></section>
<section id="recensioni"><div class="wrap"><div class="head"><h2>${t.revH}</h2><p>${t.revP}</p></div><div class="revs">
<div class="rate"><p class="sc"><b>${dec(S.booking,l)}</b>/10</p><p>${t.rev.b}, ${t.rev.bc(S.bookingCount)}</p><a href="${CFG.booking}#tab-reviews" target="_blank" rel="noopener" data-ev="reviews_click" data-pos="booking">${t.rev.readB}</a></div>
<div class="rate g"><p class="sc"><b>${dec(S.google,l)}</b>/5</p><p>${t.rev.g}, ${t.rev.bc(S.googleCount)}</p><a href="${CFG.google}" target="_blank" rel="noopener" data-ev="reviews_click" data-pos="google">${t.rev.readG}</a></div>
<div class="pan"><h3>${t.rev.tH}</h3><ul class="dots">${t.rev.t.map(x=>`<li>${x}</li>`).join('')}</ul><dl class="cats">${Object.entries(t.rev.cats).map(([k,v])=>`<div><dt>${v}</dt><dd>${dec(S[k],l)}</dd></div>`).join('')}</dl></div></div></div></section>
<section id="condizioni"><div class="wrap"><h2>${t.condH}</h2><ul class="why c">${t.cond.map(([h,p])=>`<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul></div></section>
<section id="storia"><div class="wrap"><div class="story"><div class="ph4">${img('4fcc96',l,'(max-width:900px) 100vw, 50vw')}</div><div class="pan"><h2>${t.storyH}</h2>${t.story.map(p=>`<p>${p}</p>`).join('')}<p class="sig">Paolo${t.and}Francesca</p></div></div></div></section>
<section id="contatti"><div class="wrap contact"><div class="cta">${img('c21d8b',l,'(max-width:900px) 100vw, 55vw')}<div class="in"><h2>${t.ctaH}</h2><p>${t.ctaP}</p><a class="btn light" href="#prenota" data-ev="book_direct_click" data-pos="contact">${t.book}</a></div></div>
<div class="info"><a class="wa" href="${wa(t.wa)}" data-ev="whatsapp_click" data-pos="contact" data-wa="${esc(t.wa)}"><small>${t.c.wa}</small><strong>${CFG.phoneLabel}</strong></a><a href="tel:${CFG.phone}" data-ev="phone_click" data-pos="contact"><small>${t.c.tel}</small><strong>${CFG.phoneLabel}</strong></a><a href="mailto:${CFG.email}" data-ev="email_click" data-pos="contact"><small>${t.c.mail}</small><strong>${CFG.email}</strong></a><a href="${CFG.google}" target="_blank" rel="noopener" data-ev="map_click"><small>${t.c.addr}</small><strong>Via Tunisi, 4 · 00192 Roma</strong></a></div></div></section>`});

 // confronto camere
 page({l,url:urls.rooms[l],alt:urls.rooms,title:t.rp.title,desc:t.rp.desc,ld:{'@context':'https://schema.org','@graph':[crumbs(l,[[t.home,b],[t.nav.rooms,urls.rooms[l]]]),{'@type':'ItemList',itemListElement:ROOMS.map((r,i)=>({'@type':'ListItem',position:i+1,url:CFG.site+urls.room(r)[l],name:`${t.room} ${r.n}`}))}]},
 body:`<div class="wrap top"><h1>${t.rp.h1}</h1><p class="lede">${t.rp.p}</p>${form(l)}<p class="alt">${t.form.more}</p></div>
<section class="tight"><div class="wrap"><ul class="why three">${t.rp.g.map(([a,h,p])=>`<li><p class="for">${a}</p><h2>${h}</h2><p>${p}</p></li>`).join('')}</ul></div></section>
<section class="tight"><div class="wrap"><div class="rooms">${ROOMS.map(r=>card(r,l,'(max-width:600px) 100vw, (max-width:900px) 50vw, 40vw')).join('')}</div></div></section>
<section><div class="wrap"><h2>${t.rp.tab}</h2><div class="tbl" tabindex="0" role="region" aria-label="${t.rp.tab}"><table><thead><tr>${t.rp.th.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${ROOMS.map(r=>`<tr><th scope="row"><a href="${urls.room(r)[l]}">${t.room} ${r.n}</a></th><td>${typeOf(r,t)}</td><td>${r.sqm} m²</td><td>${r.max}</td><td>${cap(bedOf(r,t))}</td><td>${r.extra[l]}</td></tr>`).join('')}</tbody></table></div>
<div class="pan big"><h2>${t.rp.big}</h2><p>${t.rp.bigP}</p><p><a class="btn" href="#prenota" data-ev="book_direct_click" data-pos="rooms_big">${t.book}</a></p></div></div></section>`});

 for(const r of ROOMS){const ty=typeOf(r,t),alt=urls.room(r),wt=t.waRoom(r.n),gs='(max-width:800px) 88vw, 60vw';
  page({l,url:alt[l],alt,title:t.r.title(r,ty),desc:t.r.desc(r,ty,bedOf(r,t)),ogImg:`/img/${IMG[r.img[0]][0]}-1600.webp`,preload:pre(r.img[0],gs),waText:wt,
  ld:{'@context':'https://schema.org','@graph':[{...roomLd(r,l),containedInPlace:{'@type':'BedAndBreakfast','@id':ORG,name:'Domus Stefania',telephone:CFG.phone,image:CFG.site+src('83cd1f',1600),address:{'@type':'PostalAddress',streetAddress:'Via Tunisi 4',postalCode:'00192',addressLocality:'Roma',addressCountry:'IT'}}},crumbs(l,[[t.home,b],[t.nav.rooms,urls.rooms[l]],[`${t.room} ${r.n}`,alt[l]]])]},
  body:`<div class="wrap top"><nav class="crumb" aria-label="Breadcrumb"><a href="${b}">${t.home}</a> / <a href="${urls.rooms[l]}">${t.nav.rooms}</a> / <span aria-current="page">${t.room} ${r.n}</span></nav><h1 class="rh">${t.room} ${r.n}<span>${ty}, ${r.tone[l].toLowerCase()}</span></h1>
<div class="gal" role="region" aria-label="${t.r.photos}" tabindex="0">${r.img.map((i,k)=>`<figure>${img(i,l,k?'(max-width:800px) 88vw, 30vw':gs,{eager:k===0})}</figure>`).join('')}</div>
<div class="rm"><div><p class="lede">${r.lead[l]}</p>
<dl class="spec"><div><dt>${t.r.size}</dt><dd>${r.sqm} m²</dd></div><div><dt>${t.r.guests}</dt><dd>${t.upto(r.max)}</dd></div><div><dt>${t.r.beds}</dt><dd>${cap(bedOf(r,t))}</dd></div><div><dt>${t.r.plus}</dt><dd>${r.extra[l]}</dd></div></dl>
<p>${t.r.fit[r.type==='double'?'double':'quad']}${r.link?' '+t.r.link(r.link):''} <a href="${urls.rooms[l]}">${t.compare}</a></p>
<h2>${t.r.am}</h2><ul class="dots two">${t.am.map(a=>`<li>${a}</li>`).join('')}</ul>
<h2>${t.r.near}</h2><p>${t.r.nearP} <a href="${b}#posizione">${t.arrH}</a></p>
<h2>${t.condH}</h2><dl class="cl">${t.cond.map(([h,p])=>`<div><dt>${h}</dt><dd>${p}</dd></div>`).join('')}</dl></div>
<aside><div class="stick">${form(l,{room:r})}<p class="alt"><a href="${wa(wt)}" data-ev="whatsapp_click" data-pos="room" data-wa="${esc(wt)}">${t.c.wa}</a></p></div></aside></div></div>
<section><div class="wrap"><h2>${t.r.other}</h2><div class="rooms four">${ROOMS.filter(x=>x!==r).map(x=>card(x,l,'(max-width:600px) 100vw, (max-width:900px) 50vw, 25vw')).join('')}</div></div></section>`});
 }
}
// privacy (testo legale del cliente, invariato) e 404
page({l:'it',url:'/privacy-e-cookies',title:'Privacy & Cookies | Domus Stefania',desc:'Privacy & Cookies Policy di Domus Stefania, guest house a Roma.',book:'/#prenota',body:`<div class="wrap top"><article class="doc">${read('privacy.html')}</article></div>`});
page({l:'en',url:'/404',title:'404 | Domus Stefania',desc:'404',noindex:true,book:'/en/#prenota',body:`<div class="wrap top nf">${LANGS.map(l=>`<div lang="${l}"><h1>${T[l].e404[0]}</h1><p>${T[l].e404[1]}</p><a class="btn" href="${T[l].base}">${T[l].e404[2]}</a></div>`).join('')}</div>`});

// sitemap, robots, redirect dai vecchi indirizzi Wix
fs.writeFileSync(path.join(dist,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.map(p=>`<url><loc>${CFG.site}${p.url}</loc>${p.alt?LANGS.map(x=>`<xhtml:link rel="alternate" hreflang="${x}" href="${CFG.site}${p.alt[x]}"/>`).join('')+`<xhtml:link rel="alternate" hreflang="x-default" href="${CFG.site}${p.alt.en}"/>`:''}</url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(dist,'robots.txt'),`User-agent: *\nAllow: /\n\nSitemap: ${CFG.site}/sitemap.xml\n`);
const red=[];
for(const [p,l] of [['','it'],['/en','en']]){const b=T[l].base;
 ROOMS.forEach(r=>red.push([`${p}/camera-${r.old}`,urls.room(r)[l]]));
 red.push([`${p}/servizi`,b+'#servizi'],[`${p}/scoprici`,b+'#storia'],[`${p}/contatti`,b+'#prenota'],[`${p}/termini-condizioni`,b+'#condizioni'],[`${p}/blog/*`,b],[`${p}/blog`,b],[`${p}/post/*`,b+'#posizione']);}
red.push(['/en/camere',urls.rooms.en],['/en/privacy-e-cookies','/privacy-e-cookies'],['/pages-sitemap.xml','/sitemap.xml'],['/en_us-sitemap.xml','/sitemap.xml']);
fs.writeFileSync(path.join(dist,'_redirects'),red.map(([a,z])=>`${a} ${z} 301`).join('\n')+'\n');
console.log(pages.length+' pagine, '+red.length+' redirect');
