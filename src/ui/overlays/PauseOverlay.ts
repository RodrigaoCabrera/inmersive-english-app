import { i18n } from '../i18n/I18n';
import { button, panel, panelTitle, scrim } from '../kit/components';

/** Pause menu: resume, back to the zone map, or back to the landing. */
export class PauseOverlay {
  private root: HTMLElement | null = null;

  show(onResume: () => void, onZoneMap: () => void, onHome: () => void): void {
    this.hide();
    this.root = document.body.appendChild(scrim());

    const card = panel();
    card.style.width = 'min(22rem, 100%)';
    card.append(
      panelTitle('gamepad', i18n.t('pause.title')),
      button(i18n.t('pause.resume'), onResume),
      button(i18n.t('pause.zoneMap'), onZoneMap, {
        variant: 'secondary',
        icon: 'map',
      }),
      button(i18n.t('pause.home'), onHome, {
        variant: 'secondary',
        icon: 'home',
      }),
    );
    this.root.append(card);
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }
}
