# StudyLock Security Specification & Threat Model (Phase 0)

## 1. Data Invariants

1. **Identity & Ownership Invariant**: A `/users/{userId}` document can only be created or updated by the authenticated user whose `request.auth.uid` equals both `{userId}` and `data.uid`, with a verified email (`request.auth.token.email_verified == true`), or by a verified administrator (`isAdmin()`).
2. **Anti-Privilege Escalation Invariant**: Self-registering users on `/users/{userId}` MUST only be created with `role == 'student'` and `subscriptionTier == 'free'` (or omitted) and cannot mutate `role` or `subscriptionTier` during updates unless the caller is a verified administrator (`isAdmin()`).
3. **Immutable Audit Timestamps**: `createdAt` MUST equal `request.time` on document creation and MUST remain immutable (`incoming().createdAt == existing().createdAt`) on all updates. `updatedAt` MUST equal `request.time` on both create and update.
4. **PII Isolation & Query Enforcement**: `/users/{userId}` and `/subscriptions/{orderId}` contain client PII (`email`, `clientName`, `country`). `get` and `list` operations strictly restrict access so regular users can only read their own records, while only verified admins (`isAdmin()` for `benhlemhayise29@gmail.com`) can list all accounts, orders, or inquiries.
5. **Payment Status & Terminal State Locking**: Clients creating `/subscriptions/{orderId}` can only create `'free_active'` (`planId == 'free'`, `amount == 0`) or `'awaiting_payment'` without `gatewayProvider`. Paystack checkouts, verification, `/paystack_transactions/{reference}`, `/paystack_webhook_events/{eventId}`, and paid subscription activations (`subscriptionTier`, `subscriptionExpiresAt`) are written exclusively by the trusted Express backend via Firebase Admin SDK. Only manual non-Paystack orders may be manually marked `'paid'` by a verified admin (`isAdmin()`).
6. **Path ID Hardening**: All document IDs (`userId`, `activityId`, `orderId`, `inquiryId`, `reference`, `eventId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.

---

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Adversarial Payload | Expected Result |
|---|---------------|-------------|---------------------|-----------------|
| 1 | **Identity Spoofing** | `/users/victim_uid` | Authenticated as `attacker_uid`, create `{ "uid": "victim_uid", ... }` | `PERMISSION_DENIED` |
| 2 | **UID Mismatch in Body** | `/users/attacker_uid` | Authenticated as `attacker_uid`, `{ "uid": "other_uid", ... }` | `PERMISSION_DENIED` |
| 3 | **Self-Assigned Admin Role** | `/users/attacker_uid` | Create `/users/attacker_uid` with `{ "role": "admin", ... }` | `PERMISSION_DENIED` |
| 4 | **Role / Tier Escalation Update** | `/users/attacker_uid` | Update existing user profile adding `"role": "admin"` or `"subscriptionTier": "ultimate"` | `PERMISSION_DENIED` |
| 5 | **Ghost Field Injection** | `/users/attacker_uid` | Create `/users/attacker_uid` with extra undeclared field `"bypassBilling": true` | `PERMISSION_DENIED` |
| 6 | **Email Spoofing (Unverified Email)** | `/users` (`list`) | Token has `email: "benhlemhayise29@gmail.com"` but `email_verified: false` | `PERMISSION_DENIED` |
| 7 | **PII Blanket Read / Scraping** | `/subscriptions` (`list`) | Non-admin authenticated user runs `getDocs(collection(db, 'subscriptions'))` | `PERMISSION_DENIED` |
| 8 | **Cross-User Order Get** | `/subscriptions/victim_order` | Non-admin fetches another user's subscription order | `PERMISSION_DENIED` |
| 9 | **Self-Marking Order Paid** | `/subscriptions/attacker_order` | Non-admin creates or updates subscription order with `paymentStatus: 'paid'` | `PERMISSION_DENIED` |
| 10 | **Unbounded Array Attack** | `/users/attacker_uid` | Update `enrolledSubjectIds` with 50 elements (`max 15`) | `PERMISSION_DENIED` |
| 11 | **Backdated / Forged Timestamp** | `/subscriptions/attacker_order` | Create with `"createdAt": "2020-01-01T00:00:00Z"` instead of `request.time` | `PERMISSION_DENIED` |
| 12 | **Path Poisoning & Inquiry Scraping** | `/inquiries` (`list`) or invalid ID | Non-admin tries to list `/inquiries` or write `orderId` with invalid characters | `PERMISSION_DENIED` |
