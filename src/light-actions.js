import { html, LitElement, nothing } from 'lit';
import { defineElement } from './define-element.js';
import { actionsStyles } from './actions-styles.js';
import { displayName } from './entities.js';
import { isOn } from './light-state.js';
import { fieldDefaults, fieldsSchema, scriptFields, singleSelectField } from './script-fields.js';
import { activateScene, runScript, selectOption, setPower } from './services.js';

/** Feedback on a tapped tile lasts this long. */
const FLASH_MS = 800;

/**
 * Modes of the room as a row of option buttons, scenes and scripts as tiles.
 * A script with inputs opens a panel below the tiles: one button per option, or a form for anything else.
 */
class RoomLightActions extends LitElement {
  static properties = {
    hass: { attribute: false },
    scenes: { attribute: false },
    scripts: { attribute: false },
    modes: { attribute: false },
    areaName: { attribute: false },
    flashedId: { state: true },
    openScriptId: { state: true },
    formData: { state: true },
  };

  static styles = actionsStyles;

  render() {
    return html`
      ${(this.modes ?? []).map((modeId) => this.renderMode(modeId))}
      ${this.scenes.length + this.scripts.length > 0 ? this.renderTiles() : nothing}
    `;
  }

  /** One button per option; the current option is highlighted. An on/off helper is one switch button. */
  renderMode(modeId) {
    const stateObj = this.hass.states[modeId];
    if (modeId.startsWith('input_boolean.')) {
      return this.renderFlag(modeId, stateObj);
    }
    const options = stateObj?.attributes?.options ?? [];
    if (options.length === 0) {
      return nothing;
    }
    return html`
      <div class="mode">
        <div class="mode-title">${displayName(this.hass, modeId, this.areaName)}</div>
        <div class="options">
          ${options.map((option) => html`
            <button
              class=${option === stateObj.state ? 'selected' : ''}
              @click=${() => selectOption(this.hass, modeId, option)}
            >${option}</button>
          `)}
        </div>
      </div>
    `;
  }

  renderFlag(flagId, stateObj) {
    const isActive = isOn(stateObj);
    return html`
      <div class="mode">
        <div class="options">
          <button class=${isActive ? 'selected' : ''} @click=${() => setPower(this.hass, flagId, !isActive)}>
            ${displayName(this.hass, flagId, this.areaName)}: ${isActive ? 'an' : 'aus'}
          </button>
        </div>
      </div>
    `;
  }

  renderTiles() {
    return html`
      <div class="tiles">
        ${this.scenes.map((sceneId) => this.renderTile(sceneId, () => this.runScene(sceneId)))}
        ${this.scripts.map((scriptId) => this.renderTile(scriptId, () => this.tapScript(scriptId)))}
      </div>
      ${this.openScriptId ? this.renderScriptPanel(this.openScriptId) : nothing}
    `;
  }

  renderTile(entityId, onTap) {
    const stateObj = this.hass.states[entityId];
    const classes = [
      'tile',
      this.flashedId === entityId ? 'flashed' : '',
      entityId.startsWith('script.') && isOn(stateObj) ? 'running' : '',
      this.openScriptId === entityId ? 'open' : '',
    ].join(' ');
    return html`
      <button class=${classes} @click=${onTap}>
        <ha-state-icon .hass=${this.hass} .stateObj=${stateObj}></ha-state-icon>
        <span>${displayName(this.hass, entityId, this.areaName)}</span>
      </button>
    `;
  }

  renderScriptPanel(scriptId) {
    const fields = scriptFields(this.hass, scriptId);
    const select = singleSelectField(fields);
    return html`
      <div class="panel">
        <div class="panel-title">${displayName(this.hass, scriptId, this.areaName)}</div>
        ${select ? this.renderOptionButtons(scriptId, select) : this.renderForm(scriptId, fields)}
      </div>
    `;
  }

  renderOptionButtons(scriptId, select) {
    return html`
      <div class="options">
        ${select.options.map((option) => html`
          <button @click=${() => this.startScript(scriptId, { [select.fieldName]: option.value })}>
            ${option.label}
          </button>
        `)}
      </div>
    `;
  }

  renderForm(scriptId, fields) {
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this.formData}
        .schema=${fieldsSchema(fields)}
        .computeLabel=${(schema) => fields[schema.name]?.name ?? schema.name}
        .computeHelper=${(schema) => fields[schema.name]?.description}
        @value-changed=${(event) => (this.formData = event.detail.value)}
      ></ha-form>
      <div class="options">
        <button class="run" @click=${() => this.startScript(scriptId, this.formData)}>Ausführen</button>
      </div>
    `;
  }

  /** A script without inputs runs on tap; one with inputs opens (or closes) its panel. */
  tapScript(scriptId) {
    const fields = scriptFields(this.hass, scriptId);
    if (Object.keys(fields).length === 0) {
      this.startScript(scriptId, {});
      return;
    }
    const isSameScript = this.openScriptId === scriptId;
    this.openScriptId = isSameScript ? undefined : scriptId;
    this.formData = isSameScript ? undefined : fieldDefaults(fields);
  }

  startScript(scriptId, variables) {
    runScript(this.hass, scriptId, variables);
    this.openScriptId = undefined;
    this.flash(scriptId);
  }

  runScene(sceneId) {
    activateScene(this.hass, sceneId);
    this.flash(sceneId);
  }

  flash(entityId) {
    this.flashedId = entityId;
    setTimeout(() => (this.flashedId = undefined), FLASH_MS);
  }
}

defineElement('room-light-actions', RoomLightActions);
