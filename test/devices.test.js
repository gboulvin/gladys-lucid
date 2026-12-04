import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { LucidApiUnavailableError, createLucidApi } from '../src/lucid-api.js';
import { buildVehicleDevice } from '../src/devices/vehicle.js';
import { VEHICLE, setup } from './helpers.js';

test('Gladys accepts the vehicle discovery payload', async () => {
  const { gladys, manager } = await setup();
  await gladys.publishDiscoveredDevices(await manager.discover());
  assert.equal(gladys.fake.discoveredDevices.length, 1);
});

test('every feature carries name, min, max, read_only and has_feedback', () => {
  const device = buildVehicleDevice(createFakeGladys(), VEHICLE);
  assert.ok(device.features.length > 0);
  for (const f of device.features) {
    assert.equal(typeof f.name, 'string');
    assert.equal(typeof f.min, 'number', `${f.name}.min`);
    assert.equal(typeof f.max, 'number', `${f.name}.max`);
    assert.ok(f.min <= f.max);
    assert.equal(typeof f.read_only, 'boolean');
    assert.equal(typeof f.has_feedback, 'boolean');
  }
});

test('the external id is built from the vehicle id, not its name', () => {
  const gladys = createFakeGladys();
  const a = buildVehicleDevice(gladys, { ...VEHICLE, name: 'Renamed' });
  assert.equal(a.external_id, gladys.externalIds('vehicle', VEHICLE.id).device);
});

test('a refresh publishes the states in range', async () => {
  const { gladys, manager, deviceId } = await setup();
  await manager.refresh(deviceId);
  const byId = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id, s.state]),
  );
  assert.equal(byId[`${deviceId}:battery-level`], 80);
  assert.equal(byId[`${deviceId}:range`], 410);
  assert.equal(byId[`${deviceId}:locked`], 1);
  assert.equal(byId[`${deviceId}:charging`], 0);
});

test('the poll honors the configured interval', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const { manager, deviceId } = await setup({ poll_frequency: 300 });
  const device = { external_id: deviceId };
  assert.equal(await manager.poll(device), true);
  t.mock.timers.tick(60_000);
  assert.equal(await manager.poll(device), false, 'one minute later: skipped');
  t.mock.timers.tick(250_000);
  assert.equal(await manager.poll(device), true, 'due again');
});

test('charging transitions fire one trigger each, none on the first read', async () => {
  const { gladys, api, manager, deviceId } = await setup();
  await manager.refresh(deviceId);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first read: no transition');
  api.state.charging = true;
  await manager.refresh(deviceId);
  await manager.refresh(deviceId);
  api.state.charging = false;
  await manager.refresh(deviceId);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    ['charging_started', 'charging_stopped'],
  );
  assert.equal(gladys.fake.sceneEvents[0].data.device, deviceId);
  assert.equal(gladys.fake.sceneEvents[0].data.battery_level, 80);
});

test('a Gladys command on the lock feature locks and unlocks', async () => {
  const { api, manager, deviceId } = await setup();
  const device = { external_id: deviceId };
  const feature = { external_id: `${deviceId}:locked` };
  await manager.setValue(device, feature, 0);
  await manager.setValue(device, feature, 1);
  assert.deepEqual(
    api.calls.filter((c) => c.startsWith('setLocked')),
    ['setLocked:false', 'setLocked:true'],
  );
});

test('a command on a read-only feature is refused', async () => {
  const { manager, deviceId } = await setup();
  await assert.rejects(
    manager.setValue({ external_id: deviceId }, { external_id: `${deviceId}:range` }, 1),
    /not controllable/,
  );
});

test('an unknown vehicle is refused', async () => {
  const { manager } = await setup();
  await assert.rejects(manager.refresh('ext:x:vehicle:other'), /Unknown vehicle/);
});

test('a changed account drops the cached vehicles', async () => {
  const { manager, deviceId, config } = await setup();
  manager.configure({ ...config, password: 'other' });
  assert.equal(manager.deviceOf(deviceId), undefined);
});

test('the cloud client says plainly that the protocol is not implemented', async () => {
  const api = createLucidApi({ email: 'a@b.c', password: 'x', region: 'us' });
  await assert.rejects(api.login(), LucidApiUnavailableError);
});
