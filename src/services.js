/** Service calls the card makes. `homeassistant.*` works for lights and switches alike. */

export function setPower(hass, entityIds, turnOn) {
  const ids = Array.isArray(entityIds) ? entityIds : [entityIds];
  if (ids.length === 0) {
    return Promise.resolve();
  }
  return hass.callService('homeassistant', turnOn ? 'turn_on' : 'turn_off', { entity_id: ids });
}

/** 0 % switches the light off; light.turn_on with brightness_pct 0 would leave some bulbs glowing. */
export function setBrightness(hass, entityId, percent) {
  if (percent <= 0) {
    return setPower(hass, entityId, false);
  }
  return hass.callService('light', 'turn_on', { entity_id: entityId, brightness_pct: percent });
}

export const setKelvin = (hass, entityId, kelvin) =>
  hass.callService('light', 'turn_on', { entity_id: entityId, color_temp_kelvin: kelvin });

export const setHueSaturation = (hass, entityId, hue, saturation) =>
  hass.callService('light', 'turn_on', { entity_id: entityId, hs_color: [hue, saturation] });

/** script.turn_on returns at once; calling script.<name> directly would wait until the script has finished. */
export const runScript = (hass, entityId, variables = {}) =>
  hass.callService('script', 'turn_on', { entity_id: entityId, variables });

/** Works for input_select and select alike; both domains offer select_option. */
export const selectOption = (hass, entityId, option) =>
  hass.callService(entityId.split('.')[0], 'select_option', { entity_id: entityId, option });

export const activateScene = (hass, entityId) => hass.callService('scene', 'turn_on', { entity_id: entityId });

/**
 * Wraps a function so it runs at most once per interval; the last call always runs,
 * so the light ends up at the value where the slider stopped.
 */
export function throttle(callback, intervalMs) {
  let lastRun = 0;
  let pendingTimer;
  let pendingArgs;
  const run = () => {
    lastRun = Date.now();
    pendingTimer = undefined;
    callback(...pendingArgs);
  };
  return (...args) => {
    pendingArgs = args;
    const wait = intervalMs - (Date.now() - lastRun);
    if (wait <= 0) {
      clearTimeout(pendingTimer);
      run();
      return;
    }
    pendingTimer ??= setTimeout(run, wait);
  };
}
