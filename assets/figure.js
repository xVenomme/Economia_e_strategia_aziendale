/* Figure degli appunti: disegni e grafici inseriti all'inizio degli argomenti (FIG.sez[codice]).
   Le stesse funzioni di disegno servono al laboratorio (lab.js). Nessuna dipendenza. */
(function () {
'use strict';
const n = (x, d = 0) => { const s = Math.abs(x).toFixed(d), [i, k] = s.split('.'); return (x < 0 && Number(s) ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (k ? ',' + k : ''); };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const fig = (body, cap) => `<figure class="fig">${body}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;

/* ---------- mattoni svg ---------- */
const T = (x, y, s, o = {}) => `<text x="${x}" y="${y}" class="${o.c || 'ft'}" text-anchor="${o.a || 'start'}"${o.w ? ` font-weight="${o.w}"` : ''}${o.s ? ` font-size="${o.s}"` : ''}>${s}</text>`;
const svg = (w, h, inner, label) => `<svg class="fsvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const nice = m => { const p = Math.pow(10, Math.floor(Math.log10(m || 1))), r = m / p; return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 2.5 ? 2.5 : r <= 5 ? 5 : 10) * p; };

/* grafico a linee: serie = [{nome, v:[[x,y]…], k:1..4, dash}] */
function line({ serie, xl, yl, xf = n, yf = n, label, punti = [], y0 = 0, xticks, h = 270, legenda = true }) {
  const W = 480, L = 58, R = 14, Tp = 14, B = 44;
  const xs = serie.flatMap(s => s.v.map(p => p[0])), ys = serie.flatMap(s => s.v.map(p => p[1])).concat(punti.map(p => p.y));
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  let lo = Math.min(y0, ...ys), hi = Math.max(...ys, y0);
  const st = nice((hi - lo || 1) / 4); lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st;
  const X = x => L + (x - x0) / (x1 - x0 || 1) * (W - L - R), Y = y => Tp + (hi - y) / (hi - lo) * (h - Tp - B);
  let g = '';
  for (let y = lo; y <= hi + st / 2; y += st) g += `<line x1="${L}" x2="${W - R}" y1="${Y(y)}" y2="${Y(y)}" class="${Math.abs(y) < st / 1e6 ? 'fax' : 'fgr'}"/>` + T(L - 7, Y(y) + 4, yf(y), { a: 'end', c: 'fm' });
  const tk = xticks || [0, .25, .5, .75, 1].map(k => x0 + k * (x1 - x0));
  tk.forEach(x => { g += T(X(x), h - B + 18, xf(x), { a: 'middle', c: 'fm' }); });
  g += T((L + W - R) / 2, h - 6, xl, { a: 'middle', c: 'fm' });
  serie.forEach(s => { g += `<polyline points="${s.v.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}" class="fl k${s.k}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/>`; if (s.v.length <= 8) s.v.forEach(p => { g += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" class="fd k${s.k}"/>`; }); });
  punti.forEach(p => { g += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="6" class="fp"/>`; if (p.t) g += T(X(p.x) + (p.dx || 10), Y(p.y) + (p.dy || -10), p.t, { w: 650, a: p.a || 'start' }); });
  // zone sensibili: una fascia per ogni ascissa, con i valori di tutte le serie
  const gx = [...new Set(serie[0].v.map(p => p[0]))], passo = Math.ceil(gx.length / 24), hx = gx.filter((_, i) => i % passo === 0);
  hx.forEach((x, i) => {
    const a = i ? (X(hx[i - 1]) + X(x)) / 2 : L, b = i < hx.length - 1 ? (X(hx[i + 1]) + X(x)) / 2 : W - R;
    const tip = `<b>${xl}: ${xf(x)}</b>` + serie.map(s => { const p = s.v.find(p => p[0] === x); return p ? `<br>${s.nome}: ${yf(p[1])}` : ''; }).join('');
    g += `<rect x="${a}" y="${Tp}" width="${Math.max(1, b - a)}" height="${h - Tp - B}" class="fhit" data-tip="${esc(tip)}"/>`;
  });
  return `<div class="fcap">${yl}</div>` + svg(W, h, g, label) + (legenda && serie.length > 1 ? leg(serie) : '');
}
const leg = serie => `<div class="fleg">${serie.map(s => `<span><svg width="26" height="10" aria-hidden="true"><line x1="1" x2="25" y1="5" y2="5" class="fl k${s.k}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''}/></svg>${s.nome}</span>`).join('')}</div>`;

/* cascata: da un valore iniziale a uno finale. passi = [[etichetta, valore, 'tot'?]] */
function cascata(passi, label, { f = n, h = 250 } = {}) {
  const W = 480, L = 8, Tp = 26, B = 40, w = (W - 2 * L) / passi.length;
  let cum = 0; const r = passi.map(([t, v, tot]) => { const a = tot ? 0 : cum, b = tot ? v : cum + v; cum = b; return { t, v, tot, a, b }; });
  const hi = Math.max(...r.map(q => Math.max(q.a, q.b))), lo = Math.min(0, ...r.map(q => Math.min(q.a, q.b)));
  const Y = y => Tp + (hi - y) / (hi - lo) * (h - Tp - B);
  let g = `<line x1="${L}" x2="${W - L}" y1="${Y(0)}" y2="${Y(0)}" class="fax"/>`;
  r.forEach((q, i) => {
    const x = L + i * w + 5, y = Y(Math.max(q.a, q.b)), k = Math.max(2, Math.abs(Y(q.a) - Y(q.b)));
    g += `<rect x="${x}" y="${y}" width="${w - 10}" height="${k}" rx="3" class="${q.tot ? 'fb-tot' : q.v >= 0 ? 'fb-up' : 'fb-dn'}" data-tip="${esc(`<b>${q.t.replace('|', ' ')}</b><br>${f(q.v)}`)}"/>`;
    if (i < r.length - 1) g += `<line x1="${x + w - 10}" x2="${x + w}" y1="${Y(q.b)}" y2="${Y(q.b)}" class="fgr2"/>`;
    g += T(x + (w - 10) / 2, y - 6, (q.tot ? '' : q.v > 0 ? '+' : '') + f(q.v), { a: 'middle', w: 650, s: passi.length > 7 ? 11 : 13 });
    q.t.split('|').forEach((s, j) => { g += T(x + (w - 10) / 2, h - B + 16 + j * 14, s, { a: 'middle', c: 'fm', s: passi.length > 7 ? 10.5 : 12 }); });
  });
  return `<div class="scroll ${passi.length > 6 ? 'casl' : ''}">${svg(W, h, g, label)}</div>`;
}

/* colonne affiancate di blocchi proporzionali: [[titolo, [[etichetta, valore, classe]…]]…] */
function blocchi(col, { alto = 230, f = n } = {}) {
  return `<div class="fcols" style="--n:${col.length}">${col.map(([t, b]) => { const tot = b.reduce((s, x) => s + x[1], 0); return `<div><div class="fct">${t}</div><div class="fcb" style="height:${alto}px">${b.map(([l, v, c]) => `<div class="blk ${c || ''}" style="flex:${v / tot} 1 0"><span>${l}</span>${f ? `<b>${f(v)}</b>` : ''}</div>`).join('')}</div></div>`; }).join('')}</div>`;
}
const freccia = s => `<div class="farr">${s || ''}</div>`;
const passi = (a, c = '') => `<div class="fflow ${c}">${a.map(x => Array.isArray(x) ? `<div class="fbox ${x[1] || ''}">${x[0]}</div>` : freccia(x)).join('')}</div>`;

/* ---------- metodi di ammortamento (usato anche dal laboratorio) ---------- */
function ammortamento(costo, res, anni) {
  const base = costo - res, S = anni * (anni + 1) / 2, k = [...Array(anni).keys()];
  const net = q => { let v = costo; return [[0, costo]].concat(q.map((x, i) => [i + 1, v -= x])); };
  const lin = k.map(() => base / anni), acc = k.map(i => base * (anni - i) / S), dec = k.map(i => base * (i + 1) / S);
  return [{ nome: 'Lineare', q: lin, v: net(lin), k: 1 }, { nome: 'Accelerato (somma degli anni)', q: acc, v: net(acc), k: 2, dash: '7 4' }, { nome: 'Decelerato', q: dec, v: net(dec), k: 3, dash: '2 4' }];
}

/* ================================================================ le figure, argomento per argomento */
const sez = {
  '1B': () => fig(passi([['<b>Stato patrimoniale</b><br>al 1° gennaio<br><i>livello</i>', 'lv'], '', ['<b>Conto economico</b><br>perché cambia il capitale netto<br><b>Rendiconto finanziario</b><br>perché cambia la cassa<br><i>flussi dell\'anno</i>', 'fl'], '', ['<b>Stato patrimoniale</b><br>al 31 dicembre<br><i>livello</i>', 'lv']]), 'Due fotografie e in mezzo un film: i flussi spiegano come si passa da un livello all\'altro.'),
  '2C': () => fig(blocchi([['Impieghi: dove sono finiti i soldi', [['Attività correnti', 40, 'b1'], ['Attività immobilizzate', 60, 'b2']]], ['Fonti: da dove arrivano', [['Passività correnti', 25, 'b3'], ['Passività a lungo', 30, 'b4'], ['Capitale netto', 45, 'b5']]]], { f: null }), 'Le due colonne sono sempre alte uguali: Attività = Passività + Capitale netto.'),
  '3B': () => fig(`<div class="ftime">${[['Marzo', 'ricevo la merce', 'SPESA', '1.000', 'nasce un debito, entra una rimanenza'], ['Aprile', 'pago il fornitore', 'ESBORSO', '1.000', 'esce cassa, si chiude il debito'], ['Maggio', 'consegno al cliente', 'COSTO DI COMPETENZA', '1.000', 'la rimanenza diventa costo del venduto']].map(m => `<div><small>${m[0]}</small><b>${m[2]}</b><span>${m[1]}</span><i>${m[4]}</i></div>`).join('')}</div>`, 'Stessa merce da 1.000, tre mesi diversi: solo a maggio tocca il conto economico.'),
  '4A': () => fig(cascata([['Ricavi|netti', 75478, 1], ['Costo del|venduto', -52227], ['Costi|operativi', -10886], ['Accesso-|ria', 1051], ['Interessi', -670], ['Straordi-|naria', -280], ['Imposte', -4986], ['Reddito|netto', 7480, 1]], 'Conto economico a cascata, dai ricavi netti 75.478 al reddito netto 7.480'), 'Il conto economico dell\'esempio, in migliaia di euro: ogni gradino è un risultato intermedio.'),
  '4C': () => { const CF = 32471, m = .594; return fig(line({ label: 'Punto di pareggio: ricavi e costi totali si incrociano a 54.665', xl: 'Ricavi (migliaia di €)', yl: 'Migliaia di €', serie: [{ nome: 'Ricavi', k: 1, v: [0, 20000, 40000, 60000, 80000, 100000].map(x => [x, x]) }, { nome: 'Costi totali (fissi + variabili)', k: 2, dash: '7 4', v: [0, 20000, 40000, 60000, 80000, 100000].map(x => [x, CF + x * (1 - m)]) }], punti: [{ x: 54665, y: 54665, t: 'pareggio 54.665', dx: 12, dy: 18 }] }), 'A sinistra del punto i costi superano i ricavi (perdita), a destra è utile. Provalo con altri numeri nel <a href="#lab-pareggio">laboratorio</a>.'); },
  '5A': () => fig(`<div class="feq"><div class="fT"><b>Attività</b><div><span>Dare<br><em>+</em></span><span>Avere<br><em>−</em></span></div></div><div class="fsym">=</div><div class="fT"><b>Passività</b><div><span>Dare<br><em>−</em></span><span>Avere<br><em>+</em></span></div></div><div class="fsym">+</div><div class="fT"><b>Capitale netto</b><div><span>Dare<br><em>−</em><small>costi</small></span><span>Avere<br><em>+</em><small>ricavi</small></span></div></div></div>`, 'Le attività crescono dal lato in cui stanno nello stato patrimoniale (sinistra), passività e capitale netto dal loro (destra). Allenati nella <a href="#scritture">palestra delle scritture</a>.'),
  '5B': () => fig(passi([['① Analisi<br><i>giudizio</i>', 'hi'], '', ['② Giornale', ''], '', ['③ Mastro', ''], '', ['④ Assestamento<br><i>giudizio</i>', 'hi'], '', ['⑤ Chiusura', ''], '', ['⑥ Bilancio<br><i>giudizio</i>', 'hi']], 'wrap'), 'Le tre fasi evidenziate richiedono giudizio, le altre sono meccaniche. Poi si ricomincia.'),
  '5C': () => fig(`<div class="frr"><div class="frr-h"><span></span><span>quest'anno</span><span class="cut">31/12</span><span>l'anno prossimo</span></div>
    <div><b>Risconto</b><span class="cash">€ pago o incasso</span><span class="cut"></span><span class="comp">competenza</span></div>
    <div><b>Rateo</b><span class="comp">competenza</span><span class="cut"></span><span class="cash">€ pago o incasso</span></div></div>`, 'Guarda che cosa viene prima. Prima i soldi → risconto (costi anticipati). Prima la competenza → rateo (costi sospesi).'),
  '6A': () => fig(`<div class="fbars">${[['Percentuale di completamento', [20, 50, 30]], ['Contratto completato', [0, 0, 100]]].map(([t, v]) => `<div><b>${t}</b>${v.map((x, i) => `<div class="fb"><small>Anno ${i + 1}</small><span><i style="width:${x}%"></i></span><em>${n(x * 1000)}</em></div>`).join('')}</div>`).join('')}</div>`, 'Utile della stessa commessa (100.000 in tutto): cambia solo l\'anno in cui compare.'),
  '7B': () => fig(passi([['<b>Materie prime</b><br>154 + 273 acquisti<br>restano 163', 'b1'], 'usate<br><b>264</b>', ['<b>Semilavorati</b><br>19 + 264<br>+ 330 trasformazione<br>restano 43', 'b2'], 'completati<br><b>570</b>', ['<b>Prodotti finiti</b><br>69 + 570<br>restano 66', 'b3'], 'venduti<br><b>573</b>', ['<b>Costo del venduto</b><br>573<br><i>conto economico</i>', 'fl']]), 'I tre serbatoi. La trasformazione (manodopera e costi indiretti) entra solo nei semilavorati.'),
  '7C': () => { const lotti = [[100, 8], [60, 9], [80, 10]], pila = (t, v) => `<div><div class="fct">${t}</div><div class="fpila">${[2, 1, 0].map(i => { const [q, p] = lotti[i]; const a = v[i], r = q - a; return (r ? `<div class="res" style="flex:${r}">${r} × ${p} €</div>` : '') + (a ? `<div class="ven" style="flex:${a}">${a} × ${p} €</div>` : ''); }).join('')}</div></div>`; const inv = v => { const s = [2, 1, 0].map(i => { const [q, p] = lotti[i], a = v[i], r = q - a; return (a ? `<div class="ven" style="flex:${a}">${a} × ${p} €</div>` : '') + (r ? `<div class="res" style="flex:${r}">${r} × ${p} €</div>` : ''); }).join(''); return `<div><div class="fct">LIFO: escono i nuovi</div><div class="fpila">${s}</div></div>`; };
    return fig(`<div class="fcols" style="--n:2">${pila('FIFO: escono i vecchi', [100, 50, 0])}${inv([10, 60, 80])}</div><div class="fleg"><span><i class="sw ven"></i>venduti (150): costo del venduto</span><span><i class="sw res"></i>rimasti (90): rimanenze</span></div>`, 'In basso i pezzi più vecchi, in alto i più nuovi. FIFO 1.250 + 890, LIFO 1.420 + 720: il totale è sempre 2.140.'); },
  '8B': () => fig(line({ label: 'Valore netto del macchinario nei tre anni con tre metodi', xl: 'Fine anno', yl: 'Valore netto (€)', xticks: [0, 1, 2, 3], serie: ammortamento(150000, 30000, 3) }), 'Macchinario da 150.000, valore residuo 30.000, vita 3 anni: si parte e si arriva negli stessi punti, cambia la strada. Prova altri numeri nel <a href="#lab-ammortamento">laboratorio</a>.'),
  '9D': () => fig(blocchi([['Tutte le fonti (milioni)', [['Capitale netto', 3600, 'b5'], ['Mutui e obbligazioni', 1800, 'b4'], ['Debiti finanziari a breve', 200, 'b3'], ['Debiti operativi', 1400, 'b1']]]], { alto: 270 }) , 'Le due fasce in mezzo sono debiti finanziari (2.000). Indebitamento = 2.000 / 3.600 = 55,6%.'),
  '10A': () => fig(cascata([['Cassa|iniziale', 230, 1], ['Gestione|corrente', 228], ['Investi-|menti', -430], ['Finanzia-|menti', 298], ['Cassa|finale', 326, 1]], 'La cassa passa da 230 a 326: più 228 gestione, meno 430 investimenti, più 298 finanziamenti'), 'Le tre aree spiegano la variazione della cassa (esempio della sezione 10C, migliaia di euro).'),
  '11B': () => fig(`<div class="fdu"><div class="fbox fl"><b>ROE 35,7%</b><br>reddito netto / capitale netto</div><div class="fdu-r">${[['Margine prima delle imposte', '16,4%', 'operativo'], ['Rotazione delle attività', '1,49', 'operativo'], ['Leva: attività / capitale netto', '2,22', 'finanziario'], ['Quota che resta: 1 − t', '0,66', 'finanziario']].map(([a, b, c], i) => `${i ? '<em>×</em>' : ''}<div class="fbox ${c === 'operativo' ? 'b2' : 'b4'}"><b>${b}</b><br>${a}<br><i>${c}</i></div>`).join('')}</div></div>`, 'Due fattori dipendono dalla gestione, due dalle scelte finanziarie. Se il ROE sale, guarda quale dei quattro si è mosso.'),
  '11E': () => fig(blocchi([['Finanziario · attivo', [['Attività correnti', 1200, 'b1'], ['Immobilizzazioni nette', 5500, 'b2']]], ['Finanziario · passivo', [['Correnti', 700, 'b3'], ['Consolidate', 4000, 'b4'], ['Capitale netto', 2000, 'b5']]], ['Funzionale · impieghi', [['CCN operativo', 500, 'b1'], ['Immobilizzazioni nette', 5500, 'b2']]], ['Funzionale · fonti', [['Debiti finanziari', 4000, 'b4'], ['Capitale netto', 2000, 'b5']]]], { alto: 300 }), 'La stessa impresa (prova del 10/12/26, migliaia di euro). Nel funzionale i 700 di debiti di regolamento passano a sinistra, in sottrazione: 1.200 − 700 = 500 di capitale circolante netto (CCN) operativo.'),
  'S1C': () => fig(`<div class="fm2"><div class="b5"><b>S · Forze</b>marchio, competenze, conti solidi</div><div class="b3"><b>W · Debolezze</b>costi alti, clienti che se ne vanno</div><div class="b1"><b>O · Opportunità</b>nuovi segmenti, incentivi</div><div class="b2"><b>T · Minacce</b>nuovi concorrenti, domanda in calo</div><small class="r1">interno<br>lo controllo io</small><small class="r2">esterno<br>non dipende da me</small></div>`, 'La domanda da farsi: dipende dall\'impresa? Sì → riga sopra. No → riga sotto.'),
  'S2A': () => fig(`<div class="fvc"><div class="sup">Infrastruttura dell'impresa</div><div class="sup">Gestione delle risorse umane</div><div class="sup">Sviluppo della tecnologia</div><div class="sup">Approvvigionamenti</div><div class="pri"><span>Logistica in entrata</span><span>Produzione</span><span>Logistica in uscita</span><span>Marketing e vendite</span><span>Servizi</span></div><div class="mar">Margine</div></div>`, 'Sopra le 4 attività di supporto, sotto le 5 primarie nell\'ordine in cui il prodotto le attraversa.'),
  'S3B': () => fig(`<div class="f5"><div class="fbox t">② <b>Nuovi entranti</b><br>barriere all'ingresso</div><div class="fbox l">④ <b>Fornitori</b><br>potere contrattuale</div><div class="fbox c">① <b>Rivalità</b> tra le imprese del settore<br>concentrazione, prezzi, capacità</div><div class="fbox r">⑤ <b>Clienti</b><br>sensibilità al prezzo, forza</div><div class="fbox b">③ <b>Prodotti sostitutivi</b><br>tetto al prezzo</div><i class="a1">↓</i><i class="a2">→</i><i class="a3">←</i><i class="a4">↑</i></div>`, 'Più le frecce spingono, meno profitto resta al centro.'),
  'S3D': () => { const g = [[110, 60, 40, 'Lusso'], [322, 168, 54, 'Utilitarie'], [208, 112, 46, 'Generalisti']]; let s = `<line x1="52" y1="14" x2="52" y2="226" class="fax"/><line x1="52" y1="226" x2="400" y2="226" class="fax"/>` + T(226, 248, 'ampiezza della gamma e della rete →', { a: 'middle', c: 'fm' }) + `<text class="fm" transform="translate(34 120) rotate(-90)" text-anchor="middle">prezzo e qualità →</text>`; g.forEach(([x, y, r, t]) => { s += `<circle cx="${x}" cy="${y}" r="${r}" class="fgrp"/>` + T(x, y + 5, t, { a: 'middle', w: 650 }); }); s += T(345, 52, 'spazio vuoto?', { a: 'middle', c: 'fm' }); return fig(svg(420, 256, s, 'Mappa dei gruppi strategici nel settore auto: lusso, generalisti, utilitarie'), 'Mappa dei gruppi strategici (disegno indicativo): i concorrenti diretti sono quelli nello stesso cerchio.'); },
  'S4B': () => fig(`<div class="fm3"><i></i><small>vantaggio: costo più basso</small><small>vantaggio: unicità</small><small>mercato ampio</small><div class="b1"><b>Leadership di costo</b>compagnia aerea low cost</div><div class="b2"><b>Differenziazione</b>elettrodomestici di marca, gamma completa</div><small>mercato ristretto</small><div class="b3"><b>Focalizzazione di costo</b>discount in una sola regione</div><div class="b4"><b>Focalizzazione di differenziazione</b>orologi di lusso</div></div>`, 'Due domande bastano: che tipo di vantaggio? su quanto mercato?'),
  'S5B': () => fig(passi([['Materie prime', ''], '', ['Componenti', ''], '', ['<b>La mia impresa</b>', 'fl'], '', ['Distribuzione', ''], '', ['Cliente', '']], 'wrap') + '<div class="fsplit"><span>← integrazione a monte</span><span>integrazione a valle →</span></div>', 'Integrarsi vuol dire portare dentro l\'impresa gli anelli vicini.'),
  'S5C': () => fig(`<div class="fstep">${[['Esportazioni', 'indirette o dirette'], ['Accordi', 'licensing, franchising, joint venture'], ['Investimenti diretti', 'filiali, stabilimenti, acquisizioni']].map(([a, b], i) => `<div style="--h:${58 + i * 30}px"><b>${a}</b><span>${b}</span></div>`).join('')}</div>`, 'Salendo aumentano impegno, controllo e rischio.'),
  'S6A': () => fig(passi([['<b>Crescita e apprendimento</b><br>competenze, clima', 'b1'], '', ['<b>Processi interni</b><br>qualità, tempi', 'b2'], '', ['<b>Clienti</b><br>soddisfazione, puntualità', 'b3'], '', ['<b>Finanziaria</b><br>ROE, ROCE, cassa', 'b5']]) + '<div class="fsplit"><span>indicatori leading: anticipano</span><span>indicatori lagging: arrivano dopo</span></div>', 'La Balanced Scorecard si legge come una catena di causa ed effetto.'),
  'S6B': () => fig(cascata([['Anno 0', -12900], ['1', -1559], ['2', 1901], ['3', 4217], ['4', 6041], ['5', 4747], ['6', 2419], ['7', 1015], ['VAN', 5881, 1]], 'Valori attuali cumulati del progetto fino al VAN di circa 5.880', { h: 280 }), 'Progetto C&G: valori attuali al 9% sommati anno per anno (migliaia di euro). Il progetto recupera l\'investimento nell\'anno 5.'),
};

/* ---------- etichetta al passaggio del mouse (o al tocco) per tutti i grafici ---------- */
let tip;
const show = ev => {
  const t = ev.target.closest && ev.target.closest('[data-tip]');
  if (!t) { if (tip) tip.hidden = true; return; }
  if (!tip) { tip = document.createElement('div'); tip.className = 'ftip'; document.body.appendChild(tip); }
  tip.innerHTML = t.dataset.tip; tip.hidden = false;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, ev.clientX + 14)) + 'px';
  tip.style.top = Math.max(6, ev.clientY - h - 12) + 'px';
};
document.addEventListener('pointermove', show);
document.addEventListener('pointerdown', show);
addEventListener('scroll', () => { if (tip) tip.hidden = true; }, { passive: true });

window.FIG = { sez, line, cascata, blocchi, ammortamento, n };
})();
