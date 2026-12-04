// -----------------------------------------------------------------------------
// Vehicle registry: the link between the Lucid cloud client (src/lucid-api.js)
// and Gladys (devices, states, scene triggers). One instance lives in index.js;
// scenes, widgets and the manifest actions go through it too.
// -----------------------------------------------------------------------------

import { createLogger, DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createLucidApi } from '../lucid-api.js';
import {
  CHARGING_STARTED_TRIGGER,
  CHARGING_STOPPED_TRIGGER,
  DEVICE_TYPE,
  FEATURE,
  buildVehicleDevice,
  vehicleStates,
} from './vehicle.js';

const logger = createLogger({ name: 'vehicles' });

// Every scene trigger the code fires: each must be declared in the manifest.
export const SCENE_TRIGGER_KEYS = [CHARGING_STARTED_TRIGGER, CHARGING_STOPPED_TRIGGER];

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;
const HEARTBEAT_MS = 30 * 60 * 1000;

export function createVehicleManager(gladys, createApi = createLucidApi) {
  let config = null;
  let api = null;
  const vehicles = new Map(); // vehicle id -> { id, name, model }
  const states = new Map(); // vehicle id -> last VehicleState
  const lastReads = new Map(); // vehicle id -> timestamp of the last read

  const accountKey = (cfg) => `${cfg.email}\n${cfg.password}\n${cfg.region}`;

  function idOfDevice(deviceExternalId) {
    for (const id of vehicles.keys()) {
      if (gladys.externalIds(DEVICE_TYPE, id).device === deviceExternalId) {
        return id;
      }
    }
    return undefined;
  }

  function requireVehicleId(deviceExternalId) {
    const id = idOfDevice(deviceExternalId);
    if (id === undefined) {
      throw new Error(`Unknown vehicle: ${deviceExternalId}`);
    }
    return id;
  }

  async function loadVehicles() {
    if (!api) {
      throw new Error('Lucid account not configured');
    }
    await api.login();
    const list = await api.getVehicles();
    vehicles.clear();
    for (const vehicle of list) {
      vehicles.set(vehicle.id, vehicle);
    }
    return list;
  }

  async function fireChargingTriggers(vehicleId, before, after) {
    if (!before || before.charging === after.charging) {
      return;
    }
    const key = after.charging ? CHARGING_STARTED_TRIGGER : CHARGING_STOPPED_TRIGGER;
    // One event per TRANSITION, never one per poll (300 events/min limit).
    await gladys.publishSceneEvent(key, {
      device: gladys.externalIds(DEVICE_TYPE, vehicleId).device,
      battery_level: Math.round(after.batteryLevel),
    });
  }

  const manager = {
    /** Apply a (new) config; a changed account drops the cached vehicles. */
    configure(newConfig) {
      const changed = !config || accountKey(config) !== accountKey(newConfig);
      config = newConfig;
      if (changed) {
        api = newConfig.email && newConfig.password ? createApi(newConfig) : null;
        vehicles.clear();
        states.clear();
        lastReads.clear();
      }
    },

    /** Sign in and list the vehicles (the connection test). */
    async connect() {
      return loadVehicles();
    },

    /** Discovery payload: one device per vehicle. */
    async discover() {
      const list = await loadVehicles();
      return list.map((vehicle) => buildVehicleDevice(gladys, vehicle));
    },

    deviceOf(deviceExternalId) {
      const id = idOfDevice(deviceExternalId);
      return id === undefined ? undefined : buildVehicleDevice(gladys, vehicles.get(id));
    },

    lastState(deviceExternalId) {
      const id = idOfDevice(deviceExternalId);
      return id === undefined ? undefined : states.get(id);
    },

    /** Read a vehicle, publish what changed, fire the scene triggers. */
    async refresh(deviceExternalId) {
      const id = requireVehicleId(deviceExternalId);
      const before = states.get(id);
      const after = await api.getVehicleState(id);
      states.set(id, after);
      lastReads.set(id, Date.now());
      await gladys.publishChangedStates(vehicleStates(gladys, id, after), {
        heartbeat: HEARTBEAT_MS,
      });
      await fireChargingTriggers(id, before, after);
      return after;
    },

    /**
     * Gladys polls once a minute; the user's interval is applied by skipping
     * the polls in between. Resolves true when the vehicle was read.
     */
    async poll(device) {
      if (idOfDevice(device.external_id) === undefined) {
        await loadVehicles().catch((e) => logger.error('Vehicle listing failed', e));
      }
      const id = idOfDevice(device.external_id);
      if (id === undefined) {
        return false;
      }
      const lastRead = lastReads.get(id);
      if (
        lastRead !== undefined &&
        Date.now() - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
      ) {
        return false;
      }
      await manager.refresh(device.external_id);
      return true;
    },

    /** Lock or unlock, then publish the state the vehicle reports. */
    async setLocked(deviceExternalId, locked) {
      const id = requireVehicleId(deviceExternalId);
      await api.setLocked(id, locked);
      return manager.refresh(deviceExternalId);
    },

    /** Handler of a Gladys command on a feature of a vehicle. */
    async setValue(device, feature, value) {
      if (feature.external_id !== `${device.external_id}:${FEATURE.LOCKED}`) {
        throw new Error(`Feature not controllable: ${feature.external_id}`);
      }
      await manager.setLocked(device.external_id, value === 1);
    },
  };
  return manager;
}
