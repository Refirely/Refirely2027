# Production workload identity federation — review only

Owner has approved preparing a separate production federation for the existing
refirely2026 project. No trust binding, service account, IAM role, workflow,
Cloud Run revision or Hosting release is active as a result of this plan.
The IAM Console and Cloud Shell are currently inaccessible in the shared
browser, before authentication. Do not use the private pilot identity for
production or try to bypass its existing branch/environment restrictions.

## Proposed initial trust (read-only)

- Use the existing project, a dedicated production pool/provider and dedicated
  service account only if inventory confirms they do not already exist.
  Names in wif/production-access-plan.json are proposed, not confirmed.
- The repository's numeric ID and owner ID are verified from GitHub metadata.
  The repository is public: a branch name does not make files private.
  Trust only the exact numeric IDs, release branch, workflow path, protected
  environment and manual workflow event. Do not accept arbitrary GitHub
  repositories, forks, pull requests, tags or push-triggered production runs.
- Configure the provider using the GitHub OIDC issuer; use the provider resource
  as its audience. The principalSet is scoped to the numeric repository ID in
  this dedicated pool; the provider condition must also require every claim
  in requiredClaims. Resolve the project number directly from Google Cloud.
  For the initial connection test, additionally pin both SHA claims to the
  exact approved protected workflow commit. Evaluate any later change to that
  condition separately rather than allowing unreviewed workflow updates.
- First grant only roles/run.viewer on the existing commerce-live-api service.
  No keys, owner/editor grants, IAM admin, Secret Manager, Firestore, or paid
  document storage access for this initial federation.
- Configure the protected GitHub environment with owner-designated required
  review, restrict deployment to the existing release branch, and protect that
  branch/workflow. Require review of the full immutable release SHA. The
  environment variables PRODUCTION_RELEASE_SHA and PRODUCTION_WIF_PROVIDER
  are configuration, not secret credentials. Check the approved SHA before
  requesting a federated token. Keep any required-review settings effective
  for the owner's actual account; do not claim independent review without a
  separate designated reviewer.
- The workflow template in wif/commerce-production.preflight.example.yml is
  intentionally not in .github/workflows. It has no push/PR trigger and only
  checks read access to the named service; it neither prints service
  configuration nor publishes any artifacts. Activate only after owner IAM
  approval and reconciliation with the actual live source. GitHub manual
  workflows must be registered on the default branch before dispatching on a
  non-default ref; do not merge an old frontend into main to register it.

The operator helper tools/prepare-production-wif.py defaults to printing the
non-secret plan and has an explicit read-only inspection mode. Its guarded
apply mode only creates new dedicated identities, sets the exact initial trust
condition and grants service-level Run Viewer; it refuses existing-name
conflicts and never grants write/deploy roles. Do not execute it until the
protected environment and approved exact workflow SHA have been confirmed and
the owner has approved the specific IAM change. The script has passed static
command-plan tests only, not a live Cloud SDK execution.

## Production release gates

1. Read current project number, existing pools/providers, current live revision,
   traffic, runtime identity, artifact registry repository, live Hosting
   release and source hashes in an authenticated Google Cloud owner session.
   Do not log secrets, environment values or customer records.
2. Show exact proposed IAM bindings and obtain the required owner approval
   before granting persistent production access. Create or reconcile the
   dedicated resources and test the read-only preflight. Reject other repo,
   branch, event and workflow claims. Validate protected environment review
   and inspect the remote settings before proceeding.
3. Only after read-only connection succeeds, confirm resource-scoped
   Cloud Run Developer on commerce-live-api, Service Account User on its
   verified runtime identity, and Artifact Registry Writer on the verified
   existing image repository. Deployment can execute new code with the
   runtime identity's existing permissions, so treat that combined grant
   as consequential and require explicit approval; never grant project
   Owner/Editor or access to the pilot service identity. Confirm no excess
   IAM bindings.
4. Separate build/verification from credentialed deploy; pin trusted Actions,
   verify the complete source SHA, full tests and build, and use the built
   image digest. Deploy a no-traffic revision of the existing service, preserving
   all current runtime configuration. Confirm readiness, health, origin and
   denied upload routes, checkout protection, existing buyers and rollback.
   Do not modify traffic or payment settings until review gates pass.
5. Inspect the existing Firebase Hosting site and use a separate Hosting-only
   identity if needed; do not give the backend deployer project-wide Firebase
   admin. Verify the paired frontend in a preview and publish only after
   backend acceptance. Never deploy a stale repository snapshot.
6. For Albania R3, do not send paid PDFs through a public GitHub Actions
   runner, GitHub artifacts, Git history or workflow inputs. Through the
   authenticated Admin UI use the exact approved PDFs already verified
   against the saved draft. Verify the existing runtime identity has the
   explicitly approved, narrowly scoped create-only and read permissions
   on private immutable edition objects, enable the upload feature only
   in the verified service revision, and perform all acceptance checks
   before explicit publication. Keep prior customer entitlements unchanged.
7. Review the Store, Explorer and country page, USD/EUR/INR prices, samples,
   authorized non-chargeable checkout/library/email/reporting paths and
   responsive layout. No real charge or refund without separate approval.
   Keep a record of the prior successful revision and Hosting release for
   rollback. Existing one-time purchases remain pinned to their assets.

## Authority and references

This is a proposed bootstrap configuration, not proof of live IAM. Initial
setup cannot be completed using GitHub's OIDC token alone: Google Cloud must
first authorize the trust relationship. An existing Google Cloud owner
session is required. Do not widen or reuse the pilot provider.

- Google Cloud: https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines
- Google Cloud: https://docs.cloud.google.com/iam/docs/best-practices-for-using-workload-identity-federation
- Google Cloud: https://docs.cloud.google.com/run/docs/deploying
- GitHub: https://docs.github.com/en/actions/reference/security/oidc
