import { isActivityCompleted } from '../../activities/completion';
import type { MinigameSummary } from '../../activities/Minigame';
import { i18n } from '../i18n/I18n';
import { actionButton, el, PANEL_CSS } from './dom';

/** Post-activity results screen. */
export class ResultsPanel {
  private root: HTMLElement | null = null;

  show(summary: MinigameSummary, onContinue: () => void): void {
    this.hide();
    const completed = isActivityCompleted(summary);
    this.root = document.body.appendChild(el('div', PANEL_CSS));
    this.root.append(
      el('div', 'font-size:2.2rem;font-weight:800', i18n.t('results.title')),
      el(
        'div',
        'font-size:1.4rem',
        i18n.t('results.score', {
          correct: summary.correct,
          total: summary.total,
        }),
      ),
      el(
        'div',
        'font-size:1.2rem;color:#7fd67f',
        i18n.t('results.xp', { xp: summary.xpEarned }),
      ),
      el(
        'div',
        `font-size:1.1rem;color:${completed ? '#7fd67f' : '#f0c674'}`,
        i18n.t(
          completed ? 'results.mastered' : 'results.retryRecommended',
        ),
      ),
      actionButton(i18n.t('results.continue'), () => {
        this.hide();
        onContinue();
      }),
    );
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }
}
