/** Stable, vivid color identity for issuer and domain labels. */
export function identityColor(value: string): string {
  let hash = 2166136261;
  for (const char of value.trim().toLocaleLowerCase()) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }

  const hue = (hash >>> 0) % 360;
  const saturation = 70 + ((hash >>> 9) % 12);
  const lightness = 42 + ((hash >>> 17) % 11);
  const chroma = (1 - Math.abs(2 * lightness / 100 - 1)) * saturation / 100;
  const x = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
  const offset = lightness / 100 - chroma / 2;
  const [r, g, b] = hue < 60 ? [chroma, x, 0]
    : hue < 120 ? [x, chroma, 0]
    : hue < 180 ? [0, chroma, x]
    : hue < 240 ? [0, x, chroma]
    : hue < 300 ? [x, 0, chroma]
    : [chroma, 0, x];

  return `#${[r, g, b].map(channel => Math.round((channel + offset) * 255).toString(16).padStart(2, "0")).join("")}`;
}
