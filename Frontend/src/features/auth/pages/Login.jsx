import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Alert, Field, PasswordField } from "../../../components/ui";
import { messageFrom } from "../../../lib/format";
import { validateEmail } from "../../../lib/validate";
import { useAuth } from "../hooks/useAuth";
import { resendEmailVerification } from "../services/auth.api";
import AuthLayout from "./AuthLayout";

function Login() {
  const { handleLogin } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = { email: validateEmail(email), password: password ? "" : "Enter your password." };
    setErrors(found);
    if (found.email || found.password) return;
    setBusy(true);
    try {
      await handleLogin({ email, password });
    } catch (error) {
      setErrors({ form: messageFrom(error, "Unable to sign in. Please try again."), unverified: error.response?.data?.verificationRequired });
      setBusy(false);
    }
  };

  const onSendCode = async () => {
    setBusy(true);
    try {
      await resendEmailVerification(email);
      navigate("/verify-email", { state: { email: email.trim(), sent: true } });
    } catch (error) {
      setErrors({ form: messageFrom(error, "Unable to send a code right now. Please try again."), unverified: true });
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" intro="Sign in to pick up where you left off." reached={3} footer={<p>New here? <Link to="/register" state={state?.from ? { from: state.from } : undefined}>Create an account</Link></p>}>
      <Alert kind="success">{state?.message}</Alert>
      <form className="form" onSubmit={onSubmit} noValidate>
        <Field label="Email" id="email" name="email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
        <PasswordField id="password" name="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
        <Link className="form-aside" to="/forgot-password">Forgot your password?</Link>
        <Alert>{errors.form && <>{errors.form} {errors.unverified && <><button type="button" className="link-button" onClick={onSendCode} disabled={busy}>Email me a code</button> or <Link to="/verify-email" state={{ email: email.trim() }}>enter one you have</Link>.</>}</>}</Alert>
        <button type="submit" className="btn btn-primary btn-large" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </AuthLayout>
  );
}

export default Login;
