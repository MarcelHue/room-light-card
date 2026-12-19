import { html, LitElement, nothing } from 'lit';
import { defineElement } from './define-element.js';
import { CARD_TYPE } from './const.js';
import { editorStyles } from './editor-styles.js';
import {
  candidateLights,
  candidateModes,
  candidateScenes,
  candidateScripts,
  displayName,
} from './entities.js';
import { FORM_LABELS, FORM_SCHEMA } from './editor-schema.js';

/** Config keys whose empty value is dropped instead of being saved as "" or []. */
const OPTIONAL_KEYS = ['name', 'icon', 'area', 'group', 'source', 'include', 'exclude'];

/**
 * ha-form is only defined once HA has loaded a built-in card editor.
 * Asking the entities card for its editor loads it, together with the entity and area pickers.
 */
async function ensureHaFormLoaded() {
  if (customElements.get('ha-form') || !window.loadCardHelpers) {
    return;
  }
  const helpers = await window.loadCardHelpers();
  const entitiesCard = await helpers.createCardElement({ type: 'entities', entities: [] });
  await entitiesCard.constructor.getConfigElement();
}

/** UI editor: source settings as a form, the found lights and scenes as a checklist (the exclude list). */
class RoomLightCardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    candidates: { state: true },
  };

  static styles = editorStyles;

  connectedCallback() {
    super.connectedCallback();
    ensureHaFormLoaded().then(() => this.requestUpdate());
  }

  setConfig(config) {
    this.config = config;
  }

  updated(changed) {
    if (!this.candidates && this.hass && this.config) {
      this.loadCandidates();
    }
    if (changed.has('config') && changed.get('config')) {
      this.reloadIfSourceChanged(changed.get('config'));
    }
  }

  reloadIfSourceChanged(previous) {
    const sourceKeys = ['area', 'group', 'source', 'include'];
    const hasChanged = sourceKeys.some((key) => JSON.stringify(previous[key]) !== JSON.stringify(this.config[key]));
    if (hasChanged) {
      this.loadCandidates();
    }
  }

  /** Snapshot of what the card finds right now, ignoring the exclude list. */
  loadCandidates() {
    const lights = candidateLights(this.hass, this.config);
    this.candidates = {
      lights,
      scenes: candidateScenes(this.hass, this.config, lights),
      scripts: candidateScripts(this.hass, this.config),
      modes: candidateModes(this.hass, this.config),
    };
  }

  render() {
    if (!this.hass || !this.config) {
      return nothing;
    }
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${{ show_switch: true, ...this.config }}
        .schema=${FORM_SCHEMA}
        .computeLabel=${(schema) => FORM_LABELS[schema.name]?.label ?? schema.name}
        .computeHelper=${(schema) => FORM_LABELS[schema.name]?.helper}
        @value-changed=${this.formChanged}
      ></ha-form>
      ${this.renderFound()}
    `;
  }

  renderFound() {
    const candidates = this.candidates ?? { lights: [], modes: [], scenes: [], scripts: [] };
    return html`
      <div class="found">
        <div class="found-header">
          <span>Gefunden – Häkchen entfernen, um etwas auszublenden</span>
          <button @click=${this.loadCandidates}>Aktuelle Treffer laden</button>
        </div>
        ${this.renderChecklist('Lichter', candidates.lights)}
        ${this.renderChecklist('Modi und Merker', candidates.modes)}
        ${this.renderChecklist('Szenen', candidates.scenes)}
        ${this.renderChecklist('Skripte', candidates.scripts)}
      </div>
    `;
  }

  renderChecklist(heading, entityIds) {
    const excluded = new Set(this.config.exclude ?? []);
    const areaName = this.hass.areas?.[this.config.area]?.name;
    return html`
      <h4>${heading} (${entityIds.filter((entityId) => !excluded.has(entityId)).length}/${entityIds.length})</h4>
      ${entityIds.length === 0 ? html`<p class="empty">Nichts gefunden.</p>` : nothing}
      ${entityIds.map((entityId) => html`
        <label class="check ${excluded.has(entityId) ? 'excluded' : ''}">
          <input
            type="checkbox"
            .checked=${!excluded.has(entityId)}
            @change=${(event) => this.setExcluded(entityId, !event.target.checked)}
          />
          <span class="check-name">${displayName(this.hass, entityId, areaName)}</span>
          <span class="check-id">${entityId}</span>
        </label>
      `)}
    `;
  }

  formChanged(event) {
    event.stopPropagation();
    this.updateConfig({ ...this.config, ...event.detail.value });
  }

  setExcluded(entityId, shouldExclude) {
    const exclude = new Set(this.config.exclude ?? []);
    if (shouldExclude) {
      exclude.add(entityId);
    }
    else {
      exclude.delete(entityId);
    }
    this.updateConfig({ ...this.config, exclude: [...exclude] });
  }

  updateConfig(config) {
    const cleaned = { ...config, type: `custom:${CARD_TYPE}` };
    OPTIONAL_KEYS.filter((key) => this.isEmpty(cleaned[key])).forEach((key) => delete cleaned[key]);
    this.config = cleaned;
    const event = new CustomEvent('config-changed', { detail: { config: cleaned }, bubbles: true, composed: true });
    this.dispatchEvent(event);
  }

  isEmpty(value) {
    return value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
  }
}

defineElement(`${CARD_TYPE}-editor`, RoomLightCardEditor);
