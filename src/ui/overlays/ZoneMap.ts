import type { CefrLevel } from '../../learning/items';
import { i18n } from '../i18n/I18n';
import { el, PANEL_CSS } from './dom';

export interface ZoneSummary {
  readonly level: CefrLevel;
  /** Whether this zone has a playable 3D world yet. */
  readonly built: boolean;
  readonly done: number;
  readonly total: number;
  readonly recommended: boolean;
}

/**
 * Full-screen zone picker. Every CEFR level is visible and reachable — no
 * zone is ever locked. Zones without a built world are shown disabled as
 * "coming soon"; the recommended zone (first not fully studied) is
 * highlighted, as a suggestion only.
 */
export class ZoneMap {
  private root: HTMLElement | null = null;
  private onSelect: ((level: CefrLevel) => void) | null = null;

  show(
    zones: readonly ZoneSummary[],
    onSelect: (level: CefrLevel) => void,
  ): void {
    this.onSelect = onSelect;
    this.root ??= document.body.appendChild(el('div', PANEL_CSS));
    this.root.replaceChildren(
      el('div', 'font-size:2.2rem;font-weight:800', i18n.t('zoneMap.title')),
      ...zones.map((zone) => this.zoneRow(zone)),
    );
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }

  private zoneRow(zone: ZoneSummary): HTMLButtonElement {
    const label = zone.built
      ? i18n.t('zoneMap.zone', {
          zone: zone.level,
          done: zone.done,
          total: zone.total,
        })
      : i18n.t('zoneMap.zoneComingSoon', { zone: zone.level });
    const row = el('button', zoneRowCss(zone), label) as HTMLButtonElement;
    row.disabled = !zone.built;
    if (zone.recommended) {
      row.append(
        el(
          'span',
          'margin-left:0.6rem;color:#ffd76e;font-size:0.85rem',
          i18n.t('zoneMap.recommended'),
        ),
      );
    }
    if (zone.built) {
      row.addEventListener('click', () => this.onSelect?.(zone.level));
    }
    return row;
  }
}

function zoneRowCss(zone: ZoneSummary): string {
  return (
    'display:flex;align-items:center;justify-content:center;width:18rem;' +
    'padding:0.7rem 1.2rem;border-radius:10px;background:#182234;' +
    'color:#f2f5fa;font-size:1.05rem;font-weight:600;' +
    `cursor:${zone.built ? 'pointer' : 'default'};` +
    `border:${zone.recommended ? '2px solid #ffd76e' : '1px solid #3a4a63'};` +
    `opacity:${zone.built ? '1' : '0.5'}`
  );
}
