// Opening gate: "HAORAN FEI" written out stroke by stroke in gold ink while the page loads.
// Letters are single-stroke, slightly wobbly capitals in a 100-unit-tall box; every stroke
// draws itself (pathLength=1) one after another, like a pen moving across the page.

const LETTERS: Record<string, { w: number; d: string[] }> = {
  H: { w: 50, d: ["M6 14C5 38 7.5 64 5 90", "M44 10C46 36 43.5 62 46 88", "M4 52C18 49 32 51.5 46 48"] },
  A: { w: 54, d: ["M2 90C10 62 17.5 36 27 10C36 38 44 64 52 90", "M13 62C22 60 32 61.5 42 59"] },
  O: { w: 58, d: ["M31 12C11 11 2.5 34 3 52C3.5 74 16 90 30 89C46 88 56 70 55 48C54 26 44 10 25 15"] },
  R: { w: 52, d: ["M6 90C5 62 7 36 5 12C24 6 46 11 45 29C44 46 26 52 8 50C24 60 38 76 50 90"] },
  N: { w: 52, d: ["M5 90C6 62 4 38 6 12C20 38 34 64 48 90C47 62 49 36 47 10"] },
  F: { w: 46, d: ["M7 90C5.5 62 7.5 36 5.5 12C18 11 32 13.5 46 10", "M6.5 50C18 48 28 50.5 38 48"] },
  E: { w: 46, d: ["M45 12C31 10 18 13.5 6 12C5 38 7.5 64 6 89C20 90.5 34 88 46 90", "M6.5 50C18 48 28 50.5 38 49"] },
  I: { w: 20, d: ["M10 10C12 36 8.5 64 11 90"] },
};

const GAP = 15;
const SPACE = 34;
const STEP = 150; // ms between strokes
const DRAW = 380; // ms per stroke

function layout(text: string) {
  let x = 0;
  let order = 0;
  let split = 0;
  const strokes: { d: string; x: number; delay: number }[] = [];
  for (const ch of text) {
    if (ch === " ") { x += SPACE; split = x; continue; }
    const letter = LETTERS[ch];
    letter.d.forEach((d) => { strokes.push({ d, x, delay: order * STEP }); order += 1; });
    x += letter.w + GAP;
  }
  return { strokes, width: x - GAP, split, total: (order - 1) * STEP + DRAW };
}

/** Shared with the particle name (HeroCloud), which is laid out on exactly these strokes. */
export const NAME = layout("HAORAN FEI");
export const INK_PAD = 8;
export const INK_SKEW = -7;
/** Phones get the name on two lines (HAORAN / FEI) so the letters can be larger. */
export const TWO_LINE_QUERY = "(max-width: 760px)";

const LINE = 112; // distance between the two lines, in letter units

/** Where every stroke sits for a one- or two-line name, plus the box and underline it needs. */
export function inkLayout(twoLines: boolean) {
  if (!twoLines) {
    return { strokes: NAME.strokes.map((s) => ({ ...s, y: 0, second: s.x >= NAME.split })), width: NAME.width, height: 124, underline: 112 };
  }
  const first = NAME.split - SPACE - GAP;
  const second = NAME.width - NAME.split;
  const shift = (first - second) / 2;
  const strokes = NAME.strokes.map((s) => (s.x >= NAME.split
    ? { ...s, x: s.x - NAME.split + shift, y: LINE, second: true }
    : { ...s, y: 0, second: false }));
  return { strokes, width: first, height: LINE + 124, underline: LINE + 112 };
}

const ONE = inkLayout(false);
const TWO = inkLayout(true);

/** The same hand-written name, small: used as the signature at the foot of the page. */
export function InkSignature({ className = "" }: { className?: string }) {
  return (
    <svg className={`ink-sign ${className}`} viewBox={`-8 0 ${NAME.width + 16} 100`} aria-hidden="true">
      {NAME.strokes.map((s, i) => (
        <path key={i} pathLength={1} d={s.d} transform={`translate(${s.x + 6} 0) skewX(-7)`} style={{ animationDelay: `${s.delay * 0.6}ms` }} />
      ))}
    </svg>
  );
}
/** How long the name takes to write, in ms. */
export const INK_MS = NAME.total;

function InkName({ layout, className, progress, leaving, onWritten }: {
  layout: ReturnType<typeof inkLayout>; className: string; progress: number; leaving: boolean; onWritten: () => void;
}) {
  const w = layout.width;
  const u = layout.underline;
  return (
    <svg className={`opening-ink ${className}`} data-leaving={leaving || undefined} viewBox={`${-INK_PAD} 0 ${w + INK_PAD * 2} ${layout.height}`} aria-hidden="true">
      {layout.strokes.map((s, i) => (
        <path key={i} pathLength={1} d={s.d} transform={`translate(${s.x + 6} ${s.y}) skewX(${INK_SKEW})`} style={{ animationDelay: `${s.delay}ms` }}
          onAnimationEnd={i === layout.strokes.length - 1 ? onWritten : undefined} />
      ))}
      <path className="opening-ink-line" pathLength={1} style={{ strokeDashoffset: 1 - progress }}
        d={`M4 ${u}C${w * 0.25} ${u - 6} ${w * 0.42} ${u + 3} ${w * 0.6} ${u - 2}S${w * 0.88} ${u - 5} ${w - 4} ${u - 1}`} />
    </svg>
  );
}

/** `progress` (0–1) draws the underline: the loading bar, shown once the name is written.
 *  Both layouts are rendered; CSS shows the one that fits (see TWO_LINE_QUERY). */
export default function OpeningInk(props: { progress: number; leaving: boolean; onWritten: () => void }) {
  return (
    <>
      <InkName layout={ONE} className="is-one-line" {...props} />
      <InkName layout={TWO} className="is-two-line" {...props} />
    </>
  );
}
