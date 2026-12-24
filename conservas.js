// Solo en Cocina: calendario de temporada y etiquetas para imprimir.
(() => {
const L = window.LIBRO, sur6 = m => (m + 5) % 12 + 1;
// meses de mejor momento en el hemisferio sur, clima templado (en el norte se corren seis meses)
const TEMP = [['Tomate y cherry', 'jar:cherry', [12, 1, 2, 3, 4], [9001, 9002, 9003, 549, 738]], ['Morrón y ají', 'jar:morron', [1, 2, 3, 4], [9004, 9010]], ['Pepino', 'jar:pepino', [12, 1, 2, 3], [9012]], ['Durazno', 'jar:durazno', [12, 1, 2, 3], [9013]], ['Berenjena', 'jar:berenjena', [1, 2, 3, 4], [790]], ['Zucchini', 'jar:zucchini', [11, 12, 1, 2, 3], [9008]], ['Chaucha', 'jar:chaucha', [11, 12, 1, 2, 3], [9007]], ['Albahaca', 'jar:albahaca', [11, 12, 1, 2, 3], [827]], ['Ajo nuevo', 'jar:ajo', [11, 12, 1], [505]], ['Remolacha', 'jar:remolacha', [4, 5, 6, 7, 8, 9, 10], [9005]], ['Zanahoria', 'jar:zanahoria', [5, 6, 7, 8, 9, 10], [9011]], ['Repollo', 'jar:chucrut', [5, 6, 7, 8, 9], [611]], ['Hongos cultivados', 'jar:hongo', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], [9009]]];
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const {lee, el, esc, panel, avisa, entrega, hoyISO, fecha} = window.APP;
const zona = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
const alSur = /Argentina|Buenos_Aires|Montevideo|Santiago|Asuncion|Sao_Paulo|La_Paz|Lima|Cordoba|Mendoza|Rosario|Australia|Auckland|Johannesburg/.test(zona);
let sur = lee('recetario-hemisferio', alSur ? 's' : 'n') === 's';
const sec = el(`<section class="temporada"><div class="in"><div class="t-cab"><div><h2>Calendario de conservas</h2><p id="t-hoy"></p></div><label>Hemisferio<select class="b" id="t-h"><option value="s">Sur</option><option value="n">Norte</option></select></label></div><div class="t-ya" id="t-ya"></div><details><summary>Ver los doce meses</summary><div class="t-marco" tabindex="0" role="region" aria-label="Tabla de temporada"><table id="t-t"></table></div></details><p class="t-nota">Orientativo, para clima templado: la cosecha cambia según la región y el año. El invernadero alarga la oferta, pero en temporada la verdura es más barata y sabrosa.</p><button class="b" id="t-e">Hacer etiquetas para frascos</button></div></section>`);
document.querySelector('.cherry').after(sec);
const $ = i => document.getElementById(i);
function pinta() {
  const m = new Date().getMonth() + 1, de = t => sur ? t[2] : t[2].map(sur6), ya = TEMP.filter(t => de(t).includes(m) && t[2].length < 12); $('t-h').value = sur ? 's' : 'n';
  $('t-hoy').textContent = ya.length ? `En ${MES[m - 1]} están en su mejor momento:` : `En ${MES[m - 1]} no hay verduras de esta lista en plena temporada. Los hongos cultivados se consiguen todo el año.`;
  $('t-ya').innerHTML = ya.map(t => `<div>${L.dib(t[1])}<b>${t[0]}</b>${t[3].map(i => { const r = L.RECETAS.find(x => x.id === i); return r ? `<a href="#r${i}">${esc(r.n)}</a>` : ''; }).join('')}</div>`).join('');
  $('t-t').innerHTML = `<thead><tr><th></th>${MES.map((x, i) => `<th scope="col"${i + 1 === m ? ' class="hoy"' : ''}>${x.slice(0, 3)}</th>`).join('')}</tr></thead><tbody>${TEMP.map(t => `<tr><th scope="row">${t[0]}</th>${MES.map((x, i) => { const s = de(t).includes(i + 1); return `<td class="${s ? 'si' : ''}${i + 1 === m ? ' hoy' : ''}">${s ? '<span>sí</span>' : ''}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
}
$('t-h').onchange = e => { sur = e.target.value === 's'; localStorage.setItem('recetario-hemisferio', JSON.stringify(sur ? 's' : 'n')); pinta(); };
$('t-e').onclick = () => etiquetas(); pinta();

const suma = (iso, meses) => { const [a, m, d] = iso.split('-').map(Number), f = new Date(a, m - 1 + meses, 1), u = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(); return [f.getFullYear(), String(f.getMonth() + 1).padStart(2, '0'), String(Math.min(d, u)).padStart(2, '0')].join('-'); };
const TR = '<defs><pattern id="tr" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V5" stroke="#23302b" stroke-width="1.3" opacity=".45"/></pattern></defs>';
const imagen = a => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(L.dibujo(a).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"').replace(/(<svg[^>]*>)/, '$1' + TR)); });
function etiquetas(r) {
  const cs = L.RECETAS.filter(x => x.cat === 'conservas'), alac = x => /^Baño/.test(x?.h || '');
  const d = panel('etiq', 'Etiquetas para frascos', `<label class="c">Conserva<select id="e-r">${cs.map(x => `<option value="${x.id}">${esc(x.n)}</option>`).join('')}</select></label><label class="c">Texto de la etiqueta<input id="e-n" maxlength="42"></label><div class="dos"><label class="c">Envasado<input type="date" id="e-f"></label><label class="c">Consumir antes de<input type="date" id="e-v"></label></div><p id="e-a"></p><p>Hoja A4 con 8 etiquetas de unos 9 × 6 cm. En el iPhone, guárdala en Fotos o en Archivos y elige Imprimir.</p><canvas id="hoja" width="1654" height="2339" role="img" aria-label="Vista previa de la hoja de etiquetas"></canvas><div class="fila"><button class="b r" id="e-g">Guardar la hoja</button></div>`);
  const g = i => d.querySelector('#e-' + i), cv = d.querySelector('#hoja'), x = cv.getContext('2d'); let turno = 0;
  g('r').value = (r || cs[0]).id; g('f').value = hoyISO();
  const elige = () => { const s = cs.find(y => y.id === +g('r').value); g('n').value = s.n.replace(/ \((heladera|heladera o freezer)\)/, '').slice(0, 42); vence(); };
  const vence = () => { const s = cs.find(y => y.id === +g('r').value); g('v').value = alac(s) && g('f').value ? suma(g('f').value, 12) : ''; g('a').textContent = alac(s) ? 'Un año es lo recomendado para un frasco bien cerrado, en lugar fresco y oscuro. Sin tapa hundida, va a la heladera y se usa en pocos días.' : 'Esta conserva no va a la alacena. Pon la fecha según lo que indica la receta; la etiqueta dirá «Guardar en frío».'; dibuja(); };
  async function dibuja() {
    const t = ++turno, s = cs.find(y => y.id === +g('r').value), im = await imagen(s.art); await Promise.all(['64px Shrikhand', '600 30px Bitter'].map(f => document.fonts.load(f).catch(() => {}))); if (t !== turno) return;
    x.fillStyle = '#fff'; x.fillRect(0, 0, 1654, 2339); const W = 709, HH = 472, GX = (1654 - 2 * W) / 3, GY = (2339 - 4 * HH) / 5;
    for (let n = 0; n < 8; n++) { const X = GX + (n % 2) * (W + GX), Y = GY + (n >> 1) * (HH + GY);
      x.fillStyle = '#fbeecb'; x.strokeStyle = '#23302b'; x.lineWidth = 6; x.beginPath(); x.roundRect(X, Y, W, HH, 34); x.fill(); x.stroke();
      x.strokeStyle = '#1f4f3d'; x.lineWidth = 4; x.beginPath(); x.roundRect(X + 16, Y + 16, W - 32, HH - 32, 22); x.stroke();
      x.drawImage(im, 160, 0, 480, 600, X + 26, Y + 88, 238, 297);
      x.fillStyle = '#1f4f3d'; x.textBaseline = 'alphabetic'; let c = 56, li; const pal = g('n').value.trim().split(/\s+/);
      do { c -= 2; x.font = `${c}px Shrikhand, Georgia, serif`; li = ['']; pal.forEach(p => { const q = (li.at(-1) + ' ' + p).trim(); if (x.measureText(q).width > 400 && li.at(-1)) li.push(p); else li[li.length - 1] = q; }); } while (c > 26 && (li.length > 3 || li.some(l => x.measureText(l).width > 400)));
      let y = Y + 60 + c; li.forEach(l => { x.fillText(l, X + 272, y); y += c * 1.12; });
      x.fillStyle = '#23302b'; const pie = [['Envasado', g('f').value], ['Consumir antes de', g('v').value]]; let z = Y + HH - 154;
      pie.forEach(([a, b]) => { x.font = '500 25px Bitter, Georgia, serif'; x.fillText(a, X + 272, z); x.font = '700 28px Bitter, Georgia, serif'; const v = b ? fecha(b) : '__ /__ /____'; x.fillText(v, X + W - 40 - x.measureText(v).width, z); z += 42; });
      x.font = '600 25px Bitter, Georgia, serif'; x.fillStyle = '#a42816'; x.fillText(alac(s) ? 'Abierto, a la heladera' : 'Guardar en frío', X + 272, z + 4); }
  }
  g('r').onchange = elige; g('n').oninput = dibuja; g('f').onchange = vence; g('v').onchange = dibuja; elige();
  g('g').onclick = () => cv.toBlob(async b => { if (await entrega(new File([b], 'etiquetas-conserva.png', {type: 'image/png'}), 'Etiquetas')) avisa('Hoja de etiquetas creada'); }, 'image/png');
}
window.CONSERVAS = {boton(r, pie, el) { if (r.cat !== 'conservas' || pie.querySelector('.b-etq')) return; const b = el('<button class="b b-etq">Hacer etiquetas</button>'); b.onclick = () => etiquetas(r); pie.append(b); }};
if (L.D.open && L.act()) CONSERVAS.boton(L.act(), L.D.querySelector('.pie'), el);
})();
