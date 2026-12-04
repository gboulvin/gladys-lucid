import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { VEHICLE_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { buildVehicleDevice } from '../src/devices/vehicle.js';
import { VEHICLE, setup } from './helpers.js';

const widget = WIDGETS[VEHICLE_STATUS_WIDGET];

test('the content is rendered exactly as sent, before and after a read', async () => {
  const { manager, deviceId } = await setup();
  const get = () => widget.get(manager, { settings: { device: deviceId } });
  assert.deepEqual(validateWidgetContent(await get()), []);
  await manager.refresh(deviceId);
  assert.deepEqual(validateWidgetContent(await get()), []);
});

test('without a chosen vehicle the widget asks to pick one', async () => {
  const { manager } = await setup();
  const content = await widget.get(manager, { settings: {} });
  assert.deepEqual(validateWidgetContent(content), []);
  assert.equal(content.components[0].type, 'text');
});

test('the live tiles reference features the integration publishes', async () => {
  const { gladys, manager, deviceId } = await setup();
  const ids = new Set(buildVehicleDevice(gladys, VEHICLE).features.map((f) => f.external_id));
  const tiles = (await widget.get(manager, { settings: { device: deviceId } })).components.filter(
    (c) => c.device_feature,
  );
  assert.equal(tiles.length, 2);
  for (const tile of tiles) assert.ok(ids.has(tile.device_feature));
});

test('the refresh button reads the vehicle and answers a short toast', async () => {
  const { manager, api, deviceId } = await setup();
  api.state.batteryLevel = 50;
  const content = await widget.get(manager, { settings: { device: deviceId } });
  const { action } = content.components.find((c) => c.type === 'button');
  const toast = await widget.action(manager, { actionKey: action.key, params: action.params });
  assert.ok(toast.en && toast.en.length <= 200);
  assert.equal(manager.lastState(deviceId).batteryLevel, 50);
});

test('an unknown widget action fails', async () => {
  const { manager } = await setup();
  await assert.rejects(
    widget.action(manager, { actionKey: 'x', params: {} }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
