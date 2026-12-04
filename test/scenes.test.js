import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { SCENE_TRIGGER_KEYS } from '../src/devices/index.js';
import { setup } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const keysOf = (list) => (list ?? []).map((e) => e.key);
const declared = (key) => manifest.scene_actions.find((a) => a.key === key);

test('refresh_vehicle returns only declared outputs', async () => {
  const { manager, deviceId } = await setup();
  const outputs = await SCENE_ACTIONS.refresh_vehicle(manager, { fields: { device: deviceId } });
  assert.deepEqual(outputs, { battery_level: 80, charging: false });
  for (const key of Object.keys(outputs)) {
    assert.ok(keysOf(declared('refresh_vehicle').outputs).includes(key));
  }
});

test('lock_vehicle locks and reports the state', async () => {
  const { manager, api, deviceId } = await setup();
  api.state.locked = false;
  const outputs = await SCENE_ACTIONS.lock_vehicle(manager, { fields: { device: deviceId } });
  assert.deepEqual(outputs, { locked: true });
  assert.ok(keysOf(declared('lock_vehicle').outputs).includes('locked'));
});

test('a scene action on an unknown vehicle fails', async () => {
  const { manager } = await setup();
  await assert.rejects(SCENE_ACTIONS.lock_vehicle(manager, { fields: { device: 'nope' } }));
});

test('trigger data only carries keys the trigger declares', async () => {
  const { gladys, api, manager, deviceId } = await setup();
  await manager.refresh(deviceId);
  api.state.charging = true;
  await manager.refresh(deviceId);
  const [event] = gladys.fake.sceneEvents;
  const trigger = manifest.scene_triggers.find((t) => t.key === event.key);
  const allowed = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const key of Object.keys(event.data)) {
    assert.ok(allowed.includes(key), `data.${key} would be dropped`);
  }
  assert.ok(SCENE_TRIGGER_KEYS.includes(event.key));
});
