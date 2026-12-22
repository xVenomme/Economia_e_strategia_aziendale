/* Generatore di esercizi sul modello delle prove d'esame: numeri casuali ma coerenti,
   soluzione calcolata passo per passo e controllo delle risposte.
   Ogni tipo restituisce { t, tags, text, sol, ans: [{ l, v, u, d }] }
   con u = '€' (importo), '%' (v è un rapporto), 'x' (indice), 'gg' (giorni). */
(function () {
'use strict';

/* ---------- numeri ---------- */
const rnd = Math.random;
const ri = (a, b, s = 1) => a + s * Math.floor(rnd() * (Math.floor((b - a) / s) + 1));
const rf = (a, b) => a + rnd() * (b - a);
const pick = a => a[Math.floor(rnd() * a.length)];
const rd = (x, s) => Math.round(x / s) * s;
const sum = a => a.reduce((s, x) => s + x, 0);
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function f(x, d = 0) {
  const s = Math.abs(x).toFixed(d);
  const neg = x < 0 && Number(s) !== 0;
  const [i, dec] = s.split('.');
  return (neg ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? ',' + dec : '');
}
const e = x => f(x);
const p = (x, d = 1) => f(x * 100, d) + '%';
const x2 = x => f(x, 2);
const b = s => `<b>${s}</b>`;
const sg = x => (x < 0 ? '− ' : '+ ') + e(Math.abs(x));
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const aMese = m => (/^[aeiou]/.test(MESI[m - 1]) ? 'Ad ' : 'A ') + MESI[m - 1];
const fineMese = (m, y) => [31, y % 4 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

/* ---------- pezzi di html, come quelli dei contenuti del sito ---------- */
function tab(head, rows, cls = 'mtab') {
  const h = head ? '<thead><tr>' + head.map(c => `<th>${c}</th>`).join('') + '</tr></thead>' : '';
  return `<div class="scroll"><table class="${cls}">${h}<tbody>${rows.map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('')}</tbody></table></div>`;
}
function scr(...righe) {
  const body = righe.map(([c, d, a]) => `<tr${d ? '' : ' class=av'}><td>${c}</td><td class="num">${d ? e(d) : ''}</td><td class="num">${a ? e(a) : ''}</td></tr>`).join('');
  return `<div class="scroll"><table class="jtab"><thead><tr><th>Conto</th><th>Dare</th><th>Avere</th></tr></thead><tbody>${body}</tbody></table></div>`;
}
function tc(nome, dare = [], avere = [], saldo = '') {
  const side = items => items.map(([v, n]) => `<div><span>${typeof v === 'number' ? e(v) : v}</span>${n ? ` <i>${n}</i>` : ''}</div>`).join('') || '<div>&nbsp;</div>';
  return `<div class="tacc"><div class="tname">${nome}</div><div class="tcols"><div class="td"><small>Dare</small>${side(dare)}</div><div class="ta"><small>Avere</small>${side(avere)}</div></div>${saldo ? `<div class="tsaldo">${saldo}</div>` : ''}</div>`;
}
const tcs = (...c) => `<div class="tgrid">${c.join('')}</div>`;
// tabella a due colonne con le righe di totale in grassetto (righe che iniziano con '=')
const conto = rows => tab(null, rows.map(([l, v]) => l.startsWith('=') ? [b(l.slice(1).trim()), b(e(v))] : [l, e(v)]));

/* ================================================================ 1 · dal ROE allo stato patrimoniale */
const DFK = [[0.2, 'pari a un quinto del capitale netto', '0,2 × capitale netto'], [0.25, 'pari a un quarto del capitale netto', '0,25 × capitale netto'], [0.5, 'pari alla metà del capitale netto', 'Capitale netto / 2'],
  [1, 'uguali al capitale netto', 'Capitale netto'], [1.5, 'pari a una volta e mezza il capitale netto', '1,5 × capitale netto'], [2, 'pari al doppio del capitale netto', '2 × capitale netto']];

function gRitroso() {
  const R = ri(5, 40) * 100000, mn = ri(5, 20) / 100, RN = Math.round(R * mn);
  const roes = [];
  for (let r = 8; r <= 25; r++) if ((RN * 100 / r) % 1000 === 0) roes.push(r);
  if (!roes.length) return null;
  const roe = pick(roes) / 100, CN = Math.round(RN / roe);
  const [k, kt, kf] = pick(DFK), DF = CN * k, CI = CN + DF;
  const IMN = rd(CI * rf(0.55, 0.9), 10000), CCNO = CI - IMN;
  if (CCNO < CI * 0.05) return null;
  const DR = Math.max(10000, rd(CCNO * rf(0.6, 1.6), 10000)), AC = CCNO + DR, L0 = AC / DR;
  const Lt = Math.ceil((L0 + rf(0.15, 0.5)) * 10) / 10, PCt = AC / Lt, TFR = DR - PCt;
  return {
    t: "Dal ROE allo stato patrimoniale riclassificato e alla liquidità", tags: ['sp', 'indici'],
    text: `Di un'impresa si conoscono: ricavi ${e(R)}; margine netto (reddito netto / ricavi) ${p(mn, 0)}; ROE ${p(roe, 0)}; debiti finanziari ${kt}; attività correnti ${e(AC)}; immobilizzazioni nette ${e(IMN)}. (a) Ricostruisci lo stato patrimoniale riclassificato con il criterio funzionale e con quello finanziario. (b) Considerando trascurabili i debiti finanziari a breve e il TFR, calcola l'indice di liquidità. (c) Quale valore del TFR porterebbe la liquidità a ${f(Lt, 1)}?`,
    sol: `Reddito netto = ${p(mn, 0)} × ${e(R)} = ${b(e(RN))} · capitale netto = reddito netto / ROE = ${e(RN)} / ${f(roe, 2)} = ${b(e(CN))} · debiti finanziari = ${kf} = ${b(e(DF))} · capitale investito = debiti finanziari + capitale netto = ${b(e(CI))}.<br>` +
      `Capitale circolante netto operativo = capitale investito − immobilizzazioni nette = ${e(CI)} − ${e(IMN)} = ${b(e(CCNO))} → debiti di regolamento = attività correnti − capitale circolante netto operativo = ${e(AC)} − ${e(CCNO)} = ${b(e(DR))}.<br><b>(a)</b>` +
      tab(['Funzionale: impieghi', '', 'Fonti', ''], [['Capitale circolante netto operativo', e(CCNO), 'Debiti finanziari', e(DF)], ['Immobilizzazioni nette', e(IMN), 'Capitale netto', e(CN)], [b('Capitale investito'), b(e(CI)), b('Totale'), b(e(CI))]]) +
      tab(['Finanziario: attivo', '', 'Passivo', ''], [['Attività correnti', e(AC), 'Passività correnti (debiti di regolamento)', e(DR)], ['Immobilizzazioni nette', e(IMN), 'Passività consolidate (debiti finanziari)', e(DF)], ['', '', 'Capitale netto', e(CN)], [b('Totale'), b(e(AC + IMN)), b('Totale'), b(e(DR + DF + CN))]]) +
      `<b>(b)</b> Senza TFR e senza debiti finanziari a breve, i debiti di regolamento sono tutti passività correnti e i debiti finanziari tutti consolidati: liquidità = ${e(AC)} / ${e(DR)} = <b>${x2(L0)}</b>.<br>` +
      `<b>(c)</b> Servono passività correnti = ${e(AC)} / ${f(Lt, 1)} = ${b(e(PCt))}. Il TFR resta tra i debiti di regolamento (il capitale circolante netto operativo non cambia, quindi il totale resta ${e(DR)}) ma è a lungo termine: toglie lo stesso importo dalle passività correnti. TFR = ${e(DR)} − ${e(PCt)} = <b>${e(TFR)}</b>. I debiti finanziari a breve, invece, si aggiungerebbero alle passività correnti e abbasserebbero la liquidità.`,
    ans: [{ l: 'Capitale netto', v: CN, u: '€' }, { l: 'Debiti finanziari', v: DF, u: '€' }, { l: 'Capitale circolante netto operativo', v: CCNO, u: '€' }, { l: 'Debiti di regolamento', v: DR, u: '€' }, { l: 'Indice di liquidità (b)', v: L0, u: 'x' }, { l: 'TFR (c)', v: TFR, u: '€' }],
  };
}

/* ================================================================ 2 · ROE, ROCE, scomposizione e liquidità */
function gRoeRoce() {
  const CCNO = ri(50, 400) * 1000, IMN = ri(50, 600) * 1000, CI = CCNO + IMN;
  const DF = rd(CI * rf(0.2, 0.65), 1000), DFb = rd(DF * rf(0.05, 0.3), 1000), MU = DF - DFb, CN = CI - DF;
  const RIC = rd(CI * rf(0.6, 2.5), 1000), UO = rd(RIC * rf(0.06, 0.2), 1000), COST = RIC - UO;
  const i = ri(2, 6) / 100, t = pick([0.24, 0.3, 0.35, 0.4]);
  const OF = DF * i, UAI = UO - OF;
  if (UAI <= 0 || DFb <= 0) return null;
  const IMP = UAI * t, RN = UAI - IMP;
  const FOR = ri(20, 300) * 1000, TFR = ri(10, 150) * 1000;
  const ROE = RN / CN, NOP = RN + OF * (1 - t), ROCE = NOP / CI, ROI = UO / CI, PRO = NOP / RIC, ROT = RIC / CI;
  const kn = i * (1 - t), lev = DF / CN;
  const AC = CCNO + FOR + TFR, PC = FOR + DFb, LIQ = AC / PC;
  return {
    t: "ROE, ROCE, scomposizione del ROCE e liquidità", tags: ['indici', 'leva'],
    text: `Dati di un'impresa: capitale circolante netto operativo ${e(CCNO)}; immobilizzazioni nette ${e(IMN)}; debiti finanziari a breve ${e(DFb)}; mutui ${e(MU)}; debiti verso fornitori ${e(FOR)}; TFR ${e(TFR)}; ricavi ${e(RIC)}; costo del venduto e costi di periodo ${e(COST)}; tasso d'interesse medio sui debiti finanziari ${p(i, 0)}; aliquota fiscale ${p(t, 0)}. (a) Calcola ROE e ROCE. (b) Scomponi il ROCE in profittabilità e rotazione e ritrova il ROE con la formula della leva. (c) Calcola l'indice di liquidità.`,
    sol: `Capitale investito = capitale circolante netto operativo + immobilizzazioni nette = ${e(CCNO)} + ${e(IMN)} = ${b(e(CI))} · debiti finanziari = ${e(DFb)} + ${e(MU)} = ${b(e(DF))} · capitale netto = capitale investito − debiti finanziari = ${b(e(CN))}.` +
      conto([['Ricavi', RIC], ['− Costo del venduto e costi di periodo', COST], ['= Risultato operativo', UO], [`− Oneri finanziari (${p(i, 0)} × ${e(DF)})`, OF], ['= Reddito ante imposte', UAI], [`− Imposte (${p(t, 0)})`, IMP], ['= Reddito netto', RN]]) +
      `<b>(a)</b> ROE = reddito netto / capitale netto = ${e(RN)} / ${e(CN)} = <b>${p(ROE, 2)}</b> · ROCE = (reddito netto + oneri finanziari × (1 − t)) / capitale investito = (${e(RN)} + ${e(OF)} × ${f(1 - t, 2)}) / ${e(CI)} = ${e(NOP)} / ${e(CI)} = <b>${p(ROCE, 2)}</b>. (Nella variante usata a volte in aula, prima delle imposte: risultato operativo / capitale investito = ${p(ROI, 2)}.)<br>` +
      `<b>(b)</b> Profittabilità = ${e(NOP)} / ${e(RIC)} = ${p(PRO, 2)} · rotazione = ${e(RIC)} / ${e(CI)} = ${f(ROT, 3)} → ${p(PRO, 2)} × ${f(ROT, 3)} = ${p(ROCE, 2)} ✔<br>` +
      `Leva: costo netto del debito i × (1 − t) = ${p(kn, 2)}; debiti finanziari / capitale netto = ${f(lev, 3)} → ROE = ${p(ROCE, 2)} + (${p(ROCE, 2)} − ${p(kn, 2)}) × ${f(lev, 3)} = <b>${p(ROCE + (ROCE - kn) * lev, 2)}</b> ✔ ` +
      (ROCE > kn ? 'La leva è positiva: il debito costa meno di quanto rende la gestione e alza il ROE sopra il ROCE.' : 'La leva è negativa: il debito costa più di quanto rende la gestione e porta il ROE sotto il ROCE.') +
      `<br><b>(c)</b> Nel capitale circolante netto operativo sono già sottratti i debiti di regolamento (fornitori e, come in aula, il TFR): attività correnti = ${e(CCNO)} + ${e(FOR)} + ${e(TFR)} = ${b(e(AC))}. Passività correnti = fornitori + debiti finanziari a breve = ${e(FOR)} + ${e(DFb)} = ${b(e(PC))} (TFR e mutui sono a lungo). Liquidità = ${e(AC)} / ${e(PC)} = <b>${x2(LIQ)}</b>.`,
    ans: [{ l: 'Reddito netto', v: RN, u: '€' }, { l: 'ROE', v: ROE, u: '%' }, { l: 'ROCE', v: ROCE, u: '%' }, { l: 'Indice di liquidità', v: LIQ, u: 'x' }],
  };
}

/* ================================================================ 3 · voce mancante e due riclassificazioni */
const VOCI = {
  cassa: 'Cassa e banche', crediti: 'Crediti verso clienti', rimanenze: 'Rimanenze di magazzino', anticipati: 'Costi anticipati',
  impianti: 'Impianti e macchinari (al costo)', fondo: 'Fondo ammortamento', terreni: 'Terreni', brevetti: 'Brevetti',
  fornitori: 'Debiti verso fornitori', tributari: 'Debiti tributari', sospesi: 'Costi sospesi (da pagare)', banche: 'Debiti verso banche a breve',
  mutui: 'Mutui', tfr: 'TFR', capitale: 'Capitale versato', riserve: 'Riserve di utili', utile: "Utile dell'esercizio",
};
function gVoce() {
  const k = 1000;
  const v = {
    cassa: ri(5, 150) * k, crediti: ri(20, 300) * k, rimanenze: ri(20, 300) * k, anticipati: pick([0, ri(2, 30) * k]),
    impianti: ri(200, 900) * k, terreni: pick([0, ri(50, 300) * k]), brevetti: pick([0, ri(10, 100) * k]),
    fornitori: ri(20, 250) * k, tributari: ri(5, 40) * k, sospesi: pick([0, ri(2, 30) * k]), banche: pick([0, ri(10, 150) * k]),
    mutui: ri(50, 500) * k, tfr: ri(10, 120) * k, capitale: ri(50, 400) * k, riserve: ri(10, 300) * k, utile: ri(5, 80) * k,
  };
  v.fondo = rd(v.impianti * rf(0.2, 0.6), k);
  const miss = pick(['cassa', 'mutui', 'utile', 'fondo']);
  const att = () => v.cassa + v.crediti + v.rimanenze + v.anticipati + v.impianti - v.fondo + v.terreni + v.brevetti;
  const pas = () => v.fornitori + v.tributari + v.sospesi + v.banche + v.mutui + v.tfr;
  const cn = () => v.capitale + v.riserve + v.utile;
  v[miss] = 0;
  const gap = att() - pas() - cn();
  const val = miss === 'cassa' ? -gap : gap;
  const lim = { cassa: [5000, 300000], mutui: [30000, 900000], utile: [1000, 200000], fondo: [20000, v.impianti * 0.85] }[miss];
  if (val < lim[0] || val > lim[1]) return null;
  v[miss] = val;
  const AC = v.cassa + v.crediti + v.rimanenze + v.anticipati, IMN = v.impianti - v.fondo + v.terreni + v.brevetti;
  const PC = v.fornitori + v.tributari + v.sospesi + v.banche, PL = v.mutui + v.tfr, CN = cn();
  const DR = v.fornitori + v.tributari + v.sospesi + v.tfr, CCNO = AC - DR, DF = v.banche + v.mutui, CI = CCNO + IMN;
  const LIQ = AC / PC, IND = DF / CN;
  const elenco = shuffle(Object.keys(VOCI).filter(x => v[x] || x === miss)).map(x => `${VOCI[x]} ${x === miss ? '<b>?</b>' : e(v[x])}`).join('; ');
  const ia = ['cassa', 'crediti', 'rimanenze', 'anticipati', 'impianti', 'fondo', 'terreni', 'brevetti'].filter(x => v[x]);
  const ip = ['fornitori', 'tributari', 'sospesi', 'banche', 'mutui', 'tfr', 'capitale', 'riserve', 'utile'].filter(x => v[x]);
  const cell = x => [(x === 'fondo' ? '− ' : '') + VOCI[x] + (x === miss ? ' (mancante)' : ''), x === miss ? b(e(v[x])) : e(v[x])];
  const rows = [];
  for (let r = 0; r < Math.max(ia.length, ip.length); r++) rows.push([...(ia[r] ? cell(ia[r]) : ['', '']), ...(ip[r] ? cell(ip[r]) : ['', ''])]);
  rows.push([b('Totale attivo'), b(e(AC + IMN)), b('Totale passività e capitale netto'), b(e(PC + PL + CN))]);
  return {
    t: "Voce mancante, riclassificazione finanziaria e funzionale", tags: ['sp', 'indici'],
    text: `Saldi di fine esercizio (euro): ${elenco}. (a) Trova la voce mancante. (b) Riclassifica lo stato patrimoniale con il criterio finanziario e calcola l'indice di liquidità. (c) Riclassifica con il criterio funzionale: quanto valgono il capitale investito e l'indice di indebitamento debiti finanziari / capitale netto?`,
    sol: `<b>(a)</b> Si classificano le voci e si impone il duplice aspetto, attività = passività + capitale netto. Il fondo ammortamento si sottrae dagli impianti.` +
      tab(['Attività', '', 'Passività e capitale netto', ''], rows) +
      `${VOCI[miss]} = <b>${e(v[miss])}</b>.<br>` +
      `<b>(b)</b> Attività correnti = cassa, crediti, rimanenze${v.anticipati ? ', costi anticipati' : ''} = ${b(e(AC))} · immobilizzazioni nette = ${b(e(IMN))} · passività correnti = fornitori, debiti tributari${v.sospesi ? ', costi sospesi' : ''}${v.banche ? ', banche a breve' : ''} = ${b(e(PC))} · passività consolidate (mutui e TFR) = ${b(e(PL))} · capitale netto = ${b(e(CN))}.<br>Liquidità = ${e(AC)} / ${e(PC)} = <b>${x2(LIQ)}</b>.<br>` +
      `<b>(c)</b> Debiti di regolamento = fornitori + tributari${v.sospesi ? ' + costi sospesi' : ''} + TFR = ${e(DR)} → capitale circolante netto operativo = ${e(AC)} − ${e(DR)} = ${b(e(CCNO))} · debiti finanziari = ${v.banche ? 'banche a breve + ' : ''}mutui = ${b(e(DF))}.` +
      tab(['Funzionale: impieghi', '', 'Fonti', ''], [['Capitale circolante netto operativo', e(CCNO), 'Debiti finanziari', e(DF)], ['Immobilizzazioni nette', e(IMN), 'Capitale netto', e(CN)], [b('Capitale investito'), b(e(CI)), b('Totale'), b(e(DF + CN))]]) +
      `Indebitamento (debiti finanziari / capitale netto) = ${e(DF)} / ${e(CN)} = <b>${x2(IND)}</b> (quota dei debiti sulle fonti: ${p(DF / CI, 1)}).`,
    ans: [{ l: VOCI[miss], v: v[miss], u: '€' }, { l: 'Indice di liquidità', v: LIQ, u: 'x' }, { l: 'Capitale investito', v: CI, u: '€' }, { l: 'Indebitamento (debiti finanziari / capitale netto)', v: IND, u: 'x' }],
  };
}

/* ================================================================ 4 · macchinario: acquisto, ammortamento pro rata, vendita */
function gCespite() {
  const P = ri(4, 60) * 5000, ACC = rd(P * pick([0, 0.05, 0.1, 0.2]), 100), C = P + ACC;
  const n = pick([3, 4, 5, 6, 8, 10]), VR = rd(C * pick([0, 0, 0.1, 0.2]), 1000), B = C - VR, q = B / n;
  const Y = ri(2022, 2025), m = ri(1, 12), s = ri(1, Math.min(n, 3)), ms = ri(1, 12);
  const m1 = 13 - m, mt = m1 + 12 * (s - 1) + ms;
  if (mt >= 12 * n) return null;
  const anni = [[Y, m1]];
  for (let k = 1; k < s; k++) anni.push([Y + k, 12]);
  anni.push([Y + s, ms]);
  let F = 0;
  const quote = anni.map(([, mesi]) => Math.round(q * mesi / 12));
  const righe = anni.map(([y, mesi], j) => { F += quote[j]; return [j === anni.length - 1 ? `${y} (fino alla vendita)` : String(y), String(mesi), e(quote[j]), e(F)]; });
  const q1 = Math.round(q * m1 / 12), VN = C - F;
  const PV = rd(VN * rf(0.4, 1.3), 500), PM = PV - VN;
  if (Math.abs(PM) < 300) return null;
  const meta = rnd() < 0.5;
  const acq = meta ? scr(['Macchinari', C, 0], ['Cassa', 0, C / 2], ['Debiti verso fornitori', 0, C / 2]) : scr(['Macchinari', C, 0], ['Cassa', 0, C]);
  const vend = PM > 0 ? scr(['Cassa', PV, 0], ['Fondo ammortamento', F, 0], ['Macchinari', 0, C], ['Plusvalenza', 0, PM])
    : scr(['Cassa', PV, 0], ['Fondo ammortamento', F, 0], ['Minusvalenza', -PM, 0], ['Macchinari', 0, C]);
  return {
    t: "Macchinario: acquisto, ammortamento pro rata e vendita", tags: ['cespiti', 'scritture'],
    text: `Il 1° ${MESI[m - 1]} ${Y} un'impresa acquista un macchinario a ${e(P)}${ACC ? `, più ${e(ACC)} di trasporto e installazione` : ''}, pagando ${meta ? 'metà in contanti e metà a 90 giorni' : 'in contanti'}. Vita utile ${n} anni, valore residuo ${VR ? e(VR) : 'nullo'}, ammortamento lineare a mesi interi (il mese di acquisto conta per intero). Il ${fineMese(ms, Y + s)} ${MESI[ms - 1]} ${Y + s} il macchinario viene venduto in contanti a ${e(PV)}. Registra l'acquisto, gli ammortamenti e la vendita e calcola la plusvalenza o la minusvalenza.`,
    sol: `Costo storico = ${ACC ? `${e(P)} + ${e(ACC)} = ` : ''}<b>${e(C)}</b>${ACC ? ' (gli oneri accessori si capitalizzano)' : ''} · base ammortizzabile = ${e(C)} − ${e(VR)} = ${e(B)} · quota annua = ${e(B)} / ${n} = <b>${f(q, q % 1 ? 2 : 0)}</b>, cioè ${f(q / 12, 2)} al mese.<br><b>Acquisto</b>` + acq +
      `<b>Ammortamenti</b> (ogni 31/12, e alla data di vendita per i mesi dell'ultimo anno): dare Ammortamento / avere Fondo ammortamento.` +
      tab(['Anno', 'Mesi', 'Quota', 'Fondo'], righe) +
      `Primo anno: ${f(q, q % 1 ? 2 : 0)} × ${m1}/12 = <b>${e(q1)}</b>. Alla vendita il fondo è <b>${e(F)}</b> e il valore netto ${e(C)} − ${e(F)} = <b>${e(VN)}</b>. ` +
      `Prezzo ${e(PV)} ${PM > 0 ? '>' : '<'} valore netto → <b>${PM > 0 ? 'plusvalenza' : 'minusvalenza'} di ${e(Math.abs(PM))}</b>.<br><b>Vendita</b> (si stornano il bene e il suo fondo)` + vend +
      tcs(tc('Macchinari', [[C, `1/${m}/${String(Y).slice(2)}`]], [[C, 'vendita']], 'saldo 0'), tc('Fondo ammortamento', [[F, 'vendita']], anni.map(([y], j) => [quote[j], String(y)]), 'saldo 0'),
        PM > 0 ? tc('Plusvalenza (conto economico)', [], [[PM, '']]) : tc('Minusvalenza (conto economico)', [[-PM, '']], [])),
    ans: [{ l: 'Costo storico', v: C, u: '€' }, { l: 'Quota del primo anno', v: q1, u: '€' }, { l: 'Fondo alla vendita', v: F, u: '€' }, { l: 'Plusvalenza (+) o minusvalenza (−)', v: PM, u: '€' }],
  };
}

/* ================================================================ 5 · quattro metodi di ammortamento */
const SCEN = [['lin', "il macchinario offre prestazioni costanti per tutta la vita utile", "il <b>lineare</b>: i benefici sono uguali ogni anno, quindi anche le quote"],
  ['acc', "la sua tecnologia invecchia in fretta e la manutenzione crescerà negli anni", "l'<b>accelerato</b>: il bene rende di più da nuovo e quote alte all'inizio compensano le manutenzioni crescenti degli ultimi anni, rendendo stabile il costo totale d'uso"],
  ['dec', "la nuova linea entrerà a regime gradualmente, con volumi crescenti", "il <b>decelerato</b>: i benefici crescono nel tempo e le quote li seguono (è il meno usato, perché rinvia i costi)"],
  ['uni', "l'usura dipende soprattutto dai pezzi lavorati, che cambieranno molto da un anno all'altro", "quello <b>per unità prodotte</b>: la quota segue l'uso effettivo e diventa un costo variabile"]];
function gMetodi() {
  const C = ri(6, 60) * 5000, VR = rd(C * pick([0, 0.1, 0.2]), 1000), n = pick([3, 4]), B = C - VR, S = n * (n + 1) / 2;
  if (B % S || B % n) return null;
  const rate = pick([0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), U = B / rate;
  if (U % 100) return null;
  const w = Array.from({ length: n }, () => rf(0.5, 1.5)), sw = sum(w);
  const u = w.map(x => rd(U * x / sw, 100));
  u[n - 1] = U - sum(u.slice(0, -1));
  if (u[n - 1] <= 0) return null;
  const M = { lin: Array(n).fill(B / n), acc: [...Array(n)].map((_, k) => B * (n - k) / S), dec: [...Array(n)].map((_, k) => B * (k + 1) / S), uni: u.map(x => x * rate) };
  const cum = a => a.map((_, k) => sum(a.slice(0, k + 1)));
  const FM = { lin: cum(M.lin), acc: cum(M.acc), dec: cum(M.dec), uni: cum(M.uni) };
  const keys = ['lin', 'acc', 'dec', 'uni'];
  const rows = [];
  for (let k = 0; k < n; k++) rows.push([`Quota · anno ${k + 1}`, ...keys.map(m => e(M[m][k]))]);
  for (let k = 0; k < n; k++) rows.push([`<b>Fondo</b> · anno ${k + 1}`, ...keys.map(m => k === n - 1 ? b(e(FM[m][k])) : e(FM[m][k]))]);
  for (let k = 0; k < n; k++) rows.push([`Netto · anno ${k + 1}`, ...keys.map(m => e(C - FM[m][k]))]);
  const sc = pick(SCEN), fr = [...Array(n)].map((_, k) => `${n - k}/${S}`).join(', '), fc = [...Array(n)].map((_, k) => `${k + 1}/${S}`).join(', ');
  return {
    t: "Quattro piani di ammortamento a confronto", tags: ['cespiti'],
    text: `Un macchinario costa ${e(C)}, ha una vita utile di ${n} anni e un valore residuo ${VR ? 'di ' + e(VR) : 'nullo'}. Si stima che lavorerà in tutto ${e(U)} pezzi: ${u.map(e).join(', ')} negli anni da 1 a ${n}. (a) Calcola anno per anno quota, fondo ammortamento e valore netto con il metodo lineare, accelerato (somma degli anni), decelerato (quote crescenti) e per unità prodotte. (b) Quale metodo sceglieresti sapendo che ${sc[1]}?`,
    sol: `Base ammortizzabile = ${e(C)} − ${e(VR)} = <b>${e(B)}</b>: con ogni metodo il fondo arriva a ${e(B)} e il valore netto finale è ${e(VR)}.<br>` +
      `Regole: lineare ${e(B)} / ${n} = ${e(B / n)} · accelerato, somma degli anni (1 + … + ${n} = ${S}): ${fr} · decelerato: ${fc} · per unità: ${e(B)} / ${e(U)} pezzi = ${f(rate, rate % 1 ? 2 : 0)} € a pezzo.` +
      tab(['', 'Lineare', 'Accelerato', 'Decelerato', 'Per unità'], rows, 'mtab nums') +
      `Ogni anno la scrittura è dare Ammortamento / avere Fondo ammortamento. <b>(b)</b> Sceglierei ${sc[2]}. Il criterio è sempre la competenza: il costo del bene va distribuito come i benefici che produce.`,
    ans: [{ l: 'Quota anno 1, accelerato', v: M.acc[0], u: '€' }, { l: 'Fondo fine anno 2, decelerato', v: FM.dec[1], u: '€' }, { l: 'Quota anno 2, per unità', v: M.uni[1], u: '€' }, { l: 'Valore netto fine anno 1, lineare', v: C - FM.lin[0], u: '€' }],
  };
}

/* ================================================================ 6 · FIFO, LIFO e costo medio */
function gLifo() {
  const dir = pick([1, -1]);
  const c0 = ri(8, 40), c1 = c0 + dir * ri(1, 6), c2 = c1 + dir * ri(1, 6);
  if (c2 < 2) return null;
  const q0 = ri(2, 10) * 100, q1 = ri(2, 10) * 100, q2 = ri(2, 10) * 100, Q = q0 + q1 + q2;
  const qs = ri(Math.ceil((q0 + 100) / 50), Math.floor((Q - 100) / 50)) * 50;
  const pv = Math.ceil(Math.max(c0, c1, c2) * rf(1.3, 1.9));
  const L = [[q0, c0, 'iniziali'], [q1, c1, '1° acquisto'], [q2, c2, '2° acquisto']];
  const take = ls => { let r = qs, cost = 0; const used = []; for (const [q, c] of ls) { const t = Math.min(q, r); if (t > 0) { cost += t * c; used.push(`${e(t)} × ${c}`); r -= t; } } return [cost, used.join(' + ')]; };
  const [cf, uf] = take(L), [cl, ul] = take(L.slice().reverse());
  const TOT = q0 * c0 + q1 * c1 + q2 * c2, avg = TOT / Q, cm = qs * avg, RIC = qs * pv, t = 0.24;
  const col = c => [RIC, c, RIC - c, (RIC - c) * t, TOT - c];
  const V = { F: col(cf), L: col(cl), M: col(cm) };
  const lab = ['Ricavi', '− Costo del venduto', '<b>Margine lordo</b>', 'IRES al 24%', 'Rimanenze finali'];
  const rows = lab.map((l, k) => [l, ...['F', 'L', 'M'].map(m => k === 2 ? b(e(V[m][k])) : e(V[m][k]))]);
  const low = dir > 0 ? 'LIFO' : 'FIFO';
  return {
    t: "FIFO, LIFO e costo medio: costo del venduto, rimanenze e imposte", tags: ['rimanenze'],
    text: `Rimanenze iniziali: ${e(q0)} unità a ${c0} € l'una. Durante l'anno si acquistano ${e(q1)} unità a ${c1} € e poi ${e(q2)} unità a ${c2} €. Si vendono ${e(qs)} unità a ${pv} € l'una (inventario periodico). (a) Calcola costo del venduto e rimanenze finali con FIFO, LIFO e costo medio ponderato. (b) Con un'IRES del 24% sul margine lordo, quale metodo fa pagare meno imposte e perché?`,
    sol: `Merce disponibile: ${e(Q)} unità per ${e(q0 * c0)} + ${e(q1 * c1)} + ${e(q2 * c2)} = <b>${e(TOT)}</b>; restano ${e(Q - qs)} unità.<br>` +
      `<b>FIFO</b> (escono per prime le unità più vecchie): ${uf} = <b>${e(cf)}</b> → rimanenze ${e(TOT)} − ${e(cf)} = ${e(TOT - cf)}.<br>` +
      `<b>LIFO</b> (escono per prime le ultime acquistate): ${ul} = <b>${e(cl)}</b> → rimanenze ${e(TOT - cl)}.<br>` +
      `<b>Costo medio ponderato</b>: ${e(TOT)} / ${e(Q)} = ${f(avg, 2)} € a unità → costo del venduto ${e(qs)} × ${f(avg, 2)} = <b>${e(cm)}</b> → rimanenze ${e(TOT - cm)}.` +
      tab(['', 'FIFO', 'LIFO', 'Costo medio'], rows, 'mtab nums') +
      `<b>(b)</b> I prezzi sono ${dir > 0 ? '<b>in aumento</b>: le unità più recenti sono le più care. Il LIFO le manda nel costo del venduto' : '<b>in calo</b>: le unità più vecchie sono le più care. Il FIFO le manda nel costo del venduto'}, quindi dà il costo del venduto più alto, il margine più basso e l'<b>IRES più bassa</b>: conviene il <b>${low}</b>. Il costo medio sta in mezzo. È una differenza temporale: le rimanenze più basse faranno un costo del venduto più basso quando saranno vendute, quindi le imposte si rinviano, non si eliminano.`,
    ans: [{ l: 'Costo del venduto FIFO', v: cf, u: '€' }, { l: 'Costo del venduto LIFO', v: cl, u: '€' }, { l: 'Costo del venduto, costo medio', v: cm, u: '€' }, { l: 'Rimanenze finali FIFO', v: TOT - cf, u: '€' }],
  };
}

/* ================================================================ 7 · crediti e svalutazione */
function gCrediti() {
  const V = ri(10, 200) * 1000, qc = pick([0.5, 0.6, 0.75, 1]), CR = V * qc, CA = V - CR;
  const CDV = rd(V * rf(0.5, 0.8), 500), inc = pick([0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), INC = CR * inc, RES = CR - INC;
  const s = pick([0.02, 0.03, 0.04, 0.05]), stor = rnd() < 0.5, base = ri(20, 200) * 1000;
  const stxt = stor ? `si stima la perdita con l'esperienza passata: negli anni precedenti, su ${e(base)} di crediti, ne sono stati persi ${e(base * s)}` : `si stima un rischio di insolvenza del ${p(s, 0)} sul credito residuo`;
  const SV = Math.round(RES * s), NET = RES - SV, EFF = V - CDV - SV;
  const parte = rnd() < 0.6, Z = parte ? rd(RES * rf(0.5, 0.9), 500) : RES, Lp = RES - Z;
  const a = ri(1, 6), c = ri(a + 1, 11);
  let anno2;
  if (!parte) anno2 = `Il cliente paga tutto: ${scr(['Cassa', RES, 0], ['Crediti verso clienti', 0, RES])}Il fondo non serve più e si chiude: ${scr(['Fondo svalutazione crediti', SV, 0], ['Sopravvenienze attive', 0, SV])}`;
  else if (Lp > SV) anno2 = `Il cliente paga ${e(Z)} e il resto (${e(Lp)}) è perso: il fondo copre ${e(SV)}, l'eccedenza è una perdita dell'anno. ${scr(['Cassa', Z, 0], ['Fondo svalutazione crediti', SV, 0], ['Perdita su crediti', Lp - SV, 0], ['Crediti verso clienti', 0, RES])}`;
  else anno2 = `Il cliente paga ${e(Z)} e il resto (${e(Lp)}) è perso: il fondo basta e la parte che avanza si chiude. ${scr(['Cassa', Z, 0], ['Fondo svalutazione crediti', SV, 0], ['Crediti verso clienti', 0, RES], ...(SV - Lp > 0 ? [['Sopravvenienze attive', 0, SV - Lp]] : []))}`;
  return {
    t: "Vendita a credito, incasso parziale e svalutazione dei crediti", tags: ['crediti', 'scritture'],
    text: `${aMese(a)} un'impresa vende per ${e(V)} merce che le era costata ${e(CDV)}: ${qc === 1 ? 'tutta a credito' : `il ${p(qc, 0)} a credito e il resto in contanti`}. ${aMese(c)} il cliente paga il ${p(inc, 0)} del credito. A fine anno ${stxt}. L'anno dopo il cliente ${parte ? `paga ${e(Z)} e poi fallisce: il resto è perso` : 'paga tutto il residuo'}. (a) Registra le operazioni dei due anni. (b) Quanto valgono i crediti netti nel bilancio del primo anno? (c) Qual è l'effetto di queste operazioni sul risultato del primo anno?`,
    sol: `<b>${MESI[a - 1][0].toUpperCase() + MESI[a - 1].slice(1)}</b> ` + scr(...(CA ? [['Cassa', CA, 0]] : []), ['Crediti verso clienti', CR, 0], ['Ricavi di vendita', 0, V], ['Costo del venduto', CDV, 0], ['Merci', 0, CDV]) +
      `<b>${MESI[c - 1][0].toUpperCase() + MESI[c - 1].slice(1)}</b>: ${p(inc, 0)} × ${e(CR)} = ${e(INC)} ` + scr(['Cassa', INC, 0], ['Crediti verso clienti', 0, INC]) +
      `Credito residuo ${e(CR)} − ${e(INC)} = ${b(e(RES))}.<br><b>31/12</b>: ${stor ? `tasso di perdita = ${e(base * s)} / ${e(base)} = ${p(s, 0)}; ` : ''}svalutazione = ${p(s, 0)} × ${e(RES)} = <b>${e(SV)}</b> ` + scr(['Costo per svalutazione crediti', SV, 0], ['Fondo svalutazione crediti', 0, SV]) +
      `Si rileva subito per prudenza e per competenza: la perdita stimata appartiene all'anno del ricavo.<br>` +
      `<b>(b)</b> Crediti netti = ${e(RES)} − ${e(SV)} = <b>${e(NET)}</b> (valore di presunto realizzo).<br><b>(c)</b> Ricavi ${e(V)} − costo del venduto ${e(CDV)} − svalutazione ${e(SV)} = <b>${e(EFF)}</b> prima delle imposte.<br><b>Anno dopo</b>: ${anno2}` +
      tcs(tc('Crediti verso clienti', [[CR, MESI[a - 1].slice(0, 3) + '.']], [[INC, MESI[c - 1].slice(0, 3) + '.'], [Z, 'anno 2'], ...(Lp ? [[Lp, 'perso']] : [])], 'saldo 0'), tc('Fondo svalutazione crediti', [[SV, 'anno 2']], [[SV, '31/12']], 'saldo 0')),
    ans: [{ l: 'Svalutazione al 31/12', v: SV, u: '€' }, { l: 'Crediti netti in bilancio', v: NET, u: '€' }, { l: 'Effetto sul risultato del primo anno', v: EFF, u: '€' }],
  };
}

/* ================================================================ 8 · conto economico, margine di contribuzione, pareggio */
function gCE() {
  const RIC = ri(20, 400) * 5000, ml = ri(30, 70) / 100, CDV = RIC * (1 - ml), ML = RIC - CDV;
  const CP = rd(RIC * rf(0.05, ml - 0.05), 500), UO = ML - CP;
  if (UO <= 0) return null;
  const ofp = ri(1, 5) / 100, OF = RIC * ofp, aree = rnd() < 0.5;
  const ACC = aree ? pick([1, -1]) * rd(RIC * rf(0.005, 0.03), 500) : 0, STR = aree ? pick([1, -1]) * rd(RIC * rf(0.002, 0.02), 500) : 0;
  const UAI = UO + ACC - OF + STR;
  if (UAI <= 0 || (aree && (!ACC || !STR))) return null;
  const t = pick([0.24, 0.28, 0.3, 0.4]), IMP = UAI * t, RN = UAI - IMP;
  const fis = pick([0.3, 0.4, 0.5, 0.6]), COP = CDV + CP, CF = COP * fis, CV = COP - CF, MDC = RIC - CV, mdcp = MDC / RIC, BEP = CF / mdcp;
  const roe = pick([0, 0, 0.08, 0.1, 0.12, 0.15, 0.2]), CN = roe ? RN / roe : 0;
  const rows = [['Ricavi', RIC], [`− Costo del venduto (${p(1 - ml, 0)})`, CDV], [`= Margine lordo (${p(ml, 0)})`, ML], ['− Costi di periodo', CP], [aree ? '= Risultato operativo della gestione caratteristica' : '= Risultato operativo', UO]];
  if (aree) rows.push([`${ACC > 0 ? '+' : '−'} Gestione accessoria`, Math.abs(ACC)], ['= Risultato operativo aziendale', UO + ACC]);
  rows.push([`− Oneri finanziari (${p(ofp, 0)} dei ricavi)`, OF]);
  if (aree) rows.push(['= Risultato della gestione ordinaria', UO + ACC - OF], [`${STR > 0 ? '+' : '−'} Gestione straordinaria`, Math.abs(STR)]);
  rows.push(['= Reddito ante imposte', UAI], [`− Imposte (${p(t, 0)})`, IMP], ['= Reddito netto', RN]);
  const ans = [{ l: 'Risultato operativo', v: UO, u: '€' }, { l: 'Reddito netto', v: RN, u: '€' }, { l: 'Margine di contribuzione', v: MDC, u: '€' }, { l: 'Ricavi di pareggio', v: BEP, u: '€' }];
  if (roe) ans.push({ l: 'Capitale netto (c)', v: CN, u: '€' });
  return {
    t: aree ? "Conto economico per aree, margine di contribuzione e pareggio" : "Conto economico a costo del venduto e a margine di contribuzione", tags: ['ce'],
    text: `Ricavi ${e(RIC)}; margine lordo pari al ${p(ml, 0)} dei ricavi; costi di periodo ${e(CP)}; ${aree ? `gestione accessoria ${sg(ACC)}; gestione straordinaria ${sg(STR)}; ` : ''}oneri finanziari pari al ${p(ofp, 0)} dei ricavi; aliquota fiscale ${p(t, 0)} sul reddito ante imposte. (a) Costruisci il conto economico a costo del venduto${aree ? ' per aree di gestione, con tutti i risultati intermedi' : ''}. (b) Sapendo che il ${p(fis, 0)} dei costi operativi (costo del venduto + costi di periodo) è fisso e il resto variabile, ripresenta il risultato operativo a margine di contribuzione e calcola i ricavi di pareggio.${roe ? ` (c) Se il ROE è ${p(roe, 0)}, quanto vale il capitale netto?` : ''}`,
    sol: `<b>(a)</b>` + conto(rows) +
      `<b>(b)</b> Costi operativi = ${e(CDV)} + ${e(CP)} = ${e(COP)} → fissi ${p(fis, 0)} = <b>${e(CF)}</b>, variabili = <b>${e(CV)}</b>.` +
      conto([['Ricavi', RIC], ['− Costi variabili', CV], [`= Margine di contribuzione (${p(mdcp, 1)})`, MDC], ['− Costi fissi', CF], ['= Risultato operativo', MDC - CF]]) +
      `Il risultato operativo è lo stesso (${e(UO)}); cambia l'informazione: ogni euro di ricavi in più porta ${f(mdcp, 2)} € di margine. Ricavi di pareggio = costi fissi / margine di contribuzione % = ${e(CF)} / ${f(mdcp, 4)} = <b>${e(BEP)}</b> (margine di sicurezza: ${p(1 - BEP / RIC, 1)} dei ricavi).` +
      (roe ? `<br><b>(c)</b> capitale netto = reddito netto / ROE = ${e(RN)} / ${f(roe, 2)} = <b>${e(CN)}</b>.` : ''),
    ans,
  };
}

/* ================================================================ 9 · flusso dei costi di produzione */
function gProd() {
  const k = 1000;
  const MPi = ri(5, 100) * k, ACQ = ri(20, 300) * k, MPf = ri(5, 100) * k, MPU = MPi + ACQ - MPf;
  const MOD = ri(10, 200) * k, CIP = ri(10, 150) * k, CPP = MPU + MOD + CIP;
  const SLi = ri(5, 120) * k, SLf = ri(5, 120) * k, CBP = SLi + CPP - SLf;
  const PFi = ri(5, 150) * k, PFf = ri(5, 150) * k, CDV = PFi + CBP - PFf;
  if (MPU <= 0 || CBP <= 0 || CDV <= 0) return null;
  const RIC = rd(CDV * rf(1.2, 1.8), k);
  return {
    t: "Il flusso dei costi in un'impresa di produzione", tags: ['rimanenze', 'scritture'],
    text: `Un'impresa di produzione ha: materie prime iniziali ${e(MPi)}, acquisti di materie prime ${e(ACQ)}, materie prime finali ${e(MPf)}; manodopera diretta ${e(MOD)}; costi indiretti di produzione ${e(CIP)}; semilavorati iniziali ${e(SLi)} e finali ${e(SLf)}; prodotti finiti iniziali ${e(PFi)} e finali ${e(PFf)}; ricavi di vendita ${e(RIC)}. Calcola materie prime utilizzate, costo di produzione del periodo, costo dei beni prodotti, costo del venduto e margine lordo, e rappresenta il flusso nei conti a T.`,
    sol: `Materie prime utilizzate = ${e(MPi)} + ${e(ACQ)} − ${e(MPf)} = <b>${e(MPU)}</b><br>` +
      `Costo di produzione del periodo = materie prime utilizzate + manodopera diretta + costi indiretti = ${e(MPU)} + ${e(MOD)} + ${e(CIP)} = <b>${e(CPP)}</b><br>` +
      `Costo dei beni prodotti = semilavorati iniziali + costo di produzione − semilavorati finali = ${e(SLi)} + ${e(CPP)} − ${e(SLf)} = <b>${e(CBP)}</b><br>` +
      `Costo del venduto = prodotti finiti iniziali + costo dei beni prodotti − prodotti finiti finali = ${e(PFi)} + ${e(CBP)} − ${e(PFf)} = <b>${e(CDV)}</b><br>` +
      `Margine lordo = ${e(RIC)} − ${e(CDV)} = <b>${e(RIC - CDV)}</b> (${p((RIC - CDV) / RIC, 1)} dei ricavi).<br>` +
      `Scritture del flusso: ` + scr(['Semilavorati', MPU, 0], ['Materie prime', 0, MPU], ['Semilavorati', MOD + CIP, 0], ['Cassa, debiti, fondi ammortamento…', 0, MOD + CIP], ['Prodotti finiti', CBP, 0], ['Semilavorati', 0, CBP], ['Costo del venduto', CDV, 0], ['Prodotti finiti', 0, CDV]) +
      tcs(tc('Materie prime', [[MPi, 'iniziali'], [ACQ, 'acquisti']], [[MPU, 'a semilavorati']], 'saldo ' + e(MPf)), tc('Semilavorati', [[SLi, 'iniziali'], [MPU, 'Materie prime'], [MOD, 'Manodopera diretta'], [CIP, 'indiretti']], [[CBP, 'a prodotti finiti']], 'saldo ' + e(SLf)), tc('Prodotti finiti', [[PFi, 'iniziali'], [CBP, 'prodotti']], [[CDV, 'venduti']], 'saldo ' + e(PFf))) +
      `Sono costi di prodotto: restano nelle rimanenze finché il prodotto non è venduto; i costi commerciali e amministrativi sono costi di periodo e non passano da questi conti.`,
    ans: [{ l: 'Materie prime utilizzate', v: MPU, u: '€' }, { l: 'Costo di produzione del periodo', v: CPP, u: '€' }, { l: 'Costo dei beni prodotti', v: CBP, u: '€' }, { l: 'Costo del venduto', v: CDV, u: '€' }],
  };
}

/* ================================================================ 10 · leva finanziaria su due anni */
function gLeva() {
  const t = pick([0.24, 0.3]);
  const CN1 = ri(20, 80) * 10, DF1 = rd(CN1 * rf(0.2, 1), 10), i1 = ri(2, 6) / 100, OF1 = DF1 * i1;
  const RN1 = Math.round(rf(0.06, 0.16) * (CN1 + DF1) - OF1 * (1 - t));
  const CN2 = rd(CN1 * rf(1, 1.15), 10), DF2 = rd(DF1 * rf(1.3, 2.6), 10), i2 = Math.max(0.01, i1 + pick([-0.01, 0, 0, 0.01])), OF2 = DF2 * i2;
  const RN2 = Math.round(rf(0.7, 1.15) * ((RN1 + OF1 * (1 - t)) / (CN1 + DF1)) * (CN2 + DF2) - OF2 * (1 - t));
  if (RN1 <= 0 || RN2 <= 0) return null;
  const obj = pick([0.05, 0.1]);
  const yr = (CN, DF, RN, OF) => { const ROE = RN / CN, CI = CN + DF, ROCE = (RN + OF * (1 - t)) / CI, kn = OF * (1 - t) / DF, lev = DF / CN; return { ROE, CI, ROCE, kn, lev }; };
  const A = yr(CN1, DF1, RN1, OF1), B = yr(CN2, DF2, RN2, OF2), var_ = B.ROE / A.ROE - 1, ok = var_ >= obj;
  const lv = (Y, n) => `anno ${n}: ${p(Y.ROCE, 2)} + (${p(Y.ROCE, 2)} − ${p(Y.kn, 2)}) × ${f(Y.lev, 3)} = ${p(Y.ROCE + (Y.ROCE - Y.kn) * Y.lev, 2)}`;
  const opMeglio = B.ROCE > A.ROCE;
  return {
    t: "Leva finanziaria: il ROE è cambiato per la gestione o per il debito?", tags: ['indici', 'leva'],
    text: `Migliaia di euro, anno 1 → anno 2: debiti finanziari ${e(DF1)} → ${e(DF2)}; capitale netto ${e(CN1)} → ${e(CN2)}; reddito netto ${e(RN1)} → ${e(RN2)}; interessi passivi ${f(OF1, 1)} → ${f(OF2, 1)}; aliquota ${p(t, 0)}. (a) L'obiettivo era aumentare del ${p(obj, 0)} la redditività degli azionisti: è stato raggiunto? (b) Come si spiega la variazione del ROE? Dal punto di vista operativo la gestione è migliorata?`,
    sol: `<b>(a)</b> ROE = reddito netto / capitale netto: anno 1 ${e(RN1)} / ${e(CN1)} = <b>${p(A.ROE, 2)}</b>; anno 2 ${e(RN2)} / ${e(CN2)} = <b>${p(B.ROE, 2)}</b>. Variazione relativa ${p(var_, 1)} → obiettivo <b>${ok ? 'raggiunto' : 'non raggiunto'}</b>` +
      ` (se per «${p(obj, 0)}» si intendessero punti percentuali servirebbe un ROE di ${p(A.ROE + obj, 2)}: ${B.ROE >= A.ROE + obj ? 'raggiunto' : 'non raggiunto'}).<br>` +
      `<b>(b)</b> capitale investito = debiti finanziari + capitale netto: ${e(A.CI)} → ${e(B.CI)}. ROCE = (reddito netto + oneri finanziari × (1 − t)) / capitale investito: anno 1 (${e(RN1)} + ${f(OF1 * (1 - t), 2)}) / ${e(A.CI)} = <b>${p(A.ROCE, 2)}</b>; anno 2 (${e(RN2)} + ${f(OF2 * (1 - t), 2)}) / ${e(B.CI)} = <b>${p(B.ROCE, 2)}</b> → la gestione operativa è <b>${opMeglio ? 'migliorata' : 'peggiorata'}</b>.<br>` +
      `Costo netto del debito i × (1 − t): ${p(A.kn, 2)} → ${p(B.kn, 2)}; debiti finanziari / capitale netto: ${f(A.lev, 3)} → ${f(B.lev, 3)}. Verifica con la leva, ROE = ROCE + (ROCE − i(1 − t)) × debiti finanziari / capitale netto: ${lv(A, 1)}; ${lv(B, 2)} ✔<br>` +
      (B.ROE > A.ROE && !opMeglio ? `Il ROE sale anche se il ROCE scende: il merito è del <b>maggiore indebitamento</b>, che rende più del suo costo (ROCE > i(1 − t)). Più rendimento per i soci, ma con più rischio e una gestione meno redditizia.`
        : B.ROE > A.ROE ? `Il ROE sale sia perché la gestione rende di più sia per l'effetto della leva, cresciuta con l'indebitamento.`
          : `Il ROE scende: ${opMeglio ? 'la gestione è migliorata, ma la leva non basta a compensare il costo del debito' : 'la gestione rende meno e la leva amplifica il peggioramento'}.`),
    ans: [{ l: 'ROE anno 1', v: A.ROE, u: '%' }, { l: 'ROE anno 2', v: B.ROE, u: '%' }, { l: 'ROCE anno 1', v: A.ROCE, u: '%' }, { l: 'ROCE anno 2', v: B.ROCE, u: '%' }],
  };
}

/* ================================================================ 11 · costi anticipati e costi sospesi */
function gAssest() {
  const [cosa, costo] = pick([['una polizza assicurativa annuale', 'Costo assicurazione'], ["l'affitto di un magazzino per i dodici mesi successivi", 'Costo per affitti'], ['un canone annuale di manutenzione', 'Costo di manutenzione']]);
  const A = ri(1, 30) * 1200, m = ri(2, 12), COMP = A * (13 - m) / 12, RES = A - COMP;
  const M = ri(5, 50) * 10000, i = ri(2, 6) / 100, m2 = ri(1, 12), mesi = 13 - m2, INT = M * i * mesi / 12, RATA = M * i;
  return {
    t: "Scritture di assestamento: costi anticipati e costi sospesi", tags: ['scritture', 'chiusura'],
    text: `(a) Il 1° ${MESI[m - 1]} un'impresa paga in contanti ${e(A)} per ${cosa}, che copre i dodici mesi successivi. (b) L'impresa ha un mutuo di ${e(M)} al ${p(i, 0)} annuo; gli interessi si pagano ogni anno il 1° ${MESI[m2 - 1]} per i dodici mesi precedenti. Registra le operazioni e le scritture di assestamento al 31/12 e indica gli effetti su conto economico e stato patrimoniale.`,
    sol: `<b>(a)</b> Al pagamento ` + scr(['Costi anticipati', A, 0], ['Cassa', 0, A]) +
      `Al 31/12 sono di competenza ${13 - m} mesi (da ${MESI[m - 1]} a dicembre): ${e(A)} × ${13 - m}/12 = <b>${e(COMP)}</b> ` + scr([costo, COMP, 0], ['Costi anticipati', 0, COMP]) +
      `Nel conto economico ${e(COMP)} di costo; nello stato patrimoniale restano <b>${e(RES)}</b> di costi anticipati (attività corrente, il risconto attivo del codice civile), che diventeranno costo l'anno dopo.<br>` +
      `<b>(b)</b> Interessi annui = ${p(i, 0)} × ${e(M)} = ${e(RATA)}. Al 31/12 sono maturati, e non ancora pagati, ${mesi} mesi (dal 1° ${MESI[m2 - 1]}): ${e(RATA)} × ${mesi}/12 = <b>${e(INT)}</b> ` + scr(['Interessi passivi', INT, 0], ['Costi sospesi (da pagare)', 0, INT]) +
      `È un costo dell'anno anche se si pagherà dopo (competenza); nello stato patrimoniale è una passività corrente (il rateo passivo). ` +
      (mesi < 12 ? `Il 1° ${MESI[m2 - 1]} dell'anno dopo si pagano ${e(RATA)}: ${e(INT)} chiudono i costi sospesi e ${e(RATA - INT)} sono interessi del nuovo anno. ` + scr(['Costi sospesi (da pagare)', INT, 0], ['Interessi passivi', RATA - INT, 0], ['Cassa', 0, RATA])
        : `Il 1° gennaio dell'anno dopo si pagano ${e(RATA)}, che chiudono interamente i costi sospesi. ` + scr(['Costi sospesi (da pagare)', INT, 0], ['Cassa', 0, RATA])),
    ans: [{ l: 'Costo di competenza (a)', v: COMP, u: '€' }, { l: 'Costi anticipati al 31/12', v: RES, u: '€' }, { l: 'Interessi maturati al 31/12', v: INT, u: '€' }],
  };
}

/* ================================================================ 12 · giorni di incasso e di magazzino */
function gEff() {
  const V = ri(20, 500) * 10000, pc = pick([0, 0.2, 0.25, 0.3, 0.4, 0.5]), VC = V * (1 - pc);
  const CR = rd(VC / 365 * ri(25, 120), 1000), CDV = rd(V * rf(0.4, 0.8), 1000), RIM = rd(CDV / 365 * ri(20, 150), 1000), CI = rd(V * rf(0.4, 1.5), 10000);
  if (CR <= 0 || RIM <= 0) return null;
  const GI = CR / (VC / 365), GIt = CR / (V / 365), ROT = CDV / RIM, GM = 365 / ROT, RCI = V / CI;
  return {
    t: "Indici di efficienza: giorni di incasso, rotazione delle rimanenze e del capitale investito", tags: ['indici', 'crediti'],
    text: `Nell'anno un'impresa ha venduto per ${e(V)}${pc ? `, incassando subito il ${p(pc, 0)}` : ', tutto a credito'}. A fine anno i crediti verso clienti sono ${e(CR)}, le rimanenze ${e(RIM)}; il costo del venduto è ${e(CDV)} e il capitale investito ${e(CI)}. Calcola (a) i giorni di incasso dei crediti, (b) la rotazione delle rimanenze e i giorni di magazzino, (c) la rotazione del capitale investito. Che cosa indicano?`,
    sol: `<b>(a)</b> ${pc ? `Vendite a credito = ${p(1 - pc, 0)} × ${e(V)} = ${e(VC)}; ` : ''}vendite a credito giornaliere = ${e(VC)} / 365 = ${f(VC / 365, 2)} → giorni di incasso = ${e(CR)} / ${f(VC / 365, 2)} = <b>${f(GI, 1)} giorni</b>: in media i clienti pagano dopo circa ${f(GI, 0)} giorni.${pc ? ` (Con le vendite totali verrebbero ${f(GIt, 1)} giorni, ma il dato sulla parte incassata subito serve proprio a usare le sole vendite a credito.)` : ''}<br>` +
      `<b>(b)</b> Rotazione delle rimanenze = costo del venduto / rimanenze = ${e(CDV)} / ${e(RIM)} = <b>${x2(ROT)}</b> volte l'anno → giorni di magazzino = 365 / ${x2(ROT)} = <b>${f(GM, 1)} giorni</b>. Si usa il costo del venduto perché anche le rimanenze sono valutate al costo.<br>` +
      `<b>(c)</b> Rotazione del capitale investito = ricavi / capitale investito = ${e(V)} / ${e(CI)} = <b>${x2(RCI)}</b>: ogni euro investito genera ${x2(RCI)} € di ricavi.<br>` +
      `Insieme: il denaro resta fermo in magazzino per circa ${f(GM, 0)} giorni e nei crediti per altri ${f(GI, 0)} (ciclo di circa ${f(GM + GI, 0)} giorni). Meno giorni significa meno capitale circolante da finanziare e, a parità di margini, un ROCE più alto (ROCE = profittabilità × rotazione).`,
    ans: [{ l: 'Giorni di incasso', v: GI, u: 'gg' }, { l: 'Rotazione delle rimanenze', v: ROT, u: 'x' }, { l: 'Giorni di magazzino', v: GM, u: 'gg' }, { l: 'Rotazione del capitale investito', v: RCI, u: 'x' }],
  };
}

const pt = t => p(t, Math.round(t * 1000) % 10 ? 1 : 0);

/* ================================================================ 13 · strategia: concentrazione del settore */
function gHHI() {
  const k = ri(4, 6), F = pick([0, 4, 6, 8, 10, 12]), m = F ? ri(6, 15) : 0;
  const w = Array.from({ length: k }, () => rf(0.25, 1)), tot = 100 - F, sw = sum(w);
  const s = w.map(x => Math.max(3, Math.round(x / sw * tot))).sort((x, y) => y - x);
  s[0] += tot - sum(s);
  s.sort((x, y) => y - x);
  if (s[k - 1] < 3 || s[0] > 55 || new Set(s).size < k - 1) return null;
  if (m && F / m >= s[k - 1]) return null;
  const cr4 = sum(s.slice(0, 4)), qBig = s.map(x => x * x), hBig = sum(qBig), hF = m ? F * F / m : 0, H = hBig + hF;
  const coppie = [[0, 1], [1, 2], [2, 3], [0, 3], [1, 3]].filter(([, j]) => j < k);
  const [i, j] = pick(coppie), dH = 2 * s[i] * s[j], H2 = H + dH;
  const lista = s.map((x, n) => `impresa ${n + 1} ${x}%`).join(', ');
  return {
    t: 'Concentrazione del settore: quota delle prime imprese e indice HHI', tags: ['strategia'],
    text: `In un settore le quote di mercato sono: ${lista}${m ? `; altre ${m} imprese piccole hanno in tutto il ${F}% (supponi quote uguali)` : ''}.<br>(a) Quanto pesano le prime quattro imprese? (b) Calcola l'indice di Hirschman-Herfindahl (HHI). (c) Se l'impresa ${i + 1} e l'impresa ${j + 1} si fondono, di quanto aumenta l'HHI e quanto diventa? (d) Commenta.`,
    sol: `<b>(a)</b> Prime quattro: ${s.slice(0, 4).join(' + ')} = <b>${cr4}%</b> del mercato.<br>` +
      `<b>(b)</b> L'HHI è la somma dei quadrati delle quote (in punti percentuali): ${s.map(x => x + '²').join(' + ')} = ${qBig.map(x => e(x)).join(' + ')} = ${e(hBig)}` +
      (m ? `; le ${m} piccole hanno ${f(F / m, 2)}% ciascuna → ${m} × ${f(F / m, 2)}² = ${F}² / ${m} = ${f(hF, 1)}` : '') + ` → <b>HHI ≈ ${f(H, 0)}</b>. Elevare al quadrato fa pesare molto le imprese grandi${m ? ': le piccole aggiungono quasi niente' : ''}.<br>` +
      `<b>(c)</b> L'impresa nata dalla fusione ha ${s[i]} + ${s[j]} = ${s[i] + s[j]}%. L'HHI cresce di (${s[i]} + ${s[j]})² − ${s[i]}² − ${s[j]}² = 2 × ${s[i]} × ${s[j]} = <b>${e(dH)}</b> e arriva a <b>${f(H2, 0)}</b>.<br>` +
      `<b>(d)</b> Un modo semplice per leggere l'HHI: 10.000 / HHI è il numero di imprese <i>tutte uguali</i> che darebbero la stessa concentrazione. Qui prima ${f(10000 / H, 1)}, dopo la fusione ${f(10000 / H2, 1)}. Il valore va da quasi 0 (tante imprese piccole) a 10.000 (monopolio). Più concentrazione vuol dire più potere sui prezzi e più rischio di collusione, ma anche nei settori concentrati la rivalità può restare aggressiva; per questo l'antitrust guarda con attenzione alle fusioni che fanno salire molto l'HHI.`,
    ans: [{ l: 'Quota delle prime quattro imprese', v: cr4 / 100, u: '%', d: 0 }, { l: 'HHI', v: H, u: 'n', d: 0 }, { l: "Aumento dell'HHI con la fusione", v: dH, u: 'n', d: 0 }, { l: 'HHI dopo la fusione', v: H2, u: 'n', d: 0 }],
  };
}

/* ================================================================ 14 · strategia: fare o comprare */
function gMakeBuy() {
  const P = ri(8, 60) * 5000, Ct = rd(P * rf(0.08, 0.25), 1000), Cp = rd(P * rf(0.6, 0.85), 1000), Ca = rd(P * rf(0.05, 0.18), 1000);
  const D = P + Ct - (Cp + Ca);
  if (D < 3000) return null;
  const Cm = rd(D * pick([rf(0.4, 0.85), rf(1.15, 1.8)]), 1000);
  if (Cm === D || Cm <= 0) return null;
  const R = rd(P * rf(6, 15), 10000), A = rd(R * rf(0.45, 0.75), 10000), M = rd(Cp * rf(0.3, 0.6), 1000);
  if (A <= P + 10000) return null;
  const VA1 = R - A, A2 = A - P + M, VA2 = R - A2, integra = D > Cm;
  return {
    t: 'Fare o comprare? Costi di transazione e grado di integrazione verticale', tags: ['strategia'],
    text: `Un'impresa compra ogni anno un componente sul mercato a ${e(P)} € e sostiene costi di transazione (scegliere il fornitore, fare i contratti, controllarli, risolvere le liti) per ${e(Ct)} €. Producendolo in casa avrebbe costi di produzione per ${e(Cp)} € (di cui ${e(M)} € di materiali comprati da terzi) e costi interni di organizzazione per ${e(Ca)} €. Il costo per integrarsi (switching cost, annualizzato) è ${e(Cm)} €.<br>(a) Conviene integrare l'attività? (b) L'impresa ha ricavi per ${e(R)} € e acquista da terzi beni e servizi per ${e(A)} € (componente compreso). Calcola il grado di integrazione verticale oggi e dopo un'eventuale integrazione.`,
    sol: `<b>(a)</b> Regola: si integra se (prezzo + Ct) − (costo di produzione + Ca) &gt; Cm-i.<br>Costo di mercato = ${e(P)} + ${e(Ct)} = ${e(P + Ct)} · costo interno = ${e(Cp)} + ${e(Ca)} = ${e(Cp + Ca)} · differenza = <b>${e(D)}</b>.<br>` +
      (integra ? `${e(D)} &gt; ${e(Cm)} → <b>conviene integrare</b>: comprare fuori costa più che produrre in casa, anche contando il costo per integrarsi.` : `${e(D)} &lt; ${e(Cm)} → <b>conviene continuare a comprare</b>: il risparmio non ripaga il costo per integrarsi.`) + '<br>' +
      `<b>(b)</b> Grado di integrazione verticale = valore aggiunto / ricavi.<br>Oggi: valore aggiunto = ${e(R)} − ${e(A)} = ${e(VA1)} → grado = <b>${p(VA1 / R, 1)}</b>.<br>Dopo l'integrazione gli acquisti esterni perdono il componente (${e(P)}) ma si aggiungono i materiali (${e(M)}): ${e(A)} − ${e(P)} + ${e(M)} = ${e(A2)} → valore aggiunto = ${e(VA2)} → grado = <b>${p(VA2 / R, 1)}</b>. L'impresa fa in casa una parte più grande della catena.`,
    ans: [{ l: 'Costo di mercato (prezzo + costi di transazione)', v: P + Ct, u: '€' }, { l: 'Costo interno (produzione + organizzazione)', v: Cp + Ca, u: '€' }, { l: 'Differenza da confrontare con lo switching cost', v: D, u: '€' }, { l: 'Grado di integrazione oggi', v: VA1 / R, u: '%', d: 1 }, { l: "Grado di integrazione dopo l'integrazione", v: VA2 / R, u: '%', d: 1 }],
  };
}

/* ================================================================ 15 · strategia: flussi di cassa e VAN di un progetto */
function gVAN() {
  const n = ri(3, 5), amm = ri(2, 12) * 100, I = amm * n;
  const R = rd(I * rf(0.6, 1.4), 10), C = rd(R * rf(0.4, 0.65), 10), EBIT = R - C - amm;
  if (EBIT <= 0) return null;
  const t = pick([0.24, 0.25, 0.275, 0.3]), k = pick([0.06, 0.08, 0.09, 0.1, 0.12]);
  const W = rd(R * rf(0.08, 0.2), 10), S = pick([0, 0, rd(I * rf(0.05, 0.15), 10)]);
  const T = EBIT * t, UN = EBIT - T, FO = R - C - T, Sn = S * (1 - t);
  const fl = [-(I + W)];
  for (let y = 1; y <= n; y++) fl.push(FO + (y === n ? W + Sn : 0));
  const fa = fl.map((x, y) => 1 / Math.pow(1 + k, y)), pv = fl.map((x, y) => x * fa[y]), VAN = sum(pv);
  if (Math.abs(VAN) < 20) return null;
  const anni = fl.map((x, y) => y);
  return {
    t: 'Flussi di cassa e VAN di un progetto', tags: ['strategia'],
    text: `Un progetto richiede oggi un impianto da ${e(I)} (vita ${n} anni, ammortamento a quote costanti${S ? `; alla fine si rivende a ${e(S)}, con valore contabile zero, quindi l'intero ricavo è tassato` : ', nessun valore finale'}) e ${e(W)} di capitale circolante, che si recupera alla fine dell'anno ${n}. Ogni anno: ricavi ${e(R)}, costi monetari ${e(C)}. Aliquota fiscale ${pt(t)}, costo del capitale ${p(k, 0)}. Importi in migliaia di euro.<br>(a) Calcola ammortamento, utile netto e flusso di cassa operativo di ogni anno. (b) Costruisci i flussi di cassa netti dall'anno 0 all'anno ${n}. (c) Calcola il VAN e di' se il progetto conviene.`,
    sol: `<b>(a)</b> Ammortamento = ${e(I)} / ${n} = <b>${e(amm)}</b>. Utile ante imposte = ${e(R)} − ${e(C)} − ${e(amm)} = ${e(EBIT)}; imposte ${pt(t)} = ${f(T, 1)}; utile netto = <b>${f(UN, 1)}</b>.<br>Flusso operativo = utile netto + ammortamento = ${f(UN, 1)} + ${e(amm)} = <b>${f(FO, 1)}</b> (oppure ricavi − costi monetari − imposte). L'ammortamento non esce di cassa, ma fa risparmiare ${e(amm)} × ${pt(t)} = ${f(amm * t, 1)} di imposte.<br>` +
      `<b>(b)</b> Anno 0: −${e(I)} − ${e(W)} = ${e(fl[0])}. Anni 1–${n - 1}: ${f(FO, 1)}. Anno ${n}: ${f(FO, 1)} + ${e(W)} di circolante recuperato${S ? ` + realizzo netto ${e(S)} × (1 − ${pt(t)}) = ${f(Sn, 1)}` : ''} = ${f(fl[n], 1)}.<br>` +
      tab(['Anno', ...anni], [['Flusso netto', ...fl.map(x => f(x, 1))], [`Fattore 1 / (1 + ${f(k, 2)})<sup>t</sup>`, ...fa.map(x => f(x, 3))], ['Valore attuale', ...pv.map(x => f(x, 1))]]) +
      `<b>(c)</b> VAN = somma dei valori attuali = <b>${f(VAN, 1)}</b>: ${VAN > 0 ? 'positivo, il progetto <b>crea valore</b> e conviene' : 'negativo, il progetto <b>non crea valore</b> al costo del capitale dato'}.<br>Errore tipico: attualizzare l'utile netto invece del flusso di cassa, contando due volte l'investimento.`,
    ans: [{ l: 'Ammortamento annuo', v: amm, u: 'n' }, { l: 'Flusso di cassa operativo annuo', v: FO, u: 'n', d: 1 }, { l: `Flusso netto dell'anno ${n}`, v: fl[n], u: 'n', d: 1 }, { l: 'VAN', v: VAN, u: 'n', d: 1 }],
  };
}

/* ================================================================ 16 · strategia: EVA */
function gEVA() {
  const CI = ri(10, 80) * 100, DF = rd(CI * pick([0.2, 0.3, 0.4, 0.5, 0.6]), 10), CN = CI - DF;
  const t = pick([0.24, 0.25, 0.275, 0.3]), UO = rd(CI * rf(0.05, 0.17) / (1 - t), 10);
  const OF = rd(DF * pick([0.03, 0.04, 0.05, 0.06]), 1), kd = OF / DF, ke = pick([0.08, 0.09, 0.1, 0.11, 0.12]);
  const NOPAT = UO * (1 - t), WACC = DF / CI * kd * (1 - t) + CN / CI * ke, COSTO = WACC * CI, EVA = NOPAT - COSTO;
  const RN = (UO - OF) * (1 - t), ROCE = (RN + OF * (1 - t)) / CI;
  if (RN <= 0 || Math.abs(EVA) < 5) return null;
  return {
    t: 'EVA: il reddito che resta dopo aver pagato anche i soci', tags: ['strategia', 'indici'],
    text: `Un'impresa ha capitale investito ${e(CI)}, finanziato con debiti finanziari ${e(DF)} e capitale netto ${e(CN)}. Il reddito operativo è ${e(UO)}, gli oneri finanziari ${e(OF)}, l'aliquota fiscale ${pt(t)}. I soci si aspettano un rendimento del ${p(ke, 0)} (costo del capitale proprio).<br>(a) Calcola NOPAT e WACC (costo del debito dopo le imposte e costo del capitale proprio, pesati sul capitale investito). (b) Calcola l'EVA. (c) Calcola il reddito netto e confrontalo con l'EVA.`,
    sol: `<b>(a)</b> NOPAT = reddito operativo × (1 − t) = ${e(UO)} × ${f(1 - t, 3)} = <b>${f(NOPAT, 1)}</b>.<br>Costo del debito = oneri finanziari / debiti finanziari = ${e(OF)} / ${e(DF)} = ${p(kd, 2)}, dopo le imposte ${p(kd * (1 - t), 2)}.<br>WACC = ${p(kd * (1 - t), 2)} × ${e(DF)}/${e(CI)} + ${p(ke, 0)} × ${e(CN)}/${e(CI)} = <b>${p(WACC, 2)}</b>.<br>` +
      `<b>(b)</b> Costo del capitale = WACC × capitale investito = ${p(WACC, 2)} × ${e(CI)} = ${f(COSTO, 1)} → <b>EVA = ${f(NOPAT, 1)} − ${f(COSTO, 1)} = ${f(EVA, 1)}</b>: ${EVA > 0 ? "l'impresa <b>crea valore</b>, rende più di quanto costano debiti e capitale dei soci" : "l'impresa <b>distrugge valore</b>: non rende abbastanza da pagare anche quello che si aspettano i soci"}.<br>` +
      `Collegamento con la prima parte: ROCE = (reddito netto + oneri finanziari × (1 − t)) / capitale investito = ${p(ROCE, 2)}, quindi EVA = (ROCE − WACC) × capitale investito = (${p(ROCE, 2)} − ${p(WACC, 2)}) × ${e(CI)}.<br>` +
      `<b>(c)</b> Reddito netto = (${e(UO)} − ${e(OF)}) × ${f(1 - t, 3)} = <b>${f(RN, 1)}</b>. ${EVA < 0 ? "L'utile è positivo ma l'EVA è negativo: il reddito netto paga solo i debiti, l'EVA tiene conto anche della remunerazione dei soci." : "Il reddito netto paga solo i debiti; l'EVA è più severo perché toglie anche la remunerazione attesa dai soci, e qui resta comunque positivo."}`,
    ans: [{ l: 'NOPAT', v: NOPAT, u: 'n', d: 1 }, { l: 'WACC', v: WACC, u: '%', d: 2 }, { l: 'EVA', v: EVA, u: 'n', d: 1 }, { l: 'Reddito netto', v: RN, u: 'n', d: 1 }],
  };
}

/* ================================================================ 17 · strategia: struttura dei costi */
function gCosti() {
  const cfA = ri(5, 20) * 100, cvA = ri(1, 4), cfB = ri(1, 4) * 50, cvB = cvA + ri(2, 5);
  if (cfB >= cfA) return null;
  const qs = (cfA - cfB) / (cvB - cvA), qH = rd(qs * rf(1.4, 2.2), 50), qL = rd(qs * rf(0.3, 0.6), 10);
  if (qL <= 0 || qH <= qs) return null;
  const cu = (cf, cv, q) => cf / q + cv, aH = cu(cfA, cvA, qH), aL = cu(cfA, cvA, qL), bH = cu(cfB, cvB, qH), bL = cu(cfB, cvB, qL);
  return {
    t: 'Struttura dei costi, economie di scala e calo della domanda', tags: ['strategia'],
    text: `Impresa A: costi fissi ${e(cfA)}, costo variabile ${cvA} € a unità. Impresa B: costi fissi ${e(cfB)}, costo variabile ${cvB} € a unità.<br>(a) A quale volume le due imprese hanno lo stesso costo totale? (b) Calcola il costo per unità di A e di B a ${e(qH)} unità e a ${e(qL)} unità. (c) Quale delle due ha un vantaggio quando i volumi sono alti, e quale soffre di più se la domanda crolla?`,
    sol: `<b>(a)</b> ${e(cfA)} + ${cvA}q = ${e(cfB)} + ${cvB}q → ${cvB - cvA}q = ${e(cfA - cfB)} → <b>q ≈ ${f(qs, 1)} unità</b>.<br>` +
      `<b>(b)</b> Costo per unità = costi fissi / q + costo variabile.<br>A: ${e(cfA)} / ${e(qH)} + ${cvA} = <b>${x2(aH)}</b> € · ${e(cfA)} / ${e(qL)} + ${cvA} = <b>${x2(aL)}</b> € (${p(aL / aH - 1, 0)}).<br>B: ${e(cfB)} / ${e(qH)} + ${cvB} = <b>${x2(bH)}</b> € · ${e(cfB)} / ${e(qL)} + ${cvB} = <b>${x2(bL)}</b> € (${p(bL / bH - 1, 0)}).<br>` +
      `<b>(c)</b> Sopra ${f(qs, 0)} unità costa meno A: è l'<b>economia di scala</b> che fa da barriera all'ingresso. Ma con costi fissi alti A è molto più sensibile a una <b>contrazione del mercato</b>: i costi fissi restano e si dividono su meno unità, e il suo costo unitario sale molto più di quello di B.`,
    ans: [{ l: 'Volume di indifferenza (unità)', v: qs, u: 'n', d: 1 }, { l: `Costo unitario di A a ${e(qH)} unità (€)`, v: aH, u: 'x' }, { l: `Costo unitario di A a ${e(qL)} unità (€)`, v: aL, u: 'x' }, { l: `Costo unitario di B a ${e(qH)} unità (€)`, v: bH, u: 'x' }, { l: `Costo unitario di B a ${e(qL)} unità (€)`, v: bL, u: 'x' }],
  };
}

/* ---------- catalogo, generazione e controllo delle risposte ---------- */
/* ================================================================ rendiconto finanziario con il metodo indiretto */
function gRendiconto() {
  const k = pick([1, 10, 100]);
  const U = ri(60, 400, 5) * k, AM = ri(20, 150, 5) * k, dC = ri(-12, 20) * 5 * k, dR = ri(-10, 16) * 5 * k, dF = ri(-10, 18) * 5 * k;
  if (!dC || !dR || !dF) return null;
  const TFR0 = ri(20, 80, 5) * k, qT = ri(6, 20) * k, pT = ri(2, 12) * k, TFR1 = TFR0 + qT - pT;
  const costo = ri(8, 30) * 5 * k, fondo = rd(costo * rf(0.3, 0.8), k), netto = costo - fondo, prezzo = netto + ri(-4, 8) * k;
  if (prezzo <= 0 || prezzo === netto) return null;
  const plus = prezzo - netto, I0 = ri(40, 120) * 10 * k, acq = ri(10, 60) * 5 * k, I1 = I0 + acq - costo;
  const mut = ri(4, 30) * 5 * k, rimb = ri(2, 20) * 5 * k, div = rd(U * rf(0.1, 0.5), 5 * k), R0 = ri(30, 120) * 5 * k, R1 = R0 + U - div;
  if (qT === pT || div <= 0 || I1 <= 0) return null;
  const FG = U + AM - plus - dC - dR + dF + qT - pT, FI = -acq + prezzo, FF = mut - rimb - div, dK = FG + FI + FF, C0 = ri(20, 80) * 5 * k, C1 = C0 + dK;
  if (C1 <= 0) return null;
  const s = (x, su, giu) => (x > 0 ? su : giu) + ' di ' + e(Math.abs(x));
  return {
    t: 'Rendiconto finanziario con il metodo indiretto', tags: ['rendiconto'],
    text: `Nell'esercizio un'impresa ha un utile netto di ${e(U)} e ammortamenti per ${e(AM)}. Rispetto all'anno prima: crediti verso clienti ${s(dC, 'in aumento', 'in diminuzione')}; rimanenze ${s(dR, 'in aumento', 'in diminuzione')}; debiti verso fornitori ${s(dF, 'in aumento', 'in diminuzione')}. Il TFR passa da ${e(TFR0)} a ${e(TFR1)}, con una quota di competenza dell'anno di ${e(qT)}. Gli impianti al costo storico passano da ${e(I0)} a ${e(I1)}; nell'anno si è venduto in contanti a ${e(prezzo)} un impianto costato ${e(costo)} e ammortizzato per ${e(fondo)}. Si è acceso un mutuo di ${e(mut)} e se ne è rimborsato un altro per ${e(rimb)}. Le riserve di utili passano da ${e(R0)} a ${e(R1)} (dividendi tutti pagati nell'anno). La cassa iniziale è ${e(C0)}. Prepara il rendiconto finanziario e trova la cassa finale.`,
    sol: `<b>Prima i dati nascosti.</b><br>${plus > 0 ? 'Plusvalenza' : 'Minusvalenza'} = ${e(prezzo)} − (${e(costo)} − ${e(fondo)}) = ${b(e(plus))}.<br>` +
      `TFR pagato = ${e(TFR0)} + ${e(qT)} − ${e(TFR1)} = ${b(e(pT))}.<br>Acquisti di impianti = ${e(I1)} − ${e(I0)} + ${e(costo)} = ${b(e(acq))} (la vendita ha tolto ${e(costo)} dal costo storico).<br>` +
      `Dividendi = ${e(R0)} + ${e(U)} − ${e(R1)} = ${b(e(div))}.` +
      conto([['Utile netto', U], ['Ammortamenti (costo senza uscita di cassa)', AM], [plus > 0 ? 'Plusvalenza (si toglie: l\'incasso è negli investimenti)' : 'Minusvalenza (si riaggiunge)', -plus], [dC > 0 ? 'Aumento dei crediti' : 'Diminuzione dei crediti', -dC], [dR > 0 ? 'Aumento delle rimanenze' : 'Diminuzione delle rimanenze', -dR], [dF > 0 ? 'Aumento dei debiti verso fornitori' : 'Diminuzione dei debiti verso fornitori', dF], ['Quota TFR dell\'anno', qT], ['TFR pagato', -pT], ['= Flusso della gestione corrente', FG], ['Acquisto di impianti', -acq], ['Vendita dell\'impianto (prezzo incassato)', prezzo], ['= Flusso degli investimenti', FI], ['Nuovo mutuo', mut], ['Rimborso del mutuo', -rimb], ['Dividendi pagati', -div], ['= Flusso dei finanziamenti', FF], ['= Variazione della cassa', dK]]) +
      `Cassa finale = ${e(C0)} ${sg(dK)} = ${b(e(C1))}.<br>Liquidità del reddito = ${e(FG)} / ${e(U)} = ${x2(FG / U)}: ${FG > U ? 'l\'utile si trasforma tutto in cassa (reddito di buona qualità)' : 'una parte dell\'utile non è diventata cassa'}.`,
    ans: [{ l: 'Flusso della gestione corrente', v: FG, u: '€' }, { l: 'Flusso degli investimenti', v: FI, u: '€' }, { l: 'Flusso dei finanziamenti', v: FF, u: '€' }, { l: 'Cassa finale', v: C1, u: '€' }],
  };
}

/* ================================================================ commesse pluriennali */
function gCommesse() {
  const C = ri(4, 40) * 50000, m = pick([0.1, 0.125, 0.15, 0.2, 0.25]), R = Math.round(C * (1 + m)), U = R - C;
  const a1 = ri(3, 9) * 5, a2 = ri(4, 10) * 5, a3 = 100 - a1 - a2;
  if (a3 < 10) return null;
  const q = [a1, a2, a3].map(x => x / 100), c = q.map(x => x * C), r = q.map(x => x * R), u = q.map(x => x * U);
  const i1 = rd(R * rf(0.1, 0.3), 1000), i2 = rd(R * rf(0.3, 0.5), 1000);
  return {
    t: 'Commessa pluriennale: percentuale di completamento o contratto completato', tags: ['commesse'],
    text: `Un'impresa costruisce un capannone in tre anni. Prezzo pattuito ${e(R)}, costi totali stimati ${e(C)}. I costi sostenuti sono ${e(c[0])} il primo anno, ${e(c[1])} il secondo e ${e(c[2])} il terzo. Il cliente paga ${e(i1)} il primo anno, ${e(i2)} il secondo e il resto alla consegna. Calcola ricavi, costi e utile di ogni anno con la percentuale di completamento e con il contratto completato.`,
    sol: `Avanzamento = costi dell'anno / costi totali: ${e(c[0])} / ${e(C)} = ${p(q[0], 0)} · ${p(q[1], 0)} · ${p(q[2], 0)}.` +
      tab(['Percentuale di completamento', 'Anno 1', 'Anno 2', 'Anno 3', 'Totale'], [['Ricavi', ...r.map(e), e(R)], ['Costi', ...c.map(e), e(C)], [b('Utile'), ...u.map(x => b(e(x))), b(e(U))]], 'mtab nums') +
      tab(['Contratto completato', 'Anno 1', 'Anno 2', 'Anno 3', 'Totale'], [['Ricavi', '0', '0', e(R), e(R)], ['Costi', '0', '0', e(C), e(C)], [b('Utile'), b('0'), b('0'), b(e(U)), b(e(U))]], 'mtab nums') +
      `Con il contratto completato i costi dei primi due anni (${e(c[0])} e poi ${e(c[0] + c[1])} in tutto) restano tra le attività come lavori in corso.<br>L'utile totale è lo stesso, ${b(e(U))}: cambia solo come si divide negli anni. Gli incassi non c'entrano con il ricavo: sono un dato messo lì per confondere.`,
    ans: [{ l: 'Ricavi anno 1 (% di completamento)', v: r[0], u: '€' }, { l: 'Utile anno 1 (% di completamento)', v: u[0], u: '€' }, { l: 'Utile anno 2 (% di completamento)', v: u[1], u: '€' }, { l: 'Utile anno 3 (contratto completato)', v: U, u: '€' }, { l: 'Lavori in corso a fine anno 2 (contratto completato)', v: c[0] + c[1], u: '€' }],
  };
}

const TIPI = [
  ['ritroso', 'Dal ROE allo stato patrimoniale', gRitroso],
  ['roe', 'ROE, ROCE e liquidità', gRoeRoce],
  ['voce', 'Voce mancante e riclassificazioni', gVoce],
  ['cespite', 'Macchinario: ammortamento e vendita', gCespite],
  ['metodi', 'Quattro metodi di ammortamento', gMetodi],
  ['lifo', 'FIFO, LIFO e costo medio', gLifo],
  ['crediti', 'Crediti e svalutazione', gCrediti],
  ['ce', 'Conto economico e pareggio', gCE],
  ['prod', 'Flusso dei costi di produzione', gProd],
  ['leva', 'Leva finanziaria su due anni', gLeva],
  ['assest', 'Costi anticipati e sospesi', gAssest],
  ['eff', 'Giorni di incasso e rotazioni', gEff],
  ['hhi', 'Strategia · Concentrazione (HHI)', gHHI],
  ['makebuy', 'Strategia · Fare o comprare', gMakeBuy],
  ['van', 'Strategia · VAN di un progetto', gVAN],
  ['eva', 'Strategia · EVA', gEVA],
  ['costi', 'Strategia · Struttura dei costi', gCosti],
  ['rendiconto', 'Rendiconto finanziario', gRendiconto],
  ['commesse', 'Commesse pluriennali', gCommesse],
];

function genera(id) {
  const tipo = TIPI.find(t => t[0] === id) || pick(TIPI);
  for (let k = 0; k < 2000; k++) {
    const r = tipo[2]();
    if (r) return Object.assign(r, { tipo: tipo[0] });
  }
  throw new Error('generatore ' + tipo[0] + ' senza esito');
}

const UNIT = { '€': '€', '%': '%', x: '', gg: 'giorni', n: '' };
const DEC = { '€': 0, '%': 2, x: 2, gg: 1, n: 0 };
function fmt(a) {
  const d = a.d != null ? a.d : DEC[a.u];
  if (a.u === '%') return p(a.v, d);
  if (a.u === 'gg') return f(a.v, d) + ' giorni';
  if (a.u === '€') return f(a.v, d) + ' €';
  return f(a.v, d);
}
// legge un numero scritto all'italiana (1.200.000 · 12,5 · −26.500) o all'inglese (12.5)
function num(s, u) {
  s = String(s).trim().replace(/[\s€%]|giorni|gg/gi, '').replace(/[−–]/g, '-');
  if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (u === '€' || u === 'n' ? /^-?\d{1,3}(\.\d{3})+$/.test(s) : /^-?\d{1,3}(\.\d{3}){2,}$/.test(s)) s = s.replace(/\./g, '');
  const n = Number(s);
  return isFinite(n) ? n : NaN;
}
function check(a, s) {
  const n = num(s, a.u);
  if (n === null) return null;
  if (isNaN(n)) return false;
  const v = a.v;
  if (a.u === '%') {
    const tol = Math.max(0.06, Math.abs(v * 100) * 0.005);
    return Math.abs(n - v * 100) <= tol || (Math.abs(n) <= 1.5 && Math.abs(n * 100 - v * 100) <= tol);
  }
  if (a.u === '€') return Math.abs(n - v) <= Math.max(1.5, Math.abs(v) * 0.002);
  if (a.u === 'n') return Math.abs(n - v) <= Math.max(1.5, Math.abs(v) * 0.004);
  if (a.u === 'gg') return Math.abs(n - v) <= 0.6;
  return Math.abs(n - v) <= Math.max(0.006, Math.abs(v) * 0.004);
}

window.ESAGEN = { tipi: TIPI.map(([id, t]) => ({ id, t })), genera, check, fmt, unit: u => UNIT[u] || '' };
})();
