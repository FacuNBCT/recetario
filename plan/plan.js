// Plan semanal. Los datos de salud se guardan solo en este dispositivo (localStorage) y nunca se envían.
(() => {
const {lee, pon, avisa, esc, agrega, compras} = APP, $ = i => document.getElementById(i), KD = 'recetario-perfil', KW = 'recetario-plan', f = $('forma');
const nor = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const g1 = n => (Math.round(n * 10) / 10).toString().replace('.', ','), r0 = Math.round;
const DIETA = [['veg', 'Vegetariana'], ['vgn', 'Vegana'], ['gl', 'Sin gluten (celíacos)'], ['l', 'Sin lácteos'], ['h', 'Sin huevo'], ['n', 'Sin frutos secos'], ['m', 'Sin maní'], ['p', 'Sin pescado ni mariscos'], ['s', 'Sin soja'], ['e', 'Sin sésamo'], ['x', 'Sin cerdo']];
const SALUD = [['emb', 'Embarazo o lactancia'], ['tca', 'Tengo o tuve un trastorno alimentario'], ['ren', 'Enfermedad renal'], ['hep', 'Enfermedad del hígado'], ['ins', 'Diabetes tipo 1, insulina o medicación para bajar la glucosa'], ['bar', 'Cirugía bariátrica'], ['otra', 'Otra enfermedad o medicación que cambia lo que puedo comer (por ejemplo, warfarina)'], ['dm2', 'Diabetes tipo 2 o prediabetes, sin medicación'], ['hta', 'Presión alta'], ['col', 'Colesterol o triglicéridos altos'], ['gota', 'Gota o ácido úrico alto']];
const VAL = [['glu', 'Glucosa en ayunas', 'mg/dL', 30, 700], ['a1c', 'Hemoglobina glicosilada (HbA1c)', '%', 3, 20], ['ldl', 'Colesterol LDL', 'mg/dL', 10, 600], ['hdl', 'Colesterol HDL', 'mg/dL', 5, 200], ['tg', 'Triglicéridos', 'mg/dL', 10, 6000], ['uri', 'Ácido úrico', 'mg/dL', 1, 25], ['sis', 'Presión máxima', 'mmHg', 60, 280], ['dia', 'Presión mínima', 'mmHg', 30, 180], ['tfg', 'Filtrado renal (TFG)', 'ml/min', 2, 200]];
const caja = ([k, t]) => `<label><input type="checkbox" name="${k}">${t}</label>`;
$('dieta').innerHTML = DIETA.map(([k, t]) => caja(['d_' + k, t])).join(''); $('salud').innerHTML = SALUD.map(([k, t]) => caja(['s_' + k, t])).join('');
$('valores').innerHTML = VAL.map(v => `<label class="c">${v[1]}<input name="v_${v[0]}" inputmode="decimal" autocomplete="off"><small>${v[2]}</small></label>`).join('');

/* ---------- metas ---------- */
const num = s => { s = String(s).trim().replace(',', '.'); return s === '' ? null : /^\d+(\.\d+)?$/.test(s) ? +s : NaN; };
function lector() {
  const d = {}; [...f.elements].forEach(e => { if (e.name) d[e.name] = e.type === 'checkbox' ? e.checked : e.value.trim(); e.removeAttribute('aria-invalid'); });
  const mal = (n, t) => { const e = f.elements[n]; e.setAttribute('aria-invalid', 'true'); if (n.startsWith('v_')) $('lab').open = true; e.focus(); return {err: t}; };
  let alt = num(d.alt); if (alt && alt < 3) { alt *= 100; } const edad = num(d.edad), peso = num(d.peso);
  if (!(edad >= 1 && edad <= 110)) return mal('edad', 'Escribe tu edad en años.');
  if (!(alt >= 120 && alt <= 230)) return mal('alt', 'Escribe tu altura en centímetros, por ejemplo 170.');
  if (!(peso >= 30 && peso <= 300)) return mal('peso', 'Escribe tu peso en kilos, por ejemplo 72,5.');
  if (!d.sexo) return mal('sexo', 'Elige una opción para la fórmula.'); if (!d.act) return mal('act', 'Elige tu nivel de actividad.');
  const v = {}; for (const [k, t, u, a, b] of VAL) { const x = num(d['v_' + k]); if (x === null) continue; if (!(x >= a && x <= b)) return mal('v_' + k, `Revisa el valor de ${t}: se espera un número en ${u}.`); v[k] = x; }
  if ((v.sis && !v.dia) || (v.dia && !v.sis)) return mal(v.sis ? 'v_dia' : 'v_sis', 'Completa la presión máxima y la mínima.');
  if (v.sis && v.sis <= v.dia) return mal('v_sis', 'La presión máxima tiene que ser mayor que la mínima.');
  return {d, edad, alt, peso, v};
}
const PROF = 'Puedes seguir usando los filtros de las recetas y llevarle a tu profesional las que te gusten.';
function freno(x) {   // casos en los que no corresponde armar un plan automático
  const {d, v, edad} = x;
  if (v.sis >= 180 || v.dia >= 120) return ['Consulta hoy por tu presión', `Una presión de ${v.sis}/${v.dia} es muy alta. Descansa cinco minutos y vuelve a medirla. Si sigue así, contacta a un médico hoy. Si además tienes dolor de pecho, falta de aire, debilidad, visión borrosa o dificultad para hablar, llama a emergencias ahora.`];
  if (v.glu >= 250 || v.a1c >= 10) return ['Consulta pronto por tu glucosa', 'Ese valor es muy alto y necesita atención médica antes que un plan de comidas. Si tienes mucha sed, vómitos, dolor de panza, respiración agitada o confusión, ve a una guardia ahora.'];
  if (v.glu && v.glu < 70) return ['Consulta por tu glucosa', 'Ese valor es bajo. Si tienes temblor, sudor frío o confusión, toma algo con azúcar y pide ayuda. Coméntalo con tu médico antes de cambiar lo que comes.'];
  if (v.tg >= 500) return ['Consulta por tus triglicéridos', 'Con 500 mg/dL o más sube el riesgo de pancreatitis. Hace falta un tratamiento y una dieta indicados por un médico.'];
  if (d.s_tca) return ['Mejor con acompañamiento', 'Los planes con calorías y números pueden hacer mal cuando hay o hubo un trastorno alimentario, así que aquí no te los vamos a mostrar. Un equipo de salud mental y nutrición puede ayudarte. Las recetas siguen siendo tuyas para disfrutarlas.', 1];
  if (edad < 18) return ['Este plan es para adultos', 'Antes de los 18 años las necesidades cambian con el crecimiento. Lo indicado es un pediatra o un nutricionista infantil.'];
  if (d.s_emb) return ['Embarazo y lactancia necesitan otro plan', 'Cambian las calorías, los nutrientes y los alimentos que conviene evitar. Pídele un plan a tu obstetra o nutricionista.'];
  if (d.s_ren || (v.tfg && v.tfg < 60)) return ['Tu plan lo tiene que hacer un profesional', 'Con enfermedad renal o un filtrado menor de 60 hay que ajustar proteínas, potasio, fósforo y sal según tus análisis. ' + (d.s_ren ? '' : 'Si nadie te lo comentó todavía, muéstrale ese resultado a un médico.')];
  if (d.s_ins) return ['Primero, habla con tu médico', 'Cambiar cuánto comes mientras usas insulina o medicación para la glucosa puede provocar una hipoglucemia. La dosis y las comidas se ajustan juntas.'];
  if (d.s_hep || d.s_bar || d.s_otra) return ['Tu plan lo tiene que hacer un profesional', 'Tu situación necesita una dieta indicada a medida, y un cálculo general podría perjudicarte.'];
  return null;
}
function metas(x) {
  const {d, v, edad, alt, peso} = x, m = alt / 100, imc = peso / (m * m), avs = [];
  const tmb = 10 * peso + 6.25 * alt - 5 * edad + (d.sexo === 'h' ? 5 : d.sexo === 'm' ? -161 : -78), gasto = tmb * +d.act; let k = gasto, obj = d.obj;
  if (obj === 'bajar' && imc < 20) { obj = 'mant'; avs.push([imc < 18.5 ? 'g' : '', `Tu peso ya es bajo para tu altura, así que el plan mantiene las calorías en lugar de recortarlas.${imc < 18.5 ? ' Consulta con un médico, sobre todo si bajaste sin buscarlo.' : ''}`]); }
  else if (imc < 18.5) avs.push(['g', 'Tu peso está por debajo de lo habitual para tu altura. Vale la pena consultarlo, sobre todo si bajaste sin buscarlo.']);
  if (obj === 'bajar') { k = Math.max(gasto - Math.min(500, gasto * .15), tmb, d.sexo === 'h' ? 1500 : 1200); k = Math.min(k, gasto); } if (obj === 'ganar') k = gasto + Math.min(300, gasto * .1);
  k = r0(k / 10) * 10; const ref = imc > 30 ? 25 * m * m + .25 * (peso - 25 * m * m) : peso;
  let gp = {mant: 1, bajar: 1.4, ganar: 1.6}[obj]; if (edad >= 65) { gp = Math.max(gp, 1.2); avs.push(['', 'Desde los 65 años conviene cuidar el músculo: el plan sube un poco la proteína. Coméntalo en tu próximo control.']); }
  const P = Math.min(ref * gp, k * .3 / 4), glu = d.s_dm2 || v.glu >= 100 || v.a1c >= 5.7, col = d.s_col || v.ldl >= 130 || v.tg >= 150, hta = d.s_hta || v.sis >= 130 || v.dia >= 80, gota = d.s_gota || v.uri > 6.8;
  const cons = 'No es un diagnóstico: llévale el resultado a tu médico.';
  if (v.glu >= 126 || v.a1c >= 6.5) avs.push(['g', `Tu glucosa o tu HbA1c está en el rango que los médicos usan para diagnosticar diabetes. Pide una consulta antes de empezar. ${cons}`]);
  else if (v.glu >= 100 || v.a1c >= 5.7) avs.push(['', `Tu glucosa o tu HbA1c está por encima de lo habitual. ${cons}`]);
  if (glu) avs.push(['', 'El plan limita más el azúcar agregado, suma fibra y no incluye postres.']);
  if (v.ldl >= 130) avs.push([v.ldl >= 190 ? 'g' : '', `Tu LDL está por encima de lo recomendado${v.ldl >= 190 ? ' y es muy alto: consulta pronto' : ''}. ${cons}`]);
  if (v.tg >= 150) avs.push(['', `Tus triglicéridos están por encima de lo habitual. Ayuda reducir azúcar y alcohol. ${cons}`]);
  if (v.hdl && v.hdl < (d.sexo === 'm' ? 50 : 40)) avs.push(['', 'Tu HDL está bajo. Moverte más y no fumar ayuda más que un alimento en particular.']);
  if (col) avs.push(['', 'El plan baja el límite de grasas saturadas a 7% de las calorías.']);
  if (v.sis >= 130 || v.dia >= 80) avs.push([v.sis >= 140 || v.dia >= 90 ? 'g' : '', `Tu presión está alta en esta medición. Repítela otro día en reposo. ${cons}`]);
  if (hta) avs.push(['', 'El plan evita las recetas con ingredientes muy salados. Cocina con la menor cantidad de sal posible: en total, menos de 5 g por día.']);
  if (gota) avs.push(['', 'El plan reduce carnes rojas, mariscos y alcohol. Toma agua durante el día.' + (v.uri > 6.8 && !d.s_gota ? ` Tu ácido úrico está por encima de lo habitual. ${cons}` : '')]);
  if (d.d_gl) avs.push(['', 'Compra los envasados con el sello «sin TACC» y evita que tus alimentos toquen harina al cocinar.']);
  if (['l', 'h', 'n', 'm', 'p', 's', 'e'].some(a => d['d_' + a])) avs.push(['g', 'Si tienes una alergia, lee siempre la etiqueta y la receta completa: el filtro revisa los ingredientes escritos, no las trazas.']);
  if (d.d_vgn) avs.push(['', 'Con una alimentación vegana hace falta un suplemento de vitamina B12. Consulta la dosis.']);
  const gra = k * .3 / 9;
  return {k, P, G: gra, C: (k - P * 4 - gra * 9) / 4, fib: Math.max(25, k * .014), sat: k * (col ? .07 : .1) / 9, agr: k * (glu ? .05 : .1) / 4, tmb, gasto, obj, glu, col, hta, gota, avs};
}

/* ---------- opciones según lo que la persona come ---------- */
const N = window.NUTRI, FILA = {}; INDICE.forEach(x => FILA[x[0] + x[1]] = x); BASES.forEach(b => FILA['b' + b.id] = b);
const v8 = (l, id) => { const d = l === 'b' ? FILA['b' + id].d : N.dat(l, id), por = l === 'b' ? 1 : N.vals(l, id).por; return d[9].map(x => x / por); };
const raiz = p => p.replace(/(es|s)$/, '');
function opciones(d, M) {
  const evita = (d.evita || '').split(/[,;\n]| y /).map(s => raiz(nor(s).trim())).filter(s => s.length > 2);
  const va = (q, txt) => (!d.d_gl || q[1] !== 1) && (!d.d_veg || N.veg(q)) && (!d.d_vgn || N.vgn(q)) && ['l', 'h', 'n', 'm', 'p', 's', 'e', 'x'].every(a => !d['d_' + a] || !(q[3] + q[4]).includes(a) && !(a === 'x' && /gelatina/.test(txt)))
    && !evita.some(e => txt.includes(e)) && !(M.hta && /S/.test(q[3])) && !(M.gota && /b/.test(q[3])) && !(d.d_h && /mayonesa/.test(txt));
  const O = {p: [], d: [], m: [], v: [], a: [], x: [], t: [], ps: []};
  BASES.forEach(b => { if (va(b.d, nor(b.n + ' ' + b.i.map(i => i[0]).join(' ')))) (b.s === 'p' ? O.ps : O[b.s]).push(['b', b.id, v8('b', b.id), b.d[3]]); });
  const TP = ['pastas', 'carnes', 'olla', 'mar', 'verduras', 'masas', 'pizzas', 'papas', 'fitness'];
  INDICE.forEach(([l, id, n, cat, ing]) => { const q = N.dat(l, id); if (!q || q[0] !== 2) return; const txt = nor(n + ' ' + ing.map(i => i[0]).join(' ')); if (!va(q, txt)) return; const v = v8(l, id), g = N.vals(l, id).g;
    if (l === 'c' && TP.includes(cat) && v[0] >= 220 && v[0] <= 900 && g >= 160 && v[1] >= 9) O.p.push([l, id, v, q[3]]);
    if (l === 'p' && q[11] && !['salado', 'panes', 'basicos'].includes(cat) && v[0] >= 70 && v[0] <= 320 && v[7] <= 12 && (!M.glu || v[3] < 9)) O.m.push([l, id, v, q[3]]);
    else if (l === 'p' && !['salado', 'basicos', 'panes'].includes(cat) && v[0] >= 90 && v[0] <= 330 && !M.glu) O.t.push([l, id, v, q[3]]); });
  return O;
}
const REP = {3: {d: .27, al: .39, ce: .34}, 4: {d: .23, al: .34, m: .13, ce: .3}, 5: {d: .2, co: .1, al: .31, m: .1, ce: .29}};
const NOM = {d: 'Desayuno', co: 'Colación', al: 'Almuerzo', m: 'Merienda', ce: 'Cena'}, DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const azar = a => a[Math.floor(Math.random() * a.length)], cuarto = n => Math.round(n * 4) / 4;
const suma = c => { const t = Array(8).fill(0); c.forEach(([l, id, k]) => v8(l, id).forEach((x, i) => t[i] += x * k)); return t; };
const media = (o, k) => k > 1.3 && !FILA['b' + o[1]].i.some(i => /^1 (huevo|lata)/.test(i[0])) ? 1.5 : 1;   // las comidas simples van enteras o en porción y media
function comida(sl, M, O, usos, cuota) {   // una combinación al azar para ese momento del día
  const meta = M.k * cuota, peso = o => 1 / (1 + 2.5 * (usos[o[0] + o[1]] || 0));
  const uno = a => { let b; for (let i = 0; i < 6; i++) { b = azar(a); if (Math.random() < peso(b)) break; } return b; };
  if (sl === 'd' || sl === 'm' || sl === 'co') { let a = sl === 'd' ? O.d : O.m; if (!a.length) a = O.d.concat(O.m, O.a); if (!a.length) return null; const o = uno(a), k = o[0] === 'b' ? media(o, meta / o[2][0]) : 1, ex = O.x.filter(x => /^x(12|23)-/.test(x[1]) && !(FILA[o[0] + o[1]].n || '').match(/huevo|yogur/i)), c = [[o[0], o[1], k]]; if (meta - o[2][0] * k > 70 && ex.length && Math.random() < .5) { const x = uno(ex); c.push([x[0], x[1], 1]); } return c; }
  const simple = O.p.length < 5 || Math.random() < .22, a = simple && O.ps.length ? O.ps : O.p.length ? O.p : O.ps; if (!a.length) return null; const o = uno(a);
  let k = cuarto(meta * (.65 + Math.random() * .35) / o[2][0]); k = o[0] === 'b' ? media(o, meta / o[2][0]) : Math.min(1.75, Math.max(.5, k)); const c = [[o[0], o[1], k]]; let falta = meta - o[2][0] * k;
  if (O.v.length && (o[0] !== 'b' || Math.random() < .3)) { const x = uno(O.v); c.push([x[0], x[1], 1]); falta -= x[2][0]; }
  if (falta > 90) { const b = Math.random() < .5 && O.x.length ? O.x : O.a.length ? O.a : O.x; if (b.length) { const x = uno(b); if (x[2][0] < falta + 90) c.push([x[0], x[1], 1]); } }
  return c;
}
function error(t, M) {
  const s = (x, l) => Math.max(0, x / l - 1);
  return 6 * Math.abs(t[0] / M.k - 1) + 3.5 * Math.max(0, 1 - t[1] / M.P) + .8 * s(t[1], M.P * 1.45) + 2.2 * s(t[5], M.sat) + 1.6 * s(t[7], M.agr) + 1.5 * Math.max(0, 1 - t[6] / M.fib) + s(t[6], 55) + 1.5 * s(t[4] * 9, M.k * .37) + (M.glu ? .8 * s(t[2] * 4, M.k * .5) : 0);
}
const roja = c => c.some(([l, id]) => /c/.test((l === 'b' ? FILA['b' + id].d : N.dat(l, id))[3]) || l === 'c' && FILA[l + id][3] === 'mar');
const costo = (c, usos, M) => c.reduce((s, [l, id]) => s + (usos[l + id] || 0) * (l === 'b' && /^[vax]/.test(id) ? .05 : l === 'b' ? .22 : 2.5), 0) + (O.p.length > 7 && c[0][0] === 'b' && c[0][1][0] === 'p' ? .35 : 0) + (M.gota && roja(c) ? .8 : 0) + (M.col && roja(c) ? .3 : 0);
const anota = (usos, c, n = 1) => c.forEach(([l, id]) => usos[l + id] = (usos[l + id] || 0) + n);
const slots = d => Object.keys(REP[d.com]);
const todo = dia => suma(Object.values(dia).flat());
function semana(d, M, O) {
  const sl = slots(d), usos = {}, W = []; if (!O.p.length && !O.ps.length) return null;
  const postre = d.dulce && !M.glu && O.t.length ? [2, 5] : [];
  for (let i = 0; i < 7; i++) {
    const fijo = {}; if (d.sobra && i) fijo.al = W[i - 1].ce.map(x => [...x]); if (postre.includes(i)) { const b = O.t.filter(o => !usos[o[0] + o[1]]), o = azar(b.length ? b : O.t); fijo.po = [[o[0], o[1], o[2][0] > 240 ? .5 : 1]]; }
    const usado = (fijo.po ? suma(fijo.po)[0] : 0) / M.k; let mejor, me = 1e9;
    for (let n = 0; n < 1500; n++) { const dia = {}; let ok = true; for (const s of sl) { dia[s] = fijo[s] || comida(s, M, O, usos, REP[d.com][s] * (1 - usado)); if (!dia[s]) { ok = false; break; } } if (!ok) return null; if (fijo.po) dia.po = fijo.po;
      const e = error(todo(dia), M) + Object.entries(dia).reduce((s, [k, c]) => s + (fijo[k] ? 0 : costo(c, usos, M)), 0) + (dia.al[0].slice(0, 2).join() === dia.ce[0].slice(0, 2).join() ? 3 : 0); if (e < me) { me = e; mejor = dia; } }
    Object.entries(mejor).forEach(([k, c]) => { if (!(k === 'al' && fijo.al)) anota(usos, c); }); W.push(mejor);
  }
  return W;
}

/* ---------- pantalla ---------- */
const FRA = {25: '¼', 50: '½', 75: '¾'}, porc = k => { const e = Math.floor(k), r = r0((k - e) * 100); return (e || '') + (FRA[r] || ''); };
let X, M, O, W;
const liga = (d, i) => d.sobra && i < 6;   // la cena de hoy es el almuerzo de mañana
function item([l, id, k]) {
  if (l === 'b') { const b = FILA['b' + id]; return `<li><b>${esc(b.n)}</b><small>${esc(b.i.map(x => ESCALA.c(x[0], k)).join(', '))}</small></li>`; }
  const x = FILA[l + id], v = N.vals(l, id), p = v.por; return `<li><a href="../${l === 'c' ? 'cocina' : 'reposteria'}/#r${id}">${esc(x[2])}</a><small>${porc(k)} ${k > 1 ? 'porciones' : 'porción'}, unos ${r0(v.g * k / 10) * 10} g en crudo. La receta rinde ${g1(p)}${x[5] ? '' : '. Sin pasos escritos: mira el video'}.</small></li>`;
}
function pinta(foco) {
  const s = $('sal'), d = X.d, u = M.avs, sl = slots(d); s.hidden = false; f.hidden = true;
  const meta = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
  const prom = W.map(todo).reduce((a, t) => a.map((x, i) => x + t[i] / 7), Array(8).fill(0)), corto = prom[1] < M.P * .85 || Math.abs(prom[0] / M.k - 1) > .12;
  s.innerHTML = `<section class="hoja"><h2 tabindex="-1" id="s-t">Tus números de cada día</h2><dl class="met">${meta('Calorías', M.k)}${meta('Proteína', r0(M.P) + ' g')}${meta('Carbohidratos', r0(M.C) + ' g')}${meta('Grasas', r0(M.G) + ' g')}${meta('Fibra, al menos', r0(M.fib) + ' g')}${meta('Azúcar agregada, hasta', r0(M.agr) + ' g')}</dl>
  ${u.filter(a => a[0]).map(a => `<p class="av g">${esc(a[1])}</p>`).join('')}${u.some(a => !a[0]) ? `<ul>${u.filter(a => !a[0]).map(a => `<li>${esc(a[1])}</li>`).join('')}</ul>` : ''}
  ${corto ? '<p class="av">Con las restricciones elegidas hay pocas recetas y el plan queda algo lejos de tus metas. Prueba quitando algún ingrediente evitado.</p>' : ''}
  <details><summary>De dónde salen los números</summary><p>Tu gasto en reposo es de unas ${r0(M.tmb / 10) * 10} kcal con la <a href="https://msdmanuals.com/medical-calculators/MifflinStJeor.htm" target="_blank" rel="noopener">fórmula de Mifflin-St Jeor</a>, y con tu actividad llega a unas ${r0(M.gasto / 10) * 10}. ${M.obj === 'bajar' ? 'Para bajar de peso se resta hasta 15%, con un máximo de 500 kcal y sin quedar por debajo de tu gasto en reposo.' : M.obj === 'ganar' ? 'Para ganar músculo se suma hasta 10%, con un máximo de 300 kcal. Hace falta acompañarlo con ejercicios de fuerza.' : 'Para mantener el peso no se resta ni se suma nada.'} Los límites de azúcar y grasas saturadas y el mínimo de fibra siguen a la <a href="https://www.who.int/news-room/fact-sheets/detail/healthy-diet" target="_blank" rel="noopener">OMS</a>. Los rangos de los análisis son los de la <a href="https://diabetes.org/about-diabetes/diagnosis" target="_blank" rel="noopener">Asociación Americana de Diabetes</a> y el <a href="https://www.nhlbi.nih.gov/files/docs/guidelines/atglance.pdf" target="_blank" rel="noopener">NHLBI</a>. La fórmula puede errar en cada persona: si en tres semanas tu peso no va hacia donde buscas, ajusta tu actividad o consulta.</p></details>
  <div class="fila no-imp"><button class="b r" id="s-com">Pasar la semana a compras</button><button class="b" id="s-otro">Armar otra semana</button><button class="b" id="s-env">Compartir</button><button class="b" id="s-ed">Cambiar mis datos</button></div></section>
  <p class="no-imp" style="margin:0">Toca «Cambiar» si una comida no te gusta. ${d.sobra ? 'La cena de cada día se repite en el almuerzo siguiente, para cocinar una sola vez.' : ''}</p>
  ${W.map((dia, i) => { const t = todo(dia); return `<section class="hoja dia"><header><h2>${DIAS[i]}</h2><p>≈ ${r0(t[0] / 10) * 10} kcal, ${r0(t[1])} g de proteína, ${r0(t[6])} g de fibra</p></header>${[...sl, 'po'].filter(k => dia[k]).map(k => { const m = suma(dia[k]); return `<div class="com"><h4>${NOM[k] || 'Postre'}${k === 'al' && i && d.sobra ? ', de la cena de ayer' : ''}, ≈ ${r0(m[0] / 10) * 10} kcal</h4><ul>${dia[k].map(item).join('')}</ul>${k === 'al' && i && d.sobra ? '' : `<button class="b no-imp" data-d="${i}" data-s="${k}" aria-label="Cambiar ${(NOM[k] || 'postre').toLowerCase()} del ${DIAS[i].toLowerCase()}">Cambiar</button>`}</div>`; }).join('')}</section>`; }).join('')}`;
  $('s-com').onclick = aLista; $('s-otro').onclick = () => { arma(); avisa('Listo, otra semana'); }; $('s-env').onclick = comparte; $('s-ed').onclick = () => { s.hidden = true; f.hidden = false; f.scrollIntoView(); };
  if (foco) $('s-t').focus();
}
function cambia(i, s) {
  const d = X.d, usos = {}; W.forEach((dia, j) => Object.entries(dia).forEach(([k, c]) => { if (!(k === 'al' && j && d.sobra)) anota(usos, c); })); const antes = W[i][s][0].slice(0, 2).join(); let mejor, me = 1e9;
  for (let n = 0; n < 160; n++) { let c; if (s === 'po') { const o = azar(O.t); c = [[o[0], o[1], o[2][0] > 240 ? .5 : 1]]; } else c = comida(s, M, O, usos, REP[d.com][s]); if (!c || c[0].slice(0, 2).join() === antes) continue;
    let e = error(todo({...W[i], [s]: c}), M) + costo(c, usos, M); if (s === 'ce' && liga(d, i)) e += error(todo({...W[i + 1], al: c}), M); if (e < me) { me = e; mejor = c; } }
  if (!mejor) return avisa('No hay otra opción con tus filtros'); W[i][s] = mejor; if (s === 'ce' && liga(d, i)) W[i + 1].al = mejor.map(x => [...x]); pon(KW, W); pinta(); document.querySelector(`[data-d="${i}"][data-s="${s}"]`)?.focus();
}
function aLista() {
  const pers = +X.d.pers, u = {}; W.forEach(dia => Object.values(dia).flat().forEach(([l, id, k]) => u[l + id] = [l, id, (u[l + id]?.[2] || 0) + k * pers])); const l = [];
  Object.values(u).forEach(([b, id, k]) => { if (b === 'b') { const x = FILA['b' + id]; x.i.forEach(([t, ic]) => l.push([ESCALA.c(t, k), ic, x.n])); } else { const x = FILA[b + id], q = Math.max(.5, Math.ceil(k / N.vals(b, id).por * 2 - .1) / 2); x[4].forEach(([t, ic]) => l.push([ESCALA[b](t, q), ic, x[2] + (q !== 1 ? ` ×${porc(q)}` : '')])); } });
  const n = agrega(l); if (n) avisa('Semana agregada a la lista de compras', 'Ver lista', compras);
}
async function comparte() {
  const nom = ([l, id, k]) => l === 'b' ? FILA['b' + id].n : `${FILA[l + id][2]} (${porc(k)} ${k > 1 ? 'porciones' : 'porción'})`;
  const t = 'Mi semana de comidas\n\n' + W.map((dia, i) => DIAS[i] + '\n' + [...slots(X.d), 'po'].filter(k => dia[k]).map(k => `${NOM[k] || 'Postre'}: ${dia[k].map(nom).join(' + ')}`).join('\n')).join('\n\n');
  try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({title: 'Mi semana de comidas', text: t}); await navigator.clipboard.writeText(t); avisa('Semana copiada, sin tus datos de salud'); } catch (e) { if (e.name !== 'AbortError') avisa('No se pudo compartir'); }
}
function arma() { W = semana(X.d, M, O); if (!W) return false; pon(KW, W); pinta(true); $('sal').scrollIntoView(); return true; }
function frena([t, x, sin]) { const s = $('sal'); s.hidden = false; f.hidden = true; s.innerHTML = `<section class="hoja"><h2 tabindex="-1" id="s-t">${t}</h2><p>${esc(x)}</p>${sin ? '' : `<p>${PROF}</p>`}<div class="fila"><a class="b r" href="../">Ver las recetas</a><button class="b" id="s-ed">Cambiar mis datos</button></div></section>`; $('s-ed').onclick = () => { s.hidden = true; f.hidden = false; f.scrollIntoView(); }; $('s-t').focus(); scrollTo(0, 0); }
$('sal').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) cambia(+b.dataset.d, b.dataset.s); });
f.onsubmit = e => {
  e.preventDefault(); const x = lector(); $('f-err').textContent = x.err || ''; if (x.err) return;
  pon(KD, x.d); $('borra').hidden = false; X = x; const z = freno(x); if (z) { localStorage.removeItem(KW); return frena(z); }
  M = metas(x); O = opciones(x.d, M); if (!arma()) { $('f-err').textContent = 'Con esas restricciones no quedan comidas suficientes. Quita alguna y prueba otra vez.'; }
};
$('borra').onclick = () => { localStorage.removeItem(KD); localStorage.removeItem(KW); f.reset(); $('borra').hidden = true; $('sal').hidden = true; $('f-err').textContent = ''; avisa('Datos y plan borrados de este dispositivo'); };
f.elements.d_vgn.onchange = e => { if (e.target.checked) f.elements.d_veg.checked = true; };
const g = lee(KD, null);
if (g) { for (const [k, v] of Object.entries(g)) { const e = f.elements[k]; if (!e) continue; e.type === 'checkbox' ? e.checked = !!v : e.value = v; } $('borra').hidden = false; if (VAL.some(v => g['v_' + v[0]])) $('lab').open = true;
  const x = lector(), w = lee(KW, null); if (!x.err && !freno(x) && Array.isArray(w) && w.length === 7) { X = x; M = metas(x); O = opciones(x.d, M); W = w; try { w.forEach(dia => Object.values(dia).flat().forEach(([l, id]) => { if (!FILA[l + id] || l !== 'b' && !N.vals(l, id)) throw 0; })); if (!slots(x.d).every(s => w[0][s])) throw 0; pinta(); } catch (e) { localStorage.removeItem(KW); $('sal').hidden = true; f.hidden = false; } } }
window.PLAN = {get W() { return W; }, get M() { return M; }, get O() { return O; }, todo, error};
})();
