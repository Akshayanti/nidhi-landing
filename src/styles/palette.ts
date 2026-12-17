/**
 * Color constants for JS/TS consumers.
 *
 * Mirror of the CSS constants in `global.css`. React/Recharts/etc. components
 * that pass colors as props (rather than via CSS) should import from here so
 * there is one source of truth across CSS and JS.
 *
 * Three families:
 *   PALETTE: 10 brand identities × 2 (light/dark), from docs/color-palette.md
 *   NEUTRAL: grayscale + surface neutrals
 *   SEMANTIC: success/warning/danger/info, plus CTA + callout fills, plus
 *               status text variants and chart colors
 *
 * Whenever you add or change a value here, update the matching CSS constant
 * in `src/styles/global.css` (and vice versa).
 */

// ---------------------------------------------------------------------------
// Palette (brand identities)
// ---------------------------------------------------------------------------

export const PALETTE = {
  // On-white (light-mode foreground / on-light-bg). 10 identities.
  red:         '#991100',
  deepOrange:  '#8B2E00',
  amber:       '#6B4800',
  olive:       '#4A4A00',
  green:       '#004D1A',
  teal:        '#005B4F',
  cyan:        '#005566',
  blue:        '#0A3D8F',
  indigo:      '#1A237E',
  purple:      '#311B92',
  // Deeper shades for level text on a badge (#761): 8:1 on the light page.
  tealDeep:    '#004D40',
  amberDeep:   '#5C3D00',

  // On-#1E1E1E (dark-mode foreground / on-dark-bg). Same hue identity.
  redDark:        '#FF9E80',
  deepOrangeDark: '#FFAB91',
  amberDark:      '#FFCC80',
  oliveDark:      '#E6EE5C',
  greenDark:      '#81C784',
  tealDark:       '#80CBC4',
  // Dark-mode teal for text, accents and charts: a step darker than
  // tealDark so it stays apart from blueDark on a dim screen. AA (5.6:1).
  tealMidDark:    '#26A69A',
  // Dark-mode teal for text: 8.8:1 or more on every dark surface.
  tealTextDark:   '#90D8D0',
  cyanDark:       '#80DEEA',
  blueDark:       '#90CAF9',
  indigoDark:     '#D1C4E9',
  purpleDark:     '#E1BEE7',
} as const;

// ---------------------------------------------------------------------------
// Neutrals (grayscale + surfaces)
// ---------------------------------------------------------------------------

export const NEUTRAL = {
  white:         '#FFFFFF',
  offWhite:      '#F7F9FC',  // light page bg
  n25:           '#F2F5F9',  // subtle hover bg in light mode
  n50:           '#EDF1F6',  // second surface: subtle borders, code bg
  n100:          '#E4E9F0',  // light bg-dark surface
  n200:          '#D5DEE8',  // default light border
  n500:          '#9A9A9A',  // dark-mode borders and the QR studio's muted text
  n600:          '#374452',  // light-mode muted text: 9.4:1 on the page, 8.7:1 on the second surface
  n700:          '#2E3B4B',  // light-mode secondary text: 10.8:1 on the page
  n800:          '#B0B0B0',  // dark-mode borders and lines
  onCallout: '#F8FBFF', // text on the blue callout: 8.3:1
  textDarkPrimary: '#E3EAF1', // dark-mode primary text
  textDarkSecondary: '#CBD5DF',  // dark-mode secondary text: 11.3:1 on the card
  textDarkMuted: '#BAC5D1',  // dark-mode muted text: 9.6:1 on the card, 8.2:1 on the second surface
  n850:          '#2E3B4B',  // light-mode quiet button text
  n900:          '#182431',  // light-mode primary text
  nearBlack:     '#0A0D12',  // dark mode bg-dark
  pageBgDark:    '#0E1219',  // dark mode page bg + dark text on light buttons
  surfaceDark:   '#191E26',  // dark mode card: no brighter than the #1E1E1E the palette was measured on
  surface2Dark:  '#242A34',  // dark mode second surface, code bg + light borders
  borderDark:    '#36414D',  // dark mode default border
  controlEdge:     '#758291',  // light: a control's edge, 3.4:1 or more on every light surface
  controlEdgeDark: '#8C99A6',  // dark: a control's edge, 4.9:1 or more on every dark surface

  preBgLight:    '#1e293b',
  preFgLight:    '#e2e8f0',
  preBgDark:     '#0D1117',
  preFgDark:     '#C9D1D9',
} as const;

// ---------------------------------------------------------------------------
// Semantic
// ---------------------------------------------------------------------------

export const SEMANTIC = {
  // Functional UI states (Material Design AA pairs).
  successLight: '#2E7D32',
  warningLight: '#F57C00',
  dangerLight:  '#C62828',
  infoLight:    '#0288D1',

  successDark:  PALETTE.greenDark,
  warningDark:  '#FFB74D',
  dangerDark:   '#EF9A9A',
  infoDark:     '#4FC3F7',

  // CTA fills (must hold white text).
  ctaBgLight:        '#00796B',
  ctaBgHoverLight:   PALETTE.teal,
  ctaBgDark:         '#00806F',
  ctaBgHoverDark:    '#00695C',

  // Destructive CTA: palette-derived.
  destructiveBg:        PALETTE.red,
  destructiveBgHover:   PALETTE.deepOrange,
  destructiveTextLight: '#c2410c',
  destructiveTextDark:  PALETTE.deepOrangeDark,

  // Callout (deep-blue fill that holds white text).
  calloutBg: '#0D47A1',

  // Status messaging on dark callout surfaces.
  statusSuccessOnDark: '#b2f2ea',
  statusErrorOnDark:   '#ffb3ad',
  statusErrorLight:    '#c0392b',

  // Notice background tints.
  noticeCautionBgLight: '#FFF8E1',
  noticeCautionBgDark:  '#3D3520',
  noticeDangerBgLight:  '#FFEBEE',
  noticeDangerBgDark:   '#3D2020',

  // Warning notice triplets (alert: bg + border + text).
  warningLightBg:           '#fff3cd',
  warningLightBorder:       '#ffe082',
  warningLightBorderStrong: '#ffc107',
  warningLightText:         '#5C4300',
  warningLightTextStrong:   '#5A4100',
  warningDarkText:          '#ffc107',
  warningDarkBg:            '#332b00',
  warningDarkBorder:        '#664d00',
} as const;

// ---------------------------------------------------------------------------
// Chart palette
// ---------------------------------------------------------------------------

/**
 * Colour series for charts (loan offers, currencies). Every slot is a CSS
 * variable with a light and a dark value, defined in global.css
 * (--chart-1 to --chart-11), so a chart follows the theme. Each value is 3:1
 * or more against the card it is drawn on in its theme; the values and that
 * check live in CHART_SERIES_VALUES below and chartColors.test.ts.
 *
 * For lines, swatches and markers only, never for text: orange and cyan in
 * light are under 4.5:1. A series' name stands in neutral ink beside its
 * marker (src/components/chart/SeriesMarker.tsx).
 */
export const CHART_SERIES = [
  'var(--chart-1)',  // brand blue
  'var(--chart-2)',  // brand teal
  'var(--chart-3)',  // orange
  'var(--chart-4)',  // purple
  'var(--chart-5)',  // green
  'var(--chart-6)',  // red
  'var(--chart-7)',  // blue (lighter hue than brand)
  'var(--chart-8)',  // brown
  'var(--chart-9)',  // cyan
  'var(--chart-10)', // amber
  'var(--chart-11)', // deep purple
] as const;

/** The ink for a label or marker drawn on a shape filled with the same slot. */
export const CHART_SERIES_ON = CHART_SERIES.map((_, i) => `var(--chart-${i + 1}-on)`);

/**
 * What each slot resolves to, as [light, dark]. global.css holds the same
 * values (it cannot import this file); chartColors.test.ts fails if the two
 * drift apart or a value falls under 3:1 against its card.
 */
export const CHART_SERIES_VALUES: ReadonlyArray<readonly [string, string]> = [
  ['#0A3D8F', '#90CAF9'],
  ['#005B4F', '#26A69A'],
  ['#E65100', '#FFAB91'],
  ['#6A1B9A', '#E1BEE7'],
  ['#2E7D32', '#81C784'],
  ['#C62828', '#FF9E80'],
  ['#1565C0', '#D1C4E9'],
  ['#6D4C41', '#FFCC80'],
  ['#00838F', '#80DEEA'],
  ['#8A6100', '#E6EE5C'],
  ['#4A148C', '#CE93D8'],
];

/**
 * Risk levels in the net worth calculator: the guide's light and dark pairs,
 * as CSS variables (--risk-* in global.css). Each is the fill of a badge that
 * holds the word for the level, so the colour never stands alone.
 */
export const RISK_COLORS = {
  functional: 'var(--risk-functional)',
  low:        'var(--risk-low)',
  moderate:   'var(--risk-moderate)',
  elevated:   'var(--risk-elevated)',
  'net-debt': 'var(--risk-net-debt)',
  /** No band can be given (net worth is zero or less): a neutral, not a step on the scale. */
  unbanded:   'var(--risk-unbanded)',
} as const;

/**
 * Persona badge colors. Each persona has a distinct identity color used
 * across the site (in-content badges, illustration tints, etc.).
 */
export const PERSONA_COLORS = {
  eva:    '#7B1FA2',
  petra:  '#00897B',
  jiri:   '#1565C0',
  marcus: '#E65100',
  tomas:  SEMANTIC.dangerLight,
} as const;
