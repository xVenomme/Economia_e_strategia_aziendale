/* Studio guidato: progressi, piano giornaliero, ripasso a intervalli, ricerca, palestra delle scritture, prove a tempo.
   Usa le funzioni condivise da app.js (window.APP). Tutto resta salvato solo in questo browser. */
{
const A = window.APP, { D, app, store, strip, hid, pct, shuffle, chap, part, plural } = A;
const $ = (s, r = app) => r.querySelector(s), $$ = (s, r = app) => [...r.querySelectorAll(s)];
const oggi = () => { const d = new Date(); return Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5); };
const giorno = k => new Date(k * 864e5 + 432e5);
const giorniEsame = () => Math.max(0, Math.ceil((A.cdTarget() - Date.now()) / 864e5));
const it = x => String(x).replace('.', ',');
const SEZ = D.chapters.flatMap(c => c.sections.filter(s => !s.code.endsWith('M')).map(s => ({ c, s, code: s.code })));

/* ================================================================ dati salvati */
// dalle vecchie autovalutazioni (per posizione) alle nuove (per testo)
if (!store.get('rate2', false)) {
  const r = store.get('rate', {}), a = store.get('self', {}), b = store.get('eself', {});
  for (const [k, v] of Object.entries(a)) { const m = k.match(/^(S?\d+)-(\d+)$/), c = m && chap(m[1]); if (v && c && c.open[m[2]]) r[hid(c.open[m[2]].q)] = v; }
  for (const [k, v] of Object.entries(b)) { const t = A.thById(k); if (v && t) r[hid(t.q)] = v; }
  store.set('rate', r); store.set('rate2', true);
}
A.letta = code => !!store.get('lette', {})[code];
A.segna = code => {
  const l = store.get('lette', {});
  if (l[code]) delete l[code]; else { l[code] = oggi(); A.attivo('s'); }
  store.set('lette', l);
  return !!l[code];
};
// attività del giorno: s argomenti, q domande a quiz, c carte ripassate, e esercizi
A.attivo = (k, n = 1) => { const a = store.get('att', {}), g = oggi(); a[g] = a[g] || {}; a[g][k] = (a[g][k] || 0) + n; for (const x in a) if (x < g - 120) delete a[x]; store.set('att', a); };
const att = g => store.get('att', {})[g] || {};
A.registra = (q, ok) => {
  const st = store.get('qs', {}), id = hid(q.q), x = st[id] || [0, 0, 0];
  x[ok ? 0 : 1]++; x[2] = ok ? 1 : 0; st[id] = x; store.set('qs', st);
  A.attivo('q');
  const s = store.get('srs', {});
  if (!ok) A.srsVoto('q:' + id, 0); else if (s['q:' + id] && !ripassando) A.srsVoto('q:' + id, 2);
};

/* ================================================================ ripasso a intervalli */
const GIORNI = [0, 1, 3, 7, 14, 30];
let ripassando = false;
A.srsVoto = (id, voto) => { // 0 non la sapevo, 1 così così, 2 la sapevo
  const s = store.get('srs', {}), x = s[id], b0 = x ? x.b : 0, tetto = Math.max(1, Math.ceil(giorniEsame() / 3));
  const b = voto === 0 ? 0 : voto === 1 ? Math.max(1, Math.min(b0, 2)) : Math.min(5, x ? b0 + 1 : 2);
  s[id] = { b, d: oggi() + (voto === 2 ? Math.min(GIORNI[b], tetto) : voto === 1 ? 1 : ripassando ? 1 : 0) };
  store.set('srs', s);
};
let _carte;
function carte() {
  if (_carte) return _carte;
  const m = new Map(), put = (id, o) => { if (!m.has(id)) m.set(id, Object.assign({ id }, o)); };
  for (const c of D.chapters) {
    for (const s of c.sections) for (const x of s.html.matchAll(/<div class="box def">([\s\S]*?)<\/div>/g)) {
      const t = x[1].match(/^<b>([^<]{3,60})<\/b>(?:\s*\([^)]*\))?\s*(?:=|:)\s*([\s\S]+)/);
      if (!t || / · <b>[^<]+<\/b> = /.test(x[1])) continue;
      const nome = t[1].replace(/^[①-⑳]\s*/, '');
      put('d:' + hid(s.code + nome), { tipo: 'Definizione', ch: c.n, sez: s.code, f: `Che cosa vuol dire <b>${nome}</b>?`, r: x[1] });
    }
    for (const o of c.open) put('o:' + hid(o.q), { tipo: 'Domanda aperta', ch: c.n, f: o.q, r: o.r, lunga: 1 });
    for (const q of c.quiz) put('q:' + hid(q.q), { tipo: 'Domanda sbagliata', ch: c.n, quiz: q });
  }
  for (const g of D.formulario) for (const r of g.rows) put('f:' + hid(g.g + r[0]), { tipo: 'Formula', ch: r[3], f: `Qual è la formula? <b>${r[0]}</b>`, r: `<div class="fgrande">${r[1]}</div>${r[2] ? `<p class="muted">Esempio: ${r[2]}</p>` : ''}` });
  return (_carte = m);
}
function mazzo() {
  const s = store.get('srs', {}), C = carte(), g = oggi(), lette = store.get('lette', {}), tutto = store.get('srstutto', false);
  const iniziati = new Set(SEZ.filter(x => lette[x.code]).map(x => String(x.c.n)));
  const scadute = Object.keys(s).filter(id => s[id].d <= g && C.has(id)).sort((a, b) => s[a].d - s[b].d || s[a].b - s[b].b);
  const nuove = [...C.values()].filter(c => !c.quiz && !s[c.id] && (tutto || (c.sez ? lette[c.sez] : iniziati.has(String(c.ch)))));
  const max = store.get('nuove', 12), fatte = att(g).n || 0;
  return { scadute, nuove, oggiNuove: Math.max(0, Math.min(nuove.length, max - fatte)), max, viste: Object.keys(s).length };
}
function paginaRipasso() {
  A.navOn('ripasso');
  const m = mazzo(), tot = m.scadute.length + m.oggiNuove, prossime = Object.values(store.get('srs', {})).filter(x => x.d > oggi()).reduce((o, x) => { o[x.d] = (o[x.d] || 0) + 1; return o; }, {});
  const pr = Object.keys(prossime).sort((a, b) => a - b).slice(0, 5);
  A.setPage(`<h1>Ripasso di oggi</h1>
    <p class="lead">Definizioni, formule, domande aperte e quiz sbagliati tornano proprio quando stai per dimenticarli: dopo 1, 3, 7, 14 giorni. Quelle che non sai ricominciano da capo. Entrano solo le carte degli argomenti che hai segnato come studiati.</p>
    <div class="rtop"><div class="panel accent">
      <div class="big">${tot}</div><p style="margin:4px 0 12px"><b>${m.scadute.length}</b> da ripassare · <b>${m.oggiNuove}</b> nuove</p>
      ${tot ? '<button class="btn solid" id="via">Inizia il ripasso</button>' : `<p style="margin:0">${m.viste ? 'Per oggi hai finito. Torna domani, oppure <button class="linkb" id="ancora">impara altre 10 carte</button>.' : 'Ancora nessuna carta: segna come studiato il primo argomento negli <a href="#home">appunti</a>, oppure attiva «tutto il programma» qui accanto.'}</p>`}
      </div><div class="panel">
      <h3>Impostazioni</h3>
      <p style="margin:0 0 6px">Carte nuove al giorno</p><div class="seg" id="nn">${[6, 12, 20, 40].map(v => `<button data-v="${v}" class="${v === m.max ? 'on' : ''}">${v}</button>`).join('')}</div>
      <label class="rec" style="margin-top:12px"><input type="checkbox" id="tt"${store.get('srstutto', false) ? ' checked' : ''}> Usa tutto il programma, anche gli argomenti non ancora studiati</label>
      ${pr.length ? `<p class="muted" style="margin:12px 0 0;font-size:14px">In arrivo: ${pr.map(d => `${giorno(+d).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' })} <b>${prossime[d]}</b>`).join(' · ')}</p>` : ''}
    </div></div><div id="rbox"></div>`, 'Ripasso');
  $('#nn').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { store.set('nuove', +b.dataset.v); paginaRipasso(); } });
  $('#tt').addEventListener('change', e => { store.set('srstutto', e.target.checked); paginaRipasso(); });
  const via = extra => sessione(m.scadute.slice(0, 60).concat(shuffle(m.nuove).slice(0, extra || m.oggiNuove).map(c => c.id)));
  if ($('#via')) $('#via').addEventListener('click', () => via());
  if ($('#ancora')) $('#ancora').addEventListener('click', () => { if (m.nuove.length) via(10); else $('#ancora').replaceWith('non ci sono altre carte: studia un nuovo argomento'); });
}
function sessione(ids) {
  const coda = ids.slice(), tot = ids.length, box = $('#rbox'), rif = new Set();
  let fatte = 0, si = 0, tasto = null;
  $$('.rtop,.lead').forEach(x => x.remove());
  ripassando = true;
  const giu = e => { if (!document.contains(box)) { document.removeEventListener('keydown', giu); ripassando = false; return; } if (/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; if (tasto) tasto(e); };
  document.addEventListener('keydown', giu);
  const fine = () => {
    ripassando = false; tasto = null; document.removeEventListener('keydown', giu);
    box.innerHTML = `<div class="qwrap"><div class="card"><div class="big">${si}/${tot}</div><p style="font-size:18px;margin:8px 0 14px">sapute al primo colpo. Le altre tornano domani.</p><div class="btns"><a class="btn solid" href="#home">Torna al piano di oggi</a><a class="btn" href="#allenati">Allenati</a></div></div></div>`;
  };
  const vota = (id, v) => {
    const primo = !rif.has(id), c = carte().get(id), nuova = !store.get('srs', {})[id];
    if (primo) { A.srsVoto(id, v); A.attivo('c'); if (nuova) A.attivo('n'); fatte++; if (v === 2) si++; if (c.lunga) { const r = store.get('rate', {}); r[id.slice(2)] = v === 2 ? 'y' : 'n'; store.set('rate', r); } }
    if (v === 0) { rif.add(id); coda.splice(Math.min(4, coda.length), 0, id); }
    mostra();
  };
  const mostra = () => {
    if (!coda.length) return fine();
    const id = coda.shift(), c = carte().get(id);
    const top = `<div class="qtop"><span>${fatte} di ${tot}</span><span>${rif.has(id) ? 'di nuovo' : c.tipo}</span></div><div class="qprog"><i style="width:${fatte / tot * 100}%"></i></div>`;
    const link = `<a href="#cap-${c.ch}${c.sez ? '@' + c.sez : ''}">${c.sez || A.chLabel(c.ch)}</a>`;
    if (c.quiz) {
      const q = c.quiz, ord = shuffle(q.o.map((_, i) => i));
      box.innerHTML = `<div class="qwrap">${top}<div class="card"><span class="qtag">${A.chLabel(c.ch)}</span><p class="qtext">${q.q}</p><div class="opts">${ord.map((o, k) => `<button class="opt" data-o="${o}"><span class="k">${'ABCDEF'[k]}</span><span>${q.o[o]}</span></button>`).join('')}</div><div id="fb"></div></div></div>`;
      const risp = o => {
        const ok = o === q.a;
        $$('.opt', box).forEach(b => { b.disabled = true; if (+b.dataset.o === q.a) b.classList.add('right'); else if (+b.dataset.o === o) b.classList.add('wrong'); });
        A.registra(q, ok);
        $('#fb', box).innerHTML = `<div class="fb ${ok ? 'ok' : 'ko'}"><strong>${ok ? 'Giusto.' : 'Sbagliato.'}</strong>${q.e}</div><div class="qnav"><span class="hint">${link}</span><button class="btn solid" id="av">Avanti</button></div>`;
        const av = () => vota(id, ok ? 2 : 0);
        $('#av', box).addEventListener('click', av); $('#av', box).focus({ preventScroll: true });
        tasto = null;
      };
      $$('.opt', box).forEach(b => b.addEventListener('click', () => risp(+b.dataset.o)));
      tasto = e => { const k = 'ABCDEF'.indexOf(e.key.toUpperCase()); if (e.key.length === 1 && k >= 0 && k < ord.length) { e.preventDefault(); risp(ord[k]); } };
      return;
    }
    box.innerHTML = `<div class="qwrap">${top}<div class="card flash"><span class="qtag">${A.chLabel(c.ch)}</span><p class="qtext">${c.f}</p>${c.lunga ? '<p class="muted" style="margin:-8px 0 14px">Rispondi a voce o su carta: definizione, come funziona, esempio, conseguenze.</p>' : ''}
      <div id="retro"><button class="btn solid" id="gira">Mostra la risposta</button><span class="hint"> barra spaziatrice</span></div></div></div>`;
    const gira = () => {
      $('#retro', box).innerHTML = `<div class="ans">${c.r}</div><div class="voti"><button class="btn v0" data-v="0">Non la sapevo<small>1</small></button><button class="btn v1" data-v="1">Così così<small>2</small></button><button class="btn v2" data-v="2">La sapevo<small>3</small></button></div><p class="hint" style="margin:10px 0 0">${link}</p>`;
      $$('.voti button', box).forEach(b => b.addEventListener('click', () => vota(id, +b.dataset.v)));
      tasto = e => { if ('123'.includes(e.key) && e.key.length === 1) { e.preventDefault(); vota(id, e.key - 1); } };
    };
    $('#gira', box).addEventListener('click', gira);
    tasto = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); gira(); } };
  };
  mostra();
}

/* ================================================================ preparazione e piano */
function stato(c) {
  const l = store.get('lette', {}), q = store.get('qs', {}), r = store.get('rate', {}), best = store.get('best', {})['cap-' + c.n] || 0;
  const S = c.sections.filter(s => !s.code.endsWith('M')), ns = S.filter(s => l[s.code]).length;
  const nq = c.quiz.filter(x => (q[hid(x.q)] || [])[2]).length, no = c.open.filter(x => r[hid(x.q)] === 'y').length;
  const pq = Math.max(nq / c.quiz.length, best);
  return { ns, S: S.length, pq, no, O: c.open.length, tot: .4 * ns / S.length + .35 * pq + .25 * no / c.open.length };
}
const totale = () => D.chapters.reduce((s, c) => s + stato(c).tot, 0) / D.chapters.length;

function piano() {
  const l = store.get('lette', {}), g = oggi(), app_ = A.appello();
  let p = store.get('piano', null);
  if (!p || p.g !== g || p.a !== app_) {
    const resto = SEZ.filter(x => !l[x.code] || l[x.code] === g).map(x => x.code), giorni = Math.max(1, giorniEsame() - 7);
    p = { g, a: app_, l: resto.slice(0, Math.ceil(resto.length / giorni)) };
    store.set('piano', p);
  }
  const resto = SEZ.filter(x => !l[x.code]).length, giorni = Math.max(1, giorniEsame() - 7);
  return { lista: p.l, resto, giorni, ritmo: resto / giorni };
}
A.onAppello = () => { if ($('#oggi')) disegnaOggi(); };

function disegnaOggi() {
  const p = piano(), m = mazzo(), a = att(oggi()), nr = m.scadute.length + m.oggiNuove, lista = p.lista.map(k => SEZ.find(x => x.code === k)).filter(Boolean);
  const last = store.get('last', null), ultima = giorniEsame() <= 7;
  const riga = (ok, html) => `<li class="${ok ? 'ok' : ''}"><i aria-hidden="true">${ok ? '✓' : ''}</i><div>${html}</div></li>`;
  $('#oggi').innerHTML = `<h2>Oggi, ${new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
    <ul class="todo">
      ${ultima ? riga((a.p || 0) > 0, '<b>Fai una prova a tempo</b><br><a href="#esame-prova">scegli la prova</a> · poi il <a href="#ultimogiorno">foglio dell\'ultimo giorno</a>') : ''}
      ${lista.map(x => riga(A.letta(x.code), `<b>Studia ${x.code}</b> · ${A.chLabel(x.c.n)}<br><a href="#cap-${x.c.n}@${x.code}">${x.s.title}</a>`)).join('')}
      ${!lista.length && !p.resto ? riga(true, '<b>Tutti gli argomenti studiati.</b> Ora ripasso e prove.') : ''}
      ${riga(nr === 0 && m.viste > 0, `<b>Ripassa</b><br>${nr ? `<a href="#ripasso">${plural(nr, 'carta', 'carte')}</a>, circa ${Math.max(1, Math.round(nr * .6))} minuti` : m.viste ? 'niente in scadenza' : 'le carte arrivano dopo il primo argomento studiato'}`)}
      ${riga((a.e || 0) >= 5, `<b>Allenati</b> · ${Math.min(5, a.e || 0)}/5<br><a href="#scritture">5 scritture</a> oppure <a href="#esame-genera">esercizi con numeri nuovi</a>`)}
    </ul>
    <p class="muted" style="margin:10px 0 0;font-size:14px">${p.resto ? `Restano ${plural(p.resto, 'argomento', 'argomenti')} in ${plural(p.giorni, 'giorno', 'giorni')}: ${p.ritmo <= 1 ? 'meno di uno al giorno' : `circa ${it(p.ritmo.toFixed(1))} al giorno`}, lasciando libera l'ultima settimana per le prove.` : 'Programma completato: tieni vivo il ripasso e fai le prove passate.'}</p>
    ${last ? `<p style="margin:12px 0 0"><a class="btn solid" href="${last.h}">Riprendi da ${last.t.length > 46 ? last.t.slice(0, 44) + '…' : last.t}</a></p>` : ''}`;
}

function home() {
  A.navOn('home');
  const row = c => {
    const s = stato(c), T = [...new Set(c.sections.flatMap(x => (D.sezTag || {})[x.code] || []))].map(t => (A.freq().find(x => x[0] === t) || [0, 0])[1]), mx = Math.max(0, ...T);
    return `<div class="lrow"><div class="lrow-n">${c.n}</div>
      <div class="lrow-t"><a href="#cap-${c.n}">${c.title}</a>${mx >= 8 ? '<span class="exb mini">molto chiesto</span>' : ''}
        <div class="lrow-meta">${s.ns}/${s.S} argomenti studiati · quiz ${Math.round(s.pq * 100)}% · ${s.no}/${s.O} aperte che sai</div>
        <div class="lrow-links"><a href="#cap-${c.n}">Appunti</a><a href="#cap-${c.n}-quiz">Quiz</a><a href="#cap-${c.n}-aperte">Domande aperte</a>${c.ex.length ? `<a href="#cap-${c.n}-esercizi">Esercizi</a>` : ''}</div></div>
      <div class="score"><b>${pct(s.tot)}</b>pronto<div class="bar"><i style="width:${Math.round(s.tot * 100)}%"></i></div></div></div>`;
  };
  const blocco = (p, t, n, src) => `<section class="ledger" aria-label="${t}"><div class="ledger-part">${n} · <b>${t}</b> <span>${src}</span></div><div class="ledger-head"><span>${p === 1 ? 'Cap.' : 'Mod.'}</span><span>Argomento</span><span style="text-align:right">Preparazione</span></div>${part(p).map(row).join('')}</section>`;
  const voti = store.get('voti', []), tot = totale();
  A.setPage(`<h1>Piano di studio</h1>
    <div class="home">
      <div class="ledgers">
        <section class="panel accent oggi" id="oggi" aria-label="Piano di oggi"></section>
        ${blocco(1, 'Il bilancio', 'Parte prima', 'Anthony, Hawkins, Macrì, Merchant, <i>Il Bilancio</i>')}
        ${blocco(2, 'La gestione strategica', 'Parte seconda', 'Caroli, <i>Economia e gestione sostenibile delle imprese</i>, e slide delle lezioni 1, 2, 3, 6 e 8 (corso da 6 CFU)')}
      </div>
      <aside class="side">
        ${A.countdownPanel()}
        <div class="panel"><h3>Quanto sei pronto</h3><div class="big">${pct(tot)}</div><div class="bar" style="margin:8px 0 10px"><i style="width:${Math.round(tot * 100)}%"></i></div>
          <p class="muted" style="font-size:14px;margin:0 0 10px">Conta gli argomenti studiati (40%), i quiz giusti (35%) e le domande aperte che sai (25%).</p>
          ${voti.length ? `<p style="margin:0 0 10px">Ultime prove: ${voti.slice(-4).map(v => `<b>${it(v.voto)}</b>`).join(' · ')} /30</p>` : ''}<a href="#progressi">Vedi i progressi e i punti deboli</a></div>
        <div class="panel"><h3>L'esame</h3><p>${plural(D.esame.prove.length, 'prova passata risolta', 'prove passate risolte')}, il metodo per ogni tipo di esercizio e la teoria già uscita.</p>
          <div class="btns"><a class="btn solid" href="#esame">Com'è fatto</a><a class="btn" href="#esame-prova">Prova a tempo</a><a class="btn" href="#esame-metodo">Metodo</a></div></div>
        <div class="panel"><h3>Per gli ultimi giorni</h3><p style="margin:0"><a href="#ultimogiorno">Foglio dell'ultimo giorno</a>, da stampare · <a href="#errori">tutti gli errori tipici</a> · <a href="#formulario">formulario</a></p></div>
      </aside>
    </div>`);
  disegnaOggi();
  A.startCountdown();
}

/* ================================================================ allenati */
const ALLEN = [['scritture', 'Palestra delle scritture', 'Un\'operazione alla volta: scegli i conti, dare o avere, l\'importo. Ti dice riga per riga che cosa non va. Le scritture sono uscite in tutte le prove.'],
  ['esame-genera', 'Esercizi con numeri nuovi', 'Indici a ritroso, riclassificazioni, ammortamenti, LIFO e FIFO, rendiconto, commesse, VAN: soluzione passo per passo e controllo dei risultati.'],
  ['lab-leva', 'Laboratorio', 'Grafici da muovere con le mani: leva finanziaria, punto di pareggio, ammortamento, scorte, tutti gli indici di un bilancio, VAN.'],
  ['simulazione', 'Quiz misto', 'Domande pescate da tutti i capitoli della parte che scegli, con il punteggio per capitolo.'],
  ['sbagliate', 'Le domande che sbagli', ''], ['errori', 'Errori tipici', 'Tutti gli avvisi degli appunti in una pagina sola: leggili prima di una prova.']];
function allenati() {
  A.navOn('allenati');
  const n = sbagliate().length;
  A.setPage(`<h1>Allenati</h1><p class="lead">Leggere non basta: qui si fanno le cose che chiede la prova.</p><div class="cards">${ALLEN.map(([h, t, d]) => `<a class="acard" href="#${h}"><b>${t}</b><span>${h === 'sbagliate' ? (n ? `${plural(n, 'domanda di quiz', 'domande di quiz')} con l'ultima risposta sbagliata: rifalle tutte insieme.` : 'Per ora nessuna: compaiono qui quando sbagli una domanda di un quiz.') : d}</span></a>`).join('')}</div>`, 'Allenati');
}
const sbagliate = () => { const st = store.get('qs', {}); return D.chapters.flatMap(c => c.quiz.map(q => Object.assign({ ch: c.n }, q))).filter(q => { const x = st[hid(q.q)]; return x && !x[2]; }); };
function paginaSbagliate() {
  A.navOn('allenati');
  const s = sbagliate();
  A.setPage(`<div class="crumb"><a href="#allenati">Allenati</a> › Le domande che sbagli</div><h1 style="margin-top:6px">Le domande che sbagli</h1><div id="b"></div>`, 'Domande sbagliate');
  if (s.length) A.quiz($('#b'), s, { mixed: true, back: null }); else $('#b').innerHTML = '<p class="lead">Nessuna domanda da rifare. Fai qualche <a href="#simulazione">quiz misto</a> per trovarne.</p>';
}
function errori() {
  A.navOn('allenati');
  const g = D.chapters.map(c => [c, c.sections.flatMap(s => [...s.html.matchAll(/<div class="box warn">([\s\S]*?)<\/div>/g)].map(m => [s.code, m[1]]))]).filter(x => x[1].length);
  A.setPage(`<div class="crumb"><a href="#allenati">Allenati</a> › Errori tipici</div><h1 style="margin-top:6px">Errori tipici</h1><p class="lead">${g.reduce((s, x) => s + x[1].length, 0)} trappole prese dagli appunti, capitolo per capitolo.</p>
    ${g.map(([c, w]) => `<h2>${c.label} · ${c.title}</h2><div class="warns">${w.map(([k, t]) => `<div class="box warn">${t} <a class="wl" href="#cap-${c.n}@${k}">${k}</a></div>`).join('')}</div>`).join('')}`, 'Errori tipici');
}

/* ---------- palestra delle scritture ---------- */
function palestra() {
  A.navOn('allenati');
  const S = window.SCRITTURE, st = store.get('sstat', {});
  let cat = store.get('scat', ''), op, provato;
  const som = () => Object.values(st).reduce((a, x) => [a[0] + x[0], a[1] + x[1]], [0, 0]);
  const stat = () => { const [ok, n] = som(); return n ? `Giuste al primo tentativo: <b>${ok}</b> su ${n} (${pct(ok / n)}).${Object.keys(S.CAT).filter(k => st[k] && st[k][1] >= 4 && st[k][0] / st[k][1] < .6).map(k => ` Da rinforzare: <b>${S.CAT[k].toLowerCase()}</b>.`).join('')}` : 'Attività a sinistra crescono in dare; passività, capitale netto e ricavi crescono in avere; i costi in dare.'; };
  A.setPage(`<div class="crumb"><a href="#allenati">Allenati</a> › Scritture</div><h1 style="margin-top:6px">Palestra delle scritture</h1>
    <p class="lead">${S.OPS.length} tipi di operazione con importi sempre diversi. Riempi le righe: un conto e un importo in dare <b>o</b> in avere. Il totale dare deve essere uguale al totale avere.</p>
    <div class="chips" role="group" aria-label="Tipo di operazione"><button data-t="">Tutte</button>${Object.entries(S.CAT).map(([k, t]) => `<button data-t="${k}">${t}</button>`).join('')}</div>
    <p class="muted" id="sst" style="font-size:14px">${stat()}</p><div id="sbox"></div>
    <details><summary>Ripassa le scritture che escono sempre</summary><div class="scroll">${D.esame.metodo[5].html}</div></details>`, 'Scritture');
  const sel = `<option value="">scegli il conto…</option>${S.GRUPPI.map(([k, t]) => `<optgroup label="${t}">${Object.keys(S.CONTI).filter(c => S.CONTI[c] === k).map(c => `<option>${c}</option>`).join('')}</optgroup>`).join('')}`;
  const riga = () => `<div class="sriga"><select aria-label="Conto">${sel}</select><input inputmode="numeric" aria-label="Dare" placeholder="dare"><input inputmode="numeric" aria-label="Avere" placeholder="avere"><button class="sx" type="button" aria-label="Togli la riga">×</button><small></small></div>`;
  const num = v => { const s = String(v).replace(/[\s€.]/g, '').replace(',', '.'); return s ? Number(s) : 0; };
  const nuova = () => {
    op = S.nuova(cat, op && op.i); provato = false;
    $('#sbox').innerHTML = `<article class="qa sq"><div class="meta"><span class="tchip">${S.CAT[op.c]}</span></div><p class="qtext" style="font-size:18px">${op.t}</p>
      <form autocomplete="off" novalidate><div class="srighe"><div class="sriga sh"><span>Conto</span><span>Dare</span><span>Avere</span><span></span></div>${riga()}${riga()}</div>
      <div class="stot"><button class="linkb" type="button" id="piu">+ aggiungi una riga</button><span id="tt"></span></div>
      <div class="btns"><button class="btn solid" type="submit">Controlla</button><button class="btn" type="button" id="sol">Mostra la soluzione</button></div></form><div id="esito" aria-live="polite"></div></article>`;
    const R = $('.srighe'), tot = () => { const r = leggi(); const d = r.reduce((s, x) => s + x.d, 0), a = r.reduce((s, x) => s + x.a, 0); $('#tt').innerHTML = d || a ? `dare <b>${S.n(d)}</b> · avere <b>${S.n(a)}</b> ${d === a ? '✓' : ''}` : ''; };
    R.addEventListener('input', tot);
    R.addEventListener('click', e => { if (e.target.closest('.sx') && $$('.sriga:not(.sh)', R).length > 1) { e.target.closest('.sriga').remove(); tot(); } });
    $('#piu').addEventListener('click', () => R.insertAdjacentHTML('beforeend', riga()));
    $('form').addEventListener('submit', e => { e.preventDefault(); verifica(); });
    $('#sol').addEventListener('click', () => { segna(false); soluzione(); });
  };
  const leggi = () => $$('.sriga:not(.sh)').map(r => { const [d, a] = [...r.querySelectorAll('input')].map(i => num(i.value)); return { c: r.querySelector('select').value, d: d || 0, a: a || 0 }; });
  const segna = ok => { if (provato) return; provato = true; const x = st[op.c] = st[op.c] || [0, 0]; x[1]++; if (ok) x[0]++; store.set('sstat', st); A.attivo('e'); $('#sst').innerHTML = stat(); };
  const verifica = () => {
    const r = leggi(); if (r.every(x => !x.c && !x.d && !x.a)) return;
    const k = S.controlla(op, r), msg = { ok: 'giusta', lato: 'il conto è giusto, il lato no: dare e avere sono scambiati', importo: 'conto e lato giusti, importo sbagliato', conto: 'questo conto qui non c\'entra', vuota: '' };
    $$('.sriga:not(.sh)').forEach((x, i) => { x.className = 'sriga ' + (k.righe[i] === 'ok' ? 'ok' : k.righe[i] === 'vuota' ? '' : 'ko'); x.querySelector('small').textContent = msg[k.righe[i]]; });
    segna(k.ok);
    if (k.ok) soluzione(true); else $('#esito').innerHTML = `<div class="fb ko"><strong>Non ancora.</strong>${k.mancano && k.righe.every(s => s === 'ok' || s === 'vuota') ? `Quello che hai scritto è giusto, ma ${k.mancano === 1 ? 'manca una riga' : `mancano ${k.mancano} righe`}.` : 'Correggi le righe segnate e ricontrolla.'}</div>`;
  };
  const soluzione = ok => {
    const e = S.effetto(op), s = x => x ? (x > 0 ? '+' : '') + S.n(x) : '0';
    $('#esito').innerHTML = `<div class="${ok ? 'fb ok' : 'fb'}"><strong>${ok ? 'Giusto.' : 'La soluzione'}</strong>
      <div class="scroll"><table class="jtab"><thead><tr><th>Conto</th><th>Dare</th><th>Avere</th></tr></thead><tbody>${op.r.map(([c, d, a]) => `<tr${d ? '' : ' class="av"'}><td>${c}</td><td class="num">${d ? S.n(d) : ''}</td><td class="num">${a ? S.n(a) : ''}</td></tr>`).join('')}</tbody></table></div>
      <p style="margin:6px 0">${op.p}</p><p class="seq">Attività <b>${s(e.A)}</b> = Passività <b>${s(e.P)}</b> + Capitale netto <b>${s(e.N)}</b>${e.reddito ? ` · effetto sul reddito <b>${s(e.reddito)}</b>` : ' · nessun effetto sul reddito'}</p></div>
      <div class="btns" style="margin-top:12px"><button class="btn solid" id="altra">Un'altra</button></div>`;
    $('#altra').addEventListener('click', () => { nuova(); $('#sbox').scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    $('#altra').focus({ preventScroll: true });
  };
  const ch = $('.chips'), mark = () => $$('button', ch).forEach(b => b.classList.toggle('on', b.dataset.t === cat));
  ch.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.t; store.set('scat', cat); mark(); nuova(); });
  mark(); nuova();
}

/* ================================================================ prove a tempo, con voto */
const voceProva = r => r[0] === 'p' ? D.esame.prove[r[1]].items[r[2]] : r[0] === 'a' ? D.esame.aula[r[1]] : r[0] === 'x' ? D.esame.extra[r[1]] : r[0] === 't' ? (t => ({ k: 'th', ref: t.id, tags: t.tags, t: t.q }))(A.thById(r[1])) : (o => ({ k: 'ap', t: o.q, sol: o.r, tags: ['strategia'], ch: r[1] }))(chap(r[1]).open[r[2]]);
const fonte = r => r[0] === 'p' ? 'Dalla prova del ' + D.esame.prove[r[1]].data : r[0] === 'a' ? 'Dalle esercitazioni in aula' : r[0] === 'x' ? D.esame.extra[r[1]].src : r[0] === 't' ? 'Domanda di teoria' : 'Domanda di strategia · ' + A.chLabel(r[1]);
A.avviaProva = (id, strat) => {
  let q, t;
  if (id.startsWith('p:')) { const i = D.esame.prove.findIndex(p => p.id === id.slice(2)); q = D.esame.prove[i].items.map((_, k) => ['p', i, k]); t = 'Prova del ' + D.esame.prove[i].data; } else {
    const pool = D.esame.prove.flatMap((p, i) => p.items.map((x, k) => ['p', i, k]).filter(r => voceProva(r).k === 'es')).concat(D.esame.aula.map((_, i) => ['a', i]), D.esame.extra.map((_, i) => ['x', i]));
    q = [];
    [['indici', 'sp'], ['scritture', 'crediti'], ['cespiti', 'rimanenze'], ['ce']].forEach(s => { const c = shuffle(pool.filter(r => !q.includes(r) && voceProva(r).tags.some(t => s.includes(t)))); if (c[0]) q.push(c[0]); });
    shuffle(D.esame.teoria).slice(0, strat ? 1 : 2).forEach(x => q.push(['t', x.id]));
    if (strat) { const c = shuffle(part(2))[0]; q.push(['s', c.n, Math.floor(Math.random() * c.open.length)]); }
    t = 'Prova mista';
  }
  store.set('prova', { id, t, q, dur: store.get('durata', 90), t0: Date.now(), r: q.map(() => ''), v: q.map(() => null), fine: null });
  if (location.hash === '#esame-prova') A.route(); else location.hash = '#esame-prova';
};
let orologio;
A.prima = () => { if (orologio) { clearInterval(orologio); orologio = null; } ripassando = false; };
A.exProva = pane => {
  const P = store.get('prova', null);
  if (!P) return sceltaProva(pane);
  const salva = () => store.set('prova', P), corr = !!P.fine;
  const voto = () => Math.round(P.v.reduce((s, x) => s + (x || 0), 0) / P.q.length * 30 * 2) / 2;
  pane.innerHTML = `<div class="ptop"><span><b>${P.t}</b> · ${P.q.length} domande</span>${corr ? `<span class="clock" id="vt"></span>` : '<span class="clock" id="clock"></span>'}</div>
    <p class="muted" style="max-width:880px">${corr ? 'Apri ogni soluzione, confrontala con quello che hai scritto e datti il punteggio con onestà: conta anche il procedimento, non solo il numero finale.' : 'Scrivi su carta come all\'esame. Le caselle servono, se vuoi, per annotare risultati e risposte: restano salvate anche se chiudi la pagina.'}</p>
    <div class="list">${P.q.map((r, i) => { const x = voceProva(r), th = x.k === 'th' ? A.thById(x.ref) : null; return `<article class="qa"><h3><span class="num">${i + 1}.</span>${x.t}</h3>
      <div class="meta">${x.k === 'es' ? 'Esercizio' : 'Teoria'} · ${A.tagChips(x.tags)}</div>${x.text ? `<div class="text">${x.text}</div>` : ''}
      <textarea class="risp" data-i="${i}" rows="3" placeholder="La tua risposta o i risultati (facoltativo)" aria-label="Risposta alla domanda ${i + 1}"${corr ? ' readonly' : ''}></textarea>
      ${corr ? `<div class="${x.k === 'es' ? 'sol' : 'ans'}">${th ? th.r : x.sol}<p class="muted" style="margin:10px 0 0;font:14px var(--sans)">${fonte(r)}${th ? ` · ripassa <a href="#cap-${th.cap}">${A.chLabel(th.cap)}</a>` : ''}</p></div>
      <div class="punti" data-i="${i}"><span>Quanto era giusta?</span>${[0, .25, .5, .75, 1].map(v => `<button data-v="${v}" class="${P.v[i] === v ? 'on' : ''}">${v === 0 ? 'niente' : v === 1 ? 'tutta' : v === .5 ? 'metà' : v === .25 ? 'poco' : 'quasi'}</button>`).join('')}</div>` : ''}</article>`; }).join('')}</div>
    <div class="btns" style="margin-top:18px">${corr ? '<button class="btn solid" id="chiudi">Salva il voto e chiudi</button>' : '<button class="btn solid" id="consegna">Consegna e correggi</button>'}<button class="btn" id="annulla">Abbandona la prova</button></div>`;
  $$('.risp', pane).forEach(t => { t.value = P.r[t.dataset.i]; t.addEventListener('input', () => { P.r[t.dataset.i] = t.value; salva(); }); });
  $('#annulla', pane).addEventListener('click', e => { if (e.target.dataset.ok) { store.set('prova', null); A.route(); } else { e.target.dataset.ok = 1; e.target.textContent = 'Sicuro? Premi ancora per abbandonare'; } });
  if (corr) {
    const agg = () => { const m = P.v.filter(v => v === null).length; $('#vt', pane).textContent = m === P.q.length ? 'da valutare' : m ? `${it(voto())}/30 (mancano ${m})` : `${it(voto())}/30`; };
    agg();
    $$('.punti', pane).forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; P.v[g.dataset.i] = +b.dataset.v; salva(); $$('button', g).forEach(x => x.classList.toggle('on', x === b)); agg(); }));
    $('#chiudi', pane).addEventListener('click', () => {
      const manca = P.v.findIndex(v => v === null);
      if (manca >= 0) { $$('.punti', pane)[manca].scrollIntoView({ block: 'center', behavior: 'smooth' }); $$('.punti', pane)[manca].classList.add('manca'); return; }
      const v = store.get('voti', []); v.push({ id: P.id, t: P.t, g: oggi(), voto: voto(), min: Math.round((P.fine - P.t0) / 60000) }); store.set('voti', v);
      P.q.forEach((r, i) => { const x = voceProva(r), testo = x.k === 'th' ? A.thById(x.ref).q : x.k === 'ap' ? x.t : null; if (testo && P.v[i] < .75) A.srsVoto('o:' + hid(testo), 0); });
      A.attivo('p'); store.set('prova', null); A.route();
    });
  } else {
    const c = $('#clock', pane), d = () => { const s = Math.round((P.t0 + P.dur * 60000 - Date.now()) / 1000), a = Math.abs(s); c.textContent = (s < 0 ? '−' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0'); c.classList.toggle('late', s < 600); };
    d(); orologio = setInterval(d, 1000);
    $('#consegna', pane).addEventListener('click', () => { P.fine = Date.now(); salva(); A.route(); });
  }
};
function sceltaProva(pane) {
  const dur = store.get('durata', 90), v = store.get('voti', []), nl = x => { const y = v.filter(z => z.id === 'p:' + x.id); return y.length ? `voto ${it(Math.max(...y.map(z => z.voto)))}` : x.items.length + ' domande'; };
  pane.innerHTML = `<p class="lead" style="font-size:16px">Fai la prova come se fosse quella vera: niente appunti, cronometro acceso, foglio e penna. Alla fine confronti le soluzioni, ti dai un punteggio per ogni domanda e resta segnato il voto. La durata è indicativa: chiedi al docente quella ufficiale.</p>
    <div class="panel" style="max-width:880px"><p style="margin:0 0 6px"><b>Durata</b></p><div class="seg" id="du">${[60, 90, 120].map(x => `<button data-v="${x}" class="${x === dur ? 'on' : ''}">${x} minuti</button>`).join('')}</div>
      <p style="margin:16px 0 6px"><b>Prova mista</b>: quattro esercizi e due domande di teoria, pescati da prove, aula e capitoli</p><div class="btns"><button class="btn solid" data-prova="mix">Inizia</button><button class="btn" data-prova="mixs">Inizia, con una domanda di strategia</button></div>
      <p style="margin:18px 0 6px"><b>Una prova vera</b></p><div class="pgrid">${D.esame.prove.slice().reverse().map(p => `<button class="btn" data-prova="p:${p.id}">${p.data}<small>${nl(p)}</small></button>`).join('')}</div></div>
    ${v.length ? `<h2>I tuoi voti</h2><div class="scroll"><table class="mtab" style="max-width:880px"><thead><tr><th>Prova</th><th>Quando</th><th>Tempo</th><th>Voto</th></tr></thead><tbody>${v.slice().reverse().map(x => `<tr><td>${x.t}</td><td>${giorno(x.g).toLocaleDateString('it-IT')}</td><td>${x.min} min</td><td><b>${it(x.voto)}/30</b></td></tr>`).join('')}</tbody></table></div>` : ''}`;
  $('#du', pane).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; store.set('durata', +b.dataset.v); $$('#du button', pane).forEach(x => x.classList.toggle('on', x === b)); });
  $$('[data-prova]', pane).forEach(b => b.addEventListener('click', () => A.avviaProva(b.dataset.prova.replace('mixs', 'mix'), b.dataset.prova === 'mixs')));
}

/* ================================================================ progressi e copia di sicurezza */
function progressi() {
  A.navOn('progressi');
  const g = oggi(), gg = [...Array(21).keys()].map(i => g - 20 + i), tot = x => { const a = att(x); return (a.s || 0) * 5 + (a.q || 0) + (a.c || 0) + (a.e || 0) * 2 + (a.p || 0) * 20; }, mx = Math.max(10, ...gg.map(tot));
  let serie = 0; for (let x = tot(g) ? g : g - 1; tot(x); x--) serie++;
  const deboli = D.chapters.map(c => { const st = store.get('qs', {}); let ok = 0, n = 0; c.quiz.forEach(q => { const x = st[hid(q.q)]; if (x) { ok += x[0]; n += x[0] + x[1]; } }); return { c, n, r: n ? ok / n : 1 }; }).filter(x => x.n >= 5 && x.r < .75).sort((a, b) => a.r - b.r).slice(0, 5);
  A.setPage(`<h1>Progressi</h1>
    <div class="exgrid"><div>
      <h2 style="margin-top:12px">Capitolo per capitolo</h2>
      <div class="scroll"><table class="mtab nums"><thead><tr><th>Capitolo</th><th>Argomenti</th><th>Quiz</th><th>Aperte</th><th>Pronto</th></tr></thead><tbody>${D.chapters.map(c => { const s = stato(c); return `<tr><td><a href="#cap-${c.n}" title="${strip(c.title)}">${c.label}</a></td><td>${s.ns}/${s.S}</td><td>${pct(s.pq)}</td><td>${s.no}/${s.O}</td><td><b>${pct(s.tot)}</b></td></tr>`; }).join('')}</tbody></table></div>
      <h2>Da rinforzare</h2>${deboli.length ? `<ul>${deboli.map(x => `<li><a href="#cap-${x.c.n}">${x.c.label} · ${x.c.title}</a>: ${pct(x.r)} di risposte giuste su ${x.n}</li>`).join('')}</ul>` : '<p class="muted">Ancora pochi dati, oppure nessun punto debole nei quiz.</p>'}
    </div><aside class="side">
      <div class="panel"><h3>Ultime tre settimane</h3><div class="giorni" role="img" aria-label="Attività per giorno">${gg.map(x => `<i style="height:${Math.max(3, tot(x) / mx * 64)}px" class="${tot(x) ? 'si' : ''}" data-tip="${giorno(x).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}<br>${plural(att(x).s || 0, 'argomento', 'argomenti')}, ${att(x).c || 0} carte, ${att(x).q || 0} quiz, ${att(x).e || 0} esercizi"></i>`).join('')}</div>
        <p style="margin:10px 0 0">${serie ? `<b>${plural(serie, 'giorno', 'giorni')}</b> di studio di fila` : 'Oggi non hai ancora iniziato'}</p></div>
      <div class="panel"><h3>Usalo su computer e telefono</h3><p>I progressi restano in questo browser. Per portarli su un altro dispositivo (o per sicurezza) scarica la copia qui e caricala di là.</p>
        <div class="btns"><button class="btn" id="exp">Scarica la copia</button><label class="btn" tabindex="0">Carica una copia<input type="file" id="imp" accept=".json,application/json" hidden></label></div><p id="msg" class="muted" style="margin:10px 0 0" aria-live="polite"></p></div>
      <div class="panel"><h3>Ricominciare</h3><p>Cancella tutti i progressi salvati qui. Gli appunti del sito non cambiano.</p><button class="btn" id="reset">Azzera i progressi</button></div>
    </aside></div>`, 'Progressi');
  $('#exp').addEventListener('click', () => {
    const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('esa:')) o[k] = localStorage.getItem(k); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ esa: 1, quando: new Date().toISOString(), dati: o })], { type: 'application/json' }));
    a.download = `progressi-economia-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    $('#msg').textContent = 'Copia scaricata.';
  });
  $('#imp').addEventListener('change', async e => {
    try {
      const j = JSON.parse(await e.target.files[0].text());
      if (j.esa !== 1 || typeof j.dati !== 'object') throw 0;
      const voci = Object.entries(j.dati).filter(([k, v]) => k.startsWith('esa:') && typeof v === 'string');
      voci.forEach(([, v]) => JSON.parse(v));
      voci.forEach(([k, v]) => localStorage.setItem(k, v));
      progressi(); $('#msg').textContent = 'Copia caricata: progressi aggiornati.';
    } catch (x) { $('#msg').textContent = 'Questo file non è una copia dei progressi del sito: non ho cambiato nulla.'; }
  });
  $('#reset').addEventListener('click', e => { if (!e.target.dataset.ok) { e.target.dataset.ok = 1; e.target.textContent = 'Sicuro? Premi ancora: non si può annullare'; return; } const tema = store.get('theme', null); Object.keys(localStorage).filter(k => k.startsWith('esa:')).forEach(k => localStorage.removeItem(k)); if (tema) store.set('theme', tema); store.set('moduli6', true); store.set('rate2', true); progressi(); });
}

/* ================================================================ foglio dell'ultimo giorno */
const LAMPO = [['Competenza', 'ricavi quando consegno, costi nell\'anno dei ricavi che hanno prodotto; incassi e pagamenti non contano.'], ['Prudenza', 'perdite probabili subito, guadagni solo se certi.'], ['Entità', 'la contabilità è dell\'impresa, non dei soci.'], ['Duplice aspetto', 'ogni operazione muove due voci: attività = passività + capitale netto.'],
  ['Costo del venduto / costi di periodo', 'il primo segue il prodotto e aspetta la vendita, i secondi vanno subito nel conto economico.'], ['Periodico / perpetuo', 'per differenza a fine anno / a ogni vendita. Solo il perpetuo fa vedere furti e perdite.'],
  ['LIFO / FIFO', 'prezzi in salita: LIFO → costo del venduto alto, utile e imposte bassi. Prezzi in calo: il contrario, conviene il FIFO.'], ['Ammortamento', 'distribuisce il costo, non valuta il bene e non crea cassa. Terreni esclusi.'],
  ['Commesse', 'percentuale di completamento: ricavi in base all\'avanzamento. Contratto completato: tutto alla fine.'], ['Criterio finanziario / funzionale', 'per scadenze, misura la liquidità / operativo contro finanziario, dà il capitale investito.'],
  ['Leva', 'se ROCE > i(1 − t) il debito fa salire il ROE, ma anche il rischio.'], ['Chiusura', 'assestamento → bilancio di verifica → costi e ricavi in profitti e perdite → utile nelle riserve.'],
  ['Conto economico', 'costo del venduto = funzioni; margine di contribuzione = fissi e variabili; valore aggiunto = natura.'], ['Costi anticipati / sospesi', 'già pagati, non ancora consumati (attività) / già consumati, non ancora pagati (passività).']];
function ultimo() {
  A.navOn('esame');
  const F = i => D.formulario.find(g => g.g.startsWith(i)), tab = g => `<h2>${g.g}</h2><div class="scroll"><table class="ftab duec">${g.rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table></div>`;
  A.setPage(`<div class="crumb"><a href="#esame">Esame</a> › Ultimo giorno</div><h1 style="margin-top:6px">Foglio dell'ultimo giorno</h1>
    <p class="lead noprint">Solo quello che serve la sera prima. <button class="btn" onclick="print()">Stampa o salva in PDF</button></p>
    <h2>La catena per lavorare a ritroso</h2><div class="scroll">${D.esame.metodo[2].html}</div>
    <h2>La teoria in una riga</h2><div class="lampo">${LAMPO.map(([a, b]) => `<p><b>${a}</b>: ${b}</p>`).join('')}</div>
    <h2>Le scritture che escono sempre</h2><div class="scroll">${D.esame.metodo[5].html}</div>
    ${tab(F('Stato patrimoniale riclassificato'))}${tab(F('Scritture, rimanenze'))}
    <h2>La strategia in una riga</h2><div class="lampo">${[['SWOT', 'interno: forze e debolezze; esterno: opportunità e minacce.'], ['Catena del valore', '5 primarie (logistica in entrata, produzione, logistica in uscita, marketing e vendite, servizi) e 4 di supporto (infrastruttura, risorse umane, tecnologia, approvvigionamenti).'], ['Cinque forze', 'rivalità, nuovi entranti, sostituti, fornitori, clienti.'], ['Gruppi strategici', 'imprese dello stesso settore con scelte simili: i concorrenti diretti.'], ['Strategie competitive', 'costo, differenziazione, focalizzazione; chi non sceglie resta a metà.'], ['Alleanze', 'tattiche: obiettivo preciso e breve; strategiche: licensing, franchising, consorzi, joint venture.'], ['Integrazione', 'fare in casa se (prezzo + Ct) − (costo di produzione + Ca) > costo per integrarsi.'], ['Diversificazione', 'correlata (sinergie) o conglomerale.'], ['Estero', 'esportazioni → accordi → investimenti diretti.'], ['Performance', 'Balanced Scorecard: crescita → processi → clienti → risultati. EVA = NOPAT − WACC × CI.']].map(([a, b]) => `<p><b>${a}</b>: ${b}</p>`).join('')}</div>
    <h2>Come scrivere le risposte</h2><div class="scroll">${D.esame.metodo[8].html}</div>`, 'Ultimo giorno');
}
function altro() {
  A.navOn('altro');
  A.setPage(`<h1>Altro</h1><div class="cards">${[['formulario', 'Formulario', 'Indici ed equazioni, con ricerca'], ['mappa', 'Mappa e programma', 'Il percorso e il programma ufficiale punto per punto'], ['progressi', 'Progressi', 'Punti deboli, voti, copia per un altro dispositivo'], ['ultimogiorno', 'Foglio dell\'ultimo giorno', 'Da stampare la sera prima'], ['errori', 'Errori tipici', 'Tutte le trappole in una pagina']].map(([h, t, d]) => `<a class="acard" href="#${h}"><b>${t}</b><span>${d}</span></a>`).join('')}</div>`, 'Altro');
}

/* ================================================================ ricerca in tutto il sito */
const norma = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let indice, trova = null;
function creaIndice() {
  if (indice) return indice;
  indice = [];
  const put = (g, t, testo, h, k = 1) => { const x = strip(testo); indice.push({ g, t, x, z: norma(t + ' ' + x), zt: norma(t), h, k }); };
  for (const c of D.chapters) {
    for (const s of c.sections) { put('Appunti', `${s.code} · ${s.title}`, s.intro, `#cap-${c.n}@${s.code}`, 3); for (const m of s.html.matchAll(/<div class="box ([a-z]+)">([\s\S]*?)<\/div>/g)) put('Appunti', `${s.code} · ${s.title}`, m[2], `#cap-${c.n}@${s.code}`, m[1] === 'def' ? 2 : 1); }
    c.open.forEach(o => put('Domande aperte', strip(o.q).replace(/^Esame/, ''), o.r, `#cap-${c.n}-aperte`));
    c.ex.forEach(o => put('Esercizi', strip(o.t), o.text, `#cap-${c.n}-esercizi`));
    c.quiz.forEach(o => put('Quiz', strip(o.q), o.e, `#cap-${c.n}-quiz`, .5));
  }
  D.formulario.forEach(g => g.rows.forEach(r => put('Formulario', strip(r[0]), r[1].replace(/<\/span><span>/g, ' / '), '#formulario', 2)));
  D.esame.prove.forEach(p => p.items.forEach(i => put('Prove passate', `${p.data} · ${strip(i.t)}`, i.text || '', '#esame-prove')));
  D.esame.metodo.forEach(m => put('Metodo', m.t, m.html, '#esame-metodo', 1.5));
  return indice;
}
const dlg = document.createElement('dialog');
dlg.className = 'cerca'; dlg.setAttribute('aria-label', 'Cerca nel sito');
dlg.innerHTML = '<form method="dialog"><input type="search" placeholder="Cerca: leva, fondo svalutazione, Porter…" aria-label="Cerca" autocomplete="off"><button class="btn" value="x">Chiudi</button></form><div class="cris"></div>';
document.body.appendChild(dlg);
const inp = dlg.querySelector('input'), ris = dlg.querySelector('.cris');
function cerca() {
  const w = norma(inp.value).split(/\s+/).filter(x => x.length > 1);
  if (!w.length) { ris.innerHTML = '<p class="muted">Cerca in appunti, formule, domande, esercizi e prove passate.</p>'; return; }
  const parola = w.map(x => new RegExp('(^|[^a-z0-9])' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  const r = creaIndice().filter(i => w.every(x => i.z.includes(x))).map(i => ({ i, p: i.k + parola.reduce((s, re) => s + (re.test(i.zt) ? 3 : 0) + (re.test(i.z) ? 1.5 : 0), 0) + Math.max(0, 1 - i.x.length / 600) + (w.every(x => norma(i.x).includes(x)) ? 2.5 : 0) })).sort((a, b) => b.p - a.p);
  const seg = t => { let o = t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); const z = norma(t); if (z.length !== t.length) return o; const m = []; w.forEach(x => { let k = -1; while ((k = z.indexOf(x, k + 1)) >= 0) m.push([k, k + x.length]); }); m.sort((a, b) => a[0] - b[0]); let s = '', p = 0; m.forEach(([a, b]) => { if (a < p) return; s += t.slice(p, a).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '<mark>' + t.slice(a, b) + '</mark>'; p = b; }); return s + t.slice(p).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  const brano = x => { const k = Math.max(0, norma(x).indexOf(w[0]) - 50); return (k ? '…' : '') + x.slice(k, k + 170) + (x.length > k + 170 ? '…' : ''); };
  const gr = {}; r.forEach(({ i }) => { (gr[i.g] = gr[i.g] || []).push(i); });
  const max2 = l => { const v = {}; return l.filter(i => (v[i.t] = (v[i.t] || 0) + 1) <= 2); };
  ris.innerHTML = r.length ? ['Appunti', 'Formulario', 'Metodo', 'Domande aperte', 'Prove passate', 'Esercizi', 'Quiz'].filter(g => gr[g]).map(g => [g, gr[g]]).map(([g, l]) => `<h3>${g} <small>${l.length}</small></h3>${max2(l).slice(0, g === 'Appunti' ? 7 : 4).map(i => `<a href="${i.h}" data-x="${indice.indexOf(i)}"><b>${seg(i.t)}</b><span>${seg(brano(i.x))}</span></a>`).join('')}`).join('') : '<p class="muted">Nessun risultato. Prova con una parola sola.</p>';
}
const apri = () => { if (!dlg.open) { dlg.showModal(); inp.select(); cerca(); } };
inp.addEventListener('input', cerca);
inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const a = ris.querySelector('a'); if (a) a.click(); } });
dlg.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();
  const a = e.target.closest('a'); if (!a) return;
  trova = indice[a.dataset.x]; dlg.close();
  if (location.hash === a.getAttribute('href')) { e.preventDefault(); A.route(); }
});
document.querySelectorAll('[data-cerca]').forEach(b => b.addEventListener('click', apri));
document.addEventListener('keydown', e => { if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) { e.preventDefault(); apri(); } });
// dopo la navigazione porta al punto trovato e lo evidenzia
A.dopo = () => {
  if (!trova) return;
  const t = trova; trova = null;
  const cand = $$('.box,.sec-intro,.qa,.ftab tr,.secblock[id^="m-"]').filter(x => { const y = strip(x.innerHTML); return t.g === 'Appunti' ? y === t.x : t.g === 'Metodo' ? y.includes(t.t) : y.includes(t.g === 'Prove passate' ? t.t.split(' · ').slice(1).join(' · ') : t.t); });
  const el = cand[0]; if (!el) return;
  el.scrollIntoView({ block: 'center' }); el.classList.add('trovato'); setTimeout(() => el.classList.remove('trovato'), 3500);
};

/* ================================================================ avvio */
A.rotte.push([/^home$/, home], [/^ripasso$/, paginaRipasso], [/^allenati$/, allenati], [/^scritture$/, palestra], [/^sbagliate$/, paginaSbagliate], [/^errori$/, errori], [/^progressi$/, progressi], [/^ultimogiorno$/, ultimo], [/^altro$/, altro], [/^(?:laboratorio|lab)(?:-([a-z]+))?$/, m => { A.navOn('allenati'); window.LAB(m[1] || 'leva'); }]);
A.studio = { carte, mazzo, stato, piano, sbagliate, creaIndice };
addEventListener('hashchange', A.route);
// un link alla pagina in cui sono già la fa ripartire (per esempio «Ripasso» alla fine del ripasso)
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && !e.defaultPrevented && !e.ctrlKey && !e.metaKey && a.getAttribute('href') === location.hash) { e.preventDefault(); A.route(); } });
A.route();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
