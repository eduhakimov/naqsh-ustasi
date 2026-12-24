// Asboblar: nuqtalar ketma-ketligidan SVG yo'l yasaydi. Natija: [{d, fill} | {d, stroke, eni}]
const f = v => +v.toFixed(1);
const P = (x, y) => f(x) + ' ' + f(y);

function silliq(p) { // o'rta nuqtalar orqali kvadrat egri
  if (p.length === 1) return `M${P(...p[0])}l.1 0`;
  let d = 'M' + P(...p[0]);
  for (let i = 1; i < p.length-1; i++) d += `Q${P(...p[i])} ${P((p[i][0]+p[i+1][0])/2, (p[i][1]+p[i+1][1])/2)}`;
  return d + 'L' + P(...p[p.length-1]);
}
// Qo'l titrashini kamaytirish va teng oraliqda qayta nuqtalash
export function tekisla(xy, qadam = 7) {
  let p = []; for (let i = 0; i < xy.length; i += 2) p.push([xy[i], xy[i+1]]);
  for (let k = 0; k < 2; k++) p = p.map((q, i) => i && i < p.length-1 ? [(p[i-1][0]+2*q[0]+p[i+1][0])/4, (p[i-1][1]+2*q[1]+p[i+1][1])/4] : q);
  const o = [p[0]]; let qol = qadam;
  for (let i = 1; i < p.length; i++) {
    let [x, y] = p[i-1]; const [X, Y] = p[i]; let u = Math.hypot(X-x, Y-y);
    while (u >= qol && u > 0) { x += (X-x)*qol/u; y += (Y-y)*qol/u; u -= qol; qol = qadam; o.push([x, y]); }
    qol -= u;
  }
  const z = p[p.length-1], l = o[o.length-1]; if (Math.hypot(z[0]-l[0], z[1]-l[1]) > 1) o.push(z);
  return o;
}
const yon = (p, i) => { const a = p[Math.max(0, i-1)], b = p[Math.min(p.length-1, i+1)]; return Math.atan2(b[1]-a[1], b[0]-a[0]); };

function mixrob(p, eni, kenglik) { // o'zgaruvchan qalinlikdagi chiziq
  const n = p.length-1, L = [], R = [];
  p.forEach((q, i) => { const a = yon(p, i), w = eni/2*kenglik(i/n); L.push([q[0]-Math.sin(a)*w, q[1]+Math.cos(a)*w]); R.unshift([q[0]+Math.sin(a)*w, q[1]-Math.cos(a)*w]); });
  return silliq(L) + 'L' + silliq(R).slice(1) + 'Z';
}
export function barg(x, y, a, uz, en, s = 1) { // s: qaysi yonga egiladi; aylanish yo'nalishi doim bir xil
  const c = Math.cos(a), k = Math.sin(a), T = (u, v) => P(x+u*c-v*s*k, y+u*k+v*s*c);
  const A = `C${T(uz*.22, -en*.95)} ${T(uz*.72, -en*.85)} ${T(uz, en*.12)}`, B = `C${T(uz*.7, en*.42)} ${T(uz*.3, en*.55)} ${T(0, 0)}Z`;
  if (s > 0) return `M${T(0, 0)}${A}${B}`;
  return `M${T(0, 0)}C${T(uz*.3, en*.55)} ${T(uz*.7, en*.42)} ${T(uz, en*.12)}C${T(uz*.72, -en*.85)} ${T(uz*.22, -en*.95)} ${T(0, 0)}Z`;
}
function gajak(p, r, s) { // novda uchidagi buralma
  const z = p[p.length-1], a = yon(p, p.length-1), o = [], cx = z[0]-Math.sin(a)*r*s, cy = z[1]+Math.cos(a)*r*s;
  for (let t = 1; t <= 22; t++) { const g = t/22*Math.PI*2.6, q = r*(1-t/22*.78), b = a-Math.PI/2*s+g*s; o.push([cx+Math.cos(b)*q, cy+Math.sin(b)*q]); }
  return o;
}
export function yollar(q) {
  if (q.tur === 'shakl') return q.yollar;
  const p = tekisla(q.p), { rang, eni } = q, n = p.length;
  if (q.asbob === 'barg') {
    const [a, b] = [p[0], p[n-1]], u = Math.max(Math.hypot(b[0]-a[0], b[1]-a[1]), eni*2.5), g = n > 1 ? Math.atan2(b[1]-a[1], b[0]-a[0]) : -Math.PI/2;
    return [{ d: barg(a[0], a[1], g, u, Math.max(eni*1.6, u*.3)), fill: rang }];
  }
  if (q.asbob === 'chiziq' || n < 5) return [{ d: silliq(p), stroke: rang, eni }];
  if (q.asbob === 'qalam') return [{ d: mixrob(p, eni*1.9, t => .08+.92*Math.pow(Math.sin(Math.PI*Math.min(1, t*.94+.03)), .75)), fill: rang }];
  // novda: poya + navbatma-navbat barglar + uchida gajak
  const uz = n*7, kat = Math.min(1, uz/160), oraliq = Math.max(3, Math.round((eni*2.2+13)/7));
  const burilish = Math.sign(yon(p, n-1)-yon(p, Math.max(0, n-7))) || 1;
  const poya = p.concat(uz > 70 ? gajak(p, (eni*1.5+9)*kat, burilish) : []);
  let d = '', s = 1;
  for (let i = oraliq; i < n-3; i += oraliq, s = -s) { const t = i/n, o = (eni*2.6+16)*(1-.45*t)*kat; d += barg(p[i][0], p[i][1], yon(p, i)+s*.85, o, o*.42, s); }
  const y = [{ d: mixrob(poya, eni, t => 1-.72*t), fill: rang }];
  if (d) y.push({ d, fill: rang });
  return y;
}
export function quti(q) {
  if (q.tur === 'shakl') { const r = q.katak*.8; return [-r, -r, r, r]; }
  if (q.tur === 'bezak') { const r = q.o*.71; return [q.x-r, q.y-r, q.x+r, q.y+r]; }
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (let i = 0; i < q.p.length; i += 2) { a = Math.min(a, q.p[i]); c = Math.max(c, q.p[i]); b = Math.min(b, q.p[i+1]); d = Math.max(d, q.p[i+1]); }
  const z = q.eni*(q.asbob === 'chiziq' ? .6 : 3.2)+(q.asbob === 'novda' ? 24 : 2)+(q.asbob === 'barg' ? Math.hypot(c-a, d-b)*.35 : 0);
  return [a-z, b-z, c+z, d+z];
}
