import { html, LitElement, nothing } from 'lit';
import { defineElement } from './define-element.js';
import { displayName, domainOf } from './entities.js';
import './light-controls.js';
import {
  brightnessPercent,
  capabilities,
  currentControlMode,
  displayRgb,
  isOn,
  isUnavailable,
  rgbCss,
} from './light-state.js';
import { rowStyles } from './row-styles.js';
import { setPower } from './services.js';
import { ControlMode } from './const.js';

const GROUP_ICON = 'mdi:lightbulb-group';
const SWITCH_ICON = 'mdi:power-socket-de';
const ICON_GLOW_ALPHA = 0.35;
/** Each lamp row is tinted in its own color, like the light tiles of hue-like-light-card. */
const ROW_TINT_ALPHA = 0.16;

/** One light, switch or light group: name, state, on/off switch; tap expands the sliders. */
class RoomLightRow extends LitElement {
  static properties = {
    hass: { attribute: false },
    entityId: { attribute: false },
    members: { attribute: false },
    areaName: { attribute: false },
    isNested: { type: Boolean, reflect: true, attribute: 'nested' },
    isExpanded: { type: Boolean, reflect: true, attribute: 'expanded' },
  };

  static styles = rowStyles;

  constructor() {
    super();
    this.members = [];
    this.isExpanded = false;
  }

  get isGroup() {
    return this.members.length > 0;
  }

  render() {
    const stateObj = this.hass?.states[this.entityId];
    if (!stateObj) {
      return nothing;
    }
    const unavailable = isUnavailable(stateObj);
    const canExpand = this.canExpand(stateObj);
    return html`
      <div class="row ${unavailable ? 'unavailable' : ''}" style=${this.rowTint(stateObj)}>
        <button class="main" ?disabled=${!canExpand} @click=${() => (this.isExpanded = !this.isExpanded)}>
          ${this.renderIcon(stateObj)}
          <span class="text">
            <span class="name">${displayName(this.hass, this.entityId, this.areaName)}${this.renderBadge()}</span>
            <span class="state">${this.stateText(stateObj)}</span>
          </span>
          ${canExpand ? html`<ha-icon class="chevron" icon="mdi:chevron-down"></ha-icon>` : nothing}
        </button>
        <button
          class="power ${isOn(stateObj) ? 'on' : ''}"
          ?disabled=${unavailable}
          aria-label="Ein/Aus"
          @click=${() => setPower(this.hass, this.entityId, !isOn(stateObj))}
        ><span class="knob"></span></button>
      </div>
      ${this.isExpanded && canExpand ? this.renderDetails() : nothing}
    `;
  }

  rowTint(stateObj) {
    const rgb = displayRgb(stateObj);
    return rgb ? `background: ${rgbCss(rgb, ROW_TINT_ALPHA)}` : '';
  }

  canExpand(stateObj) {
    return !isUnavailable(stateObj) && (capabilities(stateObj).isDimmable || this.isGroup);
  }

  renderIcon(stateObj) {
    const rgb = displayRgb(stateObj);
    const style = rgb ? `color: ${rgbCss(rgb)}; background: ${rgbCss(rgb, ICON_GLOW_ALPHA)}` : '';
    const icon = this.isGroup ? GROUP_ICON : this.fallbackIcon();
    return html`
      <span class="icon" style=${style}>
        ${icon
          ? html`<ha-icon .icon=${icon}></ha-icon>`
          : html`<ha-state-icon .hass=${this.hass} .stateObj=${stateObj}></ha-state-icon>`}
      </span>
    `;
  }

  fallbackIcon() {
    return domainOf(this.entityId) === 'switch' ? SWITCH_ICON : undefined;
  }

  renderBadge() {
    if (!this.isGroup) {
      return nothing;
    }
    return html`<span class="badge">Gruppe · ${this.members.length}</span>`;
  }

  stateText(stateObj) {
    if (isUnavailable(stateObj)) {
      return 'Nicht erreichbar';
    }
    if (!isOn(stateObj)) {
      return 'Aus';
    }
    const parts = [];
    if (capabilities(stateObj).isDimmable) {
      parts.push(`${brightnessPercent(stateObj)} %`);
    }
    const kelvin = stateObj.attributes.color_temp_kelvin;
    if (currentControlMode(stateObj) === ControlMode.WHITE && kelvin) {
      parts.push(`${kelvin} K`);
    }
    return parts.length > 0 ? parts.join(' · ') : 'An';
  }

  renderDetails() {
    const stateObj = this.hass.states[this.entityId];
    return html`
      <div class="details">
        ${capabilities(stateObj).isDimmable
          ? html`<room-light-controls .hass=${this.hass} .entityId=${this.entityId}></room-light-controls>`
          : nothing}
        ${this.isGroup ? this.renderMembers() : nothing}
      </div>
    `;
  }

  renderMembers() {
    return html`
      <div class="members">
        ${this.members.map((memberId) => html`
          <room-light-row nested .hass=${this.hass} .entityId=${memberId} .areaName=${this.areaName}></room-light-row>
        `)}
      </div>
    `;
  }
}

defineElement('room-light-row', RoomLightRow);
