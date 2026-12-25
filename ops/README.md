# Commerce operations • test resources only

Run `bash ops/prepare-commerce.sh /tmp/commerce-plan` to generate inert request bodies. No schedule, destination, alert, budget or restore is created. Keep policies disabled until an owner selects a verified notification channel. Check existing schedules and policies first to avoid duplicates.

## Backup and restoration
Use Firestore Admin v1 under projects/refirely2026/databases/commerce-test/backupSchedules. The backup payload requests daily backups for 604800 seconds. Confirm the named database is in asia-south1 before applying. Wait for READY and record the last successful backup. Daily frequency implies up to one day of data loss. Never restore over the source. Restore a selected backup into a new, isolated database with client access denied, no mail or gateway workers and a separate service identity. Compare collection counts, paid and refunded states, active grants, unique event IDs, mail suppression and totals. Verify a refunded account cannot read files. Measure elapsed time and record evidence before approving recovery. Database backups do not cover Cloud Storage, IAM, credentials or images. Preserve the pinned PDF and image digest separately.

## Alerts and incident handling
Target Monitoring v3 projects/refirely2026/alertPolicies. Select an existing verified channel, attach it to the generated policy and enable only after review. Test notification routing with an isolated synthetic log. Check both opening and resolution. Review 403 bursts, 429s, signed webhook failures, queued mail, delayed payments and backup freshness. Missing logs alone do not establish health. Budget thresholds and recipients remain owner decisions.

## Recovery and rollback
1. Stop new orders while preserving signed event delivery. Record the current traffic split and prior healthy image digest. Avoid printing service environment values.
2. Verify payment at the provider before reconciliation. The private POST /internal/recover requires the recovery credential. Trigger from a trusted worker only. Never attach credentials to a URL. Stale preparing or review mail requires checking Sent before manual action. Never retry a charge.
3. Roll traffic back only to a revision compatible with current data, refund checks and disabled checkout. Exclude temporary OAuth and attachment revisions. If no safe revision exists, redeploy the last known good source with flags disabled.
4. Confirm anonymous requests are rejected, authorized orders remain isolated, refunded downloads fail, and receipts do not duplicate. Record the tested revision and incident owner in the launch log.
