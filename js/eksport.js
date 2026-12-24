// SVG va PNG. SVG da har qatlam bir marta yoziladi, nusxalar <use> orqali: fayl kichik va Illustrator'da tahrirlanadi.
import { amallar, bolak, mul, nusxalar, mosEmas } from './simmetriya.js';
import { yollar, quti } from './shakl.js';
import { bor, bezakYukla, joyi, top } from './bezak.js';
import { bolakRasm, toliqRasm, shaklKatak } from './chizgich.js';

const f = v => +v.toFixed(4), M = a => `matrix(${a.map(f).join(' ')})`;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const bezaklari = m => [...new Set(m.qatlamlar.filter(q => q.tur === 'bezak' && !q.yashir).map(q => q.id))];

export async function svg(m, takror) {
  const ids = bezaklari(m); await Promise.all(ids.map(bezakYukla));
  const b = takror || m.rejim === 'tor' ? bolak(m) : null, [w, h] = b ? [b.w, b.h] : [1000, 1000];
  let defs = ids.map(id => `<g id="bezak-${id}">${bor(id).ichi}</g>`).join('\n'), ichi = '';
  m.qatlamlar.forEach((q, i) => {
    if (q.yashir || mosEmas(m, q)) return; const k = shaklKatak(m, q), K = [k, 0, 0, k, 0, 0];
    const yoz = y => `<path d="${y.d}" ${y.fill ? `fill="${y.fill}"` : `fill="none" stroke="${y.stroke}" stroke-width="${f(y.eni)}" stroke-linecap="round" stroke-linejoin="round"`}/>`;
    const qism = q.tur === 'bezak' ? [`<use href="#bezak-${q.id}" xlink:href="#bezak-${q.id}" transform="${M(joyi(q, bor(q.id)))}"/>`] : q.tur === 'shakl' ? yollar(q).map(yoz) : [yollar(q).map(yoz).join('')];
    const am = amallar(m, q, b), nus = b ? [...nusxalar(b, am, quti(q).map(v => v*k))] : am;
    qism.forEach((tana, j) => { // shaklda har bo'yoq alohida: tartib tuvaldagi bilan bir xil
      const id = qism.length > 1 ? `q${i+1}-${j+1}` : `q${i+1}`;
      defs += `\n<g id="${id}">${tana}</g>`;
      ichi += `<g>${nus.map(a => `<use href="#${id}" xlink:href="#${id}" transform="${M(mul(a, K))}"/>`).join('')}</g>\n`;
    });
  });
  const manba = ids.map(id => { const n = top(id); return `${n.nom}${n.hudud ? ', ' + n.hudud : ''} (TBC Ornaments, ${n.manba.sahifa})`; }).join('; ');
  const x = f(-w/2), y = f(-h/2);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${x} ${y} ${f(w)} ${f(h)}" width="${f(w)}" height="${f(h)}">
<title>Naqsh ustasi</title>${manba ? `\n<desc>Bezaklar manbasi: ${esc(manba)}</desc>` : ''}
<defs>${defs}</defs>
${m.fon ? `<rect x="${x}" y="${y}" width="${f(w)}" height="${f(h)}" fill="${m.fon}"/>\n` : ''}${ichi}</svg>
`;
}
export async function png(m, takror, px = 2048) {
  await Promise.all(bezaklari(m).map(bezakYukla));
  const r = takror || m.rejim === 'tor' ? bolakRasm(m, px, true) : toliqRasm(m, px, true);
  if (m.fon) { r.g.setTransform(1, 0, 0, 1, 0, 0); r.g.globalCompositeOperation = 'destination-over'; r.g.fillStyle = m.fon; r.g.fillRect(0, 0, r.c.width, r.c.height); }
  return new Promise((ok, no) => r.c.toBlob(b => b ? ok(b) : no(new Error('PNG yaratilmadi')), 'image/png'));
}
export function yuklab(blob, nom) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
