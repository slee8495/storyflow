// Storyflow's mark: a shelf of four books with a fifth leaning against them — the reading list,
// and the next one you'll pull down. Flat shapes so it stays legible down to favicon size; the
// ground is paper. One SVG is the single source for every icon: the web icons below (rendered by
// next/og) and the iOS/watchOS AppIcon PNGs (1024px, alpha stripped — docs/project-context.md).
// The share deployment (src/lib/share.ts) paints the leaning book rose instead of ink, so its
// home-screen icon is told apart from the main app's at a glance.
import { IS_SHARE } from "./share";

const LEAN = IS_SHARE ? "#a8325a" : "#14171c";
export const ICON_THEME_COLOR = IS_SHARE ? "#a8325a" : "#1d428a";

// Standing books: x, height, colour. All stand on the shelf top at y=388 on a 512 board.
const BOOKS: [number, number, string][] = [
  [96, 230, "#1d428a"],
  [156, 200, "#bd3039"],
  [216, 250, "#034694"],
  [276, 210, "#c60c30"],
];
const standing = BOOKS.map(
  ([x, h, c]) =>
    `<rect x="${x}" y="${388 - h}" width="52" height="${h}" rx="6" fill="${c}"/>` +
    `<rect x="${x}" y="${388 - h + 24}" width="52" height="6" fill="#fff" opacity=".55"/>`,
).join("");

export const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#f5f6f8"/><rect x="80" y="388" width="352" height="16" rx="4" fill="#14171c"/>${standing}<rect x="342" y="168" width="58" height="220" rx="6" fill="${LEAN}" transform="rotate(14 380 388)"/></svg>`;

const ICON_DATA_URI = `data:image/svg+xml;base64,${Buffer.from(ICON_SVG).toString("base64")}`;

export function AppIconMark({ size }: { size: number }) {
  // next/og (satori) rasterizes an <img> SVG faithfully, gradients included, where inline <svg>
  // children would need satori's narrower SVG subset.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={ICON_DATA_URI} width={size} height={size} alt="" />;
}
