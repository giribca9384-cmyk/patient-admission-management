
import { useState, useEffect, useCallback } from "react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000/api/patients";
function App() {
  const doctors = ["Dr. Kumar", "Dr. Priya", "Dr. Arun"];
  const wards = ["General Ward", "ICU", "Private Ward"];
  const departments = [
    "Cardiology",
    "Neurology",
    "Orthopedics",
    "Pediatrics",
  ];
  const genders = ["Male", "Female", "Other"];

  const emptyPatient = {
    name: "",
    age: "",
    gender: "",
    ward: "",
    department: "",
    doctor: "",
    admissionDate: "",
    status: "Admitted",
  };

  const [showForm, setShowForm] = useState(false);
  const [patients, setPatients] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [patient, setPatient] = useState(emptyPatient);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWard, setSelectedWard] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Load patients from SQL Server through FastAPI
  const loadPatients = useCallback(async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load patients.");
      }

      const data = await response.json();
      setPatients(data);
      setError("");
    } catch  {
      setError("Cannot connect to the backend. Please check the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Load patients when the page opens
useEffect(() => {
  const timer = setTimeout(() => {
    loadPatients();
  }, 0);

  return () => clearTimeout(timer);
}, [loadPatients]);

  // Update form fields
  const handleChange = (e) => {
    setPatient({
      ...patient,
      [e.target.name]: e.target.value,
    });
  };

  // Add or update patient in SQL Server
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const patientData = {
        ...patient,
        age: Number(patient.age),
      };

      const url =
        editingId !== null
          ? `${API_URL}/${editingId}`
          : API_URL;

      const response = await fetch(url, {
        method: editingId !== null ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(patientData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail?.[0]?.msg ||
          result.detail ||
          "Unable to save patient."
        );
      }

      await loadPatients();
      setPatient(emptyPatient);
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  };

  // Edit patient
  const handleEdit = (p) => {
    setPatient({
      name: p.name,
      age: p.age,
      gender: p.gender,
      ward: p.ward,
      department: p.department,
      doctor: p.doctor,
      admissionDate: p.admissionDate,
      status: p.status,
    });

    setEditingId(p.id);
    setShowForm(true);
    setError("");
  };

  // Delete patient
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this patient?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to delete patient.");
      }

      await loadPatients();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  // Discharge patient
  const handleDischarge = async (id) => {
    try {
      const response = await fetch(
        `${API_URL}/${id}/discharge`,
        { method: "PATCH" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to discharge patient.");
      }

      await loadPatients();
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  // Cancel form
  const handleCancel = () => {
    setPatient(emptyPatient);
    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  // Search and filter patients
  const filteredPatients = patients.filter((p) => {
    return (
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (selectedWard === "" || p.ward === selectedWard) &&
      (selectedDepartment === "" ||
        p.department === selectedDepartment) &&
      (selectedDoctor === "" || p.doctor === selectedDoctor)
    );
  });

  // Dashboard counts
  const totalPatients = patients.length;

  const admittedPatients = patients.filter(
    (p) => p.status === "Admitted"
  ).length;

  const dischargedPatients = patients.filter(
    (p) => p.status === "Discharged"
  ).length;

  return (
    <div className="app">
      <header className="header">
        <h1>Patient Management System</h1>
        <p>Manage hospital patient admissions</p>
      </header>

      <main className="container">
        <div className="page-title">
          <h2>Patient Management</h2>

          <button
            className="add-btn"
            onClick={() => {
              handleCancel();
              setShowForm(true);
            }}
          >
            + Add Patient
          </button>
        </div>

        {error && (
          <p style={{ color: "red", marginBottom: "15px" }}>
            {error}
          </p>
        )}

        <div className="stats">
          <div className="stat-card">
            <h3>Total Patients</h3>
            <p>{totalPatients}</p>
          </div>

          <div className="stat-card">
            <h3>Admitted</h3>
            <p>{admittedPatients}</p>
          </div>

          <div className="stat-card">
            <h3>Discharged</h3>
            <p>{dischargedPatients}</p>
          </div>
        </div>

        {showForm && (
          <section className="patient-section form-section">
            <h2>
              {editingId !== null ? "Edit Patient" : "Add New Patient"}
            </h2>

            <form onSubmit={handleSubmit}>
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={patient.name}
                onChange={handleChange}
                pattern="[A-Za-z ]+"
                title="Please enter letters only"
                required
              />

              <label>Age</label>
              <input
                type="number"
                name="age"
                value={patient.age}
                onChange={handleChange}
                min="0"
                max="120"
                required
              />

              <label>Gender</label>
              <select
                name="gender"
                value={patient.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select Gender</option>
                {genders.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <label>Ward</label>
              <select
                name="ward"
                value={patient.ward}
                onChange={handleChange}
                required
              >
                <option value="">Select Ward</option>
                {wards.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <label>Department</label>
              <select
                name="department"
                value={patient.department}
                onChange={handleChange}
                required
              >
                <option value="">Select Department</option>
                {departments.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <label>Doctor</label>
              <select
                name="doctor"
                value={patient.doctor}
                onChange={handleChange}
                required
              >
                <option value="">Select Doctor</option>
                {doctors.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>

              <label>Admission Date</label>
              <input
                type="date"
                name="admissionDate"
                value={patient.admissionDate}
                onChange={handleChange}
                max={new Date().toLocaleDateString("en-CA")}
                required
              />

              <label>Status</label>
              <select
                name="status"
                value={patient.status}
                onChange={handleChange}
                required
              >
                <option value="Admitted">Admitted</option>
                <option value="Discharged">Discharged</option>
              </select>

              <div className="form-buttons">
                <button type="submit" className="add-btn">
                  {editingId !== null ? "Update Patient" : "Save Patient"}
                </button>

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="patient-section">
          <h2>Patient List</h2>

          <div className="filters">
            <input
              type="text"
              placeholder="Search patient by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              value={selectedWard}
              onChange={(e) => setSelectedWard(e.target.value)}
            >
              <option value="">All Wards</option>
              {wards.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
            >
              <option value="">All Doctors</option>
              {doctors.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setSearchTerm("");
                setSelectedWard("");
                setSelectedDepartment("");
                setSelectedDoctor("");
              }}
            >
              Clear Filters
            </button>
          </div>

          {loading ? (
            <p>Loading patients...</p>
          ) : patients.length === 0 ? (
            <p>No patients available.</p>
          ) : filteredPatients.length === 0 ? (
            <p>No matching patients found.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Ward</th>
                    <th>Department</th>
                    <th>Doctor</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredPatients.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.age}</td>
                      <td>{p.ward}</td>
                      <td>{p.department}</td>
                      <td>{p.doctor}</td>
                      <td>{p.status}</td>
                      <td>
                        <button onClick={() => handleEdit(p)}>
                          Edit
                        </button>

                        {p.status === "Admitted" && (
                          <button onClick={() => handleDischarge(p.id)}>
                            Discharge
                          </button>
                        )}

                        <button onClick={() => handleDelete(p.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
