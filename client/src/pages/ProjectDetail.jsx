import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [memberForm, setMemberForm] = useState({ email: "", name: "" });
  const [taskForm, setTaskForm] = useState({ title: "", description: "", dueDate: "", priority: "Medium", assignee: "", assigneeName: "" });
  const [err, setErr] = useState("");
  const [memberSuccess, setMemberSuccess] = useState("");

  const load = async () => {
    const p = await api.get(`/projects/${id}`);
    setProject(p.data);
    const t = await api.get(`/tasks/project/${id}`);
    setTasks(t.data);
  };
  useEffect(() => { load(); }, [id]);

  if (!project) return <div className="container">Loading...</div>;
  const isAdmin = project.admin._id === user.id;

  const addMember = async (e) => {
    e.preventDefault();
    try {
      setErr("");
      setMemberSuccess("");
      await api.post(`/projects/${id}/members`, { email: memberForm.email, name: memberForm.name });
      setMemberForm({ email: "", name: "" });
      await load();
      setErr("");
      setMemberSuccess("Member added successfully!");
      setTimeout(() => setMemberSuccess(""), 3000);
    } catch (e) { setErr(e.response?.data?.error || "Error"); }
  };

  const removeMember = async (uid) => {
    await api.delete(`/projects/${id}/members/${uid}`); load();
  };

  const createTask = async (e) => {
    e.preventDefault();
    try {
      // If a member is selected from dropdown, use their _id
      // If "manual" is selected, pass null for assignee and use assigneeName for display
      const payload = {
        ...taskForm,
        project: id,
        assignee: taskForm.assignee || null,
        assigneeName: taskForm.assignee ? "" : taskForm.assigneeName,
      };
      await api.post("/tasks", payload);
      setTaskForm({ title: "", description: "", dueDate: "", priority: "Medium", assignee: "", assigneeName: "" });
      load();
    } catch (e) { setErr(e.response?.data?.error || "Error"); }
  };

  const updateStatus = async (taskId, status) => {
    await api.patch(`/tasks/${taskId}`, { status }); load();
  };
  const delTask = async (tid) => { await api.delete(`/tasks/${tid}`); load(); };

  return (
    <div className="container">
      <h1>{project.name} <span className={`tag ${isAdmin ? "admin" : "member"}`}>{isAdmin ? "Admin" : "Member"}</span></h1>
      <p className="muted">{project.description}</p>

      {/* Members */}
      <div className="card">
        <h3>Members</h3>
        {project.members.map((m) => (
          <div key={m._id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
            <span>
              {m.name} <span className="muted">({m.email})</span>{" "}
              {m._id === project.admin._id && <span className="tag admin">Admin</span>}
            </span>
            {isAdmin && m._id !== project.admin._id && (
              <button className="btn sm danger" onClick={() => removeMember(m._id)}>Remove</button>
            )}
          </div>
        ))}

        {isAdmin && (
          <form onSubmit={addMember} style={{ marginTop: 12 }}>
            <div className="row">
              <input
                placeholder="Name"
                value={memberForm.name}
                onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })}
                required
              />
              <input
                placeholder="user@email.com"
                type="email"
                value={memberForm.email}
                onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                required
              />
              <button className="btn">Add member</button>
            </div>
            {err && <div className="error">{err}</div>}
            {memberSuccess && <div className="success">{memberSuccess}</div>}
          </form>
        )}
      </div>

      {/* New Task */}
      {isAdmin && (
        <div className="card">
          <h3>New Task</h3>
          <form onSubmit={createTask}>
            <div className="row">
              <input
                placeholder="Title"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                required
              />
              <input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              />
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>

            {/* Assignee: dropdown + optional manual name */}
            <div className="row" style={{ marginTop: 8 }}>
              <select
                value={taskForm.assignee}
                onChange={(e) => setTaskForm({ ...taskForm, assignee: e.target.value, assigneeName: "" })}
              >
                <option value="">Unassigned / Manual</option>
                {project.members.map((m) => (
                  <option key={m._id} value={m._id}>{m.name}</option>
                ))}
              </select>

              {/* Show manual name input only when no member is selected */}
              {!taskForm.assignee && (
                <input
                  placeholder="Or type assignee name manually"
                  value={taskForm.assigneeName}
                  onChange={(e) => setTaskForm({ ...taskForm, assigneeName: e.target.value })}
                />
              )}
            </div>

            <textarea
              placeholder="Description"
              rows={2}
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              style={{ marginTop: 8 }}
            />
            <button className="btn" style={{ marginTop: 8 }}>Add task</button>
            {err && <div className="error">{err}</div>}
          </form>
        </div>
      )}

      {/* Tasks */}
      <div className="card">
        <h3>Tasks</h3>
        {tasks.map((t) => {
          const canUpdate = isAdmin || (t.assignee && t.assignee._id === user.id);
          const statusClass = t.status === "Done" ? "done" : t.status === "In Progress" ? "progress" : "todo";
          // Show populated assignee name, or manual assigneeName, or dash
          const assigneeDisplay = t.assignee?.name || t.assigneeName || "—";
          return (
            <div key={t._id} className="task">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                <div>
                  <h4>
                    {t.title}{" "}
                    <span className={`tag ${t.priority.toLowerCase()}`}>{t.priority}</span>{" "}
                    <span className={`tag ${statusClass}`}>{t.status}</span>
                  </h4>
                  <div className="muted">{t.description}</div>
                  <div className="muted" style={{ marginTop: 4 }}>
                    Assignee: {assigneeDisplay}{" "}
                    {t.dueDate && `· Due ${new Date(t.dueDate).toLocaleDateString()}`}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {canUpdate && (
                    <select value={t.status} onChange={(e) => updateStatus(t._id, e.target.value)}>
                      <option>To Do</option>
                      <option>In Progress</option>
                      <option>Done</option>
                    </select>
                  )}
                  {isAdmin && (
                    <button className="btn sm danger" onClick={() => delTask(t._id)}>Delete</button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {tasks.length === 0 && <p className="muted">No tasks yet.</p>}
      </div>
    </div>
  );
}