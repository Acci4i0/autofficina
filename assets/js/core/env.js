// Ambiente condiviso. Porting di 74609 (useHover) + media query usate da 31703/92112.
export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 74609: hover reale = (hover: hover) and (pointer: fine)
export const hoverMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
export const canHover = () => hoverMQ.matches;

// 31703: rese "mobile" sotto i 768px
export const mobileMQ = window.matchMedia('(max-width: 768px)');

// Curve e durate esatte di newland (vedi docs/FASE1-ANALISI.md §2)
export const EASE = {
  out: [0, 0, 0.58, 1],
  quart: [0.77, 0, 0.175, 1],
  motionDefault: [0.25, 0.1, 0.35, 1],
};

export const isReduced = () => reducedMotion.matches;
