# Federico Carcone — Portfolio Pro

Portfolio statico responsive, realizzato con HTML5, CSS3 e JavaScript moderno, senza dipendenze esterne a runtime. Tutti i 10 progetti precedenti sono presenti, più NerdSpace, Orbit e Parco dei Musetti. Interfaccia italiana/inglese, tema chiaro/scuro, ricerca testuale, filtri per categoria, dettagli espandibili, navigazione responsive e animazioni progressive.

## Avvio rapido
Estrai la cartella e apri `index.html` in un browser. Non servono Node.js, npm o un server backend. Per simulare il deploy puoi avviare un server statico dalla cartella (es. `npx serve .`).

## Deploy senza perdere il sito precedente
1. Conserva una copia del vecchio progetto o crea un branch Git separato.
2. Copia nella root del repository del portfolio i contenuti di questa cartella (index.html, assets, netlify.toml ecc.), senza sostituire la directory .git.
3. Controlla in locale, poi esegui il commit sul branch e, se va bene, fai merge sul branch pubblicato da Netlify. In alternativa carica la cartella direttamente in Netlify come deploy manuale.
4. Su Netlify il sito è statico: nessun comando di build, publish directory `.`. Questo pacchetto non modifica il sito attuale.

## Personalizzazione
- `index.html`: contenuto, progetti, collaboratori, link, testi italiani e traduzioni inglesi in attributi data-en.
- `assets/css/style.css`: design tokens, temi, layout, responsive, animazioni.
- `assets/js/script.js`: filtri, ricerca accent-insensitive, lingua, tema, navigazione, progress, reveal, pointer effect.
- `assets/images/`: copertine e foto in formato WebP; SVG vettoriali.
- `assets/fonts/`: Space Grotesk e DM Mono, licenze OFL incluse.

## Prima della pubblicazione
- NerdSpace utilizza il suo indirizzo pubblicato verificato; inserisci quello di Orbit quando sarà disponibile (attualmente è in sviluppo).
- Agency Energy e Martial Fighters non avevano URL nel portfolio originale.
- Verifica i contatti e il numero WhatsApp: ho mantenuto i riferimenti originali, aggiungendo il prefisso italiano +39 al numero WhatsApp.
- Le copertine di Orbit e Parco dei Musetti sono illustrazioni grafiche editoriali, non screenshot del prodotto. NerdSpace usa l'immagine originale recuperata dal suo progetto.
- Le tecnologie dei progetti più vecchi sono riprese dal portfolio o descritte genericamente in base al contesto; controlla i dettagli di ciascuno.
- Non sono state inventate esperienze lavorative, clienti, certificazioni o metriche. Le vecchie percentuali di autovalutazione sono sostituite da gruppi di competenze.

## Verifiche
- `node --check assets/js/script.js`: sintassi JavaScript.
- `node tests/state.test.cjs`: test della logica UI con DOM simulato (filtro, ricerca, reset, lingua e tema).
- `python tests/browser_smoke.py`: test reali in Chromium con Playwright, installando prima `pip install playwright` e `playwright install chromium`. Questo test è incluso ma non è stato eseguito con successo qui perché mancava il binario Chromium. Non sostituisce una verifica manuale del layout e dei link esterni.
