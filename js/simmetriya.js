// Simmetriya: har amal [a,b,c,d,e,f] matritsa (canvas va SVG bilan bir xil tartib)
export const mul = (m, n) => [m[0]*n[0]+m[2]*n[1], m[1]*n[0]+m[3]*n[1], m[0]*n[2]+m[2]*n[3], m[1]*n[2]+m[3]*n[3], m[0]*n[4]+m[2]*n[5]+m[4], m[1]*n[4]+m[3]*n[5]+m[5]];
export const bur = g => { const r = g*Math.PI/180, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0, 0]; };
export const sil = (x, y) => [1, 0, 0, 1, x, y];
const KOZGU = [-1, 0, 0, 1, 0, 0];

export function aylana(n, kozgu) {
  const o = [];
  for (let k = 0; k < n; k++) { const r = bur(360*k/n); o.push(r); if (kozgu) o.push(mul(r, KOZGU)); }
  return o;
}
const Q3 = Math.sqrt(3);
// boy: bo'lak balandligi / eni; joy: bo'lak ichidagi markazlar; n: markazdagi burilish soni
export const TORLAR = {
  kvadrat: { nom: 'Kvadrat', boy: 1, joy: [[0, 0]], n: 4 },
  siljima: { nom: 'Siljima', boy: 1, joy: [[0, 0], [.5, .5]], n: 4 },
  olti: { nom: 'Olti qirra', boy: Q3, joy: [[0, 0], [.5, Q3/2]], n: 6 },
  oddiy: { nom: 'Oddiy', boy: 1, joy: [[0, 0]], n: 1 },
};
export const JOYLASH = { qator: { boy: 1, joy: [[0, 0]] }, uya: { boy: Q3, joy: [[0, 0], [.5, Q3/2]] } };

// Takrorlanadigan bo'lak: eni, boyi, to'liq amallar va faqat joylashish amallari
export function bolak(m) {
  const tor = m.rejim === 'tor', t = tor ? TORLAR[m.tor] : JOYLASH[m.joylash];
  const w = tor ? m.katak : 1000*m.zich, h = w*t.boy;
  const joy = t.joy.map(([x, y]) => sil(x*w, y*w));
  const nuqta = tor ? aylana(t.n, m.kozgu && t.n > 1) : aylana(m.n, m.kozgu);
  return { w, h, joy, amal: joy.flatMap(j => nuqta.map(a => mul(j, a))) };
}
// to'liq to'shama (girih) faqat o'z to'rida to'g'ri ulanadi
export const mosEmas = (m, q) => !!q.tola && (m.rejim !== 'tor' || (q.tor || 'kvadrat') !== m.tor);
export const amallar = (m, q, b) => q.bir || q.tola ? (b ? b.joy : [[1, 0, 0, 1, 0, 0]]) : (b ? b.amal : aylana(m.n, m.kozgu));

// Matritsadan o'tgan quti [x0,y0,x1,y1]
export function qutiOt(a, q) {
  const X = [], Y = [];
  for (const [x, y] of [[q[0], q[1]], [q[2], q[1]], [q[0], q[3]], [q[2], q[3]]]) { X.push(a[0]*x+a[2]*y+a[4]); Y.push(a[1]*x+a[3]*y+a[5]); }
  return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)];
}
// Bo'lakni choksiz to'ldirish uchun kerak bo'lgan BARCHA nusxalar (uzun chiziq bir necha katakka o'tsa ham)
export function* nusxalar(b, amal, quti) {
  for (const a of amal) {
    const q = qutiOt(a, quti);
    const i0 = Math.ceil((-b.w/2-q[2])/b.w), i1 = Math.floor((b.w/2-q[0])/b.w), j0 = Math.ceil((-b.h/2-q[3])/b.h), j1 = Math.floor((b.h/2-q[1])/b.h);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) yield mul(sil(i*b.w, j*b.h), a);
  }
}
