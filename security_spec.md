# SJAS Hospital CMS — Security Specification

## 1. Data Invariants & Access Boundaries
- **Default Deny**: All Firestore paths deny read and write unless explicitly matched and verified.
- **Role Hierarchy (RBAC)**:
  - `super_admin`: Bootstrapped exclusively via verified email `r66428342@gmail.com` (`email_verified == true`) OR an active `/adminUsers/{uid}` document with `role == 'super_admin'`.
  - `content_manager`: Active `/adminUsers/{uid}` with `role == 'content_manager'`. Can manage `siteConfig` (except `general` security), `pages`, `doctors`, `departments`, `services`, `gallery`, `blogs`, and `media`. Cannot read/write `appointments`, `enquiries`, `adminUsers`, or `backups`.
  - `appointment_manager`: Active `/adminUsers/{uid}` with `role == 'appointment_manager'`. Can manage `appointments` and `enquiries`, and read dashboard counts. Cannot modify CMS content, design settings, or admin accounts.
- **Public Content Exposure**: Public visitors may read only published/visible records (`pages` where `published == true`, `doctors` where `published == true`, `departments` where `visible == true`, `services` where `enabled == true`, `gallery` where `published == true`, `blogs` where `status == 'published'`, and `siteConfig`).
- **PII Isolation**: `appointments`, `enquiries`, `adminUsers`, `auditLogs`, and `backups` are never publicly readable.
- **Appointment Honesty**: Public visitors can create an `appointments` document ONLY with `status == 'pending'`. Only authorized admins can confirm, reschedule, reject, or cancel appointments.
- **Audit Log Immutability**: Once written, `auditLogs` cannot be updated or deleted by any client.
- **Timestamps**: Write timestamps (`createdAt`, `updatedAt`) are verified against `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated read of `/appointments`**: Anonymous client calls `getDocs(collection(db, 'appointments'))` -> DENIED.
2. **Unauthenticated read of `/enquiries`**: Anonymous client reads patient enquiry phone/email -> DENIED.
3. **Spoofed appointment status on create**: Public user submits `{ patientName: "Test", mobile: "9876543210", departmentName: "Cardiology", preferredDate: "2026-12-30", status: "confirmed", createdAt: serverTimestamp() }` -> DENIED.
4. **Ghost field injection on appointment create**: Public user adds `isVerified: true` or `adminOverride: true` -> DENIED.
5. **Email spoofing for Super Admin**: User has `email: "r66428342@gmail.com"` with `email_verified: false` -> DENIED.
6. **Self-assigned role escalation**: Signed-in non-admin writes `/adminUsers/{ownUid}` with `{ role: "super_admin", active: true }` -> DENIED.
7. **Content Manager deleting appointment**: User with `role: "content_manager"` calls `deleteDoc(doc(db, 'appointments', 'a1'))` -> DENIED.
8. **Appointment Manager editing homepage hero**: User with `role: "appointment_manager"` writes `/siteConfig/hero` -> DENIED.
9. **ID poisoning attack**: Writing `/doctors/` with a 1500-char or invalid symbol ID (`../hack`) -> DENIED.
10. **Visitor counter manipulation**: Public client updates `/siteStats/2026-12-26` from `views: 10` to `views: 999999` -> DENIED.
11. **Draft leak query**: Public client queries `/blogs` without `where('status', '==', 'published')` -> DENIED.
12. **Audit log tampering**: Any admin attempts `updateDoc` or `deleteDoc` on `/auditLogs/{id}` -> DENIED.
