# Fase 1b — Analisi porsche.com/italy → Autofficina Pollesel

Data: 2 dicembre 2026. Decisioni prese: **porsche.com/italy sostituisce newland.tv** come reference (layout, componenti, motion); **palette Porsche** al posto del rosso e del blu.

Metodo: la pagina è protetta da Akamai (curl → 403), quindi l'ho aperta nel browser integrato e ho letto DOM, fogli di stile e bundle dalla pagina stessa.

## 1. Stack

| Cosa | Valore |
|---|---|
| Framework | **Astro 7.4.11**, componenti interattivi come isole **Vue 3** |
| Design system | **Porsche Design System v4.10.1** (web component `p-display`, `p-heading`, `p-link`, `p-link-tile`, `p-tag`…), header `p-header`, footer `pnav-footer` |
| Animazioni | **Solo CSS** (`@keyframes` + classi aggiunte da IntersectionObserver). Nessuna libreria di animazione, niente GSAP/Lenis/Framer |
| Scroll | **Nativo** (`scroll-behavior: auto`), nessuno smooth scroll |
| Video | Player Plyr (`PcomVideoPlyr`), poster con fade `0.6s ease-in-out` |
| Font | Porsche Next (proprietario, non utilizzabile) → resta **Lato** di Pollesel |

Conseguenza per Pollesel: niente Lenis né Motion. CSS + un piccolo JS vanilla con IntersectionObserver, come fa Porsche.

## 2. Struttura della home Porsche

1. **Stage** (`HomeStage`): video a tutto schermo su fondo `#010205`, titolo display, un pulsante, indicatore di scroll, pulsante pausa; sotto, **3 tile** in fila.
2. **Gamma** (`CarRange`): titolo + tile dei modelli a coppie; in hover la tile si allarga (55/45) e parte il video.
3. **Finder** (`EnhancedFinder`): testo a sinistra, CTA, immagine grande a destra.
4. **Banner** (`ShopFeed`): media a tutta larghezza + titolo, poi 3 tile.
5. **Teaser** (`Teaser`): titolo "Scopri" + 3 tile con immagine.
6. **Footer** (`pnav-footer`), scuro.

Header: `position: absolute`, tema scuro sopra lo stage, **scorre via con la pagina** (non è fisso).

## 3. Motion: sorgente → comportamento → valori

Curva usata quasi ovunque: **`cubic-bezier(0, 0, .2, 1)`** (entrate). Per i cambi di colore: **`cubic-bezier(.4, 0, .5, 1)`**.

| Sorgente | Comportamento | Valori esatti |
|---|---|---|
| `applyClassWhenScrollInto` | Trigger di tutte le entrate | IntersectionObserver `rootMargin: "-80px 0px"`, la classe "…AnimationEnds" viene aggiunta **una volta sola**. Variante a cascata: elemento *i* parte dopo `i × (600 + 100) ms`. Con riduzione del movimento la classe iniziale viene tolta (niente animazione) |
| `HomeStageMain__headlineAnimation` | Titolo dello stage | da `opacity 0, translateY(40px)` → `1, 0`, **1.2s** `cubic-bezier(0,0,.2,1)` |
| `HomeStageMain__buttonAnimation` | CTA e pulsante pausa | da `opacity 0, translateY(12px)` → `1, 0`, **0.4s, ritardo 0.6s** (curva di default `ease`); pausa con `rootMargin "80px 0px"` |
| `HomeStage__tilesAnimation` | 3 tile sotto lo stage | da `opacity 0, translateY(30px)`, **1.2s** `cubic-bezier(0,0,.2,1)`; ritardi **0 / 0.2s / 0.4s** da 1000px in su, 0 su mobile |
| `HomeStage__disclaimer` | Note legali | fade 1.2s, `rootMargin "-40px 0px"` |
| `PcomScrollIndicator` | Freccia "scorri" | compare **2000ms** dopo il caricamento se `scrollY = 0`: `opacity .4s ease-in`; sparisce allo scroll `.25s cubic-bezier(.4,0,.5,1)`; freccia che rimbalza `2s`, ritardo `1s`, infinita (translateY 6px); click = scroll di **300px** `smooth` |
| `CarRange__headlineAnimation` | Titolo della gamma | da +40px, **1.2s** `cubic-bezier(0,0,.2,1)` |
| `CarRange__tilesAnimation` | Tile della gamma | da `opacity 0, +30px`, **0.6s** `cubic-bezier(0,0,.2,1)` |
| `CarRange__toDark / toWhite` | Sfondo e titolo cambiano colore | `background-color` e `color` in **1.2s** `cubic-bezier(.4,0,.5,1)` (bianco `#fff` ↔ `#010205`) |
| `DesktopCarRange` | Tile a coppie, hover che allarga | larghezza base `50%` meno il gap; tile in hover **55%**, la vicina **45%**; `transition: width .6s cubic-bezier(0,0,.2,1)`; durante il resize della finestra transizione disattivata per 150ms |
| `DesktopCarRangeTile` | Video in hover | poster `opacity .6s`; video `show` 1.2s / `hide` 0.4s `cubic-bezier(0,0,.2,1)`; CTA visibili solo in hover (show/hide stesse durate); il video parte quando la tile è al 100% in vista |
| `MobileCarRange` | Gamma su mobile | carosello con indicatori: pallino attivo che diventa barretta `10px → 35px` in **0.6s**, barra di avanzamento **9.5s ease-out** (cambio slide automatico) |
| `ShopFeed__fadeIn` | Titolo del banner | da +40px, **1.2s** `cubic-bezier(0,0,.2,1)` |
| `Teaser__tilesAnimation` | 3 tile | da +30px, **1.2s**, ritardi **0 / 0.2 / 0.4s** (≥1000px) |
| `TeaserTile` | Hover immagine | `transform: scale3d(1.05,1.05,1.05)`, **0.24s ease-in-out**, solo `(hover:hover) and (pointer:fine)` |
| Player | Poster del video | `fadeIn .6s ease-in-out` |

Spaziature fluide del design system (le riuso identiche): `clamp(16px, 1.25vw + 12px, 36px)` (gap), `clamp(32px, 2.75vw + 23px, 76px)`, `clamp(48px, 3vw + 38px, 96px)`, `clamp(80px, 7.5vw + 56px, 200px)`. Contenuto max 1880px. Breakpoint 480 / 760 / 1000 / 1300 / 1760px.

**Non trovato / da completare in fase di costruzione:** il ritardo esatto prima che parta il video in hover nelle tile della gamma (costante minificata `z`), le dimensioni tipografiche di `p-display`/`p-heading` (le leggo dal design system pubblico), il comportamento interno del menu `p-header` (componente chiuso in shadow DOM).

## 4. Palette Porsche (applicata a Pollesel)

| Ruolo | Valore |
|---|---|
| Scuro (fondo stage, gamma, footer) | `#010205` |
| Chiaro | `#ffffff`, superfici `#eeeff2` |
| Testo secondario | grigi del design system (`#6b6d70` su chiaro, `#88898c` su scuro) |
| Accento | nessuno: Porsche non usa un colore d'accento. Il **wordmark POLLESEL** resta l'unico elemento "di marca", in bianco su scuro e in nero su chiaro |

## 5. Mappatura Porsche → Pollesel (con le tue richieste)

| # | Porsche | Pollesel | Le tue richieste |
|---|---|---|---|
| 1 | **Stage**: video + titolo + CTA + 3 tile | Video nuovo (Citroën, DS, Peugeot + officina), titolo "Officina Citroën, DS e Peugeot dal 1973.", CTA "Prenota un intervento"; 3 tile: **Tagliando**, **Revisioni**, **Auto in vendita** | nuovo video dell'hero, marchi Citroën/DS/Peugeot |
| 2 | **Finder** (testo a sinistra, immagine a destra) | **Chi siamo**: storia dal sito attuale (1968 Luigi Pollesel apre a Mansuè sulla Oderzo–Pordenone; dal 1973 rete autorizzata Citroën; oggi Denis, diagnosi moderna; Citroën, DS, Peugeot e restauro di auto storiche) + CTA "La nostra storia"; immagine: Citroën DS storica | come lo screenshot newland che mi hai mandato: testo a sinistra, immagine grande a destra |
| 3 | **Teaser** (titolo + tile a cascata, zoom in hover) | **Servizi**: titolo "I nostri servizi" e **3 file da 3 tile** (Tagliando e manutenzione, Diagnosi elettronica, Cambio automatico, Elettrauto e clima, Gommista, Freni, Revisioni, Cristalli, Restauro auto storiche); ogni fila entra in cascata (0 / 0.2 / 0.4s) mentre scorri | "con lo scorrere del sito vedi i servizi" |
| 4 | **Gamma** (tile a coppie che si allargano, sezione che diventa scura) | **Auto in vendita** rifatta: tile grandi a coppie (Citroën C3/ë-C4, Peugeot 208/3008, DS 7, una storica), etichetta "Nuova / Usata / Km 0", prezzo, CTA in hover; su mobile carosello con indicatori | sezione rifatta da zero |
| 5 | **Banner** (media a tutta larghezza + titolo) | Fascia **contatti**: lo **stesso video dell'hero** a tutta larghezza + "Passa a trovarci a Mansuè" con orari e telefono | video del footer collegato all'hero |
| 6 | **Footer** scuro | Sede, orari, telefono, link, P.IVA, wordmark | |

Promo stagionale e "Ti richiamiamo" escono dalla home (il form di prenotazione va nella pagina Contatti).

## 6. Media che userò (tutti Pexels, mockup)

- **Hero / fascia contatti**: montaggio di clip Peugeot (guida in città, posteriore di una 208), Citroën DS storica, showroom DS, Peugeot 203 d'epoca, più 1–2 inquadrature d'officina; versione verticale per mobile da clip native verticali.
- **Chi siamo**: Citroën DS d'epoca.
- **Auto in vendita**: DS 7, Peugeot 208/RCZ, Citroën (2CV, DS, Type H per la storica), foto pulite e luminose come quelle Porsche.
- **Servizi**: foto d'officina pulite e luminose, niente penombra.
- Stile: luce naturale, colori fedeli e contrasto moderato, come la fotografia Porsche. Niente più il grading scuro di prima.

I marchi Citroën, DS e Peugeot saranno visibili, come hai chiesto; restano fuori loghi di altre officine e di altri costruttori.

## 7. File

Riscrivo `index.html`, `assets/css/*` e `assets/js/*`; tolgo Lenis e Motion (Porsche non li usa). Media nuovi in `assets/mock/`, `CREDITS.md` aggiornato. Il materiale newland resta in `docs/` e `_research/` come archivio.
