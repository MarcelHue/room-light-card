import { html, LitElement, nothing } from 'lit';
import { displayName } from './entities.js';
import { dialogStyles } from './dialog-styles.js';
import { isOn } from './light-state.js';
import './light-row.js';
import { activateScene, setPower } from './services.js';

/** Feedback on a tapped scene tile lasts this long. */
const SCENE_FLASH_MS = 800;

function headerClass(gradient) {
  if (!gradient) {
    return 'off';
  }
  return gradient.isBright ? 'on bright' : 'on';
}

/**
 * Popup with the room's scenes and every light on its own row.
 * Uses the native <dialog>: it sits in the top layer, so no dashboard stacking context can cut it off.
 */
class RoomLightDialog extends LitElement {
  static properties = {
    hass: { attribute: false },
    title: { attribute: false },
    areaName: { attribute: false },
    resolved: { attribute: false },
    mainSwitchIds: { attribute: false },
    gradient: { attribute: false },
    activatedScene: { state: true },
    isOpen: { state: true },
  };

  static styles = dialogStyles;

  constructor() {
    super();
    this.isOpen = false;
  }

  /** The content is only rendered while open, so closed popups cost nothing on state updates. */
  async open() {
    this.isOpen = true;
    await this.updateComplete;
    this.renderRoot.querySelector('dialog')?.showModal();
  }

  close() {
    this.renderRoot.querySelector('dialog')?.close();
  }

  render() {
    if (!this.isOpen || !this.hass || !this.resolved) {
      return html`<dialog></dialog>`;
    }
    const tint = this.gradient ? `background: ${this.gradient.background}` : '';
    return html`
      <dialog @click=${this.closeOnBackdrop} @close=${() => (this.isOpen = false)}>
        <div class="tint" style=${tint}></div>
        ${this.renderHeader(tint)}
        <div class="content">
          ${this.renderScenes()}
          <section class="lights">
            ${this.resolved.lights.map((light) => html`
              <room-light-row
                .hass=${this.hass}
                .entityId=${light.entityId}
                .members=${light.members}
                .areaName=${this.areaName}
              ></room-light-row>
            `)}
          </section>
        </div>
      </dialog>
    `;
  }

  /** The header carries the room's gradient like the tile; the same gradient fades out behind the content. */
  renderHeader(tint) {
    const anyOn = this.mainSwitchIds.some((entityId) => isOn(this.hass.states[entityId]));
    return html`
      <header class=${headerClass(this.gradient)} style=${tint}>
        <button class="close" aria-label="Schließen" @click=${this.close}>
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
        <h2>${this.title}</h2>
        <button class="all ${anyOn ? 'on' : ''}" @click=${() => setPower(this.hass, this.mainSwitchIds, !anyOn)}>
          ${anyOn ? 'Alle aus' : 'Alle an'}
        </button>
      </header>
    `;
  }

  renderScenes() {
    if (this.resolved.scenes.length === 0) {
      return nothing;
    }
    return html`
      <section class="scenes">
        ${this.resolved.scenes.map((sceneId) => html`
          <button
            class="scene ${this.activatedScene === sceneId ? 'activated' : ''}"
            @click=${() => this.runScene(sceneId)}
          >
            <ha-state-icon .hass=${this.hass} .stateObj=${this.hass.states[sceneId]}></ha-state-icon>
            <span>${displayName(this.hass, sceneId, this.areaName)}</span>
          </button>
        `)}
      </section>
    `;
  }

  runScene(sceneId) {
    activateScene(this.hass, sceneId);
    this.activatedScene = sceneId;
    setTimeout(() => (this.activatedScene = undefined), SCENE_FLASH_MS);
  }

  /** A click on the dialog element itself (not its content) is a click on the backdrop. */
  closeOnBackdrop(event) {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }
}

customElements.define('room-light-dialog', RoomLightDialog);
