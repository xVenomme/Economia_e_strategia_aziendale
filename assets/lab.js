/* Laboratorio: grafici e calcoli che cambiano mentre si muovono i numeri. Usa le funzioni di figure.js. */
(function () {
'use strict';
const F = window.FIG, n = F.n, p = (x, d = 1) => n(x * 100, d) + '%', x2 = x => n(x, 2);
const TAB = [['leva', 'Leva finanziaria'], ['pareggio', 'Punto di pareggio'], ['ammortamento', 'Ammortamento'], ['scorte', 'FIFO, LIFO, medio'], ['bilancio', 'Tutti gli indici'], ['van', 'VAN']];
const rng = (id, l, min, max, step, v, f) => ({ id, l, min, max, step, v, f });
const slider = (c, v) => c.map(k => `<label class="sl"><span>${k.l}<output data-o="${k.id}">${k.f(v[k.id])}</output></span><input type="range" min="${k.min}" max="${k.max}" step="${k.step}" value="${v[k.id]}" data-k="${k.id}"></label>`).join('');
const eu = x => n(x) + ' €';
const box = r => `<div class="kpis">${r.map(([l, v, c]) => `<div class="${c || ''}"><span>${l}</span><b>${v}</b></div>`).join('')}</div>`;

const LAB = {
  leva: {
    intro: 'Sposta il debito e guarda il ROE. Se il ROCE supera il costo netto del debito la retta sale, se è più basso scende: è tutta qui la leva finanziaria.',
    c: [rng('r', 'ROCE (rendimento del capitale investito)', 0, 20, .5, 10, x => n(x, 1) + '%'), rng('i', 'i, costo del debito', 0, 15, .5, 5, x => n(x, 1) + '%'), rng('t', 'Aliquota t', 0, 50, 1, 30, x => n(x) + '%'), rng('d', 'Debiti finanziari / capitale netto', 0, 4, .1, 1, x => n(x, 1))],
    f(v) {
      const r = v.r / 100, k = v.i / 100 * (1 - v.t / 100), roe = x => r + (r - k) * x, xs = [...Array(17).keys()].map(i => i / 4), R = roe(v.d);
      return box([['Costo netto del debito', p(k, 2)], ['Differenza ROCE − costo', p(r - k, 2), r > k ? 'su' : r < k ? 'giu' : ''], ['ROE', p(R, 2), 'princ']]) +
        F.line({ label: 'ROE al crescere dell\'indebitamento', xl: 'Debiti finanziari / capitale netto', yl: 'Redditività', xf: x => n(x, x % 1 ? 1 : 0), yf: y => n(y * 100, 1) + '%', xticks: [0, 1, 2, 3, 4], serie: [{ nome: 'ROE', k: 1, v: xs.map(x => [x, roe(x)]) }, { nome: 'ROCE', k: 2, dash: '7 4', v: xs.map(x => [x, r]) }], punti: [{ x: v.d, y: R, t: 'ROE ' + p(R), a: v.d > 2.6 ? 'end' : 'start', dx: v.d > 2.6 ? -10 : 10, dy: r >= k ? 20 : -12 }] }) +
        `<p class="lk">ROE = ${p(r)} + (${p(r)} − ${p(k, 2)}) × ${n(v.d, 1)} = <b>${p(R, 2)}</b>. ${r > k ? 'Il debito rende più di quanto costa: più ne usi, più sale il ROE. Ma interessi e rimborsi restano dovuti anche se il ROCE scende.' : r < k ? 'Il debito costa più di quanto rende: ogni euro in più abbassa il ROE.' : 'Rendimento e costo sono uguali: il debito non cambia il ROE.'}</p>`;
    },
  },
  pareggio: {
    intro: 'Quante unità servono per coprire i costi fissi? Prova ad alzare i costi fissi abbassando quelli variabili: il pareggio si allontana, ma dopo si guadagna più in fretta.',
    c: [rng('p', 'Prezzo unitario', 5, 100, 1, 20, eu), rng('v', 'Costo variabile unitario', 1, 95, 1, 8, eu), rng('f', 'Costi fissi', 0, 100000, 1000, 24000, eu), rng('q', 'Quantità venduta', 0, 6000, 50, 2600, x => n(x) + ' unità')],
    f(v) {
      const m = v.p - v.v, q0 = m > 0 ? v.f / m : null, u = m * v.q - v.f, mx = Math.max(1000, v.q * 1.25, q0 && q0 < 20000 ? q0 * 1.4 : 0), xs = [...Array(13).keys()].map(i => i * mx / 12);
      return box([['Margine di contribuzione', `${n(m)} € (${p(m / v.p, 0)})`], ['Pareggio', q0 == null ? 'mai' : n(Math.ceil(q0)) + ' unità'], ['Risultato operativo', eu(u), u >= 0 ? 'su' : 'giu'], ['Margine di sicurezza', q0 != null && v.q > q0 ? p((v.q - q0) / v.q) : '–']]) +
        F.line({ label: 'Ricavi e costi totali al variare della quantità', xl: 'Unità vendute', yl: 'Euro', xf: x => n(x), serie: [{ nome: 'Ricavi', k: 1, v: xs.map(x => [x, x * v.p]) }, { nome: 'Costi totali', k: 2, dash: '7 4', v: xs.map(x => [x, v.f + x * v.v]) }, { nome: 'Costi fissi', k: 3, dash: '2 4', v: xs.map(x => [x, v.f]) }], punti: q0 != null && q0 <= mx ? [{ x: q0, y: q0 * v.p, t: 'pareggio', dx: 12, dy: 18 }] : [] }) +
        `<p class="lk">${m > 0 ? `Pareggio = ${n(v.f)} / (${n(v.p)} − ${n(v.v)}) = <b>${n(q0, 1)}</b> unità, cioè ${n(q0 * v.p)} € di ricavi (costi fissi / margine di contribuzione %).` : 'Il costo variabile supera il prezzo: ogni unità venduta aumenta la perdita, il pareggio non esiste.'}</p>`;
    },
  },
  ammortamento: {
    intro: 'I metodi partono dal costo e arrivano al valore residuo: cambia solo il percorso. Guarda che cosa succede al risultato se il bene si vende prima.',
    c: [rng('c', 'Costo storico', 10000, 300000, 5000, 150000, eu), rng('r', 'Valore residuo', 0, 100000, 5000, 30000, eu), rng('a', 'Vita utile', 2, 10, 1, 3, x => x + ' anni'), rng('k', 'Vendo alla fine dell\'anno', 1, 10, 1, 2, x => String(x)), rng('p', 'Prezzo di vendita', 0, 300000, 5000, 60000, eu)],
    f(v) {
      const r = Math.min(v.r, v.c), M = F.ammortamento(v.c, r, v.a), k = Math.min(v.k, v.a), an = [...Array(v.a).keys()];
      return F.line({ label: 'Valore netto anno per anno', xl: 'Fine anno', yl: 'Valore netto (€)', xf: x => n(x), xticks: [0, ...an.map(i => i + 1)], serie: M }) +
        `<div class="scroll"><table class="mtab nums"><thead><tr><th>Quota</th>${an.map(i => `<th>Anno ${i + 1}</th>`).join('')}</tr></thead><tbody>${M.map(m => `<tr><td>${m.nome}</td>${m.q.map(q => `<td>${n(q)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` +
        `<p class="lk"><b>Vendita a ${n(v.p)} € alla fine dell'anno ${k}</b></p>` + box(M.map(m => { const d = v.p - m.v[k][1]; return [m.nome.replace(/ \(.*/, '') + `: netto ${n(m.v[k][1])}`, d === 0 ? 'né plus né minus' : (d > 0 ? 'plusvalenza ' : 'minusvalenza ') + n(Math.abs(d)), d >= 0 ? 'su' : 'giu']; }));
    },
  },
  scorte: {
    intro: 'Tre acquisti a prezzi diversi e una vendita. Cambia i prezzi: quando salgono il LIFO dà il costo del venduto più alto, quando scendono è il contrario.',
    c: [rng('p1', 'Rimanenze iniziali: 100 unità a', 4, 20, .5, 8, x => x2(x) + ' €'), rng('p2', '1° acquisto: 60 unità a', 4, 20, .5, 9, x => x2(x) + ' €'), rng('p3', '2° acquisto: 80 unità a', 4, 20, .5, 10, x => x2(x) + ' €'), rng('q', 'Unità vendute', 0, 240, 5, 150, x => String(x)), rng('s', 'Prezzo di vendita', 5, 40, .5, 15, x => x2(x) + ' €')],
    f(v) {
      const L = [[100, v.p1], [60, v.p2], [80, v.p3]], tot = L.reduce((s, [q, c]) => s + q * c, 0), esc = l => { let q = v.q, c = 0; l.forEach(([a, b]) => { const k = Math.min(a, q); c += k * b; q -= k; }); return c; };
      const M = [['FIFO', esc(L)], ['Costo medio', v.q * tot / 240], ['LIFO', esc(L.slice().reverse())]], R = v.q * v.s, mx = Math.max(...M.map(x => x[1]), 1);
      return `<div class="scroll"><table class="mtab nums"><thead><tr><th></th>${M.map(m => `<th>${m[0]}</th>`).join('')}</tr></thead><tbody>
        <tr><td>Ricavi</td>${M.map(() => `<td>${n(R)}</td>`).join('')}</tr><tr><td>− Costo del venduto</td>${M.map(m => `<td>${n(m[1])}</td>`).join('')}</tr><tr><td><b>Margine lordo</b></td>${M.map(m => `<td><b>${n(R - m[1])}</b></td>`).join('')}</tr>
        <tr><td>IRES al 24% (solo su questo margine)</td>${M.map(m => `<td>${n(Math.max(0, R - m[1]) * .24)}</td>`).join('')}</tr><tr><td>Rimanenze finali</td>${M.map(m => `<td>${n(tot - m[1])}</td>`).join('')}</tr></tbody></table></div>
        <div class="fbars">${M.map(m => `<div class="fb"><small>${m[0]}</small><span><i style="width:${m[1] / mx * 100}%"></i></span><em>${n(m[1])}</em></div>`).join('')}</div>
        <p class="lk">Merce disponibile: ${n(tot)} €. In ogni metodo costo del venduto + rimanenze finali = ${n(tot)}. ${Math.abs(M[0][1] - M[2][1]) < .5 ? 'Con questi numeri i metodi coincidono.' : `Il costo del venduto più alto, quindi le imposte più basse, si ha con il <b>${M[0][1] > M[2][1] ? 'FIFO' : 'LIFO'}</b>.`}</p>`;
    },
  },
  bilancio: {
    intro: 'Scrivi i dati di un esercizio (i tuoi o quelli di una prova) e controlla riclassificazioni e indici con le convenzioni del corso. I valori iniziali sono quelli della prova del 2/12/24.',
    campi: [['ac', 'Attività correnti', 384000], ['im', 'Immobilizzazioni nette', 65000], ['dr', 'Debiti di regolamento a breve (fornitori, tributari, costi sospesi)', 144000], ['tfr', 'TFR', 100000], ['db', 'Debiti finanziari a breve', 10000], ['dl', 'Debiti finanziari a lungo (mutui, obbligazioni)', 80000], ['ri', 'Ricavi', 130000], ['uo', 'Risultato operativo', 35000], ['of', 'Oneri finanziari', 3200], ['t', 'Aliquota (%)', 30], ['rim', 'Rimanenze (per l\'acid test)', 0]],
    f(v) {
      const att = v.ac + v.im, df = v.db + v.dl, reg = v.dr + v.tfr, cn = att - reg - df, ci = df + cn, cc = v.ac - reg, pc = v.dr + v.db, t = v.t / 100, ai = v.uo - v.of, rn = ai * (1 - t), nop = rn + v.of * (1 - t), k = df ? v.of / df * (1 - t) : 0;
      const q = (a, b, f) => b ? f(a / b) : '–', T = (h, r) => `<div class="scroll"><table class="mtab"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(y => `<tr>${y.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      return (cn <= 0 ? `<div class="fb ko"><strong>Il capitale netto viene ${n(cn)}.</strong>I debiti superano le attività: controlla i dati.</div>` : '') +
        `<div class="sol">Capitale netto (per differenza) = ${n(att)} − ${n(reg)} − ${n(df)} = <b>${n(cn)}</b><br>Prima delle imposte = ${n(v.uo)} − ${n(v.of)} = ${n(ai)} → reddito netto = ${n(ai)} × (1 − ${n(t, 2)}) = <b>${n(rn)}</b></div>` +
        T(['Funzionale: impieghi', '', 'Fonti', ''], [['CCN operativo', n(cc), 'Debiti finanziari', n(df)], ['Immobilizzazioni nette', n(v.im), 'Capitale netto', n(cn)], ['<b>Capitale investito</b>', `<b>${n(cc + v.im)}</b>`, '<b>Totale</b>', `<b>${n(ci)}</b>`]]) +
        T(['Finanziario: attivo', '', 'Passivo', ''], [['Attività correnti', n(v.ac), 'Passività correnti', n(pc)], ['Immobilizzazioni nette', n(v.im), 'Passività consolidate', n(v.dl + v.tfr)], ['', '', 'Capitale netto', n(cn)], ['<b>Totale</b>', `<b>${n(att)}</b>`, '<b>Totale</b>', `<b>${n(pc + v.dl + v.tfr + cn)}</b>`]]) +
        T(['Indice', 'Calcolo', 'Valore'], [['ROE', `${n(rn)} / ${n(cn)}`, q(rn, cn, x => p(x, 2))], ['ROCE (dopo le imposte)', `(${n(rn)} + ${n(v.of)} × ${n(1 - t, 2)}) / ${n(ci)}`, q(nop, ci, x => p(x, 2))], ['ROI (prima delle imposte)', `${n(v.uo)} / ${n(ci)}`, q(v.uo, ci, x => p(x, 2))], ['ROA', `${n(nop)} / ${n(att)}`, q(nop, att, x => p(x, 2))], ['Margine netto', `${n(rn)} / ${n(v.ri)}`, q(rn, v.ri, x => p(x, 2))], ['Profittabilità × rotazione', q(nop, v.ri, x => p(x, 2)) + ' × ' + q(v.ri, ci, x => n(x, 3)), q(nop, ci, x => p(x, 2))], ['Liquidità', `${n(v.ac)} / ${n(pc)}`, q(v.ac, pc, x2)], ['Acid test', `(${n(v.ac)} − ${n(v.rim)}) / ${n(pc)}`, q(v.ac - v.rim, pc, x2)], ['Indebitamento', `${n(df)} / ${n(cn)}`, q(df, cn, x2)], ['Copertura degli interessi', `${n(v.uo)} / ${n(v.of)}`, q(v.uo, v.of, x => n(x, 1))], ['Verifica con la leva', cn && ci ? `${p(nop / ci, 2)} + (${p(nop / ci, 2)} − ${p(k, 2)}) × ${x2(df / cn)}` : '–', cn && ci ? p(nop / ci + (nop / ci - k) * df / cn, 2) : '–']].map(r => [`<b>${r[0]}</b>`, r[1], `<b>${r[2]}</b>`]));
    },
  },
  van: {
    intro: 'Un investimento oggi e flussi di cassa uguali per qualche anno. Alza il costo del capitale: il VAN scende, finché il progetto smette di convenire.',
    c: [rng('i', 'Investimento iniziale', 100, 5000, 100, 1000, eu), rng('f', 'Flusso di cassa annuo', 50, 2000, 50, 400, eu), rng('a', 'Durata', 1, 10, 1, 3, x => x + (x > 1 ? ' anni' : ' anno')), rng('k', 'Costo del capitale k', 0, 30, .5, 10, x => n(x, 1) + '%')],
    f(v) {
      const V = k => -v.i + [...Array(v.a).keys()].reduce((s, j) => s + v.f / Math.pow(1 + k / 100, j + 1), 0), W = V(v.k), xs = [...Array(16).keys()].map(i => i * 2);
      let tir = null; if (v.f * v.a > v.i) { let a = 0, b = 2000; for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (V(m) > 0) a = m; else b = m; } tir = a; }
      return box([['Somma semplice dei flussi', eu(v.f * v.a)], ['VAN', n(W, 1) + ' €', W >= 0 ? 'su' : 'giu'], ['VAN = 0 con k pari a', tir == null ? '–' : n(tir, 1) + '%']]) +
        F.line({ label: 'VAN al variare del costo del capitale', xl: 'Costo del capitale k (%)', yl: 'VAN (€)', xf: x => n(x), xticks: [0, 10, 20, 30], serie: [{ nome: 'VAN', k: 1, v: xs.map(x => [x, V(x)]) }], punti: [{ x: v.k, y: W, t: 'VAN ' + n(W), a: v.k > 20 ? 'end' : 'start', dx: v.k > 20 ? -8 : 10 }] }) +
        `<p class="lk">VAN = −${n(v.i)} ${[...Array(Math.min(v.a, 4)).keys()].map(j => `+ ${n(v.f)}/${x2(Math.pow(1 + v.k / 100, j + 1))}`).join(' ')}${v.a > 4 ? ' + …' : ''} = <b>${n(W, 1)}</b>. ${W > 0 ? 'Il progetto crea valore.' : 'Il progetto non ripaga il costo del capitale.'}</p>`;
    },
  },
};

window.LAB = function (id) {
  const A = window.APP;
  if (!LAB[id]) id = 'leva';
  const L = LAB[id], v = {};
  A.setPage(`<div class="crumb"><a href="#allenati">Allenati</a> › Laboratorio</div><h1 style="margin-top:6px">Laboratorio</h1>
    <nav class="tabs" aria-label="Strumenti">${TAB.map(([k, t]) => `<a class="tab${k === id ? ' on' : ''}" href="#lab-${k}">${t}</a>`).join('')}</nav>
    <p class="lead">${L.intro}</p><div class="lab"><form class="panel" autocomplete="off"></form><div id="lout" aria-live="polite"></div></div>`, 'Laboratorio');
  const form = A.app.querySelector('.lab form'), out = A.app.querySelector('#lout');
  form.addEventListener('submit', e => e.preventDefault());
  if (L.campi) {
    L.campi.forEach(c => { v[c[0]] = c[2]; });
    form.innerHTML = L.campi.map(([k, l, d]) => `<label class="lc"><span>${l}</span><input inputmode="decimal" data-k="${k}" value="${n(d)}"></label>`).join('');
  } else {
    L.c.forEach(k => { v[k.id] = k.v; });
    form.innerHTML = slider(L.c, v);
  }
  const draw = () => { out.innerHTML = L.f(v); };
  form.addEventListener('input', e => {
    const k = e.target.dataset.k; if (!k) return;
    const x = L.campi ? Number(e.target.value.replace(/[\s.€%]/g, '').replace(',', '.').replace('−', '-')) : +e.target.value;
    e.target.classList.toggle('ko', !isFinite(x)); if (!isFinite(x)) return;
    v[k] = x;
    if (!L.campi) form.querySelector(`[data-o="${k}"]`).textContent = L.c.find(c => c.id === k).f(x);
    draw();
  });
  draw();
};
})();
