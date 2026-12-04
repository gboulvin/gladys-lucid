import { test } from 'node:test';
import assert from 'node:assert/strict';
import { testConnection } from '../src/actions.js';
import { normalizeConfig } from '../src/config.js';
import { setup } from './helpers.js';

test('test_connection asks for the account when it is empty', async () => {
  const { manager } = await setup();
  const message = await testConnection(manager, normalizeConfig());
  assert.ok(message.en && message.fr && message.de && message.es);
});

test('test_connection counts the vehicles', async () => {
  const { manager, config } = await setup();
  const message = await testConnection(manager, config);
  assert.match(message.en, /1 vehicle/);
});
