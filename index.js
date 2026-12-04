// -----------------------------------------------------------------------------
// Entry point of the Lucid integration: SDK wiring only. The vehicle logic
// lives in src/devices/, the cloud client in src/lucid-api.js.
// Handlers are registered BEFORE connect().
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { hasCredentials, normalizeConfig } from './src/config.js';
import { createVehicleManager } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';
import { testConnection } from './src/actions.js';

const gladys = new GladysIntegration();
const manager = createVehicleManager(gladys);

let config = normalizeConfig();
manager.configure(config);

const MESSAGES = {
  noAccount: {
    en: 'Enter your Lucid account in the configuration.',
    fr: 'Renseignez votre compte Lucid dans la configuration.',
    de: 'Geben Sie Ihr Lucid-Konto in der Konfiguration ein.',
    es: 'Introduzca su cuenta de Lucid en la configuración.',
  },
  failed: {
    en: 'Connection to Lucid failed, check the integration logs.',
    fr: 'La connexion à Lucid a échoué, consultez les logs de l’intégration.',
    de: 'Die Verbindung zu Lucid ist fehlgeschlagen, siehe Logs der Integration.',
    es: 'La conexión con Lucid falló, consulte los registros de la integración.',
  },
};

// Sign in, then report the application-level status shown in Gladys.
async function connectToLucid() {
  if (!hasCredentials(config)) {
    await gladys.setConnectionStatus(false, MESSAGES.noAccount);
    return;
  }
  try {
    await manager.connect();
    await gladys.setConnectionStatus(true);
  } catch (err) {
    // The message never carries the credentials.
    logger.error(`Lucid connection failed: ${err.message}`);
    await gladys.setConnectionStatus(false, MESSAGES.failed);
  }
}

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing the vehicles');
  await gladys.publishDiscoveredDevices(await manager.discover());
});

gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  await manager.setValue(device, feature, value);
});

gladys.onPoll(async (device) => {
  if (await manager.poll(device)) {
    refreshWidgets(gladys);
  }
});

gladys.onAction('test_connection', () => testConnection(manager, config));

for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(key, (fields) => handler(manager, { fields, config }));
}

for (const [key, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(key, (request) => widget.get(manager, { ...request, config }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(key, (actionKey, params, { settings }) =>
      widget.action(manager, { actionKey, params, settings, config }),
    );
  }
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  manager.configure(config);
  await connectToLucid();
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    manager.configure(config);
    await connectToLucid();
    refreshWidgets(gladys);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys.setConnectionStatus(false, MESSAGES.failed).catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Lucid integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
