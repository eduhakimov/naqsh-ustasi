// Girih: "tutash ko'pburchaklar" usuli. To'shama = takrorlanadigan katak ichidagi muntazam ko'pburchaklar.
const rd = g => g*Math.PI/180, f = v => +v.toFixed(2), Q3 = Math.sqrt(3), Q2 = Math.SQRT2;
export const pt = p => p.map(q => f(q[0]) + ' ' + f(q[1])).join('L');
// n qirrali muntazam ko'pburchak, ichki radius r, birinchi tomon o'rtasi `bosh` burchakda
export function yulduz(n, r, teta, bosh = 0, cx = 0, cy = 0) {
  const T = Math.tan(Math.PI/n), th = rd(teta), t = r*T/(Math.cos(th)+Math.sin(th)*T);
  const px = r-t*Math.sin(th), py = t*Math.cos(th), pr = Math.hypot(px, py), og = Math.atan2(py, px), o = [];
  for (let k = 0; k < n; k++) { const a = rd(bosh)+2*Math.PI*k/n; o.push([cx+r*Math.cos(a), cy+r*Math.sin(a)], [cx+pr*Math.cos(a+og), cy+pr*Math.sin(a+og)]); }
  return o; // juft: tomon o'rtasi, toq: nurlar uchrashgan joy
}
export function kopburchak(n, r, bosh = 0, cx = 0, cy = 0) {
  const R = r/Math.cos(Math.PI/n);
  return Array.from({ length: n }, (_, k) => { const a = rd(bosh)+Math.PI/n+2*Math.PI*k/n; return [cx+R*Math.cos(a), cy+R*Math.sin(a)]; });
}
const ich = (n, s) => s/2/Math.tan(Math.PI/n); // tomoni s bo'lgan n-burchakning ichki radiusi
// Har dars: katak eni 1, s: tomon uzunligi, qism: [n, burilish, x, y]. Birinchisi asosiy ko'pburchak.
const U = 1/(2*Q3), UCH = b => [[3, b, .5, U], [3, b+180, .5, -U]]; // uchta katak uchrashgan ikki nuqta
export const DARS = [
  { id: 'sakkiz', nom: 'Sakkiz qirrali girih', tor: 'kvadrat', s: Q2-1, qism: [[8, 0, 0, 0], [4, 45, .5, .5]], teta: 58, vazifa: 45, qoldi: 'To‘rt burchakda kichik kvadratlar uchun joy qoladi.', rang: ['#1d5f73', '#f2a93b', '#d4213d'] },
  { id: 'olti', nom: 'Olti qirrali girih', tor: 'olti', s: 1/Q3, qism: [[6, 0, 0, 0]], teta: 48, vazifa: 60, qoldi: 'Oltiburchaklar joyni to‘liq yopadi, bo‘shliq qolmaydi.', rang: ['#7a1a34', '#f6c667'] },
  { id: 'olti-uch', nom: 'Olti va uchburchak', tor: 'olti', s: .5, qism: [[6, 30, 0, 0], [3, 270, .5, U], [3, 90, .5, -U]], teta: 45, vazifa: 60, qoldi: 'Oltiburchaklar uchi bilan tegadi, orada uchburchaklar qoladi.', rang: ['#223a86', '#f6ead6', '#e0603a', '#e0603a'] },
  { id: 'on-ikki', nom: 'O‘n ikki qirrali girih', tor: 'olti', s: Math.tan(Math.PI/12), qism: [[12, 0, 0, 0], ...UCH(90)], teta: 58, vazifa: 45, qoldi: 'O‘n ikki burchaklar yonma-yon tursa, orada uchburchaklar qoladi.', rang: ['#0f4d46', '#f2a93b', '#c9e0d2', '#c9e0d2'] },
  { id: 'uch-xil', nom: 'Uch xil yulduz', tor: 'olti', s: 1/(1+1/Math.tan(Math.PI/12)), qism: [[12, 0, 0, 0], [6, 30, .5, U], [6, 30, .5, -U], [4, 0, .5, 0], [4, 60, .25, Q3/4], [4, 120, -.25, Q3/4]], teta: 50, vazifa: 60, qoldi: 'Bo‘shliqlarga oltiburchak va kvadrat tushadi.', rang: ['#2a1c52', '#f2a93b', '#1fa89c', '#1fa89c', '#e2466b', '#e2466b', '#e2466b'] },
  { id: 'gulchambar', nom: 'Gulchambar girih', tor: 'olti', s: 1/(Q3+1), qism: [[6, 0, 0, 0], [4, 0, .5, 0], [4, 60, .25, Q3/4], [4, 120, -.25, Q3/4], ...UCH(270)], teta: 52, vazifa: 60, qoldi: 'Oltiburchak atrofini kvadrat va uchburchaklar o‘rab turadi.', rang: ['#8c2f1c', '#f6ead6', '#1d6f86', '#1d6f86', '#1d6f86', '#f2a93b', '#f2a93b'] },
];
export const QATOR = { kvadrat: 1, olti: Q3/2 };
// Katak nusxalarining o'rni (r: necha qavat)
export function orinlar(d, a, r) {
  const o = [], q = d.tor === 'olti'; for (let j = -r; j <= r; j++) for (let i = -r-1; i <= r+1; i++) { const x = (i+(q && j%2 ? .5 : 0))*a, y = j*a*QATOR[d.tor]; if (Math.abs(x) < (r+.6)*a) o.push([x, y]); } return o;
}
export function katak(d, a, teta) {
  const P = d.qism.map(([n, b, x, y]) => { const r = ich(n, d.s)*a; return { n, r, bosh: b, x: x*a, y: y*a, kop: kopburchak(n, r, b, x*a, y*a), yul: yulduz(n, r, teta, b, x*a, y*a) }; });
  const chet = k => d.tor === 'olti' ? kopburchak(6, a/2*k) : kopburchak(4, a/2*k);
  return { P, chet: chet(1), fon: chet(1.02) }; // fon sal kattaroq: kataklar orasida oq chok ko'rinmaydi
}
const TASMA = '#f6ead6', CHET = '#160d14';
export function yollar(d, a, teta) {
  const k = katak(d, a, teta), Y = k.P.map(p => 'M' + pt(p.yul) + 'Z'), e = a*Math.min(.024, d.s*.07), [fon, ...r] = d.rang, birga = Y.join('');
  return [{ d: 'M' + pt(k.fon) + 'Z', fill: fon }, ...Y.map((y, i) => ({ d: y, fill: r[i] })), { d: birga, stroke: CHET, eni: f(e*1.7) }, { d: birga, stroke: TASMA, eni: f(e) }];
}
