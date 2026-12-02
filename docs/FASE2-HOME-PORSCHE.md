# Fase 2a (rifatta) — Home su reference porsche.com/italy

Reference: porsche.com/italy (analisi in `docs/FASE1B-PORSCHE.md`). Apertura mantenuta da newland su richiesta (preloader canvas con il logo che si apre), ricolorata col nero Porsche `#010205`.

## Struttura

| # | Sezione | Modello Porsche | Motion |
|---|---|---|---|
| 0 | Apertura | (newland, preloader `k()`) | barra 120m→viewport 1.2s + 0.5s, poi altezza 1.2s, `cubic-bezier(.77,0,.175,1)` |
| 1 | Stage: reel + titolo + CTA + 3 tile | HomeStage | titolo 1.2s `cubic-bezier(0,0,.2,1)` da +40px; CTA e pausa .4s ritardo .6s da +12px; tile 1.2s da +30px, ritardi 0/.2/.4s (≥1000px); freccia "scorri" dopo 2s; pulsante pausa |
| 2 | Chi siamo: testo a sinistra, immagine a destra | EnhancedFinder | statico, come in Porsche |
| 3 | Servizi: titolo + 3 file da 3 tile | Teaser | ogni fila entra in vista con cascata 0/.2/.4s; zoom immagine 1.05 in .24s `ease-in-out` |
| 4 | Auto in vendita | CarRange | sezione da bianco a `#010205` in 1.2s `cubic-bezier(.4,0,.5,1)`; tile .6s da +30px; coppie 55% / 45% in .6s; CTA show 1.2s / hide .4s; su mobile carosello con indicatori (barretta 0.6s, avanzamento 9.5s) |
| 5 | Fascia contatti con lo stesso reel | ShopFeed banner | titolo 1.2s da +40px; video caricato quando arriva in vista |
| 6 | Footer scuro | pnav-footer | — |

Trigger: IntersectionObserver `rootMargin: -80px 0px`, classe aggiunta una volta (porting di `applyClassWhenScrollInto`). Movimento ridotto: niente apertura, nessuna animazione di entrata, video sostituiti dal poster.

## Misurato in Playwright (Chrome, 1440×900 e 390×844)

| Comportamento | Atteso | Misurato |
|---|---|---|
| Titolo stage | `p-headline 1.2s cubic-bezier(0,0,.2,1)` | identico, opacity 1, transform nullo a fine animazione |
| CTA stage | `.4s` ritardo `.6s` | identico |
| Tile stage | ritardi 0 / .2 / .4s | `0s · 0.2s · 0.4s`, tutte a opacity 1 |
| Servizi in cascata | a 300ms dall'ingresso: prima in corso, terza ferma | opacity `0.51 · 0.15 · 0.00` |
| Zoom tile in hover | `scale3d(1.05,…)` | `matrix3d(1.05, …)` |
| Auto in vendita | sfondo `#010205` in vista | `rgb(1, 2, 5)` |
| Coppia in hover (1440px) | 55% e 45% meno i gap | 747px / 603px |
| Video | 1080p desktop, verticale 540p mobile | `reel-h-1080.mp4`, `reel-v-540.mp4` in riproduzione |
| Carosello mobile | primo pallino selezionato e in avanzamento | `is-selected is-running` |
| Menu mobile | si apre e si richiude | ok (corretto un bug: il menu copriva il pulsante di chiusura) |
| Console / 404 | — | nessun errore, nessuna risposta ≥400 |

## Approssimazioni (non ricavate dal codice Porsche)

1. **Sfumatura sopra il video dello stage**: aggiunta per leggere il titolo bianco; nel codice Porsche non l'ho trovata.
2. **Sfumature delle tile auto**: altezze misurate (92px sopra, 115px sotto), opacità stimate.
3. **Hover dei pulsanti** (vetro e nero): colori stimati; i valori stanno nel web component del design system, che non ho aperto.
4. **Quando la sezione auto diventa scura**: Porsche alterna `toDark/toWhite` ma il trigger non è recuperabile; qui scatta quando la sezione attraversa il centro dello schermo.
5. **Header**: posizione e comportamento Porsche (assoluto, scorre via). Il menu Porsche è un componente esterno chiuso (`nav.porsche.com`), quindi su mobile uso il menu di newland, già documentato.
6. **Tile auto senza video in hover**: Porsche fa partire un video, qui ci sono solo foto.
7. **Tipografia**: dimensioni misurate a 1440px e rese fluide con `clamp`; il font è Lato (Porsche Next non è utilizzabile).
