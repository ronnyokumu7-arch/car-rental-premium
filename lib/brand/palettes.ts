/* ─────────────────────────────────────────────────────────────
   BRAND PALETTES — the site's accent colour, in one place.

   The whole site draws its accent from ACTIVE_PALETTE below:
   Tailwind's `copper-*` / `accent-*` classes, the CSS variables
   (--accent-50 … --accent-950, --on-accent) used in inline styles
   and globals.css, the emails and the post placeholders.

   To roll back to the original gold, change ACTIVE_PALETTE to
   'copper'. Nothing else needs to change. (The class names stay
   `copper-*` so a rollback never touches the pages.)

   The neutrals that carry the premium feel — obsidian (silvery
   near-blacks and greys) and ivory (surfaces) — live in
   tailwind.config.ts and are shared by every palette.
   ───────────────────────────────────────────────────────────── */

export const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Shade = (typeof SHADES)[number];
export type Scale = Record<Shade, string>;

export interface Palette {
  label: string;
  scale: Scale;
  /** Text on a filled accent button or badge (500 / gradient). */
  onAccent: string;
  /** The filled button's gradient: from → middle → to (dark text needs light stops, white text deep ones). */
  cta: [string, string, string];
}

/* The original Royride gold (until 2026-12-29). Kept exactly as it was. */
const COPPER: Scale = {
  50: '#FBF3EC',
  100: '#F6E2CF',
  200: '#EDC39B',
  300: '#E3A468',
  400: '#D98A44',
  500: '#C2702E', // primary CTA
  600: '#A85A22',
  700: '#87461B',
  800: '#653415',
  900: '#472410',
  950: '#29140A',
};

/* Royride Petrol — built on the brand blue #005B7F (its logo and
   social posts). Light tints are softened towards silver-blue so they
   sit with obsidian and ivory; the deep end goes to ink-navy.
     300–200  ice: accents and headline words on dark backgrounds
     400      bright: hover / highlights, glows
     500      THE brand blue: buttons, badges, links on light
     600–700  pressed / text on light backgrounds
     800–950  deep panels and shadows */
const PETROL: Scale = {
  50: '#EEF6F9',
  100: '#D6EAF2',
  200: '#AED5E5',
  300: '#78B8D2',
  400: '#2E90B8',
  500: '#005B7F', // brand blue
  600: '#004D6C',
  700: '#003F59',
  800: '#063247',
  900: '#062636',
  950: '#03161F',
};

export const PALETTES = {
  copper: {
    label: 'Copper (original gold)',
    scale: COPPER,
    onAccent: '#070708',
    cta: [COPPER[300], COPPER[400], COPPER[500]],
  },
  petrol: {
    label: 'Royride Petrol (#005B7F)',
    scale: PETROL,
    onAccent: '#FFFFFF',
    // A touch brighter than the brand blue, the brand blue, then deep petrol: white text reads on all of it.
    cta: ['#0B7099', PETROL[500], '#00445F'],
  },
} satisfies Record<string, Palette>;

export type PaletteName = keyof typeof PALETTES;

/** ← The one switch. 'copper' = the original gold. */
export const ACTIVE_PALETTE: PaletteName = 'petrol';

export const ACCENT: Scale = PALETTES[ACTIVE_PALETTE].scale;
export const ON_ACCENT: string = PALETTES[ACTIVE_PALETTE].onAccent;
export const CTA: [string, string, string] = PALETTES[ACTIVE_PALETTE].cta;

/** "#005B7F" → "0 91 127", for rgb(var(--accent-500) / 0.3). */
export function channels(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** The CSS variables every palette provides (written into :root). */
export function accentVariables(): Record<string, string> {
  const vars: Record<string, string> = {
    '--on-accent': channels(ON_ACCENT),
    '--cta-from': channels(CTA[0]),
    '--cta-mid': channels(CTA[1]),
    '--cta-to': channels(CTA[2]),
  };
  for (const shade of SHADES) vars[`--accent-${shade}`] = channels(ACCENT[shade]);
  return vars;
}
