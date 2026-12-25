# Production commerce recovery

These files are an offline plan. They create no resources. Do not activate backups, new schedulers, alert routing or IAM grants without the owner's approval. The service can use the mail safety checks independently. Restoring the existing test database does not restore production.

## Prepare

1. Run `python3 ops/prepare-live-recovery.py /tmp/review-live` in a new empty directory. Review the daily seven-day backup and disabled log alert policies. Use the example manifest to record only approved service identity names, the matching immutable production image digest and numeric Secret Manager references. Never supply credentials or values.
2. Run `python3 ops/prepare-live-recovery.py /tmp/review-job --manifest /tmp/approved-manifest.json`. Confirm the digest contains the same order schema and release catalogue as production. Revisit the digest whenever paid editions or stored prices change.
3. Check for existing resources in project `refirely2026`, region `asia-south1`. Avoid duplicating schedules. Estimate storage, Firestore document scan, job, scheduler and Monitoring costs. Confirm alert recipients and support coverage.

## Proposed activation after approval

- Firestore Admin v1 collection `projects/refirely2026/databases/commerce-live/backupSchedules` takes backup.json. Confirm daily READY backups. Investigate gaps over 36 hours. Test restoration into a separate empty database with external delivery and all payment workers disabled. Check order counts, purchase locks, refund states, signed payment history and download revocation before relying on the backup. Firestore backup does not include PDFs or IAM. Preserve immutable edition objects and checksums separately.
- Monitoring v3 collection `projects/refirely2026/alertPolicies` takes each alert file separately. Attach only verified channels and explicitly enable policies after review. Test opening and resolution. Log alerts do not detect a silent disabled job. Also check the lastRun timestamp on `commerceMaintenance/recovery` and actual scheduled execution status.
- Cloud Run v2 collection `projects/refirely2026/locations/asia-south1/jobs` takes cloud-run-job.json with query parameter `jobId=commerce-live-recovery`. The template refuses to run until RECOVERY_ENABLED is explicitly changed to true. This is a batch entry point, with no new public HTTP route. Its dedicated runtime identity needs commerce-live document access, approved dossier read access and the five named secret bindings. The worker never needs the webhook secret. Keep the separate scheduler identity limited to invoking this one job. Validate in a fixture environment with simulated provider and Gmail first.
- A live execution may send real purchase and refund notices. Inspect the existing waiting rows before authorizing the first execution. Verify the first manually approved execution, then create the Scheduler v1 job under `projects/refirely2026/locations/asia-south1/jobs` using scheduler.json last. Creating the schedule starts it. OAuth is used for the Google API, with no credentials in URLs.

## Behavior and intervention

One five-minute execution scans at most 50 orders, with a three-minute processing budget and rotating cursor. A ten-minute lease prevents overlap. Processing time grows with the number of pages. Monitor complete scan latency and replace the rolling scan with an indexed work queue before exceeding the target wait. Pending and failed orders aged two minutes to seven days are checked against provider records. Older unpaid orders need separate review if a customer reports a debit. Ready orders are revalidated daily and before receipt retry. Ambiguous cases remain under review. No charge, capture or refund request is issued by this worker.

Mail preparation and definite Gmail rejection (401, 403, 429) can retry after 5, 15, 60 and 240 minutes, subject to sweep latency. An uncertain response after transmission, a stale sending claim or five failed attempts requires human review. Check the mailbox Sent folder using the order reference and verify the provider's payment and refund status before any manual send. Do not retry a payment. Historical refunds without a delivery flag require review. The worker emits counts only.

For rollback pause the schedule first. Check active executions and mail claims. Do not reset claims or replay sent notices. Keep signed webhooks and the authenticated download checks running. Do not roll back to a service incompatible with newer releases or order records. No live restore or email delivery has been performed by these instructions.
