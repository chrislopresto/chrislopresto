export const wordmarkGeometry = {
  flat: { left: 0.005, right: 0.005, up: -0.02 },
  'o-registration': { left: 0.01, right: 0.01, up: -0.02 },
  'name-registration': { left: 0.01, right: 0.01, up: -0.02 },
} as const;

export type WordmarkVariant = keyof typeof wordmarkGeometry;
export const wordmarkDiscScale = 0.8;
