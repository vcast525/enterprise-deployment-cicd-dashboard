import sys
from pathlib import Path

sys.path.append(
    str(Path(__file__).resolve().parents[1])
)

from src.services.metrics_service import calculate_deployment_metrics


metrics = calculate_deployment_metrics()

print("Deployment Metrics:")
print(metrics)

print("-" * 60)

print("Total Deployments:")
print(metrics["total_deployments"])

print("-" * 60)

print("Production Ready Count:")
print(metrics["production_ready_count"])

print("-" * 60)

print("Total Open Defects:")
print(metrics["total_open_defects"])