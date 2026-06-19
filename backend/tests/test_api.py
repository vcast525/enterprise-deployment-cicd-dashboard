import sys
from pathlib import Path

sys.path.append(
    str(Path(__file__).resolve().parents[1])
)

from fastapi.testclient import TestClient

from src.api.main import app


client = TestClient(app)


root_response = client.get("/")

print("Root Status Code:")
print(root_response.status_code)

print("-" * 60)

print("Root Response:")
print(root_response.json())

print("-" * 60)

deployment_payload = {
    "application_name": "Risk Dashboard",
    "environment": "UAT",
    "release_owner": "Michael Davis",
    "deployment_status": "Ready for Production",
    "build_status": "Passed",
    "uat_status": "Passed",
    "deployment_risk": "Low",
    "open_defects": 1,
    "production_ready": True,
    "deployment_date": "2026-07-01",
}

create_response = client.post(
    "/deployments",
    json=deployment_payload,
)

print("Create Deployment Status Code:")
print(create_response.status_code)

print("-" * 60)

print("Create Deployment Response:")
print(create_response.json())

print("-" * 60)

all_deployments_response = client.get("/deployments")

print("All Deployments Status Code:")
print(all_deployments_response.status_code)

print("-" * 60)

print("All Deployments Response:")
print(all_deployments_response.json())

print("-" * 60)

deployment_id = create_response.json()["deployment_id"]

single_deployment_response = client.get(
    f"/deployments/{deployment_id}"
)

print("Single Deployment Status Code:")
print(single_deployment_response.status_code)

print("-" * 60)

print("Single Deployment Response:")
print(single_deployment_response.json())

print("-" * 60)

missing_deployment_response = client.get(
    "/deployments/999"
)

print("Missing Deployment Status Code:")
print(missing_deployment_response.status_code)

print("-" * 60)

print("Missing Deployment Response:")
print(missing_deployment_response.json())

print("-" * 60)

metrics_response = client.get(
    "/metrics"
)

print("Metrics Status Code:")
print(metrics_response.status_code)

print("-" * 60)

print("Metrics Response:")
print(metrics_response.json())