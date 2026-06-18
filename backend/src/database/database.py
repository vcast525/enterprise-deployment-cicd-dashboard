import sqlite3
from pathlib import Path


DATABASE_PATH = Path("data/deployment_dashboard.db")


def get_database_connection():
    connection = sqlite3.connect(
        DATABASE_PATH
    )

    connection.row_factory = sqlite3.Row

    return connection


def initialize_database():
    connection = get_database_connection()
    cursor = connection.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS deployments (
            deployment_id INTEGER PRIMARY KEY AUTOINCREMENT,
            application_name TEXT NOT NULL,
            environment TEXT NOT NULL,
            release_owner TEXT NOT NULL,
            deployment_status TEXT NOT NULL,
            build_status TEXT NOT NULL,
            uat_status TEXT NOT NULL,
            deployment_risk TEXT NOT NULL,
            open_defects INTEGER NOT NULL,
            production_ready INTEGER NOT NULL,
            deployment_date TEXT NOT NULL
        )
        """
    )

    connection.commit()
    connection.close()