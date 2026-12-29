"""Prepare the first, read-only production federation; no write by default.

Run only in the authorized Google Cloud owner environment. This helper cannot
bootstrap trust without that environment. It never enables APIs, modifies an
existing identity, deploys a service or accesses paid content. The production
workflow template must first be registered and protected, and its SHA approved.
The apply path requires an explicit, separately approved project/commit scope.
"""
import argparse
import json
import re
import subprocess
from pathlib import Path

PLAN = Path(__file__).resolve().parents[1] / "ops/wif/production-access-plan.json"
CONFIG = json.loads(PLAN.read_text(encoding="utf-8"))
PROJECT = CONFIG["project"]
REGION = CONFIG["region"]
SERVICE = CONFIG["service"]
P = CONFIG["proposed"]
ACCOUNT = P["serviceAccount"]
ACCOUNT_ID = ACCOUNT.split("@")[0]
CONFIRM = "CREATE_READ_ONLY_PRODUCTION_FEDERATION"


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def condition(sha):
    require(bool(re.fullmatch(r"[a-f0-9]{40}", sha)), "Invalid approved workflow SHA")
    claims = {**P["requiredClaims"], "sha": sha, "workflow_sha": sha}
    return " && ".join(f"assertion.{key} == {json.dumps(value)}" for key, value in claims.items())


def commands(project_number, sha):
    require(bool(re.fullmatch(r"[0-9]+", project_number)), "Invalid project number")
    provider_condition = condition(sha)
    member = P["workloadIdentityUserMember"].replace("VERIFIED_PROJECT_NUMBER", project_number)
    mapping = ",".join(f"{k}={v}" for k, v in P["attributeMapping"].items())
    flags = ["--project=" + PROJECT, "--quiet"]
    return [
        ["gcloud", "iam", "service-accounts", "create", ACCOUNT_ID,
         "--display-name=ReFIREly commerce production deployer", *flags],
        ["gcloud", "iam", "workload-identity-pools", "create", P["pool"],
         "--location=global", "--display-name=ReFIREly production", *flags],
        ["gcloud", "iam", "workload-identity-pools", "providers", "create-oidc", P["provider"],
         "--location=global", "--workload-identity-pool=" + P["pool"],
         "--issuer-uri=" + P["issuer"], "--attribute-mapping=" + mapping,
         "--attribute-condition=" + provider_condition, *flags],
        ["gcloud", "run", "services", "add-iam-policy-binding", SERVICE,
         "--region=" + REGION, "--member=serviceAccount:" + ACCOUNT, "--role=roles/run.viewer", *flags],
        # External impersonation becomes possible only in the final step.
        ["gcloud", "iam", "service-accounts", "add-iam-policy-binding", ACCOUNT,
         "--member=" + member, "--role=roles/iam.workloadIdentityUser", *flags],
    ]


def run(args):
    # Do not expose tokens, IAM responses or environment values in logs.
    try:
        return subprocess.run(args, check=True, text=True, capture_output=True, timeout=120).stdout.strip()
    except (subprocess.SubprocessError, OSError):
        raise SystemExit("Cloud operation failed. Stop and inspect authorized state; do not retry writes blindly.")


def gcloud(*args):
    return run(["gcloud", *args, "--project=" + PROJECT, "--quiet"])


def inspect(operator):
    active = gcloud("auth", "list", "--filter=status:ACTIVE", "--format=value(account)")
    require(active == operator, "Active Google identity is not the approved operator.")
    number = gcloud("projects", "describe", PROJECT, "--format=value(projectNumber)")
    require(bool(re.fullmatch(r"[0-9]+", number)), "Could not confirm the existing project number.")
    service = gcloud("run", "services", "describe", SERVICE, "--region=" + REGION, "--format=value(metadata.name)")
    require(service == SERVICE, "Could not confirm the existing Cloud Run service.")
    pools = json.loads(gcloud("iam", "workload-identity-pools", "list", "--location=global", "--show-deleted", "--format=json(name,state)"))
    account_rows = json.loads(gcloud("iam", "service-accounts", "list", "--format=json(email)"))
    pool_exists = any(item.get("name", "").rsplit("/", 1)[-1] == P["pool"] for item in pools)
    account_exists = any(item.get("email") == ACCOUNT for item in account_rows)
    return number, pool_exists, account_exists


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inspect", action="store_true", help="Read-only check of the current owner connection")
    parser.add_argument("--apply-read-only", action="store_true", help="Create new, read-only trust only after approval")
    parser.add_argument("--expected-operator", help="Verified authorized Google Cloud operator email")
    parser.add_argument("--expected-project-number")
    parser.add_argument("--approved-workflow-sha")
    parser.add_argument("--confirm")
    args = parser.parse_args()
    if not args.inspect and not args.apply_read_only:
        print(json.dumps(CONFIG, indent=2))
        return
    require(bool(args.expected_operator), "Required: approved operator.")
    number, pool_exists, account_exists = inspect(args.expected_operator)
    print(json.dumps({"project": PROJECT, "projectNumber": number, "service": SERVICE,
                      "proposedPoolExists": pool_exists, "proposedAccountExists": account_exists}))
    if not args.apply_read_only:
        return
    require(args.confirm == CONFIRM, "Separate approval of new read-only cloud trust is required.")
    require(args.expected_project_number == number, "Project number does not match approval.")
    require(not pool_exists and not account_exists, "Proposed identity already exists. Inspect/reconcile manually; no writes.")
    require(bool(args.approved_workflow_sha), "An exact protected and approved source SHA is required.")
    planned = commands(number, args.approved_workflow_sha)
    for command in planned:
        run(command)
    # Read back the exact configuration; no policy or credentials are emitted.
    provider = json.loads(gcloud("iam", "workload-identity-pools", "providers", "describe", P["provider"],
                                 "--location=global", "--workload-identity-pool=" + P["pool"], "--format=json"))
    require(provider.get("attributeCondition") == condition(args.approved_workflow_sha)
            and provider.get("attributeMapping") == P["attributeMapping"]
            and provider.get("oidc", {}).get("issuerUri") == P["issuer"]
            and not provider.get("oidc", {}).get("allowedAudiences"),
            "Unexpected provider configuration; do not dispatch.")
    role_policy = json.loads(gcloud("run", "services", "get-iam-policy", SERVICE, "--region=" + REGION, "--format=json"))
    member = "serviceAccount:" + ACCOUNT
    require(any(b.get("role") == "roles/run.viewer" and member in b.get("members", [])
                for b in role_policy.get("bindings", [])), "Read-only grant not confirmed.")
    sa_policy = json.loads(gcloud("iam", "service-accounts", "get-iam-policy", ACCOUNT, "--format=json"))
    expected = P["workloadIdentityUserMember"].replace("VERIFIED_PROJECT_NUMBER", number)
    require(any(b.get("role") == "roles/iam.workloadIdentityUser" and expected in b.get("members", [])
                for b in sa_policy.get("bindings", [])), "Federated identity binding not confirmed.")
    print("Read-only production trust configured. No deployment or document access was authorized.")


if __name__ == "__main__":
    main()
