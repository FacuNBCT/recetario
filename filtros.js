// Filtros de alimentación y nutrición. Lee window.NUTRI_D (nutri.js, lo genera armar-app.js) y sirve a la portada, los libros y el plan.
// fila: [cálculo 0/1/2, gluten 0 no 1 sí 2 mirar etiqueta, harina, marcas, alérgenos en los pasos, gramos, porciones, estimadas, unidad, [kcal prot carb azúcar grasa saturada fibra agregada], a revisar, fitness]
(() => {
const KE = 'recetario-filtros', KP = 'recetario-porciones';
const lee = (k, d, s = localStorage) => { try { return JSON.parse(s.getItem(k)) ?? d; } catch (e) { return d; } };
let est = lee(KE, {}, sessionStorage), pors = lee(KP, {}), orden = '';
let propias = null;
// las recetas agregadas por la persona se calculan en el dispositivo; si algo no se reconoce, no se afirma que sea apta
function propia(l, id) {
  if (!window.NUTRICION) return; if (!propias) { propias = {}; for (const x of lee('recetario-mias', [])) try { const r = {id: x.id, n: x.n, cat: x.cat, y: x.y, g: [{t: '', i: x.ing.filter(s => !/:$/.test(s)).map(s => [s])}], p: x.pas, nota: x.nota}, c = NUTRICION.compacta(r, x.libro), t = NUTRICION.nor([x.n, ...x.ing, ...x.pas].join(' '));
    const f = NUTRICION.receta(r, x.libro).falta; if (/\b(flour|wheat|bread|farina|farine|farinha|meel|bloem|mehl|weizen|brood|brot|un\b.*\bseker|rye|barley|couscous|semola)\b/.test(t) && !/gluten.?free/.test(t)) { c[1] = 1; c[2] = 1; } else if (f.length || (t.match(/ (the|and|with|until|het|een|met|und|mit|avec|dans|com|di|il|ve|ile) /g) || []).length > 2) c.duda = f.slice(0, 5); propias[x.libro + x.id] = c; } catch (e) {} }
  return propias[l + id];
}
const dat = (l, id) => window.NUTRI_D[l][id] || propia(l, id);
function vals(l, id, p) {   // valores de una porción
  const d = dat(l, id); if (!d || !d[0]) return null; const por = p || pors[l + id] || d[6], v = d[9].map(x => x / por);
  return {por, propia: !!pors[l + id], g: d[5] / por, kcal: v[0], prot: v[1], carb: v[2], azu: v[3], gra: v[4], sat: v[5], fib: v[6], agr: v[7], cien: d[9].map(x => x * 100 / d[5]), firme: d[0] === 2};
}
const veg = d => !/[cxap]/.test(d[3]), vgn = d => veg(d) && !/[lhi]/.test(d[3]);
const F = {
  gl: ['Sin gluten (celíacos)', d => d[1] !== 1], har: ['Sin harinas', d => !d[2]], fit: ['Fitness', d => d[11]],
  pro: ['Alta en proteína', (d, v, l) => v && v.prot * 4 / v.kcal >= .2 && v.prot >= (l === 'c' ? 15 : 8), 'Al menos 20% de las calorías y 15 g por porción (8 g en los dulces)'],
  veg: ['Vegetariana', d => veg(d)], vgn: ['Vegana', d => vgn(d)],
  carb: ['Baja en carbohidratos', (d, v) => v && v.firme && v.carb <= 15, 'Hasta 15 g por porción'],
  azu: ['Baja en azúcar', (d, v) => v && v.firme && v.cien[3] <= 5, 'Hasta 5 g cada 100 g'],
  gra: ['Baja en grasa', (d, v) => v && v.firme && v.cien[4] <= 3, 'Hasta 3 g cada 100 g'],
  fib: ['Alta en fibra', (d, v) => v && v.fib >= 6, 'Al menos 6 g por porción'],
};
const PRIM = ['gl', 'har', 'fit', 'pro'], KCAL = [200, 300, 400, 500, 600];
const activos = () => Object.keys(F).filter(k => est[k]).concat(est.kcal ? ['kcal'] : []);
const activo = () => activos().length > 0;
function pasa(l, id) {
  const a = activos(); if (!a.length) return true; const d = dat(l, id); if (!d) return false; const v = vals(l, id); if (d.duda && a.some(k => ['gl', 'har', 'veg', 'vgn'].includes(k))) return false;
  return a.every(k => k === 'kcal' ? v && v.firme && v.kcal <= est.kcal : F[k][1](d, v, l));
}
function ordena(a, o, l) { orden = o; if (o !== 'prot' && o !== 'kcal') return a; const s = l ? r => vals(l, r.id) : x => vals(x[0], x[1]); return a.map(r => [r, s(r)]).sort((x, y) => !x[1] - !y[1] || (x[1] ? o === 'prot' ? y[1].prot - x[1].prot : x[1].kcal - y[1].kcal : 0)).map(x => x[0]); }
const ent = n => Math.round(n), g1 = n => (n < 10 ? Math.round(n * 10) / 10 : Math.round(n)).toString().replace('.', ',');
const NUTR = ['pro', 'carb', 'azu', 'gra', 'fib', 'kcal'];
function linea(l, id) { if (orden !== 'prot' && orden !== 'kcal' && !activos().some(k => NUTR.includes(k))) return ''; const v = vals(l, id); return v ? `≈ ${ent(v.kcal / 10) * 10} kcal y ${ent(v.prot)} g de proteína por porción` : 'Nutrición sin calcular'; }
const guarda = () => { try { sessionStorage.setItem(KE, JSON.stringify(est)); } catch (e) {} dispatchEvent(new Event('filtros')); };
function limpia() { est = {}; try { sessionStorage.removeItem(KE); } catch (e) {} marca(); }
const chip = (k, t) => `<button type="button" class="b" data-n="${k}" aria-pressed="false">${t || F[k][0]}</button>`;
function avisos() {
  const t = []; if (est.gl) t.push('Ninguna lleva ingredientes con gluten, pero los envasados pueden tener trazas: usa solo los que digan «sin TACC» o «libre de gluten». Cada receta indica cuáles revisar.');
  if (est.har) t.push('Sin harina, pan, masa ni fideos. Pueden llevar avena, almidón o almendra molida.');
  if (activos().some(k => NUTR.includes(k))) t.push('Los valores son estimados a partir de los ingredientes. Las recetas sin cantidades quedan fuera.'); return t.join(' ');
}
function marca() {
  document.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', !!est[b.dataset.n]));
  const n = activos().filter(k => !PRIM.includes(k)).length;
  document.querySelectorAll('.d-mas').forEach(b => { b.textContent = n ? `Más filtros (${n})` : 'Más filtros'; b.setAttribute('aria-pressed', n > 0); });
  document.querySelectorAll('.d-av').forEach(p => { p.textContent = avisos(); p.hidden = !p.textContent; });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; const k = b.dataset.n; est[k] ? delete est[k] : est[k] = 1; marca(); guarda(); });
function mas() {
  const op = k => `<div>${chip(k, '')}${F[k][2] ? `<small>${F[k][2]}</small>` : ''}</div>`;
  const d = APP.panel('mas-filtros', 'Alimentación y nutrición', `<h3>Alimentación</h3><div class="d-op">${['gl', 'har', 'veg', 'vgn', 'fit'].map(op).join('')}</div><h3>Por nutrición</h3><label class="c">Calorías por porción<select id="d-kcal"><option value="">Sin límite</option>${KCAL.map(k => `<option value="${k}"${est.kcal === k ? ' selected' : ''}>Hasta ${k} kcal</option>`).join('')}</select></label><div class="d-op">${['pro', 'carb', 'azu', 'gra', 'fib'].map(op).join('')}</div><p class="d-av" hidden></p><div class="fila"><button class="b r" id="d-ver"></button><button class="b" id="d-no">Quitar estos filtros</button></div>`);
  const ver = () => { const c = document.querySelector('#cuenta') || document.querySelector('#res h2'); d.querySelector('#d-ver').textContent = !activo() ? 'Cerrar' : 'Ver ' + (c && c.offsetParent !== null ? c.textContent : 'recetas'); };
  d.querySelector('#d-kcal').onchange = e => { e.target.value ? est.kcal = +e.target.value : delete est.kcal; marca(); guarda(); };
  addEventListener('filtros', ver); d.addEventListener('close', () => removeEventListener('filtros', ver)); marca(); ver();
  d.querySelector('#d-ver').onclick = () => { d.close(); (document.getElementById('lista') || document.getElementById('res'))?.scrollIntoView(); };
  d.querySelector('#d-no').onclick = () => { limpia(); guarda(); d.querySelector('#d-kcal').value = ''; };
}
function barra(antes) {
  const s = document.createElement('div'); s.className = 'dietas'; s.innerHTML = `<div class="d-f" role="group" aria-label="Alimentación y nutrición">${PRIM.map(k => chip(k, {gl: 'Celíacos', pro: 'Proteína'}[k])).join('')}<button type="button" class="b d-mas" aria-haspopup="dialog">Más filtros</button></div><p class="d-av" hidden></p>`;
  s.querySelector('.d-mas').onclick = mas; antes(s); marca();
}

/* ---------- cuadro dentro de cada receta ---------- */
function cuadro(l, r) {
  const d = dat(l, r.id); if (!d) return null; const s = document.createElement('section'); s.className = 'nut'; const e = APP.esc;
  const gl = d[1] !== 1 && d.duda ? `<p><b>No sé si tiene gluten.</b> ${d.duda.length ? 'No reconozco: ' + e(d.duda.join(', ')) + '.' : 'La receta está en otro idioma.'} Si eres celíaco, revísala antes de cocinar.</p>` : d[1] === 1 ? '<p><b>Contiene gluten.</b> No es apta para celíacos.</p>' : `<p><b>Sin ingredientes con gluten.</b>${d[10].length ? ' Compra estos con el sello «sin TACC»: ' + e(d[10].map(x => APP.parte(x)[2].replace(/\s*\([^)]*\)/g, '')).filter((x, i, a) => a.indexOf(x) === i).slice(0, 8).join(', ')) + '.' : ' Cuida que no se contaminen con harina al cocinar.'}</p>`;
  const pinta = () => {
    const v = vals(l, r.id); if (!v) { s.innerHTML = `<h4>Nutrición</h4><p>${r.cat === 'conservas' ? 'No se calcula en las conservas: parte del líquido, la sal y el azúcar queda en el frasco.' : r.mia ? 'Faltan cantidades o hay ingredientes que no reconozco, así que no puedo calcularla.' : 'Al autor le faltó escribir cantidades, así que no hay datos suficientes para calcularla.'}</p>${gl}`; return; }
    const f = (a, b, c) => `<div${c ? ' class="s"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`, m = v.por % 1 ? g1(v.por) : v.por;
    s.innerHTML = `<h4>Nutrición estimada por porción</h4><div class="fila n-p"><button class="b" data-p="-1" aria-label="Menos porciones"${v.por <= 1 ? ' disabled' : ''}>−</button><span role="status">Rinde <b>${m} ${v.por === 1 ? 'porción' : 'porciones'}</b> de ${ent(v.g / 5) * 5} g${!v.propia && d[8] && d[8] !== '1 unidad' ? ` (${d[8]})` : ''}</span><button class="b" data-p="1" aria-label="Más porciones">+</button></div>${!v.propia && d[7] ? '<p class="ch">El autor no dijo cuántas porciones salen: es un cálculo por peso. Ajústalo a como la sirvas.</p>' : ''}<dl>${f('Calorías', ent(v.kcal) + ' kcal')}${f('Proteína', g1(v.prot) + ' g')}${f('Carbohidratos', g1(v.carb) + ' g')}${f('Azúcares', g1(v.azu) + ' g', 1)}${f('Grasas', g1(v.gra) + ' g')}${f('Saturadas', g1(v.sat) + ' g', 1)}${f('Fibra', g1(v.fib) + ' g')}</dl><p class="ch">Calculada con los ingredientes en crudo y tablas de alimentos; puede variar según las marcas.${v.firme ? '' : ' Falta la cantidad de algún ingrediente, así que el valor real es mayor.'}</p>${gl}`;
  };
  s.onclick = x => { const b = x.target.closest('[data-p]'); if (!b) return; const v = vals(l, r.id), n = Math.max(1, b.dataset.p > 0 ? Math.floor(v.por) + 1 : Math.ceil(v.por) - 1); n === d[6] ? delete pors[l + r.id] : pors[l + r.id] = n; try { localStorage.setItem(KP, JSON.stringify(pors)); } catch (y) {} pinta(); (s.querySelector(`[data-p="${b.dataset.p}"]:not([disabled])`) || s.querySelector('[data-p="1"]')).focus(); };
  pinta(); return s;
}
window.NUTRI = {pasa, ordena, linea, limpia, activo, vals, dat, veg, vgn, barra, cuadro, get gl() { return !!est.gl; }};
document.addEventListener('DOMContentLoaded', () => {
  const li = document.getElementById('lista'); if (li) { barra(s => { s.classList.add('in'); li.before(s); }); document.getElementById('orden').insertAdjacentHTML('beforeend', '<option value="prot">Más proteína</option><option value="kcal">Menos calorías</option>'); }
  else { const q = document.querySelector('.entrada .campo'); if (q) barra(s => q.after(s)); }
});
addEventListener('pageshow', e => { if (!e.persisted) return; est = lee(KE, {}, sessionStorage); marca(); dispatchEvent(new Event('filtros')); });
})();
