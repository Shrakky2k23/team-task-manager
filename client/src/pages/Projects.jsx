import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { deleteProject } from "../api/project"; // ✅ added

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [err, setErr] = useState("");

  const load = () => api.get("/projects").then((r) => setProjects(r.data));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    try {
      await api.post("/projects", form);
      setForm({ name: "", description: "" });
      load();
    } catch (e) {
      setErr(e.response?.data?.error || "Error");
    }
  };

  // ✅ DELETE FUNCTION
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this project?");
    if (!confirmDelete) return;

    try {
      await deleteProject(id);
      // update UI without reload
      setProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (e) {
      console.error(e.response?.data || e.message);
      alert("Delete failed");
    }
  };

  return (
    <div className="container">
      <h1>Projects</h1>

      {/* Create Project */}
      <div className="card">
        <h3>New Project</h3>
        <form onSubmit={create}>
          <div className="row">
            <input
              placeholder="Project name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              required
            />
            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
            <button className="btn">Create</button>
          </div>
          {err && <div className="error">{err}</div>}
        </form>
      </div>

      {/* Project List */}
      <div className="grid">
        {projects.map((p) => (
          <div key={p._id} className="card">
            <h3 style={{ marginTop: 0 }}>
              <Link to={`/projects/${p._id}`}>{p.name}</Link>
            </h3>

            <p className="muted">
              {p.description || "No description"}
            </p>

            <p className="muted">
              Admin: {p.admin.name} · {p.members.length} members
            </p>

            {/* ✅ DELETE BUTTON */}
            <button
              onClick={() => handleDelete(p._id)}
              style={{
                marginTop: "10px",
                background: "#ff4d4f",
                color: "white",
                border: "none",
                padding: "6px 10px",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Delete Project
            </button>
          </div>
        ))}

        {projects.length === 0 && (
          <p className="muted">No projects yet.</p>
        )}
      </div>
    </div>
  );
}