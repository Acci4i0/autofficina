# Fase 1 — Analisi newland.tv → Autofficina Pollesel

Data analisi: 2 dicembre 2026 · deploy newland analizzato: `dpl_8rb5tCnMehv5eKsoGDLLGA5g4LWy`

Materiale scaricato: HTML di home, Work (lista + `/work/a-new-york-minute/`), Directors (lista + `/directors/ag-rojas/`), Culture (lista + `?tag=awards` + articolo), Contact; 33 bundle (`_next/static/chunks/*`, `app/(site)/**/page-*.js`, 2 chunk lazy dal runtime webpack, 5 CSS), formattati con prettier 3.
I moduli applicativi citati qui sotto sono copiati in [`_research/newland-src/`](../_research/newland-src/) con il loro ID webpack come nome file (es. `67914.js`), così in fase 2 il porting si fa riga per riga sul sorgente.

Esclusi come richiesto: Google Analytics (`E()` in 67914), banner cookie (`P()` in 67914), server action del newsletter, client DatoCMS (`50006`, `71e3`), ricerca.

---

## 1. Librerie identificate

| Libreria | Versione | Prova nel bundle | Uso |
|---|---|---|---|
| **Lenis** (`lenis/react`) | **1.2.3** | `var n = "1.2.3"; window.lenisVersion = n` (chunk 9091) | smooth scroll globale, `scrollTo`, eventi scroll |
| **Framer Motion** | **12.5.0** | stringa `"12.5.0"` + `framerAppearId`, `motionValue` (chunk 2044/9091) | `useScroll`/`useTransform` (parallax), `motion.div` (fade), `AnimatePresence`, `animate()` (preloader) |
| **Swiper** | NON TROVATO (versione non presente come stringa) | classi `swiper-*`, moduli FreeMode / Mousewheel / Thumbs | slider articoli, "Related", lightbox |
| Tailwind CSS | 4.0.14 / 4.0.17 | header dei CSS | tutte le transizioni CSS (`duration-*`, `ease-*`) |
| GSAP, ScrollTrigger, SplitText, Locomotive, Barba | **assenti** | nessuna occorrenza | — |

Nessun player Vimeo in iframe: i video arrivano come **file progressivi/HLS di Vimeo** riprodotti in un `<video>` nativo con controlli custom (`31703`, `57758`). Quindi il comportamento del player è tutto nel codice, nulla è "dentro Vimeo".

**Conseguenza per la fase 2:** userò **Lenis 1.2.3** (stesso core, versione vanilla), **Motion 12.5.0** in versione vanilla (`animate`, `scroll`: è lo stesso motore di Framer Motion 12.5, quindi stesse transizioni di default e stesse curve) e **Swiper** (vanilla). Tutto il resto è CSS/JS vanilla, come in newland.

---

## 2. Comportamenti: funzione sorgente → comportamento → valori

Unità: newland usa `html { font-size: 10px }`, quindi `1rem = 10px` nei valori CSS. I breakpoint `lg` delle media query sono `64rem` = **1024px** (le media query usano i 16px del browser), coerente con i `1024` nel JS.

### 2.1 Globali

| Sorgente | Comportamento | Valori esatti |
|---|---|---|
| `67914` `I()` → `<ReactLenis root>` senza `options` | Smooth scroll su tutto il sito | Default Lenis 1.2.3: `lerp: 0.1`, `smoothWheel: true`, `syncTouch: false` (**touch nativo**), `syncTouchLerp: 0.075`, `wheelMultiplier: 1`, `touchMultiplier: 1`, `duration: undefined`, `easing: t => Math.min(1, 1.001 - 2^(-10t))` (inattivo perché duration non c'è), `overscroll: true`, `anchors: false`, `autoRaf: true` (default del wrapper React). Interpolazione: `value = damp(value, to, 60 * lerp, dt)` (indipendente dal frame rate) |
| `lenis.scrollTo(target)` (hero, filtri, "(↓)") | Scroll programmatico | Nessun parametro passato → stessi default: niente durata, **lerp 0.1**. Il CSS di Lenis (`lenis.css`) **non** è incluso nei bundle |
| `67914` `I()` effect su `pathname` | Reset scroll al cambio pagina | `lenis.scrollTo(0, { immediate: true })`. Ritorno da `/work/[slug]`: ripristina la Y salvata in `sessionStorage` (`newland:return-scroll:y`) con `immediate: true` dentro un `requestAnimationFrame` |
| `83799` (usato su **tutte** le pagine) | Transizione di pagina in entrata | `motion.div` `initial {opacity:0}` → `animate {opacity:1}`, **0.3s**, ease **`[0, 0, 0.58, 1]`**. È definito anche `exit {opacity:0}`, ma non ho trovato un `AnimatePresence` a livello di route: l'uscita **NON TROVATA / non verificabile**, in pratica c'è solo l'entrata |
| `67914` `W()` | Feedback di click sui link interni | Al click (capture) su `<a>` della stessa origine: `body.loading` → `cursor: wait !important` su tutto + `user-select: none`; tolto **100ms** dopo il montaggio del nuovo pathname |
| CSS `.spinner` + `@keyframes newLandSpinner` | Barra di caricamento 1px sotto l'header (solo durante il "load more" di Work/Culture) | Barra `scaleX`: 0% `translate(0) scaleX(0)` origin 0 → 35% `scaleX(.4)` → 70% `translate(30%) scaleX(.4)` → 100% `translate(100%) scaleX(0)` origin 100%; **2s linear infinite**. Comparsa: opacity/visibility **0.1s** `ease-out` = `cubic-bezier(0, 0, 0.58, 1)` |
| CSS `:root` | Riduzione del movimento | Definisce `--motion: 0` con `prefers-reduced-motion: reduce`, ma **nessuna regola lo usa** (né il JS). In newland reduced-motion di fatto **non è gestito** → in fase 2 lo aggiungo io (vedi §7) |

### 2.2 Preloader (solo home, primo caricamento) — `67914` funzione `k()`

| Fase | Valori esatti |
|---|---|
| Montaggio | Montato se `pathname === "/"` e `isHomeLoaderComplete === false`. Div `fixed inset-0 z-[60]` + `<canvas>` a tutto schermo (scalato per `devicePixelRatio`). Finché l'animazione non parte, sotto c'è un div `bg-blue` pieno |
| Scala | `m = (innerWidth / 1440) * (innerWidth > 760 ? 0.3 : 1)` |
| Disegno (ogni frame, `useAnimationFrame`) | Canvas offscreen: immagine `logo-new.svg` (**269m × 107m**) a sinistra della barra (gap **3m**), rettangolo nero centrato **d × u**, immagine `logo-land.svg` (**270m × 107m**) a destra (gap **12m**). Canvas visibile: riempito di `#437fd3`, poi `globalCompositeOperation = "destination-out"` con l'offscreen → **logo e barra sono "buchi" nel blu da cui si vede la pagina** |
| Animazione 1 | Larghezza barra `d`: **120m → innerWidth**, durata **1.2s**, delay **0.5s**, ease **`[0.77, 0, 0.175, 1]`** (le due metà del logo vengono spinte fuori ai lati) |
| Animazione 2 (in sequenza) | Altezza barra `u`: **15m → innerHeight**, **1.2s**, stessa ease → il buco copre lo schermo |
| Fine | `onComplete` → `isHomeLoaderComplete = true` → smontato. Parte dopo che entrambe le immagini sono `onload` |

Il trattino del wordmark *è* la barra: è il gesto chiave del brand.

### 2.3 Header — `67914` funzione `j()`, `52628`, `40023`

| Elemento | Comportamento | Valori esatti |
|---|---|---|
| Contenitore `#header` | Fisso, sopra a tutto | `fixed top-0 wrapper py-[0.5rem] z-50`; colore testo `transition-colors 100ms ease-out`; bianco se menu aperto o `headerColor === "white"`, altrimenti blu. Default di contesto: `"blue"` |
| Wordmark | Testo `new` + trattino + `land` | `text-[2.8rem] font-medium tracking-[-0.04em] leading-[3.0rem]`; trattino `w-[1.4rem] h-[0.25rem]`, `ml-[0.2rem] pb-[0.55rem]`; **hover (solo lg) larghezza 1.4rem → 4rem**, `transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.1s cubic-bezier(0, 0, 0.58, 1)` |
| Voci di nav (desktop) | "Text roll" verticale | `overflow-hidden`; lo `<span>` va a `-translate-y-full`, lo `::after` (`content: attr(data-label)`) da `translate-y-full` a `0`. **Entrata 500ms `cubic-bezier(0.77, 0, 0.175, 1)`**, **uscita 0ms** (reset istantaneo). Gap tra voci 2.4rem |
| Barra bianca sticky (`52628`) | Sfondo dell'header che "entra" quando inizi a scorrere il contenuto | Div `sticky top-0 h-[4.0rem] z-30`. Su ogni evento Lenis: `scroll < top-40` → `translateY(-40px)`; tra `top-40` e `top` → `translateY(scroll - top)` (1:1 con lo scroll); `scroll > top` → `0`. Ricalcolata su `resize` |
| Colore header per sezione (`52628`) | Il colore del testo segue lo sfondo della sezione | `background: "white"` → header blu; `"blue"` (Contact) → header bianco; tornato blu dopo la sezione |
| Selettore città (solo `/directors`) | Fade | `transition-[opacity,visibility] duration-300 ease-out` |

### 2.4 Menu mobile — `67914` funzione `f()`

| Elemento | Valori esatti |
|---|---|
| Burger | `w-[3.2rem] h-[3.2rem]`, 2 barre `2.2rem × 0.25rem`, gap `0.95rem`. Aperto: `rotate(±45deg)` + `translateY(±0.6rem)`, `transition-all 100ms ease-out` |
| Overlay | `fixed inset-0 bg-blue/98 text-white pt-[6.4rem] z-40`, **solo opacity 100ms ease-out** (nessuno slide), `pointer-events-none` da chiuso, `overflow-y-auto overscroll-contain`, `scrollTop = 0` all'apertura |
| Barra dietro l'header | `bg-blue fixed top-0 h-[4.2rem]` (solo < lg) |
| Contenuto | Voci in `body` gap 1.6rem, poi il blocco footer (social, crediti, menu) |
| Chiusura | Al cambio pathname; su desktop anche `onMouseEnter` del pulsante "Close" e delle voci di nav |

### 2.5 Hero home "Recent Work" + housereel — `38463`, `44083`

| Elemento | Comportamento | Valori esatti |
|---|---|---|
| Sezione | Altezza e tema | `h-[calc(100svh-64px)]`, `overflow-hidden`, `data-header-theme="transparent"` |
| Media di sfondo | Parallax allo scroll (`44083`) | `useScroll({ target, offset: ["0 100vh", "100vh 0"] })` → `useTransform(progress, [0,1], ["-30%","30%"])` applicato a `y`. **amount = 30%** nell'hero (default del componente 20%). Nessuno smoothing aggiuntivo (segue Lenis) |
| Housereel | Video di sfondo | Poster `next/image` `priority`, `fetchPriority="high"`, `sizes="100vw"` + `<VimeoVideo autoPlay muted forcePreload>`. Desktop: resa di default; mobile/touch: `"low"` |
| Velo | Oscura + cursore | `bg-black/40`, **`cursor: s-resize`**, click → `lenis.scrollTo("#content", { offset: 0 })` |
| Lista "Recent Work" (6 lavori) | Hover su un titolo **sostituisce il video di sfondo** | Solo con `(hover: hover) and (pointer: fine)`. Lo swap è **istantaneo** (classi `opacity-100` / `opacity-0`, **nessuna transition**); il nuovo video compare in **150ms** quando è pronto (vedi 2.7). Voce attiva: `text-blue`, nome del regista visibile sopra (`invisible → visible`), titolo sostituito dal cliente (`visibility`, istantaneo) |
| Preload | Prepara i video delle altre voci | `onPointerEnter` / `onPointerMove` sull'hero abilita il preload; un IntersectionObserver (`threshold: 0`) mette in pausa tutto fuori viewport |
| Mobile | Niente hover | Si vede solo il reel; i link vanno al dettaglio |

**Nota importante sulla "apertura/chiusura dell'overlay housereel":** in home **non esiste** un overlay video che si apre. Il housereel è solo lo sfondo autoplay (il nome del file è `housereel_260701_V3`). Click sull'hero = scroll al contenuto. L'unico player a tutto schermo con **"Close"** è la pagina `/work/[slug]` (§2.9), e l'unico overlay che si apre e chiude è il **lightbox delle foto** nel dettaglio regista (§2.10).

### 2.6 Lista Directors con preview — `1824` (home e dettaglio regista)

| Elemento | Valori esatti |
|---|---|
| Struttura | Lista nomi a sinistra (`lg:col-span-8`, `body-large`, gap 0.3rem) + **pannello preview fisso** a destra (`lg:col-span-16`, `lg:min-h-svh`; su mobile `aspect-square`) |
| Hover | `onMouseEnter` (solo hover-capable) → regista attivo: nome `text-blue`, pannello cambia con **swap istantaneo di opacity** (nessuna transition). **Nessuna preview che segue il cursore, nessun lerp/friction, nessun offset** |
| Pannello | Video `res: "high"` (mobile `"low"`), velo `bg-black/40`, testi `caption-large` bianchi in basso, durata a destra. Hover sul pannello: `effect-image-blue` (vedi 2.11) |
| Filtri | Città/roster come pulsanti `caption-large link-secondary`, attivo `text-blue`; il cambio filtro è istantaneo |
| Preload | `rootMargin: "1200px 0px"` per i dati video, `1600px 0px` per il primo video; preload degli altri con `requestIdleCallback` (timeout 1000ms) o `setTimeout` 120ms |

### 2.7 Componente video preview — `92112`, `31703`, `57758`, `69644`

| Comportamento | Valori esatti |
|---|---|
| Poster | Immagine sotto (`z-1`), fade-in al caricamento `opacity 500ms` (default `fadeInDuration` di react-datocms) |
| Video sopra | `z-2`, `transition-opacity duration-150` senza classe ease → **150ms `cubic-bezier(0.4, 0, 0.2, 1)`** (default Tailwind). Va a opacity 1 su `onReadyToDisplay` o, al più tardi, dopo **1200ms** |
| Ritardo hover | `hoverResolveDelay` default **120ms**; 180ms nella griglia Work; 300ms nello slider dei registi; 0ms in "Latest Works" in home. Richieste raggruppate ogni 80ms |
| Rese | `max-width: 768px` → `low` = 540p (o 360p). `high` = 1080p HD (o 720p HD). Default = 1080p SD (o 720p HD). Altrimenti HLS |
| Lazy | IntersectionObserver `rootMargin: "1000px 0px"`; footer: warm-up a `3200px 0px` con `preload="auto"`; altrimenti `preload="metadata"` / `"none"` |
| Poster su mobile | Nascosto sotto i 769px di larghezza quando `disablePosterMobile` |

### 2.8 Griglia Latest Works (home) e griglia Work — `8742`, `35665`, `67581`, CSS `.work-item`

| Aspetto | Valori esatti |
|---|---|
| Griglia | `grid-default` = 6 colonne (< 1024) / **24 colonne** (≥ 1024), `column-gap: 1.6rem`, padding laterale `wrapper` 1.6rem |
| Card | `col-span-3` (**2 per riga** su mobile), `lg:col-span-4` (**6 per riga** su desktop) |
| Gap verticale | `gap-y-[4.0rem]` mobile, `lg:gap-y-[12.0rem]` |
| Media | `aspect-video` (**16:9** a tutti i breakpoint), `bg-black` |
| Hover | Le **altre** card vanno a `opacity: 0.1` (`opacity-10`), `100ms ease-out`. Il video della card parte (2.7) |
| Riga info | Desktop: posizionata *sopra* la card (`bottom: calc(100% - 1lh)`), larga tutto il viewport (`calc(100vw - 3.2rem - var(--scrollbarWidth))`), allineata a sinistra con `left: calc(-n * var(--work-item-width) - n * var(--gap))` per `nth-child(6n+1…6)`; `opacity 0 → 1` in hover, `100ms ease-out`. Contenuto: cliente / titolo / regista / "View". Mobile: sotto la card, sempre visibile, testo nero con titolo `dark-grey` |
| Colore | `text-black` mobile, `lg:text-blue` |
| Reveal allo scroll | **Nessuno** (verificato: nessun `whileInView` o observer di animazione nei moduli dell'app) |
| Solo pagina Work | Filtri `caption-large` sticky `top-[6.4rem]`, click → `lenis.scrollTo("#works")`; durante il caricamento velo `bg-white` **`opacity: 0.9`, 600ms ease-out**; infinite load con `useInView` `margin: "200px"`, 36 elementi a pagina |

### 2.9 Player a tutto schermo (dettaglio Work) — `50059`, `38515`, `69628`, `58619`, `57888`

| Elemento | Valori esatti |
|---|---|
| Layout | Video `sticky top-0 h-screen` dietro; primo blocco `h-svh` con info in basso; sezione `#information` scorre sopra con gradiente `from-transparent to-black` |
| Play/pausa | Pulsante trasparente su tutto il video: click = `play()` / `pause()` |
| **Close** | In alto a sinistra (`top-[6.4rem]`), `caption-large`, area di click allargata (`-mx-[2.4rem] -my-[1.6rem] px-[2.4rem] py-[1.6rem]`), hover `opacity: 0.5`, **100ms ease-out**. Azione: `router.back()` se arrivi da una pagina del sito (con flag per non resettare lo scroll), altrimenti va a `/work` |
| Volume | "Volume" + slider che **si apre in hover**: `width 0 → 46px` con transition di default di Motion per valori non-transform = **tween 0.3s `[0.25, 0.1, 0.35, 1]`**. Click = muto/attivo |
| Fullscreen | `requestFullscreen` / `webkitRequestFullscreen` / `msRequestFullscreen` |
| Timecode | `mm:ss`, `tabular-nums`, aggiornato a ogni frame |
| Barra avanzamento | Alta 1.8rem, traccia `0.2rem` `bg-white/30`, avanzamento `scaleX` bianco con transition **linear 0.1s**; scrub con mousedown/touchstart + drag su `document`, cursore `grab`/`grabbing` |
| Tab Information / Related | `opacity` 0.3 / hover 0.5 / attivo 1, 100ms ease-out; click → `lenis.scrollTo("#information")`. Cambio contenuto: `AnimatePresence mode="wait"`, entrata `{opacity: 0, y: 10} → {opacity: 1, y: 0}`, uscita `{opacity: 0}`, **0.3s `[0, 0, 0.58, 1]`** |
| Related | Swiper `slidesPerView 2.1` / `6` da 1024px, `spaceBetween 16`, `freeMode` |
| Senza video | Mostra l'immagine (`Media`), niente controlli |
| Controlli auto-nascosti (`31703` `p()`/`b()`) | Esistono nel componente (si nascondono dopo **3000ms** senza mousemove: `opacity 0` + `blur(5px)`, **0.7s `[0.16, 1, 0.3, 1]`**; icona play/pausa con `scale 1.8 → 1`, uscita `scale 0.2`, 0.6s `[0.645, 0.045, 0.355, 1]`), ma **nelle pagine analizzate non vengono attivati** (le prop `h`/`v` non sono mai passate) |

### 2.10 Lightbox foto (dettaglio regista) — `35983`

| Elemento | Valori esatti |
|---|---|
| Apertura/chiusura | Variants `hidden {opacity: 0, visibility: hidden}` ↔ `visible {opacity: 1, visibility: visible}`, senza transition esplicita → default Motion **0.3s `[0.25, 0.1, 0.35, 1]`**. Con lightbox aperto `lenis.stop()`, alla chiusura `lenis.start()` |
| Overlay | `fixed inset-0 bg-white/97 text-blue z-30`, "Close" in alto, Previous/Next `caption-large` (hover opacity .5, 100ms) |
| Slider | Swiper 1 slide, click = successiva, thumbnails `8.0rem` 16:9 con `effect-image-blue` |

### 2.11 Effetti e link condivisi (CSS)

| Classe | Valori esatti |
|---|---|
| `.effect-image-blue` | Due pseudo-elementi: `::before` nero `mix-blend-mode: color` (desatura), `::after` blu `mix-blend-mode: screen` (tinge). `opacity 0 → 1` in hover del `.group`, **100ms `cubic-bezier(0, 0, 0.58, 1)`**, solo `(hover:hover) and (pointer:fine)` |
| `.link-primary` / `.link-secondary` / `.link-tertiary` | Cambio colore → nero / blu / bianco, **100ms ease-out**, solo dispositivi con hover |
| `.button-primary` | Sfondo nero → blu, 100ms ease-out, padding `0.8rem 1.6rem` |
| `.rich-text a` | `opacity: 0.5` in hover, 100ms ease-out |
| Swiper free mode | `.swiper-free-mode > .swiper-wrapper { transition-timing-function: ease-out }` |

**Tutte le curve trovate:** `cubic-bezier(0, 0, 0.58, 1)` (ease-out del sito), `cubic-bezier(0.4, 0, 0.2, 1)` (default Tailwind / ease-in-out), `cubic-bezier(0.77, 0, 0.175, 1)` (preloader, nav roll, fade Culture), `[0.25, 0.1, 0.35, 1]` (default Motion), `[0.16, 1, 0.3, 1]`, `[0.645, 0.045, 0.355, 1]`, `[0.19, 1, 0.22, 1]` (definita ma non usata), `ease-out` (Swiper), `linear` (spinner, barra di avanzamento).
**Unico `@keyframes` dell'app:** `newLandSpinner`.

### 2.12 Culture — `29450`, `34905`, `78310`, `78896`, `66939`, `9225`

| Elemento | Valori esatti |
|---|---|
| Filtri per tag | Link a `/culture?tag=slug` (navigazione, non filtro locale). Durante il fetch il contenitore va a `opacity: 0.1` (variant `loading`), **0.6s `[0.77, 0, 0.175, 1]`**, poi torna a 1 |
| Articoli caricati | Ognuno `opacity 0 → 1`, **0.6s `[0.77, 0, 0.175, 1]`** (nessuno stagger, nessun movimento) |
| Card | Immagine 3:2 (4:5 nello slider) con `effect-image-blue`; data `caption`; tag con contatore a pillola (hover: testo blu + sfondo light-grey, 100ms) |
| Articolo in evidenza | `sticky top-[6.4rem]` accanto alla colonna degli altri |
| Slider | Swiper `slidesPerView 1.2` / `3` da 1024px, `spaceBetween 16` / `76`, `freeMode`, `mousewheel { forceToAxis: true }`; barra di progresso 1px: `translateX` calcolato in `onSetTranslate`, `transition-duration 300ms` durante le transizioni di Swiper e `0ms` durante il drag; contatore "n/N" + "Next" |

### 2.13 Contact — `79123`, `52628`

| Elemento | Valori esatti |
|---|---|
| Sfondo | Sezione `background: "blue"` → header bianco |
| Sede (accordion) | Sotto i 1024px chiuso di default; click sul nome → variants `open {opacity: 1, height: "auto"}` / `collapsed {opacity: 0, height: 0}`, **0.3s `[0, 0, 0.58, 1]`**. Icona +: barra verticale `rotate(90deg) ↔ 0`, 100ms ease-out. Da 1024px sempre aperto |
| Link email/telefono | `hover:opacity-50`, 100ms ease-out; telefono come `tel:` |

### 2.14 Footer — `67914` `x()` / `g()` / `p()`

| Elemento | Valori esatti |
|---|---|
| Effetto | Video `sticky top-0 h-screen` dietro, velo `bg-black/40`; il contenuto (`pt-[100svh]`, testo blu) scorre sopra il video fermo |
| Contenuto | Sedi (nome `caption-uppercase`, indirizzo `body`, email/telefono `caption-large link-tertiary`), newsletter (input + Submit con bordo `currentColor`, `transition-colors 100ms`), social, crediti, menu |
| Hover "Badland.tv" | Paragrafo che appare a sinistra: `opacity 0 → 1` + `visibility`, 100ms ease-out |
| Non presente | sulla pagina dettaglio Work |

### 2.15 Differenze mobile / touch

- Tutti gli hover sono legati a `matchMedia("(hover: hover) and (pointer: fine)")` (`74609`) o a `@media (hover: hover) and (pointer: fine)`.
- Lenis con `syncTouch: false` → **su touch lo scroll è nativo**.
- Hero: nessuno swap sulla lista, solo il reel a bassa risoluzione.
- Griglie: info sotto la card, sempre visibili; 2 colonne.
- Contact: accordion attivo sotto i 1024px.
- Menu: burger + overlay a opacità sotto i 1024px; nav desktop con text roll da 1024px.
- Preloader: `m = innerWidth / 1440` (senza il fattore 0.3) sotto i 760px → logo proporzionalmente più grande.

### 2.16 NON TROVATO / non verificabile

1. **Versione di Swiper**: nessuna stringa di versione nel bundle.
2. **Uscita della transizione di pagina**: `exit` definito in `83799`, ma nessun `AnimatePresence` sulle route → in pratica si vede solo l'entrata.
3. **Testo diviso per riga o parola, reveal allo scroll, cursore custom, preview che segue il cursore**: **assenti** nel codice dell'app (non è che non li ho trovati: non ci sono). Gli unici cursori sono quelli CSS: `s-resize` sull'hero, `wait` durante il caricamento, `grab`/`grabbing` sulla barra di avanzamento.
4. **Lerp/friction delle liste hover**: non esistono, lo swap è istantaneo.
5. **Palette secondaria Pollesel**: il CSS di `pollesel.it` risponde 404; ricavati solo il rosso del logo e il font da Google Fonts (§5).
6. **Verifica visiva live**: il pannello browser nascosto non renderizza i video, quindi tutto il report si basa sul codice. Il confronto visivo affiancato è previsto in Playwright alla fine della fase 2.

---

## 3. Mappatura newland → Pollesel

| newland | Pollesel | Note |
|---|---|---|
| Preloader `new—land` (canvas) | Preloader wordmark POLLESEL | stessa matematica e stesse curve; vedi §6 per lo split del logo |
| Hero housereel + lista "Recent Work" (6 voci) | **Video officina + lista di 6 servizi**: Tagliando e manutenzione · Diagnosi elettronica · Elettrauto · Gommista · Revisioni · Cristalli | hover = il video di sfondo passa alla clip di quel servizio. Titolo ↔ cliente diventa nome servizio ↔ sottotitolo (es. "Gommista" ↔ "Pneumatici, equilibratura, assetto"); riga "regista" → "Citroën e multimarca" |
| Caption intro `#content` | "Dal 1973 autofficina specializzata Citroën e multimarca a Mansuè (TV)." | identica |
| Directors explorer `1824` (lista + pannello) | **Pagina /servizi**: tutti i servizi (i 15 di "Principali servizi") con filtri per area (Officina / Elettrauto / Gomme / Revisioni / Vendita) | i filtri città/roster diventano filtri per area |
| Pagina Directors `91921` (hero con video casuale + parallax) | Hero di /servizi | stessa logica: video casuale diverso dall'ultimo visto (`sessionStorage`) |
| Latest Works `8742` (griglia 16:9) | **Auto in vendita** (max 6 in home) | info: Marca/Modello · Anno/Km · Prezzo · "Vedi" |
| Pagina Work `65757` + `67581` (filtri sticky + griglia + infinite load) | **/auto** con filtri Tutte / Nuove / Usate / Veicoli commerciali | con un mock statico l'infinite load non serve: tengo velo e spinner solo se i dati arrivano da un JSON paginato |
| Dettaglio Work `50059` (player + Close + Information/Related) | **Scheda auto**: video o foto a tutto schermo, Close, tab "Scheda" (sostituisce i crediti con i dati: anno, km, alimentazione, cambio, prezzo) / "Simili" | senza video si usa il ramo `Media` già previsto da newland (niente controlli) |
| Lightbox `35983` | Galleria foto della scheda auto | identico |
| Culture | **Cancellato dalla home**; pagina /news opzionale, con tag Tagliandi stagionali / Gomme / Revisioni / Promo | ha senso solo se l'officina pubblica con regolarità; altrimenti da eliminare. Decidi tu |
| Contact `79123` + sezione blu `52628` | **/contatti**: sede via Pordenone 34, telefono, email, orari, mappa, prenotazione | la sede singola resta aperta anche su mobile (l'accordion si usa per "Come arrivare") |
| Footer con video sticky | Footer con video officina sticky + sede, orari, telefono, link | identico |

### Cosa serve a Pollesel e newland non ha — resa con il motion esistente

| Bisogno | Come lo rendo (nessuna animazione nuova) |
|---|---|
| **Prenota intervento** | Form con lo stile del form newsletter (`caption-large`, bordo `currentColor`, `transition-colors 100ms`, messaggio di stato `caption-large`). Campi: nome, telefono, targa/modello, servizio, data preferita. Solo front-end: invio via `mailto:` o endpoint da definire. Pulsante "Prenota" in nav con il text roll |
| **Click-to-call** | Voce di nav "0422 741116" come `tel:` con lo stesso text roll da 500ms; nel menu mobile come voce `body`; nel footer `link-tertiary`. Niente pulsante flottante (newland non ne ha) |
| **Mappa** | Riquadro 3:2 con `effect-image-blue` (diventa rosso) che apre Google Maps. Consiglio un'immagine statica (niente iframe: niente cookie di terze parti né conflitti con lo scroll). Se vuoi l'iframe: `data-lenis-prevent` |
| **Orari** | Blocco "sede" del footer (`caption-uppercase` + `body`) |
| **Zone servite** (Oderzo, Treviso, Pordenone, Conegliano) | Il selettore città con icona pin di newland (`b()` in 67914): click sulla zona → cambia (swap istantaneo) il testo "Come arrivare", sottolineata quella attiva, hover `opacity .5` 100ms. **Il sito attuale ha le indicazioni solo da Oderzo e da Pordenone**: per Treviso e Conegliano mi servono i testi |
| **Telefono con orario** | Nessun indicatore "aperto ora" (non esiste in newland): se lo vuoi è un elemento statico, senza animazione |

---

## 4. Home ridotta

newland: 8 blocchi (hero · intro · articolo in evidenza · articoli correlati · directors explorer · lista Culture con tag · Latest Works · footer).

**Pollesel: 5 blocchi**

| # | Blocco | Sorgente newland | Perché resta |
|---|---|---|---|
| 0 | Preloader (solo primo ingresso in home) | `k()` 67914 | è il gesto del brand |
| 1 | Hero video + lista 6 servizi | `38463` + `44083` | risponde subito a "cosa fate" |
| 2 | Intro "Dal 1973…" + barra bianca sticky | `52628` | posizionamento in una riga |
| 3 | Auto in vendita (6 card) | `8742` + `35665` | seconda fonte di ricavo, contenuto che cambia spesso |
| 4 | Promo stagionale in evidenza (1 card) | `78896` | un solo aggancio stagionale (gomme, revisioni); se non ci sono promo si toglie senza toccare il resto |
| 5 | Footer con video sticky + sede/orari/telefono/prenota | `x()` 67914 | contatto e prenotazione sempre in fondo |

**Tagli motivati**
- *Articoli correlati* (`38229`): doppione del blocco 4.
- *Directors explorer* (`1824`): ripeterebbe i servizi già nell'hero; va nella pagina /servizi, dove ha spazio per tutti i 15.
- *Lista Culture con tag e slider* (`78310`, `66939`): un'officina non produce contenuti editoriali con la frequenza di una casa di produzione; resta al massimo nella pagina /news.

---

## 5. Brand Pollesel (dal sito attuale)

| Elemento | Valore | Fonte |
|---|---|---|
| Logo | Wordmark "POLLESEL" rosso, **solo PNG 538×90** (nessun SVG) | `m.pollesel.it/img/officina-pollesel-logo.png`, copia in [`_research/pollesel-logo-attuale.png`](../_research/pollesel-logo-attuale.png) |
| Rosso brand | **#D10029** | colore dominante dei pixel del logo (8585 px) |
| Font | **Lato** 300 / 400 | link a Google Fonts nel sito desktop |
| Neutri | NON TROVATI (CSS 404) | propongo nero `#111010`, bianco, grigio chiaro `#f1eeee`, grigio scuro `#7c7a7a` (i neutri di newland), da confermare |

Ruoli dei colori: il **blu `#437fd3` di newland diventa il rosso `#D10029`** ovunque (fill del preloader, menu `/98`, header, voci attive, `effect-image-*` che diventa un duotone rosso, barre di avanzamento).
Font: newland usa due famiglie (sans per testi e titoli, mono per le `caption-large`). Pollesel ha solo Lato → propongo Lato per tutto e, nel ruolo mono, Lato 400 con le stesse metriche (`1rem/1.2rem`, `letter-spacing 0.1em`).

---

## 6. Logo Pollesel: dove e come

Nel codice newland il wordmark compare **solo nell'header e nel preloader** (e nella favicon). Nel footer non c'è un logo (ci sono crediti e link) e nessuna transizione di pagina usa il logo.

| Punto | Trattamento (identico a newland) |
|---|---|
| **Header** | Wordmark a sinistra, altezza della riga 3.0rem, colore che segue `headerColor` (rosso su chiaro, bianco su scuro/menu aperto) con 100ms ease-out; il **trattino** cresce in hover da 1.4rem a 4rem in 0.5s `cubic-bezier(0.4, 0, 0.2, 1)` |
| **Preloader** | Canvas: metà sinistra del logo, barra, metà destra; la barra si allarga (120m → viewport, 1.2s, delay 0.5s) e poi si alza (15m → viewport, 1.2s), ease `[0.77, 0, 0.175, 1]`; il rosso viene "bucato" dal logo e dalla barra e si vede l'hero |
| **Footer** | newland non lo prevede. Se lo vuoi, riuso il componente dell'header (stesso hover del trattino) sopra i crediti: è riuso, non un'animazione nuova |
| **Transizioni di pagina** | newland non usa il logo: fade 0.3s + cursore `wait`. Propongo di non aggiungerlo |

**Problema da decidere:** il trattino di newland è *dentro* il wordmark ("new—land"), "POLLESEL" no. Opzioni:
- **A (consigliata)**: `POLLESEL — 1973`. Il trattino separa il wordmark dall'anno di fondazione, già nel claim "Dal 1973". Nel preloader la metà sinistra è il wordmark, la destra "1973".
- **B**: `POLLESEL —` con trattino solo a destra. Fedele nel movimento ma asimmetrico; nel preloader la metà destra resta vuota.
- **C**: spezzare la parola (`POLL — ESEL`). Sconsigliata: rompe il marchio.

Mi serve anche il **logo vettoriale** (SVG/AI/PDF). Il PNG da 538px basta per il preloader e per l'header a 2x, ma è al limite; per il mockup posso ricalcarlo in SVG.

---

## 7. Cose che aggiungo perché newland non le ha (non sono motion nuovo)

- **`prefers-reduced-motion`** (in newland il token `--motion` esiste ma non è usato): Lenis disattivato (scroll nativo), preloader saltato, parallax a 0, video di sfondo fermi sul poster, fade a 0ms. Le interazioni restano, istantanee.
- **Preloader in un sito statico**: in newland lo stato `isHomeLoaderComplete` sopravvive alla navigazione client-side; con pagine statiche ogni ritorno in home ricarica la pagina. Uso un flag in `sessionStorage` per ottenere lo stesso effetto: preloader solo al primo ingresso della sessione.
- **Transizione di pagina**: newland è una SPA; in statico l'entrata (fade 0.3s) e il cursore `wait` al click si riproducono uguali, l'header viene ridisegnato senza animazioni (come in newland).

---

## 8. File che creerò in fase 2

```
/index.html                         home
/servizi/index.html                 hero casuale + explorer servizi
/auto/index.html                    filtri + griglia
/auto/scheda.html?id=…              scheda auto (player/foto, Close, Scheda/Simili, lightbox)
/contatti/index.html                sezione rossa, sede, orari, mappa, zone, prenota
/news/index.html                    (solo se confermi Culture → News)
/assets/css/tokens.css              colori, font, breakpoint, curve (le 9 curve sopra)
/assets/css/base.css                reset, html 10px, tipografia (caption*, body*, heading*)
/assets/css/components.css          header, menu, work-item, effect-image, link-*, spinner, footer
/assets/js/core/lenis.js            setup Lenis 1.2.3 con i default, scroll reset/restore
/assets/js/core/page.js             fade di entrata, body.loading, flag del preloader
/assets/js/core/hover.js            matchMedia (hover: hover) and (pointer: fine)
/assets/js/components/preloader.js  porting di k() (canvas)
/assets/js/components/header.js     colore header, barra sticky (52628), burger/menu
/assets/js/components/parallax.js   porting di 44083 con motion scroll()
/assets/js/components/hero-list.js  porting di 38463
/assets/js/components/video.js      porting di 92112/31703 (poster, 150ms, 1200ms, rese)
/assets/js/components/work-grid.js  porting di 8742/35665/67581
/assets/js/components/explorer.js   porting di 1824
/assets/js/components/player.js     porting di 50059 + 38515/69628/58619/57888
/assets/js/components/lightbox.js   porting di 35983
/assets/js/components/accordion.js  porting di 79123
/assets/js/components/zones.js      selettore zone (porting di b() 67914)
/assets/js/components/booking.js    form prenota (stile newsletter)
/assets/data/servizi.json, auto.json
/assets/vendor/lenis@1.2.3, motion@12.5.0, swiper@11   (locali, niente CDN)
/assets/brand/pollesel-logo.svg (+ png)
/assets/mock/…                      foto e video stock (Pexels / Unsplash / Mixkit)
/CREDITS.md                         fonte e licenza di ogni file in /assets/mock
/tests/motion.spec.ts               Playwright 1440px e 390px + registrazioni (fine fase 2)
```

Ordine (con stop dopo ogni fase): **home → servizi → auto in vendita → contatti e resto**.

---

## 9. Decisioni che mi servono

1. Logo nel trattino: **A** `POLLESEL — 1973`, **B** trattino singolo, **C** parola spezzata.
2. Culture: pagina **/news** sì o no (in home c'è comunque 1 sola promo, rimovibile).
3. Neutri: uso quelli di newland o hai colori secondari Pollesel?
4. Mappa: immagine statica + link (consigliata) o iframe Google Maps.
5. Prenotazione: invio via `mailto:` per ora, o hai già un endpoint?
6. Testi "Come arrivare" da Treviso e da Conegliano (oggi ci sono solo quelli da Oderzo e da Pordenone).
7. Logo vettoriale disponibile?
