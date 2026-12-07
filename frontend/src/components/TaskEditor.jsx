import { useEffect, useState } from "react";

export default function TaskEditor({ task, onSave, onClose, saving }) {
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [status, setStatus] = useState(task?.status || "Pending");
  const [error, setError] = useState("");

  useEffect(() => {
    setTitle(task?.title || "");
    setDescription(task?.description || "");
    setStatus(task?.status || "Pending");
    setError("");
  }, [task]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    try {
      await onSave({
        title: title.trim(),
        description: description.trim(),
        status,
      });
    } catch (err) {
      setError(err.message || "Could not save the task.");
    }
  }

  return (
    <div className="modal-backdrop">
      <section className="editor-card" role="dialog" aria-modal="true">
        <h2>{task ? "Edit task" : "Add a task"}</h2>

        <form onSubmit={handleSubmit} className="editor-form">
          <label>
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
            />
          </label>

          <label>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              maxLength={2000}
            />
          </label>

          <label>
            Status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="editor-actions">
            <button type="button" className="button" onClick={onClose}>
              Cancel
            </button>
            <button className="button button-primary" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}