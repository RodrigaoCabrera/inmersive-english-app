import { i18n } from '../i18n/I18n';
import type { TranslationKey } from '../i18n/dictionaries';

/** DOM builders for the informational sections of the landing page. */

export function div(className: string, text = ''): HTMLElement {
  const node = document.createElement('div');
  node.className = className;
  if (text) {
    node.textContent = text;
  }
  return node;
}

function card(
  titleKey: TranslationKey,
  bodyKey: TranslationKey,
  accent = false,
): HTMLElement {
  const node = div(accent ? 'ie-card ie-card-accent' : 'ie-card');
  node.append(
    div('ie-card-title', i18n.t(titleKey)),
    div('ie-card-body', i18n.t(bodyKey)),
  );
  return node;
}

function section(
  id: string,
  titleKey: TranslationKey,
  subtitleKey: TranslationKey | null,
  ...children: HTMLElement[]
): HTMLElement {
  const node = document.createElement('section');
  node.className = 'ie-section';
  node.id = id;
  node.append(div('ie-section-title', i18n.t(titleKey)));
  if (subtitleKey) {
    node.append(div('ie-section-subtitle', i18n.t(subtitleKey)));
  }
  node.append(...children);
  return node;
}

export function buildHowItWorks(): HTMLElement {
  const grid = div('ie-grid');
  grid.append(
    card('landing.step1Title', 'landing.step1Body'),
    card('landing.step2Title', 'landing.step2Body'),
    card('landing.step3Title', 'landing.step3Body'),
  );
  return section('how', 'landing.howTitle', 'landing.howSubtitle', grid);
}

export function buildZones(): HTMLElement {
  const grid = div('ie-grid');
  grid.append(
    card('landing.zoneA1Name', 'landing.zoneA1Desc'),
    card('landing.zoneA2Name', 'landing.zoneA2Desc'),
    card('landing.zonesSoon', 'landing.zonesSoonDesc', true),
  );
  return section('zones', 'landing.zonesTitle', 'landing.zonesSubtitle', grid);
}

export function buildActivities(): HTMLElement {
  const grid = div('ie-grid');
  grid.append(
    card('landing.actRunnerTitle', 'landing.actRunnerBody'),
    card('landing.actListeningTitle', 'landing.actListeningBody'),
    card('landing.actDialogTitle', 'landing.actDialogBody'),
  );
  const note = div('ie-note', i18n.t('landing.actThreshold'));
  return section('activities', 'landing.actTitle', 'landing.actSubtitle', grid, note);
}

export function buildProgress(): HTMLElement {
  const grid = div('ie-grid');
  grid.append(
    card('landing.progXpTitle', 'landing.progXpBody'),
    card('landing.progNotebookTitle', 'landing.progNotebookBody'),
    card('landing.progSrsTitle', 'landing.progSrsBody'),
    card('landing.progNoStreaksTitle', 'landing.progNoStreaksBody', true),
  );
  return section('progress', 'landing.progTitle', null, grid);
}
