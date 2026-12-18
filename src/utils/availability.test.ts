import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PIN,
  DEFAULT_STATUS,
  STATUS_COPY,
  hashPin,
  isValidAvailabilityState,
  isValidPinFormat,
  isValidPinHash,
  loadLocalPinHash,
  loadLocalStatus,
  sanitizePinInput,
  saveLocalPinHash,
  saveLocalStatus,
  verifyPinAgainstHash,
  type StorageLike,
} from './availability';

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>();
  return {
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

test('validates availability states strictly', () => {
  assert.equal(isValidAvailabilityState('available'), true);
  assert.equal(isValidAvailabilityState('vacation'), true);
  assert.equal(isValidAvailabilityState('offline'), false);
  assert.equal(isValidAvailabilityState(null), false);
});

test('exposes exact Italian client status copy', () => {
  assert.equal(STATUS_COPY.available.headline, 'Disponibile a lavoro');
  assert.equal(STATUS_COPY.vacation.headline, 'Indisponibile cause vacanze');
});

test('validates and sanitizes 4-digit PIN strings', () => {
  assert.equal(isValidPinFormat('1234'), true);
  assert.equal(isValidPinFormat('0000'), true);
  assert.equal(isValidPinFormat('123'), false);
  assert.equal(isValidPinFormat('12345'), false);
  assert.equal(isValidPinFormat('12a4'), false);
  assert.equal(sanitizePinInput('a1b2c3d4e5'), '1234');
});

test('hashes and verifies 4-digit PINs deterministically', async () => {
  const defaultHash = await hashPin(DEFAULT_PIN);
  assert.equal(isValidPinHash(defaultHash), true);
  assert.equal(await verifyPinAgainstHash('2007', defaultHash), true);
  assert.equal(await verifyPinAgainstHash('0000', defaultHash), false);
  assert.equal(await verifyPinAgainstHash('12', defaultHash), false);

  await assert.rejects(() => hashPin('abcd'));
});

test('persists and loads status from localStorage fallback safely', () => {
  const storage = createMemoryStorage();
  assert.equal(loadLocalStatus(storage), DEFAULT_STATUS);

  saveLocalStatus('vacation', storage);
  assert.equal(loadLocalStatus(storage), 'vacation');

  saveLocalStatus('available', storage);
  assert.equal(loadLocalStatus(storage), 'available');

  storage.setItem('luancer_availability_status', 'invalid_value');
  assert.equal(loadLocalStatus(storage), DEFAULT_STATUS);
});

test('persists and loads custom PIN hash from localStorage fallback', async () => {
  const storage = createMemoryStorage();
  const initialHash = await loadLocalPinHash(storage);
  assert.equal(await verifyPinAgainstHash(DEFAULT_PIN, initialHash), true);

  const customHash = await hashPin('5678');
  saveLocalPinHash(customHash, storage);

  const reloadedHash = await loadLocalPinHash(storage);
  assert.equal(reloadedHash, customHash);
  assert.equal(await verifyPinAgainstHash('5678', reloadedHash), true);
  assert.equal(await verifyPinAgainstHash('2007', reloadedHash), false);
});
