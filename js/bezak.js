// Katalogdagi SVG larni o'qish: Path2D (tuval uchun) va ichki matn (eksport uchun)
export const katalog = { naqshlar: [] };
const ombor = new Map();
export async function katalogYukla() { katalog.naqshlar = (await (await fetch('naqshlar/katalog.json')).json()).naqshlar; return katalog.naqshlar; }
export const top = id => katalog.naqshlar.find(n => n.id === id);
export const bor = id => ombor.get(id);
export async function bezakYukla(id) {
  if (ombor.has(id)) return ombor.get(id);
  const r = await fetch(`naqshlar/${id}.svg`); if (!r.ok) throw new Error('Bezak yuklanmadi');
  const x = new DOMParser().parseFromString(await r.text(), 'image/svg+xml'), n = top(id);
  const yol = [...x.querySelectorAll('path')].map(p => [p.parentNode.getAttribute('fill'), new Path2D(p.getAttribute('d')), p.getAttribute('fill-rule') || 'nonzero']);
  const ichi = [...x.querySelectorAll('svg > g')].map(g => g.outerHTML.replace(/ xmlns="[^"]+"/g, '')).join('');
  const b = { en: n.en, boy: n.boy, yol, ichi };
  const k = 1024/Math.max(b.en, b.boy), c = document.createElement('canvas'); c.width = Math.ceil(b.en*k); c.height = Math.ceil(b.boy*k);
  const g = c.getContext('2d'); g.scale(k, k); vektor(g, b); b.rasm = c;
  ombor.set(id, b); return b;
}
export function vektor(g, b) { for (const [r, p, q] of b.yol) { g.fillStyle = r; g.fill(p, q); } }
// Bezakning joylashuvi: markazi (x,y), katta tomoni o, burilishi b
export function joyi(q, b) { const k = q.o/Math.max(b.en, b.boy), r = q.b*Math.PI/180, c = Math.cos(r)*k, s = Math.sin(r)*k; return [c, s, -s, c, q.x-c*b.en/2+s*b.boy/2, q.y-s*b.en/2-c*b.boy/2]; }
