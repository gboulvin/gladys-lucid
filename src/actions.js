// -----------------------------------------------------------------------------
// Manifest actions (buttons of the Configuration screen).
// -----------------------------------------------------------------------------

import { hasCredentials } from './config.js';

const T = {
  noAccount: {
    en: 'Enter your email and password first, then save.',
    fr: 'Renseignez d’abord votre email et votre mot de passe, puis enregistrez.',
    de: 'Geben Sie zuerst E-Mail und Passwort ein und speichern Sie.',
    es: 'Introduzca primero su correo y contraseña, y guarde.',
  },
  none: {
    en: 'Signed in, but no vehicle is linked to this account.',
    fr: 'Connecté, mais aucun véhicule n’est lié à ce compte.',
    de: 'Angemeldet, aber diesem Konto ist kein Fahrzeug zugeordnet.',
    es: 'Conectado, pero ningún vehículo está vinculado a esta cuenta.',
  },
};

const found = (count) => ({
  en: `Signed in: ${count} vehicle(s) found.`,
  fr: `Connecté : ${count} véhicule(s) trouvé(s).`,
  de: `Angemeldet: ${count} Fahrzeug(e) gefunden.`,
  es: `Conectado: ${count} vehículo(s) encontrado(s).`,
});

/** Handler of the `test_connection` action: sign in and count the vehicles. */
export async function testConnection(manager, config) {
  if (!hasCredentials(config)) {
    return T.noAccount;
  }
  const vehicles = await manager.connect();
  return vehicles.length === 0 ? T.none : found(vehicles.length);
}
