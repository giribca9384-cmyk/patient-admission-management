
import os
import pyodbc

SERVER = os.getenv("DB_SERVER", r"AJITH_PERSONAL\AJITH")
DATABASE = os.getenv("DB_DATABASE", "PatientManagementDB")
USERNAME = os.getenv("DB_USERNAME")
PASSWORD = os.getenv("DB_PASSWORD")
DRIVER = os.getenv("DB_DRIVER", "ODBC Driver 17 for SQL Server")


def get_connection():
    connection_string = (
        f"DRIVER={{{DRIVER}}};"
        f"SERVER={SERVER};"
        f"DATABASE={DATABASE};"
    )

    if USERNAME and PASSWORD:
        connection_string += (
            f"UID={USERNAME};"
            f"PWD={PASSWORD};"
        )
    else:
        connection_string += "Trusted_Connection=yes;"

    return pyodbc.connect(connection_string)
