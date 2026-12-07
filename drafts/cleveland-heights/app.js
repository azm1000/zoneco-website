/* Cleveland Heights digital code: rendering engine.
   Everything on the page is generated from code-data.json. */
{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let D, SEC = {}, DM = {}, ST, T, DC, PJ, BT = {}, FR = {};

/* ---------- text: links, terms ---------- */
const rt = s => esc(s).replace(/\[\[(t|r):([\w-]+)(?:\|([^\]]+))?\]\]/g, (m, k, id, lab) => {
  if (k === 't') return T[id] ? `<span class="term" tabindex="0" data-t="${id}">${lab || T[id][0].replace(/ \(.*\)/, '').toLowerCase()}</span>` : (lab || id);
  return SEC[id] ? `<a class="rl" href="#sec-${id}">§ ${SEC[id].number}${lab ? ' ' + lab : ''}</a>` : (lab || id);
});
const AUTO = [['accessory dwelling unit', 'adu'], ['build-to zone', 'bt'], ['setback', 'setback'], ['lot coverage', 'coverage'], ['conditional', 'conditional'], ['variance', 'variance'], ['stepback', 'stepback'], ['home occupation', 'home-occ'], ['nonconforming', 'nonconforming'], ['half story', 'half-story'], ['facade', 'facade'], ['building type', 'building-type']];
const AUTO_RE = new RegExp('\\b(' + AUTO.map(a => a[0]).join('|') + ')(s?)\\b', 'gi');
const auto = s => { const used = new Set(); return rt(s).replace(/(<[^>]+>)|([^<]+)/g, (m, tag, txt) => tag ? tag : txt.replace(AUTO_RE, (w, b) => { const id = AUTO.find(a => a[0] === b.toLowerCase())[1]; if (used.has(id)) return w; used.add(id); return `<span class="term" tabindex="0" data-t="${id}">${w}</span>`; })); };
const fill = (tpl, d) => tpl.replace(/\{([\w.]+)\}/g, (m, p) => p.split('.').reduce((o, k) => o?.[k], d) ?? '');

/* ---------- standards display ---------- */
const SHOW = {
  lw: d => d.lw ? d.lw + ' ft' : 'None',
  front: d => d.front.t === 'ctx' ? 'Match neighbors ±5 ft' : d.front.t === 'bt' ? `${d.front.min}–${d.front.max} ft build-to` : `${d.front.min} ft min.`,
  side: d => d.side ? d.side + ' ft min.' : '0 ft', rear: d => d.rear + ' ft min.', h: d => d.h + ' ft max.', cov: d => d.cov + '% max.',
  units: d => d.units, gf: d => d.gf + ' ft min.', tr: d => d.tr + '% min.', sb: d => d.sb.d + ' ft'
};
const SUB = {
  front: d => d.front.t === 'ctx' ? `Never less than ${d.front.min} ft` : d.front.t === 'bt' ? `For ${d.front.pct}% of the frontage` : '',
  side: d => d.side ? 'Each side' : '10 ft where abutting an N district',
  h: d => d.st + ' stories' + (d.minst ? `, at least ${d.minst}` : ''), gf: () => 'Floor to floor', tr: () => 'Between 2 and 10 ft above sidewalk', sb: d => `Above the ${d.sb.above}rd story`
};
const VAL = { lw: d => d.lw, front: d => d.front.min, side: d => d.side, rear: d => d.rear, h: d => d.h, cov: d => d.cov, gf: d => d.gf, tr: d => d.tr, sb: d => d.sb?.d, units: () => null };
const stdLegal = (d, k) => { const L = ST[k].legal; const v = k === 'front' ? L[d.front.t] : (k === 'lw' && !d.lw) || (k === 'side' && !d.side) ? L.zero : L.default; return fill(v, Object.assign({}, d, d.front)) + (k === 'h' && d.minst ? ` New principal buildings shall be at least ${d.minst} stories.` : ''); };
const stdKeys = d => ['lw', 'front', 'side', 'rear', 'h', 'cov'].concat(d.units ? ['units'] : [], d.gf ? ['gf'] : [], d.tr ? ['tr'] : [], d.sb ? ['sb'] : []);
const isN = d => d.front.t === 'ctx';
const dSq = d => `<span class="sq" style="background:${d.col};color:${d.dark ? '#fff' : '#0E0F0D'}">${d.code}</span>`;
const dChip = d => `<span class="dc" style="background:${d.col};color:${d.dark ? '#fff' : '#0E0F0D'}">${d.code}</span>`;

/* ---------- icons and building drawings ---------- */
const ICON = { adu: '<rect x="4" y="20" width="20" height="18" fill="#F0C818"/><path d="M2 21 14 10l12 11" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="28" y="26" width="13" height="12" fill="#D9A514"/><path d="M26 27l8.5-7 8.5 7" fill="none" stroke="currentColor" stroke-width="2.5"/>', cafe: '<rect x="4" y="12" width="36" height="26" fill="#D83090"/><rect x="8" y="22" width="12" height="16" fill="var(--pn)"/><rect x="24" y="20" width="12" height="10" fill="var(--pn)"/><path d="M2 12h40" stroke="currentColor" stroke-width="3"/>', porch: '<rect x="8" y="14" width="28" height="24" fill="#F0C818"/><path d="M4 26h36M8 26v12M22 26v12M36 26v12" stroke="currentColor" stroke-width="2.5"/><path d="M4 15 22 4l18 11" fill="none" stroke="currentColor" stroke-width="2.5"/>', double: '<rect x="8" y="10" width="28" height="28" fill="#D9A514"/><path d="M8 24h28M22 10v28" stroke="var(--pn)" stroke-width="2"/><path d="M4 12 22 2l18 10" fill="none" stroke="currentColor" stroke-width="2.5"/>', fence: '<path d="M6 16l3-5 3 5v22H6zM16 16l3-5 3 5v22h-6zM26 16l3-5 3 5v22h-6zM36 16l3-5 3 5v22h-6z" fill="#F0C818" stroke="currentColor" stroke-width="1.5"/><path d="M4 22h40M4 32h40" stroke="currentColor" stroke-width="2"/>', apts: '<rect x="6" y="6" width="32" height="32" fill="#E39B3A"/><path d="M6 16h32M6 26h32" stroke="var(--pn)" stroke-width="2"/><rect x="18" y="30" width="8" height="8" fill="var(--pn)"/>' };
function drawType(t, col) {
  const p = t.draw, VW = 260, VH = 150, g = 138, fh = 10.5, gfh = p.store ? (p.tall ? 17 : 14) : fh;
  const H = gfh + fh * (Math.ceil(p.st) - 1) + (p.roof === 'gable' || p.roof === 'hip' ? 16 : p.roof === 'pediment' ? 12 : 3);
  const s = Math.min(230 / p.w, 118 / H), w = p.w * s, x = (VW - w) / 2;
  const Y = f => g - f * s, top = Y(gfh + fh * (Math.ceil(p.st) - 1));
  const ink = 'var(--ink)';
  let o = `<line x1="6" y1="${g}" x2="${VW - 6}" y2="${g}" stroke="${ink}" stroke-width="1.5"/>`;
  const box = (x0, w0, y0) => `<rect x="${x0}" y="${y0}" width="${w0}" height="${g - y0}" fill="${col}" stroke="${ink}" stroke-width="1.2"/>`;
  if (p.court) { const wing = w * .3; o += box(x, wing, top) + box(x + w - wing, wing, top) + `<rect x="${x + wing}" y="${top}" width="${w - 2 * wing}" height="${g - top}" fill="${col}" opacity=".45" stroke="${ink}" stroke-width="1"/><path d="M${x + wing + 8} ${g}h${w - 2 * wing - 16}" stroke="#289868" stroke-width="5"/>`; }
  else o += box(x, w, top);
  if (p.roof === 'gable') o += `<path d="M${x - 4} ${top}L${x + w / 2} ${top - 16 * s}L${x + w + 4} ${top}Z" fill="${col}" stroke="${ink}" stroke-width="1.2"/>`;
  if (p.roof === 'hip') o += `<path d="M${x - 4} ${top}L${x + w * .22} ${top - 13 * s}H${x + w * .78}L${x + w + 4} ${top}Z" fill="${col}" stroke="${ink}" stroke-width="1.2"/>`;
  if (p.roof === 'pediment') o += `<path d="M${x + w * .25} ${top}L${x + w / 2} ${top - 12 * s}L${x + w * .75} ${top}Z" fill="${col}" stroke="${ink}" stroke-width="1.2"/>`;
  if (p.roof === 'flat') o += `<rect x="${x - 2}" y="${top - 3 * s}" width="${w + 4}" height="${3 * s}" fill="${ink}"/>`;
  const floors = Math.ceil(p.st);
  for (let f = 0; f < floors; f++) {
    const y0 = f === 0 ? g : Y(gfh + fh * (f - 1)), hgt = f === 0 ? gfh * s : fh * s;
    if (f === 0 && p.store) { o += `<rect x="${x + 4}" y="${y0 - hgt + 3}" width="${w - 8}" height="${hgt - 3}" fill="#BFD9EE" stroke="${ink}" stroke-width=".8"/><path d="M${x + 2} ${y0 - hgt + 2}h${w - 4}" stroke="#D83090" stroke-width="3"/>`; for (let i = 1; i < p.bays; i++) o += `<line x1="${x + 4 + i * (w - 8) / p.bays}" y1="${y0 - hgt + 3}" x2="${x + 4 + i * (w - 8) / p.bays}" y2="${g}" stroke="${ink}" stroke-width=".8"/>`; continue; }
    if (f === 0 && p.garage) { o += `<rect x="${x + w * .18}" y="${g - hgt * .78}" width="${w * .64}" height="${hgt * .78}" fill="var(--pn)" stroke="${ink}"/>`; for (let i = 1; i < 4; i++) o += `<line x1="${x + w * .18}" y1="${g - hgt * .78 * i / 4}" x2="${x + w * .82}" y2="${g - hgt * .78 * i / 4}" stroke="${ink}" stroke-width=".6"/>`; continue; }
    for (let i = 0; i < p.bays; i++) {
      const bw = w / p.bays, wx = x + i * bw + bw * .3, ww = bw * .4, wy = y0 - hgt * .78, wh = hgt * .55;
      const door = f === 0 && ((p.doors === 2 && (i === 0 || i === p.bays - 1)) || (!p.doors && !p.row && i === Math.floor(p.bays / 2)) || false);
      if (door) o += `<rect x="${wx}" y="${g - hgt * .8}" width="${ww}" height="${hgt * .8}" fill="${ink}"/>`;
      else o += `<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="var(--pn)" stroke="${ink}" stroke-width=".8"/>`;
    }
  }
  if (p.row) for (let i = 1; i < p.row; i++) o += `<line x1="${x + i * w / p.row}" y1="${top - 3 * s}" x2="${x + i * w / p.row}" y2="${g}" stroke="${ink}" stroke-width="1.6"/>`;
  if (p.row) { for (let i = 0; i < p.row; i++) o += `<rect x="${x + i * w / p.row + w / p.row * .14}" y="${g - gfh * s * .8 - 2 * s}" width="${w / p.row * .22}" height="${gfh * s * .8}" fill="${ink}"/><rect x="${x + i * w / p.row + w / p.row * .08}" y="${g - 2 * s}" width="${w / p.row * .34}" height="${2 * s}" fill="${ink}"/>`; }
  if (p.porch) { const ph = (p.porch === 2 ? gfh + fh : gfh) * s, px = x - 3, pw = p.porch === 2 ? w + 6 : w * .7; o += `<rect x="${px}" y="${g - ph - 3}" width="${pw}" height="4" fill="${ink}"/>`; for (let i = 0; i < 4; i++) o += `<line x1="${px + 2 + i * (pw - 4) / 3}" y1="${g - ph}" x2="${px + 2 + i * (pw - 4) / 3}" y2="${g}" stroke="${ink}" stroke-width="2"/>`; if (p.porch === 2) o += `<rect x="${px}" y="${g - gfh * s - 2}" width="${pw}" height="3" fill="${ink}"/>`; }
  if (p.steps) o += `<rect x="${x + w * .3}" y="${g - 3 * s}" width="${w * .4}" height="${3 * s}" fill="var(--pn2)" stroke="${ink}" stroke-width=".8"/>`;
  return `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Elevation of ${esc(t.name)}">${o}</svg>`;
}

/* ---------- envelope: plan over section, shared depth axis ---------- */
function drawEnv(svg, d, lot, b, chk) {
  const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
  const mL = 58, mR = W < 520 ? 62 : 70, mT = 30, gap = 46, mB = 34;
  const hmax = Math.max(d.h, b.h) * 1.12;
  const s = Math.min((W - mL - mR) / lot.d, (H - mT - gap - mB) / (lot.w + hmax));
  const x0 = mL + ((W - mL - mR) - lot.d * s) / 2, py = mT, pw = lot.w * s, g = py + pw + gap + hmax * s;
  const X = f => x0 + f * s, fr = d.front;
  const fMin = fr.t === 'ctx' ? (chk ? Math.max(fr.min, chk.nb - 5) : fr.min) : fr.min;
  const fMax = fr.t === 'ctx' ? (chk ? chk.nb + 5 : null) : fr.max ?? null;
  const bc = !chk || chk.ok ? d.col : '#F07CBC';
  let o = `<defs><pattern id="hz-${svg.id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v6" stroke="${d.col}" stroke-width="2.5"/></pattern></defs>`;
  const hz = `url(#hz-${svg.id})`;
  o += `<rect x="${x0 - 26}" y="${py - 6}" width="20" height="${pw + 12}" fill="var(--pn2)"/><text x="${x0 - 16}" y="${py + pw / 2}" text-anchor="middle" transform="rotate(-90 ${x0 - 16} ${py + pw / 2})">Street</text>`;
  o += `<rect x="${x0}" y="${py}" width="${lot.d * s}" height="${pw}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
  const bx = X(Math.max(fMin, 0)), bw = Math.max(0, (lot.d - fMin - d.rear) * s), by = py + d.side * s, bh = Math.max(0, (lot.w - 2 * d.side) * s);
  o += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${hz}" opacity=".55"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="var(--ink)" stroke-dasharray="5 4"/>`;
  if (fMax != null) o += `<rect x="${X(fMin)}" y="${py}" width="${(fMax - fMin) * s}" height="${pw}" fill="${d.col}" opacity=".28"/>`;
  const bL = X(b.f), bT = py + (chk ? b.sl : (lot.w - b.bw) / 2) * s;
  o += `<rect x="${bL}" y="${bT}" width="${b.bd * s}" height="${b.bw * s}" fill="${bc}" stroke="var(--ink)" stroke-width="1.5"/>`;
  o += `<text x="${x0}" y="${py - 10}">Plan · lot ${lot.w} × ${lot.d} ft</text>`;
  const fl = fr.t === 'ctx' ? (chk ? `front ${fMin}–${fMax} ft` : 'match neighbors') : fr.t === 'bt' ? `build-to ${fr.min}–${fr.max} ft` : `front ${fr.min} ft`;
  o += `<text x="${X(lot.d) + 6}" y="${py + pw / 2}">rear ${d.rear}</text>`;
  if (d.side) o += `<text x="${X(lot.d) - 6}" y="${py + d.side * s / 2 + 4}" text-anchor="end">side ${d.side}</text>`;
  o += `<text x="${x0 + 4}" y="${py + pw + 16}">${fl}</text>`;
  o += `<line x1="${x0 - 26}" y1="${g}" x2="${X(lot.d) + 10}" y2="${g}" stroke="var(--ink)" stroke-width="2"/>`;
  const sh = d.sb ? (d.gf || 12) + 12 * (d.sb.above - 1) : 0;
  let env = d.sb ? `M${X(fMin)} ${g}V${g - sh * s}H${X(fMin + d.sb.d)}V${g - d.h * s}` : `M${X(fMin)} ${g}V${g - d.h * s}`;
  env += `H${X(lot.d - d.rear)}V${g}`;
  o += `<path d="${env}" fill="${hz}" opacity=".45"/><path d="${env}" fill="none" stroke="var(--ink)" stroke-dasharray="5 4"/>`;
  let bp = d.sb && !chk ? `M${bL} ${g}V${g - sh * s}H${bL + d.sb.d * s}V${g - b.h * s}` : `M${bL} ${g}V${g - b.h * s}`;
  bp += `H${bL + b.bd * s}V${g}Z`;
  o += `<path d="${bp}" fill="${bc}" stroke="var(--ink)" stroke-width="1.5"/>`;
  const fl0 = Math.ceil(b.st), gfh = d.gf || b.h / (b.st % 1 ? b.st + .5 : b.st), up = fl0 > 1 ? (b.h - gfh) / (fl0 - 1) : 0;
  for (let i = 1; i < fl0; i++) { const yy = g - (gfh + (i - 1) * up) * s; o += `<line x1="${bL}" y1="${yy}" x2="${bL + b.bd * s}" y2="${yy}" stroke="var(--ink)" stroke-opacity=".35"/>`; }
  o += `<line x1="${X(lot.d - d.rear) + 8}" y1="${g - d.h * s}" x2="${X(lot.d) + 4}" y2="${g - d.h * s}" stroke="var(--ink)"/><text x="${X(lot.d) + 6}" y="${g - d.h * s + 4}">${d.h} ft</text>`;
  o += `<text x="${x0}" y="${g - hmax * s - 8}">Section · max. ${d.h} ft, ${d.st} stories</text>`;
  o += `<text x="${x0}" y="${g + 20}">0</text><text x="${X(lot.d)}" y="${g + 20}" text-anchor="end">${lot.d} ft</text>`;
  svg.innerHTML = o;
}
const roF = new ResizeObserver(en => en.forEach(x => x.target._go && x.target._go()));

/* ---------- views ---------- */
function initMap() {
  $('#mapw').insertAdjacentHTML('beforeend', D.places.map((p, i) => `<button class="pin${p.left ? ' l' : ''}" data-i="${i}" style="left:${p.x / 14.29}%;top:${p.y / 16}%"><i style="background:${DM[p.district].col}"></i><span>${esc(p.name)}</span></button>`).join(''));
  $('#mapw').addEventListener('click', e => { const b = e.target.closest('.pin'); if (b) pinSel(+b.dataset.i); });
  $('#tasks').innerHTML = PJ.map(p => `<a class="task" href="#project-${p.id}"><svg viewBox="0 0 44 44" aria-hidden="true">${ICON[p.icon]}</svg><span><b>${esc(p.title)}</b><small>${esc(p.sub)}</small></span></a>`).join('');
  pinSel(0);
}
function pinSel(i) {
  const p = D.places[i], d = DM[p.district];
  document.querySelectorAll('.pin').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  $('#pinsel').innerHTML = `<a class="sel" href="#district-${d.id}"><span class="dh" style="margin:0">${dSq(d)}<span><b style="font-size:18px">${esc(p.name)}</b><br><span style="color:var(--mute)">${d.code} ${esc(d.name)}: up to ${d.st} stories, ${SHOW.front(d).toLowerCase()} front</span></span></span></a>`;
}

let cur = 'n2', cmp = '';
const usesIn = (id, set) => D.uses.filter(u => u.cells && set.includes(u.cells[id] || '-'));
function renderDist() {
  const d = DM[cur], c = cmp && DM[cmp];
  document.querySelectorAll('#dchips .chip').forEach(x => x.classList.toggle('on', x.dataset.d === cur));
  $('#dist').innerHTML = `<div class="dh">${dSq(d)}<div><h2>${d.code} ${esc(d.name)}</h2><span style="color:var(--mute)"><a class="rl" href="#sec-district-${d.id}">§ ${d.section}</a> · ${esc(d.places)}</span></div></div><p class="lede">${auto(d.intent)}</p>
  <div class="grid2" style="margin-top:14px"><div class="panel"><div class="fig" id="dfig"><svg id="dsvg" role="img" aria-label="Plan and section of a typical ${d.code} lot"></svg></div><p class="cap">Dashed: the most the code allows. Solid: a typical building. Drawn to scale on a ${d.ex.w} × ${d.ex.d} ft lot.</p></div>
  <div><div class="flt" style="margin:0 0 6px"><label for="cmp" style="font-weight:600;font-size:14px">Compare with</label><select id="cmp"><option value="">None</option>${D.districts.filter(x => x.id !== cur).map(x => `<option value="${x.id}"${x.id === cmp ? ' selected' : ''}>${x.code} ${esc(x.name)}</option>`).join('')}</select></div>
  <table class="std"><thead><tr><th>Standard</th><th class="v">${d.code}</th>${c ? `<th class="v">${c.code}</th>` : ''}</tr></thead><tbody>${stdKeys(d).map(k => `<tr data-h="std-${d.id}-${k}" tabindex="0"><td>${ST[k].label}</td><td class="v"><b>${esc(SHOW[k](d))}</b>${SUB[k] && SUB[k](d) ? `<small>${SUB[k](d)}</small>` : ''}</td>${c ? `<td class="v">${(k === 'units' ? c.units : k === 'sb' ? c.sb : VAL[k](c)) != null ? esc(SHOW[k](c)) : '—'}</td>` : ''}</tr>`).join('')}</tbody></table>
  <p class="cap">Click a row for the rule, the reason and how it compares.</p></div></div>
  <h3 class="sec">Building types allowed</h3><div class="tgrid sm">${d.types.map(id => typeCard(BT[id], d)).join('')}</div>
  <div class="two sec"><div><h3>Uses allowed by right</h3><div class="chips" style="margin-top:10px">${usesIn(d.id, 'PL').map(u => `<a class="chip" href="${u.section ? '#sec-' + u.section : '#uses'}">${esc(u.name)}</a>`).join('')}</div></div><div><h3>Uses that need a hearing</h3><div class="chips" style="margin-top:10px">${usesIn(d.id, 'C').map(u => `<a class="chip" href="#sec-conditional">${esc(u.name)}</a>`).join('') || '<span style="color:var(--mute)">None</span>'}</div><h3 style="margin-top:20px">Frontage types</h3><div class="chips" style="margin-top:10px">${d.frontages.map(f => `<a class="chip" href="#types">${FR[f].name}</a>`).join('')}</div></div></div>`;
  const sv = $('#dsvg');
  sv._go = () => drawEnv(sv, d, { w: d.ex.w, d: d.ex.d }, { f: d.ex.f, bw: d.ex.bw, bd: d.ex.bd, h: d.ex.h, st: d.ex.st });
  roF.observe(sv); sv._go();
  $('#cmp').onchange = e => { cmp = e.target.value; renderDist(); };
}

const TCOL = { house: '#F7E59A', carriage: '#F7E59A', double: '#F0C818', sidebyside: '#F0C818', apthouse: '#D9A514', townhouse: '#E39B3A', courtyard: '#E39B3A', apartment: '#E39B3A', mainstreet: '#EE86BE', flex: '#EE86BE', civic: '#7FB3E0' };
const typeCard = (t, d) => `<a class="tcard${d && !d.types.includes(t.id) ? ' off' : ''}" href="#type-${t.id}">${drawType(t, TCOL[t.id])}<b>${esc(t.name)}</b><small>Homes: ${esc(t.units)} · ${esc(t.stories)} stories</small></a>`;
let tFilter = '';
function renderTypes() {
  const d = tFilter && DM[tFilter];
  document.querySelectorAll('#tchips .chip').forEach(x => x.classList.toggle('on', x.dataset.d === tFilter));
  $('#tgrid').innerHTML = D.buildingTypes.map(t => typeCard(t, d)).join('');
  $('#ftab').innerHTML = `<thead><tr><th>Frontage</th>${D.districts.map(x => `<th class="d">${dChip(x)}</th>`).join('')}</tr></thead><tbody>${D.frontages.map(f => `<tr><td class="n"><b>${f.name}</b><br><span style="color:var(--mute);font-size:14px">${esc(f.desc)}</span></td>${D.districts.map(x => `<td class="c">${x.frontages.includes(f.id) ? '<b class="cell cP">✓</b>' : '<span class="x">·</span>'}</td>`).join('')}</tr>`).join('')}</tbody>`;
}

function renderUses() {
  const q = $('#uq').value.trim().toLowerCase(), fd = $('#ud').value;
  let rows = '', pend = '';
  for (const u of D.uses) {
    if (u.group) { pend = `<tr class="g"><td colspan="10">${u.group}</td></tr>`; continue; }
    if (q && !(u.name + ' ' + u.keywords.join(' ')).toLowerCase().includes(q)) continue;
    if (fd && !u.cells[fd]) continue;
    rows += pend; pend = '';
    rows += `<tr><td class="n">${esc(u.name)}${u.section ? ` <a class="rl" href="#sec-${u.section}" style="font-size:13px">§ ${SEC[u.section].number}</a>` : ''}</td>${DC.map(id => { const c = u.cells[id]; if (u.pending) return `<td class="c"><a class="cell cQ" href="#sec-${u.section}" title="To be decided">?</a></td>`; return `<td class="c">${!c ? '<span class="x">·</span>' : `<a class="cell c${c}" href="#sec-${c === 'C' ? 'conditional' : c === 'P' ? 'zoning-permit' : (u.section || 'use-table')}" title="${esc(u.name)} in ${DM[id].code}: ${({ P: 'permitted', L: 'permitted with standards', C: 'conditional', A: 'accessory' })[c]}">${c}</a>`}</td>`; }).join('')}</tr>`;
  }
  $('#um').innerHTML = `<thead><tr><th>Use</th>${D.districts.map(d => `<th class="d"><a href="#district-${d.id}" style="text-decoration:none">${dChip(d)}</a></th>`).join('')}</tr></thead><tbody>${rows || '<tr><td colspan="10">No uses match. Try a broader word.</td></tr>'}</tbody>`;
}

function renderProject(id) {
  const p = PJ.find(x => x.id === id) || PJ[0];
  const tot = p.steps.reduce((a, s) => a + (s.days || 0), 0), outside = p.steps.some(s => s.days == null);
  const hearing = p.steps.some(s => ['conditional', 'site-plan', 'variance', 'amendments', 'abr'].includes(s.section));
  $('#pj').innerHTML = `<p><a href="#projects">← All projects</a></p><div class="pjh"><div><h1>${esc(p.title)}</h1><p class="lede">${esc(p.sub)}. Allowed in ${p.districts.map(x => `<a href="#district-${x}">${DM[x].code}</a>`).join(', ')}.</p></div><div class="pjr"><div class="big">${tot ? 'about ' + tot : '0'}</div><div style="color:var(--mute)">business days of zoning review${outside ? ',<br>plus steps outside zoning' : ''}</div><div style="margin-top:6px;font-weight:600" class="${hearing ? 'bad' : 'ok'}">${hearing ? 'Public meeting required' : 'No public hearing'}</div></div></div>
  <div class="grid2" style="margin-top:10px"><ol class="route">${p.steps.map((s, i) => `<li><span class="dot"${i === 0 ? ' style="background:#F0C818;color:#0E0F0D"' : ''}>${i + 1}</span><div><b>${esc(s.title)}</b><p style="margin:2px 0">${auto(s.text)}</p><span class="who">${esc(s.who)}${s.section ? ` · <a class="rl" href="#sec-${s.section}">§ ${SEC[s.section].number} ${esc(SEC[s.section].title)}</a>` : ''}</span></div><span class="t">${s.days == null ? 'Varies' : s.days ? s.days + ' days' : '—'}</span></li>`).join('')}</ol>
  <div class="panel"><h3>What to bring</h3><ul>${p.docs.map(x => `<li>${esc(x)}</li>`).join('')}</ul><h3 style="margin-top:18px">Sections that apply</h3><div class="chips" style="margin-top:10px">${[...new Set(p.steps.map(s => s.section).filter(Boolean))].map(r => `<a class="chip" href="#sec-${r}">§ ${SEC[r].number} ${esc(SEC[r].title)}</a>`).join('')}</div><p style="margin-top:16px"><a href="#check">Check your lot in Site check →</a></p></div></div>`;
}

/* site check */
const CF = ['d', 'lw', 'ld', 'bw', 'bd', 'f', 'sl', 'h', 'st', 'nb'];
const CDEF = { d: 'n2', lw: 50, ld: 140, bw: 30, bd: 40, f: 30, sl: 8, h: 30, st: 2, nb: 30 };
const setC = v => CF.forEach(k => $('#c-' + k).value = v[k]);
function runCheck() {
  const v = {}; CF.forEach(k => v[k] = k === 'd' ? $('#c-d').value : parseFloat($('#c-' + k).value));
  try { localStorage.setItem('ch-check', JSON.stringify(v)); } catch (e) {}
  const d = DM[v.d]; $('#c-nbw').style.display = isN(d) ? '' : 'none';
  if (CF.some(k => k !== 'd' && isNaN(v[k]))) { $('#cban').innerHTML = '<div class="banner bad">Fill in every box to run the check.</div>'; return; }
  const sr = +(v.lw - v.bw - v.sl).toFixed(1), rear = +(v.ld - v.f - v.bd).toFixed(1), cov = v.bw * v.bd / (v.lw * v.ld) * 100;
  const fr = d.front; let lo = fr.min, hi = fr.max ?? Infinity; if (fr.t === 'ctx') { lo = Math.max(fr.min, v.nb - 5); hi = v.nb + 5; }
  const L = [['Lot width', !d.lw || v.lw >= d.lw, `${v.lw} ft`, d.lw ? `min. ${d.lw} (new lots)` : 'none', 'lw'], ['Front setback', v.f >= lo && v.f <= hi, `${v.f} ft`, hi === Infinity ? `min. ${lo}` : `${lo}–${hi}`, 'front'], ['Left side setback', v.sl >= d.side, `${v.sl} ft`, `min. ${d.side}`, 'side'], ['Right side setback', sr >= d.side, `${sr} ft`, `min. ${d.side}`, 'side'], ['Rear setback', rear >= d.rear, `${rear} ft`, `min. ${d.rear}`, 'rear'], ['Lot coverage', cov <= d.cov, `${cov.toFixed(0)}%`, `max. ${d.cov}%`, 'cov'], ['Height', v.h <= d.h, `${v.h} ft`, `max. ${d.h}`, 'h'], ['Stories', v.st <= d.st && (!d.minst || v.st >= d.minst), `${v.st}`, d.minst ? `${d.minst}–${d.st}` : `max. ${d.st}`, 'h']];
  const bad = L.filter(x => !x[1]);
  $('#cban').innerHTML = bad.length ? `<div class="banner bad">${bad.length} standard${bad.length > 1 ? 's' : ''} not met in ${d.code}. Adjust the design, or ask about a <span class="term" tabindex="0" data-t="variance">variance</span>.</div>` : `<div class="banner ok">Meets all ${L.length} standards in ${d.code}. A zoning permit should be straightforward.</div>`;
  $('#clist').innerHTML = L.map(x => `<li><b class="i ${x[1] ? 'ok' : 'bad'}" aria-label="${x[1] ? 'meets' : 'does not meet'}">${x[1] ? '✓' : '✕'}</b><a href="#std-${d.id}-${x[4]}" style="color:var(--ink)">${x[0]}: <b>${x[2]}</b></a><span class="v">${x[3]}</span></li>`).join('');
  const sv = $('#csvg'); sv._go = () => drawEnv(sv, d, { w: v.lw, d: v.ld }, { f: v.f, sl: v.sl, bw: v.bw, bd: v.bd, h: v.h, st: v.st }, { ok: !bad.length, nb: v.nb }); sv._go();
}
function initCheck() {
  $('#c-d').innerHTML = D.districts.map(d => `<option value="${d.id}">${d.code} ${esc(d.name)}</option>`).join('');
  try { const sv = JSON.parse(localStorage.getItem('ch-check') || 'null'); setC(sv && DM[sv.d] ? sv : CDEF); } catch (e) { setC(CDEF); }
  $('#cf').addEventListener('input', runCheck); $('#cf').addEventListener('submit', e => e.preventDefault());
  $('#c-d').addEventListener('change', () => { const d = DM[$('#c-d').value], e = d.ex; setC({ d: d.id, lw: e.w, ld: e.d, bw: e.bw, bd: e.bd, f: e.f, sl: +((e.w - e.bw) / 2).toFixed(1), h: e.h, st: e.st, nb: e.f }); runCheck(); });
  $('#creset').onclick = () => { setC(CDEF); runCheck(); };
  roF.observe($('#csvg'));
}

function initStatic() {
  $('#dchips').innerHTML = D.districts.map(d => `<a class="chip" href="#district-${d.id}" data-d="${d.id}"><i style="background:${d.col}"></i>${d.code}</a>`).join('');
  $('#tchips').innerHTML = `<button class="chip" type="button" data-d="">All</button>` + D.districts.map(d => `<button class="chip" type="button" data-d="${d.id}"><i style="background:${d.col}"></i>${d.code}</button>`).join('');
  $('#tchips').onclick = e => { const b = e.target.closest('.chip'); if (b) { tFilter = b.dataset.d; renderTypes(); } };
  $('#plist').innerHTML = PJ.map(p => `<a class="pc" href="#project-${p.id}"><svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">${ICON[p.icon]}</svg><b style="font-size:18px">${esc(p.title)}</b><small>${esc(p.sub)} · ${p.districts.map(x => DM[x].code).join(', ')}</small></a>`).join('');
  $('#ud').insertAdjacentHTML('beforeend', D.districts.map(d => `<option value="${d.id}">${d.code} ${esc(d.name)}</option>`).join(''));
  $('#uq').oninput = renderUses; $('#ud').onchange = renderUses;
  $('#pm').innerHTML = `<thead><tr><th>Application</th>${D.bodies.map(b => `<th title="${esc(b.name)}">${esc(b.short)}</th>`).join('')}<th class="v">Typical time</th></tr></thead><tbody>${D.reviewTable.map(r => { const s = SEC[r.section]; return `<tr data-h="sec-${s.id}" tabindex="0" style="cursor:pointer"><td><b>${esc(s.title)}</b><br><span style="color:var(--mute);font-size:13px">§ ${s.number}</span></td>${D.bodies.map(b => { const x = r.roles[b.id]; return `<td>${x === 'decides' ? '<span class="role rD">Decides</span>' : x === 'advises' ? '<span class="role rR">Advises</span>' : x === 'appeal' ? '<span class="role rA">Appeal</span>' : ''}</td>`; }).join('')}<td class="v">${s.days} days</td></tr>`; }).join('')}</tbody>`;
  $('#toc').innerHTML = D.articles.map(a => `<div style="break-inside:avoid"><h3>Article ${a.n}. ${esc(a.title)}</h3>${a.sections.map(s => `<a href="#sec-${s.id}"><span>§ ${s.number}</span><b>${esc(s.title)}${s.status === 'outline' ? ' <span class="tag to">Outline</span>' : ''}</b></a>`).join('')}</div>`).join('');
  $('#tlist').innerHTML = Object.entries(T).sort((a, b) => a[1][0].localeCompare(b[1][0])).map(([id, t]) => `<div style="break-inside:avoid"><dt id="term-${id}">${esc(t[0])}</dt><dd>${esc(t[1])}</dd></div>`).join('');
  initBuilt();
}

/* how it's built */
function initBuilt() {
  const all = D.articles.flatMap(a => a.sections), dr = all.filter(s => s.status === 'drafted').length;
  $('#prog-sum').textContent = `${all.length} sections in ${D.articles.length} articles. ${dr} have sample text for discussion; ${all.length - dr} are outlined and waiting to be drafted.`;
  $('#prog').innerHTML = D.articles.map(a => { const n = a.sections.length, k = a.sections.filter(s => s.status === 'drafted').length; return `<a class="bar pb" href="#contents"><b>${a.n}. ${esc(a.title)}</b><div><i style="width:${k / n * 100}%;background:#289868"></i></div><span>${k} of ${n}</span></a>`; }).join('');
  const nRefs = all.reduce((a, s) => a + (s.refs || []).length + ((s.legal || []).join(' ').match(/\[\[r:/g) || []).length, 0);
  const M = [
    ['Sections', all.length, 'The rules. Each has a permanent name, plain and legal text, a purpose, links and a history.', 'Sections, Terms, Districts'],
    ['Districts', D.districts.length, 'Places, each with standards, building types, frontages and uses.', 'Standards, Building types, Frontages, Uses'],
    ['Standards', Object.keys(ST).length, 'Numbers like height and setbacks, stored once per district with their purpose and legal wording.', 'Sections (how measured)'],
    ['Building types', D.buildingTypes.length, 'The shapes of buildings the code allows, each drawn.', 'Districts, Frontages'],
    ['Frontage types', D.frontages.length, 'How a building meets the street.', 'Districts'],
    ['Uses', D.uses.filter(u => u.cells).length, 'Activities, with a letter for each district.', 'Districts, Sections'],
    ['Terms', Object.keys(T).length, 'Definitions, linked wherever the word appears.', 'Sections'],
    ['Review bodies', D.bodies.length, 'Who decides, who advises, where appeals go.', 'Sections (procedures)'],
    ['Project guides', PJ.length, 'Step-by-step paths through the code for common projects.', 'Sections, Review bodies, Districts'],
    ['Map places', D.places.length, 'Points on the map; the parcel map plugs in here.', 'Districts'],
    ['Versions', D.meta.versions.length, 'Adopted amendments, each recorded in the history of the sections it changes.', 'Sections']
  ];
  $('#model').innerHTML = M.map(m => `<div class="mc"><span class="n">${m[1]}</span><b>${m[0]}</b><p>${m[2]}</p><small>Links to: ${m[3]}</small></div>`).join('');
  $('#rec').textContent = JSON.stringify(SEC['adu'], (k, v) => k === 'number' ? undefined : v, 2);
  const raw = JSON.stringify(D);
  $('#dsize').textContent = `${Math.round(raw.length / 1024)} KB · ${nRefs} cross-references · format ${D.schema}`;
  $('#vers').innerHTML = D.meta.versions.map(v => `<li><span>${v.date}</span><span><b>${esc(v.label)}.</b> ${esc(v.note)}</span></li>`).join('');
  const copy = async (b, txt) => { const o = b.textContent; try { await navigator.clipboard.writeText(txt); b.textContent = 'Copied'; } catch (e) { b.textContent = 'Copy not available here'; } setTimeout(() => b.textContent = o, 1800); };
  $('#cpall').onclick = e => copy(e.currentTarget, JSON.stringify(D, null, 1));
  document.querySelector('[data-copy="rec"]').onclick = e => copy(e.currentTarget, $('#rec').textContent);
}

/* ---------- drawer ---------- */
const dr = $('#dr'), scrim = $('#scrim'); let lastView = 'map';
function openDr(numTxt, html) { $('#dnum').textContent = numTxt; $('#dbody').innerHTML = html; dr.classList.add('on'); dr.setAttribute('aria-hidden', 'false'); scrim.classList.add('on'); dr.scrollTop = 0; $('#dclose').focus({ preventScroll: true }); }
function closeDr() { dr.classList.remove('on'); dr.setAttribute('aria-hidden', 'true'); scrim.classList.remove('on'); }
const back = () => { location.hash = lastView; };
$('#dclose').onclick = back; scrim.onclick = back;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dr.classList.contains('on')) back(); });
$('#dcopy').onclick = async () => { const b = $('#dcopy'); try { await navigator.clipboard.writeText(location.href); b.textContent = 'Copied'; } catch (e) { b.textContent = '#' + location.hash.slice(1); } setTimeout(() => b.textContent = 'Copy link', 1800); };

function wdiff(a, b) {
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/), n = A.length, m = B.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  let i = 0, j = 0, o = '';
  while (i < n && j < m) { if (A[i] === B[j]) { o += esc(A[i]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) { o += `<del>${esc(A[i++])}</del>`; } else { o += `<ins>${esc(B[j++])}</ins>`; } }
  while (i < n) o += `<del>${esc(A[i++])}</del>`; while (j < m) o += `<ins>${esc(B[j++])}</ins>`;
  return o.replace(/<\/del><del>/g, '').replace(/<\/ins><ins>/g, '');
}
const clauses = lg => lg.map((p, i) => `<p>${lg.length > 1 ? `(${String.fromCharCode(65 + i)}) ` : ''}${rt(p)}</p>`).join('');
function secHtml(id) {
  const s = SEC[id], art = D.articles.find(a => a.n === s.art);
  const tag = s.status === 'outline' ? '<span class="tag to">Outline · to be drafted</span>' : '<span class="tag td">Sample text for discussion</span>';
  let h = `<p style="margin:0 0 6px;color:var(--mute)">Article ${art.n}. ${esc(art.title)}</p><h2>${esc(s.title)}</h2><p>${tag}</p>`;
  if (s.status === 'outline') {
    h += `<div class="lab">What this section will cover</div><p style="font-size:17px">${auto(s.scope)}</p><div class="why">This section is part of the code's structure and has a permanent address already. Its text will be drafted with the rewrite team and reviewed in public drafts.</div>`;
  } else {
    if (s.who) h += `<p style="color:var(--mute)">Decided by: <b style="color:var(--ink)">${esc(s.who)}</b> · typical time ${s.days} days</p>`;
    h += `<div class="lab">In plain English</div><p style="font-size:17px">${auto(s.plain)}</p><div class="lab">The rule</div><div class="legal" id="lgl">${clauses(s.legal)}</div>`;
    const prev = (s.history || []).find(x => x.legal);
    if (prev) h += `<p><button class="btn" type="button" id="dif">Show changes from earlier text</button></p>`;
    h += `<div class="lab">Why this rule exists</div><div class="why">${auto(s.why)}</div>`;
    if (s.link) h += `<p style="margin-top:14px"><a class="btn" style="display:inline-block;text-decoration:none;color:var(--ink)" href="${s.link}">Open the ${({ '#uses': 'use table', '#terms': 'definitions', '#types': 'building types', '#process': 'review table' })[s.link] || 'district page'} →</a></p>`;
  }
  const back = Object.values(SEC).filter(x => x.id !== id && ((x.refs || []).includes(id) || (x.legal || []).join(' ').includes(`[[r:${id}`)));
  const refs = [...new Set((s.refs || []).map(r => SEC[r]).concat(back).filter(Boolean))];
  if (refs.length) h += `<div class="lab">Linked sections</div><div class="chips">${refs.map(x => `<a class="chip" href="#sec-${x.id}">§ ${x.number} ${esc(x.title)}</a>`).join('')}</div>`;
  if (s.terms?.length) h += `<div class="lab">Defined words used</div><div class="chips">${s.terms.map(t => `<span class="chip term" tabindex="0" data-t="${t}">${esc(T[t][0])}</span>`).join('')}</div>`;
  const pj = PJ.filter(p => p.steps.some(x => x.section === id)), us = D.uses.filter(u => u.section === id);
  if (pj.length) h += `<div class="lab">Used in these project guides</div><div class="chips">${pj.map(p => `<a class="chip" href="#project-${p.id}">${esc(p.title)}</a>`).join('')}</div>`;
  if (us.length) h += `<div class="lab">Uses governed</div><div class="chips">${us.map(u => `<a class="chip" href="#uses">${esc(u.name)}</a>`).join('')}</div>`;
  h += `<div class="lab">History</div>${s.history?.length ? `<ul class="hist">${s.history.map(x => `<li><span>${esc(x.date)}</span><span>${esc(x.note)}</span></li>`).join('')}</ul>` : '<p style="color:var(--mute)">No text yet.</p>'}`;
  h += `<div class="lab">Permanent address</div><p><code>#sec-${id}</code> <span style="color:var(--mute)">stays the same even if this section is renumbered.</span></p>`;
  return h;
}
function stdHtml(d, k) {
  const S = ST[k], vals = D.districts.filter(x => VAL[k](x) != null && (!['gf', 'tr', 'sb'].includes(k) || x[k])), mx = Math.max(...vals.map(x => VAL[k](x) || 0), 1);
  return `<p style="margin:0"><a href="#district-${d.id}">${d.code} ${esc(d.name)}</a></p><h2>${S.label}</h2><div class="big" style="margin:8px 0 4px">${esc(SHOW[k](d))}</div>${SUB[k] && SUB[k](d) ? `<p style="color:var(--mute);margin:0">${SUB[k](d)}</p>` : ''}
  <div class="lab">The rule</div><div class="legal"><p>${rt(stdLegal(d, k))}</p></div>
  <div class="lab">Why this rule exists</div><div class="why">${auto(S.why)}</div>
  ${S.measuredBy ? `<div class="lab">How it is measured</div><p>${rt('[[r:' + S.measuredBy + ']] ')}${esc(SEC[S.measuredBy].title)}</p>` : ''}
  ${VAL[k](d) != null && vals.length > 2 ? `<div class="lab">How ${d.code} compares${k === 'front' ? ' (minimum)' : ''}</div><div class="bars">${vals.map(x => `<a class="bar${x.id === d.id ? ' me' : ''}" href="#std-${x.id}-${k}"><b>${x.code}</b><div><i style="width:${(VAL[k](x) || 0) / mx * 100}%;background:${x.col}"></i></div><span>${VAL[k](x)} ${S.unit || ''}</span></a>`).join('')}</div>` : ''}
  <div class="lab">Where it lives</div><p>${rt(`[[r:district-${d.id}]]`)} ${d.code} ${esc(d.name)}, district standards table. Stored once; shown here, on the district page and in the site check.</p>`;
}
function typeHtml(t) {
  const ds = D.districts.filter(d => d.types.includes(t.id));
  return `<p style="margin:0"><a href="#types">Building types</a></p><h2>${esc(t.name)}</h2><div class="tbig">${drawType(t, TCOL[t.id])}</div><p style="font-size:17px">${auto(t.desc)}</p>
  <table><tbody><tr><td>Homes</td><td class="v">${esc(t.units)}</td></tr><tr><td>Typical width</td><td class="v">${esc(t.width)}</td></tr><tr><td>Stories</td><td class="v">${esc(t.stories)}</td></tr></tbody></table>
  <div class="lab">Allowed in</div><div class="chips">${ds.map(d => `<a class="chip" href="#district-${d.id}"><i style="background:${d.col}"></i>${d.code} ${esc(d.name)}</a>`).join('')}</div>
  <div class="lab">Governed by</div><div class="chips"><a class="chip" href="#sec-building-types">§ ${SEC['building-types'].number} Building types</a>${t.sec ? `<a class="chip" href="#sec-${t.sec}">§ ${SEC[t.sec].number} ${esc(SEC[t.sec].title)}</a>` : ''}</div>
  <div class="why" style="margin-top:18px">Type-specific standards (entrances, roof forms, unit counts) will be drafted for each type and stored on this record.</div>`;
}
document.addEventListener('click', e => {
  if (e.target.id === 'dif') { const s = SEC[location.hash.slice(5)], prev = s.history.find(x => x.legal); const on = e.target.dataset.on !== '1'; e.target.dataset.on = on ? '1' : ''; e.target.textContent = on ? 'Hide changes' : 'Show changes from earlier text'; $('#lgl').innerHTML = on ? prev.legal.map((p, i) => `<p>(${String.fromCharCode(65 + i)}) ${wdiff(p.replace(/\[\[r:[\w-]+\]\]/g, m => '§ ' + SEC[m.slice(4, -2)].number), (s.legal[i] || '').replace(/\[\[r:[\w-]+\]\]/g, m => '§ ' + SEC[m.slice(4, -2)].number))}</p>`).join('') + `<p class="cap" style="font-family:inherit">Compared with: ${esc(prev.note)}. <del>Removed</del> <ins>Added</ins></p>` : clauses(s.legal); return; }
  const tr = e.target.closest('tr[data-h]'); if (tr) location.hash = tr.dataset.h;
});
document.addEventListener('keydown', e => { const tr = e.target.closest && e.target.closest('tr[data-h]'); if (tr && e.key === 'Enter') location.hash = tr.dataset.h; });

/* ---------- term popover ---------- */
const pop = $('#pop'); let popT = null;
function showPop(el) { const t = T[el.dataset.t]; if (!t) return; pop.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1])} <a href="#terms" data-tj="${el.dataset.t}">All definitions</a>`; pop.style.display = 'block'; const r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight; let x = Math.min(Math.max(8, r.left), innerWidth - pw - 8), y = r.bottom + 8; if (y + ph > innerHeight - 8) y = r.top - ph - 8; pop.style.left = x + 'px'; pop.style.top = y + 'px'; popT = el; }
const hidePop = () => { pop.style.display = 'none'; popT = null; };
document.addEventListener('mouseover', e => { const t = e.target.closest('.term'); if (t) showPop(t); else if (popT && !e.target.closest('#pop')) hidePop(); });
document.addEventListener('click', e => { const t = e.target.closest('.term'); if (t) { e.preventDefault(); popT === t && pop.style.display === 'block' ? hidePop() : showPop(t); return; } const j = e.target.closest('[data-tj]'); if (j) { hidePop(); setTimeout(() => { const el = document.getElementById('term-' + j.dataset.tj); if (el) { document.querySelectorAll('dt.hl').forEach(x => x.classList.remove('hl')); el.classList.add('hl'); el.scrollIntoView({ block: 'center' }); } }, 30); return; } if (!e.target.closest('#pop')) hidePop(); });
document.addEventListener('focusin', e => { const t = e.target.closest && e.target.closest('.term'); if (t) showPop(t); });
addEventListener('scroll', hidePop, { passive: true });

/* ---------- search ---------- */
let IX = [];
function buildIndex() {
  PJ.forEach(p => IX.push({ k: 'Project', l: p.title, s: p.sub, h: '#project-' + p.id, x: p.keywords }));
  D.districts.forEach(d => IX.push({ k: 'District', l: d.code + ' ' + d.name, s: d.places, h: '#district-' + d.id, x: d.intent + ' ' + d.places }));
  D.buildingTypes.forEach(t => IX.push({ k: 'Building', l: t.name, s: t.desc, h: '#type-' + t.id, x: t.desc }));
  D.uses.filter(u => u.cells).forEach(u => { const al = DC.filter(id => u.cells[id]).map(id => DM[id].code); IX.push({ k: 'Use', l: u.name, s: u.pending ? 'To be decided' : al.length ? 'Allowed in ' + al.join(', ') : '', h: u.section ? '#sec-' + u.section : '#uses', x: u.keywords.join(' ') }); });
  Object.values(SEC).filter(s => !s.district).forEach(s => IX.push({ k: '§ ' + s.number, l: s.title, s: (s.plain || s.scope).slice(0, 90) + '…', h: '#sec-' + s.id, x: (s.plain || s.scope) + ' ' + (s.legal || []).join(' ') }));
  Object.entries(T).forEach(([id, t]) => IX.push({ k: 'Term', l: t[0], s: t[1].slice(0, 90), h: '#terms', x: t[1], tj: id }));
}
const res = $('#res'); let hi = 0;
const STOP = new Set(['i', 'a', 'an', 'the', 'to', 'can', 'my', 'on', 'in', 'of', 'for', 'do', 'how', 'what', 'is', 'add', 'want', 'build', 'put', 'up', 'open', 'where', 'need', 'allowed']);
function search() {
  const q = $('#q').value.toLowerCase().replace(/[“”"?]/g, '').trim(); if (!q || !D) { res.style.display = 'none'; return; }
  const w = q.split(/\s+/).filter(x => x && !STOP.has(x)), ws = w.length ? w : q.split(/\s+/);
  const hits = IX.map(e => { const L = e.l.toLowerCase(), X = (e.s + ' ' + e.x).toLowerCase(); let sc = 0; for (const t of ws) { const st = t.replace(/s$/, ''); if (L.includes(st)) sc += 3; else if (X.includes(st)) sc += 1; else return null; } return [sc + (e.k === 'Project' ? 1.5 : 0), e]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[1]); hi = 0;
  res.innerHTML = hits.length ? hits.map((e, i) => `<a href="${e.h}"${e.tj ? ` data-tj="${e.tj}"` : ''} class="${i === 0 ? 'on' : ''}"><em>${esc(e.k)}</em><span>${esc(e.l)}<small>${esc(e.s)}</small></span></a>`).join('') : '<p style="padding:12px 14px;margin:0;color:var(--mute)">Nothing found. Try “parking”, “porch” or “restaurant”.</p>';
  res.style.display = 'block';
}
$('#q').addEventListener('input', search); $('#q').addEventListener('focus', search);
$('#q').addEventListener('keydown', e => { const as = res.querySelectorAll('a'); if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && as.length) { e.preventDefault(); hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, i) => a.classList.toggle('on', i === hi)); } if (e.key === 'Enter' && as[hi]) { as[hi].click(); res.style.display = 'none'; $('#q').blur(); } if (e.key === 'Escape') res.style.display = 'none'; });
document.addEventListener('click', e => { if (!e.target.closest('.sw') || e.target.closest('#res a')) res.style.display = 'none'; });

/* ---------- router ---------- */
const VIEWS = ['map', 'projects', 'districts', 'types', 'uses', 'check', 'process', 'contents', 'terms', 'built'];
function show(v) { document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v)); document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + (v === 'project' ? 'projects' : v))); }
function base() { if (!document.querySelector('.view.on')) { const h = lastView; if (h.startsWith('district-')) { show('districts'); renderDist(); } else { show(VIEWS.includes(h) ? h : 'map'); } } }
function route() {
  const h = location.hash.slice(1) || 'map'; hidePop();
  if (h.startsWith('sec-') && SEC[h.slice(4)]) { base(); const s = SEC[h.slice(4)]; openDr('§ ' + s.number, secHtml(s.id)); return; }
  if (h.startsWith('std-')) { const [, di, k] = h.split('-'); const d = DM[di]; if (d && ST[k]) { base(); openDr('§ ' + d.section + ' · ' + d.code, stdHtml(d, k)); return; } }
  if (h.startsWith('type-') && BT[h.slice(5)]) { base(); if (lastView === 'map') { lastView = 'types'; show('types'); renderTypes(); } openDr('§ ' + SEC['building-types'].number, typeHtml(BT[h.slice(5)])); return; }
  closeDr();
  if (h.startsWith('district-') && DM[h.slice(9)]) { cur = h.slice(9); if (cmp === cur) cmp = ''; lastView = h; show('districts'); renderDist(); scrollTo(0, 0); return; }
  if (h.startsWith('project-')) { lastView = h; show('project'); renderProject(h.slice(8)); scrollTo(0, 0); return; }
  const v = VIEWS.includes(h) ? h : 'map'; lastView = v; show(v);
  if (v === 'districts') renderDist(); if (v === 'uses') renderUses(); if (v === 'check') runCheck(); if (v === 'types') renderTypes();
  scrollTo(0, 0);
}

/* ---------- boot ---------- */
fetch('code-data.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(data => {
  D = data; ST = D.standards; T = D.terms; DC = D.districtOrder; PJ = D.projects;
  D.articles.forEach(a => a.sections.forEach(s => { SEC[s.id] = Object.assign(s, { art: a.n }); }));
  D.districts.forEach(d => DM[d.id] = d); D.buildingTypes.forEach(t => BT[t.id] = t); D.frontages.forEach(f => FR[f.id] = f);
  $('#loading').remove();
  initStatic(); initMap(); initCheck(); buildIndex();
  addEventListener('hashchange', route); route();
}).catch(err => { $('#loading').textContent = 'The code data could not be loaded (' + err.message + '). Reload the page to try again.'; });
}
