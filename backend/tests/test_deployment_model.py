import sys
from pathlib import Path

sys.path.append(
    str(Path(__file__).resolve().parents[2])
)

from backend.src.models.deployment import Deployment


deployment = Deployment(
    deployment_id=1,
    application_name="Customer Portal",
    environment="UAT",
    release_owner="John Smith",
    deployment_status="Ready for Production",
    build_status="Passed",
    uat_status="Passed",
    deployment_risk="Low",
    open_defects=2,
    production_ready=True,
    deployment_date="2026-06-30",
)

print("Deployment Object:")
print(deployment)

print("-" * 60)

print("Application Name:")
print(deployment.application_name)

print("-" * 60)

print("Deployment Status:")
print(deployment.deployment_status)

print("-" * 60)

print("Production Ready:")
print(deployment.production_ready)