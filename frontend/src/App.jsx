import React, { useState } from "react";
import axios from "axios";
import "./App.css";

// Deployed Render backend URL
const API = "https://jwt-student-app-lfsc.onrender.com/api";

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");

    // Login
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API}/login`,
                {
                    username: username,
                    password: password
                }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Login successful!");

            await fetchStudents(receivedToken);

        } catch (error) {
            const errorMessage =
                error.response?.data?.message || "Login failed";

            setMessage(errorMessage);
            alert(errorMessage);
        }
    };

    // Fetch students
    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students);

        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                "Unable to fetch students";

            setMessage(errorMessage);
            alert(errorMessage);
        }
    };

    // Add a student
    const addStudent = async (e) => {
        e.preventDefault();

        try {
            await axios.post(
                `${API}/students`,
                { name, course },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setName("");
            setCourse("");

            setMessage("Student added successfully!");
            alert("Student added successfully!");

            await fetchStudents();

        } catch (error) {
            const errorMessage =
                error.response?.data?.message ||
                "Unable to add student";

            setMessage(errorMessage);
            alert(errorMessage);
        }
    };

    // Delete a student
    const deleteStudent = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await axios.delete(
                `${API}/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await fetchStudents();

            setMessage("Student deleted successfully!");
            alert("Student deleted successfully!");

        } catch (error) {
            const errorMessage =
                error.response?.data?.message || "Delete failed";

            setMessage(errorMessage);
            alert(errorMessage);
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setMessage("Logged out successfully");

        alert("Logged out successfully!");
    };

    return (
        <div className="container">

            <h1>Secure Student Management</h1>

            <p className="message">{message}</p>

            {!token ? (

                // Login form
                <form onSubmit={handleLogin} className="login">

                    <h2>User Login</h2>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>

                </form>

            ) : (

                // Student dashboard
                <div>

                    <h2>Student Dashboard</h2>

                    <p>JWT Authentication Successful!</p>

                    <button onClick={logout}>
                        Logout
                    </button>

                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>

                    {/* Add student form */}
                    <form onSubmit={addStudent} className="add-form">

                        <h3>Add New Student</h3>

                        <input
                            placeholder="Student Name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />

                        <input
                            placeholder="Course"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit">
                            Add Student
                        </button>

                    </form>

                    {/* Student list */}
                    <h3>Student List</h3>

                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {students.map(student => (

                                <tr key={student.id}>

                                    <td>{student.id}</td>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>

                                    <td>
                                        <button
                                            onClick={() =>
                                                deleteStudent(student.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default App;
