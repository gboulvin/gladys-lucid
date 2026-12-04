// -----------------------------------------------------------------------------
// Lucid cloud API boundary.
//
// Lucid publishes no API. The mobile app talks gRPC (protobuf over HTTP/2) to
// regional hosts, behind a Gigya login whose id_token lasts 5 minutes; the
// community project `lucidmotors` (Python, used by the Home Assistant
// integration) reverse-engineered it. Neither the protobuf schemas nor a test
// account are available to this repository, so the wire protocol is NOT
// implemented here: inventing endpoints or field numbers would ship code that
// cannot be checked.
//
// Everything else (devices, scenes, widget) depends only on the contract
// below, so the transport can be written without touching the rest:
//
//   api.login()                    -> Promise<void>
//   api.getVehicles()              -> Promise<{ id, name, model? }[]>
//   api.getVehicleState(id)        -> Promise<VehicleState>
//   api.setLocked(id, locked)      -> Promise<void>
//
//   VehicleState = {
//     batteryLevel: number (0-100), rangeKm: number, charging: boolean,
//     plugged: boolean, locked: boolean, odometerKm: number,
//   }
// -----------------------------------------------------------------------------

export class LucidApiUnavailableError extends Error {
  constructor() {
    super('The Lucid cloud protocol (gRPC) is not implemented in this version.');
    this.name = 'LucidApiUnavailableError';
  }
}

/**
 * Create the cloud client for an account.
 * @param {{ email: string, password: string, region: string }} _account
 */
export function createLucidApi(_account) {
  const unavailable = async () => {
    throw new LucidApiUnavailableError();
  };
  return {
    login: unavailable,
    getVehicles: unavailable,
    getVehicleState: unavailable,
    setLocked: unavailable,
  };
}
