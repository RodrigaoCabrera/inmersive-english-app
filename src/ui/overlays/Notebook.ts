import type { Achievement } from '../../learning/achievements';
import type { CefrLevel } from '../../learning/items';
import type { UnitSummary } from '../../learning/roadmap';
import { i18n } from '../i18n/I18n';
import type { TranslationKey } from '../i18n/dictionaries';
import { el, PANEL_CSS } from './dom';

export interface NotebookData {
  readonly pendingReview: number;
  readonly newToday: number;
  readonly studiedDone: number;
  readonly studiedTotal: number;
  readonly units: readonly UnitSummary[];
  readonly achievements: readonly Achievement[];
  readonly recommendedZone: CefrLevel;
}

type Tab = 'activities' | 'calendar' | 'roadmap' | 'achievements';

const TABS: readonly Tab[] = [
  'activities',
  'calendar',
  'roadmap',
  'achievements',
];

const TAB_LABEL_KEY: Record<Tab, TranslationKey> = {
  activities: 'notebook.tabActivities',
  calendar: 'notebook.tabCalendar',
  roadmap: 'notebook.tabRoadmap',
  achievements: 'notebook.tabAchievements',
};

const STATUS_KEY: Record<UnitSummary['status'], TranslationKey> = {
  notStarted: 'notebook.statusNotStarted',
  inProgress: 'notebook.statusInProgress',
  mastered: 'notebook.statusMastered',
};

/**
 * Player hub: activities due, review calendar, curriculum roadmap and
 * achievements — all derived from existing progress/SRS data, no new
 * persistence required.
 */
export class Notebook {
  private root: HTMLElement | null = null;
  private data: NotebookData | null = null;
  private activeTab: Tab = 'activities';
  private onClose: (() => void) | null = null;

  show(data: NotebookData, onClose: () => void): void {
    this.data = data;
    this.onClose = onClose;
    this.activeTab = 'activities';
    this.root ??= document.body.appendChild(el('div', PANEL_CSS));
    this.render();
  }

  hide(): void {
    this.root?.remove();
    this.root = null;
  }

  private render(): void {
    if (!this.root || !this.data) {
      return;
    }
    const tabBar = el('div', 'display:flex;gap:0.5rem');
    tabBar.append(...TABS.map((tab) => this.tabButton(tab)));

    const closeButton = el(
      'button',
      'margin-top:1rem;background:transparent;color:#9fb6d4;' +
        'border:1px solid #3a4a63;border-radius:8px;padding:0.5rem 1.4rem;' +
        'cursor:pointer',
      i18n.t('notebook.close'),
    );
    closeButton.addEventListener('click', () => this.onClose?.());

    this.root.replaceChildren(
      el('div', 'font-size:2rem;font-weight:800', i18n.t('notebook.title')),
      tabBar,
      this.tabContent(this.activeTab, this.data),
      closeButton,
    );
  }

  private tabButton(tab: Tab): HTMLElement {
    const active = tab === this.activeTab;
    const button = el(
      'button',
      'padding:0.5rem 1rem;border-radius:8px;cursor:pointer;font-weight:700;' +
        `background:${active ? '#4f9dff' : '#182234'};` +
        `color:${active ? '#0b1523' : '#f2f5fa'};border:none`,
      i18n.t(TAB_LABEL_KEY[tab]),
    );
    button.addEventListener('click', () => {
      this.activeTab = tab;
      this.render();
    });
    return button;
  }

  private tabContent(tab: Tab, data: NotebookData): HTMLElement {
    const container = el(
      'div',
      'display:flex;flex-direction:column;gap:0.4rem;min-width:22rem;' +
        'max-height:16rem;overflow-y:auto;padding:0.5rem 0',
    );
    if (tab === 'activities') {
      container.append(
        line(
          i18n.t('notebook.pendingReview', { count: data.pendingReview }),
        ),
        line(i18n.t('notebook.newToday', { count: data.newToday })),
        line(
          i18n.t('notebook.studied', {
            done: data.studiedDone,
            total: data.studiedTotal,
          }),
        ),
      );
    } else if (tab === 'calendar') {
      const dueUnits = data.units.filter((unit) => unit.dueNow > 0);
      if (dueUnits.length === 0) {
        container.append(line(i18n.t('notebook.noDueToday')));
      } else {
        container.append(
          ...dueUnits.map((unit) =>
            line(
              i18n.t('notebook.dueToday', {
                unit: unit.title,
                count: unit.dueNow,
              }),
            ),
          ),
        );
      }
    } else if (tab === 'roadmap') {
      container.append(
        ...data.units.map((unit) =>
          line(
            i18n.t('notebook.unitProgress', {
              unit: unit.title,
              status: i18n.t(STATUS_KEY[unit.status]),
              done: unit.done,
              total: unit.total,
            }),
          ),
        ),
        line(
          i18n.t('notebook.recommendedNext', { zone: data.recommendedZone }),
        ),
      );
    } else {
      container.append(
        ...data.achievements.map((achievement) =>
          line(
            `${achievement.unlocked ? '✅' : '🔒'} ${i18n.t(
              `achievement.${achievement.id}` as TranslationKey,
            )}`,
          ),
        ),
      );
    }
    return container;
  }
}

function line(text: string): HTMLElement {
  return el('div', 'font-size:1rem', text);
}
