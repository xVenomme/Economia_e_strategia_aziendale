/* Economia e Strategia Aziendale · app di studio (riassunti, quiz, domande aperte, esercizi).
   Nessuna dipendenza: i contenuti sono in assets/data.js (window.ESA), generato da build_site.py. */
{
const D = window.ESA;
const app = document.getElementById('app');
const LETTERS = 'ABCDEF';
let active = null; // quiz in corso, per la tastiera

const store = {
  get(k, d) { try { const v = localStorage.getItem('esa:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('esa:' + k, JSON.stringify(v)); } catch (e) { /* senza memoria locale si continua lo stesso */ } }
};
const pct = x => Math.round(x * 100) + '%';
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const chap = n => D.chapters.find(c => c.n === n);
const mainCh = () => D.chapters.filter(c => !c.appendix);
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

function setPage(html, title) {
  active = null;
  app.innerHTML = html;
  document.title = title ? title + ' · Economia e Strategia Aziendale' : 'Economia e Strategia Aziendale';
  window.scrollTo(0, 0);
}

function navOn(key) {
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === key));
}

/* ---------- home: il registro dei capitoli ---------- */
function home() {
  navOn('home');
  const best = store.get('best', {});
  const row = c => {
    const b = best['cap-' + c.n];
    return `<div class="lrow">
      <div class="lrow-n">${c.n}</div>
      <div class="lrow-t"><a href="#cap-${c.n}">${c.title}</a>
        <div class="lrow-meta">Libro ${c.book} · ${plural(c.sections.length, 'schema', 'schemi')} · ${c.quiz.length} domande · ${c.open.length} aperte · ${plural(c.ex.length, 'esercizio', 'esercizi')}</div>
        <div class="lrow-links"><a href="#cap-${c.n}">Riassunto</a><a href="#cap-${c.n}-quiz">Quiz</a><a href="#cap-${c.n}-aperte">Domande aperte</a><a href="#cap-${c.n}-esercizi">Esercizi</a></div>
      </div>
      <div class="score">${b == null ? 'quiz da fare' : `<b>${pct(b)}</b>miglior quiz`}<div class="bar"><i style="width:${b == null ? 0 : Math.round(b * 100)}%"></i></div></div>
    </div>`;
  };
  const m = mainCh(), ax = D.chapters.filter(c => c.appendix);
  const tried = m.filter(c => best['cap-' + c.n] != null);
  const avg = tried.length ? tried.reduce((s, c) => s + best['cap-' + c.n], 0) / tried.length : 0;
  const nQ = m.reduce((s, c) => s + c.quiz.length, 0);
  const sim = store.get('sim', null);
  setPage(`
    <h1>Ripasso per l'esonero</h1>
    <p class="lead">Per ogni capitolo del libro: il riassunto a schemi, un quiz con la spiegazione di ogni risposta, le domande aperte con una risposta breve da esame e gli esercizi svolti.</p>
    <div class="home">
      <section class="ledger" aria-label="Capitoli">
        <div class="ledger-head"><span>Cap.</span><span>Argomento</span><span style="text-align:right">Quiz</span></div>
        ${m.map(row).join('')}
        <div class="ledger-sep">Appendice · capitoli 9 e 10, non in programma per l'esonero</div>
        ${ax.map(row).join('')}
      </section>
      <aside class="side">
        <div class="panel">
          <h3>Simulazione d'esonero</h3>
          <p>Domande casuali da tutti i capitoli in programma (1–8 e 11), distribuite in modo uniforme, con il punteggio per capitolo alla fine.</p>
          ${sim ? `<p class="muted">Ultima simulazione: <b>${sim.ok}/${sim.n}</b> (${pct(sim.ok / sim.n)})</p>` : ''}
          <a class="btn solid" href="#simulazione">Inizia una simulazione</a>
        </div>
        <div class="panel">
          <h3>I tuoi progressi</h3>
          <div class="stat"><div><b>${tried.length}/${m.length}</b>capitoli con il quiz fatto</div><div><b>${tried.length ? pct(avg) : '–'}</b>media dei migliori</div><div><b>${nQ}</b>domande in programma</div></div>
          <p class="muted" style="font-size:14px;margin:0">I punteggi restano salvati solo in questo browser.</p>
        </div>
        <div class="panel">
          <h3>Come si leggono gli schemi</h3>
          <div class="legend" style="margin:0">${legend()}</div>
        </div>
      </aside>
    </div>`);
}

function legend() {
  return [['sec', 'Paragrafo del libro'], ['key', 'Concetto chiave'], ['def', 'Definizione'], ['form', 'Formula o scrittura (D/A)'], ['ex', 'Esempio del libro'], ['warn', 'Errore tipico']]
    .map(([c, t]) => `<span class="box ${c}">${t}</span>`).join('');
}

/* ---------- pagina del capitolo ---------- */
function chapter(n, tab) {
  const c = chap(n);
  if (!c) return home();
  navOn('home');
  const i = D.chapters.indexOf(c), prev = D.chapters[i - 1], next = D.chapters[i + 1];
  const tabs = [['riassunto', 'Riassunto', c.sections.length], ['quiz', 'Quiz', c.quiz.length], ['aperte', 'Domande aperte', c.open.length], ['esercizi', 'Esercizi', c.ex.length]];
  const href = t => `#cap-${n}${t === 'riassunto' ? '' : '-' + t}`;
  const tabName = tabs.find(t => t[0] === tab)[1];
  setPage(`
    <div class="crumb"><a href="#home">Capitoli</a> › Capitolo ${n} · Libro ${c.book}</div>
    <div class="ch-head">
      <h1>${c.n}. ${c.title}</h1>
      ${c.appendix ? '<span class="flag">Appendice · non in programma per l\'esonero</span>' : ''}
      <div class="inbrief"><b>Il capitolo in breve.</b> ${c.intro}</div>
    </div>
    <nav class="tabs" aria-label="Contenuti del capitolo">${tabs.map(([k, t, k2]) => `<a class="tab${k === tab ? ' on' : ''}" href="${href(k)}">${t}<small>${k2}</small></a>`).join('')}</nav>
    <div id="pane"></div>
    <div class="pager">
      ${prev ? `<a class="btn" href="#cap-${prev.n}${tab === 'riassunto' ? '' : '-' + tab}">← Cap. ${prev.n}</a>` : '<span></span>'}
      ${next ? `<a class="btn" href="#cap-${next.n}${tab === 'riassunto' ? '' : '-' + tab}">Cap. ${next.n} →</a>` : '<span></span>'}
    </div>`, `Cap. ${n} · ${tabName}`);
  const pane = document.getElementById('pane');
  if (tab === 'riassunto') summary(c, pane);
  else if (tab === 'quiz') quiz(pane, c.quiz.map(q => Object.assign({ ch: c.n }, q)), { key: 'cap-' + n, title: `Quiz · capitolo ${n}`, back: `#cap-${n}` });
  else if (tab === 'aperte') openQs(c, pane);
  else exercises(c, pane);
}

function summary(c, pane) {
  pane.innerHTML = `
    <div class="legend">${legend()}</div>
    <div class="scroll" style="display:flex;gap:6px;margin:-8px 0 24px">${c.sections.map(s => `<button class="btn" data-go="s-${s.code}" style="min-height:36px;padding:4px 10px;flex:none">${s.code}</button>`).join('')}</div>
    ${c.sections.map(s => `
      <section class="secblock" id="s-${s.code}">
        <div class="sec-h"><h2><span class="code">${s.code}</span>${s.title}</h2><span class="book">Libro pp. ${s.book}</span></div>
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
    <p class="lead" style="font-size:16px">Esercizi costruiti sul modello degli esempi del libro. Risolvili su carta, poi confronta con la soluzione passo per passo.</p>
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
        ${opt.mixed ? `<span class="qtag">Capitolo ${q.ch}</span>` : ''}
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
      breakdown = `<h2>Per capitolo</h2><div class="breakdown">${Object.keys(by).sort((a, b) => a - b).map(k => {
        const [g, t] = by[k];
        return `<div><a href="#cap-${k}">Capitolo ${k}</a><div class="bar" style="margin:0"><i style="width:${(g / t) * 100}%;background:${g / t >= 0.6 ? 'var(--ok)' : 'var(--red)'}"></i></div><span>${g}/${t}</span></div>`;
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
        return `<div class="item">${opt.mixed ? `<span class="qtag">Capitolo ${q.ch}</span>` : ''}<p><b>${q.q}</b></p>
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
  let n = 20, appx = false;
  setPage(`
    <h1>Simulazione d'esonero</h1>
    <p class="lead">Domande pescate a rotazione da tutti i capitoli, così ogni capitolo è rappresentato. Alla fine trovi il punteggio per capitolo e la spiegazione di ogni errore.</p>
    <div class="setup panel">
      <div><b>Numero di domande</b><div class="seg" id="seg" style="margin-top:8px">${[10, 20, 30, 45].map(v => `<button data-n="${v}" class="${v === n ? 'on' : ''}">${v}</button>`).join('')}</div></div>
      <label class="check"><input type="checkbox" id="appx"> Includi i capitoli 9 e 10 (appendice)</label>
      <div><button class="btn solid" id="go">Inizia</button></div>
    </div>
    <div id="simbox"></div>`, 'Simulazione');
  document.getElementById('seg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    n = +b.dataset.n;
    document.querySelectorAll('#seg button').forEach(x => x.classList.toggle('on', x === b));
  });
  document.getElementById('appx').addEventListener('change', e => { appx = e.target.checked; });
  document.getElementById('go').addEventListener('click', () => {
    const pools = D.chapters.filter(c => appx || !c.appendix).map(c => shuffle(c.quiz.map(q => Object.assign({ ch: c.n }, q))));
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
    <p class="lead">Tutti gli indici e le equazioni degli schemi, con l'esempio numerico del libro e il capitolo di riferimento.</p>
    <input class="search" id="q" type="search" placeholder="Cerca un indice, es. ROE, rotazione, liquidità" aria-label="Cerca nel formulario">
    <div class="scroll"><table class="ftab"><thead><tr><th>Indice o equazione</th><th>Formula</th><th>Esempio del libro</th><th>Cap.</th></tr></thead>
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

function mappa() {
  navOn('mappa');
  setPage(`
    <h1>${D.map.title}</h1>
    <p class="lead">${D.map.intro}</p>
    ${D.map.html}
    <h2>Vai a un capitolo</h2>
    <div class="btns">${D.chapters.map(c => `<a class="btn" href="#cap-${c.n}">Cap. ${c.n}</a>`).join('')}</div>`, 'Mappa');
}

/* ---------- instradamento sull'hash (#home, #cap-3, #cap-3-quiz, #simulazione…) ---------- */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  const m = h.match(/^cap-(\d+)(?:-(quiz|aperte|esercizi))?$/);
  if (m) return chapter(+m[1], m[2] || 'riassunto');
  if (h === 'simulazione') return simSetup();
  if (h === 'formulario') return formulario();
  if (h === 'mappa') return mappa();
  home();
}
window.addEventListener('hashchange', route);
if (D && D.chapters) route();
else app.innerHTML = '<p class="loading">Non trovo i dati (assets/data.js).</p>';
}
