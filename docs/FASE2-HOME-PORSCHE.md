# Fase 2a (rifatta) — Home su reference porsche.com/italy

Reference: porsche.com/italy (analisi in `docs/FASE1B-PORSCHE.md`). Apertura mantenuta da newland su richiesta (preloader canvas con il logo che si apre), ricolorata col nero Porsche `#010205`.

## Struttura (aggiornata dopo il feedback del 3 dicembre)

| # | Sezione | Modello | Motion |
|---|---|---|---|
| 0 | Apertura | newland, preloader `k()` | barra 120m→viewport 1.2s + 0.5s, poi altezza 1.2s, `cubic-bezier(.77,0,.175,1)` |
| — | Header: logo POLLESEL—1973 a sinistra, riquadro a destra (Servizi · Chi siamo · Contatti · telefono · Prenota) | Vibrolux `Header` | vedi sotto |
| 1 | Stage: reel + titolo + CTA | Porsche HomeStage | titolo 1.2s `cubic-bezier(0,0,.2,1)` da +40px; CTA e pausa .4s ritardo .6s da +12px; freccia "scorri" dopo 2s; pulsante pausa. **Tile sotto lo stage rimosse** |
| 2 | Chi siamo, centrata (margini uguali) | Porsche EnhancedFinder | statico |
| 3 | Servizi: 10 schede a coppie | Porsche CarRange (ex "Auto in vendita") | sfondo a `#010205` in 1.2s `cubic-bezier(.4,0,.5,1)`; schede .6s da +30px; coppie 55% / 45% in .6s; CTA show 1.2s / hide .4s; carosello mobile (barretta 0.6s, avanzamento 9.5s). **Griglia servizi a tile rimossa**; la vendita auto è una delle 10 schede |
| 4 | Fascia contatti con lo stesso reel | Porsche ShopFeed banner | titolo 1.2s da +40px; video caricato in vista |
| 5 | Footer | Vibrolux `Footer` | vedi sotto |

### Header (Vibrolux)

- `position: fixed`, padding 36px; riquadro: radius 16px, `hsla(0,0%,9%,.5)` + `blur(25px)`, min-width 600px, altezza 44px, gap 60px, testo 14px; in hover sulle voci le altre diventano `#b9bec6` (.5s).
- `isScrolled` quando `scrollY > innerHeight × 1`: il logo a sinistra sparisce (.25s) e il logo entra nel riquadro, `x 4rem → 0`, opacità 0 → 1, 0.5s power4.out.
- `inFooter` quando il top del footer è sopra `0.5 × innerHeight`: il riquadro si nasconde (.35s).
- Sotto 1000px: riquadro ridotto con pulsante menu, che apre il menu a schermo intero di newland.
- La voce "Auto in vendita" non c'è più perché quella sezione ora sono i servizi.

### Footer (Vibrolux)

- Martian Mono maiuscolo 12px; indice in 4 colonne numerate (1.x pagine, 2.x servizi, 3.x contatti e orari, 4.x dati legali); colophon che in hover scambia copyright e crediti.
- Colonne: da `y 40`, opacità 0, 0.75s power4.out, ritardo 0.2s, sfalsate di 0.1s, una volta quando il footer entra in vista.
- Logo a tutta larghezza legato allo scroll (da "top bottom" a fine pagina): trattino `scale 0 → 1`, 0.35s back.out(1.7) a 0; lettere e cifre `translateY 44 → 0`, 0.3s power3.out, sfalsate di 0.012s ciascuna, da 0.35s.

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

## Misurato dopo il feedback del 3 dicembre (Playwright, 1440×900 e 390×844)

| Comportamento | Atteso | Misurato |
|---|---|---|
| Header | logo a 36/36, riquadro a destra 36/36 | logo 36/36; riquadro a 36 dal bordo destro, 600×44 |
| Tile stage e griglia servizi | rimosse | assenti |
| Dopo 1.2 schermi | `is-scrolled`, logo nel riquadro | `is-scrolled`, logo sinistro a opacità 0, logo nel riquadro visibile |
| Chi siamo | centrata | margini 226 / 226 px |
| Schede servizi | 10, coppie 55/45 | 10; 747 / 603 px in hover |
| Colonne footer | opacità 1 dopo l'entrata | 1.00 · 1.00 · 1.00 · 1.00 |
| Logo footer | `translateY(44px)` a inizio footer, 0 a fine pagina | come atteso; trattino `scale(1)` |
| Riquadro header in fondo alla pagina | nascosto | `in-footer`, opacità 0 |
| Console / 404 | — | nessun errore, nessuna risposta ≥400 (desktop e mobile) |

## Approssimazioni (non ricavate dal codice Porsche)

1. **Sfumatura sopra il video dello stage**: aggiunta per leggere il titolo bianco; nel codice Porsche non l'ho trovata.
2. **Sfumature delle tile auto**: altezze misurate (92px sopra, 115px sotto), opacità stimate.
3. **Hover dei pulsanti** (vetro e nero): colori stimati; i valori stanno nel web component del design system, che non ho aperto.
4. **Quando la sezione auto diventa scura**: Porsche alterna `toDark/toWhite` ma il trigger non è recuperabile; qui scatta quando la sezione attraversa il centro dello schermo.
5. **Header**: sostituito dall'header Vibrolux (valori sopra). Su mobile resta il menu di newland.
6. **Tile auto senza video in hover**: Porsche fa partire un video, qui ci sono solo foto.
7. **Tipografia**: dimensioni misurate a 1440px e rese fluide con `clamp`; il font è Lato (Porsche Next non è utilizzabile).
8. **Scrub del logo nel footer**: Vibrolux usa GSAP ScrollTrigger con `scrub: 1.5`; qui lo stesso ritardo è reso con un inseguimento esponenziale (costante 0.5s, ~1.5s per arrivare a destinazione). Il trattino del logo Pollesel prende il ruolo del cerchio di Vibrolux.
