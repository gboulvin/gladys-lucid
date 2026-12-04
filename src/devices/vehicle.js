// -----------------------------------------------------------------------------
// Device type: LUCID VEHICLE (Air, Gravity). One Gladys device per vehicle,
// keyed by the vehicle id the Lucid cloud gives (never its name).
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES as CATEGORY,
  DEVICE_FEATURE_TYPES as TYPE,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'vehicle';

// Feature keys are forever (Gladys keys the history on them).
export const FEATURE = {
  BATTERY: 'battery-level',
  RANGE: 'range',
  CHARGING: 'charging',
  PLUGGED: 'plugged',
  LOCKED: 'locked',
  ODOMETER: 'odometer',
};

// Scene trigger keys, as declared in the manifest.
export const CHARGING_STARTED_TRIGGER = 'charging_started';
export const CHARGING_STOPPED_TRIGGER = 'charging_stopped';

const base = { keep_history: true };

export function buildVehicleDevice(gladys, vehicle) {
  const ids = gladys.externalIds(DEVICE_TYPE, vehicle.id);
  const readOnly = { read_only: true, has_feedback: false, ...base };
  return {
    name: vehicle.name || `Lucid ${vehicle.model ?? ''}`.trim(),
    external_id: ids.device,
    // Polled every minute; the config interval is applied on top of it.
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Battery level',
        external_id: ids.feature(FEATURE.BATTERY),
        category: CATEGORY.ELECTRICAL_VEHICLE_BATTERY,
        type: TYPE.ELECTRICAL_VEHICLE_BATTERY.BATTERY_LEVEL,
        unit: DEVICE_FEATURE_UNITS.PERCENT,
        min: 0,
        max: 100,
        ...readOnly,
      },
      {
        name: 'Estimated range',
        external_id: ids.feature(FEATURE.RANGE),
        category: CATEGORY.ELECTRICAL_VEHICLE_BATTERY,
        type: TYPE.ELECTRICAL_VEHICLE_BATTERY.BATTERY_RANGE_ESTIMATE,
        unit: DEVICE_FEATURE_UNITS.KM,
        min: 0,
        max: 1500,
        ...readOnly,
      },
      {
        name: 'Charging',
        external_id: ids.feature(FEATURE.CHARGING),
        category: CATEGORY.ELECTRICAL_VEHICLE_CHARGE,
        type: TYPE.ELECTRICAL_VEHICLE_CHARGE.CHARGE_ON,
        min: 0,
        max: 1,
        ...readOnly,
      },
      {
        name: 'Plugged in',
        external_id: ids.feature(FEATURE.PLUGGED),
        category: CATEGORY.ELECTRICAL_VEHICLE_CHARGE,
        type: TYPE.ELECTRICAL_VEHICLE_CHARGE.PLUGGED,
        min: 0,
        max: 1,
        ...readOnly,
      },
      {
        name: 'Locked',
        external_id: ids.feature(FEATURE.LOCKED),
        category: CATEGORY.ELECTRICAL_VEHICLE_COMMAND,
        type: TYPE.ELECTRICAL_VEHICLE_COMMAND.LOCK,
        min: 0,
        max: 1,
        read_only: false,
        has_feedback: true,
        ...base,
      },
      {
        name: 'Odometer',
        external_id: ids.feature(FEATURE.ODOMETER),
        category: CATEGORY.ELECTRICAL_VEHICLE_STATE,
        type: TYPE.ELECTRICAL_VEHICLE_STATE.ODOMETER,
        unit: DEVICE_FEATURE_UNITS.KM,
        min: 0,
        max: 2000000,
        ...readOnly,
      },
    ],
  };
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** The states to publish for a vehicle, from a VehicleState. */
export function vehicleStates(gladys, vehicleId, state) {
  const ids = gladys.externalIds(DEVICE_TYPE, vehicleId);
  const entry = (key, value) => ({
    device_feature_external_id: ids.feature(key),
    state: value,
  });
  return [
    entry(FEATURE.BATTERY, clamp(Math.round(state.batteryLevel), 0, 100)),
    entry(FEATURE.RANGE, clamp(Math.round(state.rangeKm), 0, 1500)),
    entry(FEATURE.CHARGING, state.charging ? 1 : 0),
    entry(FEATURE.PLUGGED, state.plugged ? 1 : 0),
    entry(FEATURE.LOCKED, state.locked ? 1 : 0),
    entry(FEATURE.ODOMETER, clamp(Math.round(state.odometerKm), 0, 2000000)),
  ];
}
