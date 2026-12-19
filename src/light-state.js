import {
  BRIGHTNESS_MAX,
  COLOR_MODE_ONOFF,
  COLOR_MODE_TEMPERATURE,
  COLOR_MODES_WITH_HUE,
  ControlMode,
  DEFAULT_KELVIN_MAX,
  DEFAULT_KELVIN_MIN,
  PERCENT_MAX,
  UNAVAILABLE_STATES,
  WARM_WHITE_RGB,
} from './const.js';
import { domainOf } from './entities.js';

const ON = 'on';

export const isOn = (stateObj) => stateObj?.state === ON;
export const isUnavailable = (stateObj) => !stateObj || UNAVAILABLE_STATES.includes(stateObj.state);

/** What a light can do, derived from `supported_color_modes`. Switches can only be toggled. */
export function capabilities(stateObj) {
  const isLight = domainOf(stateObj.entity_id) === 'light';
  const modes = isLight ? (stateObj.attributes.supported_color_modes ?? []) : [];
  const hasColor = modes.some((mode) => COLOR_MODES_WITH_HUE.includes(mode));
  const hasTemperature = modes.includes(COLOR_MODE_TEMPERATURE);
  const isDimmable = modes.length > 0 && !modes.every((mode) => mode === COLOR_MODE_ONOFF);
  return { hasColor, hasTemperature, isDimmable };
}

/** White when the light runs on color temperature (or cannot do color at all), otherwise color. */
export function currentControlMode(stateObj) {
  const { hasColor, hasTemperature } = capabilities(stateObj);
  if (!hasColor) {
    return ControlMode.WHITE;
  }
  if (!hasTemperature) {
    return ControlMode.COLOR;
  }
  return stateObj.attributes.color_mode === COLOR_MODE_TEMPERATURE ? ControlMode.WHITE : ControlMode.COLOR;
}

export function brightnessPercent(stateObj) {
  if (!isOn(stateObj)) {
    return 0;
  }
  const brightness = stateObj.attributes.brightness;
  if (brightness === undefined || brightness === null) {
    return PERCENT_MAX;
  }
  return Math.max(1, Math.round((brightness / BRIGHTNESS_MAX) * PERCENT_MAX));
}

export function kelvinRange(stateObj) {
  return {
    min: stateObj.attributes.min_color_temp_kelvin ?? DEFAULT_KELVIN_MIN,
    max: stateObj.attributes.max_color_temp_kelvin ?? DEFAULT_KELVIN_MAX,
  };
}

export function currentKelvin(stateObj) {
  const { min, max } = kelvinRange(stateObj);
  return stateObj.attributes.color_temp_kelvin ?? Math.round((min + max) / 2);
}

/** Hue and saturation in HA's units (0-360, 0-100), or undefined when the light reports none. */
export const currentHueSaturation = (stateObj) => stateObj.attributes.hs_color ?? undefined;

/** RGB used to paint the light in the card; HA reports `rgb_color` for color and white modes alike. */
export function displayRgb(stateObj) {
  if (!isOn(stateObj)) {
    return undefined;
  }
  return stateObj.attributes.rgb_color ?? WARM_WHITE_RGB;
}

export const rgbCss = (rgb, alpha = 1) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;

const LUMA_WEIGHT_RED = 0.2126;
const LUMA_WEIGHT_GREEN = 0.7152;
const LUMA_WEIGHT_BLUE = 0.0722;

/** Perceived lightness of a color, 0 (black) to 1 (white); Rec. 709 weights. */
export function perceivedLightness(rgb) {
  const [red, green, blue] = rgb;
  const weighted = (LUMA_WEIGHT_RED * red) + (LUMA_WEIGHT_GREEN * green) + (LUMA_WEIGHT_BLUE * blue);
  return weighted / BRIGHTNESS_MAX;
}

/** Average brightness of all lights that are on, in percent; 0 when all are off. */
export function averageBrightness(stateObjs) {
  const onStates = stateObjs.filter(isOn);
  if (onStates.length === 0) {
    return 0;
  }
  const total = onStates.reduce((sum, stateObj) => sum + brightnessPercent(stateObj), 0);
  return Math.round(total / onStates.length);
}
