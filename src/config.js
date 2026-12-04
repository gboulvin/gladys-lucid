// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest `default`s.
// -----------------------------------------------------------------------------

export const REGIONS = ['us', 'eu', 'sa', 'me'];

export const DEFAULT_CONFIG = {
  email: '',
  password: '',
  region: 'us',
  // Seconds between two reads of a vehicle. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see
  // src/devices/index.js).
  poll_frequency: 300,
};

/**
 * Merge the user config with the defaults and force the types.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const region = String(raw.region ?? DEFAULT_CONFIG.region).toLowerCase();
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    email: String(raw.email ?? '').trim(),
    password: String(raw.password ?? ''),
    region: REGIONS.includes(region) ? region : DEFAULT_CONFIG.region,
    poll_frequency: Number.isFinite(frequency) ? frequency : DEFAULT_CONFIG.poll_frequency,
  };
}

/** True when the account fields needed to sign in are filled. */
export function hasCredentials(config) {
  return config.email !== '' && config.password !== '';
}
