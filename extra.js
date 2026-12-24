// Funciones comunes a la portada y a los dos libros. Los libros dejan sus datos en window.LIBRO.
(() => {
const L = window.LIBRO, H = window.RAIZ || (L ? '../' : './');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); navigator.storage?.persist?.().catch(() => {}); return true; } catch (e) { avisa('No se pudo guardar: el dispositivo no tiene espacio o bloquea el guardado.'); return false; } };
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3 17 17M17 3 3 17"/></svg>';
const abiertos = [];
function panel(id, titulo, cuerpo) {
  document.getElementById(id)?.remove();
  const d = el(`<dialog class="xd" id="${id}" aria-labelledby="${id}-t"><div class="cab"><h2 id="${id}-t">${titulo}</h2><button class="cer" aria-label="Cerrar">${X}</button></div><div class="cu">${cuerpo}</div></dialog>`);
  document.body.append(d); d.querySelector('.cer').onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); };
  d.addEventListener('close', () => { abiertos.splice(abiertos.indexOf(d), 1); late(); d.remove(); });
  d.showModal(); abiertos.push(d); late(); return d;
}
// el último diálogo abierto tapa la página: relojes y avisos se mudan adentro
const arriba = () => abiertos.at(-1) || document.querySelector('dialog[open]') || document.body;
function avisa(t, boton, fn, ms = 4000) {
  document.getElementById('aviso-x')?.remove();
  const a = el(`<div id="aviso-x" role="status">${esc(t)}${boton ? `<button>${esc(boton)}</button>` : ''}</div>`); arriba().append(a);
  if (boton) a.querySelector('button').onclick = () => { a.remove(); fn(); };
  if (ms) setTimeout(() => a.remove(), ms);
}
async function entrega(archivo, titulo) {   // en iPhone se comparte (Guardar en Archivos, Fotos…); en computadora se descarga
  if (navigator.canShare?.({files: [archivo]}) && matchMedia('(pointer:coarse)').matches) {
    try { await navigator.share({files: [archivo], title: titulo}); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(archivo); a.download = archivo.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true;
}

/* ---------- temporizadores ---------- */
const KT = 'recetario-relojes'; let audio, ultimo = 0;
const suena = () => { if (!audio || audio.state !== 'running') return; const t = audio.currentTime; [0, .22, .44].forEach(d => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; o.connect(g).connect(audio.destination); g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.5, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .18); o.start(t + d); o.stop(t + d + .2); }); };
const despierta = () => { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume(); } catch (e) {} };
addEventListener('pointerdown', despierta); // el iPhone solo deja sonar después de un toque
const mmss = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
function reloj(seg, texto) { despierta(); const l = lee(KT, []); l.push({id: Date.now(), fin: Date.now() + seg * 1000, t: texto}); pon(KT, l); late(); }
function late() {
  const l = lee(KT, []), ya = Date.now(); let c = document.getElementById('relojes');
  if (!l.length) { c?.remove(); return; }
  const casa = arriba(); if (!c) { c = el('<section id="relojes" aria-label="Temporizadores"></section>'); c.onclick = toca; }
  if (c.parentNode !== casa) casa.append(c);
  const firma = l.map(x => x.id + (x.fin <= ya ? 'f' : '')).join();
  if (c.dataset.f !== firma) { c.dataset.f = firma; c.innerHTML = l.map(x => `<div data-id="${x.id}" class="${x.fin <= ya ? 'fin' : ''}"><b></b><span>${esc(x.t)}</span><button data-a="mas">+1 min</button><button data-a="x">${x.fin <= ya ? 'Listo' : 'Quitar'}</button></div>`).join(''); }
  l.forEach(x => { const s = Math.ceil((x.fin - ya) / 1000), b = c.querySelector(`[data-id="${x.id}"] b`); b.textContent = s > 0 ? mmss(s) : s > -60 ? '¡Ya!' : `Hace ${mmss(-s).replace(/:\d\d$/, '')} min`; });
  if (l.some(x => x.fin <= ya && ya - x.fin < 90000) && ya - ultimo > 1800) { ultimo = ya; suena(); navigator.vibrate?.([300, 120, 300]); }
}
function toca(e) { const b = e.target.closest('button'); if (!b) return; const id = +b.closest('div').dataset.id; let l = lee(KT, []);
  if (b.dataset.a === 'x') l = l.filter(x => x.id !== id); else l.forEach(x => { if (x.id === id) x.fin = Math.max(x.fin, Date.now()) + 60000; }); pon(KT, l); late(); }
setInterval(late, 500);
const FRAC = {'½': .5, '¼': .25, '¾': .75, '⅓': 1/3, '⅔': 2/3};
const valor = s => { const m = /^(\d*(?:,\d+)?)([½¼¾⅓⅔]?)$/.exec(s); return (parseFloat((m[1] || '0').replace(',', '.')) || 0) + (FRAC[m[2]] || 0); };
function tiempos(t) {   // busca duraciones en un paso; de un rango usa la más corta y lo dice en el botón
  const sal = [], N = '\\d+(?:,\\d+)?[½¼¾⅓⅔]?|[½¼¾⅓⅔]';
  const re = new RegExp(`(${N})(?: ?(?:a|o|y|–|-) ?(${N}))? ?(minutos?|min|horas?|hs?|segundos?|seg|s)(?![a-záéíóú])(?: y (media|\\d+)(?: ?(?:minutos|min))?)?|media hora|una hora(?: y (media))?|hora y media`, 'gi'); let m;
  while ((m = re.exec(t))) {
    let s; if (/^media hora/i.test(m[0])) s = 1800; else if (/^una hora/i.test(m[0])) s = m[5] ? 5400 : 3600; else if (/^hora y media/i.test(m[0])) s = 5400;
    else { const u = m[3][0].toLowerCase(), f = u === 'h' ? 3600 : u === 'm' ? 60 : 1; s = valor(m[1]) * f; if (m[4] && u === 'h') s += m[4] === 'media' ? 1800 : /min/i.test(m[0].split(' y ').pop()) ? +m[4] * 60 : 0; }
    s = Math.round(s); if (s >= 10 && s <= 6 * 3600) sal.push([s, m[0].trim()]);
  }
  return sal.filter((x, i) => sal.findIndex(y => y[0] === x[0]) === i);
}
const dura = s => s < 60 ? s + ' s' : s < 3600 ? (s % 60 ? mmss(s) : s / 60) + ' min' : (s % 3600 ? mmss(s).replace(/:00$/, '') : s / 3600) + ' h';

/* ---------- modo cocina ---------- */
let candado;
async function enciende() { try { candado = await navigator.wakeLock.request('screen'); return true; } catch (e) { return false; } }
function cocinar(r) {
  const clave = L.libro + r.id, prev = lee('recetario-paso', null); let i = prev && prev.c === clave && Date.now() - prev.m < 432e5 ? Math.min(prev.i, r.p.length - 1) : 0;
  const d = el(`<dialog class="xd" id="cocinar" aria-labelledby="coc-t"><div class="cab"><div><h2 id="coc-t">${esc(r.n)}</h2><small id="luz"></small></div><button class="cer" aria-label="Salir del modo cocina">${X}</button></div><div class="paso" tabindex="-1"></div><div class="mando"><button class="b" id="ant">Anterior</button><button class="b r" id="sig">Siguiente</button></div></dialog>`);
  document.body.append(d); const P = d.querySelector('.paso'), luz = d.querySelector('#luz');
  const prende = async () => { if (document.visibilityState === 'visible') luz.textContent = await enciende() ? 'La pantalla queda encendida' : 'Este dispositivo no permite dejar la pantalla encendida'; };
  const pinta = () => {
    pon('recetario-paso', {c: clave, i, m: Date.now()}); const t = tiempos(r.p[i]), ab = P.querySelector('details')?.open;
    P.innerHTML = `<div class="avance" aria-hidden="true">${r.p.map((_, n) => `<i class="${n <= i ? 'si' : ''}"></i>`).join('')}</div><p class="num">Paso ${i + 1} de ${r.p.length}${r.s && r.s.includes(i) ? ', sugerido' : ''}</p><p class="txt" aria-live="polite">${esc(r.p[i])}</p>${t.length ? `<div class="fila">${t.map(x => `<button class="b" data-s="${x[0]}">Contar ${dura(x[0])}</button>`).join('')}</div>` : ''}<details${ab ? ' open' : ''}><summary>Ingredientes${L.k() !== 1 ? ` (×${String(L.k()).replace('.', ',')})` : ''}</summary><ul>${r.g.map(g => (g.t ? `<li><b>${esc(g.t)}</b></li>` : '') + g.i.map(x => `<li>${esc(L.escala(x[0], L.k()))}</li>`).join('')).join('')}</ul></details>${i === r.p.length - 1 && r.nota ? `<p class="aviso">${esc(r.nota)}</p>` : ''}`;
    P.scrollTop = 0; d.querySelector('#ant').disabled = !i; d.querySelector('#sig').textContent = i === r.p.length - 1 ? 'Terminar' : 'Siguiente';
  };
  const mueve = n => { if (i + n < 0) return; if (i + n >= r.p.length) { localStorage.removeItem('recetario-paso'); d.close(); hecha(r, true); return avisa('¡Buen provecho! La anoté como hecha.'); } i += n; pinta(); };
  d.querySelector('#ant').onclick = () => mueve(-1); d.querySelector('#sig').onclick = () => mueve(1); d.querySelector('.cer').onclick = () => d.close();
  P.onclick = e => { const b = e.target.closest('[data-s]'); if (b) { reloj(+b.dataset.s, `Paso ${i + 1}, ${r.n}`); avisa('Temporizador en marcha. Deja la app abierta para que suene.'); } };
  d.onkeydown = e => { if (e.key === 'ArrowRight') mueve(1); if (e.key === 'ArrowLeft') mueve(-1); };
  let x0, y0; P.ontouchstart = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
  P.ontouchend = e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 70 && Math.abs(dy) < 50 && !(dx < 0 && i === r.p.length - 1)) mueve(dx < 0 ? 1 : -1); };
  document.addEventListener('visibilitychange', prende);
  d.addEventListener('close', () => { document.removeEventListener('visibilitychange', prende); candado?.release().catch(() => {}); candado = null; abiertos.splice(abiertos.indexOf(d), 1); late(); d.remove(); });
  d.showModal(); abiertos.push(d); pinta(); prende(); late(); P.focus();
}

/* ---------- notas y recetas hechas ---------- */
const KN = 'recetario-notas', hoyISO = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const fecha = s => s.split('-').reverse().join('/');
const dameNota = c => lee(KN, {})[c] || {t: '', h: []};
function guardaNota(c, n) { const t = lee(KN, {}); n.m = Date.now(); t[c] = n; return pon(KN, t); }
function hecha(r, solo) { const c = L.libro + r.id, n = dameNota(c), h = hoyISO(); if (n.h.includes(h)) { if (!solo) n.h = n.h.filter(x => x !== h); } else n.h.push(h); guardaNota(c, n); pintaHecha(c); }
function pintaHecha(c) { const n = dameNota(c), b = document.getElementById('b-hecha'); if (!b) return; b.setAttribute('aria-pressed', n.h.includes(hoyISO())); document.getElementById('v-hecha').textContent = !n.h.length ? '' : n.h.length === 1 ? `Hecha el ${fecha(n.h[0])}` : `Hecha ${n.h.length} veces, la última el ${fecha(n.h.at(-1))}`; }

/* ---------- compras ---------- */
const KC = 'recetario-compras', COMPRAS = () => lee(KC, []);
const PAS = [['Verduras y frutas', 'tomate ajo cebolla morron papa boniato zanahoria remolacha hongo berenjena zucchini brocoli hojas palta hierbas fruta limon arandano frutilla banana naranja manzana pera higo coliflor'], ['Carnes y pescados', 'carne pollo cerdo pescado'], ['Lácteos y huevos', 'yema queso crema yogur manteca leche'], ['Panadería', 'pan']];
const pasillo = k => (PAS.find(p => (' ' + p[1] + ' ').includes(' ' + k + ' ')) || ['Almacén'])[0];
const MED = /^((?:\d+(?:,\d+)?)?[½¼¾⅓⅔⅛⅙⅜]?) ?(kg|g|ml|litros?|cdas?|cditas?|tazas?)(?: de)? (.+)$/i, FR2 = {...FRAC, '⅛': .125, '⅙': 1/6, '⅜': .375};
const val2 = s => { const m = /^(\d+(?:,\d+)?)?(.)?$/.exec(s) || []; return (m[1] ? parseFloat(m[1].replace(',', '.')) : 0) + (FR2[m[2]] || 0); };
function parte(t) {   // [cantidad, unidad, nombre] para poder sumar lo mismo de varias recetas
  let m = MED.exec(t); if (m && val2(m[1])) { let v = val2(m[1]), u = m[2].toLowerCase(); if (u === 'kg') { v *= 1000; u = 'g'; } if (/^litro/.test(u)) { v *= 1000; u = 'ml'; } return [v, u.replace(/^(cda|cdita|taza)s$/, '$1'), m[3]]; }
  m = /^((?:\d+(?:,\d+)?)?[½¼¾⅓⅔]?) (.+)$/.exec(t); return m && val2(m[1]) ? [val2(m[1]), '', m[2]] : [0, '', t];
}
const llana = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, '').replace(/,.*$/, '').trim().split(/\s+/).map(p => p.replace(/([aeiou])s$/, '$1').replace(/([lrnd])es$/, '$1')).join(' ');
const cant = n => { const e = Math.floor(n + .02), f = n - e, h = Object.entries(FR2).find(x => Math.abs(x[1] - f) < .02); return Math.abs(f) < .02 ? String(e) : h ? (e || '') + h[0] : String(Math.round(n * 100) / 100).replace('.', ','); };
function escribe(v, u, n) { if (!v) return n; if (u === 'g' && v >= 1000) return cant(v / 1000) + ' kg ' + n; if (u === 'ml' && v >= 1000) return cant(v / 1000) + (v === 1000 ? ' litro ' : ' litros ') + n; return cant(v) + ' ' + u + (/^(cda|cdita|taza)$/.test(u) && v > 1 ? 's' : '') + (u ? ' ' : '') + n; }
function agrega(ings) {   // [[texto ya escalado, ícono, receta]]
  const l = COMPRAS(); let n = 0;
  ings.forEach(([t, ic, rn]) => { if (ic === 'agua' || /^agua\b/i.test(parte(t)[2])) return; const [v, u, nom] = parte(t), c = llana(nom), ya = l.find(x => !x.ok && x.c === c && x.u === u && (x.v > 0) === (v > 0)); n++;
    if (ya) { ya.v += v; if (!ya.r.includes(rn)) ya.r.push(rn); if (v && nom.length > ya.n.length && ya.v > 1) ya.n = nom; } else l.push({id: Date.now() + '-' + n + Math.random().toString(36).slice(2, 5), c, v, u, n: nom, p: pasillo(ic), r: [rn]}); });
  return pon(KC, l) && n;
}
function aCompras(r) {
  const k = L.k(), n = agrega(r.g.flatMap(g => g.i.map(([t, ic]) => [L.escala(t, k), ic, r.n]))); if (n) avisa(`${n} ingredientes en la lista${k !== 1 ? ` (×${String(k).replace('.', ',')})` : ''}`, 'Ver lista', compras);
}
const linea = x => escribe(x.v, x.u, x.n);
function compras() {
  const d = panel('compras', 'Lista de compras', '<form class="fila" id="c-f"><input id="c-i" placeholder="Agregar algo más" aria-label="Agregar algo más" autocomplete="off" style="flex:1 1 200px"><button class="b">Agregar</button></form><div id="c-l"></div><div class="fila" id="c-b"><button class="b r" data-a="env">Enviar la lista</button><button class="b" data-a="tac">Quitar lo tachado</button><button class="b" data-a="todo">Vaciar</button></div>');
  const pinta = () => {
    const l = COMPRAS(); d.querySelector('#c-b').hidden = !l.length;
    d.querySelector('#c-l').innerHTML = l.length ? [...PAS.map(p => p[0]), 'Almacén', 'Otras cosas'].map(p => { const f = l.filter(x => x.p === p); return f.length ? `<h3 style="margin:14px 0 2px">${p}</h3><ul class="lista-c">${f.map(x => `<li><label><input type="checkbox" data-id="${x.id}"${x.ok ? ' checked' : ''}><span>${esc(linea(x))}${x.r.length ? `<small>${esc(x.r.join(' · '))}</small>` : ''}</span></label><button class="q" data-q="${x.id}" aria-label="Quitar ${esc(x.n)}">×</button></li>`).join('')}</ul>` : ''; }).join('') : '<p>La lista está vacía. Abre una receta y toca «A la lista de compras»: los ingredientes repetidos se suman.</p>';
    dispatchEvent(new Event('cuaderno'));
  };
  d.querySelector('#c-f').onsubmit = e => { e.preventDefault(); const i = d.querySelector('#c-i'), t = i.value.trim(); if (!t) return; const l = COMPRAS(); l.push({id: 'm' + Date.now(), c: llana(t), v: 0, u: '', n: t, p: 'Otras cosas', r: []}); pon(KC, l); i.value = ''; pinta(); };
  d.addEventListener('change', e => { const id = e.target.dataset.id; if (!id) return; const l = COMPRAS(); l.forEach(x => { if (x.id === id) x.ok = e.target.checked; }); pon(KC, l); });
  let seguro = 0;
  d.addEventListener('click', async e => { const q = e.target.closest('[data-q]'), b = e.target.closest('[data-a]');
    if (q) { pon(KC, COMPRAS().filter(x => x.id !== q.dataset.q)); pinta(); } if (!b) return;
    if (b.dataset.a === 'tac') { pon(KC, COMPRAS().filter(x => !x.ok)); pinta(); }
    if (b.dataset.a === 'todo') { if (Date.now() - seguro > 4000) { seguro = Date.now(); b.textContent = 'Toca otra vez para vaciar'; setTimeout(() => b.textContent = 'Vaciar', 4000); } else { seguro = 0; b.textContent = 'Vaciar'; pon(KC, []); pinta(); } }
    if (b.dataset.a === 'env') { const t = 'Lista de compras\n' + COMPRAS().filter(x => !x.ok).map(x => '- ' + linea(x)).join('\n'); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) await navigator.share({text: t}); else { await navigator.clipboard.writeText(t); avisa('Lista copiada'); } } catch (x) { if (x.name !== 'AbortError') avisa('No se pudo enviar la lista'); } } });
  pinta();
}

/* ---------- copia de seguridad ---------- */
const KF = {c: 'recetario-cocina-fav', p: 'recetario-fav'}, KM = 'recetario-mias';
function junta(b) {   // suma la copia a lo que ya hay; si algo cambió en los dos lados queda lo más nuevo
  if (!b || b.tipo !== 'recetario' || typeof b.datos !== 'object' || !b.datos) throw 0; const D = b.datos, ids = a => (Array.isArray(a) ? a : []).filter(Number.isFinite);
  for (const l of ['c', 'p']) pon(KF[l], [...new Set([...lee(KF[l], []), ...ids(D.fav?.[l])])]);
  const n = lee(KN, {}); for (const [k, v] of Object.entries(D.notas || {})) if (/^[cp]\d+$/.test(k) && v && typeof v.t === 'string' && Array.isArray(v.h)) { const y = n[k], h = [...new Set([...(y?.h || []), ...v.h.filter(x => /^\d{4}-\d\d-\d\d$/.test(x))])].sort(); n[k] = !y || !y.t || (v.t && (v.m || 0) > (y.m || 0)) ? {t: v.t, h, m: v.m || 0} : {...y, h}; } pon(KN, n);
  const m = lee(KM, []); for (const x of Array.isArray(D.mias) ? D.mias : []) if (Number.isFinite(x?.id) && typeof x.n === 'string' && Array.isArray(x.ing) && Array.isArray(x.pas) && /^[cp]$/.test(x.libro)) { const i = m.findIndex(y => y.id === x.id); if (i < 0) m.push(x); else if ((x.m || 0) > (m[i].m || 0)) m[i] = x; } pon(KM, m);
  const q = lee('recetario-enlaces', []); for (const x of Array.isArray(D.enlaces) ? D.enlaces : []) if (x && window.IG?.ok(x.c) && !q.some(y => y.c === x.c) && !m.some(y => y.ig === x.c)) q.push({c: x.c, e: ['cola', 'lista', 'sin', 'no', 'falla'].includes(x.e) ? x.e : 'cola', a: String(x.a || '').replace(/[^\w.]/g, ''), tx: String(x.tx || '').slice(0, 6000), m: +x.m || 0}); pon('recetario-enlaces', q);
  if (D.perfil && typeof D.perfil === 'object' && !lee('recetario-perfil', null)) { pon('recetario-perfil', D.perfil); if (D.plan) pon('recetario-plan', D.plan); }
  const c = COMPRAS(); if (!c.length && Array.isArray(D.compras)) pon(KC, D.compras.filter(x => x && typeof x.n === 'string' && Array.isArray(x.r)));
}
function copia() {
  const nf = lee(KF.c, []).length + lee(KF.p, []).length, nn = Object.values(lee(KN, {})).filter(x => x.t || x.h.length).length, nm = lee(KM, []).length, u = lee('recetario-copia', 0);
  const d = panel('copia', 'Copia de seguridad', `<p>Tus datos están solo en este dispositivo. Guarda una copia en Archivos o envíatela por correo para no perderlos si borras la app o cambias de teléfono.</p><p>Ahora tienes ${nf} ${nf === 1 ? 'favorita' : 'favoritas'}, ${nn} ${nn === 1 ? 'receta anotada' : 'recetas anotadas'} y ${nm} ${nm === 1 ? 'receta propia' : 'recetas propias'}. ${u ? 'Última copia: ' + new Date(u).toLocaleDateString('es') + '.' : 'Todavía no hiciste ninguna copia.'}</p>${lee('recetario-perfil', null) ? '<label class="fila"><input type="checkbox" id="cp-s" style="width:24px;height:24px"> <span style="flex:1">Incluir mis datos de salud y mi plan. Quien abra el archivo podrá leerlos.</span></label>' : ''}<div class="fila"><button class="b r" id="cp-g">Guardar una copia</button></div><h3>Recuperar una copia</h3><p>Elige el archivo que guardaste. Se suma a lo que ya tienes, sin borrar nada.</p><input type="file" id="cp-f" accept=".json,application/json,text/plain" aria-label="Archivo de la copia"><p class="err" id="cp-e" role="alert"></p>`);
  d.querySelector('#cp-g').onclick = async () => { const t = JSON.stringify({tipo: 'recetario', version: 1, fecha: new Date().toISOString(), datos: {fav: {c: lee(KF.c, []), p: lee(KF.p, [])}, notas: lee(KN, {}), mias: lee(KM, []), compras: COMPRAS(), enlaces: lee('recetario-enlaces', []), ...(d.querySelector('#cp-s')?.checked ? {perfil: lee('recetario-perfil', null), plan: lee('recetario-plan', null)} : {})}}, null, 1); if (await entrega(new File([t], `recetario-copia-${hoyISO()}.json`, {type: 'application/json'}), 'Copia del recetario')) { pon('recetario-copia', Date.now()); avisa('Copia creada'); } };
  d.querySelector('#cp-f').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { if (f.size > 5e6) throw 0; junta(JSON.parse(await f.text())); sessionStorage.setItem('recetario-dice', 'Copia recuperada'); location.reload(); } catch (x) { d.querySelector('#cp-e').textContent = 'Ese archivo no es una copia del recetario. Busca uno que empiece por «recetario-copia».'; } };
}

/* ---------- recetas propias ---------- */
function formulario(r) {
  const o = r ? lee(KM, []).find(x => x.id === r.id) : null, B = o ? null : window.IG?.borrador(); let art = o?.art || ''; const dulce = L.libro === 'p';
  const cats = L.CATS.filter(c => c[0] && c[0] !== 'fitness');
  const d = panel('nueva', o ? 'Editar receta' : 'Agregar receta', `${o ? '' : `${B ? `<p>Leída del texto de ${B.x.a ? '@' + esc(B.x.a) : 'la publicación'}. Revisa que no falte nada antes de guardarla.${B.a.ajeno ? ' Está en otro idioma: la app no traduce, y sin ingredientes en español no puede calcular la nutrición ni saber si tiene gluten.' : ''}</p><details><summary>Ver el texto original</summary><p class="ig-o">${esc(B.x.tx)}</p></details>` : ''}<p>Se guarda en ${dulce ? 'Repostería' : 'Cocina'}. <a href="${dulce ? '../cocina/' : '../reposteria/'}#nueva" id="n-otro">${dulce ? '¿Es salada? Agrégala en Cocina' : '¿Es dulce? Agrégala en Repostería'}</a></p>${B ? '' : '<p><button type="button" class="b" id="n-ig">Traerla de un enlace de Instagram</button></p>'}`}<form id="n-f" class="cu" style="padding:0"><label class="c">Nombre<input id="n-n" required maxlength="90"></label><div class="dos"><label class="c">Tipo<select id="n-c">${cats.map(c => `<option value="${c[0]}">${esc(c[1])}</option>`).join('')}</select></label><label class="c">Rinde<input id="n-y" maxlength="60" placeholder="4 porciones"></label></div><label class="c">Horno y tiempo<input id="n-h" maxlength="80" placeholder="180 °C, 35 min"></label><label class="c">Ingredientes<small>Uno por renglón, con la cantidad primero: 300 g harina. Para separar partes, un renglón que termine en dos puntos: Relleno:</small><textarea id="n-i" rows="6" required></textarea></label><label class="c">Pasos<small>Uno por renglón. Si escribes «20 minutos», tendrá su temporizador.</small><textarea id="n-p" rows="6"></textarea></label><label class="c">Consejo o aclaración<textarea id="n-t" rows="2"></textarea></label><div><b>Dibujo</b><div class="elige" id="n-d"></div></div><p class="err" id="n-e" role="alert"></p><div class="fila"><button class="b r">Guardar receta</button></div></form>`);
  const g = i => d.querySelector('#n-' + i); if (o) { g('n').value = o.n; g('c').value = o.cat; g('y').value = o.y || ''; g('h').value = o.h || ''; g('i').value = o.ing.join('\n'); g('p').value = o.pas.join('\n'); g('t').value = o.nota || ''; }
  if (B) { const v = B.v || {n: B.a.n, y: B.a.y, h: B.a.h, i: B.a.ing.join('\n'), p: B.a.pas.join('\n'), t: B.a.nota}; for (const k of 'nyhipt') g(k).value = v[k] || ''; if (cats.some(c => c[0] === B.a.cat)) g('c').value = B.a.cat; }
  let sigue = false; d.addEventListener('close', () => { if (B && !sigue) sessionStorage.removeItem('recetario-borrador'); }); d.querySelector('#n-ig')?.addEventListener('click', () => { d.close(); window.IG.panel(); });
  const dibs = () => { const c = g('c').value, l = [...new Set([L.CATS.find(x => x[0] === c)[2], ...L.RECETAS.filter(x => x.cat === c).map(x => x.art)])].filter(a => L.hay(a)); if (!l.includes(art)) art = l[0]; g('d').innerHTML = l.map((a, i) => `<button type="button" data-a="${a}" aria-pressed="${a === art}" aria-label="Dibujo ${i + 1}">${L.dib(a)}</button>`).join(''); };
  g('c').onchange = dibs; g('d').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; art = b.dataset.a; g('d').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; dibs();
  d.querySelector('#n-otro')?.addEventListener('click', () => { if (B) { sigue = true; sessionStorage.setItem('recetario-borrador', JSON.stringify({c: B.c, v: Object.fromEntries([...'nyhipt'].map(k => [k, g(k).value]))})); } d.close(); });
  const reng = s => s.split(/\r?\n/).map(x => x.replace(/^\s*(?:[-•*]|\d+[.)])\s+/, '').trim()).filter(Boolean);
  g('f').onsubmit = e => { e.preventDefault(); const n = g('n').value.trim(), ing = reng(g('i').value); if (!n || !ing.length) { g('e').textContent = 'Faltan el nombre o los ingredientes.'; return; }
    const x = {id: o?.id || Date.now(), libro: L.libro, n, cat: g('c').value, art, y: g('y').value.trim(), h: g('h').value.trim(), ing, pas: reng(g('p').value), nota: g('t').value.trim(), m: Date.now(), ...(B ? {ig: B.x.c, aut: B.x.a || ''} : o?.ig ? {ig: o.ig, aut: o.aut} : {})}, l = lee(KM, []).filter(y => y.id !== x.id); l.push(x);
    if (pon(KM, l)) { let q = 0; if (B) { IG.quita(B.x.c); sessionStorage.removeItem('recetario-borrador'); q = IG.cola().filter(y => y.e === 'lista').length; } sessionStorage.setItem('recetario-dice', q ? `Receta guardada. ${q === 1 ? 'Queda 1' : 'Quedan ' + q} por revisar` : 'Receta guardada'); history.replaceState(null, '', '#r' + x.id); location.reload(); } };
}

/* ---------- dentro de cada receta ---------- */
function viste(r) {
  const D = L.D, c = L.libro + r.id, pie = D.querySelector('.pie'); if (!pie || D.querySelector('.nota-r')) return;
  if (r.p.length) { const b = el('<button class="b r cocinar-b">Cocinar paso a paso</button>'); b.onclick = () => cocinar(r); D.querySelector('.cuerpo section:last-child h3').after(b); }
  const lista = el('<button class="b">A la lista de compras</button>'); lista.onclick = () => aCompras(r); pie.append(lista);
  if (r.sr) pie.before(el('<p class="aviso">Guardada sin revisar: la app la leyó del texto de Instagram. Compárala con el original y toca «Editar» para corregirla.</p>'));
  if (r.mia) { const e = el('<button class="b">Editar</button>'), x = el('<button class="b">Borrar receta</button>'); let s = 0; e.onclick = () => formulario(r); x.onclick = () => { if (Date.now() - s > 4000) { s = Date.now(); x.textContent = 'Toca otra vez para borrar'; setTimeout(() => x.textContent = 'Borrar receta', 4000); } else { pon(KM, lee(KM, []).filter(y => y.id !== r.id)); sessionStorage.setItem('recetario-dice', 'Receta borrada'); history.replaceState(null, '', '#recetas'); location.reload(); } }; pie.append(e, x); }
  window.CONSERVAS?.boton(r, pie, el);
  const nu = window.NUTRI?.cuadro(L.libro, r); if (nu) D.querySelector('.cuerpo section').append(nu);
  const n = dameNota(c), s = el(`<div class="nota-r"><h4><label for="t-nota">Tus notas</label></h4><textarea id="t-nota" rows="3" placeholder="Menos sal, 10 minutos más de horno…"></textarea><div class="fila"><button class="b" id="b-hecha">La hice hoy</button><span id="v-hecha"></span></div></div>`);
  pie.after(s); const t = s.querySelector('textarea'); t.value = n.t; let esp; const guarda = () => { clearTimeout(esp); const v = dameNota(c); if (v.t !== t.value) { v.t = t.value; guardaNota(c, v); } };
  t.oninput = () => { clearTimeout(esp); esp = setTimeout(guarda, 400); }; t.onblur = guarda; D.addEventListener('close', guarda, {once: true}); addEventListener('pagehide', guarda, {once: true});
  s.querySelector('#b-hecha').onclick = () => hecha(r); pintaHecha(c);
}

window.APP = {formulario, pon, agrega, compras, copia, lee, KM, KN, KC, avisa, entrega, panel, el, esc, hoyISO, fecha, tiempos, parte, junta};
if (L) {
  L.alAbrir = viste; if (L.D.open && L.act()) viste(L.act());
  L.D.addEventListener('close', late);
  const nav = document.querySelector('.saltos'); if (nav) { const a = el('<button class="b">Lista de compras</button>'), b = el('<button class="b">Agregar receta</button>'), ig = el('<button class="b">Desde Instagram</button>'); ig.onclick = () => IG.panel(); a.onclick = compras; b.onclick = () => formulario(); const pl = el('<a class="b" href="../plan/">Mi plan de nutrición</a>'); nav.append(a, b, ig, pl); }
  const nueva = () => { if (location.hash === '#nueva') { history.replaceState(null, '', '#recetas'); formulario(); } }; addEventListener('hashchange', nueva); nueva();
}
const dice = sessionStorage.getItem('recetario-dice'); if (dice) { sessionStorage.removeItem('recetario-dice'); /por revisar/.test(dice) ? avisa(dice, 'Seguir', () => { L?.D.close(); IG.panel(); }, 9000) : avisa(dice); }
// versión nueva: se ofrece, no se fuerza, para no cortar una receta a medias
if ('serviceWorker' in navigator) { const habia = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (habia) avisa('Hay una versión nueva del recetario', 'Actualizar', () => location.reload(), 0); });
  navigator.serviceWorker.register(H + 'sw.js', {scope: H}).then(r => r.update()).catch(() => {}); }
late();
})();
