(function(){
'use strict';
let D; const app=document.getElementById('app');
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const strip=s=>String(s||'').replace(/<[^>]+>/g,'');
const DCOLS=['GR-1','GR-2','MR','UV','NC','CC','WC-R','WC-M'];
let SECCH={}, DIST={}, NOTES=[];

fetch('data.json').then(r=>r.json()).then(d=>{D=d;
  for(const c of Object.values(D.ch)) for(const s of c.sections) SECCH[s.num]=c.num;
  D.districts.forEach(x=>DIST[x.id]=x);
  NOTES=D.notes||[];
  if(!NOTES.length){const a=$('#nav a[data-v=notes]'); if(a) a.remove();}
  addEventListener('hashchange',route); route();
}).catch(e=>{app.innerHTML='<p>Could not load the code data. This page must be opened from a web server.</p>';});

/* ---------- text helpers ---------- */
function xref(t){
  // Table 1220.02-1 · Section 1226.04(a)(1) · 1222.05. (a) · Chapter 1230
  return t.replace(/(Tables?|Figures?)\s+(12\d\d\.\d\d[‑-]\d+)|(Sections?\s+|§\s*)?\b(12[1-4]\d\.\d\d)(?:\.(?=\s?\())?(\s?(?:\((?:[a-z]|[A-Z]|\d{1,2})\))*)|Chapter\s+(12[1-4]\d)\b/g,(m,w,tn,pre,num,path,ch)=>{
    if(w){const k=w.replace(/s$/,'')+' '+tn.replace('‑','-');const s=D.tables[k];return s?`<a class="xr" href="#s/${s}">${m}</a>`:m;}
    if(num){ if(!SECCH[num]) return m; const p=(path||'').replace(/\s/g,''); return `<a class="xr" href="#s/${num}${p}">${pre||''}${num}${(path||'').replace(/^\s/,'')}</a>`;}
    if(ch) return D.ch[ch]?`<a class="xr" href="#c/${ch}">${m}</a>`:m;
    return m;});
}
function rich(t){ // apply xrefs outside existing tags/anchors
  const parts=String(t||'').split(/(<a [^>]*>.*?<\/a>|<[^>]+>)/); return parts.map(p=>p.startsWith('<')?p:xref(p)).join('');
}
function block(b,sid){
  if(b.k==='p'){
    if(!b.lv) return `<p class="p l0" style="${b.ind?'margin-left:'+(b.ind*36)+'px':''}"><span class="tx">${rich(b.t)}</span></p>`;
    return `<p class="p l${b.lv}" id="p-${sid}${b.path}"><span class="lab">${b.lab}</span><span class="tx">${rich(b.t)}</span></p>`;
  }
  if(b.k==='fig') return `<figure class="fig"><img src="${b.src}" alt="${esc(b.cap||'Illustration')}" loading="lazy" data-cap="${esc(b.cap||'')}">${b.cap?`<figcaption>${esc(b.cap)}</figcaption>`:''}</figure>`;
  if(b.k==='table') return table(b);
  return '';
}
function table(b){
  const rows=b.rows||[]; let head=0;
  // header rows: leading rows flagged h, else the first row
  while(head<rows.length&&rows[head].h) head++;
  if(!head) head=1;
  const tr=(r,th)=>'<tr>'+r.cells.map(c=>{const tag=th?'th':'td';return `<${tag}${c.cs>1?` colspan="${c.cs}"`:''}${c.rs>1?` rowspan="${c.rs}"`:''}${!th&&c.sh?' class="hd"':''}>${rich(c.t)}</${tag}>`}).join('')+'</tr>';
  return `<div class="tw"><table class="ct">${b.cap?`<caption>${esc(b.cap)}</caption>`:''}<thead>${rows.slice(0,head).map(r=>tr(r,true)).join('')}</thead><tbody>${rows.slice(head).map(r=>tr(r,false)).join('')}</tbody></table></div>`;
}
function setNav(v){document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));}
const chip=(d,txt)=>`<span class="chip" style="background:${d.color}">${esc(txt||d.code)}</span>`;
const colorOf=c=>{const id=c.startsWith('WC')?'wc':c.toLowerCase(); return DIST[id]?DIST[id].color:'#eee';};

/* ---------- views ---------- */
const TASKS=[
 ['Find the zoning of a property','#map','Zoning map'],
 ['See what can be built in my district','#districts','Districts'],
 ['Is a use allowed here?','#uses','Use table'],
 ['Add an accessory dwelling unit (ADU)','#s/1222.05(a)','§1222.05(a)'],
 ['Run a business from home','#s/1222.05(b)','§1222.05(b)'],
 ['Put up a fence','#s/1228.04','§1228.04'],
 ['Put up a sign','#c/1230','Chapter 1230'],
 ['Parking for a project','#c/1226','Chapter 1226'],
 ['Build on a vacant lot (infill)','#c/1231','Chapter 1231'],
 ['Ask for a variance','#s/1235.01','§1235.01'],
];
function home(){
  setNav('home');
  app.innerHTML=`<div class="hero"><div>
   <img class="herologo" src="uh-logo.png" alt="University Heights">
   <h1>The University Heights Zoning Code, made easy to use</h1>
   <p class="lede">The Planning Commission draft of the new zoning code, with the proposed zoning map. Start with what you want to do, look up a district, or read the full text — every section has its own link, and defined terms show their definitions.</p>
   <h3 style="margin-top:8px">What do you want to do?</h3>
   <ul class="tasks">${TASKS.map(t=>`<li><a href="${t[1]}"><b>${esc(t[0])}</b><small>${esc(t[2])}</small></a></li>`).join('')}</ul>
  </div><div>
   <a class="mapthumb" href="#map"><img src="map.jpg" alt="Proposed zoning map of University Heights"><span>Proposed Zoning Map, November 23, 2026 — open the map</span></a>
  </div></div>
  <div class="start">
   <a class="tile" href="#districts" style="--c:var(--pk)"><b>7 districts</b><span>Purpose, lot size, height and coverage for each</span></a>
   <a class="tile" href="#uses" style="--c:var(--pu)"><b>${D.uses.length} uses</b><span>Where each use is permitted, with parking ratios</span></a>
   <a class="tile" href="#code" style="--c:var(--y)"><b>${Object.keys(D.ch).length-1} chapters</b><span>The full text, Chapters 1210–1243</span></a>
   <a class="tile" href="#terms" style="--c:var(--g)"><b>${D.defs.length} definitions</b><span>Every defined term, with illustrations of housing types</span></a>
  </div>`;
}

let mapState={z:0,x:0,y:0};
function mapView(){
  setNav('map');
  app.innerHTML=`<div class="eyebrow">Section 1212.03</div><h1>Proposed zoning map</h1>
  <p class="lede" style="margin-bottom:16px">Drag to move and use + and − to zoom. Pick a district below to see its standards.</p>
  <div class="mapwrap" id="mw"><div class="mapctl"><button id="zi" aria-label="Zoom in">+</button><button id="zo" aria-label="Zoom out">−</button><button id="zr" aria-label="Fit map" style="font-size:12px">Fit</button></div><img id="mi" src="map.jpg" alt="University Heights proposed zoning map" draggable="false"></div>
  <div class="legend">${D.districts.map(d=>d.code==='WC'?[['WC-M','Warrensville Center Mixed Use','#ff7f3f'],['WC-R','Warrensville Center Residential','#c6fbb8']].map(x=>`<a href="#d/wc"><span class="chip" style="background:${x[2]}">${x[0]}</span>${x[1]}</a>`).join(''):`<a href="#d/${d.id}">${chip(d)}${esc(d.name)}</a>`).join('')}</div>
  <p class="muted" style="font-size:13px;margin-top:12px">Source: University Heights Proposed Zoning Map, November 23, 2026. The map legend labels the mixed-use subarea "WC-MU"; the code text calls it WC-M.</p>`;
  const mw=$('#mw'), img=$('#mi');
  const fit=()=>{const W=mw.clientWidth,H=mw.clientHeight;const z=Math.min(W/1650,H/1275);mapState={z,x:(W-1650*z)/2,y:(H-1275*z)/2};apply();};
  const apply=()=>{img.style.transform=`translate(${mapState.x}px,${mapState.y}px) scale(${mapState.z})`;};
  const zoom=(f,cx,cy)=>{const W=mw.clientWidth,H=mw.clientHeight;cx=cx==null?W/2:cx;cy=cy==null?H/2:cy;const nz=Math.max(0.2,Math.min(4,mapState.z*f));mapState.x=cx-(cx-mapState.x)*nz/mapState.z;mapState.y=cy-(cy-mapState.y)*nz/mapState.z;mapState.z=nz;apply();};
  img.complete?fit():img.onload=fit;
  $('#zi').onclick=()=>zoom(1.4);$('#zo').onclick=()=>zoom(1/1.4);$('#zr').onclick=fit;
  mw.addEventListener('wheel',e=>{e.preventDefault();const r=mw.getBoundingClientRect();zoom(e.deltaY<0?1.15:1/1.15,e.clientX-r.left,e.clientY-r.top);},{passive:false});
  let drag=null;
  mw.addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;drag=[e.clientX,e.clientY,mapState.x,mapState.y];mw.classList.add('drag');mw.setPointerCapture(e.pointerId);});
  mw.addEventListener('pointermove',e=>{if(!drag)return;mapState.x=drag[2]+e.clientX-drag[0];mapState.y=drag[3]+e.clientY-drag[1];apply();});
  mw.addEventListener('pointerup',()=>{drag=null;mw.classList.remove('drag');});
}

const FACTS=[['area','Min. lot area'],['width','Min. lot width'],['height','Max. height'],['imperv','Max. impervious'],['bcov','Max. building coverage']];
const short=v=>String(v||'—').replace(/,\s*except.*$/i,' (higher on parts of Cedar Rd.)').replace(/(\d)\s*$/, '$1');
function districts(){
  setNav('districts');
  const groups=[...new Set(D.districts.map(d=>d.group))];
  app.innerHTML=`<div class="eyebrow">Title Two · Chapters 1213–1219</div><h1>Zoning districts</h1>
  <p class="lede">University Heights is divided into seven zoning districts. Pick one to see its purpose, dimensional standards and the uses allowed there.</p>
  ${groups.map(g=>`<h2 style="margin-top:26px">${esc(g)}</h2><div class="dgrid">${D.districts.filter(d=>d.group===g).map(d=>`<a class="dcard" href="#d/${d.id}"><div class="img" style="background-image:url(${d.photos[0]||''})"></div><div class="tx"><div class="dhead">${chip(d)}<b>${esc(d.name)}</b></div><dl>${FACTS.slice(0,3).map(f=>`<dt>${f[1]}</dt><dd>${short(strip(d.facts[f[0]]).replace(/\s*\/\s*/,' / '))}</dd>`).join('')}</dl></div></a>`).join('')}</div>`).join('')}
  <hr class="rule"><p class="muted">How the former districts convert to the new ones is shown in <a class="xr" href="#s/1212.02">Table 1212.02-1</a>.</p>`;
}
function district(id){
  const d=DIST[id]; if(!d) return districts(); setNav('districts');
  const c=D.ch[d.ch]; const cols=d.code==='WC'?['WC-R','WC-M']:[d.code];
  const allowed=k=>D.uses.filter(u=>cols.some(cc=>u.v[cc]===k));
  const uli=list=>list.length?`<ul class="ulist">${list.map(u=>`<li>${cols.map(cc=>u.v[cc]?`<span class="ps ${u.v[cc]}" title="${cc}: ${u.v[cc]==='P'?'Permitted':'Special use'}">${u.v[cc]}</span>`:'<span class="ps" style="opacity:.2">–</span>').join('')}${esc(u.n)}</li>`).join('')}</ul>`:'<p class="muted">None.</p>';
  const P=allowed('P'),S=allowed('S').filter(u=>!P.includes(u));
  app.innerHTML=`<div class="crumb"><a href="#districts">Districts</a> / ${esc(d.name)}</div>
  <div class="dhead">${chip(d)}<div class="eyebrow" style="margin:0">Chapter ${d.ch}</div></div>
  <h1>${esc(d.name)} (${d.code}) District</h1>
  <p class="lede">${rich(d.purpose)}</p>
  ${d.photos.length?`<div class="photos">${d.photos.map(p=>`<img src="${p}" alt="Example of development in the ${esc(d.name)} district" data-cap="${esc(d.name)} district (illustrative)">`).join('')}</div>`:''}
  <div class="facts">${FACTS.map(f=>`<div><small>${f[1]}</small><b>${strip(d.facts[f[0]]||'—').replace(/ \/ /g,'<br>')}</b></div>`).join('')}</div>
  ${d.code==='WC'?'<p class="muted" style="margin-top:-18px">Where two values are shown, the first is the WC-R subarea and the second the WC-M subarea.</p>':''}
  <div class="two"><div>
   <h2>Dimensional standards</h2>${c.sections.flatMap(s=>s.blocks.filter(b=>b.k==='table')).map(table).join('')}
   <p><a class="btn ghost" href="#c/${d.ch}">Read Chapter ${d.ch} in full</a></p>
  </div><div class="panel">
   <h2>Uses allowed</h2><p class="muted" style="font-size:14px;margin-top:0">From <a class="xr" href="#s/1220.02">Table 1220.02-1</a>. <span class="ps P">P</span>permitted <span class="ps S">S</span>special use permit${cols.length>1?' · columns: WC-R, WC-M':''}</p>
   <h3>Permitted (${P.length})</h3>${uli(P)}
   <h3>Special use permit (${S.length})</h3>${uli(S)}
   <p><a class="btn ghost" href="#uses/${d.id}">Open the use table for ${d.code}</a></p>
  </div></div>`;
}

let ust={q:'',d:''};
function uses(pre){
  setNav('uses'); if(pre!==undefined) ust.d=pre;
  const cols=ust.d?(ust.d==='wc'?['WC-R','WC-M']:[DIST[ust.d].code]):DCOLS;
  app.innerHTML=`<div class="eyebrow">Section 1220.02</div><h1>Uses by district</h1>
  <p class="lede" style="margin-bottom:18px">Table 1220.02-1, the comprehensive use table. <span class="ps P">P</span>permitted by right, <span class="ps S">S</span>special use permit from the Board of Zoning Appeals, blank = not allowed. Click a use for its definition.</p>
  <div class="ufilter"><input id="uq" type="search" placeholder="Filter uses, e.g. restaurant" value="${esc(ust.q)}"><div class="seg" id="useg"><button data-d="" class="${ust.d?'':'on'}">All districts</button>${D.districts.map(d=>`<button data-d="${d.id}" class="${ust.d===d.id?'on':''}">${d.code}</button>`).join('')}</div></div>
  <div id="utw"></div>`;
  const draw=()=>{
    const q=ust.q.toLowerCase(); let html='',lastc='',lasts='';
    const rows=D.uses.filter(u=>!q||u.n.toLowerCase().includes(q)||(u.sub||'').toLowerCase().includes(q));
    rows.forEach(u=>{
      if(u.cat!==lastc){html+=`<tr class="cat"><td colspan="${cols.length+4}">${esc(u.cat)}</td></tr>`;lastc=u.cat;lasts='';}
      if(u.sub&&u.sub!==lasts){html+=`<tr class="sub"><td colspan="${cols.length+4}">${esc(u.sub)}</td></tr>`;lasts=u.sub;}
      const any=cols.some(c=>u.v[c]);
      html+=`<tr><td><span class="un" data-use="${esc(u.n)}">${esc(u.n)}</span></td>${cols.map(c=>`<td class="c">${u.v[c]?`<span class="ps ${u.v[c]}">${u.v[c]}</span>`:''}</td>`).join('')}<td style="font-size:13px">${u.std?rich(u.std):''}</td><td style="font-size:13px">${esc(u.min)}</td><td style="font-size:13px">${esc(u.max)}</td></tr>`;
    });
    $('#utw').innerHTML=rows.length?`<table class="ut"><thead><tr><th>Use</th>${cols.map(c=>`<th class="c"><span class="chip" style="background:${colorOf(c)};min-width:0;padding:1px 5px;font-size:11px">${c}</span></th>`).join('')}<th>Use-specific standards</th><th>Parking min.</th><th>Parking max.</th></tr></thead><tbody>${html}</tbody></table>`:'<p class="muted">No uses match.</p>';
  };
  draw();
  $('#uq').oninput=e=>{ust.q=e.target.value;draw();};
  $('#useg').onclick=e=>{const b=e.target.closest('button');if(!b)return;location.hash=b.dataset.d?'#uses/'+b.dataset.d:'#uses';};
}

function codeIndex(){
  setNav('code');
  app.innerHTML=`<div class="eyebrow">Chapters 1210–1243</div><h1>The full zoning code</h1><p class="lede">Nine titles and an appendix. Pick a chapter to read it; every section and paragraph has its own link.</p>
  <div class="codegrid">${D.toc.map(t=>`<div class="panel"><div class="eyebrow">${esc(t.name)}</div><h3>${esc(t.title)}</h3>${t.ch.map(c=>`<a href="#c/${encodeURIComponent(c.num)}"><b>${esc(c.num)}</b><span>${esc(c.title)}</span></a>`).join('')}</div>`).join('')}</div>`;
}
function chapter(num,target){
  setNav('code'); const c=D.ch[num]; if(!c) return codeIndex();
  const flat=[];D.toc.forEach(t=>t.ch.forEach(x=>flat.push(x.num)));const i=flat.indexOf(num);
  app.innerHTML=`<div class="textwrap"><div class="toc" role="navigation" aria-label="Sections">
    <div class="tt">${esc(c.part)}</div>${c.sections.map(s=>`<a href="#s/${s.num}" data-s="${s.num}"><b>${s.num.slice(5)||''}</b>${esc(s.title)}</a>`).join('')}
    <div class="tt" style="margin-top:18px">Other chapters</div>${i>0?`<a href="#c/${encodeURIComponent(flat[i-1])}">← ${esc(flat[i-1])}</a>`:''}${i<flat.length-1?`<a href="#c/${encodeURIComponent(flat[i+1])}">${esc(flat[i+1])} →</a>`:''}<a href="#code">All chapters</a></div>
   <div><div class="crumb"><a href="#code">Full code</a> / ${esc(c.part)}</div>
   <div class="eyebrow">${/^\d/.test(c.num)?'Chapter '+c.num:esc(c.num)}</div><h1>${esc(c.title)}</h1>
   ${c.sections.map(s=>`<section class="sec" id="sec-${s.num}"><h2>${/^\d/.test(s.num)?`<span class="n">§${s.num}</span>`:''}${esc(s.title)}</h2>${s.blocks.map(b=>block(b,s.num)).join('')}</section>`).join('')}
   <div style="display:flex;justify-content:space-between;margin-top:10px">${i>0?`<a class="btn ghost" href="#c/${encodeURIComponent(flat[i-1])}">← Chapter ${esc(flat[i-1])}</a>`:'<span></span>'}${i<flat.length-1?`<a class="btn" href="#c/${encodeURIComponent(flat[i+1])}">Chapter ${esc(flat[i+1])} →</a>`:''}</div>
  </div></div>`;
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting) app.querySelectorAll('.toc a[data-s]').forEach(a=>a.classList.toggle('on',a.dataset.s===e.target.id.slice(4)));}),{rootMargin:'-110px 0px -70% 0px'});
  app.querySelectorAll('.sec').forEach(s=>io.observe(s));
  if(target){ requestAnimationFrame(()=>{ let el=document.getElementById('p-'+target)||null; let t=target;
      while(!el&&t.includes('(')){t=t.replace(/\([^)]*\)$/,'');el=document.getElementById('p-'+t);}
      if(!el) el=document.getElementById('sec-'+target.slice(0,7));
      if(el){const go=()=>el.scrollIntoView({block:el.classList.contains('p')?'center':'start'});go(); setTimeout(go,450); setTimeout(go,1100); if(el.classList.contains('p')) el.classList.add('flash');} }); }
  else scrollTo(0,0);
}

function terms(focus){
  setNav('terms');
  const gen=D.defs.map((x,i)=>[x,i]).filter(([x])=>!x.cat), land=D.defs.map((x,i)=>[x,i]).filter(([x])=>x.cat);
  const letters=[...new Set(gen.map(([x])=>x.n[0].toUpperCase()))];
  const item=([x,i])=>`<div id="term-${i}"><dt>${esc(x.n)}${x.sub?`<span class="tag">${esc(x.sub)}</span>`:''}</dt><dd>${rich(x.t)}${(x.fig||[]).map(f=>`<img src="${f}" alt="Illustration of ${esc(x.n)}" loading="lazy" data-cap="${esc(x.n)}">`).join('')}</dd></div>`;
  app.innerHTML=`<div class="eyebrow">Chapter 1243</div><h1>Definitions</h1><p class="lede">Every term defined in the code. Defined terms are linked throughout the text — hover or tap a dotted term to see its definition.</p>
  <div class="az">${letters.map(l=>`<a href="#terms" data-l="${l}">${l}</a>`).join('')}<a href="#terms" data-l="land" style="width:auto;padding:0 10px">Land uses</a></div>
  <h2 id="lt-gen">General definitions <span class="muted" style="font-weight:500;font-size:15px">§1243.01</span></h2>
  <dl class="terms">${gen.map(item).join('')}</dl>
  <h2 id="lt-land">Land use definitions <span class="muted" style="font-weight:500;font-size:15px">§1243.02</span></h2>
  ${[...new Set(land.map(([x])=>x.cat))].map(cat=>`<h3 style="margin:18px 0 8px">${esc(cat)}</h3><dl class="terms">${land.filter(([x])=>x.cat===cat).map(item).join('')}</dl>`).join('')}`;
  app.querySelectorAll('.az a').forEach(a=>a.onclick=e=>{e.preventDefault();const l=a.dataset.l;const el=l==='land'?$('#lt-land'):[...app.querySelectorAll('dl.terms>div')].find(d=>!d.closest('dl').previousElementSibling.textContent.match(/^(Residential|Commercial|Institutional|Mixed|Recreational)/)&&d.querySelector('dt').textContent.trim().toUpperCase().startsWith(l));if(el) el.scrollIntoView({block:'start'});});
  if(focus!=null){const el=$('#term-'+focus); if(el) requestAnimationFrame(()=>{el.scrollIntoView({block:'center'});el.classList.add('flash');});} else scrollTo(0,0);
}

function notes(){
  setNav('notes');
  app.innerHTML=`<div class="eyebrow">For staff and the consultant team</div><h1>Review notes</h1><p class="lede">Items found while converting the November 2026 Planning Commission Draft and the November 23 zoning map into this digital edition. None change the text shown here.</p>
  <table class="notes"><thead><tr><th>Where</th><th>Type</th><th>Note</th></tr></thead><tbody>${NOTES.map(n=>`<tr><td>${rich(esc(n[0]))}</td><td>${esc(n[1])}</td><td>${rich(esc(n[2]))}</td></tr>`).join('')}</tbody></table>`;
}

function search(q){
  setNav('');
  const words=q.toLowerCase().split(/\s+/).filter(Boolean); const hits=[];
  const match=s=>{s=s.toLowerCase();return words.every(w=>s.includes(w));};
  D.districts.forEach(d=>{if(match(d.code+' '+d.name)) hits.push({h:'#d/'+d.id,k:'District',t:d.name+' ('+d.code+')',w:3});});
  D.uses.forEach(u=>{if(match(u.n)) hits.push({h:'#uses',k:'Use',t:u.n+' — '+DCOLS.filter(c=>u.v[c]).map(c=>c+': '+u.v[c]).join(', '),w:2});});
  D.defs.forEach((x,i)=>{if(match(x.n)) hits.push({h:'#t/'+i,k:'Definition',t:x.n+'. '+strip(x.t),w:2});});
  for(const c of Object.values(D.ch)) for(const s of c.sections){
    if(match(s.title)) hits.push({h:'#s/'+s.num,k:'§'+s.num,t:s.title,w:2});
    s.blocks.forEach(b=>{const t=b.k==='p'?strip(b.t):b.k==='table'?(b.cap||'')+' '+b.rows.map(r=>r.cells.map(x=>strip(x.t)).join(' ')).join(' '):'';
      if(t&&match(t)) hits.push({h:'#s/'+s.num+(b.path||''),k:'§'+s.num+(b.path||'')+(b.k==='table'?' · table':''),t,w:1});});
  }
  hits.sort((a,b)=>b.w-a.w);
  const hl=s=>{const lo=s.toLowerCase();const m=lo.indexOf(words[0]);const st=Math.max(0,m-80);let out=esc(s.slice(st,st+260));words.forEach(w=>{out=out.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>');});return (st?'…':'')+out+(s.length>st+260?'…':'');};
  app.innerHTML=`<div class="eyebrow">Search</div><h1>“${esc(q)}”</h1><p class="muted">${hits.length} result${hits.length===1?'':'s'}${hits.length>100?' · showing the first 100':''}</p>${hits.slice(0,100).map(h=>`<a class="sr" href="${h.h}"><small>${esc(h.k)}</small><div>${hl(h.t)}</div></a>`).join('')}`;
}

/* ---------- router ---------- */
function route(){
  const h=decodeURIComponent(location.hash.slice(1)||'home'); hidePop();
  const [v,a]=h.split(/\/(.*)/s);
  if(v==='map') mapView();
  else if(v==='districts') districts();
  else if(v==='d') district(a);
  else if(v==='uses') uses(a||'');
  else if(v==='code') codeIndex();
  else if(v==='c') chapter(a);
  else if(v==='s'){const num=a.slice(0,7);const ch=SECCH[num]||SECCH[a]||(a==='app-a'?'App. A':null); if(ch) return chapter(ch,a); codeIndex();}
  else if(v==='terms') terms();
  else if(v==='t') terms(+a);
  else if(v==='notes') notes();
  else if(v.startsWith('q=')) search(h.slice(2));
  else home();
  if(!['c','s','t'].includes(v)) scrollTo(0,0);
}
const qi=$('#q'); let qt;
qi.addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(()=>{const v=qi.value.trim(); if(v.length>1) location.hash='q='+encodeURIComponent(v);},300);});

/* ---------- popovers & lightbox ---------- */
let pop;
function hidePop(){if(pop){pop.remove();pop=null;}}
function showPop(el,i){
  hidePop(); const d=D.defs[i]; if(!d) return; pop=document.createElement('div'); pop.className='pop';
  const t=strip(d.t); pop.innerHTML=`<b class="h">${esc(d.n)}</b>${esc(t.length>420?t.slice(0,420)+'…':t)}<div style="margin-top:6px"><a href="#t/${i}">Open in definitions</a></div>`;
  document.body.appendChild(pop);
  const r=el.getBoundingClientRect(); const w=Math.min(380,innerWidth-20); let x=r.left+scrollX; if(x+w>innerWidth-10)x=innerWidth-10-w;
  pop.style.left=Math.max(10,x)+'px'; pop.style.top=(r.bottom+scrollY+8)+'px';
}
document.addEventListener('click',e=>{
  const t=e.target.closest('a.tm');
  if(t){e.preventDefault(); showPop(t,+t.dataset.t); return;}
  const u=e.target.closest('.un');
  if(u){const i=D.defs.findIndex(x=>x.n.toLowerCase()===u.dataset.use.toLowerCase()); if(i>=0){showPop(u,i);return;}}
  if(!e.target.closest('.pop')) hidePop();
  const im=e.target.closest('.fig img, .photos img, dl.terms img');
  if(im){const lb=document.createElement('div'); lb.className='lb'; lb.innerHTML=`<div><img src="${im.src}" alt=""><div>${esc(im.dataset.cap||'')}</div></div>`; lb.onclick=()=>lb.remove(); document.body.appendChild(lb);}
  const a=e.target.closest('a.xr');
  if(a&&a.getAttribute('href')===location.hash){e.preventDefault(); route();}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hidePop(); const lb=$('.lb'); if(lb) lb.remove();}});
})();
