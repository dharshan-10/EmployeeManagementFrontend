// import { useEffect, useState } from "react";
// import { FaUser } from "react-icons/fa";
// import { useNavigate } from "react-router-dom";
// import "../styles/AdminDashboard.css";

// function AdminDashboard() {
//   const [username, setUsername] = useState("");
//   const [role, setRole] = useState("");
//   const [employees, setEmployees] = useState([]);
//   const [tasks, setTasks] = useState([]);
//   const [activeTab, setActiveTab] = useState("dashboard");
//   const [newEmployee, setNewEmployee] = useState({
//     employeeName: "",
//     employeeEmail: "",
//     employeePhone: "",
//     employeeGender: "",
//     employeeSalary: "",
//     employeeRole: "",
//     employeeAddress: "",
//     employeeTasks: [],
//   });

//   const navigate = useNavigate();

//   // Fetch user info on load
//   useEffect(() => {
//     const token = localStorage.getItem("jwt");
//     if (!token) {
//       navigate("/login");
//       return;
//     }

//     fetch("http://localhost:8080/", {
//       headers: { Authorization: `Bearer ${token}` },
//     })
//       .then((res) => res.json())
//       .then((data) => {
//         setUsername(data.username || "");
//         setRole(data.role || "");
//         if (activeTab === "dashboard") fetchTasks(data.username, token);
//       })
//       .catch(() => {
//         localStorage.removeItem("jwt");
//         navigate("/login");
//       });
//   }, [navigate, activeTab]);

//   const fetchTasks = (username, token) => {
//     fetch(`http://localhost:8080/admin/getAssignedTasks?username=${username}`, {
//       headers: { Authorization: `Bearer ${token}` },
//     })
//       .then((res) => res.json())
//       .then((data) => setTasks(data || []))
//       .catch((err) => console.error("Failed to fetch tasks:", err));
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("jwt");
//     navigate("/login");
//   };

//   const handleGetAllEmployees = () => {
//     const token = localStorage.getItem("jwt");
//     if (!token) {
//       alert("No token found. Please login again.");
//       navigate("/login");
//       return;
//     }

//     fetch("http://localhost:8080/admin/getEmployees", {
//       method: "GET",
//       headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
//     })
//       .then((res) => res.json())
//       .then((data) => setEmployees(data || []))
//       .catch((err) => {
//         console.error(err);
//         alert("⚠️ Unable to fetch employees. Please try again later.");
//       });
//   };

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setNewEmployee((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleAddEmployee = (e) => {
//     e.preventDefault();
//     const token = localStorage.getItem("jwt");
//     if (!token) {
//       alert("No token found. Please login again.");
//       navigate("/login");
//       return;
//     }

//     fetch("http://localhost:8080/admin/addEmployee", {
//       method: "POST",
//       headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
//       body: JSON.stringify(newEmployee),
//     })
//       .then((res) => res.json())
//       .then((data) => {
//         if (data.success) {
//           alert(`✅ ${data.message}`);
//           setNewEmployee({
//             employeeName: "",
//             employeeEmail: "",
//             employeePhone: "",
//             employeeGender: "",
//             employeeSalary: "",
//             employeeRole: "",
//             employeeAddress: "",
//             employeeTasks: [],
//           });
//           setActiveTab("employees");
//           handleGetAllEmployees();
//         } else {
//           alert(`⚠️ ${data.message}`);
//         }
//       })
//       .catch((err) => {
//         console.error(err);
//         alert("⚠️ Unable to add employee. Please try again.");
//       });
//   };

//   // Task summary counts
//   const totalTasks = tasks.length;
//   const completedTasks = tasks.filter((t) => t.taskCompletionStatus).length;
//   const pendingTasks = totalTasks - completedTasks;

//   return (
//     <div className="admin-dashboard-container">
//       {/* Header */}
//       <div className="admin-header">
//         <div className="user-info-section">
//           <FaUser className="user-icon" />
//           <span className="user-info">{username} ({role})</span>
//         </div>

//         <div className="admin-buttons">
//           <button
//             className={activeTab === "dashboard" ? "active-btn" : ""}
//             onClick={() => setActiveTab("dashboard")}
//           >
//             Home
//           </button>
//           <button
//             className={activeTab === "employees" ? "active-btn" : ""}
//             onClick={() => {
//               setActiveTab("employees");
//               handleGetAllEmployees();
//             }}
//           >
//             All Employees
//           </button>
//           <button
//             className={activeTab === "addEmployee" ? "active-btn" : ""}
//             onClick={() => setActiveTab("addEmployee")}
//           >
//             Add Employee
//           </button>
//           <button onClick={handleLogout} className="logout-btn">
//             Logout
//           </button>
//         </div>
//       </div>

//       {/* Page Content */}
//       <div className="admin-content">
//         {activeTab === "dashboard" && (
//           <>
//             <h1 className="dashboard-title">Welcome Admin, {username}</h1>

//             {/* Task Summary Cards */}
//             <div className="task-summary-container">
//               <div className="summary-card total">
//                 <h3>Total Tasks</h3>
//                 <div>{totalTasks}</div>
//                 <div className="task-ids">
//                   {tasks.map((t) => (
//                     <span key={t.taskId} className="task-id">{t.taskId}</span>
//                   ))}
//                 </div>
//               </div>

//               <div className="summary-card completed">
//                 <h3>Completed</h3>
//                 <div>{completedTasks}</div>
//                 <div className="task-ids">
//                   {tasks.filter((t) => t.taskCompletionStatus).map((t) => (
//                     <span key={t.taskId} className="task-id">{t.taskId}</span>
//                   ))}
//                 </div>
//               </div>

//               <div className="summary-card pending">
//                 <h3>Pending</h3>
//                 <div>{pendingTasks}</div>
//                 <div className="task-ids">
//                   {tasks.filter((t) => !t.taskCompletionStatus).map((t) => (
//                     <span key={t.taskId} className="task-id">{t.taskId}</span>
//                   ))}
//                 </div>
//               </div>
//             </div>

//             {/* All Tasks Table */}
//             <div className="user-details">
//               <h2>All Assigned Tasks</h2>
//               {tasks.length > 0 ? (
//                 <table>
//                   <thead>
//                     <tr>
//                       <th>ID</th>
//                       <th>Name</th>
//                       <th>Description</th>
//                       <th>Assigned By</th>
//                       <th>Assigned To</th>
//                       <th>Assigned Date</th>
//                       <th>Due Date</th>
//                       <th>Status</th>
//                       <th>Progress</th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {tasks.map((t) => (
//                       <tr key={t.taskId}>
//                         <td>{t.taskId}</td>
//                         <td>{t.taskName}</td>
//                         <td>{t.taskDescription}</td>
//                         <td>{t.taskAssignedBy}</td>
//                         <td>{t.taskAssignedTo}</td>
//                         <td>{t.taskAssignedDate}</td>
//                         <td>{t.taskDueDate}</td>
//                         <td>
//                           {t.taskCompletionStatus ? (
//                             <span className="status completed">Completed</span>
//                           ) : (
//                             <span className="status pending">Pending</span>
//                           )}
//                         </td>
//                         <td>{t.taskProgress}%</td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               ) : (
//                 <p className="empty-message">No tasks assigned yet.</p>
//               )}
//             </div>
//           </>
//         )}

//         {activeTab === "employees" && (
//           <div className="user-details">
//             <h2>Employees</h2>
//             {employees.length > 0 ? (
//               <table>
//                 <thead>
//                   <tr>
//                     <th>ID</th>
//                     <th>Name</th>
//                     <th>Email</th>
//                     <th>Phone</th>
//                     <th>Gender</th>
//                     <th>Salary</th>
//                     <th>Role</th>
//                     <th>Address</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {employees.map((emp) => (
//                     <tr
//                       key={emp.employeeId}
//                       onClick={() => navigate(`/employee/${emp.employeeId}`)}
//                       style={{ cursor: "pointer" }}
//                     >
//                       <td>{emp.employeeId}</td>
//                       <td>{emp.employeeName}</td>
//                       <td>{emp.employeeEmail}</td>
//                       <td>{emp.employeePhone}</td>
//                       <td>{emp.employeeGender}</td>
//                       <td>{emp.employeeSalary}</td>
//                       <td>{emp.employeeRole}</td>
//                       <td>{emp.employeeAddress}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             ) : (
//               <p className="empty-message">
//                 No employees found. Click "Add Employee" to create one.
//               </p>
//             )}
//           </div>
//         )}

//         {activeTab === "addEmployee" && (
//           <div className="add-employee">
//             <h2>Add New Employee</h2>
//             <form onSubmit={handleAddEmployee} className="add-employee-form">
//               <input
//                 type="text"
//                 name="employeeName"
//                 placeholder="Name"
//                 value={newEmployee.employeeName}
//                 onChange={handleInputChange}
//                 required
//               />
//               <input
//                 type="email"
//                 name="employeeEmail"
//                 placeholder="Email"
//                 value={newEmployee.employeeEmail}
//                 onChange={handleInputChange}
//                 required
//               />
//               <input
//                 type="text"
//                 name="employeePhone"
//                 placeholder="Phone"
//                 value={newEmployee.employeePhone}
//                 onChange={handleInputChange}
//                 required
//               />
//               <select
//                 name="employeeGender"
//                 value={newEmployee.employeeGender}
//                 onChange={handleInputChange}
//               >
//                 <option value="">Select an option</option>
//                 <option value="Male">Male</option>
//                 <option value="Female">Female</option>
//               </select>
//               <input
//                 type="number"
//                 name="employeeSalary"
//                 placeholder="Salary"
//                 value={newEmployee.employeeSalary}
//                 onChange={handleInputChange}
//                 required
//               />
//               <select
//                 name="employeeRole"
//                 value={newEmployee.employeeRole}
//                 onChange={handleInputChange}
//               >
//                 <option value="">Select an option</option>
//                 <option value="sde1">sde1</option>
//                 <option value="sde2">sde2</option>
//                 <option value="tester">tester</option>
//                 <option value="admin">admin</option>
//               </select>
//               <input
//                 type="text"
//                 name="employeeAddress"
//                 placeholder="Address"
//                 value={newEmployee.employeeAddress}
//                 onChange={handleInputChange}
//                 required
//               />
//               <div className="form-buttons">
//                 <button type="submit">Add Employee</button>
//                 <button
//                   type="button"
//                   className="cancel-btn"
//                   onClick={() => {
//                     setNewEmployee({
//                       employeeName: "",
//                       employeeEmail: "",
//                       employeePhone: "",
//                       employeeGender: "Male",
//                       employeeSalary: "",
//                       employeeRole: "sde1",
//                       employeeAddress: "",
//                       employeeTasks: [],
//                     });
//                     setActiveTab("employees");
//                   }}
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </form>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// export default AdminDashboard;


import { useEffect, useState } from "react";
import { FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "../styles/AdminDashboard.css";

function AdminDashboard() {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [newEmployee, setNewEmployee] = useState({
    employeeName: "",
    employeeEmail: "",
    employeePhone: "",
    employeeGender: "",
    employeeSalary: "",
    employeeRole: "",
    employeeAddress: "",
    employeeTasks: [],
  });

  const navigate = useNavigate();

  // Fetch user info on load
  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (!token) {
      navigate("/login");
      return;
    }

    fetch("http://localhost:8080/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setUsername(data.username || "");
        setRole(data.role || "");
        if (activeTab === "dashboard") fetchTasks(data.username, token);
      })
      .catch(() => {
        localStorage.removeItem("jwt");
        navigate("/login");
      });
  }, [navigate, activeTab]);

  // Fetch tasks assigned by this admin
  const fetchTasks = (username, token) => {
    fetch(`http://localhost:8080/admin/getAssignedTasks?username=${username}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setTasks(data || []))
      .catch((err) => console.error("Failed to fetch tasks:", err));
  };

  const handleLogout = () => {
    localStorage.removeItem("jwt");
    navigate("/login");
  };

  const handleGetAllEmployees = () => {
    const token = localStorage.getItem("jwt");
    if (!token) {
      alert("No token found. Please login again.");
      navigate("/login");
      return;
    }

    fetch("http://localhost:8080/admin/getEmployees", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    })
      .then((res) => res.json())
      .then((data) => setEmployees(data || []))
      .catch((err) => {
        console.error(err);
        alert("⚠️ Unable to fetch employees. Please try again later.");
      });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEmployee((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddEmployee = (e) => {
    e.preventDefault();
    const token = localStorage.getItem("jwt");
    if (!token) {
      alert("No token found. Please login again.");
      navigate("/login");
      return;
    }

    fetch("http://localhost:8080/admin/addEmployee", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(newEmployee),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          alert(`✅ ${data.message}`);
          setNewEmployee({
            employeeName: "",
            employeeEmail: "",
            employeePhone: "",
            employeeGender: "",
            employeeSalary: "",
            employeeRole: "",
            employeeAddress: "",
            employeeTasks: [],
          });
          setActiveTab("employees");
          handleGetAllEmployees();
        } else {
          alert(`⚠️ ${data.message}`);
        }
      })
      .catch((err) => {
        console.error(err);
        alert("⚠️ Unable to add employee. Please try again.");
      });
  };

  // Task summary counts
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.taskCompletionStatus).length;
  const pendingTasks = totalTasks - completedTasks;

  return (
    <div className="admin-dashboard-container">
      {/* Header */}
      <div className="admin-header">
        <div className="user-info-section">
          <FaUser className="user-icon" />
          <span className="user-info">{username} ({role})</span>
        </div>

        <div className="admin-buttons">
          <button
            className={activeTab === "dashboard" ? "active-btn" : ""}
            onClick={() => setActiveTab("dashboard")}
          >
            Home
          </button>
          <button
            className={activeTab === "employees" ? "active-btn" : ""}
            onClick={() => {
              setActiveTab("employees");
              handleGetAllEmployees();
            }}
          >
            All Employees
          </button>
          <button
            className={activeTab === "addEmployee" ? "active-btn" : ""}
            onClick={() => setActiveTab("addEmployee")}
          >
            Add Employee
          </button>
          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </div>

      {/* Page Content */}
      <div className="admin-content">
        {activeTab === "dashboard" && (
          <>
            <h1 className="dashboard-title">Welcome Admin, {username}</h1>

            {/* Task Summary Cards */}
            <div className="task-summary-container">
              <div className="summary-card total">
                <h3>Total Tasks</h3>
                <div>{totalTasks}</div>
              </div>

              <div className="summary-card completed">
                <h3>Completed</h3>
                <div>{completedTasks}</div>
              </div>

              <div className="summary-card pending">
                <h3>Pending</h3>
                <div>{pendingTasks}</div>
              </div>
            </div>

            {/* All Tasks Table */}
            <div className="user-details">
              <h2>All Assigned Tasks</h2>
              {tasks.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Description</th>
                      <th>Assigned By</th>
                      <th>Assigned To</th>
                      <th>Assigned Date</th>
                      <th>Due Date</th>
                      <th>Status</th>
                      <th>Progress</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map((t) => (
                      <tr
                        key={t.taskId}
                        onClick={() => navigate(`/task/${t.taskId}`)}
                        style={{ cursor: "pointer" }}
                      >
                        <td>{t.taskId}</td>
                        <td>{t.taskName}</td>
                        <td>{t.taskDescription}</td>
                        <td>{t.taskAssignedBy}</td>
                        <td>{t.taskAssignedTo}</td>
                        <td>{t.taskAssignedDate}</td>
                        <td>{t.taskDueDate}</td>
                        <td>
                          {t.taskCompletionStatus ? (
                            <span className="status completed">Completed</span>
                          ) : (
                            <span className="status pending">Pending</span>
                          )}
                        </td>
                        <td>{t.taskProgress}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="empty-message">No tasks assigned yet.</p>
              )}
            </div>
          </>
        )}

        {activeTab === "employees" && (
          <div className="user-details">
            <h2>Employees</h2>
            {employees.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Gender</th>
                    <th>Salary</th>
                    <th>Role</th>
                    <th>Address</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr
                      key={emp.employeeId}
                      onClick={() => navigate(`/employee/${emp.employeeId}`)}
                      style={{ cursor: "pointer" }}
                    >
                      <td>{emp.employeeId}</td>
                      <td>{emp.employeeName}</td>
                      <td>{emp.employeeEmail}</td>
                      <td>{emp.employeePhone}</td>
                      <td>{emp.employeeGender}</td>
                      <td>{emp.employeeSalary}</td>
                      <td>{emp.employeeRole}</td>
                      <td>{emp.employeeAddress}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="empty-message">
                No employees found. Click "Add Employee" to create one.
              </p>
            )}
          </div>
        )}

        {activeTab === "addEmployee" && (
          <div className="add-employee">
            <h2>Add New Employee</h2>
            <form onSubmit={handleAddEmployee} className="add-employee-form">
              <input
                type="text"
                name="employeeName"
                placeholder="Name"
                value={newEmployee.employeeName}
                onChange={handleInputChange}
                required
              />
              <input
                type="email"
                name="employeeEmail"
                placeholder="Email"
                value={newEmployee.employeeEmail}
                onChange={handleInputChange}
                required
              />
              <input
                type="text"
                name="employeePhone"
                placeholder="Phone"
                value={newEmployee.employeePhone}
                onChange={handleInputChange}
                required
              />
              <select
                name="employeeGender"
                value={newEmployee.employeeGender}
                onChange={handleInputChange}
              >
                <option value="">Select an option</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <input
                type="number"
                name="employeeSalary"
                placeholder="Salary"
                value={newEmployee.employeeSalary}
                onChange={handleInputChange}
                required
              />
              <select
                name="employeeRole"
                value={newEmployee.employeeRole}
                onChange={handleInputChange}
              >
                <option value="">Select an option</option>
                <option value="sde1">sde1</option>
                <option value="sde2">sde2</option>
                <option value="tester">tester</option>
                <option value="admin">admin</option>
              </select>
              <input
                type="text"
                name="employeeAddress"
                placeholder="Address"
                value={newEmployee.employeeAddress}
                onChange={handleInputChange}
                required
              />
              <div className="form-buttons">
                <button type="submit">Add Employee</button>
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setNewEmployee({
                      employeeName: "",
                      employeeEmail: "",
                      employeePhone: "",
                      employeeGender: "Male",
                      employeeSalary: "",
                      employeeRole: "sde1",
                      employeeAddress: "",
                      employeeTasks: [],
                    });
                    setActiveTab("employees");
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
