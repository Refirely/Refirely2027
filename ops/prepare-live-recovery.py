"""Create offline review files, never apply cloud changes or read credentials."""
import argparse
import json
import pathlib
import re

project = "refirely2026"
region = "asia-south1"
job = "commerce-live-recovery"
resource = f"projects/{project}/locations/{region}/jobs/{job}"
bindings = ["KEY_ID", "KEY_SECRET", "GMAIL_CLIENT_ID", "GMAIL_CLIENT_SECRET", "GMAIL_REFRESH_TOKEN"]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=pathlib.Path)
parser.add_argument("--manifest", type=pathlib.Path, help="Optional nonsecret digest, identity and Secret Manager references")
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)

def save(name, obj):
    (args.output / name).write_text(json.dumps(obj, indent=2) + "\n")

def policy(name, query, action):
    return dict(displayName="ReFIREly live " + name, enabled=False, combiner="OR",
                conditions=[dict(displayName=name, conditionMatchedLog={"filter": query})],
                alertStrategy=dict(notificationRateLimit={"period": "900s"}, autoClose="1800s"),
                notificationChannels=[], documentation=dict(mimeType="text/markdown", content=action))

save("backup.json", dict(retention="604800s", dailyRecurrence={}))
api = 'resource.type="cloud_run_revision" AND resource.labels.location="asia-south1" AND resource.labels.service_name="commerce-live-api"'
worker = 'resource.type="cloud_run_job" AND resource.labels.location="asia-south1" AND resource.labels.job_name="commerce-live-recovery"'
save("api-alert.json", policy("payment or delivery errors", api + ' AND (httpRequest.status>=500 OR severity>=ERROR OR textPayload:"Commerce request failed" OR (httpRequest.requestUrl:"/webhooks/razorpay" AND httpRequest.status>=400))',
     "Check Razorpay webhook delivery, failed requests and mail state. Preserve signed webhook handling. Do not attempt a charge."))
save("job-alert.json", policy("recovery failures and manual review", worker + ' AND (severity>=ERROR OR jsonPayload.review>0 OR jsonPayload.errors>0 OR textPayload:"Commerce recovery failed")',
     "Check job execution and the recovery cursor. Review ambiguous payments in Razorpay, and check Sent before any manual receipt action."))
save("schedule-alert.json", policy("scheduler failures",
     'resource.type="cloud_scheduler_job" AND resource.labels.location="asia-south1" AND resource.labels.job_id="commerce-live-recovery" AND severity>=ERROR',
     "Check the job runner identity and Cloud Run execution status. Check for an active lease before retrying."))
save("manifest.example.json", dict(image="IMAGE_AT_SHA256_DIGEST", runner="APPROVED_JOB_IDENTITY", scheduler="APPROVED_SCHEDULER_IDENTITY",
     secrets={k:dict(secret="SECRET_NAME", version="PINNED_NUMERIC_VERSION") for k in bindings}))
if args.manifest:
    m = json.loads(args.manifest.read_text())
    if not re.fullmatch(r"asia-south1-docker\.pkg\.dev/refirely2026/[a-z0-9_./-]+@sha256:[0-9a-f]{64}", m["image"]):
        raise ValueError("Use the approved live Artifact Registry digest")
    for k in ["runner", "scheduler"]:
        if not re.fullmatch(r"[a-z][a-z0-9-]{4,28}[a-z0-9]@refirely2026\.iam\.gserviceaccount\.com", m[k]):
            raise ValueError("Expected a project service account")
    if m["runner"] == m["scheduler"]:
        raise ValueError("The scheduler must not have worker access")
    env = [dict(name="RECOVERY_ENABLED", value="false")]
    for k in bindings:
        ref = m["secrets"][k]
        if set(ref) != {"secret", "version"} or not re.fullmatch(r"[a-zA-Z0-9_-]{1,255}", ref["secret"]) or not re.fullmatch(r"[1-9][0-9]*", ref["version"]):
            raise ValueError("Use only named secrets and pinned versions")
        env.append(dict(name=k, valueSource=dict(secretKeyRef=ref)))
    task = dict(serviceAccount=m["runner"], maxRetries=0, timeout="480s",
                containers=[dict(image=m["image"], env=env, resources=dict(limits=dict(cpu="1", memory="512Mi")))])
    save("cloud-run-job.json", dict(template=dict(parallelism=1, taskCount=1, template=task)))
    save("scheduler.json", dict(name=resource, schedule="*/5 * * * *", timeZone="Etc/UTC", attemptDeadline="60s",
         retryConfig=dict(retryCount=0),
         httpTarget=dict(uri=f"https://run.googleapis.com/v2/{resource}:run", httpMethod="POST", body="e30=",
                         headers={"Content-Type":"application/json"},
                         oauthToken=dict(serviceAccountEmail=m["scheduler"], scope="https://www.googleapis.com/auth/cloud-platform"))))
print("Local review files only. No cloud requests sent.")
