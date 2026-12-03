# Fase 2a (rifatta) — Home su reference porsche.com/italy

Reference: porsche.com/italy (analisi in `docs/FASE1B-PORSCHE.md`). Apertura mantenuta da newland su richiesta (preloader canvas con il logo che si apre), ricolorata col nero Porsche `#010205`.

## Struttura (aggiornata dopo il feedback del 3 dicembre, secondo giro)

| # | Sezione | Modello | Motion |
|---|---|---|---|
| 0 | Apertura | newland, preloader `k()` | barra 120m→viewport 1.2s + 0.5s, poi altezza 1.2s, `cubic-bezier(.77,0,.175,1)` |
| — | Header: logo POLLESEL—1973 a sinistra, riquadro a destra (Servizi · Chi siamo · Contatti · Prenota, **senza telefono**) | Vibrolux `Header` | vedi sotto |
| 1 | Hero: reel a tutto schermo meno 64px, lista dei 6 servizi sopra il video | newland 38463 + 44083 | parallax −30% → +30%; hover su una voce: sfondo sostituito subito dalla foto del servizio, voce nel colore d'accento, categoria a sinistra, titolo sostituito dalla riga alternativa (nessuna transizione) |
| 2 | Intro nella fascia bianca sotto l'hero, in basso a sinistra | newland `.intro` | statica |
| 3 | Chi siamo: descrizione dal sito originale, telefono e indirizzo con link a Google Maps | Vibrolux `/azienda/` "In numeri" (`Horizon` + `Stats`) | shader WebGL2: il nero sale dal basso con il bordo illuminato, la curva si appiattisce salendo (raggio 1.6 → 20 × larghezza, potenza 2), luce alta 0.6 × la fascia bianca; testi: occhiello, poi voci sfalsate (ritardo 0.1s, passo 0.25s), poi colonna (ritardo 0.3s), tutti da `y 40`, 0.75s power4.out, agganciati dopo 500ms |
| 4 | Servizi: 6 schede in 2 file da 3 | Porsche CarRange | sfondo a `#010205` in 1.2s; schede .6s da +30px; in hover la scheda va al 40% della fila e le altre due al 30%, width .6s; CTA show 1.2s / hide .4s; carosello mobile invariato |
| 5 | Fascia contatti con lo stesso reel | Porsche ShopFeed banner | titolo 1.2s da +40px |
| 6 | Footer | Vibrolux `Footer` | vedi sotto |

I 6 servizi sono i sei principali del sito originale (`m.pollesel.it/servizi.html`): tagliando, diagnosi, cambio automatico, revisioni, restauro, gommista. Elettrauto, freni, clima e ricambi sono nelle descrizioni; l'elenco completo (10 voci, comprese cristalli e vendita auto) resta nel footer.

**Colori:** nero `#010205`, bianco e, come terzo colore, il rosso del wordmark Pollesel `#d10029` (`--c-red`), usato poco: trattino del logo (header, riquadro, footer), etichetta e voce attiva dell'hero, quadratino delle etichette, pulsante Prenota, hover dei link del footer, sfumatura ai lati della luce dell'orizzonte. Sostituisce l'ambra, che compariva solo nell'hero.

**Carattere:** una sola famiglia, Archivo (variabile, peso 100–900, larghezza 62–125%), al posto di Lato e Martian Mono. Testo a larghezza normale; titoli a 112.5%; etichette maiuscole, footer, pulsante Prenota e "1973" del logo a 125% (Expanded). Le cifre "1973" del logo nel footer e del preloader sono tracciati di Archivo Expanded Bold, alti quanto le lettere di POLLESEL. Sui telefoni l'indice del footer torna a larghezza normale per stare su due colonne in 366px.

**Marchi:** Citroën, DS Automobiles e la rete Eurorepar, monocromatici, nella fascia bianca sotto l'hero (a destra dell'intro) e in "Chi siamo", nell'angolo in basso a sinistra dove Vibrolux mette il quadrato di `Stats`.

### Header (Vibrolux)

- `position: fixed`, padding 36px; riquadro: radius 16px, `hsla(0,0%,9%,.5)` + `blur(25px)`, min-width 600px, altezza 44px, gap 60px, testo 14px; in hover sulle voci le altre diventano `#b9bec6` (.5s).
- `isScrolled` quando `scrollY > innerHeight × 1` (qui: la fine dell'hero meno il fondo del logo, vedi approssimazioni): il logo a sinistra sparisce (.25s) e il logo entra nel riquadro, `x 4rem → 0`, opacità 0 → 1, 0.5s power4.out.
- `inFooter` quando il top del footer è sopra `0.5 × innerHeight`: il riquadro si nasconde (.35s).
- Sotto 1000px: riquadro ridotto con pulsante menu, che apre il menu a schermo intero di newland.
- La voce "Auto in vendita" non c'è più perché quella sezione ora sono i servizi.

### Footer (Vibrolux)

- Archivo Expanded maiuscolo 12px (Vibrolux: Martian Mono); indice in 4 colonne numerate (1.x pagine, 2.x 7 servizi, 3.x telefono, email, posizione con doppio tocco, 4.x orari e dati legali); colophon che in hover scambia copyright e crediti.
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

## Misurato dopo il terzo giro di feedback (Playwright, 1440×900 e 390×844)

| Comportamento | Atteso | Misurato |
|---|---|---|
| Carattere | Archivo ovunque | `Archivo`, caricato |
| Rosso terziario | Prenota, trattino del logo, voce attiva | `rgb(209, 0, 41)` su tutti e tre |
| Marchi | Citroën, DS Automobiles, Eurorepar | presenti nell'intro e in Chi siamo |
| Footer su telefono (Vibrolux ≤767px) | 2 colonne larghe quanto le voci, 11px, margini 12px, nessuna voce a capo | colonne 132 / 178 px, 0 voci fuori schermo, 0 a capo |
| "Posizione" nel footer | primo tocco cambia solo l'etichetta | "Apri posizione ↗", la pagina resta |
| Console / 404 | — | nessun errore, nessuna risposta ≥400 |

## Misurato dopo il secondo giro di feedback (Playwright, 1440×900 e 390×844)

| Comportamento | Atteso | Misurato |
|---|---|---|
| Voci del riquadro | niente telefono | Servizi · Chi siamo · Contatti (+ Prenota) |
| Altezza hero | `100svh − 64px` | 836 px su 900 |
| Lista servizi | 6 voci, etichetta dalla colonna 13 di 24 | 6 voci, etichetta a 728 px |
| Intro | sotto l'hero, a sinistra | top 844 px, left 16 px |
| Hover su una voce | layer del servizio, reel nascosto, voce `#f2a23c`, categoria e riga alternativa visibili | come atteso (`000100`, reel nascosto, `rgb(242, 162, 60)`) |
| Parallax | 0% in cima, cresce con lo scroll | `translateY(13.33%)` a scrollY 400 |
| Chi siamo | WebGL attivo, testi visibili, telefono e Maps | WebGL on, opacità 1 ovunque, `tel:+390422741116` e link a Google Maps |
| Schede servizi | 6, due file da 3; hover 40/30/30 | 6; prima fila 528 · 396 · 396 px in hover, seconda 440 × 3 |
| Mobile | reel verticale, nessun layer caricato, testi di Chi siamo visibili | `reel-v-540.mp4`, 0 layer, opacità 1 |
| Movimento ridotto | niente apertura, parallax, video; testi subito visibili | come atteso |
| Console / 404 | — | nessun errore, nessuna risposta ≥400 (desktop e mobile) |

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
7. **Tipografia**: dimensioni misurate a 1440px e rese fluide con `clamp`; il font è Archivo (Porsche Next non è utilizzabile).
8. **Scrub del logo nel footer**: Vibrolux usa GSAP ScrollTrigger con `scrub: 1.5`; qui lo stesso ritardo è reso con un inseguimento esponenziale (costante 0.5s, ~1.5s per arrivare a destinazione). Il trattino del logo Pollesel prende il ruolo del cerchio di Vibrolux.
9. **Hero newland con foto**: in newland ogni voce ha un video; qui ogni servizio ha una foto (stesso swap istantaneo, preparate al primo ingresso del puntatore). La foto della diagnosi arriva solo a 960px.
10. **Sfumatura sul video dell'hero e pulsante pausa**: non ci sono in newland; servono per leggere la lista bianca e per poter fermare un video in autoplay.
11. **Logo dell'header**: Vibrolux lo nasconde dopo uno schermo; qui l'hero è alto 64px in meno, quindi sparisce alla fine dell'hero, prima di passare sulla fascia bianca.
12. **Schede a tre**: Porsche allarga una coppia 55/45; su file da tre ho tenuto la stessa logica con 40/30/30.
13. **Chi siamo**: lo shader e i tempi sono quelli di Vibrolux; cambiano i colori (nero Porsche, grigi del footer, rosso Pollesel al posto del blu Vibrolux) e il carattere (Archivo Expanded Bold al posto del Vibrolux Display). Al posto delle cifre ci sono telefono e indirizzo.
14. **Logo Eurorepar**: il file pubblicato da eurorepar.it è un'immagine dentro un SVG; l'ho ricalcato in vettoriale monocromatico (disco e scritte pieni, "E" scavata). Da sostituire con il vettoriale ufficiale del kit della rete.
