import { isActivityCompleted } from '../../activities/completion';
import type { MinigameSummary } from '../../activities/Minigame';
import { i18n } from '../i18n/I18n';
import { button, el, panel, scrim } from '../kit/components';
import { icon } from '../kit/icons';

/** Post-activity results screen. */
export class ResultsPanel {
  private root: HTMLElement | null = null;

  show(summary: MinigameSummary, onContinue: () => void): void {
    this.hide();
    const completed = isActivityCompleted(summary);
    this.root = document.body.appendChild(scrim());

    const badge = el(
      'div',
      `ie-result-icon ${completed ? 'is-good' : 'is-retry'}`,
    );
    badge.append(icon(completed ? 'check' : 'refresh', 30));

    const xpLine = el('div', 'ie-result-xp');
    xpLine.append(
      icon('star', 18),
      document.createTextNode(i18n.t('results.xp', { xp: summary.xpEarned })),
    );

    const card = panel();
    card.style.width = 'min(24rem, 100%)';
    card.style.textAlign = 'center';
    card.append(
      badge,
      el(
        'p',
        'ie-result-score',
        i18n.t('results.score', {
          correct: summary.correct,
          total: summary.total,
        }),
      ),
      xpLine,
      el(
        'p',
        'ie-result-note',
        i18n.t(completed ? 'results.mastered' : 'results.retryRecommended'),
      ),
      button(i18n.t('results.continue'), () => {
        this.hide();
        onContinue();
      }),
    );
    this.root.append(card);
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }
}
