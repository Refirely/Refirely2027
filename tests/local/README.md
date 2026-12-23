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
