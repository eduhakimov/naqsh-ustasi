import { TORLAR, aylana, mosEmas } from './simmetriya.js';
import { Sahna, bolakRasm, toliqRasm, toldir } from './chizgich.js';
import { quti } from './shakl.js';
import { katalogYukla, bezakYukla, top } from './bezak.js';
import { svg, png, yuklab, bezaklari } from './eksport.js';
import { girihOch } from './girih-dars.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (t, a = {}, ...b) => { const e = document.createElement(t); for (const k in a) k.startsWith('on') ? e[k] = a[k] : k === 'html' ? e.innerHTML = a[k] : e.setAttribute(k, a[k]); e.append(...b); return e; };
export function xabar(s) { const x = $('#xabar'); x.textContent = s; x.className = 'bor'; clearTimeout(xabar.t); xabar.t = setTimeout(() => x.className = '', 2800); }

const RANG = [['Anor', '#d4213d'], ['Ro‘yan', '#8c1d2f'], ['Za’faron', '#f2a93b'], ['Qaymoq', '#f6ead6'], ['Feruza', '#1fa89c'], ['Nil', '#2f4bb0'], ['Osmon', '#7fb2e5'], ['Barg', '#2e7d4f'], ['Binafsha', '#7a4bb3'], ['Tun', '#160d14']];
const FON = [['Tun', '#160d14'], ['Anor soyasi', '#3a0f1e'], ['Nil soyasi', '#121c45'], ['Dengiz', '#0f3f44'], ['Qaymoq', '#f6ead6'], ['Shaffof', '']];
const ASBOB = [
  ['novda', 'Novda', 'M4 20C6 10 12 5 20 4M8 13c-3-1-5-3-5-6 3 0 5 2 5 6M12 8c0-3 1-5 4-6 1 3-1 5-4 6M10 11c3 0 5 1 6 4-3 1-5-1-6-4'],
  ['qalam', 'Qalam', 'M3 19C8 19 9 6 13 6s2 11 8 4'], ['chiziq', 'Chiziq', 'M4 18 20 6'],
  ['barg', 'Barg', 'M5 20C4 9 10 4 20 4c0 10-5 16-15 16Zm0 0L14 10'], ['sur', 'Surish', 'M12 3v18M3 12h18M12 3l-3 3m3-3 3 3M12 21l-3-3m3 3 3-3M3 12l3-3m-3 3 3 3M21 12l-3-3m3 3-3 3']];
const KALIT = 'naqsh-ustasi.ish.v1';
const YANGI = { v: 1, rejim: 'aylana', n: 8, kozgu: true, tor: 'kvadrat', katak: 250, zich: 1, joylash: 'uya', fon: '#160d14', qatlamlar: [] };

let m = YANGI, tarix = [], kelajak = [], asbob = 'novda', rang = '#f2a93b', eni = 9, tanlangan = -1, takror = false, jonli = null, namuna = null, ramka = 0;
const sahna = new Sahna($('#tuval'));

const chiz = () => { if (!ramka) ramka = requestAnimationFrame(() => { ramka = 0; if ($('#ustaxona').hidden) return; sahna.chiz(namuna || m, { jonli, takror, masshtab: $('#masshtab').value/100, yordam: $('#yordam').checked && !namuna }); if (asbob === 'sur' && !takror) ramkaChiz(); }); };
function ramkaChiz() { // tanlangan qatlam atrofi
  const q = m.qatlamlar[tanlangan]; if (!q || q.tola) return; const [a, b, c, d] = quti(q), g = sahna.g; g.lineWidth = 2; g.strokeStyle = '#f2a93b'; g.setLineDash([8, 6]); g.strokeRect(a, b, c-a, d-b); g.setLineDash([]);
}
let saqVaqt;
function saqlaKesh() { clearTimeout(saqVaqt); saqVaqt = setTimeout(() => { try { localStorage.setItem(KALIT, JSON.stringify(m)); } catch { /* maxfiy rejim yoki joy yo'q */ } }, 300); }
function ozgar(yangi, tarixga = true) { if (tarixga) { tarix.push(m); if (tarix.length > 80) tarix.shift(); kelajak = []; } m = yangi; saqlaKesh(); korsat(); }
let surgichAsl = null; // surgich surilganda tarixga bitta yozuv tushadi
function sur(p) { if (!surgichAsl) surgichAsl = m; m = { ...m, ...p }; saqlaKesh(); chiz(); }
function surTugadi() { if (surgichAsl && surgichAsl !== m) { tarix.push(surgichAsl); kelajak = []; } surgichAsl = null; korsat(); }
const qatlamAlmash = (i, p) => ({ qatlamlar: m.qatlamlar.map((q, k) => k === i ? { ...q, ...p } : q) });

// ---------- chizish ----------
function joy(e) { const r = $('#tuval').getBoundingClientRect(); return [(e.clientX-r.left)/r.width*1000-500, (e.clientY-r.top)/r.height*1000-500]; }
let bosildi = null, surishBosh = null;
const T = $('#tuval');
T.addEventListener('pointerdown', e => {
  if (takror || (e.pointerType === 'mouse' && e.button)) return;
  if (bosildi !== null) { jonli = null; surishBosh = null; bosildi = 'bekor'; chiz(); return; } // ikkinchi barmoq: bekor
  namunaOchir(); bosildi = e.pointerId; try { T.setPointerCapture(e.pointerId); } catch { /* sun'iy hodisa */ }
  const [x, y] = joy(e);
  if (asbob === 'sur') { tanlaNuqta(x, y); const q = m.qatlamlar[tanlangan]; if (q && !q.tola) surishBosh = { x, y, q, asl: m }; chiz(); return; }
  jonli = { tur: 'chiz', asbob, p: [x, y], rang, eni }; chiz();
});
T.addEventListener('pointermove', e => {
  if (e.pointerId !== bosildi) return;
  if (surishBosh) {
    const [x, y] = joy(e), { q } = surishBosh, dx = x-surishBosh.x, dy = y-surishBosh.y;
    m = { ...m, ...qatlamAlmash(tanlangan, q.tur === 'bezak' ? { x: q.x+dx, y: q.y+dy } : { p: q.p.map((v, i) => v+(i%2 ? dy : dx)) }) }; chiz(); return;
  }
  if (!jonli) return; const p = jonli.p.slice();
  for (const h of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = joy(h), k = p.length; if (Math.hypot(x-p[k-2], y-p[k-1]) > 3) p.push(+x.toFixed(1), +y.toFixed(1)); }
  jonli = { ...jonli, p }; chiz();
});
function tugadi(e) {
  if (bosildi === 'bekor') { bosildi = null; return; } if (e.pointerId !== bosildi) return; bosildi = null;
  if (surishBosh) { if (m !== surishBosh.asl) { const y = m; m = surishBosh.asl; ozgar(y); } surishBosh = null; return; }
  if (jonli && e.type !== 'pointercancel') { const q = jonli; jonli = null; tanlangan = m.qatlamlar.length; ozgar({ ...m, qatlamlar: [...m.qatlamlar, q] }); } else { jonli = null; chiz(); }
}
T.addEventListener('pointerup', tugadi); T.addEventListener('pointercancel', tugadi);
function tanlaNuqta(x, y) { // ustki qatlamdan boshlab, simmetrik nusxasi emas, asl joyi bo'yicha
  const t = i => { const q = m.qatlamlar[i]; if (!q || q.yashir || q.tola) return false; const [a, b, c, d] = quti(q); return x >= a && x <= c && y >= b && y <= d; };
  if (t(tanlangan)) return; for (let i = m.qatlamlar.length-1; i >= 0; i--) if (t(i)) { tanlangan = i; korsat(); return; }
}
async function bezakQosh(id) {
  try { await bezakYukla(id); } catch { xabar('Bezak yuklanmadi. Internetni tekshiring.'); return; }
  namunaOchir(); const n = top(id), tor = m.rejim === 'tor', markaz = n.shakl === 'rozetka' && !m.qatlamlar.length, k = m.katak;
  const q = { tur: 'bezak', id, x: 0, y: markaz || tor ? 0 : -330, b: 0, o: tor ? Math.round(k*.8) : markaz ? 620 : 230, bir: markaz || tor };
  tanlangan = m.qatlamlar.length; asbob = 'sur'; ozgar({ ...m, qatlamlar: [...m.qatlamlar, q] });
}

// ---------- panellar ----------
function girihXabar() { const q = m.qatlamlar.find(q => !q.yashir && mosEmas(m, q)); if (q) xabar(`Girih faqat “${TORLAR[q.tor || 'kvadrat'].nom}” to‘rida ko‘rinadi`); }
function rangTugma(joyEl, royxat, tanla, ozi) {
  joyEl.replaceChildren(...royxat.map(([n, r]) => el('button', { type: 'button', class: 'rang' + (r ? '' : ' shaffof'), title: n, 'aria-label': n, 'data-rang': r, style: r ? `--r:${r}` : '', onclick: () => tanla(r) })));
  if (ozi) joyEl.append(el('label', { class: 'rang ozi', title: 'Boshqa rang' }, el('input', { type: 'color', 'aria-label': 'Boshqa rang', oninput: e => tanla(e.target.value) })));
}
$('#asboblar').append(...ASBOB.map(([k, n, d]) => el('button', { type: 'button', role: 'radio', 'data-a': k, html: `<svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${n}</span>`, onclick: () => { asbob = k; korsat(); } })));
rangTugma($('#ranglar'), RANG, r => { rang = r; const q = m.qatlamlar[tanlangan]; if (asbob === 'sur' && q?.tur === 'chiz') ozgar({ ...m, ...qatlamAlmash(tanlangan, { rang: r }) }); else korsat(); }, true);
rangTugma($('#fonlar'), FON, r => { namunaOchir(); ozgar({ ...m, fon: r }); }, true);
const torRasm = k => { const t = TORLAR[k], W = 60, a = k === 'olti' ? 22 : 24; let s = ''; for (let i = -1; i < 4; i++) for (let j = -1; j < 4; j++) for (const [x, y] of t.joy) s += t.n === 1 ? `<path d="M${(i+x)*a+4} ${(j+y*1)*a+10}l5-8 5 8z"/>` : `<circle cx="${(i+x)*a+W/2-a}" cy="${(j*t.boy+y)*a+W/2-a}" r="4.500"/>`; return `<svg viewBox="0 0 ${W} ${W}">${s}</svg><span>${t.nom}</span>`; };
$('#torlar').append(...Object.keys(TORLAR).map(k => el('button', { type: 'button', 'data-t': k, html: torRasm(k), onclick: () => { ozgar({ ...m, tor: k }); girihXabar(); } })));
$$('#rejim button').forEach(b => b.onclick = () => { namunaOchir(); ozgar({ ...m, rejim: b.dataset.r }); girihXabar(); });
$$('#joylash button').forEach(b => b.onclick = () => ozgar({ ...m, joylash: b.dataset.j }));
$$('#korinish button').forEach(b => b.onclick = () => { if (b.dataset.k === 'takror') namunaQabul(); takror = b.dataset.k === 'takror'; korsat(); });
const sg = (id, f) => { const s = $(id); s.addEventListener('input', () => { f(+s.value); sonlar(); }); s.addEventListener('change', surTugadi); };
sg('#n', v => { namunaOchir(); sur({ n: v }); }); sg('#katak', v => sur({ katak: v })); sg('#zich', v => sur({ zich: v/100 }));
sg('#olcham', v => sur(qatlamAlmash(tanlangan, { o: v }))); sg('#burish', v => sur(qatlamAlmash(tanlangan, { b: v })));
$('#eni').oninput = e => { eni = +e.target.value; sonlar(); }; $('#masshtab').oninput = chiz; $('#yordam').onchange = chiz;
$('#kozgu').onchange = e => { namunaOchir(); ozgar({ ...m, kozgu: e.target.checked }); };
$('#bir').onchange = e => ozgar({ ...m, ...qatlamAlmash(tanlangan, { bir: e.target.checked }) });
$$('#yorliqlar button').forEach(b => b.onclick = () => panel(b.dataset.p));
function panel(p) { $$('.panel').forEach(x => x.classList.toggle('faol', x.dataset.panel === p)); $$('#yorliqlar button').forEach(x => x.setAttribute('aria-selected', x.dataset.p === p)); }
const orqaga = () => { if (tarix.length) { kelajak.push(m); m = tarix.pop(); tanlangan = -1; saqlaKesh(); korsat(); } }, oldinga = () => { if (kelajak.length) { tarix.push(m); m = kelajak.pop(); saqlaKesh(); korsat(); } };
$('#orqaga').onclick = orqaga; $('#oldinga').onclick = oldinga;
$('#tozala').onclick = () => { namunaOchir(); if (!m.qatlamlar.length) return; tanlangan = -1; ozgar({ ...m, qatlamlar: [] }); xabar('Yangi varaq. Oldingisini “Bekor qilish” qaytaradi.'); };
addEventListener('keydown', e => { if (e.target.closest?.('input[type=search],input[type=color]') || !(e.ctrlKey || e.metaKey) || $('#ustaxona').hidden) return; const k = e.key.toLowerCase(); if (k === 'z' || k === 'y') { e.preventDefault(); k === 'y' || e.shiftKey ? oldinga() : orqaga(); } });

const IK = { koz: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6', yum: 'M3 10c3 4 6 5 9 5s6-1 9-5M6 14l-2 3m8-2v4m6-5 2 3', ust: 'm6 15 6-6 6 6', och: 'M5 5l14 14M19 5 5 19' };
const ik = (d, n, f) => el('button', { type: 'button', class: 'ikon', 'aria-label': n, title: n, html: `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, onclick: f });
function qatlamRoyxat() {
  const nom = q => q.tur === 'bezak' ? top(q.id)?.nom || 'Bezak' : q.tur === 'shakl' ? q.nom : ASBOB.find(a => a[0] === q.asbob)[1];
  $('#qatlamlar').replaceChildren(...m.qatlamlar.map((q, i) => el('li', { class: (i === tanlangan ? 'tanla' : '') + (q.yashir ? ' yashir' : '') },
    el('button', { type: 'button', class: 'nomi', onclick: () => { tanlangan = i; asbob = 'sur'; korsat(); } }, el('i', { style: `background:${q.tur === 'bezak' ? top(q.id)?.ranglar[0] : q.rang || '#f2a93b'}` }), nom(q)),
    ik(q.yashir ? IK.yum : IK.koz, q.yashir ? 'Ko‘rsatish' : 'Yashirish', () => ozgar({ ...m, ...qatlamAlmash(i, { yashir: !q.yashir }) })),
    ik(IK.ust, 'Yuqoriga', () => { if (i > m.qatlamlar.length-2) return; const L = m.qatlamlar.slice(); [L[i], L[i+1]] = [L[i+1], L[i]]; tanlangan = i+1; ozgar({ ...m, qatlamlar: L }); }),
    ik(IK.och, 'O‘chirish', () => { tanlangan = -1; ozgar({ ...m, qatlamlar: m.qatlamlar.filter((_, k) => k !== i) }); }))).reverse());
  if (!m.qatlamlar.length) $('#qatlamlar').append(el('li', { class: 'bosh-qator' }, 'Har chizganingiz shu yerda alohida qatlam bo‘ladi.'));
}
function sonlar() { $('#n-son').textContent = $('#n').value; $('#eni-son').textContent = $('#eni').value; }
function korsat() {
  const bos = (s, f) => $$(s).forEach(b => b.setAttribute('aria-pressed', f(b)));
  $$('#asboblar button').forEach(b => b.setAttribute('aria-checked', b.dataset.a === asbob));
  bos('#ranglar .rang[data-rang]', b => b.dataset.rang === rang); bos('#fonlar .rang[data-rang]', b => b.dataset.rang === m.fon); bos('#rejim button', b => b.dataset.r === m.rejim); bos('#torlar button', b => b.dataset.t === m.tor); bos('#joylash button', b => b.dataset.j === m.joylash); bos('#korinish button', b => (b.dataset.k === 'takror') === takror);
  $('#n').value = m.n; $('#katak').value = m.katak; $('#kozgu').checked = m.kozgu; $('#eni').value = eni; $('#zich').value = m.zich*100; sonlar();
  $('#ustaxona').dataset.rejim = m.rejim; $('#ustaxona').classList.toggle('takrorda', takror); $('#takror-sozlama').hidden = !takror; T.classList.toggle('sur', asbob === 'sur'); $('#qobiq').classList.toggle('shaffof', !m.fon);
  $('#orqaga').disabled = !tarix.length; $('#oldinga').disabled = !kelajak.length;
  const q = m.qatlamlar[tanlangan]; $('#tanlangan').hidden = q?.tur !== 'bezak'; if (q?.tur === 'bezak') { $('#olcham').value = q.o; $('#burish').value = q.b; $('#bir').checked = !!q.bir; }
  qatlamRoyxat(); chiz();
}

// ---------- birinchi kirish: bitta novda o'zi o'sadi ----------
const NAMUNA = (() => { const a = []; for (let t = 0; t <= 60; t++) { const u = t/60, g = -Math.PI/2+.12+Math.sin(u*3.300)*.33, r = 60+u*350; a.push(Math.cos(g)*r, Math.sin(g)*r); } return a; })();
function namunaBoshla() {
  const tinch = matchMedia('(prefers-reduced-motion: reduce)').matches, q = [{ tur: 'chiz', asbob: 'novda', p: NAMUNA, rang: '#1fa89c', eni: 9 }, { tur: 'chiz', asbob: 'barg', p: [0, -40, 0, -190], rang: '#d4213d', eni: 14 }, { tur: 'chiz', asbob: 'barg', p: [0, -300, 0, -455], rang: '#f2a93b', eni: 12 }];
  $('#taklif').hidden = false; const bosh = performance.now(), D = tinch ? 1 : 2400;
  const qad = t => { if (!namuna) return; const u = Math.min(1, (t-bosh)/D), k = Math.max(4, Math.round(61*Math.min(1, u*1.35))*2), L = [{ ...q[0], p: NAMUNA.slice(0, k) }];
    const osish = (b, o) => { const v = Math.max(0, Math.min(1, (u-o)/.3)); if (v > .05) L.push({ ...b, p: [b.p[0], b.p[1], b.p[2], b.p[1]+(b.p[3]-b.p[1])*v] }); }; osish(q[1], .45); osish(q[2], .68);
    namuna = { ...YANGI, qatlamlar: L }; chiz(); if (u < 1) requestAnimationFrame(qad); };
  namuna = { ...YANGI }; requestAnimationFrame(qad);
}
function namunaOchir() { if (namuna) { namuna = null; $('#taklif').hidden = true; chiz(); } }
function namunaQabul() { if (namuna) { const n = { ...namuna, qatlamlar: namuna.qatlamlar.map(q => ({ ...q })) }; namunaOchir(); ozgar(n); } }

// ---------- katalog ----------
const HSL = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)/255), M = Math.max(r, g, b), k = Math.min(r, g, b), l = (M+k)/2, d = M-k; return [d ? (M === r ? ((g-b)/d+6)%6 : M === g ? (b-r)/d+2 : (r-g)/d+4)*60 : 0, d ? d/(1-Math.abs(2*l-1)) : 0, l]; };
const OILA = [['Qizil', '#d4213d', ([h, s, l]) => s > .3 && l > .15 && (h < 16 || h > 335)], ['Sariq', '#f2a93b', ([h, s, l]) => s > .3 && l > .25 && h >= 16 && h < 62], ['Yashil', '#2e7d4f', ([h, s, l]) => s > .2 && l > .1 && h >= 62 && h < 185], ['Ko‘k', '#7fb2e5', ([h, s, l]) => s > .2 && l > .15 && h >= 185 && h < 300], ['Qora', '#160d14', ([, s, l]) => l < .22 || (l < .32 && s < .15)]];
let shaklF = '', rangF = -1, hududF = '';
function katalogChiz(R) {
  const shakllar = ['', ...new Set(R.map(n => n.shakl))];
  $('#shakllar').replaceChildren(...shakllar.map(s => el('button', { type: 'button', 'aria-pressed': s === shaklF, onclick: () => { shaklF = s; katalogChiz(R); } }, s ? s[0].toUpperCase()+s.slice(1) : 'Hammasi')));
  $('#rang-suz').replaceChildren(...OILA.map(([n, r], i) => el('button', { type: 'button', class: 'rang', style: `--r:${r}`, 'aria-label': n, title: n, 'aria-pressed': rangF === i, onclick: () => { rangF = rangF === i ? -1 : i; katalogChiz(R); } })));
  const vil = [...new Set(R.map(n => n.viloyat).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'uz')), son = v => R.filter(n => n.viloyat === v).length;
  $('#hudud').replaceChildren(el('option', { value: '' }, 'Barcha hududlar'), ...vil.map(v => el('option', { value: v }, `${v} (${son(v)})`))); $('#hudud').value = hududF;
  const soz = $('#qidir').value.toLowerCase().replace(/[‘’ʻʼ'`]/g, ''), mos = R.filter(n => (!shaklF || n.shakl === shaklF) && (!hududF || n.viloyat === hududF) && (rangF < 0 || n.ranglar.some(r => OILA[rangF][2](HSL(r)))) && [n.nom, n.hudud, n.viloyat, n.texnika, n.shakl].join(' ').toLowerCase().replace(/[‘’ʻʼ'`]/g, '').includes(soz));
  // qatorlar to'liq yopilishi uchun bir nechta ornament ikki katak oladi
  const oddiy = mos.filter(n => n.shakl !== 'hoshiya'), q = oddiy.length > 1 ? (4-oddiy.length%4)%4 : 0, keng = new Set(Array.from({ length: q }, (_, i) => oddiy[Math.floor((i+.5)*oddiy.length/q)]));
  $('#mato').replaceChildren(...mos.map(n => el('button', { type: 'button', 'data-id': n.id, class: 'dona ' + (n.shakl === 'hoshiya' ? 'uzun' : keng.has(n) ? 'qosh' : ''), style: `--f:${n.fon}`, onclick: () => batafsil(n) }, el('img', { src: `naqshlar/${n.id}.svg`, alt: n.nom, loading: 'lazy', width: n.en, height: n.boy }), el('span', {}, el('b', {}, n.nom), n.hudud || 'hududi aniqlanmagan'))));
  $('#topilmadi').hidden = !!mos.length;
}
function batafsil(n) {
  const d = $('#batafsil'); d.style.setProperty('--f', n.fon);
  d.replaceChildren(el('div', { class: 'katta' }, el('img', { src: `naqshlar/${n.id}.svg`, alt: n.nom })), el('div', { class: 'd-matn' },
    el('div', { class: 'd-bosh' }, el('h2', {}, n.nom), ik(IK.och, 'Yopish', () => d.close())),
    el('dl', {}, el('dt', {}, 'Hunar'), el('dd', {}, n.texnika), el('dt', {}, 'Hudud'), el('dd', {}, n.hudud || 'Manbada ko‘rsatilmagan')),
    el('div', { class: 'ranglar kichik' }, ...n.ranglar.map(r => el('button', { type: 'button', class: 'rang', style: `--r:${r}`, title: r, 'aria-label': `${r} rangini olish`, onclick: () => { rang = r; xabar('Rang ustaxonaga olindi'); } }))),
    el('button', { type: 'button', class: 'asosiy keng', onclick: () => { d.close(); location.hash = 'ustaxona'; bezakQosh(n.id); } }, 'Ustaxonada ishlatish'),
    el('p', { class: 'izoh' }, 'Manba: ', el('a', { href: n.manba.sahifa, target: '_blank', rel: 'noopener' }, 'TBC Ornaments')))); d.showModal();
}
$('#qidir').oninput = () => katalogChiz(NAQSH); $('#hudud').onchange = e => { hududF = e.target.value; katalogChiz(NAQSH); };

// ---------- saqlash ----------
async function saqlashOch() {
  namunaQabul(); if (!m.qatlamlar.some(q => !q.yashir && !mosEmas(m, q))) { xabar('Avval biror narsa chizing'); return; }
  const tur = m.rejim === 'tor' ? [['Takror bo‘lak', 'Yonma-yon qo‘yilsa, choksiz ulanadi', true]] : [['Rozetka', 'Bitta to‘liq naqsh', false], ['Takror bo‘lak', 'Mato va qog‘oz uchun, choksiz ulanadi', true]];
  await Promise.all(bezaklari(m).map(bezakYukla));
  $('#saqlash-ichi').replaceChildren(...tur.map(([n, izoh, tk]) => {
    const c = el('canvas', { width: 360, height: 360, 'aria-hidden': 'true' }), g = c.getContext('2d'); if (m.fon) { g.fillStyle = m.fon; g.fillRect(0, 0, 360, 360); }
    if (tk) { const u = m.rejim === 'tor' ? .5 : .16; toldir(g, bolakRasm(m, 360), 360, 360, u); } else g.drawImage(toliqRasm(m, 360).c, 0, 0);
    const olish = async (t, b) => { b.disabled = true; try { const nom = `naqsh-${tk ? 'bolak' : 'rozetka'}.${t}`; yuklab(t === 'svg' ? new Blob([await svg(m, tk)], { type: 'image/svg+xml' }) : await png(m, tk), nom); xabar(`${nom} saqlandi`); } catch (e) { xabar('Saqlab bo‘lmadi: ' + e.message); } b.disabled = false; };
    return el('div', { class: 'natija' }, c, el('div', {}, el('h3', {}, n), el('p', {}, izoh), el('div', { class: 'juft' }, el('button', { type: 'button', class: 'asosiy', onclick: e => olish('svg', e.currentTarget) }, 'SVG'), el('button', { type: 'button', class: 'ikkinchi', onclick: e => olish('png', e.currentTarget) }, 'PNG'))));
  })); const ids = bezaklari(m); if (ids.length) $('#saqlash-ichi').append(el('p', { class: 'izoh' }, 'Bezaklar: TBC Ornaments. Ularni qayta sotish mumkin emas.'));
  $('#saqlash').showModal();
}
$('#saqla').onclick = saqlashOch;
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

// ---------- ochilish ----------
let NAQSH = [], girihTayyor = false;
function yol() {
  let h = location.hash.slice(1); if (!['katalog', 'ustaxona', 'girih'].includes(h) || (h === 'katalog' && document.body.classList.contains('katalogsiz'))) h = 'ustaxona';
  $$('main').forEach(x => x.hidden = x.id !== h); $$('.bosh nav a').forEach(a => a.getAttribute('href') === '#'+h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); scrollTo(0, 0);
  if (h === 'ustaxona') korsat(); if (h === 'girih' && !girihTayyor) { girihTayyor = true; girihOch(q => { namunaOchir(); tanlangan = -1; asbob = 'novda'; takror = false; ozgar({ ...m, rejim: 'tor', tor: q.tor, kozgu: true, qatlamlar: [...(m.rejim === 'tor' ? m.qatlamlar.filter(x => !x.tola) : []), q].sort((a, b) => !!b.tola-!!a.tola) }); location.hash = 'ustaxona'; }); }
}
addEventListener('hashchange', yol); new ResizeObserver(chiz).observe($('#qobiq'));
(async () => {
  try { const s = JSON.parse(localStorage.getItem(KALIT)); if (s?.v === 1 && Array.isArray(s.qatlamlar)) m = { ...YANGI, ...s }; } catch { /* yangi varaq */ }
  panel('chizish'); yol(); if (!m.qatlamlar.length) namunaBoshla();
  try { NAQSH = await katalogYukla(); } catch { xabar('Katalog yuklanmadi. Internetni tekshiring.'); return; }
  document.body.classList.toggle('katalogsiz', !NAQSH.length); if (!NAQSH.length) { yol(); return; }
  katalogChiz(NAQSH);
  $('#bezaklar').append(...NAQSH.map(n => el('button', { type: 'button', 'data-id': n.id, title: [n.nom, n.hudud].filter(Boolean).join(', '), 'aria-label': n.nom + ' qo‘shish', style: `--f:${n.fon}`, onclick: () => bezakQosh(n.id) }, el('img', { src: `naqshlar/${n.id}.svg`, alt: '', loading: 'lazy' }))));
  await Promise.allSettled(bezaklari(m).map(bezakYukla)); sahna.k = null; korsat();
})();
