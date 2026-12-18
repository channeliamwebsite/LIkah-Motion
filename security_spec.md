# LIKAH Design Studio — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Public Catalog vs. Admin Mutations**: `projects`, `services`, and `mediaAssets` are publicly readable to hydrate the cinematic architectural tour, while `create`, `update`, and `delete` are strictly restricted to verified admins (`isAdmin()`).
2. **PII Isolation on Enquiries**: `enquiries` contain client PII (`name`, `email`, `phone`, `message`). Public visitors may submit (`create`) a new enquiry with `status == 'new'` and `createdAt == request.time`, but **no non-admin** (authenticated or anonymous) may `get`, `list`, `update`, or `delete` enquiries.
3. **Immutable Audit Fields & Server Timestamps**: `createdAt` is strictly equal to `request.time` on create and immutable on update; `updatedAt` equals `request.time` on every admin mutation.
4. **No Self-Assigned Admin Escalation**: `admins/{adminId}` forbids all client writes so no user can escalate privileges.
5. **Path ID & Payload Boundary Hardening**: Every document ID on single-doc operations matches `^[a-zA-Z0-9_\-]+$` (<= 128 chars), and every string field has explicit `.size()` bounds.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Enquiry**: `{ name: "Alice", email: "a@b.com", discipline: "Architecture", status: "new", createdAt: serverTimestamp(), isAdmin: true }` -> Blocked by `keys().hasOnly(...)`.
2. **Client-Spoofed Timestamp on Enquiry**: `{ name: "Alice", email: "a@b.com", discipline: "Architecture", status: "new", createdAt: "2020-01-01" }` -> Blocked by `createdAt == request.time`.
3. **Invalid Initial Status on Enquiry**: `{ name: "Alice", email: "a@b.com", discipline: "Architecture", status: "reviewed", createdAt: serverTimestamp() }` -> Blocked by `status == 'new'`.
4. **PII Scraping List on Enquiries**: Signed-in non-admin calls `getDocs(collection(db, 'enquiries'))` -> Blocked by `allow list: if isAdmin()`.
5. **PII Direct Get on Enquiry**: Signed-in non-admin calls `getDoc(doc(db, 'enquiries', 'enq-1'))` -> Blocked by `allow get: if isAdmin()`.
6. **Non-Admin Project Tampering**: Signed-in non-admin attempts `setDoc(doc(db, 'projects', 'surumi'), ...)` -> Blocked by `isAdmin()`.
7. **Unverified Email Admin Spoofing**: User with admin email but `email_verified: false` attempts write -> Blocked by `request.auth.token.email_verified == true`.
8. **ID Poisoning**: Creating `/enquiries/` with 200-char or `$bad/id` -> Blocked by `isValidId(enquiryId)`.
9. **Oversized Message Payload (Denial of Wallet)**: Submitting 50KB `message` in `enquiries` -> Blocked by `message.size() <= 2000`.
10. **Self-Admin Privilege Escalation**: Signed-in user writes `/admins/{ownUid}` -> Blocked by `allow write: if false`.
11. **Terminal State Mutation on Archived Enquiry**: Modifying an enquiry when `status == 'archived'` without admin override or altering `createdAt` -> Blocked by immutable field check (`incoming().createdAt == existing().createdAt`).
12. **Media Asset Injection with Invalid Transition Status**: Admin or attacker writes `mediaAssets` with `transitionStatus: "hacked"` or missing `altText` -> Blocked by `isValidMediaAsset(incoming())`.
