import type { AssetLoader } from '../../scenes/assets/AssetLoader';
import { i18n } from '../i18n/I18n';
import type { Language } from '../i18n/dictionaries';
import { actionButton } from '../overlays/dom';
import { HeroDiorama } from './HeroDiorama';
import {
  buildActivities,
  buildHowItWorks,
  buildProgress,
  buildZones,
  div,
} from './sections';
import { ensureLandingStyles } from './styles';

export interface LandingProfile {
  readonly playerName: string;
  readonly xp: number;
  readonly recommendedZone: string;
  readonly hasCompletedOnboarding: boolean;
}

/**
 * Full-screen scrolling landing page: hero (with a rotating 3D diorama),
 * "how it works", zones, activities and progress sections, ending in a
 * CTA. Replaces the old single-screen MainMenu (rejected as too thin to
 * explain or sell the game — see docs/LANDING_SPEC.md).
 */
export class Landing {
  private root: HTMLElement | null = null;
  private diorama: HeroDiorama | null = null;
  private onStart: (() => void) | null = null;
  private onEditProfile: (() => void) | null = null;
  private onLanguageChange: ((lang: Language) => void) | null = null;

  constructor(private readonly assets: AssetLoader) {}

  show(
    profile: LandingProfile,
    onStart: () => void,
    onEditProfile: () => void,
    onLanguageChange: (lang: Language) => void,
  ): void {
    this.onStart = onStart;
    this.onEditProfile = onEditProfile;
    this.onLanguageChange = onLanguageChange;
    ensureLandingStyles();
    this.root ??= document.body.appendChild(div('ie-landing'));
    this.render(profile);
  }

  hide(): void {
    this.diorama?.dispose();
    this.diorama = null;
    this.root?.remove();
    this.root = null;
  }

  private render(profile: LandingProfile): void {
    if (!this.root) {
      return;
    }
    this.diorama?.dispose();

    const language = actionButton(
      i18n.t('landing.language', { lang: i18n.language.toUpperCase() }),
      () => {
        const next: Language = i18n.language === 'es' ? 'en' : 'es';
        i18n.setLanguage(next);
        this.onLanguageChange?.(next);
        this.render(profile);
      },
    );
    language.className = 'ie-btn ie-btn-ghost ie-lang';

    const hero = document.createElement('section');
    hero.className = 'ie-hero';
    const canvas = document.createElement('canvas');
    canvas.className = 'ie-hero-canvas';
    hero.append(canvas, div('ie-hero-scrim'), language);

    const content = div('ie-hero-content');
    content.append(div('ie-badge', i18n.t('landing.badge')));

    if (profile.hasCompletedOnboarding && profile.playerName) {
      content.append(
        div(
          'ie-welcome',
          i18n.t('landing.welcomeBack', { name: profile.playerName }),
        ),
      );
    }
    content.append(
      div('ie-hero-title', i18n.t('landing.title')),
      div('ie-hero-tagline', i18n.t('landing.tagline')),
    );
    if (profile.hasCompletedOnboarding) {
      content.append(
        div(
          'ie-hero-stats',
          i18n.t('landing.heroStats', {
            xp: String(profile.xp),
            zone: profile.recommendedZone,
          }),
        ),
      );
    }

    const actions = div('ie-hero-actions');
    const ctaLabel = i18n.t(
      profile.hasCompletedOnboarding ? 'landing.ctaReturning' : 'landing.ctaNew',
    );
    const cta = actionButton(ctaLabel, () => this.onStart?.());
    cta.className = 'ie-btn ie-btn-primary';
    const secondary = actionButton(i18n.t('landing.ctaSecondary'), () => {
      document
        .getElementById('how')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    secondary.className = 'ie-btn ie-btn-ghost';
    actions.append(cta, secondary);
    content.append(actions);

    if (profile.hasCompletedOnboarding) {
      const edit = document.createElement('button');
      edit.className = 'ie-link';
      edit.textContent = i18n.t('landing.editProfile');
      edit.addEventListener('click', () => this.onEditProfile?.());
      content.append(edit);
    }

    hero.append(content);

    const final = document.createElement('section');
    final.className = 'ie-section ie-final';
    final.append(
      div('ie-section-title', i18n.t('landing.finalTitle')),
      div('ie-section-subtitle', i18n.t('landing.finalBody')),
    );
    const finalActions = div('ie-hero-actions');
    const finalCta = actionButton(ctaLabel, () => this.onStart?.());
    finalCta.className = 'ie-btn ie-btn-primary';
    finalActions.append(finalCta);
    final.append(finalActions);

    const footer = document.createElement('footer');
    footer.className = 'ie-footer';
    footer.textContent = i18n.t('landing.footer');

    this.root.replaceChildren(
      hero,
      buildHowItWorks(),
      buildZones(),
      buildActivities(),
      buildProgress(),
      final,
      footer,
    );

    this.diorama = new HeroDiorama(canvas, this.assets);
    this.diorama.start();
  }
}
