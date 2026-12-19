import { PERCENT_MAX } from './const.js';
import { averageBrightness, displayRgb, perceivedLightness, rgbCss } from './light-state.js';

/** The look follows hue-like-light-card, which this card replaces on the dashboard. */
const GRADIENT_ANGLE_DEG = 100;
const GRADIENT_EDGE_PERCENT = 7;
const MAX_GRADIENT_COLORS = 5;
const BRIGHT_BACKGROUND_THRESHOLD = 0.65;

/** Dimmed rooms get a darker bottom edge: the inset shadow grows as the brightness falls. */
const SHADE_BASE_PX = 20;
const SHADE_PX_PER_PERCENT = 0.76;
const DROP_SHADOW = '0 2px 3px rgba(0, 0, 0, 0.4)';
const OFF_INNER_SHADOW = 'inset 0 0 10px rgba(0, 0, 0, 0.2)';

function gradientStops(colors) {
  const inner = PERCENT_MAX - (2 * GRADIENT_EDGE_PERCENT);
  const step = colors.length > 1 ? inner / (colors.length - 1) : 0;
  const stops = colors.map((color, index) => `${color} ${GRADIENT_EDGE_PERCENT + (index * step)}%`);
  return [`${colors[0]} 0%`, ...stops, `${colors.at(-1)} ${PERCENT_MAX}%`].join(', ');
}

function shadeShadow(onStates) {
  const missing = PERCENT_MAX - averageBrightness(onStates);
  const offset = SHADE_BASE_PX + (missing * SHADE_PX_PER_PERCENT);
  return `inset 0 -${offset.toFixed(1)}px 40px -20px rgba(0, 0, 0, 0.65), ${DROP_SHADOW}`;
}

/**
 * The colors of the lamps that are on as a CSS gradient, or undefined when all are off.
 * `isBright` asks for dark text, so a warm white background stays readable.
 */
export function roomGradient(onStates) {
  if (onStates.length === 0) {
    return undefined;
  }
  const colors = [...new Set(onStates.map((stateObj) => rgbCss(displayRgb(stateObj))))].slice(0, MAX_GRADIENT_COLORS);
  const lightness = onStates.reduce((sum, stateObj) => sum + perceivedLightness(displayRgb(stateObj)), 0);
  return {
    background: `linear-gradient(${GRADIENT_ANGLE_DEG}deg, ${gradientStops(colors)})`,
    isBright: lightness / onStates.length > BRIGHT_BACKGROUND_THRESHOLD,
  };
}

/** Inline style and class of the tile. */
export function tileAppearance(onStates) {
  const gradient = roomGradient(onStates);
  if (!gradient) {
    return { className: 'off', style: `box-shadow: ${OFF_INNER_SHADOW}, ${DROP_SHADOW}` };
  }
  return {
    className: gradient.isBright ? 'on bright' : 'on',
    style: `background: ${gradient.background}; box-shadow: ${shadeShadow(onStates)}`,
  };
}
