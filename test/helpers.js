import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { normalizeConfig } from '../src/config.js';
import { createVehicleManager } from '../src/devices/index.js';

export const VEHICLE = { id: 'VIN123', name: 'My Air', model: 'Air' };

export const baseState = {
  batteryLevel: 80.4,
  rangeKm: 410.2,
  charging: false,
  plugged: false,
  locked: true,
  odometerKm: 12345.6,
};

/** A scripted Lucid cloud client: `api.state` is what the vehicle reports. */
export function fakeApi() {
  const api = {
    state: { ...baseState },
    calls: [],
    async login() {
      api.calls.push('login');
    },
    async getVehicles() {
      return [VEHICLE];
    },
    async getVehicleState() {
      return { ...api.state };
    },
    async setLocked(id, locked) {
      api.calls.push(`setLocked:${locked}`);
      api.state.locked = locked;
    },
  };
  return api;
}

export async function setup(configOverrides = {}) {
  const gladys = createFakeGladys();
  const api = fakeApi();
  const config = normalizeConfig({ email: 'a@b.c', password: 'x', ...configOverrides });
  const manager = createVehicleManager(gladys, () => api);
  manager.configure(config);
  await manager.connect();
  return {
    gladys,
    api,
    config,
    manager,
    deviceId: gladys.externalIds('vehicle', VEHICLE.id).device,
  };
}
