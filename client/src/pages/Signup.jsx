import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const { login } = useAuth();
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/signup", form);
      login(data.token, data.user);
      nav("/");
    } catch (e) { setErr(e.response?.data?.error || "Error"); }
  };
  return (
    <div className="container" style={{ maxWidth: 420 }}>
      <div className="card">
        <h1>Sign up</h1>
        <form onSubmit={submit}>
          <label>Name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <label>Password (min 6)</label>
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          {err && <div className="error">{err}</div>}
          <button className="btn" style={{ marginTop: 16 }}>Create account</button>
        </form>
        <p className="muted" style={{ marginTop: 12 }}>Have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}
