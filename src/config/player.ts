/** Player movement and camera tuning. */
export const PLAYER = {
  walkSpeed: 4, // meters per second
  radius: 0.4, // collision capsule radius
  height: 1.8,
  camera: {
    offset: { x: 0, y: 3.2, z: 6 }, // behind and above the player
    lookAtHeight: 1.2,
    smoothing: 5, // higher = snappier follow
  },
} as const;
