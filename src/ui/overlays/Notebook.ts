import type { Achievement } from '../../learning/achievements';
import type { CefrLevel } from '../../learning/items';
import type { UnitSummary } from '../../learning/roadmap';
import { i18n } from '../i18n/I18n';
import type { TranslationKey } from '../i18n/dictionaries';
import { button, el, panel, panelTitle, row, scrim } from '../kit/components';
import type { IconName } from '../kit/icons';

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

const STATUS_ICON: Record<UnitSummary['status'], IconName> = {
  notStarted: 'bookOpen',
  inProgress: 'pen',
  mastered: 'check',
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
    this.root ??= document.body.appendChild(scrim());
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
    const tabBar = el('div', 'ie-tabbar');
    tabBar.append(...TABS.map((tab) => this.tabButton(tab)));

    const card = panel();
    card.append(
      panelTitle('notebook', i18n.t('notebook.title')),
      tabBar,
      this.tabContent(this.activeTab, this.data),
      button(i18n.t('notebook.close'), () => this.onClose?.(), {
        variant: 'secondary',
      }),
    );
    this.root.replaceChildren(card);
  }

  private tabButton(tab: Tab): HTMLElement {
    const node = el('button', 'ie-tab', i18n.t(TAB_LABEL_KEY[tab]));
    node.setAttribute('type', 'button');
    node.setAttribute('aria-selected', String(tab === this.activeTab));
    node.addEventListener('click', () => {
      this.activeTab = tab;
      this.render();
    });
    return node;
  }

  private tabContent(tab: Tab, data: NotebookData): HTMLElement {
    const container = el('div', 'ie-list');
    container.style.minHeight = '9rem';
    if (tab === 'activities') {
      container.append(
        row(
          'refresh',
          i18n.t('notebook.pendingReview', { count: data.pendingReview }),
        ),
        row('sparkles', i18n.t('notebook.newToday', { count: data.newToday })),
        row(
          'bookOpen',
          i18n.t('notebook.studied', {
            done: data.studiedDone,
            total: data.studiedTotal,
          }),
        ),
      );
    } else if (tab === 'calendar') {
      const dueUnits = data.units.filter((unit) => unit.dueNow > 0);
      if (dueUnits.length === 0) {
        container.append(row('check', i18n.t('notebook.noDueToday')));
      } else {
        container.append(
          ...dueUnits.map((unit) =>
            row(
              'calendar',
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
          row(
            STATUS_ICON[unit.status],
            i18n.t('notebook.unitProgress', {
              unit: unit.title,
              status: i18n.t(STATUS_KEY[unit.status]),
              done: unit.done,
              total: unit.total,
            }),
            { muted: unit.status === 'notStarted' },
          ),
        ),
        row(
          'star',
          i18n.t('notebook.recommendedNext', { zone: data.recommendedZone }),
        ),
      );
    } else {
      container.append(
        ...data.achievements.map((achievement) =>
          row(
            achievement.unlocked ? 'trophy' : 'lock',
            i18n.t(`achievement.${achievement.id}` as TranslationKey),
            { muted: !achievement.unlocked },
          ),
        ),
      );
    }
    return container;
  }
}
