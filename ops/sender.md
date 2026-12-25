# Workspace sender readiness

Current state — Gmail accepted one private attachment and the recipient confirmed it. The application is in External Testing. A grant including Gmail sending can expire after seven days. Google sign-in on the public site uses the shared project. No publishing status, account or organization setting changed in Phase A.

## Proposed separate sender

1. The Workspace administrator verifies the domain and permission to create a Google Cloud project under the Workspace organization. Check whether organization policy permits an internal OAuth app and whether Gmail API access is restricted.
2. Keep the existing public Firebase sign-in client unchanged. Use a dedicated project owned by the organization, enable Gmail API and select the Internal audience. The sender is the only user needing authorization. Customers only receive email and never authorize this application.
3. Register a dedicated HTTPS web client with one exact callback. Request openid, email and gmail.send only. Require verified Workspace identity for the specific support mailbox. Do not request inbox access or domain-wide delegation.
4. Use an authenticated, short-lived setup flow with state, PKCE, a secure HTTP-only same-site cookie and a one-use record. Keep codes out of application logs. Remove write access and the callback after use. Never put credentials into Git, frontend assets or chat.
5. Bind a new client ID, secret and refresh token as matching pinned versions in Secret Manager on a private revision. Keep the old bindings available for rollback. Verify send-only identity and check duplicate handling before switching traffic.
6. With permission, test a new simulated purchase through a fresh private test record. Check the sign-in link, confirmed recipient, single delivery after retries and loss of access after refund. Repeat a refresh after day seven. If invalid_grant occurs, pause the worker, reauthorize and reconcile uncertain sends against Sent before retrying.
7. Confirm DKIM, SPF and DMARC alignment for the actual sender using the delivered message headers. Record only the pass/fail result. Do not publish a second SPF record. No change to DNS or public OAuth publishing is part of this plan.
