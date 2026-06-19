from src.database.database import (
    get_database_connection,
    initialize_database,
)
from src.models.deployment import Deployment


def save_deployment_to_database(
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

    initialize_database()

    connection = get_database_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO deployments (
            application_name,
            environment,
            release_owner,
            deployment_status,
            build_status,
            uat_status,
            deployment_risk,
            open_defects,
            production_ready,
            deployment_date
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            application_name,
            environment,
            release_owner,
            deployment_status,
            build_status,
            uat_status,
            deployment_risk,
            open_defects,
            int(production_ready),
            deployment_date,
        ),
    )

    connection.commit()

    deployment_id = cursor.lastrowid

    connection.close()

    return Deployment(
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


def get_deployment_by_id(
    deployment_id: int,
) -> Deployment | None:

    initialize_database()

    connection = get_database_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT *
        FROM deployments
        WHERE deployment_id = ?
        """,
        (
            deployment_id,
        ),
    )

    row = cursor.fetchone()

    connection.close()

    if row is None:
        return None

    return Deployment(
        deployment_id=row["deployment_id"],
        application_name=row["application_name"],
        environment=row["environment"],
        release_owner=row["release_owner"],
        deployment_status=row["deployment_status"],
        build_status=row["build_status"],
        uat_status=row["uat_status"],
        deployment_risk=row["deployment_risk"],
        open_defects=row["open_defects"],
        production_ready=bool(row["production_ready"]),
        deployment_date=row["deployment_date"],
    )


def get_all_deployments() -> list[Deployment]:

    initialize_database()

    connection = get_database_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        SELECT *
        FROM deployments
        """
    )

    rows = cursor.fetchall()

    connection.close()

    deployments = []

    for row in rows:
        deployments.append(
            Deployment(
                deployment_id=row["deployment_id"],
                application_name=row["application_name"],
                environment=row["environment"],
                release_owner=row["release_owner"],
                deployment_status=row["deployment_status"],
                build_status=row["build_status"],
                uat_status=row["uat_status"],
                deployment_risk=row["deployment_risk"],
                open_defects=row["open_defects"],
                production_ready=bool(row["production_ready"]),
                deployment_date=row["deployment_date"],
            )
        )

    return deployments

def update_deployment_in_database(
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
) -> Deployment | None:

    existing_deployment = get_deployment_by_id(
        deployment_id
    )

    if existing_deployment is None:
        return None

    connection = get_database_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        UPDATE deployments
        SET
            application_name = ?,
            environment = ?,
            release_owner = ?,
            deployment_status = ?,
            build_status = ?,
            uat_status = ?,
            deployment_risk = ?,
            open_defects = ?,
            production_ready = ?,
            deployment_date = ?
        WHERE deployment_id = ?
        """,
        (
            application_name,
            environment,
            release_owner,
            deployment_status,
            build_status,
            uat_status,
            deployment_risk,
            open_defects,
            int(production_ready),
            deployment_date,
            deployment_id,
        ),
    )

    connection.commit()
    connection.close()

    return get_deployment_by_id(
        deployment_id
    )


def delete_deployment_from_database(
    deployment_id: int,
) -> bool:

    existing_deployment = get_deployment_by_id(
        deployment_id
    )

    if existing_deployment is None:
        return False

    connection = get_database_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        DELETE FROM deployments
        WHERE deployment_id = ?
        """,
        (
            deployment_id,
        ),
    )

    connection.commit()
    connection.close()

    return True