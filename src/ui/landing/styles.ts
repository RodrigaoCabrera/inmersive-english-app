/**
 * Shared stylesheet for the landing page and onboarding wizard.
 * Injected once; all classes are prefixed `ie-` to stay out of the way
 * of the in-game overlays (which use inline cssText).
 */

const STYLE_ID = 'ie-landing-styles';

export function ensureLandingStyles(): void {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = CSS;
  document.head.appendChild(style);
}

const CSS = /* css */ `
  .ie-landing {
    position: fixed;
    inset: 0;
    z-index: 10;
    overflow-y: auto;
    overflow-x: hidden;
    background:
      radial-gradient(1200px 600px at 80% -10%, rgb(79 157 255 / 18%), transparent 60%),
      radial-gradient(900px 500px at -10% 40%, rgb(255 184 92 / 8%), transparent 55%),
      linear-gradient(180deg, #0b1523 0%, #0d1930 45%, #0b1523 100%);
    color: #f2f5fa;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    line-height: 1.55;
    scroll-behavior: smooth;
  }
  .ie-landing *, .ie-landing *::before, .ie-landing *::after { box-sizing: border-box; }

  /* --- hero ------------------------------------------------------------- */
  .ie-hero {
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    padding: 4rem clamp(1.5rem, 6vw, 6rem);
  }
  .ie-hero-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }
  .ie-hero-scrim {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, rgb(11 21 35 / 88%) 0%, rgb(11 21 35 / 55%) 45%, rgb(11 21 35 / 10%) 80%);
    pointer-events: none;
  }
  .ie-hero-content {
    position: relative;
    max-width: 560px;
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
  }
  .ie-badge {
    align-self: flex-start;
    font-size: 0.85rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #ffb85c;
    background: rgb(255 184 92 / 12%);
    border: 1px solid rgb(255 184 92 / 35%);
    border-radius: 999px;
    padding: 0.35rem 0.9rem;
  }
  .ie-hero-title {
    font-size: clamp(2.6rem, 6vw, 4.2rem);
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.05;
    margin: 0;
    background: linear-gradient(120deg, #ffffff 30%, #9fc6ff 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .ie-hero-tagline {
    font-size: clamp(1.05rem, 2vw, 1.3rem);
    color: #c7d6ea;
    margin: 0;
  }
  .ie-welcome {
    font-size: 1.1rem;
    font-weight: 700;
    color: #ffb85c;
    margin: 0;
  }
  .ie-hero-stats {
    font-size: 0.98rem;
    color: #9fb6d4;
    margin: 0;
  }
  .ie-hero-actions { display: flex; flex-wrap: wrap; gap: 0.8rem; margin-top: 0.6rem; }
  .ie-lang {
    position: absolute;
    top: 1.2rem;
    right: 1.4rem;
    z-index: 2;
  }

  /* --- buttons ------------------------------------------------------------ */
  .ie-btn {
    font: inherit;
    font-weight: 700;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    padding: 0.85rem 1.9rem;
    font-size: 1.08rem;
    transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
  }
  .ie-btn:focus-visible { outline: 2px solid #9fc6ff; outline-offset: 2px; }
  .ie-btn-primary {
    background: linear-gradient(135deg, #4f9dff, #2f7ae8);
    color: #071120;
    box-shadow: 0 8px 28px rgb(79 157 255 / 35%);
  }
  .ie-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 34px rgb(79 157 255 / 48%); }
  .ie-btn-ghost {
    background: transparent;
    color: #9fc6ff;
    border: 1px solid rgb(159 182 212 / 45%);
  }
  .ie-btn-ghost:hover { background: rgb(159 182 212 / 10%); }
  .ie-link {
    background: none;
    border: none;
    color: #9fb6d4;
    font: inherit;
    font-size: 0.92rem;
    cursor: pointer;
    text-decoration: underline;
    padding: 0;
  }
  .ie-link:hover { color: #c7d6ea; }

  /* --- sections ------------------------------------------------------------ */
  .ie-section {
    max-width: 1080px;
    margin: 0 auto;
    padding: clamp(3rem, 8vh, 5.5rem) clamp(1.5rem, 5vw, 3rem);
  }
  .ie-section-title {
    font-size: clamp(1.7rem, 3.5vw, 2.4rem);
    font-weight: 800;
    letter-spacing: -0.01em;
    margin: 0 0 0.4rem;
  }
  .ie-section-subtitle {
    color: #9fb6d4;
    font-size: 1.05rem;
    margin: 0 0 2rem;
    max-width: 720px;
  }
  .ie-grid {
    display: grid;
    gap: 1.1rem;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }
  .ie-card {
    background: rgb(255 255 255 / 4%);
    border: 1px solid rgb(159 182 212 / 18%);
    border-radius: 16px;
    padding: 1.4rem 1.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .ie-card:hover { border-color: rgb(79 157 255 / 45%); }
  .ie-card-title { font-size: 1.12rem; font-weight: 700; margin: 0; }
  .ie-card-body { color: #b9c8dd; font-size: 0.97rem; margin: 0; }
  .ie-card-accent { border-color: rgb(255 184 92 / 35%); background: rgb(255 184 92 / 6%); }
  .ie-media { padding: 0.9rem; gap: 0.45rem; }
  .ie-media img {
    width: 100%;
    aspect-ratio: 16 / 10;
    object-fit: cover;
    border-radius: 12px;
    border: 1px solid rgb(159 182 212 / 15%);
  }
  .ie-media .ie-card-title { padding: 0 0.4rem; }
  .ie-media .ie-card-body { padding: 0 0.4rem 0.4rem; }
  .ie-banner img {
    width: 100%;
    aspect-ratio: 21 / 9;
    object-fit: cover;
    border-radius: 18px;
    border: 1px solid rgb(159 182 212 / 20%);
    box-shadow: 0 18px 50px rgb(0 0 0 / 40%);
  }
  .ie-chips { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); margin-top: 1.2rem; }
  .ie-chip {
    background: rgb(255 255 255 / 4%);
    border: 1px solid rgb(159 182 212 / 18%);
    border-radius: 14px;
    padding: 1rem 1.2rem;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }
  .ie-tabs { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-bottom: 1.1rem; }
  .ie-tab {
    font: inherit;
    font-weight: 700;
    color: #9fb6d4;
    background: rgb(255 255 255 / 4%);
    border: 1px solid rgb(159 182 212 / 25%);
    border-radius: 999px;
    padding: 0.55rem 1.3rem;
    cursor: pointer;
  }
  .ie-tab[aria-selected='true'] {
    color: #071120;
    background: linear-gradient(135deg, #4f9dff, #2f7ae8);
    border-color: transparent;
  }
  .ie-showcase { display: flex; flex-direction: column; gap: 0.9rem; }
  .ie-showcase img {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    border-radius: 18px;
    border: 1px solid rgb(159 182 212 / 20%);
    box-shadow: 0 18px 50px rgb(0 0 0 / 40%);
  }
  .ie-showcase .ie-card-body { font-size: 1.05rem; max-width: 760px; }
  .ie-pills { display: flex; flex-wrap: wrap; gap: 0.8rem; justify-content: center; }
  .ie-pill {
    font-weight: 700;
    font-size: 1rem;
    color: #e6eefc;
    background: rgb(79 157 255 / 10%);
    border: 1px solid rgb(79 157 255 / 35%);
    border-radius: 999px;
    padding: 0.7rem 1.4rem;
  }
  .ie-note {
    margin-top: 1.4rem;
    color: #ffd9a3;
    background: rgb(255 184 92 / 8%);
    border: 1px dashed rgb(255 184 92 / 35%);
    border-radius: 12px;
    padding: 0.9rem 1.2rem;
    font-size: 0.98rem;
  }

  /* --- final CTA / footer ---------------------------------------------------- */
  .ie-final { text-align: center; }
  .ie-final .ie-hero-actions { justify-content: center; }
  .ie-footer {
    text-align: center;
    color: #6f83a0;
    font-size: 0.88rem;
    padding: 2.5rem 1.5rem 3.5rem;
  }

  /* --- onboarding wizard ------------------------------------------------------ */
  .ie-wizard {
    position: fixed;
    inset: 0;
    z-index: 11;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
    background: rgb(7 12 21 / 82%);
    color: #f2f5fa;
    font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
    overflow-y: auto;
  }
  .ie-wizard-panel {
    width: min(620px, 100%);
    background: linear-gradient(180deg, #101c30, #0c1626);
    border: 1px solid rgb(159 182 212 / 22%);
    border-radius: 20px;
    padding: 2rem clamp(1.4rem, 4vw, 2.4rem);
    box-shadow: 0 24px 70px rgb(0 0 0 / 55%);
    display: flex;
    flex-direction: column;
    gap: 1.2rem;
  }
  .ie-wizard-step { color: #9fb6d4; font-size: 0.88rem; letter-spacing: 0.06em; text-transform: uppercase; }
  .ie-wizard-title { font-size: 1.6rem; font-weight: 800; margin: 0; }
  .ie-wizard-hint { color: #9fb6d4; font-size: 0.95rem; margin: 0; }
  .ie-field-label { font-weight: 700; font-size: 1.02rem; }
  .ie-input {
    font: inherit;
    font-size: 1.1rem;
    color: #f2f5fa;
    background: rgb(255 255 255 / 6%);
    border: 1px solid rgb(159 182 212 / 30%);
    border-radius: 12px;
    padding: 0.75rem 1rem;
    width: 100%;
  }
  .ie-input:focus { outline: 2px solid #4f9dff; border-color: transparent; }
  .ie-options { display: grid; gap: 0.7rem; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); }
  .ie-option {
    font: inherit;
    text-align: left;
    color: #e6eefc;
    background: rgb(255 255 255 / 4%);
    border: 1px solid rgb(159 182 212 / 25%);
    border-radius: 14px;
    padding: 0.9rem 1rem;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    transition: border-color 0.12s ease, background 0.12s ease;
  }
  .ie-option:hover { border-color: rgb(79 157 255 / 55%); }
  .ie-option[aria-pressed='true'] {
    border-color: #4f9dff;
    background: rgb(79 157 255 / 14%);
    box-shadow: 0 0 0 1px #4f9dff inset;
  }
  .ie-option-title { font-weight: 700; }
  .ie-option-desc { color: #9fb6d4; font-size: 0.88rem; }
  .ie-avatar-face {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.35rem;
    font-weight: 800;
    color: #071120;
  }
  .ie-wizard-nav { display: flex; justify-content: space-between; gap: 1rem; margin-top: 0.4rem; }
`;
