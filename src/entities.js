import { Source } from './const.js';

const LIGHT_DOMAIN = 'light';
const SCENE_DOMAIN = 'scene';
const SCRIPT_DOMAIN = 'script';
/**
 * Selection helpers (e.g. a room's lighting mode) are collected from the area. Device selects and on/off helpers
 * only by hand: areas also hold internal flags such as "CO2 too high" that are no controls.
 */
const MODE_AUTO_DOMAIN = 'input_select';
const MODE_DOMAINS = ['input_select', 'select', 'input_boolean'];
/** What `include` may add to the light list; included scripts go to the scenes and scripts instead. */
const MANUAL_LIGHT_DOMAINS = ['light', 'switch'];

/** Returns the domain part of an entity id ("light.kitchen" -> "light"). */
export const domainOf = (entityId) => entityId.split('.')[0];

/** Area of an entity: its own area, otherwise the area of its device. */
export function entityAreaId(hass, entityId) {
  const entry = hass.entities?.[entityId];
  if (!entry) {
    return undefined;
  }
  return entry.area_id ?? hass.devices?.[entry.device_id]?.area_id ?? undefined;
}

/** Hidden entities and config/diagnostic entities never show up automatically. */
function isAutoListable(hass, entityId) {
  const entry = hass.entities?.[entityId];
  if (!hass.states[entityId]) {
    return false;
  }
  return !entry?.hidden && !entry?.entity_category;
}

/** Light groups (group helper, many integrations) list their members in `attributes.entity_id`. */
export function groupMembers(hass, entityId) {
  const members = hass.states[entityId]?.attributes?.entity_id;
  if (!Array.isArray(members)) {
    return [];
  }
  return members.filter((memberId) => hass.states[memberId]);
}

export const isGroup = (hass, entityId) => Array.isArray(hass.states[entityId]?.attributes?.entity_id);

/** The source falls back to "area" when an area is set, else to "group". */
export function effectiveSource(config) {
  if (config.source) {
    return config.source;
  }
  return config.area ? Source.AREA : Source.GROUP;
}

function entitiesInArea(hass, areaId, domain) {
  if (!areaId) {
    return [];
  }
  return Object.keys(hass.states).filter(
    (entityId) => domainOf(entityId) === domain
      && entityAreaId(hass, entityId) === areaId
      && isAutoListable(hass, entityId),
  );
}

function rawName(hass, entityId) {
  return hass.entities?.[entityId]?.name ?? hass.states[entityId]?.attributes?.friendly_name ?? entityId;
}

/** Entity name without a leading area name: inside the "Wohnzimmer" card, "Wohnzimmer Sofa" reads "Sofa". */
export function displayName(hass, entityId, areaName) {
  const name = rawName(hass, entityId);
  if (!areaName) {
    return name;
  }
  const prefix = `${areaName} `;
  const hasAreaPrefix = name.toLowerCase().startsWith(prefix.toLowerCase()) && name.length > prefix.length;
  return hasAreaPrefix ? name.slice(prefix.length) : name;
}

const byName = (hass) => (first, second) => displayName(hass, first).localeCompare(displayName(hass, second), 'de');

/**
 * All lights the card would show without the exclude list.
 * The configured group is the card's main switch, so it is not listed itself.
 */
export function candidateLights(hass, config) {
  const source = effectiveSource(config);
  const found = new Set();
  if (source !== Source.GROUP) {
    entitiesInArea(hass, config.area, LIGHT_DOMAIN).forEach((entityId) => found.add(entityId));
  }
  if (source !== Source.AREA && config.group) {
    groupMembers(hass, config.group).forEach((entityId) => found.add(entityId));
  }
  found.delete(config.group);
  const automatic = [...found].sort(byName(hass));
  const manual = includedOf(hass, config, MANUAL_LIGHT_DOMAINS).filter((entityId) => !found.has(entityId));
  return [...automatic, ...manual];
}

function includedOf(hass, config, domains) {
  return (config.include ?? []).filter((entityId) => hass.states[entityId] && domains.includes(domainOf(entityId)));
}

/**
 * Scripts assigned to the area, plus scripts added by hand.
 * Scripts that merely touch a light are not collected: that would pull in notification and helper scripts.
 */
export function candidateScripts(hass, config) {
  const found = new Set(entitiesInArea(hass, config.area, SCRIPT_DOMAIN));
  includedOf(hass, config, [SCRIPT_DOMAIN]).forEach((entityId) => found.add(entityId));
  return [...found].sort(byName(hass));
}

/** Scenes of the area plus scenes that switch one of the card's lights. */
export function candidateScenes(hass, config, lightIds) {
  const found = new Set(entitiesInArea(hass, config.area, SCENE_DOMAIN));
  const lights = new Set([...lightIds, config.group].filter(Boolean));
  Object.keys(hass.states)
    .filter((entityId) => domainOf(entityId) === SCENE_DOMAIN && isAutoListable(hass, entityId))
    .filter((entityId) => groupMembers(hass, entityId).some((memberId) => lights.has(memberId)))
    .forEach((entityId) => found.add(entityId));
  return [...found].sort(byName(hass));
}

/** Lighting modes: selection helpers of the area plus selects and on/off helpers added by hand. */
export function candidateModes(hass, config) {
  const found = new Set(entitiesInArea(hass, config.area, MODE_AUTO_DOMAIN));
  includedOf(hass, config, MODE_DOMAINS).forEach((entityId) => found.add(entityId));
  return [...found].sort(byName(hass));
}

/**
 * Lights, scenes, scripts and modes the card shows.
 * A light that is a member of a listed group is nested under that group instead of standing alone,
 * so the same lamp never appears twice.
 * @returns {{ lights: {entityId: string, members: string[]}[], scenes: string[], scripts: string[],
 *   modes: string[], lightIds: string[] }}
 */
export function resolveCard(hass, config) {
  const excluded = new Set(config.exclude ?? []);
  const lightIds = candidateLights(hass, config).filter((entityId) => !excluded.has(entityId));
  const nested = new Set();
  const lights = lightIds.map((entityId) => {
    const members = groupMembers(hass, entityId).filter((memberId) => memberId !== entityId && !excluded.has(memberId));
    members.forEach((memberId) => nested.add(memberId));
    return { entityId, members };
  });
  const topLevel = lights.filter((light) => !nested.has(light.entityId));
  const scenes = candidateScenes(hass, config, lightIds).filter((entityId) => !excluded.has(entityId));
  const scripts = candidateScripts(hass, config).filter((entityId) => !excluded.has(entityId));
  const modes = candidateModes(hass, config).filter((entityId) => !excluded.has(entityId));
  return { lights: topLevel, scenes, scripts, modes, lightIds };
}
