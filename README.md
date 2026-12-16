# Patient Admission Management System

A full-stack web application for managing hospital patient admissions.

## Tech Stack

- Frontend: React.js, Vite
- Backend: Python, FastAPI
- Database: Microsoft SQL Server

## Features

- Add new patients
- View all patients
- Search patients by name
- Filter by ward, department, and doctor
- Edit patient details
- Delete patients with confirmation
- Mark patients as discharged
- Frontend and backend validation
- Responsive design for desktop, tablet, and mobile

## Project Structure

- `frontend/` – React application
- `backend/` – FastAPI application and SQL Server connection

## Local Setup

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Configure your SQL Server connection before starting the backend.

## Database

Database: `PatientManagementDB`

The backend creates the Patients table automatically when it starts.
## Screenshots

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Add Patient
![Add Patient](screenshots/add-patient.png)

### Patient Records
![Patient Records](screenshots/patient-records.png)

## Author

Giri
