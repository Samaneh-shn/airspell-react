export function smoothPoint(prev, curr, factor = 0.85) {
  if (!prev) return { ...curr };
  return {
    x: factor * prev.x + (1 - factor) * curr.x,
    y: factor * prev.y + (1 - factor) * curr.y,
  };
}
