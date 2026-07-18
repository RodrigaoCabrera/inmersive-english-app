/**
 * Immersive English UI kit — the injected stylesheet for the in-game UI
 * (overlays, HUD, minigames, onboarding wizard). The static landing is
 * NOT here: it is a prerendered Astro page (src/pages/index.astro) that
 * shares only the design tokens (src/styles/tokens.css).
 *
 * Fonts are self-hosted (Fontsource, bundled by Vite) — no CDN requests.
 */
import '@fontsource-variable/baloo-2';
import '@fontsource-variable/nunito';
import '../../styles/tokens.css';

const STYLE_ID = 'ie-theme';

export function ensureTheme(): void {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

const CSS = /* css */ `
  @keyframes ie-fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes ie-pop {
    from { opacity: 0; transform: translateY(12px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes ie-pop-center {
    from { opacity: 0; transform: translate(-50%, 12px) scale(0.97); }
    to { opacity: 1; transform: translate(-50%, 0) scale(1); }
  }
  .ie-ic { flex: none; }

  /* --- overlay shell ------------------------------------------------------ */
  .ie-scrim {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    background: var(--ie-scrim);
    backdrop-filter: blur(3px);
    animation: ie-fade 0.16s ease-out;
    font-family: var(--ie-font-body);
  }
  .ie-panel {
    box-sizing: border-box;
    width: min(34rem, 100%);
    max-height: min(84vh, 42rem);
    overflow-y: auto;
    background: var(--ie-cream);
    color: var(--ie-ink);
    border: 2px solid var(--ie-line-strong);
    border-radius: 18px;
    box-shadow: var(--ie-shadow-panel);
    padding: 1.6rem 1.7rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    animation: ie-pop 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.15);
  }
  .ie-panel *, .ie-panel *::before, .ie-panel *::after { box-sizing: border-box; }
  .ie-panel-title {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    font-family: var(--ie-font-display);
    font-weight: 700;
    font-size: 1.55rem;
    line-height: 1.15;
    margin: 0;
  }
  .ie-panel-icon {
    flex: none;
    width: 2.4rem;
    height: 2.4rem;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--ie-teal);
    color: #fff;
    box-shadow: 0 3px 0 var(--ie-teal-deep);
  }

  /* --- buttons ------------------------------------------------------------ */
  .ie-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    font-family: var(--ie-font-display);
    font-weight: 600;
    font-size: 1.05rem;
    line-height: 1.2;
    border: 2px solid transparent;
    border-radius: 12px;
    padding: 0.62rem 1.5rem;
    cursor: pointer;
    transition: transform 0.06s ease, box-shadow 0.06s ease, background 0.12s ease;
  }
  .ie-btn:active { transform: translateY(2px); box-shadow: none; }
  .ie-btn:focus-visible, .ie-tab:focus-visible, .ie-option:focus-visible,
  .ie-zone:focus-visible, .ie-link:focus-visible, .ie-input:focus-visible {
    outline: 3px solid rgb(42 157 143 / 45%);
    outline-offset: 2px;
  }
  .ie-btn-primary {
    background: var(--ie-orange);
    color: #fff;
    box-shadow: 0 3px 0 var(--ie-orange-deep);
  }
  .ie-btn-primary:hover { background: #F07E36; }
  .ie-btn-secondary {
    background: var(--ie-paper);
    color: var(--ie-ink);
    border-color: var(--ie-line-strong);
    box-shadow: 0 3px 0 rgb(42 39 33 / 16%);
  }
  .ie-btn-secondary:hover { border-color: var(--ie-teal); }
  .ie-btn-ghost { background: transparent; color: var(--ie-ink-soft); }
  .ie-btn-ghost:hover { background: rgb(42 39 33 / 7%); }
  .ie-link {
    background: none;
    border: none;
    color: var(--ie-ink-soft);
    font: inherit;
    font-weight: 700;
    font-size: 0.92rem;
    cursor: pointer;
    text-decoration: underline;
    padding: 0;
  }
  .ie-link:hover { color: var(--ie-ink); }

  /* --- tabs, rows, bars --------------------------------------------------- */
  .ie-tabbar { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .ie-tab {
    font-family: var(--ie-font-display);
    font-weight: 600;
    font-size: 0.98rem;
    color: var(--ie-ink);
    background: var(--ie-cream-2);
    border: 2px solid var(--ie-line-strong);
    border-radius: 10px;
    padding: 0.42rem 1.05rem;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    transition: background 0.12s ease, color 0.12s ease;
  }
  .ie-tab[aria-selected='true'] {
    background: var(--ie-ink);
    color: var(--ie-cream);
    border-color: var(--ie-ink);
    box-shadow: 0 3px 0 rgb(42 39 33 / 35%);
  }
  .ie-list { display: flex; flex-direction: column; gap: 0.55rem; }
  .ie-row {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 1rem;
    font-weight: 700;
    text-align: left;
  }
  .ie-row svg { color: var(--ie-teal); }
  .ie-row-muted { color: var(--ie-ink-soft); }
  .ie-row-muted svg { color: var(--ie-ink-soft); }
  .ie-bar {
    flex: 1;
    height: 9px;
    border-radius: 999px;
    background: rgb(42 39 33 / 14%);
    overflow: hidden;
  }
  .ie-bar-fill {
    height: 100%;
    border-radius: 999px;
    background: var(--ie-teal);
    transition: width 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .ie-bar-row { display: flex; align-items: center; gap: 0.5rem; width: 100%; }
  .ie-bar-label {
    font-size: 0.78rem;
    font-weight: 800;
    color: var(--ie-ink-soft);
    font-variant-numeric: tabular-nums;
  }
  .ie-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.7rem;
    justify-content: center;
    margin-top: 0.4rem;
  }
  .ie-actions .ie-btn { min-width: 11rem; }

  /* --- HUD, hint chips ---------------------------------------------------- */
  .ie-hud {
    position: fixed;
    top: 1rem;
    left: 1rem;
    z-index: 9;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
    min-width: 13rem;
    background: var(--ie-cream);
    color: var(--ie-ink);
    border: 2px solid var(--ie-line-strong);
    border-radius: 14px;
    box-shadow: 0 4px 0 rgb(42 39 33 / 16%);
    padding: 0.6rem 0.85rem;
    font-family: var(--ie-font-body);
    pointer-events: none;
    animation: ie-pop 0.22s ease-out;
  }
  .ie-hud-xp {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    font-family: var(--ie-font-display);
    font-weight: 700;
    font-size: 1.15rem;
  }
  .ie-hud-xp svg { color: var(--ie-gold-deep); }
  .ie-hud-zone {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    font-size: 0.85rem;
    font-weight: 800;
    color: var(--ie-ink-soft);
  }
  .ie-chip {
    background: var(--ie-cream);
    color: var(--ie-ink);
    border: 2px solid var(--ie-line-strong);
    border-radius: 12px;
    box-shadow: 0 3px 0 rgb(42 39 33 / 16%);
    padding: 0.45rem 1rem;
    font-family: var(--ie-font-body);
    font-weight: 800;
    font-size: 0.98rem;
    pointer-events: none;
  }
  .ie-chip:empty { display: none; }
  #hint {
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9;
    background: var(--ie-cream);
    color: var(--ie-ink);
    border: 2px solid var(--ie-line-strong);
    border-radius: 12px;
    box-shadow: 0 4px 0 rgb(42 39 33 / 16%);
    padding: 0.55rem 1.15rem;
    font-family: var(--ie-font-body);
    font-weight: 800;
    font-size: 1rem;
    pointer-events: none;
    animation: ie-pop-center 0.18s ease-out;
  }
  #hint:empty { display: none; }

  /* --- zone map ----------------------------------------------------------- */
  .ie-zone {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    width: 100%;
    text-align: left;
    font: inherit;
    color: var(--ie-ink);
    background: var(--ie-paper);
    border: 2px solid var(--ie-line-strong);
    border-radius: 14px;
    padding: 0.75rem 1rem;
    cursor: pointer;
    transition: border-color 0.12s ease;
  }
  .ie-zone:not(:disabled):hover { border-color: var(--ie-teal); }
  .ie-zone:disabled { opacity: 0.55; cursor: default; }
  .ie-zone-level {
    font-family: var(--ie-font-display);
    font-weight: 700;
    font-size: 1.25rem;
    min-width: 2.3rem;
  }
  .ie-zone-meta {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: 0.9rem;
    font-weight: 700;
    color: var(--ie-ink-soft);
  }
  .ie-flag {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.78rem;
    font-weight: 800;
    color: var(--ie-gold-deep);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .ie-flag svg { color: var(--ie-gold-deep); }

  /* --- results ------------------------------------------------------------ */
  .ie-result-icon {
    width: 3.6rem;
    height: 3.6rem;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto;
    color: #fff;
  }
  .ie-result-icon.is-good { background: var(--ie-green); box-shadow: 0 4px 0 var(--ie-green-deep); }
  .ie-result-icon.is-retry { background: var(--ie-gold); color: #5E4708; box-shadow: 0 4px 0 var(--ie-gold-deep); }
  .ie-result-score {
    font-family: var(--ie-font-display);
    font-weight: 700;
    font-size: 2.4rem;
    line-height: 1;
    text-align: center;
    margin: 0;
  }
  .ie-result-xp {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    color: var(--ie-teal-deep);
    font-weight: 800;
    font-size: 1.15rem;
  }
  .ie-result-xp svg { color: var(--ie-teal-deep); }
  .ie-result-note { text-align: center; font-weight: 700; color: var(--ie-ink-soft); margin: 0; }

  /* --- tour card, travel curtain ------------------------------------------ */
  .ie-tour {
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 15;
    width: min(34rem, calc(100% - 2rem));
    box-sizing: border-box;
    background: var(--ie-cream);
    color: var(--ie-ink);
    border: 2px solid var(--ie-line-strong);
    border-radius: 16px;
    box-shadow: var(--ie-shadow-panel);
    padding: 1.1rem 1.4rem 1rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.55rem;
    text-align: center;
    font-family: var(--ie-font-body);
    animation: ie-pop-center 0.22s ease-out;
  }
  .ie-tour-title {
    font-family: var(--ie-font-display);
    font-weight: 700;
    font-size: 1.3rem;
    margin: 0;
  }
  .ie-tour-body {
    font-size: 0.98rem;
    font-weight: 600;
    color: var(--ie-ink-soft);
    line-height: 1.5;
    margin: 0;
  }
  .ie-dots { display: flex; gap: 0.4rem; padding: 0.2rem 0; }
  .ie-dot { width: 8px; height: 8px; border-radius: 50%; background: rgb(42 39 33 / 22%); }
  .ie-dot.is-active { background: var(--ie-orange); }
  .ie-travel {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.9rem;
    background: var(--ie-night);
    color: var(--ie-cream);
    font-family: var(--ie-font-display);
    font-weight: 700;
    font-size: 1.5rem;
    opacity: 0;
    transition: opacity 350ms ease;
  }
  .ie-travel svg { color: var(--ie-gold); }

  /* --- runner HUD ---------------------------------------------------------- */
  .ie-runner {
    position: fixed;
    top: 1.4rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.55rem;
    pointer-events: none;
    font-family: var(--ie-font-body);
    color: var(--ie-ink);
  }
  .ie-runner-board {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    background: var(--ie-cream);
    border: 2px solid var(--ie-line-strong);
    border-radius: 16px;
    box-shadow: 0 5px 0 rgb(42 39 33 / 16%);
    padding: 0.7rem 1.2rem;
  }
  .ie-runner-word {
    font-family: var(--ie-font-display);
    font-weight: 700;
    font-size: 1.9rem;
    letter-spacing: 0.03em;
  }
  .ie-runner-eq { font-size: 1.5rem; font-weight: 700; color: var(--ie-ink-soft); }
  .ie-runner-slot {
    width: 84px;
    height: 84px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--ie-font-display);
    font-weight: 700;
    font-size: 2rem;
    color: var(--ie-ink-soft);
    background: var(--ie-paper);
    border: 3px dashed rgb(42 39 33 / 35%);
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
    overflow: hidden;
  }
  .ie-runner-slot.is-good {
    border-style: solid;
    border-color: var(--ie-green);
    box-shadow: 0 0 0 4px rgb(62 155 87 / 30%);
  }
  .ie-runner-slot.is-bad {
    border-style: solid;
    border-color: var(--ie-red);
    box-shadow: 0 0 0 4px rgb(199 74 56 / 30%);
  }
  .ie-runner-caption { min-height: 1.2em; font-weight: 800; font-size: 0.95rem; }
  .ie-runner-caption.is-good { color: var(--ie-green-deep); }
  .ie-runner-caption.is-bad { color: var(--ie-red); }

  /* --- coffee-shop dialog -------------------------------------------------- */
  .ie-dialog {
    position: fixed;
    bottom: 2rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 9;
    width: min(40rem, calc(100vw - 2rem));
    box-sizing: border-box;
    background: var(--ie-cream);
    color: var(--ie-ink);
    border: 2px solid var(--ie-line-strong);
    border-radius: 16px;
    box-shadow: var(--ie-shadow-panel);
    padding: 1.2rem 1.5rem;
    font-family: var(--ie-font-body);
    animation: ie-pop-center 0.22s ease-out;
  }
  .ie-dialog-title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 800;
    font-size: 0.92rem;
    color: var(--ie-ink-soft);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .ie-dialog-title svg { color: var(--ie-orange); }
  .ie-dialog-phrase {
    font-family: var(--ie-font-display);
    font-weight: 700;
    font-size: 1.5rem;
    margin: 0.45rem 0;
  }
  .ie-dialog-note {
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--ie-ink-soft);
    line-height: 1.45;
    margin: 0.3rem 0;
  }
  .ie-dialog-error { color: var(--ie-red); font-weight: 700; font-size: 0.95rem; min-height: 1.2em; }
  .ie-dialog-row { display: flex; gap: 0.6rem; margin-top: 0.7rem; flex-wrap: wrap; }
  .ie-input {
    font: inherit;
    font-size: 1.05rem;
    color: var(--ie-ink);
    background: #fff;
    border: 2px solid var(--ie-line-strong);
    border-radius: 12px;
    padding: 0.65rem 0.9rem;
    width: 100%;
    box-sizing: border-box;
  }
  .ie-input:focus { border-color: var(--ie-teal); }
  .ie-kbd {
    font-family: var(--ie-font-display);
    display: inline-flex;
    min-width: 1.6em;
    justify-content: center;
    padding: 0.02em 0.4em;
    border-radius: 8px;
    background: #fff;
    color: var(--ie-ink);
    border: 2px solid var(--ie-line-strong);
    box-shadow: 0 2px 0 var(--ie-line-strong);
    font-size: 0.9em;
  }

  /* --- onboarding wizard --------------------------------------------------- */
  .ie-wizard {
    position: fixed;
    inset: 0;
    z-index: 11;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    background: var(--ie-scrim);
    backdrop-filter: blur(3px);
    color: var(--ie-ink);
    font-family: var(--ie-font-body);
    overflow-y: auto;
    animation: ie-fade 0.16s ease-out;
  }
  .ie-wizard-panel {
    box-sizing: border-box;
    width: min(640px, 100%);
    max-height: min(88vh, 46rem);
    overflow-y: auto;
    background: var(--ie-cream);
    border: 2px solid var(--ie-line-strong);
    border-radius: 18px;
    box-shadow: var(--ie-shadow-panel);
    padding: 2rem clamp(1.4rem, 4vw, 2.4rem);
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
    animation: ie-pop 0.22s cubic-bezier(0.2, 0.9, 0.3, 1.15);
  }
  .ie-wizard-step {
    color: var(--ie-teal-deep);
    font-size: 0.82rem;
    font-weight: 800;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .ie-wizard-title { font-family: var(--ie-font-display); font-size: 1.6rem; font-weight: 700; margin: 0; }
  .ie-wizard-hint { color: var(--ie-ink-soft); font-weight: 600; font-size: 0.95rem; margin: 0; }
  .ie-field-label { font-weight: 800; font-size: 1.02rem; }
  .ie-options { display: grid; gap: 0.7rem; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); margin-top: 0.6rem; }
  .ie-option {
    font: inherit;
    text-align: left;
    color: var(--ie-ink);
    background: var(--ie-paper);
    border: 2px solid var(--ie-line-strong);
    border-radius: 12px;
    padding: 0.9rem 1rem;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    transition: border-color 0.12s ease, background 0.12s ease;
  }
  .ie-option:hover { border-color: var(--ie-teal); }
  .ie-option[aria-pressed='true'] {
    border-color: var(--ie-teal);
    background: rgb(42 157 143 / 10%);
    box-shadow: 0 0 0 1px var(--ie-teal) inset;
  }
  .ie-option svg { color: var(--ie-teal); }
  .ie-option-title { font-weight: 800; display: flex; align-items: center; gap: 0.5rem; }
  .ie-option-desc { color: var(--ie-ink-soft); font-weight: 600; font-size: 0.88rem; }
  .ie-avatar-face {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--ie-font-display);
    font-size: 1.35rem;
    font-weight: 700;
    color: #fff;
  }
  .ie-wizard-nav { display: flex; justify-content: space-between; gap: 1rem; margin-top: 0.4rem; }

  @media (prefers-reduced-motion: reduce) {
    .ie-scrim, .ie-panel, .ie-wizard, .ie-wizard-panel, .ie-tour, .ie-dialog,
    .ie-hud, #hint { animation: none; }
    .ie-bar-fill { transition: none; }
  }
`;
