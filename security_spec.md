# Security Specification: Luancer & Co. Availability Status

## 1. Data Invariants
1. `/availability/current` contains **zero PII** and can only hold `state` (`"available"` or `"vacation"`) and server-verified `updatedAt` (`request.time`).
2. Only a verified administrator (`email_verified == true` and bootstrapped admin email `lucquixada@gmail.com` or an entry in `/admins/{uid}`) may create or update `/availability/current` or read/write `/admin_config/settings`.
3. `/admin_config/settings` stores only a 64-character lowercase hex SHA-256 `pinHash` and server-verified `updatedAt` (`request.time`). Plaintext PINs are never persisted to Firestore.
4. No collection supports `list` queries or client-supplied `delete` operations.
5. Document IDs are strictly bounded (`isValidId`) and restricted to exact singleton IDs (`'current'`, `'settings'`, `'connection'`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Denied)
1. Unauthenticated write to `/availability/current`: `{ "state": "vacation", "updatedAt": "<server>" }` -> `PERMISSION_DENIED`
2. Unverified-email user write to `/availability/current`: `email_verified: false` -> `PERMISSION_DENIED`
3. Non-admin verified user write to `/availability/current`: `email: "attacker@example.com"` -> `PERMISSION_DENIED`
4. Shadow field injection on `/availability/current`: `{ "state": "available", "updatedAt": "<server>", "isAdmin": true }` -> `PERMISSION_DENIED`
5. Invalid enum value on `/availability/current`: `{ "state": "closed_forever", "updatedAt": "<server>" }` -> `PERMISSION_DENIED`
6. Forged client timestamp on `/availability/current`: `{ "state": "vacation", "updatedAt": "2020-01-01T00:00:00Z" }` -> `PERMISSION_DENIED`
7. Arbitrary document ID creation `/availability/hacked_doc`: -> `PERMISSION_DENIED`
8. Unauthenticated `get` on `/admin_config/settings`: -> `PERMISSION_DENIED`
9. Non-admin `get` on `/admin_config/settings`: -> `PERMISSION_DENIED`
10. Plaintext/short `pinHash` write to `/admin_config/settings`: `{ "pinHash": "1234", "updatedAt": "<server>" }` -> `PERMISSION_DENIED`
11. Collection `list` scraping on `/availability` or `/admin_config`: -> `PERMISSION_DENIED`
12. Delete attempt on `/availability/current` or `/admin_config/settings`: -> `PERMISSION_DENIED`
