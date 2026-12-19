import { html, LitElement, nothing } from 'lit';
import { defineElement } from './define-element.js';
import { ControlMode, DEFAULT_COLOR_SATURATION, HUE_MAX, PERCENT_MAX, SLIDER_THROTTLE_MS } from './const.js';
import { controlsStyles } from './controls-styles.js';
import {
  brightnessPercent,
  capabilities,
  currentControlMode,
  currentHueSaturation,
  currentKelvin,
  kelvinRange,
} from './light-state.js';
import { setBrightness, setHueSaturation, setKelvin, throttle } from './services.js';

/** After the slider is let go, the draft value wins until HA has reported the new state. */
const DRAFT_HOLD_MS = 1500;
const DEFAULT_HUE = 30;
const KELVIN_STEP = 50;

/** Brightness, white/color switch and color sliders for one light or light group. */
class RoomLightControls extends LitElement {
  static properties = {
    hass: { attribute: false },
    entityId: { attribute: false },
    draft: { state: true },
    pendingMode: { state: true },
  };

  static styles = controlsStyles;

  constructor() {
    super();
    this.draft = {};
    this.draftTimers = {};
    this.sendBrightness = throttle((value) => setBrightness(this.hass, this.entityId, value), SLIDER_THROTTLE_MS);
    this.sendKelvin = throttle((value) => setKelvin(this.hass, this.entityId, value), SLIDER_THROTTLE_MS);
    this.sendHueSaturation = throttle(
      (hue, saturation) => setHueSaturation(this.hass, this.entityId, hue, saturation),
      SLIDER_THROTTLE_MS,
    );
  }

  get stateObj() {
    return this.hass?.states[this.entityId];
  }

  render() {
    const stateObj = this.stateObj;
    if (!stateObj) {
      return nothing;
    }
    const { hasColor, hasTemperature, isDimmable } = capabilities(stateObj);
    if (!isDimmable) {
      return nothing;
    }
    const mode = this.pendingMode ?? currentControlMode(stateObj);
    return html`
      ${hasColor && hasTemperature ? this.renderModeSwitch(mode) : nothing}
      ${this.renderBrightness(stateObj)}
      ${mode === ControlMode.WHITE && hasTemperature ? this.renderKelvin(stateObj) : nothing}
      ${mode === ControlMode.COLOR && hasColor ? this.renderColor(stateObj) : nothing}
    `;
  }

  renderModeSwitch(mode) {
    const button = (value, label) => html`
      <button class=${mode === value ? 'selected' : ''} @click=${() => this.switchMode(value)}>${label}</button>
    `;
    return html`
      <div class="mode-switch">${button(ControlMode.WHITE, 'Weiß')}${button(ControlMode.COLOR, 'Farbe')}</div>
    `;
  }

  renderBrightness(stateObj) {
    const value = this.draft.brightness ?? brightnessPercent(stateObj);
    return this.renderSlider({
      key: 'brightness',
      label: 'Helligkeit',
      min: 0,
      max: PERCENT_MAX,
      value,
      text: `${value} %`,
      trackClass: 'track-brightness',
      onValue: (newValue) => this.sendBrightness(newValue),
    });
  }

  renderKelvin(stateObj) {
    const { min, max } = kelvinRange(stateObj);
    const value = this.draft.kelvin ?? currentKelvin(stateObj);
    return this.renderSlider({
      key: 'kelvin',
      label: 'Weißton',
      min,
      max,
      step: KELVIN_STEP,
      value,
      text: `${value} K`,
      trackClass: 'track-kelvin',
      onValue: (newValue) => this.sendKelvin(newValue),
    });
  }

  renderColor(stateObj) {
    const [stateHue, stateSaturation] = currentHueSaturation(stateObj) ?? [DEFAULT_HUE, DEFAULT_COLOR_SATURATION];
    const hue = Math.round(this.draft.hue ?? stateHue);
    const saturation = Math.round(this.draft.saturation ?? stateSaturation);
    return html`
      ${this.renderSlider({
        key: 'hue',
        label: 'Farbe',
        min: 0,
        max: HUE_MAX,
        value: hue,
        text: `${hue}°`,
        trackClass: 'track-hue',
        onValue: (newHue) => this.sendHueSaturation(newHue, saturation),
      })}
      ${this.renderSlider({
        key: 'saturation',
        label: 'Sättigung',
        min: 0,
        max: PERCENT_MAX,
        value: saturation,
        text: `${saturation} %`,
        trackClass: 'track-saturation',
        trackStyle: `--hue: ${hue}`,
        onValue: (newSaturation) => this.sendHueSaturation(hue, newSaturation),
      })}
    `;
  }

  renderSlider({ key, label, min, max, step = 1, value, text, trackClass, trackStyle = '', onValue }) {
    const handle = (event, isFinal) => {
      const newValue = Number(event.target.value);
      this.setDraft(key, newValue, isFinal);
      onValue(newValue);
    };
    return html`
      <label class="slider">
        <span class="slider-label"><span>${label}</span><span>${text}</span></span>
        <input
          type="range"
          class=${trackClass}
          style=${trackStyle}
          min=${min}
          max=${max}
          step=${step}
          .value=${String(value)}
          @input=${(event) => handle(event, false)}
          @change=${(event) => handle(event, true)}
        />
      </label>
    `;
  }

  setDraft(key, value, isFinal) {
    clearTimeout(this.draftTimers[key]);
    this.draft = { ...this.draft, [key]: value };
    if (isFinal) {
      this.draftTimers[key] = setTimeout(() => this.clearDraft(key), DRAFT_HOLD_MS);
    }
  }

  clearDraft(key) {
    const remaining = { ...this.draft };
    delete remaining[key];
    this.draft = remaining;
  }

  /**
   * Switching sends a value of the other mode, so the lamp changes right away.
   * In white mode HA reports a pale hs_color derived from the temperature; reusing its saturation
   * would give an almost white "color", so the hue is kept and the saturation set to full.
   */
  switchMode(mode) {
    const stateObj = this.stateObj;
    this.pendingMode = mode;
    setTimeout(() => (this.pendingMode = undefined), DRAFT_HOLD_MS);
    if (mode === ControlMode.WHITE) {
      setKelvin(this.hass, this.entityId, currentKelvin(stateObj));
      return;
    }
    const [hue] = currentHueSaturation(stateObj) ?? [DEFAULT_HUE];
    setHueSaturation(this.hass, this.entityId, Math.round(hue), DEFAULT_COLOR_SATURATION);
  }
}

defineElement('room-light-controls', RoomLightControls);
