# Fase 2a — Home

Avvio locale: `python3 -m http.server 8417 --directory .` dalla cartella del progetto, poi http://127.0.0.1:8417/
(serve un server: i moduli JS non funzionano aprendo il file con doppio clic).
Verifica automatica: `node tests/home-check.cjs` (Playwright + Chrome di sistema; screenshot in `tests/output/`).

## Cosa c'è

| Blocco | Sorgente newland | Stato |
|---|---|---|
| Preloader canvas `POLLESEL — 1973` | 67914 `k()` | ✅ |
| Header: wordmark con trattino in hover, text roll della nav, colore per sezione, burger + menu | 67914 `j()` `f()`, 52628 | ✅ |
| Hero: reel autoplay (orizzontale ≥769px, verticale sotto), parallax ±30%, lista 6 servizi con swap del video | 38463, 44083, 92112, 31703, 57758 | ✅ |
| Intro + barra bianca sticky che entra negli ultimi 40px | 52628 | ✅ |
| Auto in vendita (griglia 6×, hover che porta le altre card al 10%, riga info a tutta larghezza) | 8742, 35665, CSS `.work-item` | ✅ |
| Promo in evidenza (duotone rosso in hover) | 78896, 9225 | ✅ |
| Footer con video sticky, sede, orari, "Ti richiamiamo" | 67914 `x()` `g()` `p()` `h()` | ✅ |
| Fade di entrata della pagina, cursore `wait` al click, reset/ritorno dello scroll | 83799, 67914 `W()` `I()` | ✅ |
| `prefers-reduced-motion` | (non c'è in newland) | ✅ aggiunto |

## Misurato in Playwright (1440×900 e 390×844)

| Comportamento | Atteso (newland) | Misurato |
|---|---|---|
| Lenis | 1.2.3, lerp 0.1, smoothWheel, syncTouch false | 1.2.3, lerp 0.1, smoothWheel true, syncTouch false |
| Altezza hero | `100svh − 64px` | 836px su 900 |
| Parallax hero | y = −30% → +30% su offset `["0 100vh","100vh 0"]` | 0% in cima, 30% dopo lo scroll |
| Swap servizio in hover | istantaneo, video in 150ms quando è pronto | layer cambiato subito; video visibile su `loadeddata` (traccia eventi) |
| Preload degli altri servizi | `preload="auto"` dopo il primo pointerenter | `preload=auto`, in riproduzione nascosta |
| Trattino logo | 1.4rem → 4rem, 0.5s ease-in-out | 36px a 250ms, 40px a 650ms |
| Text roll nav | 500ms `cubic-bezier(.77,0,.175,1)` | in movimento a 250ms (−15.9px su 19) |
| Barra bianca sticky | translateY(−40px) → 0 | `translateY(0px)` dopo lo scroll |
| Card in hover | altre a opacity 0.1, 100ms | `0.1 1 0.1 0.1 0.1 0.1` a 150ms |
| Riga info card | larga `100vw − 3.2rem`, allineata a sinistra | left 16px, width 1408px |
| Promo in hover | overlay a 1, testo nel colore brand | overlay 1, `rgb(209,0,41)` |
| Footer | video sticky in riproduzione | `footer-scintille-1080.mp4` in riproduzione |
| Mobile: reel | resa "low" | `hero-reel-v-540.mp4` in riproduzione, nessun layer servizi caricato |
| Mobile: menu | opacity 100ms, header bianco, burger ±45° | 0.84 a 60ms, 1 a 260ms, header bianco, `rotate(45deg) translateY(.6rem)` |
| Console / 404 | — | nessun errore, nessuna risposta ≥400 |

## Scostamenti da newland (tutti voluti, nessuno nel motion)

1. **Velo e click sull'hero.** In newland il velo `bg-black/40` con cursore `s-resize` e click → `#content` è *sotto* il media (z-index 1): verificato sul sito live con `elementFromPoint`, il click colpisce il `<video>`. L'ho replicato identico, quindi anche qui il velo non si vede e il click non scorre. Se lo vuoi attivo basta un `z-index`, ma sarebbe una differenza da newland.
2. **Dimensione del wordmark nel preloader.** "POLLESEL" è un logo 12:1, "new" di newland è 2.5:1. Le lettere sono alte 76/107 del box (l'altezza della x di newland) e, su schermi stretti, sono ridotte perché il wordmark stia nella metà sinistra. Barra, tempi e curve sono identici.
3. **Wordmark nell'header.** `POLLESEL` (maschera SVG, colore = `currentColor`) + trattino newland + `1973` in Lato 700, lettere alte 1.6rem, trattino centrato sull'altezza delle maiuscole.
4. **Reel verticale** sotto i 768px (lo stesso limite che newland usa per passare alla resa "low").
5. **Preloader in un sito statico**: si vede al caricamento diretto o con ricarica della home, non arrivando da un link interno (come lo stato della SPA newland).
6. **"Ti richiamiamo"** al posto del newsletter: stesso form, apre una mail precompilata a info@pollesel.it (nessun backend).
7. **Dati segnaposto**: auto, prezzi, promo e categorie dei servizi sono inventati per il mockup. I link verso /servizi/, /auto/, /contatti/, /news/ portano a pagine che arrivano nelle prossime fasi.

## Non verificato

- Le **registrazioni video** di Playwright non sono state salvate in questa sessione (cartelle vuote, probabilmente manca l'ffmpeg di Playwright 1.65). Servono per il confronto affiancato finale: le sistemo in quella fase.
- Il confronto visivo con newland affiancato è rimandato alla checklist finale, come previsto.
- Safari / iOS non provati (solo Chrome).
