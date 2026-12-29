# ReFIREly Hosting approval

## Check the release

This is an owner-only step for refirely2026. Use the account that owns the project. Do not share passwords, tokens or verification codes. Check that the branch is review/recovered-storefront and that the full commit printed below matches the approved SHA in the chat. If it differs, stop.

```sh
git rev-parse HEAD && python3 ops/hosting-owner.py
```

## Approve Hosting access

Only run this step if the SHA and permission plan match. This creates a dedicated Hosting publisher, custom site get/update role and keyless GitHub identity provider. No product, Firestore, Cloud Run or payment permissions are requested. It will not deploy the website. Use the run control for the following command. Authorize Google Cloud Shell if Google prompts.

```sh
python3 ops/hosting-owner.py --apply
```

If the step fails, stop and report only the error message. Do not repeat partial setup.

## Finish

Return to chat. The existing production reviewer gate and a separate verified baseline are required before a website release.
