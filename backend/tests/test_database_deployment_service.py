import sys
from pathlib import Path

sys.path.append(
    str(Path(__file__).resolve().parents[1])
)

from src.services.database_deployment_service import (
    get_all_deployments,
    get_deployment_by_id,
    save_deployment_to_database,
)


saved_deployment = save_deployment_to_database(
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

retrieved_deployment = get_deployment_by_id(
    saved_deployment.deployment_id
)

all_deployments = get_all_deployments()

missing_deployment = get_deployment_by_id(
    999
)

print("Saved Deployment:")
print(saved_deployment)

print("-" * 60)

print("Retrieved Deployment:")
print(retrieved_deployment)

print("-" * 60)

print("All Deployments Count:")
print(len(all_deployments))

print("-" * 60)

print("Missing Deployment:")
print(missing_deployment)