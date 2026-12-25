#!/usr/bin/env bash
# Configuration generator only. Writes JSON and a reviewable plan, never calls Google Cloud.
set -euo pipefail
out=${1:-commerce-plan}
mkdir -p "$out"
python3 - "$out" <<'PY'
import json,sys,pathlib
dest=pathlib.Path(sys.argv[1])
def save(name,data):
    (dest/name).write_text(json.dumps(data,indent=2)+'\n')
save('backup.json',dict(retention='604800s',dailyRecurrence={}))
base='resource.type="cloud_run_revision" AND resource.labels.service_name="commerce-test-api" AND resource.labels.location="asia-south1"'
failure='(httpRequest.status>=500 OR severity>=ERROR OR jsonPayload.message="Commerce recovery incomplete" OR textPayload:"Test mail pending review" OR (httpRequest.requestUrl:"/webhooks/razorpay-test" AND httpRequest.status>=400))'
save('alert.json',dict(displayName='ReFIREly test commerce errors',enabled=False,combiner='OR',
    conditions=[dict(displayName='Request, webhook or delivery error',conditionMatchedLog={'filter':base+' AND '+failure})],
    alertStrategy=dict(notificationRateLimit={'period':'900s'},autoClose='1800s'),
    notificationChannels=[],
    documentation=dict(mimeType='text/markdown',content='Check service status and webhook delivery. Verify order and mail state before recovery. Never replay a charge or resend uncertain mail.')))
PY
echo "Prepared $out. Nothing applied."
