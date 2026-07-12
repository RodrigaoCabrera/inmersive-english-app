/** Player movement and camera tuning. */
export const PLAYER = {
  walkSpeed: 4, // meters per second
  turnSpeed: 2.8, // radians per second (A/D rotate the character)
  radius: 0.4, // collision capsule radius
  height: 1.8,
  camera: {
    distance: 6, // meters behind the player's facing direction
    height: 3.2,
    lookAtHeight: 1.2,
    smoothing: 5, // higher = snappier follow
    yawSmoothing: 3, // slower than position: cinematic swing on turns
  },
} as const;
