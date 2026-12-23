import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ isSignup = false }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body = isSignup ? form : { email: form.email, password: form.password };
      const data = await api(`/auth/${isSignup ? "signup" : "login"}`, { method: "POST", body });
      login(data.token);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <h1>Job Application Tracker</h1>
      <form className="panel" onSubmit={submit}>
        <h2>{isSignup ? "Create account" : "Log in"}</h2>
        {isSignup && (
          <label>Name
            <input name="name" value={form.name} onChange={change} maxLength={50} required />
          </label>
        )}
        <label>Email
          <input type="email" name="email" value={form.email} onChange={change} maxLength={100} required />
        </label>
        <label>Password
          <input type="password" name="password" value={form.password} onChange={change}
            minLength={isSignup ? 8 : undefined} maxLength={72} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? "Please wait…" : isSignup ? "Create account" : "Log in"}</button>
        <p>
          {isSignup ? <Link to="/login">I already have an account</Link> : <Link to="/signup">Create a new account</Link>}
        </p>
      </form>
    </main>
  );
}
