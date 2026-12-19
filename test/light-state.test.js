import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BRIGHTNESS_MAX, ControlMode, PERCENT_MAX } from '../src/const.js';
import { brightnessPercent, capabilities, currentControlMode } from '../src/light-state.js';

const light = (attributes, stateValue = 'on') => ({ entity_id: 'light.test', state: stateValue, attributes });

test('color and white light: mode follows color_mode', () => {
  const modes = { supported_color_modes: ['color_temp', 'xy'] };
  assert.equal(currentControlMode(light({ ...modes, color_mode: 'color_temp' })), ControlMode.WHITE);
  assert.equal(currentControlMode(light({ ...modes, color_mode: 'xy' })), ControlMode.COLOR);
});

test('onoff light and switches are not dimmable', () => {
  assert.equal(capabilities(light({ supported_color_modes: ['onoff'] })).isDimmable, false);
  assert.equal(capabilities({ entity_id: 'switch.steckdose', state: 'on', attributes: {} }).isDimmable, false);
  assert.equal(capabilities(light({ supported_color_modes: ['brightness'] })).isDimmable, true);
});

test('brightness percent is 0 when off and at least 1 when on', () => {
  assert.equal(brightnessPercent(light({ brightness: 200 }, 'off')), 0);
  assert.equal(brightnessPercent(light({ brightness: 1 })), 1);
  assert.equal(brightnessPercent(light({ brightness: BRIGHTNESS_MAX })), PERCENT_MAX);
});
