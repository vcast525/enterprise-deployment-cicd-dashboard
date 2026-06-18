from src.models.deployment import Deployment

class DeploymentRepository:

    def __init__(self):

        self.deployments = []

    def add_deployment(
        self,
        deployment: Deployment,
    ) -> None:

        self.deployments.append(
            deployment
        )

    def get_all_deployments(
        self,
    ) -> list[Deployment]:

        return self.deployments

    def get_deployment_by_id(
        self,
        deployment_id: int,
    ) -> Deployment | None:

        for deployment in self.deployments:

            if deployment.deployment_id == deployment_id:

                return deployment

        return None