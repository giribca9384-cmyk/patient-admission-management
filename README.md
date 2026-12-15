# Patient Admission Management System

A full-stack web application for managing hospital patient admissions, patient records, doctors, wards, and departments.

## Project Overview

The Patient Admission Management System helps hospital staff manage patient admission records through a simple and responsive web interface.

The application supports adding, viewing, editing, searching, filtering, discharging, and deleting patient records. Patient information is stored permanently in Microsoft SQL Server.

## Technology Stack

**Frontend**

- React.js
- Vite
- JavaScript
- CSS

**Backend**

- Python
- FastAPI
- Pydantic

**Database**

- Microsoft SQL Server
- pyodbc
- ODBC Driver 17 for SQL Server

## Features

- Add new patient records.
- View all admitted and discharged patients.
- Edit existing patient details.
- Delete patients with confirmation.
- Mark patients as discharged.
- Search patients by name.
- Filter patients by ward, department, and doctor.
- Validate patient information.
- Prevent future admission dates.
- Store patient records permanently in SQL Server.
- Responsive interface for desktop and mobile devices.

## Patient Information

The application manages the following information:

- Patient Name
- Age
- Gender
- Ward
- Department
- Doctor
- Admission Date
- Admission Status

## Project Structure

```text
Patient-Management-System/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── requirements.txt
│   └── venv/
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

```bash
cd Patient-Management-System
```

### 2. Set Up the SQL Server Database

1. Open SQL Server Management Studio.
2. Connect to your SQL Server instance.
3. Create a database named:

```sql
CREATE DATABASE PatientManagementDB;
```

4. Open `backend/database.py`.
5. Update the SQL Server instance name in the `SERVER` variable to match your local SQL Server configuration.

The application creates the Patients table automatically when the backend starts.

### 3. Set Up the Backend

Open a terminal inside the backend folder:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the required packages:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 4. Set Up the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## Validation

The application validates patient information on the frontend and backend.

- Patient name is required and accepts letters and spaces only.
- Age must be between 0 and 120.
- Gender, ward, department, and doctor must be valid selections.
- Admission date is required and cannot be a future date.

## Database Persistence

Patient records are stored in Microsoft SQL Server. Records remain available after refreshing the browser or restarting the application.

## Future Improvements

- Deployment to a public hosting platform.
- Improved reporting and dashboard features.
- Additional hospital management capabilities.

## Author

Developed as a Full Stack Development project.
