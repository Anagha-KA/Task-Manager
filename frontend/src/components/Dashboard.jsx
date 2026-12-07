import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import TaskEditor from "./TaskEditor";

export default function Dashboard() {
  const { user, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function getTasks() {
      try {
        const response = await api.get("/tasks");
        setTasks(response.data.tasks);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load tasks.");
      } finally {
        setLoading(false);
      }
    }

    getTasks();
  }, []);

  function addTask() {
    setTaskToEdit(null);
    setShowEditor(true);
  }

  function editTask(task) {
    setTaskToEdit(task);
    setShowEditor(true);
  }

  async function saveTask(taskDetails) {
    setSaving(true);
    setError("");

    try {
      if (taskToEdit) {
        const response = await api.patch(
          `/tasks/${taskToEdit._id}`,
          taskDetails
        );

        setTasks((currentTasks) =>
          currentTasks.map((task) =>
            task._id === taskToEdit._id ? response.data.task : task
          )
        );
      } else {
        const response = await api.post("/tasks", taskDetails);
        setTasks((currentTasks) => [response.data.task, ...currentTasks]);
      }

      setShowEditor(false);
    } catch (err) {
      throw new Error(err.response?.data?.message || "Could not save task.");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(task) {
    const newStatus =
      task.status === "Pending" ? "Completed" : "Pending";

    try {
      const response = await api.patch(`/tasks/${task._id}`, {
        status: newStatus,
      });

      setTasks((currentTasks) =>
        currentTasks.map((item) =>
          item._id === task._id ? response.data.task : item
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not update task.");
    }
  }

  async function deleteTask(task) {
    const shouldDelete = window.confirm(`Delete "${task.title}"?`);

    if (!shouldDelete) return;

    try {
      await api.delete(`/tasks/${task._id}`);
      setTasks((currentTasks) =>
        currentTasks.filter((item) => item._id !== task._id)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task.");
    }
  }

  const visibleTasks =
    filter === "All"
      ? tasks
      : tasks.filter((task) => task.status === filter);

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <strong>Task Manager</strong>
        <div className="topbar-right">
          <span className="user-greeting">{user?.name}</span>
          <button className="button button-quiet" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <section className="dashboard-content">
        <div className="welcome-row">
          <div>
            <h1>My tasks</h1>
            <p className="welcome-copy">Add tasks and keep track of your work.</p>
          </div>
          <button className="button button-primary" onClick={addTask}>
            Add task
          </button>
        </div>

        <div className="tasks-heading">
          <div>
            <h2>Tasks</h2>
            <p>{tasks.length} total</p>
          </div>

          <div className="filter-tabs">
            {["All", "Pending", "Completed"].map((status) => (
              <button
                key={status}
                className={filter === status ? "filter-tab active" : "filter-tab"}
                onClick={() => setFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="notice-error">{error}</p>}

        {loading ? (
          <p>Loading tasks...</p>
        ) : visibleTasks.length === 0 ? (
          <p>No tasks to show.</p>
        ) : (
          <div className="task-list">
            {visibleTasks.map((task) => (
              <article className="task-card" key={task._id}>
                <div className="task-main">
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                  <span>{task.status}</span>
                </div>

                <div className="task-actions">
                  <button
                    className="button button-quiet"
                    onClick={() => changeStatus(task)}
                  >
                    Mark {task.status === "Pending" ? "completed" : "pending"}
                  </button>
                  <button
                    className="button button-quiet"
                    onClick={() => editTask(task)}
                  >
                    Edit
                  </button>
                  <button
                    className="button button-quiet"
                    onClick={() => deleteTask(task)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {showEditor && (
        <TaskEditor
          task={taskToEdit}
          onSave={saveTask}
          onClose={() => setShowEditor(false)}
          saving={saving}
        />
      )}
    </main>
  );
}