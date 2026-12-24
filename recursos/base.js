// Utilidades compartidas: formato, bloques de contenido y gráficos.
const LEC = [], TAU = Math.PI * 2;
const UNI = [null,
  { t: 'Medir un país', k: '#1c6fb8', d: '¿Cómo se mide todo lo que produce un país? Aprende a leer el PBI, los precios y el choque entre oferta y demanda.' },
  { t: 'La plaza y el banco', k: '#a3195b', d: 'El dinero gira entre familias, empresas y Estado. Aquí se juntan el sector real y el monetario.' },
  { t: 'El puerto', k: '#0b6e69', d: 'Ningún país vive solo. Mira qué entra, qué sale y cuánto vale su moneda.' },
  { t: 'Gobernar y crecer', k: '#6a2c91', d: 'Las decisiones de hoy y el país de dentro de treinta años.' }];
const nf = (x, d = 0) => (Math.abs(x) < .5 * 10 ** -d ? 0 : x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const N = (x, d = 0) => (x < -.5 * 10 ** -d ? '−' : '') + nf(Math.abs(x), d);
const N1 = x => N(x, 1), N2 = x => N(x, 2), Nx = x => Math.abs(x - Math.round(x)) < .005 ? N(x) : Math.abs(x * 10 - Math.round(x * 10)) < .05 ? N(x, 1) : N(x, 2);
const S = (x, d = 0) => (x < -.5 * 10 ** -d ? '−' : '') + 'S/\u00a0' + nf(Math.abs(x), d);
const P = (x, d = 1) => N(x, d) + '%', sg = (x, d = 1) => (x > .5 * 10 ** -d ? '+' : '') + N(x, d);
const rango = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// ---------- bloques de teoría ----------
const fr = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
const fx = (f, d) => `<div class="fx"><b>${f}</b>${d ? `<span>${d}</span>` : ''}</div>`;
const def = (t, h) => `<div class="def"><strong>${t}</strong><p>${h}</p></div>`;
const ana = t => `<div class="ana">${t.startsWith('<') ? t : `<p>${t}</p>`}</div>`;
const ejm = (t, h) => `<div class="ejm"><h4>Ejemplo: ${t}</h4>${h}</div>`;
const pe = (h, s) => `<div class="pe"><h4>En el Perú</h4>${h}<p class="src">${s.map(([t, u]) => `<a href="${u}">${t}</a>`).join(' · ')}</p></div>`;
const pasos = (...a) => `<ol>${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
const resu = (...a) => `<div class="resu"><h3>Llévate esto</h3><ul>${a.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
const esN = x => /^(|—|[−+]?(S\/|US\$)?[\s\u00a0]*[−+-]?[\d.,]+( ?%| veces| puntos)?)$/.test(String(x).replace(/<[^>]+>/g, '').trim());
const tb = (cab, filas, c = '') => { const n = cab.map((_, i) => i > 0 && c !== 'stack' && filas.every(f => esN((f.c || f)[i] ?? ''))); return `<div class="scroll"><table class="${c}"><thead><tr>${cab.map((x, i) => `<th${n[i] ? ' class="n"' : ''}>${x}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr${f.tot ? ' class="tot"' : ''}>${(f.c || f).map((x, i) => `<td${n[i] ? ' class="n"' : ''}${cab[i] ? ` data-l="${cab[i]}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; };
const T = (...c) => ({ tot: 1, c });
const kp = a => `<div class="kp">${a.map(([v, l, c]) => `<div><b class="${c || ''}">${v}</b><span>${l}</span></div>`).join('')}</div>`;
const vere = (t, c) => `<div class="vere ${c || ''}">${t}</div>`;
const barras = (r, fmt = N) => { const mx = Math.max(0, ...r.map(x => x[1])), mn = Math.min(0, ...r.map(x => x[1])), R = mx - mn || 1; return `<div class="bar">${r.map(([l, v, k]) => `<span>${l}</span><i style="--x:${(Math.min(v, 0) - mn) / R * 100}%;--w:${Math.abs(v) / R * 100}%;--k:${k || (v < 0 ? 'var(--mal)' : 'var(--g1)')}"></i><b>${fmt(v)}</b>`).join('')}</div>`; };
// ---------- gráfico de plano: curvas, puntos, áreas ----------
let nG = 0;
const txG = (x, y, t, k, a = 'start', c = '') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" ${k ? `style="fill:${k}"` : ''} class="${c}">${t}</text>`;
function plano(W, o) {
  W = Math.max(270, Math.min(W, 760)); const h = o.h || Math.round(cl(W * .66, 270, 400)), [x0, x1, lx] = o.x, [y0, y1, ly] = o.y, L = 50, R = 18, A = 30, B = 46, id = 'g' + ++nG;
  const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => A + (y1 - v) / (y1 - y0) * (h - A - B), fX = o.fx || Nx, fY = o.fy || Nx;
  let s = `<svg class="gr" viewBox="0 0 ${W} ${h}" height="${h}" role="img" aria-label="${esc(o.al || `Gráfico de ${ly} y ${lx}`)}"><defs><clipPath id="${id}"><rect x="${L}" y="${A}" width="${W - L - R}" height="${h - A - B}"/></clipPath></defs>`;
  const tx = o.tx || rango(x0, x1, W < 420 ? 3 : 4), ty = o.ty || rango(y0, y1, 4);
  const sep = (a, d) => { for (let n = 0; n < 6; n++) for (let i = 1; i < a.length; i++) { const f = d - (a[i] - a[i - 1]); if (f > 0) { a[i] += f / 2; a[i - 1] -= f / 2; } } return a; }, oy = [...ty].sort((a, b) => b - a), ox = [...tx].sort((a, b) => a - b), py = sep(oy.map(Y), 15), px = sep(ox.map(X), 31);
  s += oy.map((v, i) => `<path d="M${L} ${Y(v)}H${W - R}" class="rej"/>` + txG(L - 8, py[i] + 4, fY(v), '', 'end', 'eje')).join('') + ox.map((v, i) => { const t = String(fX(v)), fin = px[i] + t.length * 3.7 > W - 2; return txG(fin ? W - 2 : px[i], h - B + 19, t, '', fin ? 'end' : 'middle', 'eje'); }).join('');
  s += `<path d="M${L} ${A - 6}V${h - B}H${W - R}" class="ej"/>` + txG(4, 16, ly) + txG(W - R, h - 6, lx, '', 'end');
  s += `<g clip-path="url(#${id})">` + (o.a || []).map(([p, k, q]) => `<polygon points="${p.map(v => X(v[0]).toFixed(1) + ',' + Y(v[1]).toFixed(1)).join(' ')}" fill="${k}" opacity="${q || .28}"/>`).join('');
  const et = []; (o.c || []).forEach(([n, k, f, e = {}]) => {
    const p = typeof f === 'function' ? rango(x0, x1, 80).map(x => [x, f(x)]) : f; s += `<polyline points="${p.filter(v => isFinite(v[1])).map(v => X(v[0]).toFixed(1) + ',' + Y(v[1]).toFixed(1)).join(' ')}" fill="none" stroke="${k}" stroke-width="${e.w || 4.5}" stroke-linecap="round" stroke-linejoin="round" ${e.d ? 'stroke-dasharray="3 9" opacity=".75"' : ''}/>`;
    if (n) { const v = p.filter(q => isFinite(q[1]) && q[1] >= y0 && q[1] <= y1 && q[0] >= x0 && q[0] <= x1); if (v.length) { const q = v[Math.round((v.length - 1) * (e.p ?? .94))]; et.push([X(q[0]), Y(q[1]), n, k, e]); } }
  });
  s += '</g>'; const put = [];
  (o.pt || []).forEach(([x, y, n, k = 'var(--ink)', e = {}]) => { if (x < x0 || x > x1 || y < y0 || y > y1) return; const a = X(x), b = Y(y); if (!e.sg) s += `<path d="M${L} ${b}H${a}V${h - B}" class="gui"/>`; s += `<circle cx="${a}" cy="${b}" r="8" fill="${k}" stroke="var(--bg)" stroke-width="3"/>`; if (n) { const iz = e.iz || a + 16 + n.length * 8 > W; put.push([a + (iz ? -13 : 13), b + (e.dy ?? -11), n, iz]); } });
  et.forEach(([a, b, n, k, e]) => { const w = n.length * 8.2, ax = cl(a + (e.dx || 0), L + 6, W - R - w), ay = cl(b - 10 + (e.dy || 0), A + 12, h - B - 8); put.filter(p => Math.abs(p[0] - ax) < 60 && Math.abs(p[1] - ay) < 16).length && (b -= 18); s += txG(ax, cl(b - 10 + (e.dy || 0), A + 12, h - B - 8), n, k, 'start', 'hal'); });
  s += put.map(p => txG(p[0], p[1], p[2], '', p[3] ? 'end' : 'start', 'hal')).join('');
  // flechas de desplazamiento y rótulos libres, en coordenadas del gráfico
  s += (o.fl || []).map(([a, b, c, d, k = 'var(--ink)']) => { const x = X(a), y = Y(b), u = X(c), v = Y(d), g = Math.atan2(v - y, u - x), q = z => `${(u - 11 * Math.cos(g + z)).toFixed(1)} ${(v - 11 * Math.sin(g + z)).toFixed(1)}`; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${u.toFixed(1)} ${v.toFixed(1)}M${q(.5)}L${u.toFixed(1)} ${v.toFixed(1)}L${q(-.5)}" fill="none" stroke="${k}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('');
  s += (o.tt || []).map(([a, b, t, k, an = 'middle', dx = 0, dy = 0]) => txG(X(a) + dx, Y(b) + dy, t, k, an, 'hal')).join('');
  return s + '</svg>';
}
// líneas en el tiempo: series [[nombre, color, [y...]]]
const lineas = (W, se, xs, o = {}) => { const al = se.flatMap(s => s[2]).filter(isFinite), mn = o.min ?? Math.min(0, ...al), mx = o.max ?? Math.max(...al) * 1.12; return plano(W, { ...o, x: [0, xs.length - 1, o.lx || ''], y: [mn, mx || 1, o.ly || ''], tx: xs.map((_, i) => i).filter(i => i % Math.ceil(xs.length / (W < 420 ? 4 : 8)) === 0), fx: i => xs[Math.round(i)] ?? '', c: se.map(([n, k, y, e]) => [n, k, y.map((v, i) => [i, v]), e]) }); };
// ---------- el modelo del curso ----------
const M0 = { C0: 40, c: .75, T: 40, I0: 140, b: 10, G: 60, X: 20, k: .5, h: 20, M: 280 };
const aut = m => m.C0 - m.c * m.T + m.I0 + m.G + m.X;
const islm = m => { const q = 1 / (1 - m.c), A = aut(m); const r = m.h ? (m.k * q * A - m.M) / (m.h + m.k * q * m.b) : 0, Y = q * (A - m.b * r); return { r, Y, I: m.I0 - m.b * r, C: m.C0 + m.c * (Y - m.T), A, q }; };
const IS = m => Y => (aut(m) - (1 - m.c) * Y) / m.b, LM = m => Y => (m.k * Y - m.M) / m.h;
const gISLM = (W, m, b = M0, o = {}) => { const e = islm(m), z = islm(b), mov = Math.abs(e.Y - z.Y) + Math.abs(e.r - z.r) > .01; return plano(W, { x: [500, 980, 'Producción (Y)'], y: [0, 10, 'Tasa de interés (r)'], fy: v => Nx(v) + '%', c: [...(mov ? [['', 'var(--g1)', IS(b), { d: 1 }], ['', 'var(--g2)', LM(b), { d: 1 }]] : []), ['IS', 'var(--g1)', IS(m), { p: .97, dy: -4 }], ['LM', 'var(--g2)', LM(m), { p: .9, dx: -34 }]], pt: [...(mov ? [[z.Y, z.r, '', 'var(--mut)', { sg: 1 }]] : []), [e.Y, e.r, 'Equilibrio']], al: `IS-LM: producción ${N(e.Y)} y tasa ${N2(e.r)}%`, ...o }); };
// ---------- fuentes ----------
const FUEN = {}, _pe = pe; const SR = {
  inei50: ['INEI, Panorama de la Economía Peruana 1950-2025', 'https://www.inei.gob.pe/media/MenuRecursivo/publicaciones_digitales/Est/Lib2094/libro.pdf'],
  inei3t: ['INEI, PBI del tercer trimestre de 2026', 'https://www.gob.pe/institucion/inei/noticias/1479605-inei-producto-bruto-interno-crecio-3-1-en-el-tercer-trimestre-de-2026-impulsado-por-el-dinamismo-del-consumo-y-de-la-inversion-bruta-fija'],
  ineimet: ['INEI, metodología del PBI', 'https://www.inei.gob.pe/media/MenuRecursivo/metodologias/pbi02.pdf'],
  memo: ['BCRP, Memoria 2025', 'https://www.bcrp.gob.pe/docs/Publicaciones/Memoria/2025/memoria-bcrp-2025-1.pdf'],
  ri: ['Reporte de Inflación del BCRP de diciembre de 2026, en Infobae', 'https://www.infobae.com/peru/2026/12/18/no-tenemos-precedentes-en-200-anos-bcrp-ubica-en-68-la-inflacion-de-peru-para-2026-por-el-nino/'],
  lima: ['INEI, desempleo de Lima, en Andina', 'https://andina.pe/agencia/noticia-tasa-desempleo-lima-bajo-a-39-entre-setiembre-y-noviembre-del-2026-1103865.aspx'],
  tasa: ['Tasa de referencia del BCRP, diciembre de 2026, en Forbes Perú', 'https://forbes.pe/economia-y-finanzas/2026-12-10/bcrp-mantiene-la-tasa-de-referencia-en-450-en-diciembre-pese-al-repunte-de-la-inflacion'],
  suby: ['Inflación sin alimentos, energía ni transporte, en La República', 'https://larepublica.pe/economia/2026/12/11/bcrp-mantiene-tasa-de-interes-en-450-pese-a-inflacion-de-63-hnews-566951'],
  wdeu: ['FMI, deuda pública por país, octubre de 2026', 'https://www.imf.org/external/datamapper/GGXWDG_NGDP@WEO/OEMDC/ADVEC/WEOWORLD'],
  wdes: ['FMI, desempleo por país, octubre de 2026', 'https://www.imf.org/external/datamapper/LUR@WEO/OEMDC/ADVEC/WEOWORLD'],
  ne13: ['BCRP, Nota de Estudios 13-2026', 'https://www.bcrp.gob.pe/docs/Publicaciones/Notas-Estudios/2026/nota-de-estudios-13-2026.pdf'],
  ne26: ['BCRP, Nota de Estudios 26-2026', 'https://www.bcrp.gob.pe/docs/Publicaciones/Notas-Estudios/2026/nota-de-estudios-26-2026.pdf'],
  ns11: ['BCRP, Nota Semanal 11-2026', 'https://www.bcrp.gob.pe/docs/Publicaciones/Nota-Semanal/2026/ns-11-2026.pdf'],
  cf: ['Consejo Fiscal, Nota de Discusión de octubre de 2025', 'https://cf.gob.pe/wp-content/uploads/2025/10/ND-Iniciativas-legislativas-vfinal-1.pdf'],
  okun: ['Garavito, PUCP, 2002', 'https://cris.pucp.edu.pe/entities/publication/a8af1f01-c1fb-44d1-9f43-3001b59f200b'],
  reac: ['BCRP, Reactiva Perú: diseño y resultados', 'https://www.bcrp.gob.pe/docs/Publicaciones/libros/2025/reactiva-diseno-y-resultados.pdf'],
  aran: ['Negociación del arancel con EE. UU., en Infobae', 'https://www.infobae.com/peru/2026/12/17/peru-enviara-negociadores-a-washington-para-destrabar-aranceles-en-acuerdo-comercial-con-eeuu/'],
  adex: ['ADEX, alcance del arancel, en El Comercio', 'https://elcomercio.pe/economia/peru/adex-advierte-que-nuevo-arancel-de-estados-unidos-afecta-casi-el-50-de-las-exportaciones-peruanas-a-ese-mercado-l-ultimas-noticia/'],
  mbp6: ['BCRP, Nota de Estudios 13-2022', 'https://www.bcrp.gob.pe/docs/Publicaciones/Notas-Estudios/2022/nota-de-estudios-13-2022.pdf'],
  bcrp: ['BCRP, portal institucional', 'https://www.bcrp.gob.pe/'],
  cfg: ['Consejo Fiscal, reglas de 2025, en Gestión', 'https://gestion.pe/economia/consejo-fiscal-pese-a-cumplirse-deficit-fiscal-se-incumplieron-reglas-que-limitan-el-crecimiento-del-gasto-publico-noticia/'],
  sen: ['Propuesta de nueva senda fiscal, en Infobae', 'https://www.infobae.com/peru/2026/11/09/ejecutivo-presenta-ante-el-congreso-proyecto-para-elevar-el-limite-de-deficit-fiscal-hasta-2031/'],
  mem09: ['BCRP, Memoria 2009', 'https://www.bcrp.gob.pe/docs/Publicaciones/Memoria/2009/Memoria-BCRP-2009.pdf'],
  mef20: ['MEF, cumplimiento fiscal 2020', 'https://www.mef.gob.pe/contenidos/pol_econ/documentos/Declaracion_Cumplimiento_Fiscal2020.pdf'],
  shock: ['IEP, El shock económico', 'https://lineadetiempo.iep.org.pe/public/49/el-shock-economico'],
  i22: ['Inflación de 2022, en La República', 'https://larepublica.pe/economia/2023/01/02/inei-inflacion-de-2022-cerro-en-846-la-mas-alta-en-26-anos-mef-ipc-costo-de-vida'],
  chi: ['INE de Chile, desempleo de 2022', 'https://www.ine.gob.cl/sala-de-prensa/prensa/general/noticia/2023/05/12/tasa-de-desocupaci%C3%B3n-nacional-descendi%C3%B3-anualmente-en-2022-y-se-ubic%C3%B3-en-7-9'],
  chit: ['Tasa del Banco Central de Chile, en Infobae', 'https://www.infobae.com/america/agencias/2022/10/12/banco-central-de-chile-sube-tasa-a-1125-ultima-alza-del-ciclo-oficial/'],
  arg: ['Resultado fiscal argentino de 2025, en France 24', 'https://www.france24.com/es/minuto-a-minuto/20260116-argentina-logra-super%C3%A1vit-fiscal-en-2025-por-segundo-a%C3%B1o-consecutivo'],
  argi: ['Inflación argentina (INDEC), en El Litoral', 'https://www.ellitoral.com/economia/inflacion-indec-precios-consumidor-ipc-interanual-desaceleracion-acumulado_0_REHw7pXv0z.html'],
  ptf: ['CEPLAN, productividad total de factores', 'https://observatorio.ceplan.gob.pe/ficha/t38'],
  pot: ['BCRP, crecimiento potencial, recuadro de setiembre de 2023', 'https://www.bcrp.gob.pe/docs/Publicaciones/Reporte-Inflacion/2023/setiembre/reporte-de-inflacion-setiembre-2023-recuadro-2.pdf'],
  inf: ['INEI, informalidad laboral de 2025, en Infobae', 'https://www.infobae.com/peru/2026/04/01/inei-confirma-que-7-de-cada-10-trabajadores-en-peru-son-informales-pierden-acceso-a-cts-seguro-y-pension/'],
  pob: ['INEI y CIES, pobreza de 2025', 'https://cies.org.pe/actividad/inei-cies-pobreza-peru-2025/'],
  ipm: ['PNUD y OPHI, pobreza multidimensional del Perú, 2025', 'https://hdr.undp.org/sites/default/files/Country-Profiles/MPI2025/PER.pdf'],
  idh: ['Informe sobre Desarrollo Humano 2026, en La República', 'https://larepublica.pe/mundo/2026/12/05/peru-y-mexico-alcanzan-por-primera-vez-el-desarrollo-humano-muy-alto-de-la-onu-y-chile-lidera-america-latina-en-2026-157285'],
  gini: ['CEPLAN, desigualdad de ingresos', 'https://observatorio.ceplan.gob.pe/ficha/t8'],
  ods: ['Sustainable Development Report 2026', 'https://dashboards.sdgindex.org/rankings/'],
  chan: ['Puerto de Chancay (CCL), en Energiminas', 'https://energiminas.com/2026/10/19/ccl-puerto-de-chancay-podria-movilizar-mas-de-422000-teu-en-2026-un-crecimiento-de-825/'],
  mei: ['Deuda proyectada para 2026, en La República', 'https://larepublica.pe/economia/2026/08/28/leyes-aprobadas-por-el-congreso-comprometerian-s64000-millones-en-gasto-para-2027-hnews-2650144']
};
const per2 = (h, ...k) => { k.forEach(q => FUEN[q] = SR[q]); return _pe(h, k.map(q => SR[q])); };
