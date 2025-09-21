import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../styles/TaskDetails.css";

function TaskDetails() {
  const { id } = useParams(); // task ID from route
  const [task, setTask] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("jwt");
    if (!token) {
      navigate("/login");
      return;
    }

    // Fetch using request param
    fetch(`http://localhost:8080/admin/getTask?taskId=${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to fetch task. Status: ${res.status}`);
        }
        return res.json(); // ResponseEntity<Task> returns the task in the body
      })
      .then((data) => setTask(data))
      .catch((err) => {
        console.error(err);
        setError("Unable to load task. Please try again later.");
      });
  }, [id, navigate]);

  if (error) return <p>{error}</p>;
  if (!task) return <p>Loading...</p>;

  return (
    <div className="task-details-container">
      <h1>Task Details: {task.taskName}</h1>
      <p><strong>Description:</strong> {task.taskDescription}</p>
      <p><strong>Assigned By:</strong> {task.taskAssignedBy}</p>
      <p><strong>Assigned To:</strong> {task.taskAssignedTo}</p>
      <p><strong>Assigned Date:</strong> {task.taskAssignedDate}</p>
      <p><strong>Due Date:</strong> {task.taskDueDate}</p>
      <p>
        <strong>Status:</strong>{" "}
        <span className={task.taskCompletionStatus ? "task-status completed" : "task-status pending"}>
          {task.taskCompletionStatus ? "Completed" : "Pending"}
        </span>
      </p>
      <p><strong>Progress:</strong> {task.taskProgress}%</p>
      <p><strong>Remarks:</strong> {task.taskRemarks || "N/A"}</p>
      <p><strong>Feedback:</strong> {task.taskFeedback || "N/A"}</p>
      <button onClick={() => navigate(-1)}>Back</button>
    </div>
  );
}

export default TaskDetails;
