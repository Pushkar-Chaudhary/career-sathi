import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "../../../components/BrandLogo";
import { resendEmailVerification, verifyEmail } from "../services/auth.api";

function VerifyEmail() {
  const { setUser, loading, setLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail = location.state?.email || "";
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState(initialEmail ? `We sent a 6-digit code to ${initialEmail}.` : "");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await verifyEmail({ email, code });
      setUser(data.user);
      navigate("/");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to verify your email. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setLoading(true);
    try {
      const data = await resendEmailVerification(email);
      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to send another code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <main className="auth-standalone">
        <Link className="auth-back-link" to="/register">← Back to registration</Link>
        <BrandLogo className="auth-brand-logo" />
        <p className="auth-eyebrow">EMAIL VERIFICATION</p>
        <h1>Check your inbox</h1>
        <p className="auth-intro">Enter the 6-digit code sent to your Gmail address. The code expires after 10 minutes.</p>
        {message && <p className="form-success" role="status" style={{ marginTop: "16px" }}>{message}</p>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="verification-email">Email
            <input id="verification-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label htmlFor="verification-code">Verification code
            <input id="verification-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="000000" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} required />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="primary-btn" disabled={loading || code.length !== 6}>{loading ? "Verifying..." : "Verify email"}<span aria-hidden="true">↗</span></button>
        </form>
        <button type="button" className="text-btn" onClick={handleResend} disabled={loading || !email}>Send a new code</button>
      </main>
    </div>
  );
}

export default VerifyEmail;
