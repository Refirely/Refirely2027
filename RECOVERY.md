# ReFIREly private recovery

## Check the live commerce revision

Use your own Google Cloud Shell for refirely2026. This reads the serving revision and pulls its image within Cloud Shell. It saves top-level application scripts to a new private directory outside the checkout. No image code is run. The Docker cache may retain the image. No IAM changes or deployment.

Use the Run in Cloud Shell control next to the command. Approve Google access if requested.

```sh
python3 -I ops/private-recovery.py --private-recovery
```

## Result

Share only the serving revision and module counts. Keep the recovered files private.
