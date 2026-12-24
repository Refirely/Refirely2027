# Local baseline

From the repository root use Node 24, Java 21 and Firebase CLI 14.27.0 on PATH. Use a clean checkout with trusted dependencies. The ordinary dev server still uses live Firebase configuration. Do not run it for isolated tests.

```sh
npm install --legacy-peer-deps --no-package-lock
npm run lint
bash tests/local/prepare.sh build
bash tests/local/prepare.sh security
```

The CLI may need to download emulator binaries the first time. Leave ports 8080 and 9099 free. No Firebase login, live account, payment key or paid resource is needed.

Each command using prepare.sh creates a temporary copy with a fictional demo project, no production Firebase configuration file, and a link to installed dependencies. The build uses the real build scripts, including sitemap writes in that copy. It checks generated routes, country identity, chapter outlines, catalogue visibility and free pricing in all three currencies. The copy is discarded on exit.

Security tests use the app's Firebase initializer with a single named Firestore database and the repository rules. Two random fictional members test journal ownership, validation, logout, failed and successful sign-in, and rejected changes to catalogue and checkout settings. Expected denials appear in the logs. Require a zero exit status and PASS. Stop on missing rules warnings. The invalid journal write is a control that must fail even for the owner.

The Node TCP guard restricts the test client to the two loopback emulator ports and blocks outgoing Node TCP during the build. It is not an OS firewall or browser proxy. These commands never open a browser. They do not test React login state, administrator sign-in, live settings, PDF rendering, calculator arithmetic or payment processing. Before any interactive tests isolate the browser network too, including analytics, external assets and sign-in providers. Never publish the demo build or run the Pages workflow from development.

## Phase 1A session checks

Run each suite separately. For the browser test install Python Playwright and Chromium. Set CHROMIUM to the executable path if it differs from /usr/bin/chromium.

```sh
bash tests/local/prepare.sh session
```

This extra command opens an ephemeral browser on a local test harness that mounts the real React AppProvider. It allows only the Vite server on 127.0.0.1:5178 and local Firebase emulators. It tests restored flags, legacy password cleanup, signup, failed login, cached aliases, journal separation, reload, logout and switching between fictional members. It does not render the full storefront.

The security command replaces the bootstrap owner email with a fictional address in the temporary rules and helper copies only. It verifies an unconfirmed address has no admin access, then confirms the email through the emulator and tests catalogue updates and member provisioning. Emulator verification links are local test artifacts. Keep command logs private. See [member transition](ACCOUNT-TRANSITION.md) for release checks.

## Phase 1B browser checks

Run `bash tests/local/prepare.sh compatibility` with Python 3, Playwright for Python, Chromium (set CHROMIUM if outside /usr/bin/chromium) and Poppler's pdftotext. Leave port 5178 free too. Keep Python assertions enabled. The suite uses a fresh demo copy and blocks external browser HTTP requests. Only the temporary rules copy includes recovery.rules.

The tests check a simulated Google identity, an unlinked browser profile, an independently seeded approval, manual field selection, a conflicting journal and a completed receipt after reload. They also exercise the admin product count and settings, password registration and login, a personalised Portugal PDF, two FIRE targets, the Nomad tab, Spain and Portugal comparison, and cover interaction. They do not verify live Google consent, email delivery, every PDF or payment processing.
