import { i18n } from '../i18n/I18n';
import { el, progressBar, type ProgressBar } from '../kit/components';
import { icon } from '../kit/icons';
import { ensureTheme } from '../kit/theme';

export interface HudData {
  readonly xp: number;
  readonly zoneName: string;
  readonly zoneDone: number;
  readonly zoneTotal: number;
}

/** Persistent top-left HUD: XP counter plus zone progress bar. */
export class Hud {
  private root: HTMLElement | null = null;
  private xpText: HTMLElement | null = null;
  private zoneText: HTMLElement | null = null;
  private barLabel: HTMLElement | null = null;
  private bar: ProgressBar | null = null;
  private lastData: HudData | null = null;

  mount(): void {
    if (this.root) {
      return;
    }
    ensureTheme();
    this.root = el('div', 'ie-hud');

    const xpRow = el('div', 'ie-hud-xp');
    this.xpText = el('span');
    xpRow.append(icon('star', 18), this.xpText);

    const zoneRow = el('div', 'ie-hud-zone');
    this.zoneText = el('span');
    zoneRow.append(icon('mapPin', 15), this.zoneText);

    const barRow = el('div', 'ie-bar-row');
    this.bar = progressBar(0);
    this.barLabel = el('span', 'ie-bar-label');
    barRow.append(this.bar.root, this.barLabel);

    this.root.append(xpRow, zoneRow, barRow);
    document.body.appendChild(this.root);
  }

  update(data: HudData): void {
    this.lastData = data;
    if (!this.root) {
      return;
    }
    if (this.xpText) {
      this.xpText.textContent = i18n.t('hud.xp', { xp: data.xp });
    }
    if (this.zoneText) {
      this.zoneText.textContent = i18n.t('hud.zone', { zone: data.zoneName });
    }
    if (this.barLabel) {
      this.barLabel.textContent = `${data.zoneDone}/${data.zoneTotal}`;
    }
    this.bar?.set(data.zoneTotal > 0 ? data.zoneDone / data.zoneTotal : 0);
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
    this.xpText = null;
    this.zoneText = null;
    this.barLabel = null;
    this.bar = null;
  }
}
