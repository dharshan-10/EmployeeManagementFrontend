import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/EmployeeDetails.css";

function EmployeeDetails() {
  const { id } = useParams();
  const [tasks, setTasks] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTask, setNewTask] = useState({
    taskName: "",
    taskDescription: "",
    taskDueDate: "",
  });

  const [statusForm, setStatusForm] = useState({
    open: false,
    taskId: null,
    action: "",
    remarks: "",
    feedback: "",
  });

  const [proofUrl, setProofUrl] = useState(null); // ✅ state for proof modal
  const navigate = useNavigate();

  // Fetch tasks
  useEffect(() => {
    const token = localStorage.getItem("jwt");
    fetch(`http://localhost:8080/employee/getTasks?EmployeeId=${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch tasks");
        return res.json();
      })
      .then((data) => setTasks(data))
      .catch((err) => console.error("Error fetching tasks:", err));
  }, [id]);

  // Handle add task
  const handleAddTask = async () => {
    const token = localStorage.getItem("jwt");
    const taskPayload = {
      taskName: newTask.taskName,
      taskDescription: newTask.taskDescription,
      taskDueDate: newTask.taskDueDate,
    };

    try {
      const res = await fetch(
        `http://localhost:8080/admin/addTask?EmployeeId=${id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(taskPayload),
        }
      );

      if (!res.ok) throw new Error("Failed to add task");

      const savedTask = await res.json();
      setTasks((prev) => [...prev, savedTask]);
      setShowAddForm(false);
      setNewTask({ taskName: "", taskDescription: "", taskDueDate: "" });
    } catch (error) {
      console.error("Error adding task:", error);
      alert("Failed to add task. Check console for details.");
    }
  };

  // Open status form
  const openStatusForm = (taskId, action) => {
    setStatusForm({
      open: true,
      taskId,
      action,
      remarks: "",
      feedback: "",
    });
  };

  // Submit status form
  const submitStatusUpdate = async () => {
    const { taskId, action, remarks, feedback } = statusForm;
    if (!remarks || !feedback) {
      alert("Please fill in both remarks and feedback.");
      return;
    }

    const payload = {
      employeeId: parseInt(id),
      taskId,
      taskRemarks: remarks,
      taskFeedback: feedback,
      reviewStatus: action === "completed",
      completionStatus: action === "completed",
    };

    const token = localStorage.getItem("jwt");
    try {
      const res = await fetch("http://localhost:8080/admin/updateStatus", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to update status");

      setTasks((prev) =>
        prev.map((task) =>
          task.taskId === taskId
            ? {
                ...task,
                taskCompletionStatus: payload.completionStatus,
                taskRemarks: remarks,
                taskFeedback: feedback,
              }
            : task
        )
      );

      setStatusForm({
        open: false,
        taskId: null,
        action: "",
        remarks: "",
        feedback: "",
      });
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  // ✅ Handle proof file preview (popup modal instead of download)
  const handleViewProof = (taskId) => {
    const token = localStorage.getItem("jwt");
    fetch(`http://localhost:8080/employee/getProof?taskId=${taskId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch proof");
        return res.blob();
      })
      .then((blob) => {
        const fileURL = URL.createObjectURL(blob);
        setProofUrl(fileURL); // open modal with file preview
      })
      .catch((err) => console.error("Error fetching proof:", err));
  };

  const closeProofModal = () => {
    setProofUrl(null);
  };

  return (
    <div className="employee-tasks-container">
      {/* Header */}
      <div className="header-row">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h2>Employee Task Details</h2>
        <button
          className="add-task-btn"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          Add Task
        </button>
      </div>

      {/* Add Task Form */}
      {showAddForm && (
        <div className="add-task-form">
          <input
            type="text"
            placeholder="Task Name"
            value={newTask.taskName}
            onChange={(e) =>
              setNewTask({ ...newTask, taskName: e.target.value })
            }
          />
          <textarea
            placeholder="Task Description"
            value={newTask.taskDescription}
            onChange={(e) =>
              setNewTask({ ...newTask, taskDescription: e.target.value })
            }
          />
          <input
            type="date"
            value={newTask.taskDueDate}
            onChange={(e) =>
              setNewTask({ ...newTask, taskDueDate: e.target.value })
            }
          />
          <div className="form-buttons">
            <button onClick={handleAddTask}>Save Task</button>
            <button
              className="cancel-btn"
              onClick={() => setShowAddForm(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Status Form */}
      {statusForm.open && (
        <div className="status-form-popup">
          <h3>
            {statusForm.action === "completed"
              ? "Mark as Completed"
              : "Reject Task"}
          </h3>
          <textarea
            placeholder="Enter Remarks"
            value={statusForm.remarks}
            onChange={(e) =>
              setStatusForm({ ...statusForm, remarks: e.target.value })
            }
          />
          <textarea
            placeholder="Enter Feedback"
            value={statusForm.feedback}
            onChange={(e) =>
              setStatusForm({ ...statusForm, feedback: e.target.value })
            }
          />
          <div className="form-buttons">
            <button onClick={submitStatusUpdate}>Submit</button>
            <button
              className="cancel-btn"
              onClick={() =>
                setStatusForm({
                  open: false,
                  taskId: null,
                  action: "",
                  remarks: "",
                  feedback: "",
                })
              }
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Tasks Table */}
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Task ID</th>
              <th>Task Name</th>
              <th>Description</th>
              <th>Assigned To</th>
              <th>Assigned By</th>
              <th>Assigned Date</th>
              <th>Due Date</th>
              <th>Remarks</th>
              <th>Feedback</th>
              <th>Proof</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.taskId}>
                <td>{task.taskId}</td>
                <td>{task.taskName}</td>
                <td>{task.taskDescription}</td>
                <td>{task.taskAssignedTo}</td>
                <td>{task.taskAssignedBy}</td>
                <td>{task.taskAssignedDate}</td>
                <td>{task.taskDueDate}</td>
                <td>{task.taskRemarks}</td>
                <td>{task.taskFeedback}</td>
                <td>
                  <button
                    className="download-btn"
                    onClick={() => handleViewProof(task.taskId)}
                  >
                    Proof
                  </button>
                </td>
                <td>
                  {task.taskCompletionStatus ? (
                    <span className="status-completed">Completed</span>
                  ) : (
                    <div className="status-buttons">
                      <button
                        className="complete-btn"
                        onClick={() =>
                          openStatusForm(task.taskId, "completed")
                        }
                      >
                        Complete
                      </button>
                      <button
                        className="reject-btn"
                        onClick={() =>
                          openStatusForm(task.taskId, "rejected")
                        }
                      >
                        Reject
                      </button>
                      {task.taskRemarks && !task.taskCompletionStatus && (
                        <button
                          className="mark-complete-btn"
                          onClick={() =>
                            openStatusForm(task.taskId, "completed")
                          }
                        >
                          Mark as Complete
                        </button>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ Proof Modal */}
      {proofUrl && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="close-btn" onClick={closeProofModal}>
              ✖
            </button>
            <iframe
              src={proofUrl}
              title="Proof Preview"
              width="100%"
              height="500px"
              style={{ border: "none" }}
            ></iframe>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeDetails;
