from backend.src.models.deployment import Deployment


class DeploymentService:

    def create_deployment(
        self,
        deployment_id: int,
        application_name: str,
        environment: str,
        release_owner: str,
        deployment_status: str,
        build_status: str,
        uat_status: str,
        deployment_risk: str,
        open_defects: int,
        production_ready: bool,
        deployment_date: str,
    ) -> Deployment:

        deployment = Deployment(
            deployment_id=deployment_id,
            application_name=application_name,
            environment=environment,
            release_owner=release_owner,
            deployment_status=deployment_status,
            build_status=build_status,
            uat_status=uat_status,
            deployment_risk=deployment_risk,
            open_defects=open_defects,
            production_ready=production_ready,
            deployment_date=deployment_date,
        )

        return deployment