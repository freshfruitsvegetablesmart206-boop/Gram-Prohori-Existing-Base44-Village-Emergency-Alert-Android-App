# Gram Prohori (গ্রাম প্রহরী) — Security Specification

## 1. Data Invariants
1. **Strict Phone Number Isolation (PII)**: Ordinary members can NEVER read another member's `/members/{uid}/private/contact` document. Only the owning member (`request.auth.uid == uid`) and the single verified Super Admin (`freshfruitsvegetablesmart206@gmail.com` with `email_verified == true`) can read or write private phone records.
2. **Single Super Admin Governance**: Ordinary users cannot create or escalate their `role` to `"super_admin"`, nor modify their own `status` to `"active"` if suspended. Only the bootstrapped Super Admin can manage, suspend, or delete other member accounts.
3. **Zero-Text Emergency Reporting**: `/alerts/{alertId}` enforces `hasOnly(...)` on keys and `type in ['THEFT_ROBBERY', 'FIRE', 'MEDICAL_OTHER']`, rejecting any payload containing free-text fields (`message`, `description`, `note`, `text`).
4. **Immutable Audit Fields & Server Timestamps**: `createdAt`, `reporterUid`, `id`, and `type` cannot be altered after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Terminal State Locking**: Once an alert reaches `status == 'resolved'`, non-admin users cannot reopen or mutate it.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Privilege Escalation on Signup**: Member creates `/members/{uid}` with `role: "super_admin"`. -> `PERMISSION_DENIED`
2. **Self-Unban**: Suspended member updates `/members/{uid}` changing `status` from `"suspended"` to `"active"`. -> `PERMISSION_DENIED`
3. **PII Phone Snooping (Get)**: Ordinary member A reads `/members/{memberB}/private/contact`. -> `PERMISSION_DENIED`
4. **PII Phone Snooping (List)**: Ordinary member A lists `/members/{memberB}/private`. -> `PERMISSION_DENIED`
5. **Unauthenticated Alert Read**: Unauthenticated client reads `/alerts/{alertId}`. -> `PERMISSION_DENIED`
6. **Spoofed Reporter UID**: Member A creates `/alerts/{id}` with `reporterUid: memberB`. -> `PERMISSION_DENIED`
7. **Free-Text Injection in Emergency Report**: Member creates `/alerts/{id}` with extra field `description: "Help"`. -> `PERMISSION_DENIED`
8. **Invalid Emergency Category**: Member creates `/alerts/{id}` with `type: "CUSTOM_TEXT"`. -> `PERMISSION_DENIED`
9. **Suspended Member Alert Spam**: Suspended member creates `/alerts/{id}`. -> `PERMISSION_DENIED`
10. **Client-Forged Timestamp**: Member creates `/alerts/{id}` with `createdAt` set to a past client timestamp. -> `PERMISSION_DENIED`
11. **Reopening Resolved Alert**: Ordinary member updates a `'resolved'` alert back to `'active'`. -> `PERMISSION_DENIED`
12. **Ghost Field / Value Poisoning**: Member sends `phone: "not-a-phone"` or injects `isVerified: true` into `/members/{uid}`. -> `PERMISSION_DENIED`
