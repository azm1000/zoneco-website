/* Beavercreek digital zoning code: rendering engine.
   Everything on the page is generated from code-data.json. */
{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let D, SEC = {}, NUM = {}, DM = {}, ST, T, DC, PJ, ALLD;
const fmt = n => Number(n).toLocaleString('en-US');

/* ---------- text: links, terms ---------- */
const rt = s => esc(s).replace(/\[\[(t|r):([\w-]+)(?:\|([^\]]+))?\]\]/g, (m, k, id, lab) => {
  if (k === 't') return T[id] ? `<span class="term" tabindex="0" data-t="${id}">${lab || T[id][0].toLowerCase()}</span>` : (lab || id);
  return SEC[id] ? `<a class="rl" href="#sec-${id}">§ ${SEC[id].number}${lab ? (lab[0] === '(' ? '' : ' ') + lab : ''}</a>` : (lab || id);
});
/* raw "§158.110(i)" in prose fields */
const lk = s => esc(s).replace(/§\s?(158\.\d{3,4})((?:\([a-zA-Z0-9]+\))*)/g, (m, n, sub) => NUM[n] ? `<a class="rl" href="#sec-${NUM[n].id}">§ ${n}${sub}</a>` : m);
const AUTO = [['accessory dwelling unit', 'accessory-dwelling-unit'], ['certificate of use compliance', 'certificate-of-use-compliance'], ['planned unit development', 'planned-unit-development-pud'], ['impervious surface', 'impervious-surface'], ['conditional use', 'conditional-use'], ['nonconforming use', 'nonconforming-use'], ['home occupation', 'home-occupation'], ['overlay district', 'overlay-district'], ['accessory use', 'accessory-use'], ['lot coverage', 'lot-coverage'], ['buildable area', 'buildable-area'], ['principal use', 'principal-use'], ['dwelling unit', 'dwelling-unit'], ['zoning permit', 'zoning-permit'], ['right-of-way', 'right-of-way'], ['build to line', 'setback-maximum-front'], ['site plan', 'site-plan'], ['lot width', 'lot-width'], ['variance', 'variance'], ['setback', 'setback'], ['buffer', 'buffer'], ['screening', 'screening'], ['opaque', 'opaque'], ['townhouse', 'townhouse'], ['driveway', 'driveway'], ['frontage', 'frontage'], ['story', 'story'], ['family', 'family']];
const AUTO_RE = new RegExp('\\b(' + AUTO.map(a => a[0].replace(/-/g, '\\-')).join('|') + ')(s?)\\b', 'gi');
const termify = (html, used) => html.replace(/(<a[^>]*>.*?<\/a>|<[^>]+>)|([^<]+)/g, (m, tag, txt) => tag ? tag : txt.replace(AUTO_RE, (w, b) => { const id = AUTO.find(a => a[0] === b.toLowerCase())[1]; if (used.has(id) || !T[id]) return w; used.add(id); return `<span class="term" tabindex="0" data-t="${id}">${w}</span>`; }));
const auto = (s, used = new Set()) => termify(rt(s), used);

/* ---------- standards ---------- */
const isO = d => !!d.overlay;
const stdKeys = d => isO(d) ? ['lw', 'dens', 'btl', 'side', 'sidec', 'rear', 'h', 'cov', 'isr'] : ['lw', 'area', 'front', 'side'].concat(d.sidec ? ['sidec'] : [], ['rear', 'h'], d.cov ? ['cov'] : [], d.isr ? ['isr'] : []);
const SHOW = {
  lw: d => d.lw5 ? `${d.lw} / ${d.lw5} ft` : d.lw + ' ft', area: d => d.areaT, front: d => d.front + ' ft', btl: d => d.btl + ' ft', side: d => d.side + ' ft', sidec: d => d.sidec + ' ft', rear: d => d.rear + ' ft', h: d => d.h + ' ft', cov: d => d.cov + '%', isr: d => d.isr + '%', dens: d => d.dens + ' per acre'
};
const SUB = {
  lw: d => (d.lw5 ? '2–4 units / 5 or more units' : 'Minimum') + (d.fn?.lw ? '; see note' : ''), area: d => 'Minimum' + (d.fn?.area ? '; see note' : ''), front: d => 'Minimum' + (d.fn?.front ? '; see note' : ''), btl: () => 'Front build-to line, from the right-of-way', side: d => 'Minimum, each side' + (d.fn?.side ? '; see note' : ''), sidec: () => 'Minimum, both sides together', rear: d => 'Minimum' + (d.fn?.rear ? '; see note' : ''), h: () => 'Maximum', cov: d => d.cu ? 'Maximum, conditional uses only' : 'Maximum', isr: d => d.cu ? 'Maximum, conditional uses only' : 'Maximum', dens: () => 'Maximum dwelling units per acre'
};
const VAL = { lw: d => d.lw, area: d => d.area, front: d => d.front, btl: d => d.btl, side: d => d.side, sidec: d => d.sidec, rear: d => d.rear, h: d => d.h, cov: d => d.cov, isr: d => d.isr, dens: d => d.dens };
const vfmt = (k, v) => k === 'area' ? (v >= 43560 ? +(v / 43560).toFixed(1) + ' ac' : fmt(v) + ' sf') : v + (ST[k].unit === '%' ? '%' : k === 'dens' ? '/ac' : ' ft');
const txt = c => c[0] === '#' ? '#0D1B29' : c;
const dSq = d => `<span class="sq" style="background:${d.col};color:${d.dark ? '#fff' : '#0D1B29'}">${d.code}</span>`;
const dChip = d => `<span class="dc" style="background:${d.col};color:${d.dark ? '#fff' : '#0D1B29'}">${d.code}</span>`;

/* ---------- icons ---------- */
const ICON = {
  shed: '<rect x="8" y="20" width="28" height="18" fill="#9CC9EC"/><path d="M4 22 22 8l18 14" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="17" y="27" width="10" height="11" fill="#006DB0"/>',
  fence: '<path d="M6 16l3-5 3 5v22H6zM16 16l3-5 3 5v22h-6zM26 16l3-5 3 5v22h-6zM36 16l3-5 3 5v22h-6z" fill="#F5D547" stroke="currentColor" stroke-width="1.5"/><path d="M4 22h40M4 32h40" stroke="currentColor" stroke-width="2"/>',
  adu: '<rect x="4" y="18" width="24" height="20" fill="#FFE57A"/><rect x="28" y="24" width="12" height="14" fill="#F5C330"/><path d="M2 20 16 8l14 12M26 25l7-6 8 6" fill="none" stroke="currentColor" stroke-width="2.5"/>',
  home: '<rect x="7" y="18" width="30" height="20" fill="#FFE57A"/><path d="M3 20 22 5l19 15" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="12" y="24" width="10" height="7" fill="#006DB0"/><rect x="26" y="24" width="7" height="14" fill="currentColor"/>',
  pool: '<rect x="5" y="14" width="34" height="22" rx="4" fill="#6FB9EC"/><path d="M8 24c4-3 6 3 10 0s6 3 10 0 6 3 10 0" fill="none" stroke="#fff" stroke-width="2"/><path d="M2 12h40" stroke="currentColor" stroke-width="2.5"/>',
  shop: '<rect x="4" y="12" width="36" height="26" fill="#EE8A85"/><rect x="8" y="22" width="12" height="16" fill="var(--pn)"/><rect x="24" y="20" width="12" height="10" fill="var(--pn)"/><path d="M2 12h40" stroke="currentColor" stroke-width="3"/>',
  scale: '<path d="M22 6v32M10 38h24M8 14h28" stroke="currentColor" stroke-width="2.5"/><path d="M8 14l-5 12h10zM36 14l-5 12h10z" fill="#F5D547" stroke="currentColor" stroke-width="1.5"/>',
  map: '<path d="M4 10l12-4 12 4 12-4v28l-12 4-12-4-12 4z" fill="#9CC9EC" stroke="currentColor" stroke-width="2"/><path d="M16 6v28M28 10v28" stroke="currentColor" stroke-width="2"/>'
};

/* ---------- envelope: plan over section, shared depth axis ---------- */
function drawEnv(svg, d, lot, b, chk) {
  const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
  const mL = 58, mR = W < 520 ? 66 : 74, mT = 30, gap = 46, mB = 34;
  const hmax = Math.max(d.h, b.h) * 1.15;
  const s = Math.min((W - mL - mR) / lot.d, (H - mT - gap - mB) / (lot.w + hmax));
  const x0 = mL + ((W - mL - mR) - lot.d * s) / 2, py = mT, pw = lot.w * s, g = py + pw + gap + hmax * s;
  const X = f => x0 + f * s;
  const fMin = isO(d) ? 0 : d.front, btl = isO(d) ? d.btl : null;
  const bc = !chk || chk.ok ? d.col : '#F2848E';
  let o = `<defs><pattern id="hz-${svg.id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v6" stroke="${d.col}" stroke-width="2.5"/></pattern></defs>`;
  const hz = `url(#hz-${svg.id})`;
  o += `<rect x="${x0 - 26}" y="${py - 6}" width="20" height="${pw + 12}" fill="var(--pn2)"/><text x="${x0 - 16}" y="${py + pw / 2}" text-anchor="middle" transform="rotate(-90 ${x0 - 16} ${py + pw / 2})">Street</text>`;
  o += `<rect x="${x0}" y="${py}" width="${lot.d * s}" height="${pw}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`;
  const bx = X(fMin), bw = Math.max(0, (lot.d - fMin - d.rear) * s), by = py + d.side * s, bh = Math.max(0, (lot.w - 2 * d.side) * s);
  o += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${hz}" opacity=".55"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="var(--ink)" stroke-dasharray="5 4"/>`;
  if (btl != null) o += `<rect x="${X(0)}" y="${py}" width="${btl * s}" height="${pw}" fill="${d.col}" opacity=".3"/><line x1="${X(btl)}" y1="${py}" x2="${X(btl)}" y2="${py + pw}" stroke="var(--ink)" stroke-width="2"/>`;
  const bL = X(b.f), bT = py + (chk ? b.sl : (lot.w - b.bw) / 2) * s;
  o += `<rect x="${bL}" y="${bT}" width="${b.bd * s}" height="${b.bw * s}" fill="${bc}" stroke="var(--ink)" stroke-width="1.5"/>`;
  o += `<text x="${x0}" y="${py - 10}">Plan · lot ${fmt(lot.w)} × ${fmt(lot.d)} ft</text>`;
  o += `<text x="${X(lot.d) + 6}" y="${py + pw / 2}">rear ${d.rear}</text>`;
  o += `<text x="${X(lot.d) - 6}" y="${py + Math.max(d.side * s / 2, 6) + 4}" text-anchor="end">side ${d.side}</text>`;
  o += `<text x="${x0 + 4}" y="${py + pw + 16}">${btl != null ? `build-to line ${btl} ft` : `front ${d.front} ft`}</text>`;
  o += `<line x1="${x0 - 26}" y1="${g}" x2="${X(lot.d) + 10}" y2="${g}" stroke="var(--ink)" stroke-width="2"/>`;
  const env = `M${X(fMin)} ${g}V${g - d.h * s}H${X(lot.d - d.rear)}V${g}`;
  o += `<path d="${env}" fill="${hz}" opacity=".45"/><path d="${env}" fill="none" stroke="var(--ink)" stroke-dasharray="5 4"/>`;
  o += `<path d="M${bL} ${g}V${g - b.h * s}H${bL + b.bd * s}V${g}Z" fill="${bc}" stroke="var(--ink)" stroke-width="1.5"/>`;
  o += `<line x1="${X(lot.d - d.rear) + 8}" y1="${g - d.h * s}" x2="${X(lot.d) + 4}" y2="${g - d.h * s}" stroke="var(--ink)"/><text x="${X(lot.d) + 6}" y="${g - d.h * s + 4}">${d.h} ft</text>`;
  o += `<text x="${x0}" y="${g - hmax * s - 8}">Section · max. height ${d.h} ft</text>`;
  o += `<text x="${x0}" y="${g + 20}">0</text><text x="${X(lot.d)}" y="${g + 20}" text-anchor="end">${fmt(lot.d)} ft</text>`;
  svg.innerHTML = o;
}
const roF = new ResizeObserver(en => en.forEach(x => x.target._go && x.target._go()));

/* ---------- home ---------- */
function initMap() {
  fetch('map.svg').then(r => r.ok ? r.text() : '').then(t => { if (t) $('#mapw').insertAdjacentHTML('afterbegin', t); }).catch(() => {});
  $('#tasks').innerHTML = `<a class="task" href="#compare"><svg viewBox="0 0 44 44" aria-hidden="true"><rect x="4" y="10" width="15" height="24" rx="2" fill="var(--pn2)" stroke="currentColor" stroke-width="2"/><rect x="25" y="10" width="15" height="24" rx="2" fill="#9CC9EC" stroke="currentColor" stroke-width="2"/><path d="M17 22h10M24 18l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2.5"/></svg><span><b>See what changes for my property</b><small>Today's code compared with the draft</small></span></a>` + PJ.slice(0, 5).map(p => `<a class="task" href="#project-${p.id}"><svg viewBox="0 0 44 44" aria-hidden="true">${ICON[p.icon]}</svg><span><b>${esc(p.title)}</b><small>${esc(p.sub)}</small></span></a>`).join('') + `<a class="task" href="#projects"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="16" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M15 22h14M23 16l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.5"/></svg><span><b>More project guides</b><small>Pools, variances, rezoning</small></span></a>`;
  $('#dgrid').innerHTML = ALLD.map(d => `<a class="dcard" href="#district-${d.id}">${dSq(d)}<span><b>${esc(d.name)}</b><small>§ ${d.section}${isO(d) ? ' · optional overlay' : ''}</small></span></a>`).join('');
}

/* ---------- districts ---------- */
let cur = 'r1b', cmp = '';
const usesIn = (id, set) => D.uses.filter(u => u.cells && !u.pending && set.includes(u.cells[id]) && u.cells[id]);
function renderDist() {
  const d = DM[cur], c = cmp && DM[cmp];
  document.querySelectorAll('#dchips .chip').forEach(x => x.classList.toggle('on', x.dataset.d === cur));
  const keys = stdKeys(d), pend = D.uses.filter(u => u.pending).length;
  const ex = d.ex;
  $('#dist').innerHTML = `<div class="dh">${dSq(d)}<div><h2>${d.code} ${esc(d.name)}</h2><span style="color:var(--mute)"><a class="rl" href="#sec-${d.sec}">§ ${d.section}</a>${isO(d) ? ' · optional overlay, applies when elected through site plan review (' + lk('§158.908') + ')' : ''}</span></div></div><p class="lede">${auto(d.purpose)}</p>
  <div class="grid2" style="margin-top:14px"><div class="panel"><div class="fig" id="dfig"><svg id="dsvg" role="img" aria-label="Plan and section of a typical ${d.code} lot"></svg></div><p class="cap">Dashed: the area and height the standards allow. Solid: an example building. Drawn to scale on a ${fmt(ex.w)} × ${fmt(ex.d)} ft lot${isO(d) ? '; the shaded band is the area in front of the build-to line' : ''}.</p></div>
  <div><div class="flt" style="margin:0 0 6px"><label for="cmp" style="font-weight:600;font-size:14px">Compare with</label><select id="cmp"><option value="">None</option>${ALLD.filter(x => x.id !== cur).map(x => `<option value="${x.id}"${x.id === cmp ? ' selected' : ''}>${x.code} ${esc(x.name)}</option>`).join('')}</select></div>
  <table class="std"><thead><tr><th>Standard</th><th class="v">${d.code}</th>${c ? `<th class="v">${c.code}</th>` : ''}</tr></thead><tbody>${keys.map(k => `<tr data-h="std-${d.id}-${k}" tabindex="0"><td>${ST[k].label}</td><td class="v"><b>${esc(SHOW[k](d))}</b><small>${esc(SUB[k](d))}</small></td>${c ? `<td class="v">${VAL[k](c) != null ? esc(SHOW[k](c)) : '—'}</td>` : ''}</tr>`).join('')}</tbody></table>
  <p class="cap">Click a row for the exact table entry, footnotes and how it is measured.</p></div></div>
  <div class="two sec"><div><h3>Design standards</h3><p>${!d.arch ? 'No architectural design standards are assigned to this district in the draft.' : isO(d) ? `The general standards in <a class="rl" href="#sec-${NUM['158.304'].id}">§ 158.304</a>, plus the overlay's own architectural and site design standards in <a class="rl" href="#sec-${d.sec}">§ ${d.section}</a>.` : `New development follows <a class="rl" href="#sec-${NUM['158.304'].id}">§ 158.304${esc(d.arch)}</a>: ${esc({ '(a)': 'one- and two-family residential buildings', '(b)': 'multi-family residential buildings', '(c)': 'commercial buildings', '(a) or (b)': 'one-, two- or multi-family buildings, whichever applies' }[d.arch] || '')}.`}</p>
  <h3 style="margin-top:20px">Footnotes to the table</h3><ol style="padding-left:1.2em;margin:8px 0">${(DM[cur].sec && SEC[d.sec].tables[0].notes || []).map(n => `<li style="margin:6px 0">${lk(n.replace(/^\d+ /, ''))}</li>`).join('')}</ol></div>
  <div>${isO(d) ? `<h3>Uses</h3><p>An overlay does not change the uses allowed. They come from the underlying zone in the <a href="#uses">use table</a>.</p>` : `<h3>Uses allowed by right</h3><div class="chips sm" style="margin-top:10px">${usesIn(d.id, ['P', 'PS']).map(u => `<a class="chip" href="${u.section ? '#sec-' + u.section : '#uses'}">${esc(u.name)}${u.cells[d.id] === 'PS' ? ' <span class="tag td">PS</span>' : ''}</a>`).join('') || '<span style="color:var(--mute)">None confirmed yet</span>'}</div>
  <h3 style="margin-top:20px">Conditional uses (hearing)</h3><div class="chips sm" style="margin-top:10px">${usesIn(d.id, ['C']).map(u => `<a class="chip" href="#sec-${NUM['158.910'].id}">${esc(u.name)}</a>`).join('') || '<span style="color:var(--mute)">None confirmed yet</span>'}</div>
  <p class="flag" style="margin-top:16px">${pend} more uses in the table carry letters for some zones, but which zones is still to be confirmed from the PDF of the draft. <a href="#uses">See the use table</a>.</p>`}</div></div>`;
  const sv = $('#dsvg');
  sv._go = () => drawEnv(sv, d, { w: ex.w, d: ex.d }, { f: ex.f, bw: ex.bw, bd: ex.bd, h: ex.h });
  roF.observe(sv); sv._go();
  $('#cmp').onchange = e => { cmp = e.target.value; renderDist(); };
}


/* ---------- today vs. draft ---------- */
const VB = { tighter: 'Stricter', looser: 'More flexible', new: 'New rule', changed: 'Changed', dropped: 'Not in draft', same: 'Same' };
const CL = { lw: 'Lot width', area: 'Lot area', front: 'Front setback', side: 'Side setback, each', sidec: 'Side setbacks, combined', rear: 'Rear setback', h: 'Height', cov: 'Building coverage', isr: 'Hard surfaces (impervious)', floor: 'Minimum house size', buf: 'Separation from other homes' };
const curChip = c => `<span class="dc" style="background:var(--pn2);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)">${esc(c.id)}</span>`;
const curSq = c => `<span class="sq" style="background:var(--pn2);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)">${esc(c.id)}</span>`;
let curSel = 'R-1B';
function renderCompare() {
  const C = D.current, c = C.districts.find(x => x.id === curSel) || C.districts[0], p = c.to && DM[c.to];
  $('#cmpd').value = c.id;
  const n = c.rows.filter(r => r.v && r.v !== 'same').length;
  const head = `<div class="cmph">${curSq(c)}<span class="arw" aria-hidden="true">→</span>${p ? dSq(p) : '<span class="gone">Not in the draft</span>'}<div><h2 style="font-size:clamp(22px,2.4vw,28px)">${p ? (c.st === 'renamed' ? `${esc(c.id)} becomes ${p.code} ${esc(p.name)}` : `${p.code} ${esc(p.name)} stays`) : `${esc(c.id)} ${esc(c.name)} is not carried forward`}</h2><span style="color:var(--mute)">Today: <a class="rl" href="${esc(C.src.url)}">§ ${c.num}</a> · Draft: ${p ? `<a class="rl" href="#sec-${p.sec}">§ ${p.section}</a>` : 'no counterpart'}${p ? ` · ${n ? n + ' standard' + (n > 1 ? 's' : '') + ' change' + (n > 1 ? '' : 's') : 'no standard changes'}` : ''}</span></div></div>`;
  const chg = `${engNote()}<ul class="chg">${c.changes.map((x, i) => `<li>${cardHtml(c.id + ':' + i, `<span>${lk(x)}</span>`)}</li>`).join('')}</ul>`;
  const tbl = `<div class="scroll" style="margin-top:20px"><table class="cmpt"><thead><tr><th>Standard</th><th class="cv">Today</th><th class="cv">Draft${p ? ' (' + p.code + ')' : ''}</th><th>Change</th></tr></thead><tbody>${c.rows.map(r => {
    const link = p && ST[r.k] && stdKeys(p).includes(r.k) ? `<a href="#std-${p.id}-${r.k}" style="color:inherit">${esc(r.new)}</a>` : esc(r.new ?? '—');
    return `<tr class="${r.v || ''}"><td>${CL[r.k]}</td><td class="cv">${esc(r.cur)}</td><td class="cv">${p ? link : '—'}</td><td>${r.v ? `<span class="vb v-${r.v}">${VB[r.v]}</span>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('#cmpout').innerHTML = `<div class="panel">${head}${chg}${tbl}${p ? `<p style="margin:16px 0 0"><a href="#district-${p.id}">See the ${p.code} district page, drawn to scale →</a></p>` : ''}</div>`;
  document.querySelectorAll('#cw a[data-c]').forEach(a => a.classList.toggle('on', a.dataset.c === c.id));
}
function initCompare() {
  const C = D.current;
  $('#cmpd').innerHTML = C.districts.map(c => `<option value="${esc(c.id)}">${esc(c.id)} ${esc(c.name)}</option>`).join('');
  $('#cmpd').onchange = e => { location.hash = 'compare-' + e.target.value.toLowerCase(); };
  const ST2 = { same: 'Same code', renamed: 'Renamed', removed: 'Not in the draft' };
  $('#cw').innerHTML = C.districts.map(c => { const p = c.to && DM[c.to], n = c.rows.filter(r => r.v && r.v !== 'same').length;
    return `<a href="#compare-${esc(c.id.toLowerCase())}" data-c="${esc(c.id)}"><span>${curChip(c)} ${esc(c.name)}</span><span class="arw" aria-hidden="true">→</span><span>${p ? dChip(p) + ' ' + esc(p.name) : '<span class="none">No counterpart</span>'}</span><small>${ST2[c.st]}${p ? ' · ' + (n ? n + ' change' + (n > 1 ? 's' : '') : 'standards unchanged') : ''}</small><span class="vb ${c.st === 'removed' ? 'v-dropped' : c.st === 'renamed' ? 'v-changed' : 'v-same'}">${c.st === 'removed' ? 'Removed' : c.st === 'renamed' ? 'Renamed' : 'Kept'}</span></a>`; }).join('')
    + C.new.map(x => { const p = DM[x.to]; return `<a href="#district-${p.id}"><span class="none">Not in today's code</span><span class="arw" aria-hidden="true">→</span><span>${dChip(p)} ${esc(p.name)}</span><small>${esc(x.text)}</small><span class="vb v-new">New</span></a>`; }).join('');
  $('#cmpsrc').innerHTML = `Today's code: <a href="${esc(C.src.url)}">Beavercreek Zoning Code, Chapter 158, effective March 26, 2025</a> (district sections §158.030–158.044 and Appendix A). Draft: Version 2, November 30, 2026, not adopted. A summary, not legal advice.`;
}


/* ---------- engagement pilot (reviewers react to each change) ---------- */
const BIG = [
  ['q-house', 'One minimum house size', 'Every new detached house must have at least 1,200 sq ft of floor area. Today the minimum is 1,000 sq ft in R-1B and 1,600 sq ft in R-1AA.', '158.305'],
  ['q-lots', 'Narrower lots for 3- and 4-unit buildings', 'In R-3 and R-4, buildings with 3 or 4 homes could sit on 100-ft-wide lots. Today they need 125 ft.', '158.210'],
  ['q-overlay', 'Optional mixed-use overlays', 'In Land Use Plan focus areas, owners could choose the MXC or NMX standards: buildings near the street, homes above shops, parking to the side or rear.', '158.219'],
  ['q-design', 'Design standards for new buildings', 'New houses, apartment buildings and commercial buildings would meet standards for materials, windows on street walls, garages and entrances.', '158.304'],
  ['q-b1', 'Retiring the B-1, ORP-1, RP-1 and I-2 districts', 'Four current districts have no counterpart in the draft. Their properties would be placed in other districts on the new zoning map.', null]
];
const RL = { support: 'Support', unsure: 'Not sure', concern: 'Concerned' };
const OPENW = new Set(); let engPending = false;
const E = { db: null, user: null, uid: null, canWrite: null, admin: false, votes: {}, mine: { r: {} }, note: { w: {}, other: '' }, notes: {}, state: 'loading', names: {} };
const tally = cid => { const t = { support: 0, unsure: 0, concern: 0, n: 0 }; for (const v of Object.values(E.votes)) { const r = v && v.r && v.r[cid]; if (RL[r]) { t[r]++; t.n++; } } return t; };
const pct = (a, n) => n ? Math.round(a / n * 100) : 0;
function resHtml(cid) {
  const t = tally(cid); if (!t.n) return '';
  return `<div class="er"><div class="sb" role="img" aria-label="${pct(t.support, t.n)}% support, ${pct(t.unsure, t.n)}% not sure, ${pct(t.concern, t.n)}% concerned"><i class="s" style="width:${pct(t.support, t.n)}%"></i><i class="u" style="width:${pct(t.unsure, t.n)}%"></i><i class="c" style="width:${pct(t.concern, t.n)}%"></i></div><span>${pct(t.support, t.n)}% support · ${pct(t.concern, t.n)}% concerned · ${t.n} reviewer${t.n > 1 ? 's' : ''}</span></div>`;
}
function cardHtml(cid, inner) {
  const mine = E.mine.r[cid], live = E.state === 'ready', dis = !live || E.canWrite === false ? ' disabled' : '';
  const why = (E.note.w || {})[cid] || '';
  return `<div class="ec" data-cid="${esc(cid)}">${inner}${live ? `<div class="eb" role="group" aria-label="Your view on this change">${Object.entries(RL).map(([k, l]) => `<button type="button" data-r="${k}" aria-pressed="${mine === k}"${dis}>${l}</button>`).join('')}</div>${mine || E.admin ? resHtml(cid) : ''}${mine && E.canWrite !== false ? `<details class="why" data-w="${esc(cid)}"${why || OPENW.has(cid) ? ' open' : ''}><summary>${why ? 'Your reason' : 'Add a reason (optional)'}</summary><textarea maxlength="600" aria-label="Why?" placeholder="What should the project team know?">${esc(why)}</textarea><div class="row"><button class="btn" type="button" data-save="${esc(cid)}">Save reason</button><span class="st"></span></div></details>` : ''}` : ''}</div>`;
}
function engNote() {
  if (E.state === 'loading') return '<div class="eng">Connecting to the reviewer feedback…</div>';
  if (E.state !== 'ready') return '<div class="eng"><b>Reviewer pilot.</b> Feedback on these changes is open to invited reviewers signed in to Claude. Open this page from your invitation to respond.</div>';
  if (E.canWrite === false) return '<div class="eng"><b>Reviewer pilot.</b> You can read the comparison, but your access does not allow responses. Ask the project team for Contributor access.</div>';
  return `<div class="eng"><b>Reviewer pilot: tell us what you think.</b> Tap Support, Not sure or Concerned for each change. Your reactions are counted with other reviewers'; reasons and comments are seen by the project team with your name.</div>`;
}
let qv = Promise.resolve(), dirtyV = false, writingV = false;
function saveVotes() { dirtyV = true; if (writingV) return; writingV = true; (async () => { while (dirtyV) { dirtyV = false; try { await E.db.doc('votes/' + E.uid).set(JSON.parse(JSON.stringify(E.mine))); } catch (e) { if (e && e.code === 'invalid_argument') { E.canWrite = false; rerenderEng(); } break; } } writingV = false; })(); }
let writingN = false, dirtyN = false;
function saveNote(cb) { dirtyN = true; if (writingN) return; writingN = true; (async () => { let ok = true; while (dirtyN) { dirtyN = false; try { await E.db.doc('notes/' + E.uid).set(JSON.parse(JSON.stringify(E.note))); } catch (e) { ok = false; break; } } writingN = false; cb && cb(ok); })(); }
function vote(cid, r) {
  const m = JSON.parse(JSON.stringify(E.mine)); m.r = m.r || {};
  if (m.r[cid] === r) delete m.r[cid]; else m.r[cid] = r;
  m.d = curSel; m.t = Date.now(); E.mine = m; saveVotes(); rerenderEng();
}
function renderBig() {
  $('#bigq').innerHTML = BIG.map(([id, t, d, sec]) => cardHtml(id, `<h3>${esc(t)}</h3><p style="margin:0">${esc(d)}${sec && NUM[sec] ? ` <a class="rl" href="#sec-${NUM[sec].id}">§ ${sec}</a>` : ''}</p>`)).join('');
  const live = E.state === 'ready' && E.canWrite !== false;
  $('#oth').innerHTML = `<h3>Anything else we should know?</h3>${live ? `<textarea maxlength="2000" id="othx" aria-label="Other comments" placeholder="Anything about the draft, your neighborhood or how the code reads">${esc(E.note.other || '')}</textarea><div class="row"><button class="btn" type="button" id="othsave">Save comment</button><span class="st" id="othst"></span></div>` : `<p style="color:var(--mute);margin:6px 0 0">Open to invited reviewers during the pilot.</p>`}`;
}
async function renderStaff() {
  const el = $('#staff'); if (!E.admin || E.state !== 'ready') { el.hidden = true; return; }
  el.hidden = false;
  const items = [];
  D.current.districts.forEach(c => c.changes.forEach((x, i) => items.push([c.id + ':' + i, c.id, x])));
  BIG.forEach(b => items.push([b[0], 'Citywide', b[1]]));
  const people = Object.keys(E.votes).filter(k => E.votes[k] && Object.keys(E.votes[k].r || {}).length);
  const byD = {}; people.forEach(k => { const d = E.votes[k].d || '—'; byD[d] = (byD[d] || 0) + 1; });
  const rows = items.map(([cid, d, x]) => [cid, d, x, tally(cid)]).filter(r => r[3].n).sort((a, b) => b[3].n - a[3].n);
  const ids = Object.keys(E.notes); let ps = {}; try { ps = ids.length && E.user && E.user.profiles ? await E.user.profiles(ids) : {}; } catch (e) {}
  const nm = id => (ps[id] && ps[id].name) || 'A reviewer';
  const lab = cid => { const it = items.find(i => i[0] === cid); return it ? it[1] + ': ' + it[2] : cid; };
  const cms = [];
  ids.forEach(id => { const n = E.notes[id] || {}; Object.entries(n.w || {}).forEach(([cid, t]) => t && cms.push([id, cid, t, (E.votes[id] && E.votes[id].r || {})[cid]])); if (n.other) cms.push([id, 'other', n.other, null]); });
  el.innerHTML = `<h2 class="sec">What we heard <span class="tag td" style="vertical-align:6px">Project team only</span></h2>
  <p class="lede">${people.length} reviewer${people.length === 1 ? '' : 's'} have responded${people.length ? ': ' + Object.entries(byD).map(([d, n]) => `${esc(d)} ${n}`).join(', ') : ''}. Only Editors and the owner see this section and the reasons.</p>
  <p><button class="btn" type="button" id="csv">Copy results as CSV</button></p>
  ${rows.length ? `<div class="scroll"><table><thead><tr><th>Change</th><th class="n">Support</th><th class="n">Not sure</th><th class="n">Concerned</th><th class="n">Responses</th></tr></thead><tbody>${rows.map(([cid, d, x, t]) => `<tr><td><b>${esc(d)}</b> ${esc(x)}</td><td class="n">${t.support}</td><td class="n">${t.unsure}</td><td class="n">${t.concern}</td><td class="n">${t.n}</td></tr>`).join('')}</tbody></table></div>` : '<p style="color:var(--mute)">No responses yet.</p>'}
  <h3 style="margin-top:22px">Reasons and comments (${cms.length})</h3>${cms.map(([id, cid, t, r]) => `<div class="cm">${esc(t)}<small>${esc(nm(id))} · ${cid === 'other' ? 'General comment' : esc(lab(cid))}${r ? ' · ' + RL[r] : ''}</small></div>`).join('') || '<p style="color:var(--mute)">None yet.</p>'}`;
  $('#csv').onclick = async e => {
    const q = s => '"' + String(s ?? '').replace(/"/g, '""') + '"';
    const lines = [['item', 'district', 'change', 'support', 'not_sure', 'concerned', 'responses'].join(',')].concat(items.map(([cid, d, x]) => { const t = tally(cid); return [cid, d, x, t.support, t.unsure, t.concern, t.n].map(q).join(','); }));
    lines.push('', ['reviewer', 'item', 'reaction', 'comment'].join(','));
    cms.forEach(([id, cid, t, r]) => lines.push([nm(id), cid, r ? RL[r] : '', t].map(q).join(',')));
    const b = e.currentTarget; try { await navigator.clipboard.writeText(lines.join('\n')); b.textContent = 'Copied'; } catch (er) { b.textContent = 'Copy not available here'; } setTimeout(() => b.textContent = 'Copy results as CSV', 1800);
  };
}
function rerenderEng() {
  const a = document.activeElement; if (a && a.tagName === 'TEXTAREA' && a.closest('#v-compare')) { engPending = true; renderStaff(); return; }
  engPending = false; if (document.querySelector('#v-compare.on')) { renderCompare(); } renderBig(); renderStaff();
}
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details[data-w]')) { d.open ? OPENW.add(d.dataset.w) : OPENW.delete(d.dataset.w); } }, true);
document.addEventListener('focusout', e => { if (engPending && e.target.tagName === 'TEXTAREA') setTimeout(() => { const a = document.activeElement; if (!(a && a.tagName === 'TEXTAREA')) rerenderEng(); }, 200); });
async function initEngage() {
  renderBig();
  const C = window.claude; if (!C || !C.use) { E.state = 'off'; rerenderEng(); return; }
  const timer = setTimeout(() => { if (E.state === 'loading') { E.state = 'off'; rerenderEng(); } }, 10000);
  try {
    const [db, user] = await Promise.all([C.use('db'), C.use('user')]);
    E.db = db; E.user = user;
    if (!db || !user) { E.state = 'off'; clearTimeout(timer); rerenderEng(); return; }
    E.uid = await user.id(); E.canWrite = await user.can('data.write'); E.admin = !!(await user.canEdit());
    if (!E.uid) { E.state = 'off'; clearTimeout(timer); rerenderEng(); return; }
    db.collection('votes').onSnapshot(s => { clearTimeout(timer); const v = {}; s.docs.forEach(d => { if (d.exists) v[d.id] = d.data(); }); E.votes = v; if (!writingV && v[E.uid]) E.mine = JSON.parse(JSON.stringify(v[E.uid])); E.mine.r = E.mine.r || {}; E.state = 'ready'; rerenderEng(); }, () => { clearTimeout(timer); E.state = 'off'; rerenderEng(); });
    db.doc('notes/' + E.uid).onSnapshot(d => { if (!writingN && d.exists) { E.note = JSON.parse(JSON.stringify(d.data())); E.note.w = E.note.w || {}; rerenderEng(); } }, () => {});
    if (E.admin) db.collection('notes').onSnapshot(s => { const n = {}; s.docs.forEach(d => { if (d.exists) n[d.id] = d.data(); }); E.notes = n; renderStaff(); }, () => {});
  } catch (e) { clearTimeout(timer); E.state = 'off'; rerenderEng(); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('.eb button[data-r]'); if (b && !b.disabled) { vote(b.closest('[data-cid]').dataset.cid, b.dataset.r); return; }
  const s = e.target.closest('[data-save]'); if (s) { const cid = s.dataset.save, ta = s.closest('.why').querySelector('textarea'), st = s.parentElement.querySelector('.st'); E.note.w = E.note.w || {}; E.note.w[cid] = ta.value.trim(); E.note.t = Date.now(); st.textContent = 'Saving…'; saveNote(ok => { st.textContent = ok ? 'Saved' : 'Could not save'; }); return; }
  if (e.target.id === 'othsave') { E.note.other = $('#othx').value.trim(); E.note.t = Date.now(); $('#othst').textContent = 'Saving…'; saveNote(ok => { const x = $('#othst'); if (x) x.textContent = ok ? 'Saved' : 'Could not save'; }); }
});

/* ---------- uses ---------- */
const LAB = { P: 'permitted', PS: 'permitted with special standards', C: 'conditional use', A: 'accessory use' };
const runs = t => { const o = []; for (const x of t) { if (o.length && o[o.length - 1][0] === x) o[o.length - 1][1]++; else o.push([x, 1]); } return o.map(([x, n]) => n > 1 ? `${n} × ${x}` : x).join(', '); };
function renderUses() {
  const q = $('#uq').value.trim().toLowerCase(), fd = $('#ud').value;
  let rows = '', pend = '';
  for (const u of D.uses) {
    if (u.group) { pend = `<tr class="g"><td colspan="${DC.length + 1}">${esc(u.group)}</td></tr>`; continue; }
    if (q && !(u.name + ' ' + u.keywords.join(' ')).toLowerCase().includes(q)) continue;
    if (fd && (u.pending || !u.cells[fd])) continue;
    rows += pend; pend = '';
    const nm = `<td class="n">${esc(u.name)}${u.inferred ? ` <span title="${esc('Columns taken from the text: ' + u.inferred)}" style="color:var(--mute)">†</span>` : ''}${u.section ? ` <a class="rl" href="#sec-${u.section}" style="font-size:13px">§ ${SEC[u.section].number}</a>` : ''}</td>`;
    if (u.pending) { rows += `<tr>${nm}<td class="pend" colspan="${DC.length}">Listed in the draft: ${runs(u.listed)} · ${u.listed.length} of ${DC.length} zones, columns to confirm</td></tr>`; continue; }
    rows += `<tr>${nm}${DC.map(id => { const c = u.cells[id]; return `<td class="c">${!c ? '<span class="x">·</span>' : `<a class="cell c${c}" href="#sec-${c === 'C' ? NUM['158.910'].id : (u.section || NUM['158.301'].id)}" title="${esc(u.name)} in ${DM[id].code}: ${LAB[c]}">${c}</a>`}</td>`; }).join('')}</tr>`;
  }
  $('#um').innerHTML = `<thead><tr><th>Use</th>${DC.map(id => `<th class="d"><a href="#district-${id}" style="text-decoration:none">${dChip(DM[id])}</a></th>`).join('')}</tr></thead><tbody>${rows || `<tr><td colspan="${DC.length + 1}">No uses match. Try a broader word.</td></tr>`}</tbody>`;
}

/* ---------- projects ---------- */
function renderProject(id) {
  const p = PJ.find(x => x.id === id) || PJ[0];
  const tot = p.steps.reduce((a, s) => a + (s.days || 0), 0), outside = p.steps.some(s => s.days == null);
  const used = new Set();
  $('#pj').innerHTML = `<p><a href="#projects">← All projects</a></p><div class="pjh"><div><h1>${esc(p.title)}</h1><p class="lede">${esc(p.sub)}. Where: ${lk(p.where)}.</p></div><div class="pjr"><div class="big">${tot ? 'up to ' + tot : '—'}</div><div style="color:var(--mute)">days, adding the review deadlines<br>the code sets${outside ? ', plus steps outside zoning' : ''}</div><div style="margin-top:6px;font-weight:600" class="${p.hearing ? 'bad' : 'ok'}">${p.hearing ? 'Public hearing required' : 'No public hearing'}</div></div></div>
  <div class="grid2" style="margin-top:10px"><ol class="route">${p.steps.map((s, i) => `<li><span class="dot"${i === 0 ? ' style="background:var(--bc);color:#fff;border-color:var(--bc)"' : ''}>${i + 1}</span><div><b>${esc(s.title)}</b><p style="margin:2px 0">${auto(s.text, used)}</p><span class="who">${esc(s.who)}${s.section ? ` · <a class="rl" href="#sec-${s.section}">§ ${SEC[s.section].number} ${esc(SEC[s.section].title)}</a>` : ''}</span></div><span class="t">${s.days == null ? 'Varies' : s.days ? 'up to ' + s.days + ' days' : '—'}</span></li>`).join('')}</ol>
  <div class="panel"><h3>What to bring</h3><ul>${p.docs.map(x => `<li>${lk(x)}</li>`).join('')}</ul><h3 style="margin-top:18px">Sections that apply</h3><div class="chips sm" style="margin-top:10px">${[...new Set(p.steps.map(s => s.section).filter(Boolean))].map(r => `<a class="chip" href="#sec-${r}">§ ${SEC[r].number} ${esc(SEC[r].title)}</a>`).join('')}</div><p style="margin-top:16px"><a href="#check">Check your lot in Site check →</a></p></div></div>`;
}

/* ---------- site check ---------- */
const CF = ['d', 'lw', 'ld', 'bw', 'bd', 'f', 'sl', 'h', 'u'];
const exOf = d => ({ d: d.id, lw: d.ex.w, ld: d.ex.d, bw: d.ex.bw, bd: d.ex.bd, f: d.ex.f, sl: +((d.ex.w - d.ex.bw) / 2).toFixed(1), h: d.ex.h, u: d.ex.u || 1 });
const setC = v => CF.forEach(k => $('#c-' + k).value = v[k] ?? '');
const needU = d => ['r3', 'r4', 'mxc', 'nmx'].includes(d.id);
function areaReq(d, u) {
  if (d.id === 'r3') return d.areaU[Math.min(Math.max(u, 1), 4)];
  if (d.id === 'r4') return u <= 2 ? 16000 : u === 3 ? 18000 : u === 4 ? 20000 : 22000 + (u - 5) * 2000;
  return d.area;
}
function runCheck() {
  const v = {}; CF.forEach(k => v[k] = k === 'd' ? $('#c-d').value : parseFloat($('#c-' + k).value)); v.cu = $('#c-cu').checked;
  try { localStorage.setItem('bc-check', JSON.stringify(v)); } catch (e) {}
  const d = DM[v.d];
  $('#c-uw').style.display = needU(d) ? '' : 'none'; $('#c-cuw').style.display = d.cu ? '' : 'none';
  if (!needU(d)) v.u = 1;
  if (CF.some(k => k !== 'd' && isNaN(v[k]))) { $('#cban').innerHTML = '<div class="banner bad">Fill in every box to run the check.</div>'; return; }
  const sr = +(v.lw - v.bw - v.sl).toFixed(1), rear = +(v.ld - v.f - v.bd).toFixed(1), cov = v.bw * v.bd / (v.lw * v.ld) * 100, area = v.lw * v.ld;
  const L = [];
  const add = (lab, st, val, req, k) => L.push([lab, st === true ? 'ok' : st === false ? 'bad' : st, val, req, k]);
  const lwReq = d.lw5 && v.u >= 5 ? d.lw5 : d.lw;
  add('Lot width', v.lw >= lwReq, `${fmt(v.lw)} ft`, `min. ${lwReq}`, 'lw');
  if (isO(d)) { const max = Math.floor(d.dens * area / 43560 + 1e-9); add('Density', v.u <= max, `${v.u} unit${v.u > 1 ? 's' : ''}`, `max. ${max} on this lot`, 'dens'); }
  else { const ar = areaReq(d, v.u); add('Lot area', area >= ar, `${fmt(Math.round(area))} sf`, `min. ${fmt(ar)}`, 'area'); }
  if (d.id === 'r3') add('Units per lot', v.u <= 4, `${v.u}`, 'max. 4', 'area');
  if (isO(d)) add('Front build-to line', v.f <= d.btl, `${v.f} ft`, `max. ${d.btl}`, 'btl');
  else add('Front setback', v.f >= d.front, `${v.f} ft`, `min. ${d.front}`, 'front');
  add('Left side setback', v.sl >= d.side, `${v.sl} ft`, `min. ${d.side}`, 'side');
  add('Right side setback', sr >= d.side, `${sr} ft`, `min. ${d.side}`, 'side');
  if (d.sidec) add('Side setbacks combined', v.sl + sr >= d.sidec, `${+(v.sl + sr).toFixed(1)} ft`, `min. ${d.sidec}`, 'sidec');
  add('Rear setback', rear >= d.rear, `${rear} ft`, `min. ${d.rear}`, 'rear');
  add('Height', v.h <= d.h, `${v.h} ft`, `max. ${d.h}`, 'h');
  if (d.cov) add('Building coverage', d.cu && !v.cu ? 'na' : cov <= d.cov, `${cov.toFixed(0)}%`, d.cu && !v.cu ? 'conditional uses only' : `max. ${d.cov}%`, 'cov');
  const bad = L.filter(x => x[1] === 'bad'), n = L.filter(x => x[1] !== 'na').length;
  $('#cban').innerHTML = bad.length ? `<div class="banner bad">${bad.length} standard${bad.length > 1 ? 's' : ''} not met in ${d.code}. Adjust the design, or ask about a <span class="term" tabindex="0" data-t="variance">variance</span>.</div>` : `<div class="banner ok">Meets all ${n} standards checked in ${d.code}.</div>`;
  $('#clist').innerHTML = L.map(x => `<li><b class="i ${x[1]}" aria-label="${x[1] === 'ok' ? 'meets' : x[1] === 'bad' ? 'does not meet' : 'does not apply'}">${x[1] === 'ok' ? '✓' : x[1] === 'bad' ? '✕' : '–'}</b><a href="#std-${d.id}-${x[4]}" style="color:var(--ink)">${x[0]}: <b>${x[2]}</b></a><span class="v">${x[3]}</span></li>`).join('');
  const fns = Object.values(d.fn || {});
  $('#cnote').innerHTML = `Not checked here: impervious surface${d.isr ? ` (max. ${d.isr}%)` : ''}, accessory buildings, parking and landscaping.${fns.length ? ' Also read the district footnotes: ' + fns.map(f => esc(f)).join(' ') : ''}`;
  const sv = $('#csvg'); sv._go = () => drawEnv(sv, d, { w: v.lw, d: v.ld }, { f: v.f, sl: v.sl, bw: v.bw, bd: v.bd, h: v.h }, { ok: !bad.length }); sv._go();
}
function initCheck() {
  $('#c-d').innerHTML = ALLD.map(d => `<option value="${d.id}">${d.code} ${esc(d.name)}</option>`).join('');
  const def = exOf(DM.r1b);
  try { const sv = JSON.parse(localStorage.getItem('bc-check') || 'null'); setC(sv && DM[sv.d] ? sv : def); $('#c-cu').checked = !!(sv && sv.cu); } catch (e) { setC(def); }
  $('#cf').addEventListener('input', runCheck); $('#cf').addEventListener('submit', e => e.preventDefault());
  $('#c-d').addEventListener('change', () => { setC(exOf(DM[$('#c-d').value])); $('#c-cu').checked = false; runCheck(); });
  $('#creset').onclick = () => { setC(def); $('#c-cu').checked = false; runCheck(); };
  roF.observe($('#csvg'));
}

/* ---------- static views ---------- */
function initStatic() {
  $('#dchips').innerHTML = ALLD.map(d => `<a class="chip" href="#district-${d.id}" data-d="${d.id}"><i style="background:${d.col}"></i>${d.code}</a>`).join('');
  $('#plist').innerHTML = PJ.map(p => `<a class="pc" href="#project-${p.id}"><svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">${ICON[p.icon]}</svg><b style="font-size:18px">${esc(p.title)}</b><small>${esc(p.sub)}</small></a>`).join('');
  $('#ud').insertAdjacentHTML('beforeend', DC.map(id => `<option value="${id}">${DM[id].code} ${esc(DM[id].name)}</option>`).join(''));
  $('#uq').oninput = renderUses; $('#ud').onchange = renderUses;
  const all = D.uses.filter(u => u.name), pend = all.filter(u => u.pending).length;
  $('#uflag').innerHTML = `<b>${all.length - pend} of ${all.length} rows are placed by zone.</b> ${esc(D.meta.pendingNote)} Those ${pend} rows show the letters the draft lists. Filtering by zone shows only placed rows. † Zones taken from the use's own section text.`;
  $('#pm').innerHTML = `<thead><tr><th>Application</th>${D.bodies.map(b => `<th class="r" title="${esc(b.name)}">${esc(b.short)}</th>`).join('')}<th>Deadlines in the code</th></tr></thead><tbody>${D.reviewTable.map(r => { const s = SEC[r.section]; return `<tr data-h="sec-${s.id}" tabindex="0" style="cursor:pointer"><td><b>${esc(s.title.replace(/ Review Criteria$/, ''))}</b><br><span style="color:var(--mute);font-size:13px">§ ${s.number}</span></td>${D.bodies.map(b => { const x = r.roles[b.id]; return `<td class="r">${x === 'decides' ? '<span class="role rD">Decides</span>' : x === 'advises' ? '<span class="role rR">Recommends</span>' : x === 'appeal' ? '<span class="role rA">Appeal</span>' : ''}</td>`; }).join('')}<td>${esc(r.time)}</td></tr>`; }).join('')}</tbody>`;
  $('#toc').innerHTML = D.articles.map(a => `<div style="break-inside:avoid-column"><h3>Section ${a.n}. ${esc(a.title)}</h3>${a.sections.map(s => `<a href="#sec-${s.id}"><span>§ ${s.number}</span><b>${esc(s.title)}</b></a>`).join('')}</div>`).join('');
  const gl = D.articles.find(a => a.n === 10).sections.filter(s => s.id.startsWith('glossary-'));
  $('#alpha').innerHTML = gl.filter(s => (s.terms_here || []).length).map(s => `<a href="#terms" data-jump="g-${s.id}">${s.title[1]}</a>`).join('');
  const renderTerms = () => { const q = $('#tq').value.trim().toLowerCase(); $('#tlist').innerHTML = gl.map(s => { const ts = (s.terms_here || []).filter(id => !q || (T[id][0] + ' ' + T[id][1]).toLowerCase().includes(q)); return ts.length ? `<h3 id="g-${s.id}">${s.title[1]}</h3><dl style="margin:0">${ts.map(id => `<div style="break-inside:avoid"><dt id="term-${id}">${esc(T[id][0])}</dt><dd>${lk(T[id][1])}</dd></div>`).join('')}</dl>` : ''; }).join('') || '<p>No terms match.</p>'; };
  $('#tq').oninput = renderTerms; renderTerms();
  $('#alpha').onclick = e => { const a = e.target.closest('[data-jump]'); if (a) { e.preventDefault(); $('#tq').value = ''; renderTerms(); document.getElementById(a.dataset.jump)?.scrollIntoView({ block: 'start' }); } };
  initBuilt();
}

/* ---------- how it's built ---------- */
function initBuilt() {
  const all = D.articles.flatMap(a => a.sections), pl = all.filter(s => s.plain).length;
  const nRefs = all.reduce((a, s) => a + (JSON.stringify(s.legal || []).match(/\[\[r:/g) || []).length, 0), nTab = all.reduce((a, s) => a + (s.tables || []).length, 0);
  $('#prog-sum').textContent = `${all.length} sections in ${D.articles.length} parts, all carrying the draft text. ${pl} have a plain-English summary so far.`;
  $('#prog').innerHTML = D.articles.map(a => { const n = a.sections.length, k = a.sections.filter(s => s.plain || s.district).length; return `<a class="bar pb" href="#contents"><b>${a.n}. ${esc(a.title)}</b><div><i style="width:${k / n * 100}%;background:var(--bc)"></i></div><span>${k} of ${n}</span></a>`; }).join('') + '<p class="cap">Bars: sections with a plain-English summary or a district page.</p>';
  const uses = D.uses.filter(u => u.name);
  const M = [
    ['Sections', all.length, 'The rules. Each has a permanent name, the draft text, links, tables and a history.', 'Terms, Districts, Uses'],
    ['Districts', ALLD.length, '15 base zones and 2 overlays, each with its development standards table and footnotes.', 'Standards, Uses, Sections'],
    ['Standards', Object.keys(ST).length, 'Lot width, setbacks, height, coverage and more, stored once per district with how each is measured.', 'Sections (§158.110)'],
    ['Uses', uses.length, `Rows of Table 158.302. ${uses.filter(u => !u.pending).length} placed by zone so far.`, 'Districts, Sections'],
    ['Terms', Object.keys(T).length, 'Section 10 definitions, linked wherever the word appears.', 'Sections'],
    ['Tables', nTab, 'Rebuilt as real tables: buffers, parking, signs, accessory buildings, procedures.', 'Sections'],
    ['Review bodies', D.bodies.length, 'Who decides, who recommends, where appeals go.', 'Sections (Section 9)'],
    ['Project guides', PJ.length, 'Step-by-step paths through the code for common projects.', 'Sections, Review bodies'],
    ['Versions', D.meta.versions.length, 'Each draft or adopted amendment, recorded in the history of the sections it changes.', 'Sections']
  ];
  $('#model').innerHTML = M.map(m => `<div class="mc"><span class="n">${m[1]}</span><b>${m[0]}</b><p>${m[2]}</p><small>Links to: ${m[3]}</small></div>`).join('');
  $('#rec').textContent = JSON.stringify(SEC['accessory-dwelling-unit-attached'], (k, v) => ['art', 'lv'].includes(k) ? undefined : v, 2);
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

const tableHtml = t => `<div class="tw scroll"><table><caption>${esc(t.cap)}</caption><thead><tr>${t.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => `<td${i ? '' : ' style="font-weight:600"'}>${lk(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${t.notes && t.notes.length ? `<div class="tn">${t.notes.map(n => `<p>${rt(n)}</p>`).join('')}</div>` : ''}</div>`;
function legalHtml(s, used) {
  const placed = new Set();
  const body = (s.legal || []).map((p, i) => {
    const m = p.match(/^\[\[table:(\d+)\]\]$/); if (m) { placed.add(+m[1]); return s.tables && s.tables[+m[1]] ? tableHtml(s.tables[+m[1]]) : ''; }
    if (/^Figure 158/.test(p)) return `<p class="fg">${esc(p)} <span>(drawing in the print edition)</span></p>`;
    return `<p class="l${(s.lv || [])[i] || 0}">${termify(rt(p), used)}</p>`;
  }).join('');
  return body + (s.tables || []).filter((t, i) => !placed.has(i)).map(tableHtml).join('');
}
function secHtml(id) {
  const s = SEC[id], art = D.articles.find(a => a.n === s.art), used = new Set();
  let h = `<p style="margin:0 0 6px;color:var(--mute)">Section ${art.n}. ${esc(art.title)}</p><h2>${esc(s.title)}</h2><p><span class="tag td">Draft text · Version 2, Nov 30, 2026</span></p>`;
  if (s.who) h += `<p style="color:var(--mute)">Decided by: <b style="color:var(--ink)">${esc(s.who)}</b> · ${esc(s.days)}</p>`;
  if (s.plain) h += `<div class="lab">In plain English <span style="font-weight:400">(a summary, not the rule)</span></div><p style="font-size:17px">${auto(s.plain, used)}</p>`;
  if (s.id.startsWith('glossary-')) {
    h += `<div class="lab">Definitions</div><dl class="legal">${(s.terms_here || []).map(t => `<dt style="font-weight:700;margin-top:10px">${esc(T[t][0])}.</dt><dd style="margin:2px 0 0">${lk(T[t][1])}</dd>`).join('') || '<p>Reserved.</p>'}</dl>`;
  } else h += `<div class="lab">The rule</div><div class="legal">${legalHtml(s, used)}</div>`;
  if (s.why) h += `<div class="lab">${s.district ? 'Purpose' : 'Purpose stated in the code'}</div><div class="why">${lk(s.why)}</div>`;
  if (s.link) h += `<p style="margin-top:14px"><a class="btn" style="display:inline-block;text-decoration:none;color:var(--ink)" href="${s.link}">Open the ${({ '#uses': 'use table', '#terms': 'definitions', '#process': 'review table' })[s.link] || 'district page'} →</a></p>`;
  const back = Object.values(SEC).filter(x => x.id !== id && (x.refs || []).includes(id));
  const refs = [...new Set((s.refs || []).map(r => SEC[r]).filter(Boolean))];
  if (refs.length) h += `<div class="lab">Sections this one points to</div><div class="chips sm">${refs.map(x => `<a class="chip" href="#sec-${x.id}">§ ${x.number} ${esc(x.title)}</a>`).join('')}</div>`;
  if (back.length) h += `<div class="lab">Sections that point here</div><div class="chips sm">${back.map(x => `<a class="chip" href="#sec-${x.id}">§ ${x.number} ${esc(x.title)}</a>`).join('')}</div>`;
  const pj = PJ.filter(p => p.steps.some(x => x.section === id)), us = D.uses.filter(u => u.section === id);
  if (us.length) h += `<div class="lab">Uses governed</div><div class="chips sm">${us.map(u => `<a class="chip" href="#uses">${esc(u.name)}</a>`).join('')}</div>`;
  if (pj.length) h += `<div class="lab">Used in these project guides</div><div class="chips sm">${pj.map(p => `<a class="chip" href="#project-${p.id}">${esc(p.title)}</a>`).join('')}</div>`;
  h += `<div class="lab">History</div><ul class="hist">${(s.history || []).map(x => `<li><span>${esc(x.date)}</span><span>${esc(x.note)}</span></li>`).join('')}</ul>`;
  h += `<div class="lab">Permanent address</div><p><code>#sec-${id}</code> <span style="color:var(--mute)">stays the same even if this section is renumbered.</span></p>`;
  return h;
}
function stdHtml(d, k) {
  const S = ST[k], row = SEC[d.sec].tables[0].rows.find(r => r[0].startsWith(S.row));
  const vals = ALLD.filter(x => VAL[k](x) != null), mx = Math.max(...vals.map(x => VAL[k](x) || 0), 1);
  const fn = d.fn?.[k];
  return `<p style="margin:0"><a href="#district-${d.id}">${d.code} ${esc(d.name)}</a></p><h2>${S.label}</h2><div class="big" style="margin:8px 0 4px${SHOW[k](d).length > 14 ? ";font-size:26px;line-height:1.2" : ""}">${esc(SHOW[k](d))}</div><p style="color:var(--mute);margin:0">${esc(SUB[k](d))}</p>
  <div class="lab">The rule</div><div class="legal"><p>Development standards table, ${rt(`[[r:${d.sec}]]`)}: ${esc(row ? row[0] : S.label)}: <b>${esc(row ? row[1] : SHOW[k](d))}</b></p>${fn ? `<p>Note: ${lk(fn)}</p>` : ''}${isO(d) ? `<p>Overlay standards apply when the owner elects them through site plan review; where they are silent, the underlying zone applies (${lk('§158.908')}).</p>` : ''}</div>
  <div class="lab">How it is measured</div><p>${lk(S.measured)}</p>
  ${vals.length > 2 ? `<div class="lab">How ${d.code} compares</div><div class="bars">${vals.map(x => `<a class="bar${x.id === d.id ? ' me' : ''}" href="#std-${x.id}-${k}"><b>${x.code}</b><div><i style="width:${(VAL[k](x) || 0) / mx * 100}%;background:${x.col}"></i></div><span>${vfmt(k, VAL[k](x))}</span></a>`).join('')}</div>` : ''}
  <div class="lab">Where it lives</div><p>Stored once on the ${d.code} record; shown here, on the district page and in the site check.</p>`;
}
document.addEventListener('click', e => { const tr = e.target.closest('tr[data-h]'); if (tr) location.hash = tr.dataset.h; });
document.addEventListener('keydown', e => { const tr = e.target.closest && e.target.closest('tr[data-h]'); if (tr && e.key === 'Enter') location.hash = tr.dataset.h; });

/* ---------- term popover ---------- */
const pop = $('#pop'); let popT = null;
function showPop(el) { const t = T[el.dataset.t]; if (!t) return; pop.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1].length > 420 ? t[1].slice(0, 400) + '…' : t[1])} <a href="#terms" data-tj="${el.dataset.t}">All definitions</a>`; pop.style.display = 'block'; const r = el.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight; let x = Math.min(Math.max(8, r.left), innerWidth - pw - 8), y = r.bottom + 8; if (y + ph > innerHeight - 8) y = r.top - ph - 8; pop.style.left = x + 'px'; pop.style.top = Math.max(8, y) + 'px'; popT = el; }
const hidePop = () => { pop.style.display = 'none'; popT = null; };
document.addEventListener('mouseover', e => { const t = e.target.closest('.term'); if (t) showPop(t); else if (popT && !e.target.closest('#pop')) hidePop(); });
const jumpTerm = id => setTimeout(() => { $('#tq').value = ''; $('#tq').dispatchEvent(new Event('input')); const el = document.getElementById('term-' + id); if (el) { document.querySelectorAll('dt.hl').forEach(x => x.classList.remove('hl')); el.classList.add('hl'); el.scrollIntoView({ block: 'center' }); } }, 40);
document.addEventListener('click', e => { const t = e.target.closest('.term'); if (t) { e.preventDefault(); popT === t && pop.style.display === 'block' ? hidePop() : showPop(t); return; } const j = e.target.closest('[data-tj]'); if (j) { hidePop(); jumpTerm(j.dataset.tj); return; } if (!e.target.closest('#pop')) hidePop(); });
document.addEventListener('focusin', e => { const t = e.target.closest && e.target.closest('.term'); if (t) showPop(t); });
addEventListener('scroll', hidePop, { passive: true });

/* ---------- search ---------- */
let IX = [];
function buildIndex() {
  PJ.forEach(p => IX.push({ k: 'Project', l: p.title, s: p.sub, h: '#project-' + p.id, x: p.keywords + ' ' + p.steps.map(s => s.text).join(' ') }));
  D.current.districts.forEach(c => IX.push({ k: 'Today', l: c.id + ' ' + c.name, s: c.to ? (c.st === 'renamed' ? 'Becomes ' + DM[c.to].code + ' in the draft' : 'Kept in the draft') : 'Not carried into the draft', h: '#compare-' + c.id.toLowerCase(), x: 'current today existing old ' + c.changes.join(' ') }));
  ALLD.forEach(d => IX.push({ k: 'District', l: d.code + ' ' + d.name, s: d.purpose.slice(0, 90) + '…', h: '#district-' + d.id, x: d.purpose }));
  D.uses.filter(u => u.name).forEach(u => { const al = DC.filter(id => u.cells[id]).map(id => DM[id].code); IX.push({ k: 'Use', l: u.name, s: u.pending ? 'Zones to confirm' : al.length ? 'Allowed in ' + al.join(', ') : 'Not allowed in any zone', h: u.section ? '#sec-' + u.section : '#uses', x: u.keywords.join(' ') }); });
  Object.values(SEC).filter(s => !s.district).forEach(s => IX.push({ k: '§ ' + s.number, l: s.title, s: (s.plain || (s.legal || []).filter(p => !p.startsWith('[[')).join(' ').replace(/\[\[r:[\w-]+(\|[^\]]+)?\]\]/g, '§') || '').slice(0, 90) + '…', h: '#sec-' + s.id, x: (s.plain || '') + ' ' + (s.legal || []).join(' ') + ' ' + JSON.stringify(s.tables || '') }));
  Object.entries(T).forEach(([id, t]) => IX.push({ k: 'Term', l: t[0], s: t[1].slice(0, 90), h: '#terms', x: t[1], tj: id }));
  IX.forEach(e => { e.L = e.l.toLowerCase(); e.X = (e.s + ' ' + e.x).toLowerCase(); });
}
const res = $('#res'); let hi = 0;
const STOP = new Set(['i', 'a', 'an', 'the', 'to', 'can', 'my', 'on', 'in', 'of', 'for', 'do', 'how', 'what', 'is', 'add', 'want', 'build', 'put', 'up', 'open', 'where', 'need', 'allowed', 'a', 'and', 'or', 'with']);
function search() {
  const q = $('#q').value.toLowerCase().replace(/[“”"?]/g, '').trim(); if (!q || !D) { res.style.display = 'none'; return; }
  const w = q.split(/\s+/).filter(x => x && !STOP.has(x)), ws = w.length ? w : q.split(/\s+/);
  const kb = { Project: 2, District: 1.5, Use: 1, Term: .5 };
  const hits = IX.map(e => { let sc = 0; for (const t of ws) { const st = t.length > 3 ? t.replace(/s$/, '') : t; if (e.L.includes(st)) sc += 3; else if (e.X.includes(st)) sc += 1; else return null; } return [sc + (kb[e.k] || 0), e]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 9).map(x => x[1]); hi = 0;
  res.innerHTML = hits.length ? hits.map((e, i) => `<a href="${e.h}"${e.tj ? ` data-tj="${e.tj}"` : ''} class="${i === 0 ? 'on' : ''}"><em>${esc(e.k)}</em><span>${esc(e.l)}<small>${esc(e.s)}</small></span></a>`).join('') : '<p style="padding:12px 14px;margin:0;color:var(--mute)">Nothing found. Try “fence”, “parking” or “home business”.</p>';
  res.style.display = 'block';
}
$('#q').addEventListener('input', search); $('#q').addEventListener('focus', search);
$('#q').addEventListener('keydown', e => { const as = res.querySelectorAll('a'); if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && as.length) { e.preventDefault(); hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, i) => a.classList.toggle('on', i === hi)); } if (e.key === 'Enter' && as[hi]) { as[hi].click(); res.style.display = 'none'; $('#q').blur(); } if (e.key === 'Escape') res.style.display = 'none'; });
document.addEventListener('click', e => { if (!e.target.closest('.sw') || e.target.closest('#res a')) res.style.display = 'none'; });

/* ---------- router ---------- */
const VIEWS = ['map', 'projects', 'districts', 'compare', 'uses', 'check', 'process', 'contents', 'terms', 'built'];
function show(v) { document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v)); document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + (v === 'project' ? 'projects' : v))); }
function base() { if (!document.querySelector('.view.on')) { const h = lastView; if (h.startsWith('district-')) { show('districts'); renderDist(); } else if (h.startsWith('compare-')) { show('compare'); renderCompare(); } else if (h.startsWith('project-')) { show('project'); renderProject(h.slice(8)); } else { show(VIEWS.includes(h) ? h : 'map'); if (h === 'uses') renderUses(); } } }
function route() {
  const h = location.hash.slice(1) || 'map'; hidePop();
  if (h.startsWith('sec-') && SEC[h.slice(4)]) { base(); const s = SEC[h.slice(4)]; openDr('§ ' + s.number, secHtml(s.id)); return; }
  if (h.startsWith('std-')) { const [, di, k] = h.split('-'); const d = DM[di]; if (d && ST[k]) { base(); openDr('§ ' + d.section + ' · ' + d.code, stdHtml(d, k)); return; } }
  closeDr();
  if (h.startsWith('district-') && DM[h.slice(9)]) { cur = h.slice(9); if (cmp === cur) cmp = ''; lastView = h; show('districts'); renderDist(); scrollTo(0, 0); return; }
  if (h.startsWith('compare-')) { const c = D.current.districts.find(x => x.id.toLowerCase() === h.slice(8)); if (c) curSel = c.id; lastView = h; show('compare'); renderCompare(); scrollTo(0, 0); return; }
  if (h.startsWith('project-')) { lastView = h; show('project'); renderProject(h.slice(8)); scrollTo(0, 0); return; }
  const v = VIEWS.includes(h) ? h : 'map'; lastView = v; show(v);
  if (v === 'districts') renderDist(); if (v === 'compare') renderCompare(); if (v === 'uses') renderUses(); if (v === 'check') runCheck();
  scrollTo(0, 0);
}

/* ---------- boot ---------- */
fetch('code-data.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(data => {
  D = data; ST = D.standards; T = D.terms; DC = D.districtOrder; PJ = D.projects; ALLD = D.districts;
  D.articles.forEach(a => a.sections.forEach(s => { SEC[s.id] = Object.assign(s, { art: a.n }); NUM[s.number] = s; }));
  ALLD.forEach(d => DM[d.id] = d);
  $('#loading').remove();
  initStatic(); initCompare(); initMap(); initCheck(); buildIndex(); initEngage();
  addEventListener('hashchange', route); route();
}).catch(err => { $('#loading').textContent = 'The code data could not be loaded (' + err.message + '). Reload the page to try again.'; });
}
