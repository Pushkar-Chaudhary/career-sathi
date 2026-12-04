import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "../../../components/BrandLogo";

function Login() {
  const { loading, handleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await handleLogin({ email, password });
      navigate("/");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to sign in. Please try again.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-panel auth-brand">
          <BrandLogo className="auth-brand-logo" inverse />
          <p className="auth-brand-kicker">CAREER OPERATING SYSTEM</p>
          <h1>Keep moving toward work that fits.</h1>
          <p>One focused workspace for the decisions, practice, and momentum behind your next opportunity.</p>
          <ul className="mini-list">
            <li>Save roles and track application progress</li>
            <li>Compare your resume with a job posting</li>
            <li>Practice with a tailored interview plan</li>
          </ul>
          <div className="auth-brand-note"><span className="status-dot" /> Your progress, in one clear place</div>
        </div>

        <div className="auth-panel auth-form-panel">
          <p className="auth-eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
          <h2>Welcome back</h2>
          <p className="auth-intro">Sign in to pick up where you left off.</p>
          {location.state?.message && <p className="form-success" role="status">{location.state.message}</p>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email<input type="email" placeholder="name@email.com" id="email" name="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label htmlFor="password">Password</label>
            <div className="password-field">
              <input type={showPassword ? "text" : "password"} placeholder="Enter your password" id="password" name="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
              <button className="password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>{showPassword ? "Hide" : "Show"}</button>
            </div>
            <div className="form-meta"><span className="muted-copy">Session lasts 24 hours.</span><Link to="/forgot-password">Forgot password?</Link></div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="primary-btn" disabled={loading}>{loading ? "Signing in..." : "Sign in"}<span aria-hidden="true">↗</span></button>
          </form>

          <p className="switch-text">New here? <Link to="/register">Create account</Link></p>
          <p className="privacy-inline"><Link to="/privacy">Privacy policy</Link></p>
        </div>
      </div>
    </div>
  );
}

export default Login;
