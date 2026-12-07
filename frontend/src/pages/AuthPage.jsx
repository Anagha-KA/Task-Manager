import { useState } from "react";
import { CheckSquare, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (isRegistering && !name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);

    try {
      if (isRegistering) {
        await register(name.trim(), email.trim(), password);
      } else {
        await login(email.trim(), password);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode() {
    setIsRegistering((value) => !value);
    setError("");
  }

  return (
    <main className="auth-layout">
      <section className="auth-brand">
        <div className="brand-mark"><CheckSquare size={25} /></div>
        <span className="brand-name">Task Manager</span>
        <div className="brand-message">
          <p className="eyebrow">MAKE ROOM FOR WHAT MATTERS</p>
          <h1>Good work starts with a clear plan.</h1>
          <p className="brand-copy">
            Keep your tasks in view, track your progress, and make today count.
          </p>
        </div>
        <p className="brand-footer">A little more focus, every day.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
        <p className = 'login-brand'>Task Manager</p>
          {/* <div className="mobile-brand">
            <div className="brand-mark"><CheckSquare size={22} /></div>
            <span className="brand-name">Daymark</span>
          </div> */}

          <p className="eyebrow">{isRegistering ? "GET STARTED" : "WELCOME BACK"}</p>
          <h2>{isRegistering ? "Create your account" : "Sign in to your space"}</h2>
          <p className="auth-subtitle">
            {isRegistering
              ? "A calmer way to keep track of your work."
              : "Pick up where you left off."}
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegistering && (
              <label>
                Your name
                <input
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Alex Morgan"
                  maxLength={80}
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Password
              <span className="password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegistering ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={isRegistering ? "At least 8 characters" : "Your password"}
                  minLength={8}
                  maxLength={128}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="button button-primary auth-submit" disabled={submitting}>
              {submitting
                ? "Please wait..."
                : isRegistering
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <p className="auth-switch">
            {isRegistering ? "Already have an account?" : "New to Daymark?"}{" "}
            <button type="button" onClick={switchMode}>
              {isRegistering ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}