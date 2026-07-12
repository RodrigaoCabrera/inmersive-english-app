import type { TourStop } from './ZoneTour';

/**
 * First-visit tour stops per zone id (positions match zones.ts). The
 * caller appends a final "your turn" stop at the player's spawn.
 */
export const ZONE_TOURS: Record<string, readonly TourStop[]> = {
  'a1-town': [
    { focus: [-9, 0, -14], titleKey: 'tour.cafeTitle', bodyKey: 'tour.cafeBody' },
    { focus: [8, 0, -2], titleKey: 'tour.runnerTitle', bodyKey: 'tour.runnerBody' },
    {
      focus: [14, 0, 6],
      titleKey: 'tour.listeningTitle',
      bodyKey: 'tour.listeningBody',
    },
    { focus: [6, 0, 16], titleKey: 'tour.vanTitle', bodyKey: 'tour.vanBody' },
  ],
  'a2-downtown': [
    { focus: [-9, 0, -12], titleKey: 'tour.shopTitle', bodyKey: 'tour.shopBody' },
    { focus: [6, 0, -4], titleKey: 'tour.runnerTitle', bodyKey: 'tour.runnerBody' },
    { focus: [0, 0, 13], titleKey: 'tour.taxiTitle', bodyKey: 'tour.taxiBody' },
  ],
};
