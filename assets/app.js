/* Economia e Strategia Aziendale · app di studio (riassunti, quiz, domande aperte, esercizi, prove d'esame).
   Nessuna dipendenza: i contenuti sono in assets/data.js (window.ESA), generato da build/build.py. */
{
const D = window.ESA;
const app = document.getElementById('app');
const LETTERS = 'ABCDEF';
let active = null; // quiz in corso, per la tastiera
let tick = null;   // cronometro della prova casuale

const store = {
  get(k, d) { try { const v = localStorage.getItem('esa:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('esa:' + k, JSON.stringify(v)); } catch (e) { /* senza memoria locale si continua lo stesso */ } }
};
// Dicembre 2026: la seconda parte segue il corso da 6 CFU (lezioni 1, 2, 3, 6, 8).
// Tolti i vecchi S5 e S6 (lezioni 4 e 5) e la lezione 7; S7 diventa S5 e S8 diventa S6.
const OLD = { S7: 'S5', S8: 'S6' };
(function () {
  if (store.get('moduli6', false)) return;
  const b = store.get('best', null);
  if (b) {
    const n = {};
    for (const [k, v] of Object.entries(b)) {
      if (k === 'cap-S5' || k === 'cap-S6') continue;
      const m = k.match(/^cap-(S[78])$/);
      n[m ? 'cap-' + OLD[m[1]] : k] = v;
    }
    store.set('best', n);
  }
  store.set('moduli6', true);
})();
const pct = x => Math.round(x * 100) + '%';
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const chap = n => D.chapters.find(c => String(c.n) === String(n));
const part = p => D.chapters.filter(c => (c.part || 1) === p);
const chLabel = n => { const c = chap(n); return c ? c.label : 'Cap. ' + n; };
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

function setPage(html, title) {
  active = null;
  if (tick) { clearInterval(tick); tick = null; }
  if (cdTick) { clearInterval(cdTick); cdTick = null; }
  app.innerHTML = html;
  document.title = title ? title + ' · Economia e Strategia Aziendale' : 'Economia e Strategia Aziendale';
  window.scrollTo(0, 0);
}

function navOn(key) {
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === key));
}

/* ---------- tema chiaro / scuro ---------- */
const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
const themeBtn = document.getElementById('theme');
const darkNow = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
function paintTheme() {
  if (!themeBtn) return;
  const d = darkNow();
  themeBtn.innerHTML = d ? SUN : MOON;
  themeBtn.title = themeBtn.ariaLabel = d ? 'Passa al tema chiaro (giorno)' : 'Passa al tema scuro (notte)';
}
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const t = darkNow() ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    store.set('theme', t);
    paintTheme();
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintTheme);
  paintTheme();
}

/* ---------- conto alla rovescia per l'appello ---------- */
const APPELLI = [['2027-01-28', '28 gennaio 2027'], ['2027-02-11', '11 febbraio 2027']];
let cdTick = null;
const appello = () => { const d = store.get('appello', APPELLI[0][0]); return APPELLI.some(a => a[0] === d) ? d : APPELLI[0][0]; };
function cdTarget() {
  const [Y, M, G] = appello().split('-').map(Number);
  const [h, m] = String(store.get('appelloOra', '09:00')).split(':').map(Number);
  return new Date(Y, M - 1, G, h || 0, m || 0);
}
function countdownPanel() {
  const d = appello();
  return `<div class="panel cdp" id="cdp">
    <h3>Conto alla rovescia all'esame</h3>
    <div class="seg cdsel" role="group" aria-label="Data dell'appello">${APPELLI.map(([k, t]) => `<button type="button" data-d="${k}" class="${k === d ? 'on' : ''}" aria-pressed="${k === d}">${t}</button>`).join('')}</div>
    <div class="cd" id="cdval"></div>
    <label class="cdora">Ora di inizio <input type="time" id="cdora" value="${store.get('appelloOra', '09:00')}"></label>
    <p class="muted cdplan" id="cdplan"></p>
  </div>`;
}
function startCountdown() {
  const box = document.getElementById('cdp');
  if (!box) return;
  const val = box.querySelector('#cdval'), plan = box.querySelector('#cdplan');
  const draw = () => {
    const ms = cdTarget() - Date.now();
    if (ms <= 0) { val.innerHTML = '<p class="cdend">L\'appello scelto è oggi o è già passato: se ti presenti all\'altro, selezionalo qui sopra.</p>'; return; }
    const s = Math.floor(ms / 1000), g = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    val.innerHTML = [[g, g === 1 ? 'giorno' : 'giorni'], [h, 'ore'], [m, 'minuti'], [sec, 'secondi']].map(([n, l], i) => `<div><b>${i ? String(n).padStart(2, '0') : n}</b><span>${l}</span></div>`).join('');
  };
  const drawPlan = () => {
    const g = Math.floor((cdTarget() - Date.now()) / 86400000), nCap = D.chapters.length, studio = g - 7;
    if (g < 0) { plan.innerHTML = ''; return; }
    plan.innerHTML = studio >= nCap
      ? `Se tieni l'ultima settimana per le <a href="#esame-prove">prove passate</a> e il <a href="#esame-genera">generatore</a>, hai ${studio} giorni per ${nCap} capitoli: circa <b>${(studio / nCap).toFixed(1).replace('.', ',')} giorni a capitolo</b>.`
      : g > 7 ? `Meno di un giorno a capitolo: parti da <a href="#esame">che cosa esce più spesso</a>, dal formulario e dal generatore, poi ripassa gli appunti dei capitoli più chiesti.`
        : `Ultima settimana: rifai le <a href="#esame-prove">prove passate</a> a tempo e allenati con il <a href="#esame-genera">generatore</a>.`;
  };
  box.querySelector('.cdsel').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    store.set('appello', b.dataset.d);
    box.querySelectorAll('.cdsel button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    draw(); drawPlan();
  });
  box.querySelector('#cdora').addEventListener('change', e => { if (e.target.value) { store.set('appelloOra', e.target.value); draw(); drawPlan(); } });
  draw(); drawPlan();
  cdTick = setInterval(draw, 1000);
}

/* ---------- home: il registro dei capitoli ---------- */
function home() {
  navOn('home');
  const best = store.get('best', {});
  const row = c => {
    const b = best['cap-' + c.n];
    const src = c.book;
    return `<div class="lrow">
      <div class="lrow-n">${c.n}</div>
      <div class="lrow-t"><a href="#cap-${c.n}">${c.title}</a>
        <div class="lrow-meta">${src} · ${plural(c.sections.length, 'schema', 'schemi')} · ${c.quiz.length} domande · ${c.open.length} aperte · ${plural(c.ex.length, 'esercizio', 'esercizi')}</div>
        <div class="lrow-links"><a href="#cap-${c.n}">Appunti</a><a href="#cap-${c.n}-quiz">Quiz</a><a href="#cap-${c.n}-aperte">Domande aperte</a>${c.ex.length ? `<a href="#cap-${c.n}-esercizi">Esercizi</a>` : ''}</div>
      </div>
      <div class="score">${b == null ? 'quiz da fare' : `<b>${pct(b)}</b>miglior quiz`}<div class="bar"><i style="width:${b == null ? 0 : Math.round(b * 100)}%"></i></div></div>
    </div>`;
  };
  const p1 = part(1), p2 = part(2), all = D.chapters;
  const tried = all.filter(c => best['cap-' + c.n] != null);
  const avg = tried.length ? tried.reduce((s, c) => s + best['cap-' + c.n], 0) / tried.length : 0;
  const nQ = all.reduce((s, c) => s + c.quiz.length, 0);
  const sim = store.get('sim', null);
  const E = D.esame;
  setPage(`
    <h1>Ripasso per l'esame</h1>
    <p class="lead">Tutto il programma in un posto: per ogni capitolo gli appunti a schemi, scritti in modo semplice, un quiz con la spiegazione di ogni risposta, le domande aperte con la risposta da esame e gli esercizi svolti. Nella pagina <a href="#esame">Esame</a> trovi le ${E.prove.length} prove passate risolte, il metodo per gli esercizi e la teoria che esce più spesso.</p>
    <div class="home">
      <div class="ledgers">
        <section class="ledger" aria-label="Prima parte: il bilancio">
          <div class="ledger-part">Parte prima · <b>Il bilancio</b> <span>Anthony, Hawkins, Macrì, Merchant, <i>Il Bilancio</i></span></div>
          <div class="ledger-head"><span>Cap.</span><span>Argomento</span><span style="text-align:right">Quiz</span></div>
          ${p1.map(row).join('')}
        </section>
        <section class="ledger" aria-label="Seconda parte: la gestione strategica">
          <div class="ledger-part">Parte seconda · <b>La gestione strategica</b> <span>Caroli, <i>Economia e gestione sostenibile delle imprese</i>, e slide delle lezioni 1, 2, 3, 6 e 8 (corso da 6 CFU)</span></div>
          <div class="ledger-head"><span>Mod.</span><span>Argomento</span><span style="text-align:right">Quiz</span></div>
          ${p2.map(row).join('')}
        </section>
      </div>
      <aside class="side">
        ${countdownPanel()}
        <div class="panel accent">
          <h3>Preparazione all'esame</h3>
          <p>Le ${E.prove.length} prove dal 2021 al 2026 svolte passo per passo, il metodo per ogni tipo di esercizio, le ${E.teoria.length} domande di teoria più frequenti e una prova casuale da fare a tempo, più un generatore di esercizi con numeri sempre nuovi.</p>
          <div class="btns"><a class="btn solid" href="#esame">Vai all'esame</a><a class="btn" href="#esame-prova">Prova casuale</a><a class="btn" href="#esame-genera">Generatore</a></div>
        </div>
        <div class="panel">
          <h3>Simulazione a quiz</h3>
          <p>Domande a risposta multipla pescate a rotazione da tutti i capitoli della parte che scegli, con il punteggio per capitolo alla fine.</p>
          ${sim ? `<p class="muted">Ultima simulazione: <b>${sim.ok}/${sim.n}</b> (${pct(sim.ok / sim.n)})</p>` : ''}
          <a class="btn" href="#simulazione">Inizia una simulazione</a>
        </div>
        <div class="panel">
          <h3>I tuoi progressi</h3>
          <div class="stat"><div><b>${tried.length}/${all.length}</b>capitoli con il quiz fatto</div><div><b>${tried.length ? pct(avg) : '–'}</b>media dei migliori</div><div><b>${nQ}</b>domande a quiz</div></div>
          <p class="muted" style="font-size:14px;margin:0">I punteggi restano salvati solo in questo browser.</p>
        </div>
        <div class="panel">
          <h3>Come si leggono gli schemi</h3>
          <div class="legend" style="margin:0">${legend()}</div>
        </div>
      </aside>
    </div>`);
  startCountdown();
}

function legend() {
  return [['sec', 'Argomento'], ['key', 'Concetto chiave'], ['def', 'Definizione'], ['form', 'Formula o scrittura (dare e avere)'], ['ex', 'Esempio'], ['warn', 'Errore tipico']]
    .map(([c, t]) => `<span class="box ${c}">${t}</span>`).join('');
}

/* ---------- pagina del capitolo ---------- */
function chapter(n, tab) {
  const c = chap(n);
  if (!c) return home();
  navOn('home');
  const i = D.chapters.indexOf(c), prev = D.chapters[i - 1], next = D.chapters[i + 1];
  const tabs = [['riassunto', 'Appunti', c.sections.length], ['quiz', 'Quiz', c.quiz.length], ['aperte', 'Domande aperte', c.open.length], ['esercizi', 'Esercizi', c.ex.length]];
  const href = t => `#cap-${n}${t === 'riassunto' ? '' : '-' + t}`;
  const tabName = tabs.find(t => t[0] === tab)[1];
  const p2 = c.part === 2;
  setPage(`
    <div class="crumb"><a href="#home">Capitoli</a> › ${p2 ? 'Parte seconda · La gestione strategica · ' + c.book : 'Parte prima · Il bilancio · capitolo ' + n + ' · ' + c.book}</div>
    <div class="ch-head">
      <h1>${c.n}. ${c.title}</h1>
      <div class="inbrief"><b>${p2 ? 'Il modulo' : 'Il capitolo'} in breve.</b> ${c.intro}</div>
    </div>
    <nav class="tabs" aria-label="Contenuti del capitolo">${tabs.map(([k, t, k2]) => `<a class="tab${k === tab ? ' on' : ''}" href="${href(k)}">${t}<small>${k2}</small></a>`).join('')}</nav>
    <div id="pane"></div>
    <div class="pager">
      ${prev ? `<a class="btn" href="#cap-${prev.n}${tab === 'riassunto' ? '' : '-' + tab}">← ${prev.label}</a>` : '<span></span>'}
      ${next ? `<a class="btn" href="#cap-${next.n}${tab === 'riassunto' ? '' : '-' + tab}">${next.label} →</a>` : '<span></span>'}
    </div>`, `${c.label} · ${tabName}`);
  const pane = document.getElementById('pane');
  if (tab === 'riassunto') summary(c, pane);
  else if (tab === 'quiz') quiz(pane, c.quiz.map(q => Object.assign({ ch: c.n }, q)), { key: 'cap-' + n, title: `Quiz · ${c.label}`, back: `#cap-${n}` });
  else if (tab === 'aperte') openQs(c, pane);
  else exercises(c, pane);
}

function summary(c, pane) {
  pane.innerHTML = `
    <div class="legend">${legend()}</div>
    <div class="scroll" style="display:flex;gap:6px;margin:-8px 0 24px">${c.sections.map(s => `<button class="btn" data-go="s-${s.code}" style="min-height:36px;padding:4px 10px;flex:none">${s.code}</button>`).join('')}</div>
    ${c.sections.map(s => `
      <section class="secblock" id="s-${s.code}">
        <div class="sec-h"><h2><span class="code">${s.code}</span>${s.title}</h2><span class="book">${c.part === 2 || !/^\d/.test(s.book) ? s.book : 'pp. ' + s.book}</span></div>
        <p class="sec-intro">${s.intro}</p>
        <div class="scroll">${s.html}</div>
      </section>`).join('')}`;
  pane.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.go).scrollIntoView({ behavior: 'smooth' })));
}

function openQs(c, pane) {
  const self = store.get('self', {});
  const count = () => {
    const v = c.open.map((_, i) => self[c.n + '-' + i]);
    return `La sai: <b>${v.filter(x => x === 'y').length}</b> · da ripassare: <b>${v.filter(x => x === 'n').length}</b> · su ${c.open.length}`;
  };
  pane.innerHTML = `
    <p class="lead" style="font-size:16px">Prova a rispondere a voce o per iscritto, poi apri la risposta modello: è breve, come va scritta all'esame. Segna se la sapevi.</p>
    <p class="muted" id="selfcount">${count()}</p>
    <div class="list">${c.open.map((q, i) => {
      const v = self[c.n + '-' + i];
      return `<article class="qa"><h3><span class="num">${i + 1}.</span>${q.q}</h3>
        <details><summary>Mostra la risposta</summary><div class="ans">${q.r}</div></details>
        <div class="self" data-k="${c.n}-${i}"><button class="y${v === 'y' ? ' on' : ''}" data-v="y">La so</button><button class="n${v === 'n' ? ' on' : ''}" data-v="n">Da ripassare</button></div>
      </article>`;
    }).join('')}</div>`;
  pane.querySelectorAll('.self').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = g.dataset.k, v = b.dataset.v;
    self[k] = self[k] === v ? undefined : v;
    store.set('self', self);
    g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === self[k]));
    document.getElementById('selfcount').innerHTML = count();
  }));
}

function exercises(c, pane) {
  pane.innerHTML = `
    <p class="lead" style="font-size:16px">Esercizi sul modello degli esempi degli appunti e delle prove d'esame. Risolvili su carta, poi confronta con la soluzione passo per passo.</p>
    ${c.ex.length ? '' : '<p class="muted">Per questo modulo non ci sono esercizi numerici: allenati con le domande aperte.</p>'}
    <div class="list">${c.ex.map((x, i) => `<article class="qa"><h3><span class="num">${i + 1}.</span>${x.t}</h3>
      <div class="text">${x.text}</div>
      <details><summary>Mostra la soluzione</summary><div class="sol">${x.sol}</div></details></article>`).join('')}</div>`;
}

/* ---------- motore del quiz ---------- */
function quiz(box, questions, opt) {
  const st = { qs: shuffle(questions).map(q => Object.assign({}, q, { order: shuffle(q.o.map((_, i) => i)) })), i: 0, ans: [] };
  const okCount = () => st.ans.filter(a => a.ok).length;

  function show() {
    if (st.i >= st.qs.length) return finish();
    const q = st.qs[st.i], N = st.qs.length;
    box.innerHTML = `<div class="qwrap">
      <div class="qtop"><span>Domanda ${st.i + 1} di ${N}</span><span>${okCount()} giuste finora</span></div>
      <div class="qprog"><i style="width:${(st.i / N) * 100}%"></i></div>
      <div class="card">
        ${opt.mixed ? `<span class="qtag">${chLabel(q.ch)}</span>` : ''}
        <p class="qtext">${q.q}</p>
        <div class="opts">${q.order.map((oi, k) => `<button class="opt" data-o="${oi}"><span class="k">${LETTERS[k]}</span><span>${q.o[oi]}</span></button>`).join('')}</div>
        <div id="fb"></div>
        <div class="qnav"><span class="hint">Da tastiera: lettere A–${LETTERS[q.o.length - 1]} per rispondere, Invio per andare avanti</span><button class="btn solid" id="next" hidden>${st.i + 1 < N ? 'Avanti' : 'Vedi il risultato'}</button></div>
      </div></div>`;
    box.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => answer(+b.dataset.o)));
    box.querySelector('#next').addEventListener('click', () => { st.i++; show(); box.scrollIntoView({ block: 'start' }); });
  }

  function answer(o) {
    const q = st.qs[st.i];
    if (st.ans.length > st.i) return;
    const ok = o === q.a;
    st.ans.push({ ok, o });
    box.querySelectorAll('.opt').forEach(b => {
      b.disabled = true;
      const v = +b.dataset.o;
      if (v === q.a) b.classList.add('right');
      else if (v === o) b.classList.add('wrong');
    });
    const right = LETTERS[q.order.indexOf(q.a)];
    box.querySelector('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'ko'}"><strong>${ok ? 'Giusto.' : 'Sbagliato: la risposta corretta è la ' + right + '.'}</strong>${q.e}</div>`;
    const nx = box.querySelector('#next'); nx.hidden = false; nx.focus({ preventScroll: true });
  }

  function finish() {
    active = null;
    const N = st.qs.length, ok = okCount(), r = ok / N;
    if (opt.key) {
      const best = store.get('best', {});
      if (best[opt.key] == null || r > best[opt.key]) { best[opt.key] = r; store.set('best', best); }
    }
    if (opt.onFinish) opt.onFinish(ok, N);
    const msg = r >= 0.9 ? 'Ottimo: il capitolo è sotto controllo.' : r >= 0.7 ? 'Buono: ripassa le spiegazioni delle risposte sbagliate.' : r >= 0.5 ? 'Da consolidare: rileggi gli schemi degli argomenti sbagliati e rifai gli errori.' : 'Da ripassare: rileggi il riassunto prima di riprovare.';
    const wrong = st.qs.filter((q, i) => !st.ans[i].ok);
    let breakdown = '';
    if (opt.mixed) {
      const by = {};
      st.qs.forEach((q, i) => { by[q.ch] = by[q.ch] || [0, 0]; by[q.ch][1]++; if (st.ans[i].ok) by[q.ch][0]++; });
      breakdown = `<h2>Per capitolo</h2><div class="breakdown">${Object.keys(by).sort((a, b) => D.chapters.indexOf(chap(a)) - D.chapters.indexOf(chap(b))).map(k => {
        const [g, t] = by[k];
        return `<div><a href="#cap-${k}">${chLabel(k)}</a><div class="bar" style="margin:0"><i style="width:${(g / t) * 100}%;background:${g / t >= 0.6 ? 'var(--ok)' : 'var(--red)'}"></i></div><span>${g}/${t}</span></div>`;
      }).join('')}</div>`;
    }
    box.innerHTML = `<div class="qwrap result">
      <div class="card">
        <div class="big">${ok}/${N}</div>
        <p style="font-size:18px;margin:8px 0 4px"><b>${pct(r)}</b> di risposte giuste</p>
        <p class="muted" style="margin:0 0 16px">${msg}</p>
        <div class="btns">
          ${wrong.length ? '<button class="btn solid" id="redo">Rifai solo gli errori</button>' : ''}
          <button class="btn" id="again">Ricomincia da capo</button>
          ${opt.back ? `<a class="btn" href="${opt.back}">Torna al riassunto</a>` : ''}
        </div>
      </div>
      ${breakdown}
      ${wrong.length ? `<h2>Da rivedere</h2><div class="review">${wrong.map(q => {
        const a = st.ans[st.qs.indexOf(q)];
        return `<div class="item">${opt.mixed ? `<span class="qtag">${chLabel(q.ch)}</span>` : ''}<p><b>${q.q}</b></p>
          <p style="color:var(--red)">Hai risposto: ${q.o[a.o]}</p><p style="color:var(--ok)">Corretta: ${q.o[q.a]}</p><p class="muted">${q.e}</p></div>`;
      }).join('')}</div>` : '<p>Nessun errore.</p>'}
    </div>`;
    const redo = box.querySelector('#redo');
    if (redo) redo.addEventListener('click', () => quiz(box, wrong, Object.assign({}, opt, { key: null, onFinish: null })));
    box.querySelector('#again').addEventListener('click', () => quiz(box, questions, opt));
  }

  active = {
    key(e) {
      if (st.i >= st.qs.length) return;
      const k = e.key.toUpperCase(), q = st.qs[st.i];
      const idx = LETTERS.indexOf(k);
      if (idx >= 0 && idx < q.o.length && st.ans.length === st.i) { e.preventDefault(); answer(q.order[idx]); }
      else if (e.key === 'Enter' && st.ans.length > st.i && document.activeElement.id !== 'next') { e.preventDefault(); st.i++; show(); }
    }
  };
  show();
}

document.addEventListener('keydown', e => {
  if (!active || e.altKey || e.ctrlKey || e.metaKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
  active.key(e);
});

/* ---------- simulazione ---------- */
function simSetup() {
  navOn('simulazione');
  let n = 20, which = store.get('simpart', 1);
  setPage(`
    <h1>Simulazione a quiz</h1>
    <p class="lead">Domande pescate a rotazione da tutti i capitoli della parte scelta, così ogni capitolo è rappresentato. Alla fine trovi il punteggio per capitolo e la spiegazione di ogni errore. Per esercitarti sugli esercizi scritti usa la <a href="#esame-prova">prova casuale</a>.</p>
    <div class="setup panel">
      <div><b>Parte del programma</b><div class="seg" id="segp" style="margin-top:8px">${[[1, 'Il bilancio'], [2, 'La gestione strategica'], [0, 'Tutto']].map(([v, t]) => `<button data-p="${v}" class="${v === which ? 'on' : ''}">${t}</button>`).join('')}</div></div>
      <div><b>Numero di domande</b><div class="seg" id="seg" style="margin-top:8px">${[10, 20, 30, 45].map(v => `<button data-n="${v}" class="${v === n ? 'on' : ''}">${v}</button>`).join('')}</div></div>
      <div><button class="btn solid" id="go">Inizia</button></div>
    </div>
    <div id="simbox"></div>`, 'Simulazione');
  const seg = (id, attr, set) => document.getElementById(id).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    set(+b.dataset[attr]);
    document.querySelectorAll(`#${id} button`).forEach(x => x.classList.toggle('on', x === b));
  });
  seg('seg', 'n', v => { n = v; });
  seg('segp', 'p', v => { which = v; store.set('simpart', v); });
  document.getElementById('go').addEventListener('click', () => {
    const pools = D.chapters.filter(c => !which || (c.part || 1) === which).map(c => shuffle(c.quiz.map(q => Object.assign({ ch: c.n }, q))));
    const picked = [];
    for (let r = 0; picked.length < n && pools.some(p => p.length); r++) pools.forEach(p => { if (p.length && picked.length < n) picked.push(p.pop()); });
    document.querySelector('.setup').remove();
    document.querySelector('.lead').remove();
    quiz(document.getElementById('simbox'), picked, { mixed: true, title: 'Simulazione', onFinish: (ok, N) => store.set('sim', { ok, n: N }) });
  });
}

/* ---------- formulario e mappa ---------- */
function formulario() {
  navOn('formulario');
  setPage(`
    <h1>Formulario</h1>
    <p class="lead">Tutti gli indici e le equazioni degli schemi, con un esempio numerico e il capitolo di riferimento.</p>
    <input class="search" id="q" type="search" placeholder="Cerca un indice, es. ROE, rotazione, liquidità" aria-label="Cerca nel formulario">
    <div class="scroll"><table class="ftab"><thead><tr><th>Indice o equazione</th><th>Formula</th><th>Esempio</th><th>Cap.</th></tr></thead>
    ${D.formulario.map(g => `<tbody><tr class="grp"><th colspan="4">${g.g}</th></tr>${g.rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody>`).join('')}
    </table></div>`, 'Formulario');
  document.getElementById('q').addEventListener('input', e => {
    const s = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.ftab tbody').forEach(tb => {
      let any = false;
      tb.querySelectorAll('tr:not(.grp)').forEach(tr => { const hit = !s || tr.textContent.toLowerCase().includes(s); tr.hidden = !hit; any = any || hit; });
      tb.hidden = !any;
    });
  });
}

function programma() {
  const fatto = store.get('prog', {});
  const voci = D.programma.flatMap(p => p.gruppi.flatMap(g => g.voci));
  const n = () => voci.filter(v => fatto[v.id]).length;
  const html = `
    <h2 id="programma">Il programma ufficiale, punto per punto</h2>
    <p class="muted" style="margin-top:-6px">Ogni voce del programma del corso con gli argomenti degli appunti che la spiegano. Spunta quelle che hai studiato: la scelta resta salvata in questo browser.</p>
    <p class="prog-n"><b id="progn">${n()}</b> di ${voci.length} voci studiate</p>
    ${D.programma.map(p => `<h3>${p.parte}</h3>${p.gruppi.map(g => `
      <div class="prog-g"><div class="prog-gt">${g.g}</div>
      ${g.voci.map(v => `<label class="prog-v"><input type="checkbox" data-prog="${v.id}"${fatto[v.id] ? ' checked' : ''}><span class="prog-t">${v.t}</span><span class="prog-l">${v.v.map(([c, s]) => `<a href="#cap-${c}@${s}">${s}</a>`).join(' ')}</span></label>`).join('')}</div>`).join('')}`).join('')}`;
  const bind = root => root.querySelectorAll('[data-prog]').forEach(cb => cb.addEventListener('change', () => {
    const f = store.get('prog', {});
    if (cb.checked) f[cb.dataset.prog] = 1; else delete f[cb.dataset.prog];
    store.set('prog', f);
    fatto[cb.dataset.prog] = cb.checked;
    document.getElementById('progn').textContent = n();
  }));
  return { html, bind };
}

function mappa() {
  navOn('mappa');
  const pr = programma();
  setPage(`
    <h1>${D.map.title}</h1>
    <p class="lead">${D.map.intro} <a href="#mappa" data-prog-go>Vai al programma ufficiale punto per punto</a>.</p>
    ${D.map.html}
    ${pr.html}
    <h2>Vai a un capitolo</h2>
    <div class="btns">${D.chapters.map(c => `<a class="btn" href="#cap-${c.n}">${c.label}</a>`).join('')}</div>`, 'Mappa');
  pr.bind(app);
  app.querySelector('[data-prog-go]').addEventListener('click', e => { e.preventDefault(); document.getElementById('programma').scrollIntoView({ behavior: 'smooth' }); });
}

/* ---------- pagina dell'esame: come è fatto, metodo, prove passate, teoria, aula, prova casuale ---------- */
const ESAME_TABS = [['', 'Come è fatto'], ['metodo', 'Metodo'], ['prove', 'Prove passate'], ['teoria', 'Teoria'], ['aula', 'In aula'], ['prova', 'Prova casuale'], ['genera', 'Generatore']];
const thById = id => D.esame.teoria.find(t => t.id === id);
const tagChips = tags => tags.map(t => `<span class="tchip">${D.esame.tags[t] || ({ strategia: 'Strategia (seconda parte)' })[t] || t}</span>`).join('');

function usciteTeoria() {
  const u = {};
  D.esame.prove.forEach(p => p.items.forEach(it => { if (it.k === 'th') (u[it.ref] = u[it.ref] || []).push(p.data); }));
  return u;
}

function freq() {
  const E = D.esame, by = {};
  E.prove.forEach(p => {
    const seen = new Set();
    p.items.forEach(it => it.tags.forEach(t => seen.add(t)));
    seen.forEach(t => { by[t] = (by[t] || 0) + 1; });
  });
  return Object.keys(E.tags).filter(t => by[t]).sort((a, b) => by[b] - by[a]).map(t => [t, by[t]]);
}

function esame(tab) {
  navOn('esame');
  const E = D.esame;
  const counts = { prove: E.prove.length, teoria: E.teoria.length, aula: E.aula.length, metodo: E.metodo.length, genera: window.ESAGEN ? window.ESAGEN.tipi.length : 0 };
  const name = ESAME_TABS.find(t => t[0] === tab)[1];
  setPage(`
    <div class="crumb"><a href="#home">Capitoli</a> › Esame</div>
    <h1 style="margin-top:6px">Preparazione all'esame</h1>
    <nav class="tabs" aria-label="Sezioni dell'esame">${ESAME_TABS.map(([k, t]) => `<a class="tab${k === tab ? ' on' : ''}" href="#esame${k ? '-' + k : ''}">${t}${counts[k] ? `<small>${counts[k]}</small>` : ''}</a>`).join('')}</nav>
    <div id="pane"></div>`, 'Esame · ' + name);
  const pane = document.getElementById('pane');
  ({ '': exIntro, metodo: exMetodo, prove: exProve, teoria: exTeoria, aula: exAula, prova: exProva, genera: exGenera })[tab](pane);
}

function exIntro(pane) {
  const E = D.esame, f = freq(), N = E.prove.length;
  const nEs = E.prove.reduce((s, p) => s + p.items.filter(i => i.k === 'es').length, 0);
  const nTh = E.prove.reduce((s, p) => s + p.items.filter(i => i.k === 'th').length, 0);
  pane.innerHTML = `
    <div class="exgrid">
      <div>
        <p class="lead">Le ${N} prove disponibili (${E.prove[0].data.replace(/^\d+ /, '')} – ${E.prove[N - 1].data.replace(/^\d+ /, '')}) hanno sempre la stessa forma: <b>4–6 domande</b> da svolgere per iscritto, in media ${(nEs / N).toFixed(1).replace('.', ',')} <b>esercizi numerici</b> e ${(nTh / N).toFixed(1).replace('.', ',')} <b>domande di teoria</b>. Gli esercizi partono quasi sempre da uno stato patrimoniale o da qualche indice e chiedono di lavorare a ritroso; la teoria chiede di spiegare un principio, una classificazione o un metodo.</p>
        <div class="callout"><b>Attenzione alla seconda parte.</b> In tutte le ${N} prove le domande riguardano solo il bilancio, ma il programma comprende anche la gestione strategica (SWOT, catena del valore, cinque forze, gruppi strategici, vantaggio competitivo, strategie competitive, alleanze e crescita). Studiala con i moduli <a href="#cap-S1">S1–S6</a> (corso da 6 CFU: lezioni 1, 2, 3, 6 e 8) e chiedi al docente se nella tua prova ci sarà una domanda di strategia.</div>
        <h2>Che cosa esce più spesso</h2>
        <p class="muted" style="margin-top:-6px">Numero di prove, su ${N}, in cui l'argomento compare almeno una volta. Tocca un argomento per vedere le domande.</p>
        <div class="freq">${f.map(([t, k]) => `<a href="#esame-prove" data-tag="${t}"><span>${E.tags[t]}</span><span class="bar"><i style="width:${(k / N) * 100}%"></i></span><b>${k}/${N}</b></a>`).join('')}</div>
      </div>
      <aside class="side">
        ${countdownPanel()}
        <div class="panel">
          <h3>Un piano in quattro passi</h3>
          <ol class="steps">
            <li><a href="#esame-metodo">Metodo</a>: le procedure per i ${E.metodo.length} tipi di esercizio, con le scritture che escono sempre.</li>
            <li><a href="#esame-prove">Prove passate</a>: rifai le ${N} prove senza guardare, poi confronta la soluzione.</li>
            <li><a href="#esame-teoria">Teoria</a>: le ${E.teoria.length} domande uscite, con la risposta modello; segna quelle che sai.</li>
            <li><a href="#esame-prova">Prova casuale</a>: una prova nuova mescolando domande vere, a tempo.</li>
          </ol>
          <p style="margin:10px 0 0">Per allenarti sui calcoli c'è il <a href="#esame-genera">generatore di esercizi</a>: numeri sempre nuovi, soluzione passo per passo e controllo delle risposte.</p>
        </div>
        <div class="panel">
          <h3>Convenzioni del docente</h3>
          <p style="margin:0">ROE = reddito netto / capitale netto · ROCE = (reddito netto + oneri finanziari × (1 − t)) / (debiti finanziari + capitale netto) · ROI = risultato operativo / capitale investito prima delle imposte · capitale investito = capitale circolante netto operativo + immobilizzazioni nette · capitale circolante netto operativo = attività correnti − debiti di regolamento (TFR compreso) · liquidità = attività correnti / passività correnti. Riepilogo nel <a href="#cap-11">capitolo 11, sezione 11E</a> e nel <a href="#formulario">formulario</a>.</p>
        </div>
      </aside>
    </div>`;
  pane.querySelectorAll('.freq a').forEach(a => a.addEventListener('click', () => store.set('etag', a.dataset.tag)));
  startCountdown();
}

function exMetodo(pane) {
  const E = D.esame;
  pane.innerHTML = `<p class="lead" style="font-size:16px">Le procedure da seguire per ogni tipo di esercizio, ricavate dalle prove passate e dalle esercitazioni in aula.</p>
    <div class="scroll" style="display:flex;gap:6px;margin:-4px 0 24px;flex-wrap:wrap">${E.metodo.map((m, i) => `<button class="btn" data-go="m-${i}" style="min-height:36px;padding:4px 10px;flex:none">${m.t}</button>`).join('')}</div>
    ${E.metodo.map((m, i) => `<section class="secblock" id="m-${i}"><div class="sec-h"><h2><span class="code">${i + 1}</span>${m.t}</h2></div><div class="scroll">${m.html}</div></section>`).join('')}`;
  pane.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.go).scrollIntoView({ behavior: 'smooth' })));
}

function itemHtml(it, num, src) {
  if (it.k === 'th') {
    const t = thById(it.ref);
    return `<article class="qa"><h3><span class="num">${num}.</span>${it.t}</h3>
      <div class="meta">Teoria · ${tagChips(it.tags)}</div>
      <details><summary>Mostra la risposta modello</summary><div class="ans">${t.r}<p class="muted" style="margin:10px 0 0;font-family:var(--sans);font-size:14px">Ripassa: <a href="#cap-${t.cap}">${chLabel(t.cap)}</a>${src ? ' · ' + src : ''}</p></div></details></article>`;
  }
  return `<article class="qa"><h3><span class="num">${num}.</span>${it.t}</h3>
    <div class="meta">Esercizio · ${tagChips(it.tags)}</div>
    <div class="text">${it.text}</div>
    <details><summary>Mostra la soluzione</summary><div class="sol">${it.sol}${src ? `<p class="muted" style="margin:10px 0 0;font-size:14px">${src}</p>` : ''}</div></details></article>`;
}

function exProve(pane) {
  const E = D.esame;
  let tag = store.get('etag', '');
  store.set('etag', '');
  const used = new Set(); E.prove.forEach(p => p.items.forEach(i => i.tags.forEach(t => used.add(t))));
  const draw = () => {
    const list = E.prove.map(p => {
      const its = p.items.map((it, i) => [it, i]).filter(([it]) => !tag || it.tags.includes(tag));
      if (!its.length) return '';
      return `<section class="exam"><h2>${p.data}</h2>${p.nota ? `<p class="muted" style="margin:-6px 0 10px;font-size:14px">${p.nota}</p>` : ''}
        <div class="list">${its.map(([it, i]) => itemHtml(it, i + 1)).join('')}</div></section>`;
    }).join('');
    pane.querySelector('#plist').innerHTML = list;
    pane.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.t === tag));
  };
  pane.innerHTML = `<p class="lead" style="font-size:16px">Le tracce sono riscritte con parole nostre, con gli stessi dati; ogni esercizio ha la soluzione passo per passo, ogni domanda di teoria la risposta modello. Quando il testo è ambiguo o i dati non quadrano, la soluzione lo dice e mostra le alternative.</p>
    <div class="chips" role="group" aria-label="Filtra per argomento"><button data-t="">Tutte</button>${Object.keys(E.tags).filter(t => used.has(t)).map(t => `<button data-t="${t}">${E.tags[t]}</button>`).join('')}</div>
    <div id="plist"></div>`;
  pane.querySelector('.chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tag = b.dataset.t; draw(); });
  draw();
}

function exTeoria(pane) {
  const E = D.esame, u = usciteTeoria(), self = store.get('eself', {});
  const T = E.teoria.slice().sort((a, b) => (u[b.id] || []).length - (u[a.id] || []).length);
  const count = () => `La sai: <b>${T.filter(t => self[t.id] === 'y').length}</b> · da ripassare: <b>${T.filter(t => self[t.id] === 'n').length}</b> · su ${T.length}`;
  pane.innerHTML = `<p class="lead" style="font-size:16px">Le domande di teoria uscite, dalla più frequente. La risposta modello è scritta come andrebbe scritta all'esame: definizione, come funziona, un esempio, le conseguenze.</p>
    <p class="muted" id="selfcount">${count()}</p>
    <div class="list">${T.map((t, i) => {
      const d = u[t.id] || [], v = self[t.id];
      return `<article class="qa"><h3><span class="num">${i + 1}.</span>${t.q}</h3>
        <div class="meta">${d.length ? `Uscita ${d.length === 1 ? 'una volta' : d.length + ' volte'}: ${d.join(', ')}` : 'Collegata agli esercizi'} · <a href="#cap-${t.cap}">${chLabel(t.cap)}</a></div>
        <details><summary>Mostra la risposta modello</summary><div class="ans">${t.r}</div></details>
        <div class="self" data-k="${t.id}"><button class="y${v === 'y' ? ' on' : ''}" data-v="y">La so</button><button class="n${v === 'n' ? ' on' : ''}" data-v="n">Da ripassare</button></div></article>`;
    }).join('')}</div>`;
  pane.querySelectorAll('.self').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = g.dataset.k, v = b.dataset.v;
    self[k] = self[k] === v ? undefined : v;
    store.set('eself', self);
    g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === self[k]));
    document.getElementById('selfcount').innerHTML = count();
  }));
}

function exAula(pane) {
  pane.innerHTML = `<p class="lead" style="font-size:16px">Gli esercizi svolti a lezione, riscritti e risolti per intero (dove il foglio della lezione era incompleto o conteneva un errore, la soluzione è corretta qui).</p>
    <div class="list">${D.esame.aula.map((it, i) => itemHtml(it, i + 1)).join('')}</div>`;
}

function exProva(pane) {
  const E = D.esame;
  const pool = [];
  E.prove.forEach(p => p.items.forEach(it => { if (it.k === 'es') pool.push([it, 'Dalla prova del ' + p.data]); }));
  E.aula.forEach(it => pool.push([it, 'Dalle esercitazioni in aula']));
  (E.extra || []).forEach(it => pool.push([it, it.src]));
  const slots = [['indici', 'sp'], ['scritture', 'crediti'], ['cespiti', 'rimanenze'], ['ce']];
  const make = () => {
    const used = new Set(), out = [];
    slots.forEach(s => {
      const c = shuffle(pool.filter(([it]) => !used.has(it) && it.tags.some(t => s.includes(t))));
      if (c.length) { used.add(c[0][0]); out.push(c[0]); }
    });
    const u = usciteTeoria();
    shuffle(E.teoria).slice(0, 2).forEach(t => out.push([{ k: 'th', ref: t.id, tags: t.tags, t: t.q }, u[t.id] ? 'Uscita il ' + u[t.id].join(', ') : '']));
    return out;
  };
  const draw = () => {
    if (tick) { clearInterval(tick); tick = null; }
    const items = make(), t0 = Date.now();
    pane.querySelector('#pbox').innerHTML = `<div class="ptop"><span><b>${items.length} domande</b> · tempo consigliato 90 minuti</span><span class="clock" id="clock">0:00</span></div>
      <div class="list">${items.map(([it, src], i) => itemHtml(it, i + 1, src)).join('')}</div>`;
    const clock = pane.querySelector('#clock');
    tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; clock.classList.toggle('late', s > 5400); }, 1000);
  };
  pane.innerHTML = `<p class="lead" style="font-size:16px">Una prova nuova ogni volta: un esercizio sugli indici o sullo stato patrimoniale, uno sulle scritture, uno su immobilizzazioni o rimanenze, uno sul conto economico e due domande di teoria, pescati dalle prove vere, dalle esercitazioni in aula e dagli esercizi dei capitoli. Scrivi le risposte su carta, poi apri le soluzioni.</p>
    <div class="btns" style="margin-bottom:18px"><button class="btn solid" id="gen">Genera un'altra prova</button></div>
    <div id="pbox"></div>`;
  pane.querySelector('#gen').addEventListener('click', draw);
  draw();
}

function exGenera(pane) {
  const G = window.ESAGEN;
  if (!G) { pane.innerHTML = '<p class="loading">Non trovo il generatore (assets/gen.js).</p>'; return; }
  let tipo = store.get('gtipo', '');
  if (tipo && !G.tipi.some(t => t.id === tipo)) tipo = '';
  const st = store.get('gstat', { n: 0, ok: 0, tot: 0 });
  const stat = () => st.n ? `Esercizi controllati: <b>${st.n}</b> · risposte giuste al primo tentativo: <b>${st.ok}</b> su ${st.tot} (${pct(st.ok / st.tot)})` : 'Scrivi i risultati nelle caselle e premi «Controlla»: qui vedrai quanti ne hai fatti giusti.';
  pane.innerHTML = `<p class="lead" style="font-size:16px">Esercizi sempre nuovi sul modello delle prove d'esame: a ogni clic cambiano i numeri, la soluzione è calcolata passo per passo con le convenzioni del docente. Risolvi su carta, scrivi i risultati principali nelle caselle e premi «Controlla»; poi confronta il procedimento con la soluzione.</p>
    <div class="chips" role="group" aria-label="Tipo di esercizio"><button data-t="">Tutti i tipi</button>${G.tipi.map(t => `<button data-t="${t.id}">${t.t}</button>`).join('')}</div>
    <div class="btns" style="margin-bottom:10px"><button class="btn solid" id="gnew">Nuovo esercizio</button></div>
    <p class="muted" id="gstat" style="font-size:14px;margin:0 0 16px">${stat()}</p>
    <div class="list" id="gbox"></div>`;
  const box = pane.querySelector('#gbox');
  const draw = () => {
    const cur = G.genera(tipo || undefined);
    let checked = false;
    box.innerHTML = `<article class="qa gen"><h3>${cur.t}</h3>
      <div class="meta">Esercizio generato · ${tagChips(cur.tags)}</div>
      <div class="text">${cur.text}</div>
      <form class="gans" autocomplete="off" novalidate>
        <div class="gans-h">I tuoi risultati <span class="muted">· importi in euro senza decimali, percentuali con due decimali (14,25), indici con due decimali</span></div>
        <div class="gfields">${cur.ans.map((a, i) => `<label class="gf"><span class="gl">${a.l}</span><input class="gin" inputmode="decimal" data-i="${i}"><small class="gu">${G.unit(a.u)}</small><i class="gmark" aria-live="polite"></i><small class="gval" hidden>${G.fmt(a)}</small></label>`).join('')}</div>
        <div class="btns"><button class="btn" type="submit">Controlla</button></div>
      </form>
      <details><summary>Mostra la soluzione</summary><div class="sol">${cur.sol}</div></details></article>`;
    const form = box.querySelector('form');
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      let ok = 0, filled = 0;
      form.querySelectorAll('input').forEach(inp => {
        const a = cur.ans[inp.dataset.i], r = G.check(a, inp.value), mark = inp.closest('.gf').querySelector('.gmark');
        inp.classList.toggle('ok', r === true); inp.classList.toggle('ko', r === false);
        mark.className = 'gmark' + (r === true ? ' ok' : r === false ? ' ko' : '');
        mark.textContent = r === true ? '✔' : r === false ? '✘' : '';
        if (r !== null) filled++;
        if (r === true) ok++;
      });
      if (filled && !checked) {
        checked = true;
        st.n++; st.ok += ok; st.tot += cur.ans.length;
        store.set('gstat', st);
        pane.querySelector('#gstat').innerHTML = stat();
      }
    });
    box.querySelector('details').addEventListener('toggle', ev => { if (ev.target.open) box.querySelectorAll('.gval').forEach(v => { v.hidden = false; }); });
  };
  const chips = pane.querySelector('.chips');
  const mark = () => chips.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === tipo));
  chips.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; tipo = b.dataset.t; store.set('gtipo', tipo); mark(); draw(); });
  pane.querySelector('#gnew').addEventListener('click', draw);
  mark();
  draw();
}

/* ---------- instradamento sull'hash (#home, #cap-3, #cap-3-quiz, #simulazione…) ---------- */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  const m = h.match(/^cap-(S?\d+)(?:-(quiz|aperte|esercizi))?(?:@(S?\d+[A-Z]))?$/);
  if (m && OLD[m[1]]) { location.replace('#cap-' + OLD[m[1]] + (m[2] ? '-' + m[2] : '')); return; }
  if (m) {
    chapter(m[1], m[2] || 'riassunto');
    const el = m[3] && document.getElementById('s-' + m[3]);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    return;
  }
  const e = h.match(/^esame(?:-(metodo|prove|teoria|aula|prova|genera))?$/);
  if (e) return esame(e[1] || '');
  if (h === 'simulazione') return simSetup();
  if (h === 'formulario') return formulario();
  if (h === 'mappa') return mappa();
  home();
}
window.addEventListener('hashchange', route);
if (D && D.chapters) route();
else app.innerHTML = '<p class="loading">Non trovo i dati (assets/data.js).</p>';
}
