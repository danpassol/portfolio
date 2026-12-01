import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avoidOffset, driftAt } from './drift.ts';

const SIZE = 140;

test('dentro de la escena', () => {
  for (const [w, h] of [[1568, 705], [375, 640]]) {
    for (let t = 0; t <= 600; t += 0.5) {
      const { x, y } = driftAt(t, w, h, SIZE);
      assert.ok(x >= 0 && x <= w - SIZE, `x=${x} t=${t} ${w}x${h}`);
      assert.ok(y >= 0 && y <= h - SIZE, `y=${y} t=${t} ${w}x${h}`);
    }
  }
});

test('movimiento suave', () => {
  for (let t = 0; t <= 600; t += 0.37) {
    const a = driftAt(t, 1568, 705, SIZE);
    const b = driftAt(t + 1 / 60, 1568, 705, SIZE);
    assert.ok(Math.abs(b.x - a.x) < 2, `dx t=${t}`);
    assert.ok(Math.abs(b.y - a.y) < 2, `dy t=${t}`);
    assert.ok(Math.abs(b.angle - a.angle) < 1, `dangle t=${t}`);
  }
});

test('escena menor que el astronauta', () => {
  const p = driftAt(12, 100, 100, SIZE);
  assert.equal(p.x, 0);
  assert.equal(p.y, 0);
  assert.ok(Number.isFinite(p.angle));
});

test('lejos del ratón no se aparta', () => {
  assert.deepEqual(avoidOffset(100, 100, 600, 600, 220, 50), { dx: 0, dy: 0 });
});

test('cerca del ratón se aparta en sentido contrario', () => {
  const { dx, dy } = avoidOffset(200, 200, 150, 200, 220, 50); // ratón a su izquierda
  assert.ok(dx > 0, `dx=${dx}`);
  assert.ok(Math.abs(dy) < 1e-9, `dy=${dy}`);
});

test('nunca se aparta más del máximo', () => {
  for (let d = 0; d <= 220; d += 5) {
    const { dx, dy } = avoidOffset(300, 300, 300 - d, 300, 220, 50);
    assert.ok(Math.hypot(dx, dy) <= 50 + 1e-9, `d=${d}`);
  }
});

test('ratón justo encima: resultado finito', () => {
  const { dx, dy } = avoidOffset(300, 300, 300, 300, 220, 50);
  assert.ok(Number.isFinite(dx) && Number.isFinite(dy));
});
