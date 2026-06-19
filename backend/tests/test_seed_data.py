import sys
from pathlib import Path

sys.path.append(
    str(Path(__file__).resolve().parents[1])
)

from src.database.seed_data import seed_deployment_data
from src.services.database_deployment_service import get_all_deployments


records_created = seed_deployment_data()

all_deployments = get_all_deployments()

print("Seed Records Created:")
print(records_created)

print("-" * 60)

print("Total Deployments In Database:")
print(len(all_deployments))

print("-" * 60)

print("First Deployment:")
print(all_deployments[0])

print("-" * 60)

print("Last Deployment:")
print(all_deployments[-1])