import { useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Field } from "../../../components/ui";
import { messageFrom } from "../../../lib/format";
import { validateEmail } from "../../../lib/validate";
import { requestPasswordReset } from "../services/auth.api";
import AuthLayout from "./AuthLayout";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const problem = validateEmail(email);
    setErrors({ email: problem });
    setMessage("");
    if (problem) return;
    setBusy(true);
    try {
      setMessage((await requestPasswordReset(email)).message);
    } catch (error) {
      setErrors({ form: messageFrom(error, "Unable to send a reset link right now. Please try again.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Reset your password" intro="Enter your account email and we will send a link to choose a new password." reached={2} footer={<p>Remembered it? <Link to="/login">Sign in</Link></p>}>
      <form className="form" onSubmit={onSubmit} noValidate>
        <Field label="Email" id="email" name="email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />
        <Alert>{errors.form}</Alert>
        <Alert kind="success">{message}</Alert>
        <button className="btn btn-primary btn-large" type="submit" disabled={busy}>{busy ? "Sending link…" : "Send reset link"}</button>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;
