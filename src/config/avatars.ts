/**
 * Playable avatar catalog (Kenney mini-character pack). The id is what we
 * persist in settings; the url feeds the exploration scene's player model.
 */
export interface AvatarOption {
  readonly id: string;
  readonly name: string;
  readonly modelUrl: string;
}

const CHARS = '/assets/models/chars';

export const AVATARS: readonly AvatarOption[] = [
  { id: 'male-a', name: 'Leo', modelUrl: `${CHARS}/character-male-a.glb` },
  { id: 'male-b', name: 'Max', modelUrl: `${CHARS}/character-male-b.glb` },
  { id: 'male-c', name: 'Ben', modelUrl: `${CHARS}/character-male-c.glb` },
  { id: 'male-f', name: 'Tom', modelUrl: `${CHARS}/character-male-f.glb` },
  { id: 'female-a', name: 'Mia', modelUrl: `${CHARS}/character-female-a.glb` },
  { id: 'female-b', name: 'Zoe', modelUrl: `${CHARS}/character-female-b.glb` },
  { id: 'female-c', name: 'Ana', modelUrl: `${CHARS}/character-female-c.glb` },
  { id: 'female-f', name: 'Lu', modelUrl: `${CHARS}/character-female-f.glb` },
];

const DEFAULT_AVATAR = AVATARS[0]!;

export function avatarById(id: string): AvatarOption {
  return AVATARS.find((avatar) => avatar.id === id) ?? DEFAULT_AVATAR;
}
