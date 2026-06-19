from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from src.models.deployment_request import DeploymentRequest
from src.services.database_deployment_service import (
    delete_deployment_from_database,
    get_all_deployments,
    get_deployment_by_id,
    save_deployment_to_database,
    update_deployment_in_database,
)
from src.services.metrics_service import (
    calculate_deployment_metrics,
)


app = FastAPI(
    title="Enterprise Deployment & CI/CD Dashboard API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Enterprise Deployment API Running"
    }


@app.get("/deployments")
def read_deployments():
    return get_all_deployments()


@app.get("/deployments/{deployment_id}")
def read_deployment_by_id(
    deployment_id: int,
):
    deployment = get_deployment_by_id(
        deployment_id
    )

    if deployment is None:
        raise HTTPException(
            status_code=404,
            detail="Deployment record not found.",
        )

    return deployment


@app.post("/deployments")
def create_deployment(
    request: DeploymentRequest,
):
    deployment = save_deployment_to_database(
        application_name=request.application_name,
        environment=request.environment,
        release_owner=request.release_owner,
        deployment_status=request.deployment_status,
        build_status=request.build_status,
        uat_status=request.uat_status,
        deployment_risk=request.deployment_risk,
        open_defects=request.open_defects,
        production_ready=request.production_ready,
        deployment_date=request.deployment_date,
    )

    return deployment


@app.get("/metrics")
def read_metrics():
    return calculate_deployment_metrics()

@app.put("/deployments/{deployment_id}")
def update_deployment(
    deployment_id: int,
    request: DeploymentRequest,
):
    deployment = update_deployment_in_database(
        deployment_id=deployment_id,
        application_name=request.application_name,
        environment=request.environment,
        release_owner=request.release_owner,
        deployment_status=request.deployment_status,
        build_status=request.build_status,
        uat_status=request.uat_status,
        deployment_risk=request.deployment_risk,
        open_defects=request.open_defects,
        production_ready=request.production_ready,
        deployment_date=request.deployment_date,
    )

    if deployment is None:
        raise HTTPException(
            status_code=404,
            detail="Deployment record not found.",
        )

    return deployment


@app.delete("/deployments/{deployment_id}")
def delete_deployment(
    deployment_id: int,
):
    deleted = delete_deployment_from_database(
        deployment_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Deployment record not found.",
        )

    return {
        "message": "Deployment record deleted successfully."
    }