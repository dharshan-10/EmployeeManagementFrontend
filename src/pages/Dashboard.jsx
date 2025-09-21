import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Dashboard.css";

function Dashboard() {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");
  const [employeeId, setEmployeeId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [file, setFile] = useState(null);
  const [review, setReview] = useState("");

  const navigate = useNavigate();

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
        setEmployeeId(data.employeeId || null);

        if (!data.employeeId) return;

        fetch(
          `http://localhost:8080/employee/getTasks?EmployeeId=${data.employeeId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        )
          .then((res) => res.json())
          .then((tasksData) => setTasks(tasksData || []))
          .catch((err) => console.error("Failed to fetch tasks:", err));
      })
      .catch(() => {
        localStorage.removeItem("jwt");
        navigate("/login");
      });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("jwt");
    navigate("/login");
  };

  const handleUpdateClick = (task) => {
    setSelectedTask(task);
    setFile(null);
    setReview("");
    setShowPopup(true);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.size > 60 * 1024) {
      alert("File size must be less than 60 KB");
      e.target.value = null;
      setFile(null);
      return;
    }
    setFile(selectedFile);
  };

  const handleSubmitUpdate = async () => {
    if (!selectedTask) return;

    const token = localStorage.getItem("jwt");
    if (!token) {
      alert("Token missing. Please login again.");
      navigate("/login");
      return;
    }

    if (!file) {
      alert("Please select a valid file (<60 KB).");
      return;
    }

    if (!review.trim()) {
      alert("Please enter your review/remarks.");
      return;
    }

    const formData = new FormData();
    formData.append("taskId", selectedTask.taskId);
    formData.append("file", file);
    formData.append("review", review);

    try {
      const res = await fetch("http://localhost:8080/employee/updateProof", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`Failed to update task: ${res.status}`);
      }

      alert("Task updated successfully!");
      setShowPopup(false);

      // Refresh tasks
      const updatedTasks = await fetch(
        `http://localhost:8080/employee/getTasks?EmployeeId=${employeeId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      ).then((res) => res.json());

      setTasks(updatedTasks);
    } catch (err) {
      console.error("Error updating task:", err);
      alert("Error updating task");
    }
  };

  const completedTasks = tasks.filter((t) => t.taskCompletionStatus);
  const pendingTasks = tasks.filter((t) => !t.taskCompletionStatus);
  const totalTasks = tasks.length;

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">
        Welcome, {username} ({role})
      </h1>
      <button onClick={handleLogout} style={{ marginBottom: "1rem" }}>
        Logout
      </button>

      {/* Task Summary */}
      <div className="task-summary-container">
        <div className="summary-card total">
          <h3>Total Tasks</h3>
          <p>{totalTasks}</p>
        </div>

        <div className="summary-card completed">
          <h3>Completed</h3>
          <p>{completedTasks.length}</p>
          <div className="task-ids">
            {completedTasks.map((t) => (
              <span key={t.taskId} className="task-id">
                {t.taskId}
              </span>
            ))}
          </div>
        </div>

        <div className="summary-card pending">
          <h3>Pending</h3>
          <p>{pendingTasks.length}</p>
          <div className="task-ids">
            {pendingTasks.map((t) => (
              <span key={t.taskId} className="task-id">
                {t.taskId}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Task Details Table */}
      <div className="task-details">
        <h2>Task Details</h2>
        <table>
          <thead>
            <tr>
              <th>Task ID</th>
              <th>Task Name</th>
              <th>Description</th>
              <th>Assigned By</th>
              <th>Assigned To</th>
              <th>Assigned Date</th>
              <th>Due Date</th>
              <th>Remarks</th>
              <th>Feedback</th>
              <th>Status</th>
              <th>Progress</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.taskId}>
                <td>{task.taskId}</td>
                <td>{task.taskName}</td>
                <td>{task.taskDescription}</td>
                <td>{task.taskAssignedBy}</td>
                <td>{task.taskAssignedTo}</td>
                <td>{task.taskAssignedDate}</td>
                <td>{task.taskDueDate}</td>
                <td>{task.taskRemarks || "—"}</td>
                <td>{task.taskFeedback || "—"}</td>
                <td>
                  {task.taskCompletionStatus ? (
                    <span className="status completed">Completed</span>
                  ) : (
                    <span className="status pending">Pending</span>
                  )}
                </td>
                <td>{task.taskProgress}%</td>
                <td>
                  {!task.taskCompletionStatus ? (
                    <button
                      className="update-btn"
                      onClick={() => handleUpdateClick(task)}
                    >
                      Update Task
                    </button>
                  ) : (
                    <span>Action Done</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Update Task Popup */}
      {showPopup && (
        <div className="popup-overlay">
          <div className="popup">
            <h2>Update Task</h2>
            <label>
              Upload Proof:
              <input
                type="file"
                accept=".pdf,.jpg,.png"
                onChange={handleFileChange}
              />
            </label>

            <label>
              Enter Review/Remarks:
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                rows="4"
                placeholder="Write your review about the task..."
                style={{ width: "100%", marginTop: "8px" }}
              />
            </label>

            <div className="popup-actions">
              <button onClick={handleSubmitUpdate} className="submit-btn">
                Submit
              </button>
              <button
                onClick={() => setShowPopup(false)}
                className="cancel-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
