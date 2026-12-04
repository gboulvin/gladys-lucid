// -----------------------------------------------------------------------------
// Dashboard widget `vehicle_status`: battery and range of one vehicle (live
// tiles bound to its features), plus charging/lock rows and a refresh button.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { FEATURE } from './devices/vehicle.js';

const logger = createLogger({ name: 'widgets' });

export const VEHICLE_STATUS_WIDGET = 'vehicle_status';
const ACTIONS = { REFRESH: 'refresh' };

const T = {
  chooseVehicle: {
    en: 'Choose a vehicle in the widget settings.',
    fr: 'Choisissez un véhicule dans les réglages du widget.',
    de: 'Wählen Sie ein Fahrzeug in den Widget-Einstellungen.',
    es: 'Elija un vehículo en los ajustes del widget.',
  },
  battery: { en: 'Battery', fr: 'Batterie', de: 'Batterie', es: 'Batería' },
  range: { en: 'Range', fr: 'Autonomie', de: 'Reichweite', es: 'Autonomía' },
  charging: { en: 'Charging', fr: 'Charge', de: 'Laden', es: 'Carga' },
  doors: { en: 'Doors', fr: 'Portes', de: 'Türen', es: 'Puertas' },
  yes: { en: 'In progress', fr: 'En cours', de: 'Läuft', es: 'En curso' },
  no: { en: 'Stopped', fr: 'Arrêtée', de: 'Gestoppt', es: 'Detenida' },
  locked: { en: 'Locked', fr: 'Verrouillées', de: 'Verriegelt', es: 'Bloqueadas' },
  unlocked: { en: 'Unlocked', fr: 'Déverrouillées', de: 'Entriegelt', es: 'Desbloqueadas' },
  unknown: { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' },
  refresh: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
  refreshed: {
    en: 'Vehicle refreshed.',
    fr: 'Véhicule rafraîchi.',
    de: 'Fahrzeug aktualisiert.',
    es: 'Vehículo actualizado.',
  },
};

function statusItems(state) {
  if (!state) {
    return [
      { label: T.charging, icon: 'zap', value: T.unknown, color: WIDGET_COLORS.NEUTRAL },
      { label: T.doors, icon: 'lock', value: T.unknown, color: WIDGET_COLORS.NEUTRAL },
    ];
  }
  return [
    {
      label: T.charging,
      icon: 'zap',
      value: state.charging ? T.yes : T.no,
      color: state.charging ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.NEUTRAL,
    },
    {
      label: T.doors,
      icon: 'lock',
      value: state.locked ? T.locked : T.unlocked,
      color: state.locked ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
    },
  ];
}

export const WIDGETS = {
  [VEHICLE_STATUS_WIDGET]: {
    async get(manager, { settings }) {
      logger.debug(`onWidgetGet <- ${VEHICLE_STATUS_WIDGET}`);
      const device = settings?.device ? manager.deviceOf(settings.device) : undefined;
      if (!device) {
        return { ttl_seconds: 60, components: [{ type: 'text', text: T.chooseVehicle }] };
      }
      const feature = (key) =>
        device.features.find((f) => f.external_id === `${device.external_id}:${key}`);
      return {
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: T.battery,
            icon: 'battery',
            device_feature: feature(FEATURE.BATTERY).external_id,
          },
          {
            type: 'value',
            label: T.range,
            icon: 'map-pin',
            device_feature: feature(FEATURE.RANGE).external_id,
          },
          { type: 'status', items: statusItems(manager.lastState(device.external_id)) },
          {
            type: 'button',
            label: T.refresh,
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH, params: { device: device.external_id } },
          },
        ],
      };
    },

    async action(manager, { actionKey, params }) {
      logger.info(`onWidgetAction <- ${VEHICLE_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await manager.refresh(params.device);
        return T.refreshed;
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
