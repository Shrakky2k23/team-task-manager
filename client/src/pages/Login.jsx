import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const { login } = useAuth();
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/login", { email, password });
      login(data.token, data.user);
      nav("/");
    } catch (e) { setErr(e.response?.data?.error || "Error"); }
  };
  return (
    <div className="container" style={{ maxWidth: 420 }}>
      <div className="card">
        <h1>Login</h1>
        <form onSubmit={submit}>
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
          <label>Password</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
          {err && <div className="error">{err}</div>}
          <button className="btn" style={{ marginTop: 16 }}>Login</button>
        </form>
        <p className="muted" style={{ marginTop: 12 }}>No account? <Link to="/signup">Sign up</Link></p>
      </div>
    </div>
  );
}
