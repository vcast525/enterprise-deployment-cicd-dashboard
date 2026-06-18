import sys
from pathlib import Path

sys.path.append(
    str(Path(__file__).resolve().parents[1])
)

from src.services.deployment_service import DeploymentService
from src.services.deployment_repository import (
    DeploymentRepository,
)

deployment_service = DeploymentService()

repository = DeploymentRepository()

deployment_1 = deployment_service.create_deployment(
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

deployment_2 = deployment_service.create_deployment(
    deployment_id=2,
    application_name="Mobile Banking",
    environment="QA",
    release_owner="Sarah Johnson",
    deployment_status="In Progress",
    build_status="Running",
    uat_status="Not Started",
    deployment_risk="Medium",
    open_defects=5,
    production_ready=False,
    deployment_date="2026-07-15",
)

repository.add_deployment(
    deployment_1
)

repository.add_deployment(
    deployment_2
)

print("All Deployments:")

for deployment in repository.get_all_deployments():

    print(deployment)

print("-" * 60)

print("Deployment ID 1:")

print(
    repository.get_deployment_by_id(
        1
    )
)

print("-" * 60)

print("Deployment ID 99:")

print(
    repository.get_deployment_by_id(
        99
    )
)