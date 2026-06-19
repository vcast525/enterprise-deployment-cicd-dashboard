from pydantic import BaseModel

class DeploymentRequest(BaseModel):
    application_name: str
    environment: str
    release_owner: str
    deployment_status: str
    build_status: str
    uat_status: str
    deployment_risk: str
    open_defects: int
    production_ready: bool
    deployment_date: str