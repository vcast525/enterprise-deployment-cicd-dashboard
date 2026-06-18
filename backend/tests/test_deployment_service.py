import sys
from pathlib import Path

sys.path.append(
    str(Path(__file__).resolve().parents[2])
)

from backend.src.services.deployment_service import DeploymentService


deployment_service = DeploymentService()

deployment = deployment_service.create_deployment(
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

print("Deployment Created:")
print(deployment)

print("-" * 60)

print("Application:")
print(deployment.application_name)

print("-" * 60)

print("Release Owner:")
print(deployment.release_owner)