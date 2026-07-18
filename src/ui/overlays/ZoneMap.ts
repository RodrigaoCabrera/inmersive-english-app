import type { CefrLevel } from '../../learning/items';
import { i18n } from '../i18n/I18n';
import { el, panel, panelTitle, progressBar, scrim } from '../kit/components';
import { icon } from '../kit/icons';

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
    this.root ??= document.body.appendChild(scrim());

    const card = panel();
    card.append(
      panelTitle('map', i18n.t('zoneMap.title')),
      ...zones.map((zone) => this.zoneRow(zone)),
    );
    this.root.replaceChildren(card);
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }

  private zoneRow(zone: ZoneSummary): HTMLButtonElement {
    const node = el('button', 'ie-zone') as HTMLButtonElement;
    node.type = 'button';
    node.disabled = !zone.built;

    const meta = el('div', 'ie-zone-meta');
    if (zone.built) {
      const barRow = el('div', 'ie-bar-row');
      barRow.append(
        progressBar(zone.total > 0 ? zone.done / zone.total : 0).root,
        el(
          'span',
          'ie-bar-label',
          i18n.t('zoneMap.zone', { done: zone.done, total: zone.total }),
        ),
      );
      meta.append(barRow);
    } else {
      meta.append(el('span', '', i18n.t('zoneMap.zoneComingSoon')));
    }

    node.append(el('span', 'ie-zone-level', zone.level), meta);

    if (zone.recommended) {
      const flag = el('span', 'ie-flag');
      flag.append(
        icon('star', 14),
        document.createTextNode(i18n.t('zoneMap.recommended')),
      );
      node.append(flag);
    }
    if (zone.built) {
      node.addEventListener('click', () => this.onSelect?.(zone.level));
    }
    return node;
  }
}
