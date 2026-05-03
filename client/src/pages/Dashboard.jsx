import { useEffect, useState } from "react";
import api from "../api/client";

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/dashboard")
      .then((r) => {
        console.log("DASHBOARD RESPONSE:", r.data);
        setS(r.data);
      })
      .catch((err) => {
        console.error("DASHBOARD ERROR:", err.response || err);
        setError("Failed to load dashboard");
      });
  }, []);

  if (error) return <div className="container">{error}</div>;
  if (!s) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <h1>Dashboard</h1>

      <div className="grid">
        <div className="card">
          <div className="muted">Total tasks</div>
          <div className="stat">{s.total || 0}</div>
        </div>

        <div className="card">
          <div className="muted">Overdue</div>
          <div className="stat" style={{ color: "#dc2626" }}>
            {s.overdue || 0}
          </div>
        </div>

        <div className="card">
          <div className="muted">To Do</div>
          <div className="stat">{s.byStatus?.["To Do"] || 0}</div>
        </div>

        <div className="card">
          <div className="muted">In Progress</div>
          <div className="stat">{s.byStatus?.["In Progress"] || 0}</div>
        </div>

        <div className="card">
          <div className="muted">Done</div>
          <div className="stat">{s.byStatus?.["Done"] || 0}</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h3>Tasks per user</h3>

        {s.perUser && Object.keys(s.perUser).length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Tasks</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(s.perUser).map(([u, c]) => (
                <tr key={u}>
                  <td>{u}</td>
                  <td>{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No user data</p>
        )}
      </div>
    </div>
  );
}