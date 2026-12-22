/* Palestra di partita doppia: operazioni con importi casuali, da registrare scegliendo conti e importi.
   Ogni operazione: { c: categoria, t: testo, r: [[conto, dare, avere], …], p: perché }.
   Il tipo del conto (A attività, F fondo rettificativo, P passività, N capitale netto, C costo, R ricavo) serve per mostrare l'effetto sull'equazione. */
(function () {
'use strict';
const n = x => { const s = String(Math.round(Math.abs(x))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (x < 0 ? '−' : '') + s; };
const ri = (a, b, s = 1) => a + s * Math.floor(Math.random() * (Math.floor((b - a) / s) + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const CONTI = {
  'Cassa': 'A', 'Crediti verso clienti': 'A', 'Fondo svalutazione crediti': 'F', 'Merci': 'A', 'Materie prime': 'A', 'Semilavorati': 'A', 'Prodotti finiti': 'A', 'Costi anticipati': 'A', 'Crediti per interessi': 'A',
  'Macchinari': 'A', 'Fabbricati': 'A', 'Fondo ammortamento': 'F',
  'Debiti verso fornitori': 'P', 'Debiti verso banche': 'P', 'Mutui passivi': 'P', 'Costi sospesi': 'P', 'Debiti tributari': 'P', 'Acconti da clienti': 'P', 'Ricavi anticipati': 'P', 'Fondo rischi e garanzie': 'P', 'TFR': 'P', 'Dividendi da pagare': 'P',
  'Capitale sociale': 'N', 'Riserva sovrapprezzo': 'N', 'Riserve di utili': 'N',
  'Costo del venduto': 'C', 'Ammortamento': 'C', 'Svalutazione crediti': 'C', 'Perdita su crediti': 'C', 'Costo per assicurazioni': 'C', 'Costo per affitti': 'C', 'Costo del personale': 'C', 'Interessi passivi': 'C', 'Costi di garanzia': 'C', 'Minusvalenza': 'C', 'Perdita (insussistenza passiva)': 'C', 'Imposte sul reddito': 'C',
  'Ricavi di vendita': 'R', 'Plusvalenza': 'R', 'Ricavi per affitti': 'R', 'Interessi attivi': 'R',
};
const GRUPPI = [['A', 'Attività'], ['F', 'Fondi che riducono l\'attivo'], ['P', 'Passività'], ['N', 'Capitale netto'], ['C', 'Costi'], ['R', 'Ricavi']];
const CAT = { vendite: 'Vendite e incassi', acquisti: 'Acquisti e pagamenti', produzione: 'Produzione', crediti: 'Crediti e svalutazione', cespiti: 'Immobilizzazioni', fine: 'Scritture di fine anno', fonti: 'Soci, banche, dividendi' };
const D = (c, v) => [c, v, 0], A = (c, v) => [c, 0, v];
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

const OPS = [
  () => { const p = ri(5, 90) * 1000, c = Math.round(p * ri(40, 80) / 100000) * 1000; return { c: 'vendite', t: `Si vendono in contanti a ${n(p)} merci che erano costate ${n(c)} (inventario perpetuo).`, r: [D('Cassa', p), A('Ricavi di vendita', p), D('Costo del venduto', c), A('Merci', c)], p: 'Una vendita sono sempre <b>due scritture</b>: entra il ricavo (cassa in dare, ricavi in avere) ed esce la merce (costo del venduto in dare, merci in avere). La differenza è il margine lordo.' }; },
  () => { const p = ri(5, 90) * 1000, c = Math.round(p * ri(40, 80) / 100000) * 1000; return { c: 'vendite', t: `Si vendono a credito per ${n(p)} prodotti finiti che valgono ${n(c)}.`, r: [D('Crediti verso clienti', p), A('Ricavi di vendita', p), D('Costo del venduto', c), A('Prodotti finiti', c)], p: 'Il ricavo nasce alla consegna, non all\'incasso: per questo in dare c\'è un credito. Il costo dei prodotti passa dalle rimanenze al conto economico insieme al ricavo (competenza).' }; },
  () => { const p = ri(5, 50) * 2000, c = Math.round(p * ri(40, 70) / 100000) * 1000; return { c: 'vendite', t: `Si vendono merci per ${n(p)}, metà in contanti e metà a credito. Erano costate ${n(c)}.`, r: [D('Cassa', p / 2), D('Crediti verso clienti', p / 2), A('Ricavi di vendita', p), D('Costo del venduto', c), A('Merci', c)], p: 'Il ricavo è uno solo e intero; in dare si divide tra quello che incasso subito e quello che incasserò.' }; },
  () => { const v = ri(3, 60) * 500; return { c: 'vendite', t: `Un cliente paga ${n(v)} per una vendita a credito dell'anno scorso.`, r: [D('Cassa', v), A('Crediti verso clienti', v)], p: 'L\'incasso <b>non è un ricavo</b>: il ricavo c\'era già stato alla consegna. Un credito si trasforma in denaro e il capitale netto non cambia.' }; },
  () => { const v = ri(2, 30) * 1000; return { c: 'vendite', t: `Un cliente versa un acconto di ${n(v)} per merce che riceverà il mese prossimo.`, r: [D('Cassa', v), A('Acconti da clienti', v)], p: 'Non ho ancora consegnato: ho un obbligo verso il cliente, quindi una <b>passività</b>. Diventerà ricavo alla consegna.' }; },
  () => { const v = ri(2, 60) * 500; return { c: 'acquisti', t: `Si comprano a credito merci per ${n(v)}.`, r: [D('Merci', v), A('Debiti verso fornitori', v)], p: 'La merce comprata è un\'<b>attività</b>, non un costo: diventerà costo del venduto quando la vendo.' }; },
  () => { const v = ri(2, 60) * 500; return { c: 'acquisti', t: `Si comprano in contanti materie prime per ${n(v)}.`, r: [D('Materie prime', v), A('Cassa', v)], p: 'Un\'attività sale e un\'altra scende dello stesso importo: il capitale netto non si muove.' }; },
  () => { const v = ri(2, 60) * 500; return { c: 'acquisti', t: `Si pagano ${n(v)} ai fornitori per acquisti dei mesi scorsi.`, r: [D('Debiti verso fornitori', v), A('Cassa', v)], p: 'È un <b>esborso</b>, non una spesa né un costo: chiude un debito nato al ricevimento della merce.' }; },
  () => { const v = ri(2, 20) * 1000; return { c: 'acquisti', t: `Si pagano in contanti gli stipendi del mese degli impiegati amministrativi: ${n(v)}.`, r: [D('Costo del personale', v), A('Cassa', v)], p: 'Gli stipendi amministrativi sono un costo di periodo: vanno subito nel conto economico (dare).' }; },
  () => { const m = pick([4, 7, 9, 10, 11]), v = ri(1, 20) * 1200; return { c: 'acquisti', t: `Il 1° ${MESI[m - 1]} si paga in contanti una polizza assicurativa di 12 mesi: ${n(v)}. Registra <b>il pagamento</b>.`, r: [D('Costi anticipati', v), A('Cassa', v)], p: 'Ho pagato un servizio che devo ancora ricevere: è un\'attività (costo anticipato). Diventa costo mese per mese.' }; },
  () => { const v = ri(2, 40) * 500; return { c: 'produzione', t: `Si inviano in produzione materie prime per ${n(v)}.`, r: [D('Semilavorati', v), A('Materie prime', v)], p: 'Il costo si sposta dal primo al secondo serbatoio. Nessun effetto sul conto economico.' }; },
  () => { const v = ri(2, 40) * 500; return { c: 'produzione', t: `Si pagano in contanti ${n(v)} di manodopera diretta di fabbrica (sistema patrimoniale del libro).`, r: [D('Semilavorati', v), A('Cassa', v)], p: 'La manodopera diretta è un <b>costo di prodotto</b>: entra nel valore dei semilavorati e diventerà costo solo alla vendita. Nel sistema zappiano invece andrebbe in Costo del lavoro.' }; },
  () => { const v = ri(4, 60) * 500; return { c: 'produzione', t: `Si completano prodotti il cui costo di produzione è ${n(v)}.`, r: [D('Prodotti finiti', v), A('Semilavorati', v)], p: 'I prodotti completati escono dai semilavorati e passano ai prodotti finiti, al costo dei beni prodotti.' }; },
  () => { const v = ri(2, 20) * 600; return { c: 'produzione', t: `Si registra l'ammortamento di ${n(v)} di un macchinario usato <b>solo nella produzione</b>, imputandolo al costo dei prodotti.`, r: [D('Semilavorati', v), A('Fondo ammortamento', v)], p: 'L\'ammortamento di un macchinario di stabilimento è un costo indiretto di produzione: entra nei semilavorati. Se fosse un bene degli uffici, in dare ci sarebbe Ammortamento (costo di periodo).' }; },
  () => { const cr = ri(4, 80) * 1000, k = pick([2, 3, 4, 5]), v = cr * k / 100; return { c: 'crediti', t: `A fine anno i crediti sono ${n(cr)} e si stima che il ${k}% non sarà incassato. Il fondo è vuoto. Registra la svalutazione.`, r: [D('Svalutazione crediti', v), A('Fondo svalutazione crediti', v)], p: `${k}% × ${n(cr)} = ${n(v)}. Prudenza (perdita probabile, la registro subito) e competenza (stesso anno del ricavo). Il credito lordo non si tocca: si usa il fondo.` }; },
  () => { const f0 = ri(2, 12) * 500, v = ri(1, 10) * 250; return { c: 'crediti', t: `I crediti che non si incasseranno sono stimati in ${n(f0 + v)}; il fondo svalutazione è già ${n(f0)}. Registra l'adeguamento.`, r: [D('Svalutazione crediti', v), A('Fondo svalutazione crediti', v)], p: `Si accantona solo la differenza: ${n(f0 + v)} − ${n(f0)} = ${n(v)}. Nel conto economico va l'integrazione, non tutto il fondo.` }; },
  () => { const v = ri(2, 30) * 100; return { c: 'crediti', t: `Un cliente fallisce: il suo credito di ${n(v)} è perso. Il fondo svalutazione crediti è capiente.`, r: [D('Fondo svalutazione crediti', v), A('Crediti verso clienti', v)], p: 'Il costo c\'era già stato con l\'accantonamento: ora scendono insieme fondo e credito. Crediti netti e utile non cambiano.' }; },
  () => { const f = ri(2, 20) * 100, cr = f + ri(5, 60) * 100; return { c: 'crediti', t: `Un cliente fallisce: il credito di ${n(cr)} è perso, ma nel fondo svalutazione ci sono solo ${n(f)}.`, r: [D('Fondo svalutazione crediti', f), D('Perdita su crediti', cr - f), A('Crediti verso clienti', cr)], p: `Prima si usa tutto il fondo (${n(f)}), il resto (${n(cr - f)}) è una perdita dell'anno.` }; },
  () => { const p = ri(10, 90) * 1000, i = ri(1, 8) * 500; return { c: 'cespiti', t: `Si compra in contanti un macchinario a ${n(p)}, più ${n(i)} di trasporto e installazione.`, r: [D('Macchinari', p + i), A('Cassa', p + i)], p: `Gli oneri accessori si <b>capitalizzano</b>: il costo storico è ${n(p)} + ${n(i)} = ${n(p + i)} e l'ammortamento si calcola su questo.` }; },
  () => { const v = ri(4, 40) * 10000, k = pick([40, 50, 60]); return { c: 'cespiti', t: `Si compra un fabbricato a ${n(v)}: il ${k}% in contanti, il resto con un mutuo.`, r: [D('Fabbricati', v), A('Cassa', v * k / 100), A('Mutui passivi', v * (100 - k) / 100)], p: 'Il bene entra per intero, qualunque sia il modo in cui lo pago. Gli interessi matureranno dopo: non si registrano ora.' }; },
  () => { const v = ri(3, 10), q = ri(2, 20) * 1000, r = ri(0, 5) * 1000, c = q * v + r; return { c: 'cespiti', t: `Un macchinario degli uffici è costato ${n(c)}; vita utile ${v} anni, valore residuo ${r ? n(r) : 'nullo'}, metodo lineare. Registra l'ammortamento di un anno intero.`, r: [D('Ammortamento', q), A('Fondo ammortamento', q)], p: `(${n(c)} − ${n(r)}) / ${v} = ${n(q)}. In avere non va il macchinario ma il <b>fondo</b>, così il costo storico resta visibile.` }; },
  () => { const v = ri(4, 10), q = ri(2, 15) * 1200, m = pick([4, 5, 7, 9, 10, 11]), k = 13 - m, c = q * v; return { c: 'cespiti', t: `Il 1° ${MESI[m - 1]} si è comprato un impianto per gli uffici a ${n(c)} (vita utile ${v} anni, valore residuo nullo). Registra l'ammortamento al 31 dicembre, a mesi.`, r: [D('Ammortamento', q * k / 12), A('Fondo ammortamento', q * k / 12)], p: `Quota annua ${n(c)} / ${v} = ${n(q)}; mesi di utilizzo ${k} → ${n(q)} × ${k}/12 = ${n(q * k / 12)}.` }; },
  () => { const c = ri(10, 80) * 1000, f = Math.round(c * ri(40, 90) / 100000) * 1000, nt = c - f, g = ri(1, 5) * 500; return { c: 'cespiti', t: `Si vende in contanti a ${n(nt + g)} un macchinario costato ${n(c)}, con fondo ammortamento di ${n(f)}.`, r: [D('Cassa', nt + g), D('Fondo ammortamento', f), A('Macchinari', c), A('Plusvalenza', g)], p: `Valore netto ${n(c)} − ${n(f)} = ${n(nt)}; prezzo ${n(nt + g)} → plusvalenza ${n(g)}. Costo storico e fondo escono entrambi dal bilancio.` }; },
  () => { const c = ri(10, 80) * 1000, f = Math.round(c * ri(20, 60) / 100000) * 1000, nt = c - f, g = ri(1, 6) * 500; if (nt - g <= 0) return null; return { c: 'cespiti', t: `Si vende in contanti a ${n(nt - g)} un macchinario costato ${n(c)}, con fondo ammortamento di ${n(f)}.`, r: [D('Cassa', nt - g), D('Fondo ammortamento', f), D('Minusvalenza', g), A('Macchinari', c)], p: `Valore netto ${n(nt)}, prezzo ${n(nt - g)} → minusvalenza ${n(g)}: gli ammortamenti passati erano stati troppo bassi.` }; },
  () => { const m = pick([4, 7, 9, 10, 11]), q = ri(1, 20) * 100, k = 13 - m; return { c: 'fine', t: `Il 1° ${MESI[m - 1]} si era pagata una polizza di 12 mesi da ${n(q * 12)}, registrata tra i costi anticipati. Registra l'assestamento al 31 dicembre.`, r: [D('Costo per assicurazioni', q * k), A('Costi anticipati', q * k)], p: `Mesi di quest'anno: ${k} su 12 → ${n(q * 12)} × ${k}/12 = ${n(q * k)}. Restano ${n(q * (12 - k))} di costi anticipati per l'anno prossimo.` }; },
  () => { const d = ri(2, 40) * 10000, i = pick([3, 4, 5, 6]), k = pick([3, 6, 9]), v = d * i * k / 1200; return { c: 'fine', t: `Su un mutuo di ${n(d)} al ${i}% annuo sono maturati ${k} mesi di interessi, che si pagheranno l'anno prossimo. Registra al 31 dicembre.`, r: [D('Interessi passivi', v), A('Costi sospesi', v)], p: `${n(d)} × ${i}% × ${k}/12 = ${n(v)}. Costo maturato e non pagato: è di competenza di quest'anno anche se i soldi usciranno dopo (rateo passivo).` }; },
  () => { const v = ri(2, 30) * 500; return { c: 'fine', t: `Gli impiegati hanno maturato stipendi per ${n(v)} che saranno pagati a gennaio. Registra al 31 dicembre.`, r: [D('Costo del personale', v), A('Costi sospesi', v)], p: 'Il lavoro è stato fatto quest\'anno: il costo è di quest\'anno. In avere nasce una passività.' }; },
  () => { const q = ri(2, 20) * 100, k = pick([2, 3, 4, 8, 9]); return { c: 'fine', t: `Durante l'anno si è incassato un affitto di 12 mesi per ${n(q * 12)}, registrato tutto tra i ricavi. ${k} mesi riguardano l'anno prossimo. Registra la rettifica.`, r: [D('Ricavi per affitti', q * k), A('Ricavi anticipati', q * k)], p: `${n(q * 12)} × ${k}/12 = ${n(q * k)} non sono di competenza: si tolgono dai ricavi (dare) e diventano una passività, il risconto passivo.` }; },
  () => { const d = ri(1, 20) * 10000, i = pick([3, 4, 6]), k = pick([2, 3, 4, 6]), v = d * i * k / 1200; return { c: 'fine', t: `L'impresa ha prestato ${n(d)} al ${i}% annuo; sono maturati ${k} mesi di interessi non ancora incassati. Registra al 31 dicembre.`, r: [D('Crediti per interessi', v), A('Interessi attivi', v)], p: `${n(d)} × ${i}% × ${k}/12 = ${n(v)}. Gli interessi maturano con il tempo: ricavo di quest'anno, credito in attesa dell'incasso (rateo attivo).` }; },
  () => { const r = ri(10, 90) * 10000, k = pick([1, 2, 3]), v = r * k / 100; return { c: 'fine', t: `Sulle vendite dell'anno (${n(r)}) si stimano costi di garanzia futuri pari al ${k}%. Registra l'accantonamento.`, r: [D('Costi di garanzia', v), A('Fondo rischi e garanzie', v)], p: 'Le riparazioni arriveranno dopo, ma nascono dalle vendite di quest\'anno: competenza e prudenza vogliono il costo adesso, stimato.' }; },
  () => { const v = ri(2, 30) * 1000; return { c: 'fine', t: `Si calcolano le imposte dell'anno: ${n(v)}, da versare a giugno.`, r: [D('Imposte sul reddito', v), A('Debiti tributari', v)], p: 'Le imposte sono di competenza dell\'anno in cui nasce il reddito, anche se si pagano dopo.' }; },
  () => { const v = ri(2, 20) * 500; return { c: 'fine', t: `La quota di TFR maturata nell'anno dagli impiegati è ${n(v)}.`, r: [D('Costo del personale', v), A('TFR', v)], p: 'È una parte dello stipendio che si pagherà a fine rapporto: costo di oggi, debito a lungo termine.' }; },
  () => { const v = ri(2, 20) * 1000; return { c: 'fine', t: `Un incendio distrugge materie prime per ${n(v)}. Metà del danno è coperta da un fondo rischi già accantonato.`, r: [D('Fondo rischi e garanzie', v / 2), D('Perdita (insussistenza passiva)', v / 2), A('Materie prime', v)], p: 'Il fondo assorbe la parte già prevista negli anni passati; il resto è un costo senza benefici futuri, tutto di quest\'anno.' }; },
  () => { const q = ri(1, 20) * 1000, vn = pick([1, 5, 10]), p = vn + pick([2, 4, 6, 10]); return { c: 'fonti', t: `La società emette ${n(q)} azioni da ${vn} € di valore nominale, vendute a ${p} € l'una in contanti.`, r: [D('Cassa', q * p), A('Capitale sociale', q * vn), A('Riserva sovrapprezzo', q * (p - vn))], p: `Incasso ${n(q)} × ${p} = ${n(q * p)}; al capitale sociale va solo il valore nominale (${n(q * vn)}), il resto è sovrapprezzo.` }; },
  () => { const v = ri(2, 40) * 5000; return { c: 'fonti', t: `La banca concede un prestito a breve di ${n(v)}, accreditato subito.`, r: [D('Cassa', v), A('Debiti verso banche', v)], p: 'La cassa sale ma non è un ricavo: è una fonte da restituire. L\'utile non cambia.' }; },
  () => { const c = ri(2, 20) * 1000, i = ri(2, 20) * 100; return { c: 'fonti', t: `Si paga la rata del mutuo: ${n(c)} di capitale e ${n(i)} di interessi dell'anno.`, r: [D('Mutui passivi', c), D('Interessi passivi', i), A('Cassa', c + i)], p: 'Solo gli interessi sono un costo. La quota capitale riduce il debito.' }; },
  () => { const v = ri(2, 40) * 1000; return { c: 'fonti', t: `L'assemblea delibera dividendi per ${n(v)}, che saranno pagati il mese prossimo. Registra la delibera.`, r: [D('Riserve di utili', v), A('Dividendi da pagare', v)], p: 'I dividendi <b>non sono un costo</b>: scendono le riserve di utili e nasce un debito verso i soci.' }; },
  () => { const v = ri(2, 30) * 500; return { c: 'acquisti', t: `Si paga in contanti ${n(v)} di affitto degli uffici per il mese in corso.`, r: [D('Costo per affitti', v), A('Cassa', v)], p: 'Riguarda il mese in corso: è subito un costo di periodo. Se riguardasse i mesi futuri sarebbe un costo anticipato.' }; },
];

function nuova(cat, evita) {
  for (let k = 0; k < 400; k++) {
    const i = Math.floor(Math.random() * OPS.length);
    if (i === evita && k < 300) continue;
    const o = OPS[i]();
    if (!o || (cat && o.c !== cat)) continue;
    if (o.r.some(r => !Number.isInteger(r[1]) || !Number.isInteger(r[2]) || r[1] + r[2] <= 0)) continue;
    return Object.assign(o, { i });
  }
  throw new Error('nessuna operazione per ' + cat);
}

/* confronta le righe scritte con la soluzione. Ritorna { ok, righe:[stato…], mancano } */
function controlla(op, righe) {
  const da = op.r.map(r => ({ c: r[0], d: r[1], a: r[2], usata: false }));
  const usa = f => { const x = da.find(r => !r.usata && f(r)); if (x) x.usata = true; return x; };
  const st = righe.map(() => null);
  righe.forEach((r, i) => { if (usa(x => x.c === r.c && x.d === r.d && x.a === r.a)) st[i] = 'ok'; });
  righe.forEach((r, i) => {
    if (st[i]) return;
    if (!r.c && !r.d && !r.a) { st[i] = 'vuota'; return; }
    if (usa(x => x.c === r.c && x.d === r.a && x.a === r.d)) st[i] = 'lato';
    else if (usa(x => x.c === r.c && (x.d > 0) === (r.d > 0))) st[i] = 'importo';
    else if (usa(x => x.c === r.c)) st[i] = 'lato';
    else st[i] = 'conto';
  });
  const mancano = da.filter(r => !r.usata).length;
  return { ok: !mancano && st.every(s => s === 'ok' || s === 'vuota'), righe: st, mancano };
}

/* effetto sull'equazione: attività, passività, capitale netto */
function effetto(op) {
  const e = { A: 0, P: 0, N: 0, reddito: 0 };
  op.r.forEach(([c, d, a]) => { const t = CONTI[c]; if (t === 'A' || t === 'F') e.A += d - a; else if (t === 'P') e.P += a - d; else { e.N += a - d; if (t === 'C' || t === 'R') e.reddito += a - d; } });
  return e;
}
window.SCRITTURE = { CONTI, GRUPPI, CAT, OPS, nuova, controlla, effetto, n };
})();
