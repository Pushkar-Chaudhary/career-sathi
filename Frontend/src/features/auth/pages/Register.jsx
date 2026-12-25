import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "../../../components/BrandLogo";

function Register() {
  const { loading, handleRegister } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const data = await handleRegister({ username, email, password });
      if (data?.verificationRequired) {
          navigate("/verify-email", { state: { email: data.email } });
      } else {
          navigate("/");
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create your account. Please try again.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-panel auth-brand">
          <BrandLogo className="auth-brand-logo" inverse />
          <p className="auth-brand-kicker">A WORKSPACE FOR YOUR NEXT CHAPTER</p>
          <h1>Make the next move feel possible.</h1>
          <p>Turn your ambition into a steady practice with tools that help you prepare, plan, and follow through.</p>
          <ul className="mini-list">
            <li>Create a personal career workspace</li>
            <li>Track your job applications</li>
            <li>Get role matches and interview preparation</li>
          </ul>
          <div className="auth-brand-note"><span className="status-dot" /> Built around your real experience</div>
        </div>

        <div className="auth-panel auth-form-panel">
          <p className="auth-eyebrow">MAKE YOUR NEXT MOVE</p>
          <h2>Create account</h2>
          <p className="auth-intro">A clearer path to your next opportunity starts here.</p>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="username">Username<input id="username" name="username" type="text" autoComplete="username" minLength={3} maxLength={32} placeholder="your username" value={username} onChange={(event) => setUsername(event.target.value)} required /></label>
            <label htmlFor="email">Email<input id="email" type="email" autoComplete="email" maxLength={254} placeholder="name@email.com" name="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label htmlFor="password">Password</label>
            <div className="password-field">
              <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={72} required />
              <button className="password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>{showPassword ? "Hide" : "Show"}</button>
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="primary-btn" disabled={loading}>{loading ? "Creating account..." : "Create account"}<span aria-hidden="true">↗</span></button>
          </form>
          <p className="switch-text">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="privacy-inline"><Link to="/privacy">Privacy policy</Link></p>
        </div>
      </div>
    </div>
  );
}

export default Register;
