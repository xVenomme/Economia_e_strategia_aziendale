# Economia e Strategia Aziendale · studio per l'esame

Sito statico per preparare tutto l'esame: https://xvenomme.github.io/Economia_e_strategia_aziendale/

- **Parte prima · Il bilancio**: *Il Bilancio* (R. Anthony, D. F. Hawkins, D. Macrì, K. A. Merchant, McGraw-Hill), capitoli 1–11;
- **Parte seconda · La gestione strategica**: M. Caroli, *Economia e gestione sostenibile delle imprese* (McGraw-Hill, 2021) e slide delle lezioni 1, 2, 3, 6 e 8 (corso da 6 CFU), moduli S1–S6.

## Come si usa

| Pagina | A che cosa serve |
|---|---|
| **Studio** | Il piano di oggi: quali argomenti studiare per finire una settimana prima dell'appello, quante carte ripassare, che cosa allenare. Sotto, i capitoli con la percentuale di preparazione. |
| **Appunti** (nei capitoli) | Schemi e figure, etichetta «Esame» sugli argomenti già usciti, pulsante «Segna come studiata», note personali, modalità «Interrogami» che copre definizioni e formule. |
| **Ripasso** | Ripetizione a intervalli (1, 3, 7, 14 giorni) di definizioni, formule, domande aperte e quiz sbagliati. |
| **Allenati** | Palestra delle scritture in partita doppia, generatore di esercizi (19 tipi), laboratorio con i grafici interattivi, quiz misto, domande sbagliate, errori tipici. |
| **Esame** | Com'è fatta la prova, metodo, 13 prove risolte (dicembre 2021 – dicembre 2026), teoria uscita, prova a tempo con il voto in trentesimi. |
| **Formulario**, **Mappa**, **Progressi**, **Foglio dell'ultimo giorno** | Formule con ricerca, programma ufficiale punto per punto, punti deboli e voti, riassunto da stampare. |

La ricerca (tasto `/` oppure `Ctrl K`) cerca in tutto il sito.

I progressi restano solo nel browser. Per portarli su un altro dispositivo: **Progressi → Scarica la copia**, poi **Carica una copia** sull'altro. Il sito funziona anche senza internet dopo la prima visita e si può aggiungere alla schermata Home del telefono.

## Struttura

```
index.html            pagina unica
sw.js                 uso senza internet
assets/data.js        contenuti: appunti, domande, risposte, esercizi, prove d'esame, formulario
assets/extra.js       contenuti aggiunti: altre domande ed esercizi, collegamento argomenti-esame
assets/figure.js      figure degli appunti
assets/gen.js         generatore di esercizi con numeri casuali
assets/scritture.js   operazioni della palestra di partita doppia
assets/lab.js         laboratorio interattivo
assets/app.js         navigazione, capitoli, quiz, esame, formulario
assets/studio.js      piano, ripasso, progressi, ricerca, prove a tempo
assets/style.css      stile (chiaro e scuro)
assets/font/          Inter e Lora (licenza SIL OFL)
```

Nessuna dipendenza e nessuna compilazione: si modificano i file e si pubblica il branch `main` con GitHub Pages. `assets/data.js` è la versione buona dei contenuti: contiene correzioni che non ci sono in eventuali script usati in passato per generarlo. Quando cambi un file in `assets/`, aggiorna anche il numero dopo `?v=` in `index.html`.

## Note sui contenuti

Appunti, domande ed esercizi sono materiale di studio scritto a partire dai libri e dalle lezioni: i numeri degli esempi del bilancio sono quelli del testo, gli esercizi usano numeri nuovi. Le tracce delle prove passate sono riscritte con parole nuove mantenendo i dati. Non sono riportati testi o esercizi dei libri.
