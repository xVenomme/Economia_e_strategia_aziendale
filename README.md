# Economia e Strategia Aziendale · ripasso per l'esonero

Sito statico per studiare il libro *Il Bilancio* (R. Anthony, D. F. Hawkins, D. Macrì, K. A. Merchant, McGraw-Hill), capitolo per capitolo:

- **Riassunto** a schemi di ogni capitolo, con un paragrafo introduttivo per ogni argomento;
- **Quiz** a risposta multipla con la spiegazione di ogni risposta, il punteggio e il ripasso degli errori;
- **Domande aperte** con una risposta breve da esame;
- **Esercizi** numerici con la soluzione passo per passo;
- **Simulazione d'esonero** con domande pescate da tutti i capitoli in programma;
- **Formulario** di tutti gli indici, con ricerca.

Programma dell'esonero: capitoli 1–8 e 11. I capitoli 9 e 10 sono in appendice.

## Pubblicarlo con GitHub Pages

1. Crea un nuovo repository su GitHub (per esempio `economia-strategia-quiz`).
2. Carica il contenuto di questa cartella nella radice del repository: `index.html`, la cartella `assets/`, `.nojekyll` e questo `README.md`.
   Dal sito di GitHub: **Add file → Upload files**, trascina i file e la cartella, poi **Commit changes**.
   Da terminale:
   ```bash
   git init
   git add .
   git commit -m "Sito di ripasso Economia e Strategia Aziendale"
   git branch -M main
   git remote add origin https://github.com/TUO-UTENTE/economia-strategia-quiz.git
   git push -u origin main
   ```
3. Nel repository vai su **Settings → Pages**, alla voce *Build and deployment* scegli **Deploy from a branch**, branch `main`, cartella `/ (root)`, e salva.
4. Dopo un minuto il sito è online su `https://TUO-UTENTE.github.io/economia-strategia-quiz/`.

Il sito funziona anche aprendo `index.html` direttamente dal computer, senza installare nulla.

## Struttura

```
index.html          pagina unica dell'app
assets/style.css    stile (tema chiaro e scuro automatici)
assets/app.js       logica: navigazione, quiz, simulazione, formulario
assets/data.js      contenuti: riassunti, domande, risposte, esercizi, formulario
```

I punteggi dei quiz e le domande segnate come "da ripassare" restano salvati nel browser (localStorage), non vengono inviati da nessuna parte.

## Note sui contenuti

Riassunti, domande ed esercizi sono materiale di studio scritto a partire dal libro: i numeri degli esempi (Garsden, Campus Pizza, Franchi, Morini, Franchetti…) sono quelli del testo, mentre gli esercizi usano numeri nuovi sul modello degli esempi. Non sono riportati testi o esercizi del libro.
