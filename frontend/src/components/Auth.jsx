import { useState } from "react";
import { supabase } from "../supabaseClient";
import ChalkRule from "./ChalkRule";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("signin");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      setLoading(false);
      if (error) {
        setError(error.message);
      } else if (data.user && !data.session) {
        // A user was created but no session came back — confirmation is required.
        setCheckEmail(true);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) setError(error.message);
    }
  }

  if (checkEmail) {
    return (
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-mark">Check your email</div>
          <ChalkRule width={90} />
          <p className="auth-tagline" style={{ marginTop: "0.85rem" }}>
            We sent a confirmation link to <strong style={{ color: "var(--ink)" }}>{email}</strong>.
            Click it, then come back and sign in.
          </p>
          <button className="auth-switch" onClick={() => { setCheckEmail(false); setMode("signin"); }}>
            Back to sign in
          </button>
        </div>
      </div>
    );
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