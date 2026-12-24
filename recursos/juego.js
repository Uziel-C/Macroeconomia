// Gobierna Kallpa: ocho semestres, eventos sorpresa y rezagos reales.
const EVJ = [
  ['Un semestre tranquilo', 'Nada extraño por ahora. Es buen momento para ahorrar.', {}],
  ['El cobre se dispara', 'China compra más. Entran dólares y sube la recaudación.', { q: 1.8, d: -1.5 }],
  ['Llega El Niño', 'Se pierden cosechas y se cortan carreteras. Suben los precios de la comida.', { q: -1.6, z: 3.2 }],
  ['Crisis en Wall Street', 'El mundo deja de comprar y las empresas se asustan.', { q: -3.2 }],
  ['Se cierra una ruta del petróleo', 'La gasolina sube 40%. Todo se encarece.', { q: -.8, z: 2.6 }],
  ['Buena cosecha', 'Lluvias perfectas. Baja la papa, el arroz y el pollo.', { q: .5, z: -1.6 }],
  ['Fiebre de construcción', 'Todos piden préstamos y compran departamentos.', { q: 2.4 }],
  ['Rumores políticos', 'Nadie sabe qué pasará. Se posponen inversiones.', { q: -1.7 }]];
function juego(app) {
  let s, P;
  const nuevo = () => { const o = [0, ...mezclar([1, 2, 3, 4, 5, 6, 7])]; s = { t: 0, o, brecha: 0, inf: 2, esp: 2, u: 6, d: 30, i: 4.5, ia: 4.5, H: [[0, 2, 6, 30]], n: [], fin: 0 }; P = { g: 0, t: 0, i: 4.5 }; };
  const avanza = () => {
    const e = EVJ[s.o[s.t]][2], real = s.ia - s.esp; // la tasa que actúa es la del semestre anterior
    s.brecha = cl(.45 * s.brecha + .75 * P.g - .5 * P.t - .7 * (real - 2) + (e.q || 0), -12, 9);
    s.inf = Math.max(-3, s.esp + .32 * s.brecha + (e.z || 0)); s.esp = .55 * s.esp + .25 * s.inf + .2 * 2; s.u = cl(6 - .45 * s.brecha, 2.5, 18);
    s.d = Math.max(0, s.d + (P.g - P.t) * .9 - .25 * s.brecha + (e.d || 0) - .3 * s.inf / 2 + .5); s.ia = P.i; s.H.push([s.brecha, s.inf, s.u, s.d]); s.t++; if (s.t === 8) s.fin = 1;
  };
  const nota = () => { const h = s.H.slice(1), a = h.filter(x => x[1] >= 1 && x[1] <= 3).length, b = h.filter(x => x[2] <= 7).length, c = s.d <= 36, pts = a * 1.25 + b * 1 + (c ? 2 : s.d <= 42 ? 1 : 0); return { a, b, c, n: Math.round(Math.min(20, pts)) }; };
  const esce = () => { const e = { g: 3 + s.brecha, i: s.inf, d: s.u, x: EVJ[s.o[Math.max(0, s.t - 1)]][2].q || 0 }, k = [1, 3, 0, 2][s.t % 4]; return `<svg viewBox="0 0 370 296" role="img" aria-label="Escena de Kallpa"><defs>${PORT.cielo(e, 9)}</defs>${PORT.escena(k, e).replace('url(#s' + k + ')', 'url(#s9)')}</svg>`; };
  const dib = () => {
    const x = s.H.at(-1), ev = EVJ[s.o[Math.min(s.t, 7)]], pv = s.t ? EVJ[s.o[s.t - 1]] : null;
    app.innerHTML = `<section class="b jue"><h1>Gobierna Kallpa</h1><p style="margin-top:14px;font-size:19px">Tienes cuatro años, ocho semestres. Mantén la inflación entre 1% y 3%, el desempleo en 7% o menos y la deuda bajo control. La tasa tarda un semestre en hacer efecto.</p></section><div class="greca"></div>
    <section class="b jue" id="jz">${s.fin ? fin() : `<div class="jcu"><div>${esce()}<div class="kp"><div><b class="${x[1] >= 1 && x[1] <= 3 ? 'bien' : 'malo'}">${P1(x[1])}</b><span>inflación</span></div><div><b class="${x[2] <= 7 ? 'bien' : 'malo'}">${P1(x[2])}</b><span>desempleo</span></div><div><b class="${x[3] <= 36 ? 'bien' : 'malo'}">${N(x[3])}%</b><span>deuda sobre PBI</span></div><div><b>${sg(x[0])}</b><span>brecha del producto</span></div></div></div>
      <div class="pila"><p><strong>Semestre ${s.t + 1} de 8</strong></p><h2>${ev[0]}</h2><p>${ev[1]}</p><div class="pal">${[['g', 'Gasto público', -4, 4, .5], ['t', 'Impuestos', -4, 4, .5], ['i', 'Tasa de interés', 0, 14, .25]].map(l => `<label for="j-${l[0]}"><span>${l[1]} <output id="jo-${l[0]}"></output></span><input class="des1" type="range" id="j-${l[0]}" min="${l[2]}" max="${l[3]}" step="${l[4]}" value="${P[l[0]]}"></label>`).join('')}</div><div class="fila"><button class="btn" id="j-go">Gobernar este semestre</button></div>${pv ? `<p>${lee(x, s.H.at(-2))}</p>` : '<p>Pista: contra una crisis de demanda, acelera. Contra un choque de oferta, no esperes un remedio perfecto.</p>'}</div></div>${s.t ? `<div class="jgr" style="margin-top:34px">${gr()}</div>` : ''}`}</section>`;
    const v = () => { 'gt'.split('').forEach(k => { const o = document.getElementById('jo-' + k); if (o) o.textContent = P[k] ? sg(P[k]) : 'normal'; }); const o = document.getElementById('jo-i'); if (o) o.textContent = N2(P.i) + '%'; }; v();
    app.querySelectorAll('[id^="j-"][type=range]').forEach(r => r.oninput = () => { P[r.id[2]] = +r.value; v(); });
    const go = document.getElementById('j-go'); if (go) go.onclick = () => { avanza(); dib(); document.getElementById('jz').scrollIntoView(); (document.getElementById('j-go') || document.getElementById('j-re')).focus({ preventScroll: true }); };
    const re = document.getElementById('j-re'); if (re) re.onclick = () => { nuevo(); dib(); scrollTo(0, 0); };
  };
  const P1 = x => N(x, 1) + '%';
  const lee = (x, y) => { const a = x[0] - y[0], b = x[1] - y[1]; return `<strong>Qué pasó:</strong> ${a < -.6 && b > .6 ? 'cayó la producción y subieron los precios: fue un choque de oferta. Frenar calma los precios y cuesta empleo; acelerar hace lo contrario.' : a > .6 && b > .3 ? 'la economía se calentó. Hay más trabajo y los precios suben. Quizás toca frenar.' : a < -.6 ? 'la economía se enfrió. Baja la presión sobre los precios y sube el desempleo.' : b > .6 ? 'los precios subieron. Cuida que la gente no empiece a esperar más inflación.' : 'pocos cambios. En los semestres tranquilos se puede ahorrar.'}`; };
  const gr = () => { const X = s.H.map((_, i) => i), w = Math.min(560, app.clientWidth - 40), f = (k, n, c) => plano(w, { h: 230, x: [0, 8, 'Semestre'], y: [Math.min(0, ...s.H.map(h => h[k])) - (k ? 0 : 1), Math.max(k === 3 ? 45 : 8, ...s.H.map(h => h[k])) * 1.1, n], fx: v => N(v), tx: [0, 2, 4, 6, 8], a: k === 1 ? [[[[0, 1], [8, 1], [8, 3], [0, 3]], 'var(--g3)', .3]] : k === 2 ? [[[[0, 0], [8, 0], [8, 7], [0, 7]], 'var(--g3)', .18]] : [], c: [['', c, X.map(i => [i, s.H[i][k]])]] }); return [f(1, 'Inflación (%)', 'var(--g1)'), f(2, 'Desempleo (%)', 'var(--g2)'), f(3, 'Deuda (% del PBI)', 'var(--g4)')].map(q => `<div>${q}</div>`).join(''); };
  const fin = () => { const r = nota(); ST.jue = Math.max(ST.jue || 0, r.n); guardar(); return `<div class="pila"><h2>${r.n >= 17 ? 'Kallpa quiere reelegirte' : r.n >= 14 ? 'Un buen gobierno' : r.n >= 11 ? 'Sobreviviste' : 'Kallpa la pasó mal'}</h2><p style="font-size:20px">Tu nota es <strong>${r.n} de 20</strong>. Tu mejor nota: ${ST.jue}.</p><div class="kp"><div><b class="${r.a >= 5 ? 'bien' : 'malo'}">${r.a} de 8</b><span>semestres con inflación en la meta</span></div><div><b class="${r.b >= 6 ? 'bien' : 'malo'}">${r.b} de 8</b><span>semestres con desempleo de 7% o menos</span></div><div><b class="${r.c ? 'bien' : 'malo'}">${N(s.d)}%</b><span>deuda al final; empezaste con 30%</span></div></div><p>${r.a < 5 ? 'La inflación se te escapó. Recuerda que la tasa tarda: súbela antes de ver el incendio. ' : 'Mantuviste los precios bajo control. '}${r.b < 6 ? 'Hubo demasiado desempleo. En las crisis de demanda conviene acelerar pronto. ' : 'Cuidaste el empleo. '}${r.c ? 'Dejaste cuentas sanas para quien sigue.' : 'La deuda creció mucho: en los años buenos faltó ahorrar.'}</p><div class="fila"><button class="btn" id="j-re">Gobernar otra vez</button></div><div class="jgr" style="margin-top:26px">${gr()}</div><p>Los acontecimientos cambian de orden en cada partida. Ningún gobierno puede cumplir todo siempre: ese es el conflicto entre objetivos.</p></div>`; };
  nuevo(); dib();
}
