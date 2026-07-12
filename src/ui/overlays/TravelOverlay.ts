import { el } from './dom';

const FADE_MS = 350;

/**
 * Full-screen fade used when traveling between zones, so a scene swap
 * reads as a trip (fade out → load → fade in) instead of a hard reset.
 */
export class TravelOverlay {
  private root: HTMLElement | null = null;

  /** Fades to black with a message; resolves once fully opaque. */
  async show(message: string): Promise<void> {
    this.root?.remove();
    this.root = el(
      'div',
      'position:fixed;inset:0;z-index:20;display:flex;align-items:center;' +
        'justify-content:center;background:#070c15;opacity:0;' +
        `transition:opacity ${FADE_MS}ms ease;color:#f2f5fa;` +
        'font-family:system-ui,sans-serif;font-size:1.4rem;font-weight:700',
    );
    this.root.textContent = message;
    document.body.appendChild(this.root);
    // Next frame so the transition actually runs.
    await new Promise((resolve) => requestAnimationFrame(resolve));
    this.root.style.opacity = '1';
    await new Promise((resolve) => setTimeout(resolve, FADE_MS));
  }

  /** Fades back in and removes itself. */
  hide(): void {
    const node = this.root;
    this.root = null;
    if (!node) {
      return;
    }
    node.style.opacity = '0';
    setTimeout(() => node.remove(), FADE_MS);
  }
}
