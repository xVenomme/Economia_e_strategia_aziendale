/* Economia e Strategia Aziendale · app di studio (riassunti, quiz, domande aperte, esercizi, prove d'esame).
   Nessuna dipendenza: i contenuti sono in assets/data.js (window.ESA), generato da build/build.py. */
{
const D = window.ESA;
const app = document.getElementById('app');
const LETTERS = 'ABCDEF';
const APP = { rotte: [] }; // funzioni condivise con studio.js, che si aggiunge qui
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
const strip = h => String(h).replace(/<br>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
// identificativo stabile di una domanda: dipende dal testo, non dalla posizione
const hid = t => { let h = 2166136261; for (const c of strip(t).replace(/^Esame/, '').toLowerCase()) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const chLabel = n => { const c = chap(n); return c ? c.label : 'Cap. ' + n; };
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

function setPage(html, title) {
  active = null;
  if (tick) { clearInterval(tick); tick = null; }
  if (cdTick) { clearInterval(cdTick); cdTick = null; }
  document.body.classList.remove('recall');
  app.innerHTML = html;
  document.title = title ? title + ' · Economia e Strategia Aziendale' : 'Economia e Strategia Aziendale';
  window.scrollTo(0, 0);
}

function navOn(key) {
  document.querySelectorAll('[data-nav]').forEach(a => { const on = a.dataset.nav.split(' ').includes(key); a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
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
    const g = Math.floor((cdTarget() - Date.now()) / 86400000);
    if (g < 0) { plan.innerHTML = ''; return; }
    plan.innerHTML = g > 7 ? 'Il piano di studio tiene libera l\'ultima settimana per le <a href="#esame-prove">prove passate</a> a tempo.' : 'Ultima settimana: <a href="#esame-prove">prove passate</a> a tempo, <a href="#ultimogiorno">foglio dell\'ultimo giorno</a> e ripasso.';
    if (APP.onAppello) APP.onAppello();
  };
  box.querySelector('.cdsel').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    store.set('appello', b.dataset.d);
    box.querySelectorAll('.cdsel button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    draw(); drawPlan();
  });
  box.querySelector('#cdora').addEventListener('change', e => { if (e.target.value) { store.set('appelloOra', e.target.value); draw(); drawPlan(); } });
  draw(); { const f = APP.onAppello; APP.onAppello = null; drawPlan(); APP.onAppello = f; }
  cdTick = setInterval(draw, 1000);
}

function legend() {
  return [['sec', 'Argomento'], ['key', 'Concetto chiave'], ['def', 'Definizione'], ['form', 'Formula o scrittura (dare e avere)'], ['ex', 'Esempio'], ['warn', 'Errore tipico']]
    .map(([c, t]) => `<span class="box ${c}">${t}</span>`).join('');
}

/* ---------- pagina del capitolo ---------- */
function chapter(n, tab) {
  const c = chap(n);
  if (!c) { location.replace('#home'); return; }
  navOn('home');
  store.set('last', { h: location.hash, t: c.label + (tab === 'riassunto' ? '' : ' · ' + tab), n: c.n });
  const i = D.chapters.indexOf(c), prev = D.chapters[i - 1], next = D.chapters[i + 1];
  const tabs = [['riassunto', 'Appunti', c.sections.length], ['quiz', 'Quiz', c.quiz.length], ['aperte', 'Domande aperte', c.open.length], ['esercizi', 'Esercizi', c.ex.length]];
  const href = t => `#cap-${n}${t === 'riassunto' ? '' : '-' + t}`;
  const tabName = tabs.find(t => t[0] === tab)[1];
  const p2 = c.part === 2;
  setPage(`
    <div class="crumb"><a href="#home">Studio</a> › ${p2 ? 'Parte seconda · La gestione strategica · ' + c.book : 'Parte prima · Il bilancio · capitolo ' + n + ' · ' + c.book}</div>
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
  else if (tab === 'quiz') quizSetup(c, pane);
  else if (tab === 'aperte') openQs(c, pane);
  else exercises(c, pane);
}

function summary(c, pane) {
  const E = D.esame, N = E.prove.length, F = window.FIG ? window.FIG.sez : {};
  const note = store.get('note', {});
  const badge = s => (D.sezTag && D.sezTag[s.code] || []).map(t => { const k = freq().find(x => x[0] === t); return k ? `<a class="exb" href="#esame-prove" data-tag="${t}" title="Vedi le domande uscite">Esame: ${E.tags[t].split(':')[0]} · ${k[1]} prove su ${N}</a>` : ''; }).join('');
  pane.innerHTML = `
    <div class="stools">
      <div class="spills" role="group" aria-label="Argomenti">${c.sections.map(s => `<button data-go="s-${s.code}" class="${APP.letta(s.code) ? 'fatta' : ''}" title="${strip(s.title)}">${s.code}</button>`).join('')}</div>
      <label class="rec"><input type="checkbox" id="recall"> Interrogami: copri definizioni e formule</label>
    </div>
    <div class="legend">${legend()}</div>
    ${c.sections.map(s => `
      <section class="secblock" id="s-${s.code}" data-code="${s.code}">
        <div class="sec-h"><h2><span class="code">${s.code}</span>${s.title}</h2><span class="book">${c.part === 2 || !/^\d/.test(s.book) ? s.book : 'pp. ' + s.book}</span></div>
        ${badge(s) ? `<p class="exbs">${badge(s)}</p>` : ''}
        <p class="sec-intro">${s.intro}</p>
        ${F[s.code] ? F[s.code]() : ''}
        <div class="scroll">${s.html}</div>
        <div class="sfoot">
          <button class="btn sdone${APP.letta(s.code) ? ' on' : ''}" data-done="${s.code}">${APP.letta(s.code) ? '✓ Studiata' : 'Segna come studiata'}</button>
          <details class="snote"${note[s.code] ? ' open' : ''}><summary>I miei appunti su ${s.code}</summary><textarea data-note="${s.code}" rows="3" placeholder="Scrivi qui quello che vuoi ricordarti: resta salvato in questo browser." aria-label="I miei appunti su ${s.code}"></textarea></details>
        </div>
      </section>`).join('')}
    <div class="callout" style="margin-top:8px"><b>Hai finito il capitolo?</b> Prova il <a href="#cap-${c.n}-quiz">quiz</a> e le <a href="#cap-${c.n}-aperte">domande aperte</a>: quelle che sbagli tornano da sole nel <a href="#ripasso">ripasso</a>.</div>`;
  pane.querySelectorAll('[data-note]').forEach(t => { t.value = note[t.dataset.note] || ''; t.addEventListener('input', () => { const x = store.get('note', {}); if (t.value.trim()) x[t.dataset.note] = t.value; else delete x[t.dataset.note]; store.set('note', x); }); });
  pane.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.go).scrollIntoView({ behavior: 'smooth' })));
  pane.querySelectorAll('.exb').forEach(a => a.addEventListener('click', () => store.set('etag', a.dataset.tag)));
  pane.querySelectorAll('[data-done]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.done, on = APP.segna(k);
    b.classList.toggle('on', on); b.textContent = on ? '✓ Studiata' : 'Segna come studiata';
    pane.querySelector(`[data-go="s-${k}"]`).classList.toggle('fatta', on);
  }));
  const rc = pane.querySelector('#recall');
  rc.addEventListener('change', () => { document.body.classList.toggle('recall', rc.checked); pane.querySelectorAll('.svela').forEach(x => x.classList.remove('svela')); });
  pane.addEventListener('click', e => { if (!rc.checked) return; const b = e.target.closest('.box.def,.box.form,.cmp td'); if (b) b.classList.add('svela'); });
  // evidenzia nella barra l'argomento che si sta leggendo
  if ('IntersectionObserver' in window) {
    const pills = {}; pane.querySelectorAll('.spills [data-go]').forEach(b => { pills[b.dataset.go] = b; });
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { Object.values(pills).forEach(b => b.classList.remove('qui')); pills[x.target.id].classList.add('qui'); store.set('last', { h: `#cap-${c.n}@${x.target.dataset.code}`, t: `${x.target.dataset.code} · ${strip(c.sections.find(s => s.code === x.target.dataset.code).title)}`, n: c.n }); } }), { rootMargin: '-25% 0px -65% 0px' });
    pane.querySelectorAll('.secblock').forEach(s => io.observe(s));
  }
}

/* scelta delle domande prima del quiz del capitolo */
function quizSetup(c, pane) {
  const all = c.quiz.map(q => Object.assign({ ch: c.n }, q)), st = store.get('qs', {});
  const sb = all.filter(q => { const x = st[hid(q.q)]; return x && !x[2]; }), mai = all.filter(q => !st[hid(q.q)]);
  const best = store.get('best', {})['cap-' + c.n];
  if (!best && mai.length === all.length) return quiz(pane, all, { key: 'cap-' + c.n, back: `#cap-${c.n}` });
  const opt = [['Tutte', all, 'cap-' + c.n], ['Da rifare', sb], ['Mai fatte', mai], ['10 a caso', shuffle(all).slice(0, 10)]].filter(x => x[1].length);
  pane.innerHTML = `<div class="panel" style="max-width:820px"><h3>Quali domande?</h3>
    <p class="muted">${best != null ? `Miglior risultato sul quiz completo: <b>${pct(best)}</b>. ` : ''}${all.length - mai.length} domande già viste su ${all.length}, ${sb.length} da rifare.</p>
    <div class="btns">${opt.map(([t, l], i) => `<button class="btn${(sb.length ? t === 'Da rifare' : i === 0) ? ' solid' : ''}" data-i="${i}">${t} (${l.length})</button>`).join('')}</div></div>`;
  pane.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => { const [, l, key] = opt[b.dataset.i]; quiz(pane, l, { key, back: `#cap-${c.n}` }); }));
}

/* domande aperte: elenco con autovalutazione, usato dai capitoli e dalla teoria d'esame. items = [{ q, r, meta }] */
function aperte(pane, items, intro) {
  const rate = store.get('rate', {});
  const count = () => { const v = items.map(x => rate[hid(x.q)]); return `La sai: <b>${v.filter(x => x === 'y').length}</b> · da ripassare: <b>${v.filter(x => x === 'n').length}</b> · su ${items.length}`; };
  pane.innerHTML = `
    <p class="lead" style="font-size:16px">${intro}</p>
    <p class="muted" id="selfcount">${count()}</p>
    <div class="list">${items.map((q, i) => {
      const k = hid(q.q), v = rate[k];
      return `${q.gruppo ? `<h2 style="margin:18px 0 0">${q.gruppo}</h2>` : ''}<article class="qa" id="o-${k}"><h3><span class="num">${i + 1}.</span>${q.q}</h3>${q.meta ? `<div class="meta">${q.meta}</div>` : ''}
        <details><summary>Mostra la risposta</summary><div class="ans">${q.r}</div></details>
        <div class="self" data-k="${k}"><button class="y${v === 'y' ? ' on' : ''}" data-v="y">La so</button><button class="n${v === 'n' ? ' on' : ''}" data-v="n">Da ripassare</button></div>
      </article>`;
    }).join('')}</div>`;
  pane.querySelectorAll('.self').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = g.dataset.k, v = b.dataset.v;
    if (rate[k] === v) delete rate[k]; else rate[k] = v;
    store.set('rate', rate);
    if (rate[k]) APP.srsVoto('o:' + k, v === 'y' ? 2 : 0);
    g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.v === rate[k]));
    document.getElementById('selfcount').innerHTML = count();
  }));
}
const openQs = (c, pane) => aperte(pane, c.open, 'Prova a rispondere a voce o per iscritto, poi apri la risposta modello: è breve, come va scritta all\'esame. Quelle che segni «da ripassare» tornano nel <a href="#ripasso">ripasso</a>.');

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
    APP.registra(q, ok);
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
    const msg = r >= 0.9 ? 'Ottimo: argomento sotto controllo.' : r >= 0.7 ? 'Buono: ripassa le spiegazioni delle risposte sbagliate.' : r >= 0.5 ? 'Da consolidare: rileggi gli schemi degli argomenti sbagliati e rifai gli errori.' : 'Da ripassare: rileggi gli appunti prima di riprovare.';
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
          ${opt.back ? `<a class="btn" href="${opt.back}">Torna agli appunti</a>` : ''}
        </div>
      </div>
      ${breakdown}
      ${wrong.length ? `<h2>Da rivedere</h2><p class="muted" style="margin-top:-6px">Queste domande tornano da sole nel <a href="#ripasso">ripasso</a>.</p><div class="review">${wrong.map(q => {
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
  navOn('allenati');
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
    <label class="rec" style="margin:0 0 14px"><input type="checkbox" id="recall"> Interrogami: copri le formule (tocca per scoprirle)</label>
    <div class="scroll"><table class="ftab"><thead><tr><th>Indice o equazione</th><th>Formula</th><th>Esempio</th><th>Cap.</th></tr></thead>
    ${D.formulario.map(g => `<tbody><tr class="grp"><th colspan="4">${g.g}</th></tr>${g.rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody>`).join('')}
    </table></div>`, 'Formulario');
  const rc = document.getElementById('recall');
  rc.addEventListener('change', () => { document.body.classList.toggle('recall', rc.checked); app.querySelectorAll('.svela').forEach(x => x.classList.remove('svela')); });
  app.querySelector('.ftab').addEventListener('click', e => { const td = e.target.closest('td'); if (td) td.parentElement.classList.add('svela'); });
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
const ESAME_TABS = [['', 'Come è fatto'], ['metodo', 'Metodo'], ['prove', 'Prove passate'], ['teoria', 'Teoria'], ['aula', 'In aula'], ['prova', 'Prova a tempo'], ['genera', 'Generatore']];
const thById = id => D.esame.teoria.find(t => t.id === id);
const tagChips = tags => tags.map(t => `<span class="tchip">${D.esame.tags[t] || ({ strategia: 'Strategia (seconda parte)', rendiconto: 'Rendiconto finanziario' })[t] || t}</span>`).join('');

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
    <div class="crumb"><a href="#home">Studio</a> › Esame</div>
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
            <li><a href="#esame-prova">Prova a tempo</a>: una prova vera o mescolata, con il cronometro e il voto che ti dai alla fine.</li>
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
      const v = store.get('voti', []).filter(x => x.id === 'p:' + p.id).map(x => x.voto);
      return `<section class="exam"><h2>${p.data}${v.length ? ` <span class="voto">miglior voto ${String(Math.max(...v)).replace('.', ',')}/30</span>` : ''}</h2><p style="margin:-4px 0 12px"><button class="btn" data-prova="p:${p.id}">Fai questa prova a tempo</button></p>${p.nota ? `<p class="muted" style="margin:-6px 0 10px;font-size:14px">${p.nota}</p>` : ''}
        <div class="list">${its.map(([it, i]) => itemHtml(it, i + 1)).join('')}</div></section>`;
    }).join('');
    pane.querySelector('#plist').innerHTML = list;
    pane.querySelectorAll('.chips button').forEach(b => b.classList.toggle('on', b.dataset.t === tag));
    pane.querySelectorAll('[data-prova]').forEach(b => b.addEventListener('click', () => APP.avviaProva(b.dataset.prova)));
  };
  pane.innerHTML = `<p class="lead" style="font-size:16px">Le tracce sono riscritte con parole nostre, con gli stessi dati; ogni esercizio ha la soluzione passo per passo, ogni domanda di teoria la risposta modello. Quando il testo è ambiguo o i dati non quadrano, la soluzione lo dice e mostra le alternative.</p>
    <div class="chips" role="group" aria-label="Filtra per argomento"><button data-t="">Tutte</button>${Object.keys(E.tags).filter(t => used.has(t)).map(t => `<button data-t="${t}">${E.tags[t]}</button>`).join('')}</div>
    <div id="plist"></div>`;
  pane.querySelector('.chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tag = b.dataset.t; draw(); });
  draw();
}

function exTeoria(pane) {
  const E = D.esame, u = usciteTeoria();
  const T = E.teoria.slice().sort((a, b) => (u[b.id] || []).length - (u[a.id] || []).length).map((t, i) => {
    const d = u[t.id] || [];
    return { q: t.q, r: t.r, gruppo: i ? '' : 'Bilancio: le domande uscite', meta: `${d.length ? `Uscita ${d.length === 1 ? 'una volta' : d.length + ' volte'}: ${d.join(', ')}` : 'Collegata agli esercizi'} · <a href="#cap-${t.cap}">${chLabel(t.cap)}</a>` };
  });
  const S = part(2).flatMap(c => c.open.map(o => ({ q: o.q, r: o.r, meta: `Mai uscita finora, ma è nel programma · <a href="#cap-${c.n}">${c.label}</a>` })));
  if (S.length) S[0].gruppo = 'Strategia: le domande che potrebbero uscire';
  aperte(pane, T.concat(S), 'Prima le domande di teoria uscite, dalla più frequente; poi quelle di strategia. La risposta modello è scritta come andrebbe scritta all\'esame: definizione, come funziona, un esempio, le conseguenze.');
}

function exAula(pane) {
  pane.innerHTML = `<p class="lead" style="font-size:16px">Gli esercizi svolti a lezione, riscritti e risolti per intero (dove il foglio della lezione era incompleto o conteneva un errore, la soluzione è corretta qui).</p>
    <div class="list">${D.esame.aula.map((it, i) => itemHtml(it, i + 1)).join('')}</div>`;
}

const exProva = pane => APP.exProva(pane);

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
        APP.attivo('e');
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
  if (APP.prima) APP.prima();
  for (const [re, f] of APP.rotte) { const m = h.match(re); if (m) { f(m); if (APP.dopo) APP.dopo(); return; } }
  const m = h.match(/^cap-(S?\d+)(?:-(quiz|aperte|esercizi))?(?:@(S?\d+[A-Z]))?$/);
  if (m && OLD[m[1]]) { location.replace('#cap-' + OLD[m[1]] + (m[2] ? '-' + m[2] : '')); return; }
  if (m) {
    chapter(m[1], m[2] || 'riassunto');
    const el = m[3] && document.getElementById('s-' + m[3]);
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    if (APP.dopo) requestAnimationFrame(APP.dopo);
    return;
  }
  const e = h.match(/^esame(?:-(metodo|prove|teoria|aula|prova|genera))?$/);
  if (e) { esame(e[1] || ''); if (APP.dopo) APP.dopo(); return; }
  if (h === 'simulazione') return simSetup();
  if (h === 'formulario') { formulario(); if (APP.dopo) APP.dopo(); return; }
  if (h === 'mappa') return mappa();
  location.replace('#home');
}
window.APP = Object.assign(APP, { D, app, store, strip, hid, pct, shuffle, chap, part, chLabel, plural, setPage, navOn, quiz, itemHtml, thById, tagChips, usciteTeoria, freq, countdownPanel, startCountdown, cdTarget, appello, route });
if (!D || !D.chapters) app.innerHTML = '<p class="loading">Non trovo i dati (assets/data.js).</p>';
}
