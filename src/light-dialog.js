import { html, LitElement } from 'lit';
import { defineElement } from './define-element.js';
import { dialogStyles } from './dialog-styles.js';
import './light-actions.js';
import { isOn } from './light-state.js';
import './light-row.js';
import { setPower } from './services.js';

function headerClass(gradient) {
  if (!gradient) {
    return 'off';
  }
  return gradient.isBright ? 'on bright' : 'on';
}

/**
 * Popup with the room's modes, scenes and scripts, and every light on its own row.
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
          <room-light-actions
            .hass=${this.hass}
            .scenes=${this.resolved.scenes}
            .scripts=${this.resolved.scripts}
            .modes=${this.resolved.modes}
            .areaName=${this.areaName}
          ></room-light-actions>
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

  /** A click on the dialog element itself (not its content) is a click on the backdrop. */
  closeOnBackdrop(event) {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }
}

defineElement('room-light-dialog', RoomLightDialog);
