# StudyLock Security Specification & Threat Model (Phase 0)

## 1. Data Invariants

1. **Identity & Ownership Invariant**: A `/users/{userId}` document can only be created or updated by the authenticated user whose `request.auth.uid` equals both `{userId}` and `data.uid`, with a verified email (`request.auth.token.email_verified == true`), or by a verified administrator (`isAdmin()`).
2. **Anti-Privilege Escalation Invariant**: Self-registering users on `/users/{userId}` MUST only be created with `role == 'student'` and cannot mutate `role` during updates unless the caller is a verified administrator (`isAdmin()`).
3. **Immutable Audit Timestamps**: `createdAt` MUST equal `request.time` on document creation and MUST remain immutable (`incoming().createdAt == existing().createdAt`) on all updates. `updatedAt` MUST equal `request.time` on both create and update.
4. **PII Isolation & Query Enforcement**: `/users/{userId}` documents contain user email addresses and academic metadata. `get` and `list` operations MUST strictly restrict access so regular users can only read their own document (`resource.data.uid == request.auth.uid`), while only verified admins (`isAdmin()`) can list all registered accounts for the Google Cloud User Directory.
5. **Relational Subcollection Gate**: `/users/{userId}/activity/{activityId}` requires the parent `/users/{userId}` document to exist (`exists(...)`), enforces `data.uid == userId == request.auth.uid`, and rejects unbounded arrays or oversized strings.
6. **Path ID Hardening**: All document IDs (`userId`, `activityId`) must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.

---

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Adversarial Payload | Expected Result |
|---|---------------|-------------|---------------------|-----------------|
| 1 | **Identity Spoofing** | `/users/victim_uid` | Authenticated as `attacker_uid`, `POST` `{ "uid": "victim_uid", "name": "Spoof", "email": "a@b.com", "role": "student" }` | `PERMISSION_DENIED` |
| 2 | **UID Mismatch in Body** | `/users/attacker_uid` | Authenticated as `attacker_uid`, `{ "uid": "other_uid", ... }` | `PERMISSION_DENIED` |
| 3 | **Self-Assigned Admin Role** | `/users/attacker_uid` | Create `/users/attacker_uid` with `{ "uid": "attacker_uid", "role": "admin", ... }` | `PERMISSION_DENIED` |
| 4 | **Role Escalation Update (Shadow Update)** | `/users/attacker_uid` | Update existing user profile adding `"role": "admin"` or `"isAdmin": true` | `PERMISSION_DENIED` |
| 5 | **Ghost Field Injection** | `/users/attacker_uid` | Create `/users/attacker_uid` with extra undeclared field `"bypassBilling": true` | `PERMISSION_DENIED` |
| 6 | **Email Spoofing (Unverified Email)** | `/users/spoof_uid` | Token has `email: "benhlemhayise29@gmail.com"` but `email_verified: false` | `PERMISSION_DENIED` |
| 7 | **PII Blanket Read / Scraping** | `/users` (`list`) | Non-admin authenticated user runs `getDocs(collection(db, 'users'))` without `uid == auth.uid` | `PERMISSION_DENIED` |
| 8 | **Cross-User PII Get** | `/users/victim_uid` (`get`) | Non-admin authenticated user fetches another user's `/users/victim_uid` | `PERMISSION_DENIED` |
| 9 | **Resource Exhaustion (Oversized String)** | `/users/attacker_uid` | Update `name` with a 10,000-character string | `PERMISSION_DENIED` |
| 10 | **Unbounded Array Attack** | `/users/attacker_uid` | Update `enrolledSubjectIds` with 50 elements (`max 15`) or integer elements | `PERMISSION_DENIED` |
| 11 | **Backdated / Forged Timestamp** | `/users/attacker_uid` | Create with `"createdAt": "2020-01-01T00:00:00Z"` instead of `request.time` | `PERMISSION_DENIED` |
| 12 | **Path Poisoning & Orphaned Activity** | `/users/attacker_uid/activity/../../evil` or missing parent | Write activity with invalid ID chars or without existing `/users/{userId}` parent | `PERMISSION_DENIED` |
