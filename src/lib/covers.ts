import type { CollectionEntry } from "astro:content";

// Fixed Mocha, like code blocks and share images: an SVG loaded through <img> can't read the page's theme.
const BACKGROUND = "#1e1e2e";
const COLORS = ["#89b4fa", "#cba6f7", "#94e2d5", "#fab387", "#f5c2e7", "#f9e2af"];

export const getPatternUrl = (post: CollectionEntry<"blog">) => `/covers/${post.id}.svg`;

/** Seeded by the slug, so a post keeps the same pattern on every build. */
function createRandom(seed: string) {
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return () => {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507) >>> 0;
    hash = (hash ^ (hash >>> 13)) >>> 0;
    return hash / 4294967296;
  };
}

type Random = () => number;
type Paint = () => { color: string; opacity: number };
type Pattern = (random: Random, paint: Paint) => string[];

const polygon = (points: number[][], paint: Paint) => {
  const { color, opacity } = paint();
  const list = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return `<polygon points="${list}" fill="${color}" opacity="${opacity.toFixed(2)}"/>`;
};

const stroke = (d: string, width: number, paint: Paint) => {
  const { color, opacity } = paint();
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity.toFixed(2)}"/>`;
};

const dot = (x: number, y: number, radius: number, paint: Paint) => {
  const { color, opacity } = paint();
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${radius.toFixed(1)}" fill="${color}" opacity="${opacity.toFixed(2)}"/>`;
};

/** Calls `draw` for each cell of a grid covering the cover, leaving some cells empty. */
const grid = (random: Random, width: number, height: number, draw: (x: number, y: number, column: number, row: number) => string) => {
  const shapes: string[] = [];
  for (let row = 0; row * height < 180 + height; row++) {
    for (let column = 0; column * width < 320 + width; column++) {
      if (random() < 0.35) continue;
      shapes.push(draw(column * width, row * height, column, row));
    }
  }
  return shapes;
};

const squares: Pattern = (random, paint) =>
  grid(random, 40, 40, (x, y) => polygon([[x + 4, y + 4], [x + 36, y + 4], [x + 36, y + 36], [x + 4, y + 36]], paint));

const hexagons: Pattern = (random, paint) =>
  grid(random, 42, 36, (x, y, _column, row) => {
    const center = x + (row % 2) * 21;
    return polygon([0, 1, 2, 3, 4, 5].map((i) => [center + 22 * Math.sin((i * Math.PI) / 3), y + 22 * Math.cos((i * Math.PI) / 3)]), paint);
  });

const triangles: Pattern = (random, paint) =>
  grid(random, 26, 45, (x, y, column, row) =>
    (column + row) % 2
      ? polygon([[x - 24, y + 2], [x + 24, y + 2], [x, y + 43]], paint)
      : polygon([[x, y + 2], [x + 24, y + 43], [x - 24, y + 43]], paint),
  );

const diamonds: Pattern = (random, paint) =>
  grid(random, 36, 36, (x, y) => polygon([[x + 18, y], [x + 36, y + 18], [x + 18, y + 36], [x, y + 18]], paint));

const circuit: Pattern = (random, paint) =>
  grid(random, 36, 36, (x, y) => {
    const end = random() < 0.5 ? `h${36}` : `v${36}`;
    return stroke(`M${x + 10} ${y + 10} ${end}`, 4, paint) + dot(x + 10, y + 10, 6, paint);
  });

const circles: Pattern = (random, paint) => grid(random, 40, 40, (x, y) => dot(x + 20, y + 20, 8 + random() * 22, paint));

const rings: Pattern = (random, paint) =>
  [0, 1, 2].flatMap(() => {
    const x = random() * 320;
    const y = random() * 180;
    return [18, 36, 54, 72, 90].map((r) => stroke(`M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`, 5, paint));
  });

const waves: Pattern = (random, paint) => {
  const height = 10 + random() * 14;
  return [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const y = 14 + i * 26;
    const shift = -random() * 80;
    return stroke(`M${shift.toFixed(1)} ${y}q20 ${-height.toFixed(1)} 40 0${" t40 0".repeat(10)}`, 6, paint);
  });
};

const arcs: Pattern = (random, paint) =>
  grid(random, 40, 40, (x, y) => {
    const path = random() < 0.5 ? `M${x + 20} ${y}a20 20 0 0 1 -20 20M${x + 40} ${y + 20}a20 20 0 0 0 -20 20` : `M${x + 20} ${y}a20 20 0 0 0 20 20M${x} ${y + 20}a20 20 0 0 1 20 20`;
    return stroke(path, 6, paint);
  });

const sparkles: Pattern = (random, paint) =>
  grid(random, 46, 46, (x, y) => {
    const size = 8 + random() * 16;
    const waist = size / 4;
    const cx = x + 23;
    const cy = y + 23;
    return polygon(
      [[cx, cy - size], [cx + waist, cy - waist], [cx + size, cy], [cx + waist, cy + waist], [cx, cy + size], [cx - waist, cy + waist], [cx - size, cy], [cx - waist, cy - waist]],
      paint,
    );
  });

/** Straight edges for Dev Notes, curves and stars for Off Topics, so the two differ by shape, not only color. */
const PATTERNS = {
  "dev-notes": [squares, hexagons, triangles, diamonds, circuit],
  "off-topic": [circles, rings, waves, arcs, sparkles],
};

export function renderPattern(slug: string, category: CollectionEntry<"blog">["data"]["category"]) {
  const random = createRandom(slug);
  const pickColor = () => COLORS[Math.floor(random() * COLORS.length)];
  const main = pickColor();
  let second = pickColor();
  while (second === main) second = pickColor();

  const styles = PATTERNS[category];
  const pattern = styles[Math.floor(random() * styles.length)];
  const paint: Paint = () => ({ color: random() < 0.25 ? second : main, opacity: 0.3 + random() * 0.6 });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180"><rect width="320" height="180" fill="${BACKGROUND}"/>${pattern(random, paint).join("")}</svg>`;
}
