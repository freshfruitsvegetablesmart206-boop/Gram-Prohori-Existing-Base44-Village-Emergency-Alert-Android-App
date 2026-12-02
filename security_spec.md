# Gram Prohori (গ্রাম প্রহরী) — Security Specification

## 1. Data Invariants
1. **Strict Phone Number Isolation (PII)**: Ordinary members can NEVER read another member's `/members/{uid}/private/contact` document. Only the owning member (`request.auth.uid == uid`) and the single verified Super Admin (`freshfruitsvegetablesmart206@gmail.com` with `email_verified == true`) can read or write private phone records.
2. **Single Super Admin Governance & Registration Approval**: Ordinary users register strictly with `role: "member"` and `status: "pending"`. They cannot create or escalate their `role` to `"super_admin"`, self-approve to `"active"`, or self-reactivate from `"suspended"`. Only the bootstrapped Super Admin (`freshfruitsvegetablesmart206@gmail.com`) can approve registrations, manage/suspend/delete member accounts, delete alerts, and update `/config/appSettings`.
3. **Zero-Text Emergency Reporting**: `/alerts/{alertId}` enforces `hasOnly(...)` on keys and `type in ['THEFT_ROBBERY', 'FIRE', 'MEDICAL_OTHER']`, rejecting any payload containing free-text fields (`message`, `description`, `note`, `text`). Only active approved members or the Super Admin can create alerts.
4. **Immutable Audit Fields & Server Timestamps**: `createdAt`, `reporterUid`, `id`, and `type` cannot be altered after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Terminal State Locking**: Once an alert reaches `status == 'resolved'`, non-admin users cannot reopen or mutate it.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Privilege Escalation on Signup**: Member creates `/members/{uid}` with `role: "super_admin"`. -> `PERMISSION_DENIED`
2. **Self-Approval / Self-Unban**: Pending or suspended member updates `/members/{uid}` changing `status` to `"active"`. -> `PERMISSION_DENIED`
3. **PII Phone Snooping (Get)**: Ordinary member A reads `/members/{memberB}/private/contact`. -> `PERMISSION_DENIED`
4. **PII Phone Snooping (List)**: Ordinary member A lists `/members/{memberB}/private`. -> `PERMISSION_DENIED`
5. **Unauthenticated Alert Read**: Unauthenticated client reads `/alerts/{alertId}`. -> `PERMISSION_DENIED`
6. **Spoofed Reporter UID**: Member A creates `/alerts/{id}` with `reporterUid: memberB`. -> `PERMISSION_DENIED`
7. **Free-Text Injection in Emergency Report**: Member creates `/alerts/{id}` with extra field `description: "Help"`. -> `PERMISSION_DENIED`
8. **Invalid Emergency Category**: Member creates `/alerts/{id}` with `type: "CUSTOM_TEXT"`. -> `PERMISSION_DENIED`
9. **Pending or Suspended Member Alert Creation**: Unapproved or suspended member creates `/alerts/{id}`. -> `PERMISSION_DENIED`
10. **Client-Forged Timestamp**: Member creates `/alerts/{id}` with `createdAt` set to a past client timestamp. -> `PERMISSION_DENIED`
11. **Non-Admin App Settings Mutation or Alert Deletion**: Ordinary member creates/updates `/config/appSettings` or deletes `/alerts/{alertId}`. -> `PERMISSION_DENIED`
12. **Unverified Admin Email Spoof / Value Poisoning**: Unverified account claiming Super Admin email lists `/members`, or member injects ghost fields. -> `PERMISSION_DENIED`
