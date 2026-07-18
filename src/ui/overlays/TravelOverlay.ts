import { el } from '../kit/components';
import { icon } from '../kit/icons';
import { ensureTheme } from '../kit/theme';

const FADE_MS = 350;

/**
 * Full-screen fade used when traveling between zones, so a scene swap
 * reads as a trip (fade out → load → fade in) instead of a hard reset.
 */
export class TravelOverlay {
  private root: HTMLElement | null = null;

  /** Fades to a dark curtain with a message; resolves once fully opaque. */
  async show(message: string): Promise<void> {
    ensureTheme();
    this.root?.remove();
    this.root = el('div', 'ie-travel');
    this.root.append(icon('bus', 36), el('div', '', message));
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
