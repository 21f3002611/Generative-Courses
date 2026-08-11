import { useState } from "react";
import { supabase } from "../supabaseClient";
import ChalkRule from "./ChalkRule";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } =
      mode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (error) setError(error.message);
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-mark">
          Generative <em style={{ fontStyle: "italic", color: "var(--accent-strong)" }}>Courses</em>
        </div>
        <ChalkRule width={90} />
        <p className="auth-tagline" style={{ marginTop: "0.85rem" }}>
          {mode === "signup" ? "Create an account to start building courses." : "Sign in to your shelf."}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <input
            className="input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            required
            minLength={6}
          />
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Working..." : mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>

        {error && <p className="error-banner" style={{ marginTop: "1rem" }}>{error}</p>}

        <button className="auth-switch" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>
          {mode === "signup" ? "Already have an account? Sign in" : "Need an account? Sign up"}
        </button>
      </div>
    </div>
  );
}