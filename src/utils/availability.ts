export type AvailabilityState = 'available' | 'vacation';

export const DEFAULT_PIN = '2007';
export const DEFAULT_STATUS: AvailabilityState = 'available';
export const PIN_REGEX = /^\d{4}$/;
export const SHA256_HEX_REGEX = /^[a-f0-9]{64}$/;

export const STORAGE_KEYS = {
  status: 'luancer_availability_status',
  pinHash: 'luancer_admin_pin_hash',
  updatedAt: 'luancer_availability_updated_at',
} as const;

export const STATUS_COPY: Record<
  AvailabilityState,
  {
    headline: string;
    shortLabel: string;
    ariaDescription: string;
  }
> = {
  available: {
    headline: 'Disponibile a lavoro',
    shortLabel: 'Disponibile a lavoro',
    ariaDescription: 'Stato attuale: Disponibile a lavoro',
  },
  vacation: {
    headline: 'Indisponibile cause vacanze',
    shortLabel: 'Indisponibile cause vacanze',
    ariaDescription: 'Stato attuale: Indisponibile cause vacanze',
  },
};

export function isValidAvailabilityState(value: unknown): value is AvailabilityState {
  return value === 'available' || value === 'vacation';
}

export function isValidPinFormat(pin: string): boolean {
  return PIN_REGEX.test(pin);
}

export function isValidPinHash(hash: unknown): hash is string {
  return typeof hash === 'string' && SHA256_HEX_REGEX.test(hash);
}

export function sanitizePinInput(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 4);
}

/**
 * Computes SHA-256 hex digest using Web Crypto API (supported in modern browsers and Node 20+).
 */
export async function hashPin(pin: string): Promise<string> {
  if (!isValidPinFormat(pin)) {
    throw new Error('PIN must be exactly 4 numeric digits.');
  }
  const encoder = new TextEncoder();
  const data = encoder.encode(`luancer-pin-v1:${pin}`);
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('Web Crypto SubtleCrypto API is unavailable.');
  }
  const digest = await subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyPinAgainstHash(pin: string, expectedHash: string): Promise<boolean> {
  if (!isValidPinFormat(pin) || !isValidPinHash(expectedHash)) {
    return false;
  }
  const candidateHash = await hashPin(pin);
  return candidateHash === expectedHash;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function loadLocalStatus(storage?: StorageLike | null): AvailabilityState {
  if (!storage) return DEFAULT_STATUS;
  try {
    const raw = storage.getItem(STORAGE_KEYS.status);
    return isValidAvailabilityState(raw) ? raw : DEFAULT_STATUS;
  } catch {
    return DEFAULT_STATUS;
  }
}

export function saveLocalStatus(
  state: AvailabilityState,
  storage?: StorageLike | null,
): void {
  if (!storage || !isValidAvailabilityState(state)) return;
  try {
    storage.setItem(STORAGE_KEYS.status, state);
    storage.setItem(STORAGE_KEYS.updatedAt, new Date().toISOString());
  } catch {
    // Ignore quota or private-mode storage errors
  }
}

export async function loadLocalPinHash(storage?: StorageLike | null): Promise<string> {
  if (storage) {
    try {
      const saved = storage.getItem(STORAGE_KEYS.pinHash);
      if (isValidPinHash(saved)) {
        return saved;
      }
    } catch {
      // Fall through to default PIN hash
    }
  }
  return hashPin(DEFAULT_PIN);
}

export function saveLocalPinHash(pinHash: string, storage?: StorageLike | null): void {
  if (!storage || !isValidPinHash(pinHash)) return;
  try {
    storage.setItem(STORAGE_KEYS.pinHash, pinHash);
  } catch {
    // Ignore quota or private-mode storage errors
  }
}
