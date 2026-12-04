// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. Throwing fails THIS action only; the scene continues. Never fire a
// scene event as a consequence of an action (loop risk): the charging
// triggers only come from the polling in src/devices/index.js.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async refresh_vehicle(manager, { fields }) {
    logger.info(`Scene action refresh_vehicle <- ${fields.device}`);
    const state = await manager.refresh(fields.device);
    return { battery_level: Math.round(state.batteryLevel), charging: state.charging };
  },

  async lock_vehicle(manager, { fields }) {
    logger.info(`Scene action lock_vehicle <- ${fields.device}`);
    const state = await manager.setLocked(fields.device, true);
    return { locked: state.locked };
  },
};
