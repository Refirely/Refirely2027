# Member access transition

Development only. Do not deploy this branch or run the manual Pages workflow. Customer migration, production backups and production changes require separate approval.

## What members should expect

- Continue with the same Google account, or use the email address and password registered with Firebase. A locally saved User ID or username can look up an email on that device. Sign in with email on a new device.
- The reset link is for Firebase email accounts. A browser-only account cannot be recovered by a Firebase reset. Ask support before making another account. Keep the original browser profile intact and never send a password, browser storage export or sign-in token to support.
- Free personalised dossiers remain available to authenticated members under the existing free configuration. No purchase is required by this change.
- The administrator must sign in with the verified owner email. Sample profiles are display fixtures. Changing a displayed profile or local flag does not grant access.

## Before a production decision

1. Obtain approval for backups. Inventory legacy account categories and duplicate IDs using aggregate counts. Confirm the deployed named database, Auth providers, reset email domain, owner recovery access and rules. Verify backups in an isolated restore exercise.
2. Test restored Firebase profiles with custom IDs, missing or duplicate records, journals, free downloads, checklists, Google sign-in, mail delivery and administrator recovery. Use synthetic or approved anonymised fixtures. Confirm access after switching devices.
3. Existing Firebase users keep their UID. Reconcile a previous custom ID against the signed-in user's own root document. Review conflicting records separately. Never grant a role or transfer a journal based solely on a matching email, browser flag or custom ID.
4. For local-only accounts, prepare a separate opt-in recovery flow before rollout. Require independent ownership confirmation, verified Firebase sign-in and explicit choice of which profile and journals to import. Preview differences, preserve both versions on conflict, record completion by UID, and verify a second run cannot duplicate data. Phase 1B demonstrates this selection and copy process only in the local emulator. A fictional approval stands in for independent proof of ownership. There is no live approval service or production import. Leave unmatched records untouched. Do not copy or import plaintext passwords.
5. Notify users in advance. Rotate any credentials that were ever real and exposed in legacy code. Removing current source values does not erase old commits, deployments, downloads or offline devices. The new code scrubs password fields from a readable member registry when loaded. Blocked browser storage and malformed caches need separate support.
6. The app reads and writes private journals under users/{uid}/journalEntries. It no longer mirrors entries into the shared country-only path. Review existing legacy records and any external consumers before retiring the old path. Existing Firestore rules were not deployed or changed.
7. Approve a small pilot only after recovery, data isolation and free PDF checks pass. Stop for lost access, missing journals, wrong profile, incorrect privileges or unexpected production contact. Keep the last known good release and a tested forward fix. Avoid restoring the old local-password sign-in path. Source rollback cannot recover database records or browser caches.

## Boundaries

The browser still caches profile and journal information. Shared devices require a separate privacy review. The demo project exercises client behaviour and repository rules only. Authorization for new purchases must always use a verified Firebase UID on a trusted server. No payments, billing or entitlement changes are included.

## Phase 1B release blockers

- Review individual document reads for savedAccounts and dossierDownloads. The repository rules permit reads by valid ID without checking ownership. Verify deployed rules separately.
- Check existing ownership on legacy countryJournals updates. Review the automatic replay of cached and sample download records in AppContext before using those records for reporting. Keep purchase authorization separate from download analytics.
- Before activating recovery, design trusted approval issuance, expiry, dispute handling and audit retention. Test repeated attempts, stale approvals, interrupted sessions and recovery across devices. The local prototype copies only selected empty profile fields and missing journals. It leaves passwords, roles and purchases out.
