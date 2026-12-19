import { html, LitElement, nothing } from 'lit';
import { defineElement } from './define-element.js';
import { cardStyles } from './card-styles.js';
import { CARD_TYPE, CARD_VERSION } from './const.js';
import { candidateLights, resolveCard } from './entities.js';
import './light-dialog.js';
import { roomGradient, tileAppearance } from './card-background.js';
import { averageBrightness, isOn } from './light-state.js';
import './room-light-card-editor.js';
import { setPower } from './services.js';

const DEFAULT_ICON = 'mdi:lightbulb-group';
const CARD_SIZE = 2;
/** Full width by default, like the stacked room tiles it replaces; the height follows the content. */
const GRID_COLUMNS = 12;
const GRID_MIN_COLUMNS = 3;

/** Lamps that are actually switched: group members instead of the group itself, each once. */
export function leafLightIds(resolved) {
  const leaves = resolved.lights.flatMap((light) => (light.members.length > 0 ? light.members : [light.entityId]));
  return [...new Set(leaves)];
}

/** Compact tile for one room; a tap opens the popup with scenes and single lights. */
class RoomLightCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
  };

  static styles = cardStyles;

  static getConfigElement() {
    return document.createElement(`${CARD_TYPE}-editor`);
  }

  /** Suggests the first area that has lights, so a new card shows something right away. */
  static getStubConfig(hass) {
    const area = Object.values(hass.areas ?? {}).find(
      (candidate) => candidateLights(hass, { area: candidate.area_id }).length > 0,
    );
    return { area: area?.area_id ?? '' };
  }

  setConfig(config) {
    if (!config.area && !config.group) {
      throw new Error('Bitte einen Bereich oder eine Lichtgruppe wählen.');
    }
    this.config = config;
  }

  getCardSize() {
    return CARD_SIZE;
  }

  getGridOptions() {
    return { columns: GRID_COLUMNS, min_columns: GRID_MIN_COLUMNS };
  }

  get areaName() {
    return this.hass.areas?.[this.config.area]?.name;
  }

  get title() {
    const groupName = this.hass.states[this.config.group]?.attributes?.friendly_name;
    return this.config.name || this.areaName || groupName || 'Licht';
  }

  get icon() {
    return this.config.icon || this.hass.areas?.[this.config.area]?.icon || DEFAULT_ICON;
  }

  /**
   * Which entities belong to the card only changes with the registries or the config,
   * not with every state update, so the lookup is cached on their identity.
   */
  resolve() {
    const key = [this.hass.entities, this.hass.devices, this.hass.areas, this.config];
    const isCached = this.resolvedCache?.key.every((part, index) => part === key[index]);
    if (!isCached) {
      const value = resolveCard(this.hass, this.config);
      const ownIds = [...value.lightIds, ...leafLightIds(value), ...value.scenes, ...value.scripts, ...value.modes];
      const watchedIds = new Set([...ownIds, this.config.group]);
      this.resolvedCache = { key, value, watchedIds };
    }
    return this.resolvedCache.value;
  }

  /** Every state change in HA sets a new `hass`; redraw only when one of this card's entities changed. */
  shouldUpdate(changed) {
    const previousHass = changed.get('hass');
    if (changed.size > 1 || !previousHass || !this.resolvedCache || previousHass.entities !== this.hass.entities) {
      return true;
    }
    const hasChanged = (entityId) => previousHass.states[entityId] !== this.hass.states[entityId];
    return [...this.resolvedCache.watchedIds].some(hasChanged);
  }

  render() {
    if (!this.hass || !this.config) {
      return html``;
    }
    const resolved = this.resolve();
    const leafIds = leafLightIds(resolved);
    const leafStates = leafIds.map((entityId) => this.hass.states[entityId]).filter(Boolean);
    const onStates = leafStates.filter(isOn);
    const mainSwitchIds = this.config.group ? [this.config.group] : resolved.lights.map((light) => light.entityId);
    const appearance = tileAppearance(onStates);
    const showSwitch = this.config.show_switch !== false;
    return html`
      <ha-card class=${appearance.className} style=${appearance.style}>
        <button class="body ${showSwitch ? 'with-switch' : ''}" @click=${this.openDialog}>
          <ha-icon class="icon" .icon=${this.icon}></ha-icon>
          <span class="title">${this.title}</span>
          <span class="summary">${this.summary(onStates, leafStates)}</span>
        </button>
        ${showSwitch ? this.renderSwitch(mainSwitchIds, onStates.length > 0) : nothing}
      </ha-card>
      <room-light-dialog
        .hass=${this.hass}
        .title=${this.title}
        .areaName=${this.areaName}
        .resolved=${resolved}
        .mainSwitchIds=${mainSwitchIds}
        .gradient=${roomGradient(onStates)}
      ></room-light-dialog>
    `;
  }

  renderSwitch(mainSwitchIds, isAnyOn) {
    return html`
      <button
        class="power ${isAnyOn ? 'on' : ''}"
        aria-label="Alle ein/aus"
        @click=${() => setPower(this.hass, mainSwitchIds, !isAnyOn)}
      ><span class="knob"></span></button>
    `;
  }

  summary(onStates, leafStates) {
    if (onStates.length === 0) {
      return leafStates.length === 0 ? 'Keine Lichter' : 'Alle aus';
    }
    if (onStates.length === leafStates.length) {
      return `Alle an · ${averageBrightness(onStates)} %`;
    }
    return `${onStates.length} von ${leafStates.length} an · ${averageBrightness(onStates)} %`;
  }

  openDialog() {
    this.renderRoot.querySelector('room-light-dialog')?.open();
  }
}

defineElement(CARD_TYPE, RoomLightCard);

window.customCards = window.customCards ?? [];
if (!window.customCards.some((card) => card.type === CARD_TYPE)) {
  window.customCards.push({
    type: CARD_TYPE,
    name: 'Room Light Card',
    description: 'Lichter und Szenen eines Raums, Popup mit Schiebern statt Farbrad.',
    preview: true,
  });
}

console.info(`%c ROOM-LIGHT-CARD %c ${CARD_VERSION} `, 'background:#ffb74d;color:#000', 'background:#333;color:#fff');
