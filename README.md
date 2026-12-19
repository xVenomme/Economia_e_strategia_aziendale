# Economia e Strategia Aziendale · ripasso per l'esame

Sito statico per preparare tutto l'esame di Economia e Strategia Aziendale, nelle due parti del programma:

- **Parte prima · Il bilancio**: *Il Bilancio* (R. Anthony, D. F. Hawkins, D. Macrì, K. A. Merchant, McGraw-Hill), capitoli 1–11;
- **Parte seconda · La gestione strategica**: M. Caroli, *Economia e gestione sostenibile delle imprese* (McGraw-Hill, 2021) e slide delle lezioni 1, 2, 3, 6 e 8 (corso da 6 CFU), moduli S1–S6.

Per ogni capitolo o modulo:

- **Appunti** a schemi, scritti in modo semplice, con un paragrafo introduttivo per ogni argomento: bastano da soli per preparare l'esame;
- **Quiz** a risposta multipla con la spiegazione di ogni risposta, il punteggio e il ripasso degli errori;
- **Domande aperte** con una risposta da esame (quelle uscite nelle prove sono segnate);
- **Esercizi** numerici con la soluzione passo per passo.

E in più:

- **Esame**: com'è fatta la prova e che cosa esce più spesso, il metodo per ogni tipo di esercizio, le 13 prove passate (dicembre 2021 – dicembre 2026) riscritte e risolte, la teoria uscita con le risposte modello, gli esercizi svolti in aula, una prova casuale a tempo e un generatore di esercizi (17 tipi, 5 dei quali sulla strategia: concentrazione, fare o comprare, VAN, EVA, struttura dei costi; numeri sempre nuovi, soluzione passo per passo e controllo delle risposte);
- **Simulazione** a quiz su una parte o su tutto il programma;
- **Formulario** di indici ed equazioni, con ricerca;
- **Mappa** del programma;
- **Conto alla rovescia** all'appello scelto (28 gennaio o 11 febbraio 2027) e pulsante per il **tema chiaro o scuro**.

## Pubblicarlo con GitHub Pages

1. Carica nella radice del repository `index.html`, la cartella `assets/`, `.nojekyll` e questo `README.md`.
2. In **Settings → Pages** scegli **Deploy from a branch**, branch `main`, cartella `/ (root)`.
3. Dopo un minuto il sito è online su `https://TUO-UTENTE.github.io/NOME-REPOSITORY/`.

Il sito funziona anche aprendo `index.html` direttamente dal computer, senza installare nulla.

## Struttura

```
index.html          pagina unica dell'app
assets/style.css    stile (tema chiaro e scuro automatici)
assets/app.js       logica: navigazione, quiz, simulazione, pagina esame, formulario
assets/data.js      contenuti: appunti, domande, risposte, esercizi, prove d'esame, formulario
assets/gen.js       generatore di esercizi con numeri casuali e soluzioni calcolate
```

I punteggi dei quiz e le domande segnate come "la so" o "da ripassare" restano salvati nel browser (localStorage), non vengono inviati da nessuna parte.

## Note sui contenuti

Appunti, domande ed esercizi sono materiale di studio scritto a partire dai libri e dalle lezioni: i numeri degli esempi del bilancio sono quelli del testo, mentre gli esercizi usano numeri nuovi sul modello degli esempi. Le tracce delle prove passate sono riscritte con parole nuove mantenendo i dati. Non sono riportati testi o esercizi dei libri.
