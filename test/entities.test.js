import assert from 'node:assert/strict';
import { test } from 'node:test';
import { candidateLights, candidateScenes, displayName, resolveCard } from '../src/entities.js';

const state = (entityId, attributes = {}) => ({ entity_id: entityId, state: 'on', attributes });

/** Small apartment: living room with a group helper, a lamp on the device's area, one hidden light. */
function makeHass() {
  return {
    areas: { wohnzimmer: { area_id: 'wohnzimmer', name: 'Wohnzimmer' } },
    devices: { sofaDevice: { area_id: 'wohnzimmer' } },
    entities: {
      'light.wohnzimmer_alle': { area_id: 'wohnzimmer' },
      'light.wohnzimmer_decke': { area_id: 'wohnzimmer' },
      'light.wohnzimmer_sofa': { device_id: 'sofaDevice' },
      'light.wohnzimmer_spots': { area_id: 'wohnzimmer' },
      'light.wohnzimmer_spot_1': { area_id: 'wohnzimmer' },
      'light.wohnzimmer_spot_2': { area_id: 'wohnzimmer' },
      'light.wohnzimmer_versteckt': { area_id: 'wohnzimmer', hidden: true },
      'light.kueche': { area_id: 'kueche' },
      'scene.wohnzimmer_abend': { area_id: 'wohnzimmer' },
      'scene.ohne_bereich': {},
      'switch.wohnzimmer_steckdose': { area_id: 'wohnzimmer' },
    },
    states: {
      'light.wohnzimmer_alle': state('light.wohnzimmer_alle', {
        entity_id: ['light.wohnzimmer_decke', 'light.wohnzimmer_sofa', 'light.wohnzimmer_spots'],
      }),
      'light.wohnzimmer_decke': state('light.wohnzimmer_decke', { friendly_name: 'Wohnzimmer Decke' }),
      'light.wohnzimmer_sofa': state('light.wohnzimmer_sofa', { friendly_name: 'Wohnzimmer Sofa' }),
      'light.wohnzimmer_spots': state('light.wohnzimmer_spots', {
        entity_id: ['light.wohnzimmer_spot_1', 'light.wohnzimmer_spot_2'],
      }),
      'light.wohnzimmer_spot_1': state('light.wohnzimmer_spot_1'),
      'light.wohnzimmer_spot_2': state('light.wohnzimmer_spot_2'),
      'light.wohnzimmer_versteckt': state('light.wohnzimmer_versteckt'),
      'light.kueche': state('light.kueche'),
      'scene.wohnzimmer_abend': state('scene.wohnzimmer_abend'),
      'scene.ohne_bereich': state('scene.ohne_bereich', { entity_id: ['light.wohnzimmer_sofa'] }),
      'switch.wohnzimmer_steckdose': state('switch.wohnzimmer_steckdose'),
    },
  };
}

test('area source finds lights by entity and device area, skips hidden ones and the main group', () => {
  const lights = candidateLights(makeHass(), { area: 'wohnzimmer', group: 'light.wohnzimmer_alle' });
  assert.ok(lights.includes('light.wohnzimmer_sofa'));
  assert.ok(!lights.includes('light.wohnzimmer_versteckt'));
  assert.ok(!lights.includes('light.wohnzimmer_alle'));
  assert.ok(!lights.includes('light.kueche'));
  assert.ok(!lights.includes('switch.wohnzimmer_steckdose'));
});

test('group source takes only the group members', () => {
  const lights = candidateLights(makeHass(), { group: 'light.wohnzimmer_alle' });
  const expected = ['light.wohnzimmer_decke', 'light.wohnzimmer_sofa', 'light.wohnzimmer_spots'];
  assert.deepEqual(new Set(lights), new Set(expected));
});

test('manual include adds switches once, after the automatic lights', () => {
  const config = { area: 'wohnzimmer', include: ['switch.wohnzimmer_steckdose', 'light.wohnzimmer_decke'] };
  const lights = candidateLights(makeHass(), config);
  assert.equal(lights.at(-1), 'switch.wohnzimmer_steckdose');
  assert.equal(lights.filter((entityId) => entityId === 'light.wohnzimmer_decke').length, 1);
});

test('scenes come from the area and from scenes that switch one of the lights', () => {
  const hass = makeHass();
  const scenes = candidateScenes(hass, { area: 'wohnzimmer' }, candidateLights(hass, { area: 'wohnzimmer' }));
  assert.deepEqual(new Set(scenes), new Set(['scene.wohnzimmer_abend', 'scene.ohne_bereich']));
});

test('members of a listed group are nested under it, excluded entities are dropped', () => {
  const config = { area: 'wohnzimmer', group: 'light.wohnzimmer_alle', exclude: ['scene.wohnzimmer_abend'] };
  const resolved = resolveCard(makeHass(), config);
  const topLevel = resolved.lights.map((light) => light.entityId);
  assert.ok(topLevel.includes('light.wohnzimmer_spots'));
  assert.ok(!topLevel.includes('light.wohnzimmer_spot_1'));
  assert.deepEqual(resolved.scenes, ['scene.ohne_bereich']);
});

test('an excluded lamp disappears from its group as well', () => {
  const config = { area: 'wohnzimmer', group: 'light.wohnzimmer_alle', exclude: ['light.wohnzimmer_spot_2'] };
  const spots = resolveCard(makeHass(), config).lights.find((light) => light.entityId === 'light.wohnzimmer_spots');
  assert.deepEqual(spots.members, ['light.wohnzimmer_spot_1']);
});

test('display name drops the area prefix', () => {
  assert.equal(displayName(makeHass(), 'light.wohnzimmer_sofa', 'Wohnzimmer'), 'Sofa');
});

test('scripts come from the area and from include, never from the light list', () => {
  const hass = makeHass();
  hass.entities['script.wohnzimmer_kino'] = { area_id: 'wohnzimmer' };
  hass.states['script.wohnzimmer_kino'] = state('script.wohnzimmer_kino');
  hass.states['script.weihnachten'] = state('script.weihnachten');
  const config = { area: 'wohnzimmer', include: ['script.weihnachten'] };
  const resolved = resolveCard(hass, config);
  assert.deepEqual(new Set(resolved.scripts), new Set(['script.wohnzimmer_kino', 'script.weihnachten']));
  assert.ok(!resolved.lightIds.includes('script.weihnachten'));
});

test('modes are selection helpers of the area; device selects only via include', () => {
  const hass = makeHass();
  hass.entities['input_select.wohnzimmer_modus'] = { area_id: 'wohnzimmer' };
  hass.states['input_select.wohnzimmer_modus'] = state('input_select.wohnzimmer_modus', { options: ['A', 'B'] });
  hass.entities['select.wled_preset'] = { area_id: 'wohnzimmer' };
  hass.states['select.wled_preset'] = state('select.wled_preset', { options: ['std'] });
  assert.deepEqual(resolveCard(hass, { area: 'wohnzimmer' }).modes, ['input_select.wohnzimmer_modus']);
  const withInclude = resolveCard(hass, { area: 'wohnzimmer', include: ['select.wled_preset'] });
  assert.deepEqual(new Set(withInclude.modes), new Set(['input_select.wohnzimmer_modus', 'select.wled_preset']));
});
