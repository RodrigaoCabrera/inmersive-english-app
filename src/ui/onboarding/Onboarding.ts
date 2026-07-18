import type { AvatarOption } from '../../config/avatars';
import { AVATARS, avatarById } from '../../config/avatars';
import type { StudyGoal } from '../../config/settings';
import type { CefrLevel } from '../../learning/items';
import type { AssetLoader } from '../../scenes/assets/AssetLoader';
import { i18n } from '../i18n/I18n';
import type { TranslationKey } from '../i18n/dictionaries';
import { button, el } from '../kit/components';
import { icon, type IconName } from '../kit/icons';
import { ensureTheme } from '../kit/theme';
import { AvatarPreview } from './AvatarPreview';

function div(className: string, text = ''): HTMLElement {
  return el('div', className, text);
}

export interface OnboardingProfile {
  readonly playerName: string;
  readonly avatarId: string;
  readonly startLevel: CefrLevel;
  readonly goal: StudyGoal;
  readonly paceDaysPerWeek: number;
  readonly paceMinutesPerSession: number;
}

interface LevelOption {
  readonly level: CefrLevel;
  readonly titleKey: TranslationKey;
  readonly descKey: TranslationKey;
}

const LEVEL_OPTIONS: readonly LevelOption[] = [
  { level: 'A1', titleKey: 'onboarding.levelA1', descKey: 'onboarding.levelA1Desc' },
  { level: 'A2', titleKey: 'onboarding.levelA2', descKey: 'onboarding.levelA2Desc' },
  { level: 'B1', titleKey: 'onboarding.levelB1', descKey: 'onboarding.levelB1Desc' },
];

interface GoalOption {
  readonly goal: StudyGoal;
  readonly labelKey: TranslationKey;
  readonly icon: IconName;
}

const GOAL_OPTIONS: readonly GoalOption[] = [
  { goal: 'travel', labelKey: 'onboarding.goalTravel', icon: 'plane' },
  { goal: 'work', labelKey: 'onboarding.goalWork', icon: 'briefcase' },
  { goal: 'exams', labelKey: 'onboarding.goalExams', icon: 'pen' },
  { goal: 'conversation', labelKey: 'onboarding.goalConversation', icon: 'chat' },
];

const PACE_DAY_CHOICES = [2, 3, 5, 7];
const PACE_MINUTE_CHOICES = [10, 15, 20, 30];

const TOTAL_STEPS = 4;

/**
 * 4-step character-creation wizard: name+avatar, starting level, study
 * goal, weekly pace. Every step is skippable via defaults already in
 * `draft`, so `Next` never blocks the player.
 */
export class Onboarding {
  private root: HTMLElement | null = null;
  private step = 0;
  private draft: OnboardingProfile;
  private preview: AvatarPreview | null = null;
  private onComplete: ((profile: OnboardingProfile) => void) | null = null;
  private onCancel: (() => void) | null = null;

  constructor(
    private readonly assets: AssetLoader,
    defaults: OnboardingProfile,
  ) {
    this.draft = defaults;
  }

  show(
    defaults: OnboardingProfile,
    onComplete: (profile: OnboardingProfile) => void,
    onCancel: () => void,
  ): void {
    this.draft = defaults;
    this.step = 0;
    this.onComplete = onComplete;
    this.onCancel = onCancel;
    ensureTheme();
    this.root ??= document.body.appendChild(div('ie-wizard'));
    this.render();
  }

  hide(): void {
    this.preview?.dispose();
    this.preview = null;
    this.root?.remove();
    this.root = null;
  }

  private render(): void {
    if (!this.root) {
      return;
    }
    const panel = div('ie-wizard-panel');
    panel.style.position = 'relative';

    const close = document.createElement('button');
    close.type = 'button';
    close.append(icon('close', 20));
    close.title = i18n.t('onboarding.close');
    close.setAttribute('aria-label', i18n.t('onboarding.close'));
    close.style.cssText =
      'position:absolute;top:0.9rem;right:0.9rem;background:none;border:none;' +
      'color:inherit;cursor:pointer;padding:0.3rem 0.5rem;display:flex';
    close.addEventListener('click', () => this.onCancel?.());
    panel.append(close);

    panel.append(
      div(
        'ie-wizard-step',
        i18n.t('onboarding.step', {
          current: String(this.step + 1),
          total: String(TOTAL_STEPS),
        }),
      ),
      div('ie-wizard-title', i18n.t('onboarding.title')),
    );

    panel.append(this.renderStep());
    panel.append(this.renderNav());

    this.root.replaceChildren(panel);
  }

  private renderStep(): HTMLElement {
    switch (this.step) {
      case 0:
        return this.renderNameAndAvatar();
      case 1:
        return this.renderLevel();
      case 2:
        return this.renderGoal();
      default:
        return this.renderPace();
    }
  }

  private renderNameAndAvatar(): HTMLElement {
    const wrap = div('');
    const nameLabel = div('ie-field-label', i18n.t('onboarding.nameLabel'));
    const input = document.createElement('input');
    input.className = 'ie-input';
    input.placeholder = i18n.t('onboarding.namePlaceholder');
    input.value = this.draft.playerName;
    input.addEventListener('input', () => {
      this.draft = { ...this.draft, playerName: input.value };
    });

    const avatarLabel = div('ie-field-label', i18n.t('onboarding.avatarLabel'));
    avatarLabel.style.marginTop = '1rem';

    // Live preview of the currently selected character.
    this.preview ??= new AvatarPreview(this.assets);
    this.preview.start();
    void this.preview.setAvatar(avatarById(this.draft.avatarId).modelUrl);

    const grid = div('ie-options');
    for (const avatar of AVATARS) {
      grid.append(this.avatarButton(avatar));
    }

    wrap.append(nameLabel, input, avatarLabel, this.preview.canvas, grid);
    return wrap;
  }

  private avatarButton(avatar: AvatarOption): HTMLButtonElement {
    const button = document.createElement('button');
    button.className = 'ie-option';
    button.type = 'button';
    button.setAttribute(
      'aria-pressed',
      String(this.draft.avatarId === avatar.id),
    );
    const face = div('ie-avatar-face', avatar.name[0]);
    face.style.background = avatar.id.startsWith('female')
      ? 'var(--ie-orange)'
      : 'var(--ie-teal)';
    button.append(face, div('ie-option-title', avatar.name));
    button.addEventListener('click', () => {
      this.draft = { ...this.draft, avatarId: avatar.id };
      this.render();
    });
    return button;
  }

  private renderLevel(): HTMLElement {
    const wrap = div('');
    wrap.append(div('ie-wizard-hint', i18n.t('onboarding.levelHint')));
    const grid = div('ie-options');
    for (const option of LEVEL_OPTIONS) {
      const button = document.createElement('button');
      button.className = 'ie-option';
      button.type = 'button';
      button.setAttribute(
        'aria-pressed',
        String(this.draft.startLevel === option.level),
      );
      button.append(
        div('ie-option-title', i18n.t(option.titleKey)),
        div('ie-option-desc', i18n.t(option.descKey)),
      );
      button.addEventListener('click', () => {
        this.draft = { ...this.draft, startLevel: option.level };
        this.render();
      });
      grid.append(button);
    }
    wrap.append(grid);
    return wrap;
  }

  private renderGoal(): HTMLElement {
    const wrap = div('');
    wrap.append(div('ie-wizard-title', i18n.t('onboarding.goalTitle')));
    wrap.append(div('ie-wizard-hint', i18n.t('onboarding.goalHint')));
    const grid = div('ie-options');
    for (const option of GOAL_OPTIONS) {
      const button = document.createElement('button');
      button.className = 'ie-option';
      button.type = 'button';
      button.setAttribute('aria-pressed', String(this.draft.goal === option.goal));
      const label = div('ie-option-title');
      label.append(
        icon(option.icon, 17),
        document.createTextNode(i18n.t(option.labelKey)),
      );
      button.append(label);
      button.addEventListener('click', () => {
        this.draft = { ...this.draft, goal: option.goal };
        this.render();
      });
      grid.append(button);
    }
    wrap.append(grid);
    return wrap;
  }

  private renderPace(): HTMLElement {
    const wrap = div('');
    wrap.append(div('ie-wizard-title', i18n.t('onboarding.paceTitle')));
    wrap.append(div('ie-wizard-hint', i18n.t('onboarding.paceHint')));

    wrap.append(div('ie-field-label', i18n.t('onboarding.paceDays')));
    const daysGrid = div('ie-options');
    for (const days of PACE_DAY_CHOICES) {
      const button = document.createElement('button');
      button.className = 'ie-option';
      button.type = 'button';
      button.setAttribute(
        'aria-pressed',
        String(this.draft.paceDaysPerWeek === days),
      );
      button.append(
        div('ie-option-title', i18n.t('onboarding.daysUnit', { count: String(days) })),
      );
      button.addEventListener('click', () => {
        this.draft = { ...this.draft, paceDaysPerWeek: days };
        this.render();
      });
      daysGrid.append(button);
    }

    const minutesLabel = div('ie-field-label', i18n.t('onboarding.paceMinutes'));
    minutesLabel.style.marginTop = '1rem';
    const minutesGrid = div('ie-options');
    for (const minutes of PACE_MINUTE_CHOICES) {
      const button = document.createElement('button');
      button.className = 'ie-option';
      button.type = 'button';
      button.setAttribute(
        'aria-pressed',
        String(this.draft.paceMinutesPerSession === minutes),
      );
      button.append(
        div(
          'ie-option-title',
          i18n.t('onboarding.minutesUnit', { count: String(minutes) }),
        ),
      );
      button.addEventListener('click', () => {
        this.draft = { ...this.draft, paceMinutesPerSession: minutes };
        this.render();
      });
      minutesGrid.append(button);
    }

    wrap.append(daysGrid, minutesLabel, minutesGrid);
    return wrap;
  }

  private renderNav(): HTMLElement {
    const nav = div('ie-wizard-nav');
    if (this.step > 0) {
      nav.append(
        button(
          i18n.t('onboarding.back'),
          () => {
            this.step -= 1;
            this.render();
          },
          { variant: 'ghost' },
        ),
      );
    } else {
      nav.append(div(''));
    }

    const isLast = this.step === TOTAL_STEPS - 1;
    nav.append(
      button(
        i18n.t(isLast ? 'onboarding.finish' : 'onboarding.next'),
        () => {
          if (isLast) {
            this.onComplete?.(this.draft);
            return;
          }
          this.step += 1;
          this.render();
        },
        isLast ? {} : { icon: 'arrowRight', iconAfter: true },
      ),
    );
    return nav;
  }
}
