// Tuvalga chizish. Tayyor qatlamlar keshda turadi, chizilayotgan chiziq uning ustiga tushadi: telefonda ham silliq.
import { mul, bolak, amallar, nusxalar, mosEmas } from './simmetriya.js';
import { yollar, quti } from './shakl.js';
import { bor, joyi, vektor } from './bezak.js';

const kesh = new WeakMap();
function tayyor(q) { let y = kesh.get(q); if (!y) { y = yollar(q).map(v => ({ ...v, p: new Path2D(v.d) })); kesh.set(q, y); } return y; }

function bitta(g, q, aniq, yollari) {
  if (q.tur === 'bezak') {
    const b = bor(q.id); if (!b) return; g.transform(...joyi(q, b));
    if (aniq) vektor(g, b); else g.drawImage(b.rasm, 0, 0, b.en, b.boy); return;
  }
  for (const y of yollari || tayyor(q)) {
    if (y.fill) { g.fillStyle = y.fill; g.fill(y.p); }
    if (y.stroke) { g.strokeStyle = y.stroke; g.lineWidth = y.eni; g.lineCap = g.lineJoin = 'round'; g.stroke(y.p); }
  }
}
export const shaklKatak = (m, q) => q.tola && m.rejim === 'tor' ? m.katak/q.katak : 1;
// asos: birliklardan pikselga matritsa. b: bo'lak (takror) yoki null (to'liq rasm)
export function qatlamChiz(g, m, q, asos, b, aniq) {
  if (q.yashir || mosEmas(m, q)) return;
  const k = shaklKatak(m, q), K = [k, 0, 0, k, 0, 0], z = quti(q).map(v => v*k), am = amallar(m, q, b);
  const nus = b ? [...nusxalar(b, am, z)] : am;
  // shakl (girih): avval hamma nusxaning bo'yog'i, keyin tasmasi. Aks holda qo'shni katak foni ustini yopib qo'yadi
  for (const yl of q.tur === 'shakl' ? tayyor(q).map(y => [y]) : [null]) for (const a of nus) { g.setTransform(...mul(mul(asos, a), K)); bitta(g, q, aniq, yl); }
}
export function bolakRasm(m, pikselEni, aniq = false, qatlamlar = m.qatlamlar) {
  const b = bolak(m), c = document.createElement('canvas');
  c.width = Math.max(8, Math.round(pikselEni)); c.height = Math.max(8, Math.round(pikselEni*b.h/b.w));
  const g = c.getContext('2d'), s = [c.width/b.w, 0, 0, c.height/b.h, c.width/2, c.height/2];
  for (const q of qatlamlar) qatlamChiz(g, m, q, s, b, aniq);
  return { c, g, s, b };
}
export function toliqRasm(m, px, aniq = false) {
  const c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d');
  for (const q of m.qatlamlar) qatlamChiz(g, m, q, [px/1000, 0, 0, px/1000, px/2, px/2], null, aniq);
  return { c, g };
}
export function toldir(g, r, W, H, masshtab) { // masshtab: 1 birlik necha piksel
  g.setTransform(1, 0, 0, 1, 0, 0); const p = g.createPattern(r.c, 'repeat'), kx = r.b.w*masshtab/r.c.width, ky = r.b.h*masshtab/r.c.height;
  p.setTransform(new DOMMatrix([kx, 0, 0, ky, W/2-r.b.w*masshtab/2, H/2-r.b.h*masshtab/2])); g.fillStyle = p; g.fillRect(0, 0, W, H);
}

export class Sahna {
  constructor(tuval) { this.t = tuval; this.g = tuval.getContext('2d'); this.k = null; this.holat = {}; }
  olcham() { const r = this.t.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), p = Math.round(r.width*d); if (p && this.t.width !== p) { this.t.width = this.t.height = p; this.k = null; } }
  kerak(m, takror) { return takror || m.rejim === 'tor'; }
  // jonli: hali tugamagan qatlam
  chiz(m, { jonli = null, takror = false, masshtab = .3, yordam = true } = {}) {
    this.olcham(); const W = this.t.width; if (!W) return; const s = W/1000, g = this.g, bl = this.kerak(m, takror), ms = takror ? s*masshtab : s;
    const imzo = JSON.stringify([m.rejim, m.n, m.kozgu, m.tor, m.katak, bl, takror && [m.zich, m.joylash], ms]);
    const e = this.k, L = m.qatlamlar, qosh = e && e.imzo === imzo && L.length >= e.L.length && e.L.every((q, i) => q === L[i]);
    if (!qosh) this.k = bl ? { ...bolakRasm(m, bolak(m).w*ms), imzo, L } : { ...toliqRasm(m, W), s: [s, 0, 0, s, W/2, W/2], b: null, imzo, L };
    else { for (const q of L.slice(e.L.length)) qatlamChiz(e.g, m, q, e.s, e.b); e.L = L; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W); if (m.fon) { g.fillStyle = m.fon; g.fillRect(0, 0, W, W); }
    let k = this.k;
    if (bl) {
      if (jonli) { const c = this.vaqtincha(k.c.width, k.c.height), h = c.getContext('2d'); h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, c.width, c.height); h.drawImage(k.c, 0, 0); qatlamChiz(h, m, jonli, k.s, k.b); k = { ...k, c }; }
      toldir(g, k, W, W, ms);
    } else { g.drawImage(k.c, 0, 0); if (jonli) qatlamChiz(g, m, jonli, k.s, null); }
    if (yordam && !takror) this.yordam(m, s, W);
  }
  vaqtincha(w, h) { const c = this.v ||= document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
  yordam(m, s, W) {
    const g = this.g; g.setTransform(s, 0, 0, s, W/2, W/2); g.lineWidth = 1.2; g.strokeStyle = 'rgba(160,150,150,.32)'; g.setLineDash([3, 7]); g.beginPath();
    if (m.rejim === 'aylana') {
      const n = m.kozgu ? m.n*2 : m.n; for (let i = 0; i < n; i++) { const a = Math.PI*2*i/n-Math.PI/2; g.moveTo(Math.cos(a)*24, Math.sin(a)*24); g.lineTo(Math.cos(a)*490, Math.sin(a)*490); }
      for (const r of [245, 490]) { g.moveTo(r, 0); g.arc(0, 0, r, 0, 7); }
    } else {
      const b = bolak(m), i = Math.ceil(500/b.w), j = Math.ceil(500/b.h);
      for (let x = -i; x <= i; x++) { g.moveTo((x+.5)*b.w, -500); g.lineTo((x+.5)*b.w, 500); } for (let y = -j; y <= j; y++) { g.moveTo(-500, (y+.5)*b.h); g.lineTo(500, (y+.5)*b.h); }
    }
    g.stroke(); g.setLineDash([]);
  }
}
