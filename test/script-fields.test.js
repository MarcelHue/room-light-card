import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fieldDefaults, singleSelectField } from '../src/script-fields.js';

const variantField = {
  variante: { default: 'warm', selector: { select: { options: ['warm', 'bunt', 'bunt_ambiente'] } } },
};

test('one select field becomes one button per option', () => {
  const select = singleSelectField(variantField);
  assert.equal(select.fieldName, 'variante');
  assert.deepEqual(select.options.map((option) => option.label), ['warm', 'bunt', 'bunt ambiente']);
});

test('several fields or a non-select field need the form', () => {
  assert.equal(singleSelectField({ ...variantField, dauer: { selector: { number: {} } } }), undefined);
  assert.equal(singleSelectField({ text: { selector: { text: {} } } }), undefined);
});

test('defaults are prefilled', () => {
  assert.deepEqual(fieldDefaults(variantField), { variante: 'warm' });
});
