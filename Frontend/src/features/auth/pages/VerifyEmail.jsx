import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Alert, Field } from "../../../components/ui";
import { messageFrom } from "../../../lib/format";
import { validateEmail } from "../../../lib/validate";
import { useAuth } from "../hooks/useAuth";
import { resendEmailVerification } from "../services/auth.api";
import AuthLayout from "./AuthLayout";

function VerifyEmail() {
  const { handleVerifyEmail } = useAuth();
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email || "");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(state?.sent ? `We sent a 6-digit code to ${state.email}. If it is not there in a minute, check your spam folder.` : "");
  const [busy, setBusy] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = { email: validateEmail(email), code: /^\d{6}$/.test(code) ? "" : "Enter all 6 digits." };
    setErrors(found);
    if (found.email || found.code) return;
    setBusy("verify");
    try {
      await handleVerifyEmail({ email, code });
    } catch (error) {
      setErrors({ form: messageFrom(error, "Unable to verify your email. Please try again.") });
      setBusy("");
    }
  };

  const onResend = async () => {
    const problem = validateEmail(email);
    setErrors({ email: problem });
    setMessage("");
    if (problem) return;
    setBusy("resend");
    try {
      setMessage((await resendEmailVerification(email)).message);
    } catch (error) {
      setErrors({ form: messageFrom(error, "Unable to send another code.") });
    } finally {
      setBusy("");
    }
  };

  return (
    <AuthLayout title="Check your inbox" intro="Enter the 6-digit code from our email. It expires after 10 minutes." reached={2} footer={<p>Wrong address? <Link to="/register">Start again</Link></p>}>
      <Alert kind="success">{message}</Alert>
      <form className="form" onSubmit={onSubmit} noValidate>
        <Field label="Email" id="verification-email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
        <Field label="Verification code" id="verification-code" className="code-field" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} error={errors.code} />
        <Alert>{errors.form}</Alert>
        <button type="submit" className="btn btn-primary btn-large" disabled={Boolean(busy)}>{busy === "verify" ? "Verifying…" : "Verify email"}</button>
        <button type="button" className="btn btn-quiet" onClick={onResend} disabled={Boolean(busy)}>{busy === "resend" ? "Sending…" : "Send a new code"}</button>
      </form>
    </AuthLayout>
  );
}

export default VerifyEmail;
