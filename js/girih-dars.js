import { DARS, katak, orinlar, pt, yollar, yulduz } from './girih.js';
const $ = s => document.querySelector(s), KALIT = 'naqsh-ustasi.girih.v1';
const SON = { 6: 'olti', 8: 'sakkiz', 12: 'o‘n ikki' };
const qadamlar = d => { const n = SON[d.qism[0][0]]; return [
  ['Katak', d.tor === 'olti' ? 'Oltiburchakli katak chizamiz. Butun naqsh shundan ko‘payadi.' : 'Kvadrat katak chizamiz. Butun naqsh shundan ko‘payadi.'],
  ['Aylana', `Markazdan aylana chizib, uni ${n} qismga bo‘lamiz.`],
  ['Ko‘pburchak', `Aylana atrofiga ${n}burchak chizamiz. ${d.qoldi}`],
  ['Nuqtalar', 'Har tomonning o‘rtasini belgilaymiz.'],
  ['Nurlar', 'Har nuqtadan ikkita nur chiqadi. Burchakni suring: yulduz o‘zgaradi.'],
  ['Yulduz', 'Nurlar uchrashgan joyda to‘xtaydi. Yulduz tayyor.'],
  ['Takror', 'Kataklarni yonma-yon qo‘yamiz. Chiziqlar bir-biriga ulanib ketadi.'],
  ['Bo‘yoq', 'Yordamchi chiziqlar o‘chadi, naqsh qoladi.'],
]; };
export function girihOch(ustaxonaga) {
  const A = 100, S = $('#girih-svg'); let d = DARS[0], Q = qadamlar(d), q = 0, teta = d.teta, kor = 60, anim, bajarildi = [];
  try { bajarildi = JSON.parse(localStorage.getItem(KALIT)) || []; } catch { /* maxfiy rejim */ }
  const belgi = x => { const t = 'M' + pt(yulduz(x.qism[0][0], 15, x.vazifa === 45 ? 58 : 50)) + 'Z'; return `<svg viewBox="-18 -18 36 36" aria-hidden="true"><path d="${t}" fill="${x.rang[1]}" stroke="none"/></svg>`; };
  $('#darslar').append(...DARS.map(x => { const b = document.createElement('button'); b.type = 'button'; b.dataset.d = x.id; b.title = x.nom; b.style.setProperty('--f', x.rang[0]); b.innerHTML = belgi(x); b.onclick = () => dars(x); return b; }));
  $('#qadamlar').append(...Q.map((_, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = i+1; b.onclick = () => bor(i); li.append(b); return li; }));
  const yo = (p, c, x = '') => `<path class="${c}" pathLength="1" d="${p}" ${x}/>`, yop = p => 'M' + pt(p) + 'Z';
  const sur = (L, x, y) => L.map(p => [p[0]+x, p[1]+y]);
  function chiz(yangi) {
    const k = katak(d, A, teta), B = k.P[0], atrof = k.P.slice(1).flatMap((p, i) => orinlar(d, A, 1).filter(([x, y]) => Math.hypot(p.x+x, p.y+y) < A*.72).map(([x, y]) => ({ ...p, rang: d.rang[i+2], kop: sur(p.kop, x, y), yul: sur(p.yul, x, y) }))), N = (i, s) => i === yangi ? s + ' yangi' : s; let o = '';
    if (q < 7) {
      const xira = q > 5 ? ' xira' : '';
      o += yo(yop(k.chet), N(0, 'yor' + xira));
      if (q >= 1) { o += `<circle class="${N(1, 'yor' + xira)}" pathLength="1" r="${B.r}"/>`; for (let i = 0; i < B.n/2; i++) { const a = (B.bosh+360*i/B.n)*Math.PI/180; o += yo(`M${-Math.cos(a)*B.r} ${-Math.sin(a)*B.r}L${Math.cos(a)*B.r} ${Math.sin(a)*B.r}`, N(1, 'yor ingichka' + xira)); } }
      if (q >= 2) o += atrof.map(p => yo(yop(p.kop), N(2, 'kop yon' + xira))).join('') + yo(yop(B.kop), N(2, 'kop' + xira));
      if (q >= 4 && q < 6) { // nurlar uchrashuvdan sal o'tib turadi, 6-qadamda kesiladi
        const uz = q === 4 ? 1.35 : 1, n = B.yul.length; for (let i = 0; i < n; i += 2) for (const j of [1, n-1]) { const a = B.yul[i], b = B.yul[(i+j)%n]; o += yo(`M${a[0]} ${a[1]}L${a[0]+(b[0]-a[0])*uz} ${a[1]+(b[1]-a[1])*uz}`, N(4, 'nur')); }
      }
      if (q === 5) o += [{ ...B, rang: d.rang[1] }, ...atrof].map(p => `<path class="yul-toliq" style="fill:${p.rang}" d="${yop(p.yul)}"/>`).join('');
      if (q >= 3 && q < 6) o += [B, ...atrof].map(p => p.yul.filter((_, i) => i%2 === 0).map(p => `<circle class="${N(3, 'nuq')}" cx="${p[0]}" cy="${p[1]}" r="1.500"/>`).join('')).join('');
      if (q === 6) { const kop = k.P.map(p => yop(p.kop)).join(''), yul = k.P.map(p => yop(p.yul)).join(''); o += orinlar(d, A, 2).map(([x, y]) => `<g class="yangi-k" style="--k:${Math.round(Math.hypot(x, y)/A)}" transform="translate(${x} ${y})"><path class="kop xira" d="${kop}"/><path class="nur" d="${yul}"/></g>`).join(''); }
    } else { // qavatma-qavat: avval hamma kataklarning bo'yog'i, keyin tasmalar
      const O = orinlar(d, A, 2);
      yollar(d, A, teta).forEach((y, i) => { o += `<g ${y.fill ? `fill="${y.fill}" stroke="none"` : `fill="none" stroke="${y.stroke}" stroke-width="${y.eni}" stroke-linejoin="round"`}>` + O.map(([x, z]) => `<path transform="translate(${x} ${z})" d="${y.d}"/>`).join('') + '</g>'; });
    }
    S.innerHTML = o;
  }
  function kattala(mo) { cancelAnimationFrame(anim); const b = kor, t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 700; const f = t => { const u = Math.max(0, Math.min(1, (t-t0)/D)), e = 1-(1-u)**3; kor = b+(mo-b)*e; S.setAttribute('viewBox', `${-kor} ${-kor} ${2*kor} ${2*kor}`); if (u < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); }
  function vazifa() {
    const bor = bajarildi.includes(d.id), v = $('#vazifa'); v.className = 'vazifa' + (bor ? ' bajarildi' : ''); v.hidden = q < 4;
    v.textContent = bor ? `Bajarildi: ${d.vazifa}° da nurlar tekis chiziqqa tushadi.` : `Topshiriq: burchakni ${d.vazifa}° ga keltiring va nurlar qanday ulanishini kuzating.`;
    document.querySelectorAll('#darslar button').forEach(b => { const x = DARS.find(y => y.id === b.dataset.d), t = bajarildi.includes(x.id); b.setAttribute('aria-pressed', x === d); b.classList.toggle('tayyor', t); b.setAttribute('aria-label', x.nom + (t ? ', bajarilgan' : '')); });
  }
  const burchak = v => { teta = v; $('#burchak').value = v; $('#burchak-son').textContent = v + '°'; };
  function bor(i) {
    const old = i > q; q = Math.max(0, Math.min(Q.length-1, i)); chiz(old || i === 0 ? q : -1); kattala(q >= 6 ? 125 : q >= 2 && d.qism.length > 1 ? 84 : 62);
    $('#qadam-matn').innerHTML = `<b>${Q[q][0]}</b> ${Q[q][1]}`; [...$('#qadamlar').children].forEach((l, k) => { l.className = k < q ? 'otgan' : k === q ? 'shu' : ''; l.firstChild.title = Q[k][0]; l.firstChild.setAttribute('aria-label', `${k+1}-qadam: ${Q[k][0]}`); });
    $('#burchak-qobiq').classList.toggle('och', q >= 4); $('#burchak').disabled = q < 4; $('#q-orqa').disabled = !q; const oxir = q === Q.length-1;
    $('#q-old').textContent = !oxir ? 'Keyingi qadam' : d === DARS[DARS.length-1] ? 'Boshidan' : 'Keyingi girih'; $('#girih-ustaxona').hidden = !oxir; vazifa();
  }
  function dars(x) { d = x; Q = qadamlar(d); $('#girih-nom').textContent = d.nom; burchak(d.teta); q = 0; bor(0); }
  $('#q-old').onclick = () => q < Q.length-1 ? bor(q+1) : dars(DARS[(DARS.indexOf(d)+1)%DARS.length]); $('#q-orqa').onclick = () => bor(q-1);
  $('#burchak').oninput = e => { burchak(+e.target.value); if (q >= 4 && teta === d.vazifa && !bajarildi.includes(d.id)) { bajarildi.push(d.id); try { localStorage.setItem(KALIT, JSON.stringify(bajarildi)); } catch { /* maxfiy rejim */ } vazifa(); } chiz(-1); };
  $('#girih-ustaxona').onclick = () => ustaxonaga({ tur: 'shakl', nom: `${d.nom.replace(' girih', '')}, ${teta}°`, tola: true, tor: d.tor, katak: 250, yollar: yollar(d, 250, teta), rang: d.rang[1] });
  dars(d);
}
