import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLandscape } from './landscape.ts';

test('misma semilla, mismo svg', () => {
  assert.equal(buildLandscape(7), buildLandscape(7));
});

test('semillas distintas, svg distinto', () => {
  assert.notEqual(buildLandscape(7), buildLandscape(8));
});

test('incluye campanario y ventanas', () => {
  const s = buildLandscape(7);
  assert.ok(s.includes('L548 105'));
  assert.ok((s.match(/class="win"/g) ?? []).length > 3);
});

test('filtros definidos', () => {
  const s = buildLandscape(7);
  for (const id of ['rough', 'vstroke', 'hstroke']) assert.ok(s.includes(`id="${id}"`), id);
});
