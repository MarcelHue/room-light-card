export const CARD_TYPE = 'room-light-card';
export const CARD_VERSION = '0.1.1';

/** Where the card takes its lights from. */
export const Source = Object.freeze({
  AREA: 'area',
  GROUP: 'group',
  BOTH: 'both',
});

/** Color modes as reported by Home Assistant in `supported_color_modes`. */
export const COLOR_MODES_WITH_HUE = Object.freeze(['hs', 'xy', 'rgb', 'rgbw', 'rgbww']);
export const COLOR_MODE_TEMPERATURE = 'color_temp';
export const COLOR_MODE_ONOFF = 'onoff';

/** Which control set the popup shows for a light. */
export const ControlMode = Object.freeze({
  WHITE: 'white',
  COLOR: 'color',
});

export const PERCENT_MAX = 100;
export const BRIGHTNESS_MAX = 255;
export const HUE_MAX = 360;

export const DEFAULT_KELVIN_MIN = 2000;
export const DEFAULT_KELVIN_MAX = 6500;
export const DEFAULT_COLOR_SATURATION = 100;

/** Used to paint lights that report no color, e.g. brightness-only bulbs and switches. */
export const WARM_WHITE_RGB = Object.freeze(
  // eslint-disable-next-line no-magic-numbers -- the RGB triple is the named constant itself.
  [255, 196, 120],
);

/** While a slider is dragged, light.turn_on is sent at most this often. */
export const SLIDER_THROTTLE_MS = 250;

export const UNAVAILABLE_STATES = Object.freeze(['unavailable', 'unknown']);
