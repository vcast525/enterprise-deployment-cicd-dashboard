from src.services.database_deployment_service import get_all_deployments


def calculate_deployment_metrics() -> dict:
    deployments = get_all_deployments()

    total_deployments = len(deployments)

    production_ready_count = 0
    high_risk_count = 0
    critical_risk_count = 0
    total_open_defects = 0
    successful_deployments = 0
    failed_deployments = 0

    for deployment in deployments:
        if deployment.production_ready:
            production_ready_count += 1

        if deployment.deployment_risk == "High":
            high_risk_count += 1

        if deployment.deployment_risk == "Critical":
            critical_risk_count += 1

        if deployment.deployment_status == "Deployed":
            successful_deployments += 1

        if deployment.deployment_status == "Failed":
            failed_deployments += 1

        total_open_defects += deployment.open_defects

    return {
        "total_deployments": total_deployments,
        "production_ready_count": production_ready_count,
        "high_risk_count": high_risk_count,
        "critical_risk_count": critical_risk_count,
        "total_open_defects": total_open_defects,
        "successful_deployments": successful_deployments,
        "failed_deployments": failed_deployments,
    }