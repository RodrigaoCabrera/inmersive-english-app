import { i18n } from '../i18n/I18n';
import { el } from './dom';

export interface HudData {
  readonly xp: number;
  readonly streakDays: number;
  readonly zoneName: string;
  readonly zoneDone: number;
  readonly zoneTotal: number;
}

/** Persistent top-left HUD: XP, daily streak and zone progress. */
export class Hud {
  private root: HTMLElement | null = null;
  private lastData: HudData | null = null;

  mount(): void {
    this.root ??= document.body.appendChild(
      el(
        'div',
        'position:fixed;top:1rem;left:1rem;display:flex;flex-direction:column;' +
          'gap:0.25rem;color:#fff;font-family:system-ui,sans-serif;font-size:1rem;' +
          'font-weight:600;text-shadow:0 1px 4px rgb(0 0 0 / 70%);pointer-events:none',
      ),
    );
  }

  update(data: HudData): void {
    this.lastData = data;
    if (!this.root) {
      return;
    }
    this.root.replaceChildren(
      el('div', '', i18n.t('hud.xp', { xp: data.xp })),
      el('div', '', i18n.t('hud.streak', { days: data.streakDays })),
      el(
        'div',
        '',
        i18n.t('hud.zone', {
          zone: data.zoneName,
          done: data.zoneDone,
          total: data.zoneTotal,
        }),
      ),
    );
  }

  /** Re-renders the last data (used after language changes). */
  rerender(): void {
    if (this.lastData) {
      this.update(this.lastData);
    }
  }

  unmount(): void {
    this.root?.remove();
    this.root = null;
  }
}
