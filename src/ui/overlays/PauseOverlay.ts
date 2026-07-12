import { i18n } from '../i18n/I18n';
import { actionButton, el, PANEL_CSS } from './dom';

/** Pause menu: resume, back to the zone map, or back to the landing. */
export class PauseOverlay {
  private root: HTMLElement | null = null;

  show(onResume: () => void, onZoneMap: () => void, onHome: () => void): void {
    this.hide();
    this.root = document.body.appendChild(el('div', PANEL_CSS));

    const zoneMap = actionButton(i18n.t('pause.zoneMap'), onZoneMap);
    const home = actionButton(i18n.t('pause.home'), onHome);
    for (const secondary of [zoneMap, home]) {
      secondary.style.background = 'transparent';
      secondary.style.color = '#9fb6d4';
      secondary.style.border = '1px solid #3a4a63';
    }

    this.root.append(
      el('div', 'font-size:2.2rem;font-weight:800', i18n.t('pause.title')),
      actionButton(i18n.t('pause.resume'), onResume),
      zoneMap,
      home,
    );
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }
}
