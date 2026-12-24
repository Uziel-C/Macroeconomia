// Navegación por #ancla, estado guardado, laboratorios, preguntas y vistas.
const app = document.getElementById('app'), CLAVE = 'macro-retablo-v1';
let ST = { lab: {}, q: {}, ej: {}, mal: {}, ex: null, jue: null }, PORT;
try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && typeof g === 'object') ST = { ...ST, ...g }; } catch (e) { /* sin almacenamiento */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(ST)); } catch (e) { /* sin almacenamiento */ } };
const VID = window.VIDEOS || {}, porId = id => LEC.find(l => l.id === id), hecha = l => (ST.q[l.id] || 0) >= 4, num = l => +l.id.split('-')[1];
const mezclar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const plano_ = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const leer = s => { s = String(s).trim().replace(/[−–]/g, '-').replace(/s\/|us\$|%|[a-záéíóúñ]+|\s/gi, ''); if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); else if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.'); return s === '' ? NaN : Number(s); };
const cerca = (x, r) => Math.abs(x - r) <= (Math.abs(r) < 1 ? .0051 : Math.max(Math.abs(r) * .004, Math.abs(r) < 10 ? .011 : Math.abs(r) < 1000 ? .11 : 1.01));

// ---------- laboratorios ----------
function lab(host, labs, pre) {
  let act = Math.min(ST.lab[pre + '.t'] || 0, labs.length - 1);
  const pinta = () => {
    const L = labs[act], k = pre + '.' + act;
    host.innerHTML = (labs.length > 1 ? `<div class="tabs" role="tablist">${labs.map((x, i) => `<button role="tab" id="${pre}-tab${i}" aria-selected="${i === act}" data-t="${i}">${x.n}</button>`).join('')}</div>` : '') + `<p class="des">${L.d}</p><div class="cu"></div>`;
    host.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { act = +b.dataset.t; ST.lab[pre + '.t'] = act; guardar(); pinta(); host.querySelector(`[data-t="${act}"]`).focus({ preventScroll: true }); });
    const cu = host.querySelector('.cu');
    if (L.tipo === 'custom') L.m(cu, { v: ST.lab[k] }, v => { ST.lab[k] = v; guardar(); });
    else if (L.tipo === 'clasif') clasif(cu, L, k); else calc(cu, L, k);
  };
  pinta();
}
function calc(el, L, k) {
  const num = L.cl === 'num', base = Object.fromEntries(L.c.map(c => [c[0], c[2]])), v = { ...base, ...(ST.lab[k] || {}) }, id = c => (k + '-' + c).replace(/\./g, '-');
  el.innerHTML = `<div class="lcu"><div class="lin-c">${L.pre ? `<div class="fila" >${L.pre.map((p, i) => `<button class="btn s" data-p="${i}">${p[0]}</button>`).join('')}</div>` : ''}
  ${L.c.map(([c, l, d, a, b, s, u]) => `<div class="cam"><span><label for="${id(c)}">${l}${u ? ` <small>(${u})</small>` : ''}</label><input type="number" inputmode="decimal" id="${id(c)}" data-c="${c}" step="any" ${num ? '' : `min="${a}" max="${b}"`}></span>${num ? '' : `<input class="des1" type="range" data-c="${c}" min="${a}" max="${b}" step="${s}" aria-label="${l}">`}</div>`).join('')}
  <button class="btn s" data-p="r">Restablecer</button></div><div class="sal" aria-live="polite"></div></div>`;
  const sal = el.querySelector('.sal'), pon = x => el.querySelectorAll('[data-c]').forEach(i => { if (i !== x) i.value = v[i.dataset.c]; });
  const cal = () => { const ab = sal.querySelector('details')?.open; try { sal.innerHTML = L.f(v, sal.clientWidth); if (ab) sal.querySelector('details').open = true; } catch (e) { sal.innerHTML = vere('Revisa los valores: con esos datos no se puede calcular.', 'no'); } };
  el.oninput = e => { const c = e.target.dataset.c; if (!c) return; const x = parseFloat(e.target.value); if (!isFinite(x)) return; const d = L.c.find(y => y[0] === c); v[c] = num ? x : Math.min(d[4], Math.max(d[3], x)); if (d[5] === 1 && !num && !/días|%/.test(d[6] || '')) v[c] = Math.round(v[c]); pon(e.target); ST.lab[k] = { ...v }; guardar(); cal(); };
  el.onchange = () => pon(null);
  el.onclick = e => { const p = e.target.dataset?.p; if (p == null) return; Object.assign(v, p === 'r' ? base : L.pre[p][1]); pon(null); ST.lab[k] = { ...v }; guardar(); cal(); };
  pon(null); cal();
  if (calc.ro) calc.ro.disconnect(); let w0 = sal.clientWidth; calc.ro = new ResizeObserver(() => { if (Math.abs(sal.clientWidth - w0) > 8) { w0 = sal.clientWidth; cal(); } }); calc.ro.observe(sal);
}
function clasif(el, L, k) {
  const r = ST.lab[k] || {}; const dib = () => {
    const n = Object.keys(r).length, b = L.items.filter((x, i) => r[i] === x[1]).length;
    el.innerHTML = `<div class="sal"><div aria-live="polite">${vere(n === L.items.length ? `Acertaste ${b} de ${n}.` : `Respondidas: ${n} de ${L.items.length}`, n === L.items.length && b === n ? 'si' : '')}</div>${L.items.map(([t, c, x], i) => { const h = i in r; return `<div class="tar"><p><strong>${t}</strong></p><div class="fila" style="margin-top:10px">${L.cats.map((q, j) => `<button class="op ${h && j === c ? 'b' : h && j === r[i] ? 'm' : ''}" data-i="${i}" data-j="${j}" ${h ? 'disabled' : ''}>${q}</button>`).join('')}</div>${h ? `<p class="fb"><b class="${r[i] === c ? 'si' : 'no'}">${r[i] === c ? 'Correcto.' : 'No es esa.'}</b> ${x}</p>` : ''}</div>`; }).join('')}<button class="btn" data-i="r">Empezar de nuevo</button></div>`;
  };
  el.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; const i = b.dataset.i; if (i === 'r') Object.keys(r).forEach(x => delete r[x]); else r[i] = +b.dataset.j; ST.lab[k] = r; guardar(); dib(); (el.querySelector('.op:not(:disabled)') || el.querySelector('[data-i="r"]')).focus({ preventScroll: true }); };
  dib();
}

// ---------- ejercicio guiado y preguntas ----------
function guiado(el, l) {
  const r = ST.ej[l.id] || (ST.ej[l.id] = {}); const u = x => x;
  const dib = foco => {
    el.innerHTML = `<p>${l.ej.e}</p>${l.ej.p.map(([p, v, un, s], i) => { const x = r[i] || {}, prev = i && !r[i - 1]?.ok; return prev ? '' : `<div class="paso"><p><strong>Paso ${i + 1}.</strong> ${p}</p>${x.ok ? `<p class="fb"><b class="si">${x.ok === 2 ? 'Procedimiento:' : 'Correcto.'}</b> ${s}</p>` : `<div class="fila"><input id="ej-${l.id}-${i}" inputmode="text" autocomplete="off" aria-label="Respuesta del paso ${i + 1}" placeholder="${u(un) || 'Número'}" value="${esc(x.v || '')}"><button class="btn" data-r="${i}">Comprobar</button><button class="btn s" data-v="${i}">Ver el procedimiento</button></div>${x.e ? `<p class="fb"><b class="no">${x.e}</b></p>` : ''}`}</div>`; }).join('')}${r[l.ej.p.length - 1]?.ok ? '<button class="btn" data-z="1">Repetir el ejercicio</button>' : ''}`;
    if (foco != null) el.querySelector(`#ej-${l.id}-${foco}`)?.focus({ preventScroll: true });
  };
  const ver = i => { const t = el.querySelector(`#ej-${l.id}-${i}`).value, n = leer(t), v = l.ej.p[i][1]; if (isNaN(n)) r[i] = { v: t, e: 'Escribe un número, por ejemplo 1,250.50' }; else if (cerca(n, v)) r[i] = { ok: 1 }; else r[i] = { v: t, e: cerca(-n, v) ? 'El número está bien. Revisa el signo.' : cerca(n * 100, v) ? 'Escríbelo en porcentaje.' : n > v ? 'Todavía no: tu resultado es muy alto.' : 'Todavía no: tu resultado es muy bajo.' }; guardar(); dib(r[i].ok ? i + 1 : i); };
  el.onclick = e => { const d = e.target.dataset; if (d.r) ver(+d.r); else if (d.v) { r[d.v] = { ok: 2 }; guardar(); dib(+d.v + 1); } else if (d.z) { ST.ej[l.id] = {}; Object.keys(r).forEach(k => delete r[k]); ST.ej[l.id] = r; guardar(); dib(0); } };
  el.onkeydown = e => { if (e.key === 'Enter' && e.target.id.startsWith('ej-')) ver(+e.target.id.split('-').at(-1)); };
  el.oninput = e => { const i = e.target.id.split('-').at(-1); r[i] = { ...(r[i] || {}), v: e.target.value }; guardar(); };
  dib();
}
function preguntas(el, qs, fin) {
  const Q = qs.map(q => ({ p: q[0], o: mezclar(q[1].map((t, i) => [t, !i])), x: q[2], l: q[3], k: q[4] })); let n = 0, ok = 0;
  el.innerHTML = Q.map((q, i) => `<div class="preg"><h3>${i + 1}. ${q.p}</h3><div class="ops">${q.o.map((o, j) => `<button class="op" data-q="${i}" data-o="${j}">${o[0]}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`).join('') + '<div class="fin" aria-live="polite"></div>';
  el.onclick = e => { const b = e.target.closest('.op'); if (!b || b.disabled) return; const q = Q[b.dataset.q], c = q.o[b.dataset.o][1], pr = b.closest('.preg'); pr.querySelectorAll('.op').forEach((y, j) => { y.disabled = true; if (q.o[j][1]) y.classList.add('b'); }); if (!c) b.classList.add('m'); n++; if (c) ok++; if (q.k) { if (c) delete ST.mal[q.k]; else ST.mal[q.k] = 1; guardar(); } pr.querySelector('.fb').innerHTML = `<b class="${c ? 'si' : 'no'}">${c ? 'Correcto.' : 'No es esa.'}</b> ${q.x}${q.l && !c ? ` <a href="#${q.l}">Repasar la lección</a>` : ''}`; if (n === Q.length) fin(ok, el.querySelector('.fin')); };
}

// ---------- vistas ----------
const Qd = l => l.q.map((q, i) => [q[0], q[1], q[2], l.id, l.id + '.' + i]);
const DU = id => (VID[id] || '').match(/\d+:\d\d/)?.[0] || '', DV = id => (VID[id] || '').replace(/ Dura.*/, '');
const MS = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
const capi = id => (window.CAPITULOS || {})[id] ? `<div class="gfb cap" role="group" aria-label="Partes del video">${CAPITULOS[id].map(([t, n]) => `<button type="button" data-seg="${t}">${n} <small>${MS(t)}</small></button>`).join('')}</div>` : '';
document.addEventListener('click', e => { const b = e.target.closest('[data-seg]'); if (!b) return; const v = b.closest('dialog,section').querySelector('video'), ir = () => { v.currentTime = +b.dataset.seg; v.play().catch(() => { }); }; if (v.readyState) ir(); else { v.addEventListener('loadedmetadata', ir, { once: true }); v.load(); } });
const V = {
  inicio() {
    const sig = LEC.find(l => !hecha(l)), n = LEC.filter(hecha).length;
    app.innerHTML = `<section class="por"><h1 id="tit">Macroeconomía</h1><p>Abre el retablo y gobierna Kallpa, un país inventado para que experimentes; su nombre significa «fuerza» en quechua. Mueve una palanca y mira cómo responde todo: la gente, las obras, los barcos y el clima.</p><div class="fila"><a class="btn" href="#${sig ? sig.id : 'kallpa'}">${sig ? (n ? `Continuar: ${sig.t}` : 'Empezar la primera lección') : 'Gobernar Kallpa'}</a>${n ? `<span><strong>${n} de 25</strong> lecciones completadas</span>` : ''}</div>
    <svg id="ret" viewBox="0 40 1600 940" role="group" aria-label="Retablo con cuatro escenas, una por unidad"></svg></section>
    <section id="gob" class="b"><p class="tit" id="hl" aria-live="polite"></p><div class="indi"><div><b id="cr"></b><span>Crecimiento del PBI</span></div><div><b id="inf"></b><span>Inflación</span></div><div><b id="des"></b><span>Desempleo</span></div></div><div class="pal" id="pal"></div><div class="ev" id="ev"></div><p id="por"></p><p class="nota">Modelo simplificado, con números inventados para entender la dirección de cada efecto.</p></section><div class="greca"></div>
    ${[1, 2, 3, 4].map(u => `<section class="b un u${u}" id="unidad-${u}"><header><h2><small>Unidad ${u}</small>${UNI[u].t}</h2><p>${UNI[u].d}</p></header><div class="les">${LEC.filter(l => l.u === u).map(l => `<a href="#${l.id}" class="${hecha(l) ? 'ok' : ''}">${nicho(l.id)}<strong>${l.t}</strong><span>${l.s}</span>${hecha(l) ? '<em>Completada</em>' : ''}</a>`).join('')}</div></section>`).join('')}
    <section class="b pan"><h2>Y al final, te toca gobernar</h2><p style="margin:16px 0 22px;font-size:19px">Ocho semestres, acontecimientos sorpresa y políticas que tardan en hacer efecto. Todo lo que aprendiste, en una partida.</p><div class="fila"><a class="btn" href="#kallpa">Gobernar Kallpa</a><a class="btn s" href="#peru">Ver el Perú de hoy</a><a class="btn s" href="#practica">Practicar con números nuevos</a></div></section>`;
    PORT = montarPortada(); app.querySelectorAll('#ret a').forEach(a => a.onclick = e => { e.preventDefault(); document.querySelector(a.getAttribute('href')).scrollIntoView(); }); document.getElementById('ret').addEventListener('click', e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); document.querySelector(a.getAttribute('href')).scrollIntoView(); } });
  },
  leccion(l) {
    const ls = LEC.filter(x => x.u === l.u), i = LEC.indexOf(l), a = LEC[i - 1], b = LEC[i + 1], teo = l.teo.replace(/\{f(\d)\}/g, (_, k) => fx(`<small style="display:block;font-size:15px;font-weight:700;color:var(--t)">${l.f[k][0]}</small>${l.f[k][1]}`, l.f[k][2]));
    app.innerHTML = `<div class="u${l.u}"><section class="b cab osc"><div><p class="mig">Unidad ${l.u}: ${UNI[l.u].t}</p><h1>${l.t}</h1><p>${l.o}</p><nav class="cin" aria-label="Lecciones de la unidad">${ls.map(x => `<a href="#${x.id}" class="${hecha(x) ? 'ok' : ''}" ${x === l ? 'aria-current="page"' : ''} aria-label="${num(x)}. ${x.t}" title="${x.t}">${num(x)}</a>`).join('')}</nav></div><div class="nicho">${nicho(l.id)}</div></section><div class="greca"></div>
    <section class="b idea pan"><p>${l.idea}</p><div class="sal2">${[...(VID[l.id] ? [['vid', 'Video']] : []), ['teo', 'Teoría'], ['err', 'Errores comunes'], ['eje', 'Ejercicio guiado'], ['labo', 'Laboratorio'], ['pre', 'Preguntas']].map(x => `<a href="#${l.id}" data-s="${x[0]}">${x[1]}</a>`).join('')}</div></section>
    ${VID[l.id] ? `<section class="b" id="vid"><h2 style="margin-bottom:26px">Primero, el video</h2><video controls playsinline preload="none" poster="videos/${l.id}.jpg" src="videos/${l.id}.mp4" aria-label="Video: ${l.t}"></video>${capi(l.id)}<p style="margin-top:18px">${VID[l.id]}</p></section>` : ''}
    <section class="b teo" id="teo"><nav class="ind" aria-label="Contenido de la teoría"><strong>En esta lección</strong><ol></ol></nav><div class="txt"><h2>La teoría, desde cero</h2>${teo}</div></section>
    <section class="b" id="err" style="padding-top:0"><h2>Errores comunes</h2><div class="errs">${l.err.map(x => `<div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div></section>
    <section class="b pan" id="eje"><h2>Ahora tú</h2><h3 style="margin:14px 0 10px">${l.ej.t}</h3><div class="gui"></div></section>
    <section class="b pan" id="labo" style="padding-top:0"><h2>Laboratorio</h2><p style="margin:14px 0 6px">Ya conoces la teoría. Pruébala así:</p><ol style="margin-bottom:26px">${l.pru.map(x => `<li>${x}</li>`).join('')}</ol><div class="lab"></div></section>
    <section class="b" id="pre"><h2>Ponte a prueba</h2><p style="margin-top:12px">Con cuatro aciertos de cinco, esta escena queda completada en tu retablo.</p><div class="pq"></div></section>
    <nav class="b sig" aria-label="Siguiente lección">${a ? `<a href="#${a.id}"><small>Anterior</small>${a.t}</a>` : '<span></span>'}<a href="#${b ? b.id : 'kallpa'}"><small>Siguiente</small>${b ? b.t : 'Gobierna Kallpa'}</a></nav></div>`;
    app.querySelectorAll('#teo .txt>h3').forEach((h, k) => { h.id = 't' + k; const li = document.createElement('li'), x = document.createElement('a'); x.href = '#' + l.id; x.textContent = h.textContent; x.onclick = e => { e.preventDefault(); h.scrollIntoView(); }; li.append(x); app.querySelector('.ind ol').append(li); });
    ponGraficos(l);
    lab(app.querySelector('.lab'), l.labs, l.id); guiado(app.querySelector('.gui'), l);
    const hacer = () => preguntas(app.querySelector('.pq'), Qd(l), (ok, f) => { ST.q[l.id] = Math.max(ST.q[l.id] || 0, ok); guardar(); f.innerHTML = vere(ok >= 4 ? `${ok} de 5. Escena completada.` : `${ok} de 5. Con 4 completas la escena.`, ok >= 4 ? 'si' : '') + `<div class="fila"><button class="btn s" id="otra">Intentar de nuevo</button>${ok >= 4 ? `<a class="btn" href="#${b ? b.id : 'kallpa'}">Siguiente: ${b ? b.t : 'Gobierna Kallpa'}</a>` : ''}</div>`; f.querySelector('#otra').onclick = () => { hacer(); document.getElementById('pre').scrollIntoView(); }; }); hacer();
    app.querySelectorAll('[data-s]').forEach(x => x.onclick = e => { e.preventDefault(); document.getElementById(x.dataset.s).scrollIntoView(); });
  },
  graficos() {
    app.innerHTML = `<section class="b"><h1>Gráficos</h1><p style="margin-top:16px;font-size:19px">Todas las curvas del curso en un solo lugar, para repasar antes del examen. Toca los botones para ver cómo se mueven.</p><div class="sal2">${[1, 2, 3, 4].map(u => `<a href="#graficos" data-u="${u}">Unidad ${u}: ${UNI[u].t}</a>`).join('')}</div></section>${[1, 2, 3, 4].map(u => `<section class="b u${u}" id="gu${u}" style="padding-top:0"><h2>${UNI[u].t}</h2>${LEC.filter(l => l.u === u && GRA[l.id]).map(l => `<h3 class="gl">${l.t}</h3><div class="atl" data-l="${l.id}"></div>`).join('')}</section>`).join('')}`;
    app.querySelectorAll('.atl').forEach(c => { const g = GRA[c.dataset.l], f = g.map(() => { const x = document.createElement('figure'); x.className = 'gf'; c.append(x); return x; }); g.forEach((x, i) => grafico(f[i], x, porId(c.dataset.l))); });
    app.querySelectorAll('[data-u]').forEach(a => a.onclick = e => { e.preventDefault(); document.getElementById('gu' + a.dataset.u).scrollIntoView(); });
  },
  videos() {
    app.innerHTML = `<section class="b"><h1>Videos</h1><p style="margin-top:16px;font-size:19px">Un video por lección: primero una historia corta y después la explicación a fondo, con gráficos, cuentas y ejemplos del Perú. Puedes verlos todos aquí, uno tras otro.</p></section>${[1, 2, 3, 4].map(u => `<section class="b" style="padding-top:0"><h2 style="margin-bottom:30px">${UNI[u].t}</h2><div class="vids">${LEC.filter(l => l.u === u && VID[l.id]).map(l => `<button data-v="${l.id}"><img src="videos/${l.id}.jpg" alt="" loading="lazy"><strong>${l.t}</strong><p>${DV(l.id)} ${DU(l.id)}</p></button>`).join('')}</div></section>`).join('')}<dialog id="cine"><video controls playsinline></video><div class="cps"></div><div class="fila"><strong></strong><span class="fila"><a class="btn">Ir a la lección</a><button class="btn">Cerrar</button></span></div></dialog>`;
    const d = document.getElementById('cine'), v = d.querySelector('video'), con = LEC.filter(l => VID[l.id]); let k;
    const pon = id => { k = con.findIndex(l => l.id === id); v.src = `videos/${id}.mp4`; v.poster = `videos/${id}.jpg`; d.querySelector('strong').textContent = con[k].t; d.querySelector('.cps').innerHTML = capi(id); d.querySelector('a').href = '#' + id; if (!d.open) d.showModal(); v.play().catch(() => { }); };
    app.querySelectorAll('[data-v]').forEach(b => b.onclick = () => pon(b.dataset.v)); v.onended = () => { if (con[k + 1]) pon(con[k + 1].id); }; d.querySelector('.fila button').onclick = () => d.close(); d.querySelector('a').onclick = () => d.close(); d.onclose = () => v.pause(); d.onclick = e => { if (e.target === d) d.close(); };
  },
  kallpa() { if (!PORT) { const t = document.createElement('div'); t.hidden = true; t.innerHTML = '<h1 id="tit"></h1><svg id="ret"></svg>' + ['hl', 'cr', 'inf', 'des', 'pal', 'ev', 'por'].map(i => `<div id="${i}"></div>`).join(''); document.body.append(t); PORT = montarPortada(); t.remove(); } juego(app); },
  peru() {
    const w = Math.min(680, app.clientWidth - 40), A = PERU.pbi.map(x => x[0]);
    app.innerHTML = `<section class="b"><h1>El Perú de hoy</h1><p style="margin-top:16px;font-size:19px">Los datos que usan las lecciones, con su fuente. Corte: 23 de diciembre de 2026.</p><div class="kp" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:30px;margin-top:36px">${PERU.kp.map(x => `<div><b style="font-size:46px;color:var(--rojo)">${x[0]}</b><span style="font-size:16.5px;color:var(--ink)">${x[1]}</span><a style="font-size:15px" href="${SR[x[2]][1]}">Fuente</a></div>`).join('')}</div></section>
    <section class="b pan"><h2>¿Creció el país o creció la gente?</h2><p style="margin:14px 0 24px">PBI real, con 2019 = 100. El total superó el nivel de antes de la pandemia. Por persona, el avance es mucho menor.</p>${lineas(w, [['PBI total', 'var(--g2)', PERU.pbi.map(x => x[1] / 546605 * 100)], ['Por persona', 'var(--g1)', PERU.pbi.map(x => x[2] / 17012 * 100), { dy: 28 }]], A, { min: 80, max: 116, ly: '2019 = 100', lx: 'Año' })}<p class="src" style="margin-top:12px"><a href="${SR.inei50[1]}">${SR.inei50[0]}</a></p></section>
    <section class="b"><h2>¿Quién compra lo que produce el Perú?</h2><p style="margin:14px 0 24px">PBI de 2025 por el gasto, en miles de millones de soles.</p><div style="max-width:760px">${barras([['Familias', 698.3, 'var(--g1)'], ['Exportaciones', 358, 'var(--g3)'], ['Inversión', 242.9, 'var(--g5)'], ['Gobierno', 156.2, 'var(--g4)'], ['Importaciones', -260.9]], N1)}</div><p class="src" style="margin-top:12px"><a href="${SR.inei50[1]}">${SR.inei50[0]}</a></p></section>
    <section class="b pan"><h2>El récord que no se quedó en casa</h2><p style="margin:14px 0 24px">Cuenta corriente de 2025, en millones de dólares.</p><div style="max-width:760px">${barras([['Bienes', 34573, 'var(--g3)'], ['Servicios', -8231], ['Utilidades e intereses', -23557], ['Remesas y otros', 7933, 'var(--g3)'], ['Lo que quedó', 10718, 'var(--g2)']])}</div><p class="src" style="margin-top:12px"><a href="${SR.ne13[1]}">${SR.ne13[0]}</a>. El BCRP revisó después el resultado de 3.1% a 3.5% del PBI.</p></section>
    <section class="b"><h2>Deuda pública: comparados</h2><p style="margin:14px 0 24px">Porcentaje del PBI estimado por el FMI para 2026.</p><div style="max-width:760px">${barras([['Brasil', 97, 'var(--g2)'], ['Colombia', 59.5, 'var(--g2)'], ['Chile', 42.8, 'var(--g2)'], ['Perú', 28.6, 'var(--g1)']], P)}</div><p class="src" style="margin-top:12px"><a href="${SR.wdeu[1]}">${SR.wdeu[0]}</a></p></section>`;
  },
  practica() {
    app.innerHTML = `<section class="b"><h1>Práctica</h1><p style="margin:16px 0 26px;font-size:19px">Elige un tema o mézclalos. Los números cambian cada vez.</p><div class="fila" id="tem"></div><div id="ejer" style="margin-top:34px" class="pila"></div></section>`;
    let t = ST.lab.pt || 'Todos', E, b = 0, n = 0; const te = document.getElementById('tem'), ej = document.getElementById('ejer');
    const nuevo = f => { const k = t === 'Todos' || !GEN[t] ? Object.keys(GEN)[az(0, Object.keys(GEN).length - 1)] : t, g = GEN[k], x = g[1](); E = { k, l: g[0], p: x[0], r: x[1], u: x[2], s: x[3] }; dib(''); if (f) document.getElementById('res').focus({ preventScroll: true }); };
    const dib = m => { ej.innerHTML = `<div class="preg"><h2 style="font-size:26px">${E.k}</h2><p style="font-size:21px;margin:14px 0 20px;max-width:56ch">${E.p}</p><div class="fila"><input class="res" id="res" autocomplete="off" aria-label="Tu respuesta" placeholder="${E.u || 'Número'}" ${E.c ? 'disabled' : ''} value="${esc(E.v || '')}">${E.c ? '<button class="btn" id="nue">Otro ejercicio</button>' : '<button class="btn" id="com">Comprobar</button><button class="btn s" id="sol">Ver la solución</button>'}</div><div class="fb" aria-live="polite">${m}</div></div><p>Aciertos en esta visita: <strong>${b} de ${n}</strong>. <a href="#${E.l}">Repasar la lección</a></p>`; };
    const cierra = (ok, m) => { n++; if (ok) b++; E.c = 1; dib(m + ' ' + E.s); document.getElementById('nue').focus({ preventScroll: true }); };
    const com = () => { E.v = document.getElementById('res').value; const x = leer(E.v); if (isNaN(x)) return dib('<b class="no">Escribe un número.</b>'); if (cerca(x, E.r)) cierra(1, '<b class="si">Correcto.</b>'); else if (E.i) cierra(0, '<b class="no">No es ese valor.</b>'); else { E.i = 1; dib(`<b class="no">${cerca(-x, E.r) && x ? 'Revisa el signo.' : x > E.r ? 'Muy alto.' : 'Muy bajo.'}</b> Te queda un intento.`); document.getElementById('res').select(); } };
    ej.onclick = e => { const i = e.target.id; if (i === 'com') com(); else if (i === 'sol') { E.v = document.getElementById('res').value; cierra(0, '<b>Procedimiento:</b>'); } else if (i === 'nue') nuevo(1); }; ej.onkeydown = e => { if (e.key === 'Enter' && e.target.id === 'res') { e.preventDefault(); com(); } };
    const bot = () => te.innerHTML = ['Todos', ...Object.keys(GEN)].map(k => `<button class="btn s" data-k="${k}" aria-pressed="${k === t}">${k}</button>`).join(''); te.onclick = e => { const k = e.target.dataset.k; if (!k) return; t = ST.lab.pt = k; guardar(); bot(); te.querySelector(`[data-k="${k}"]`).focus({ preventScroll: true }); nuevo(); }; bot(); nuevo();
  },
  repaso() {
    const k = Object.keys(ST.mal).map(x => { const [i, n] = x.split('.'), l = porId(i); return l && Qd(l)[n]; }).filter(Boolean);
    app.innerHTML = `<section class="b"><h1>Repaso</h1><p style="margin:16px 0 10px;font-size:19px">${k.length ? `Aquí vuelven las preguntas que fallaste: <strong>${k.length}</strong>. Cuando aciertas una, sale de la lista.` : 'No tienes preguntas falladas. Las que falles en las lecciones o en el examen aparecerán aquí hasta que las aciertes.'}</p><div class="pq"></div>${k.length ? '' : '<div class="fila" style="margin-top:20px"><a class="btn" href="#examen">Hacer un examen</a><a class="btn s" href="#inicio">Volver al retablo</a></div>'}</section>`;
    if (k.length) preguntas(app.querySelector('.pq'), mezclar(k).slice(0, 10), (ok, f) => { const q = Object.keys(ST.mal).length; f.innerHTML = vere(q ? `Recuperaste ${ok}. Te quedan ${q}.` : 'Recuperaste todas.', q ? '' : 'si') + `<div class="fila"><button class="btn">${q ? 'Seguir repasando' : 'Terminar'}</button></div>`; f.querySelector('button').onclick = () => { V.repaso(); scrollTo(0, 0); }; });
  },
  examen() {
    app.innerHTML = `<section class="b"><h1>Examen</h1><p style="margin:16px 0 10px;font-size:19px">Veinte preguntas al azar de las veinticinco lecciones. Cada acierto vale un punto, y las que falles pasan a tu repaso.${ST.ex != null ? ` Tu mejor nota es <strong>${ST.ex} de 20</strong>.` : ''}</p><div class="pq"></div></section>`;
    preguntas(app.querySelector('.pq'), mezclar(LEC.flatMap(Qd)).slice(0, 20), (ok, f) => { ST.ex = Math.max(ST.ex || 0, ok); guardar(); f.innerHTML = vere(`Nota: ${ok} de 20. ${ok >= 17 ? 'Dominas el curso.' : ok >= 14 ? 'Vas muy bien.' : ok >= 11 ? 'Aprobado, con temas por reforzar.' : 'Repasa las que fallaste y vuelve a intentarlo.'}`, ok >= 11 ? 'si' : 'no') + `<div class="fila"><button class="btn" id="otro">Nuevo examen</button>${ok < 20 ? '<a class="btn s" href="#repaso">Repasar mis errores</a>' : ''}</div>`; f.querySelector('#otro').onclick = () => { V.examen(); scrollTo(0, 0); }; });
  },
  formulas() {
    app.innerHTML = `<section class="b pila"><h1>Fórmulas</h1><input class="busca" id="bus" type="search" placeholder="Buscar: multiplicador, deflactor…" aria-label="Buscar fórmula"><div id="lis"></div></section>`;
    const f = () => { const t = plano_(document.getElementById('bus').value), r = LEC.flatMap(l => l.f.map(x => [l, x])).filter(([l, x]) => plano_(x[0] + x[2] + l.t).includes(t)); document.getElementById('lis').innerHTML = r.length ? [1, 2, 3, 4].map(u => { const s = r.filter(x => x[0].u === u); return s.length ? `<h2 style="font-size:28px;margin:34px 0 18px">${UNI[u].t}</h2><div class="gfo">${s.map(([l, x]) => `<div class="fx"><a href="#${l.id}">${x[0]}</a><b>${x[1]}</b><span>${x[2]}</span></div>`).join('')}</div>` : ''; }).join('') : '<p>No hay fórmulas con ese texto. Prueba con otra palabra.</p>'; }; document.getElementById('bus').oninput = f; f();
  },
  glosario() {
    const G = LEC.flatMap(l => l.g.map(x => [...x, l])).filter((x, i, a) => a.findIndex(y => y[0] === x[0]) === i).sort((a, b) => a[0].localeCompare(b[0], 'es'));
    app.innerHTML = `<section class="b pila"><h1>Glosario</h1><input class="busca" id="bus" type="search" placeholder="Buscar un término" aria-label="Buscar término"><div id="lis"></div></section>`;
    const f = () => { const t = plano_(document.getElementById('bus').value), r = G.filter(x => plano_(x[0] + ' ' + x[1]).includes(t)); document.getElementById('lis').innerHTML = r.length ? tb(['Término', 'Qué significa', 'Lección'], r.map(x => [`<strong>${x[0]}</strong>`, x[1], `<a href="#${x[2].id}">${x[2].t}</a>`]), 'stack') : '<p>No encontramos ese término. Prueba con un sinónimo.</p>'; }; document.getElementById('bus').oninput = f; f();
  },
  fuentes() {
    ['idh', 'chan', 'chit', 'chi', 'arg', 'argi'].forEach(k => { if (k !== 'chan') FUEN[k] = SR[k]; });
    app.innerHTML = `<section class="b txt"><h1>Fuentes</h1><p>Datos con corte al 23 de diciembre de 2026. Antes de citarlos en un trabajo, abre la fuente y confirma si hay una cifra más reciente.</p><ul>${Object.values(FUEN).sort((a, b) => a[0].localeCompare(b[0], 'es')).map(x => `<li><a href="${x[1]}">${x[0]}</a></li>`).join('')}</ul><h2 style="margin-top:50px">Libros</h2><ul>${LIBROS.map(x => `<li>${x}</li>`).join('')}</ul><p>La teoría resume ideas estándar de estos libros con palabras propias. Verifica la página en la edición de tu biblioteca antes de citarlos.</p><h2 style="margin-top:50px">Precisiones</h2><ul><li>Kallpa y sus números son inventados. No forman parte del curso.</li><li>En todo el sitio, el tipo de cambio son soles por dólar. Algunos libros lo definen al revés.</li><li>«Proyectado» o «estimado» significa que el dato puede cambiar.</li><li>Varias cifras oficiales se citan a través de la prensa que las difundió.</li><li>Las políticas de cada gobierno se describen con sus efectos y con los argumentos de sus defensores y críticos, sin tomar partido.</li></ul></section>`;
  }
};
const TIT = { videos: 'Videos', kallpa: 'Gobierna Kallpa', peru: 'El Perú de hoy', practica: 'Práctica', repaso: 'Repaso', examen: 'Examen', formulas: 'Fórmulas', glosario: 'Glosario', fuentes: 'Fuentes' };
let ult;
function ruta() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'inicio', l = porId(h), u = /^unidad-\d$/.test(h);
  if (u && ult === 'inicio') return document.getElementById(h).scrollIntoView();
  const v = l ? null : V[h] && h !== 'leccion' ? h : 'inicio'; ult = v || h;
  app.className = ''; if (l) V.leccion(l); else V[v]();
  document.title = l ? `${l.t} · Macroeconomía` : TIT[v] ? `${TIT[v]} · Macroeconomía` : 'Macroeconomía en un retablo';
  document.querySelectorAll('#nav a').forEach(a => { const on = a.hash === '#' + (v || 'inicio'); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (on) { const n = a.parentElement; n.scrollLeft = a.offsetLeft - n.offsetLeft - 20; } });
  scrollTo(0, 0); if (u) document.getElementById(h).scrollIntoView();
}
addEventListener('hashchange', ruta); ruta();
let an = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - an) > 60 && ['peru'].includes(ult)) { an = innerWidth; V[ult](); } });
