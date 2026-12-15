
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from typing import Literal
from datetime import date

from database import get_connection

app = FastAPI(title="Patient Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Patient(BaseModel):
    name: str = Field(pattern=r"^[A-Za-z ]+$")
    age: int = Field(ge=0, le=120)
    gender: Literal["Male", "Female", "Other"]
    ward: Literal["General Ward", "ICU", "Private Ward"]
    department: Literal[
        "Cardiology", "Neurology", "Orthopedics", "Pediatrics"
    ]
    doctor: Literal["Dr. Kumar", "Dr. Priya", "Dr. Arun"]
    admissionDate: date
    status: Literal["Admitted", "Discharged"] = "Admitted"

    @field_validator("admissionDate")
    @classmethod
    def check_admission_date(cls, value):
        if value > date.today():
            raise ValueError("Admission date cannot be in the future")
        return value


def create_table():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS patients (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            age INTEGER NOT NULL,
            gender VARCHAR(20) NOT NULL,
            ward VARCHAR(50) NOT NULL,
            department VARCHAR(50) NOT NULL,
            doctor VARCHAR(100) NOT NULL,
            admission_date DATE NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'Admitted'
        )
    """)

    connection.commit()
    cursor.close()
    connection.close()


@app.on_event("startup")
def startup():
    create_table()


def get_patient_data(cursor):
    columns = [column.name for column in cursor.description]
    return [dict(zip(columns, row)) for row in cursor.fetchall()]


@app.post("/api/patients")
def add_patient(patient: Patient):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO patients
        (name, age, gender, ward, department, doctor, admission_date, status)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
    """, (
        patient.name, patient.age, patient.gender,
        patient.ward, patient.department, patient.doctor,
        patient.admissionDate, patient.status
    ))

    connection.commit()
    cursor.close()
    connection.close()

    return {"message": "Patient added successfully"}


@app.get("/api/patients")
def get_patients(
    search: str = "",
    ward: str = "",
    department: str = "",
    doctor: str = ""
):
    connection = get_connection()
    cursor = connection.cursor()

    query = """
        SELECT id, name, age, gender, ward, department, doctor,
               admission_date AS "admissionDate", status
        FROM patients WHERE 1=1
    """
    values = []

    if search:
        query += " AND name ILIKE %s"
        values.append(f"%{search}%")

    if ward:
        query += " AND ward = %s"
        values.append(ward)

    if department:
        query += " AND department = %s"
        values.append(department)

    if doctor:
        query += " AND doctor = %s"
        values.append(doctor)

    query += " ORDER BY id DESC"

    cursor.execute(query, values)
    patients = get_patient_data(cursor)

    cursor.close()
    connection.close()

    return patients


@app.put("/api/patients/{patient_id}")
def update_patient(patient_id: int, patient: Patient):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        UPDATE patients SET
        name=%s, age=%s, gender=%s, ward=%s,
        department=%s, doctor=%s, admission_date=%s, status=%s
        WHERE id=%s
    """, (
        patient.name, patient.age, patient.gender,
        patient.ward, patient.department, patient.doctor,
        patient.admissionDate, patient.status, patient_id
    ))

    connection.commit()

    if cursor.rowcount == 0:
        cursor.close()
        connection.close()
        raise HTTPException(status_code=404, detail="Patient not found")

    cursor.close()
    connection.close()

    return {"message": "Patient updated successfully"}


@app.delete("/api/patients/{patient_id}")
def delete_patient(patient_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM patients WHERE id = %s",
        (patient_id,)
    )
    connection.commit()

    if cursor.rowcount == 0:
        cursor.close()
        connection.close()
        raise HTTPException(status_code=404, detail="Patient not found")

    cursor.close()
    connection.close()

    return {"message": "Patient deleted successfully"}


@app.patch("/api/patients/{patient_id}/discharge")
def discharge_patient(patient_id: int):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute(
        "UPDATE patients SET status = 'Discharged' WHERE id = %s",
        (patient_id,)
    )
    connection.commit()

    if cursor.rowcount == 0:
        cursor.close()
        connection.close()
        raise HTTPException(status_code=404, detail="Patient not found")

    cursor.close()
    connection.close()

    return {"message": "Patient discharged successfully"}
