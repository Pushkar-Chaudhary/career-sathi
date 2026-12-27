import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Alert, PasswordField } from "../../../components/ui";
import { messageFrom } from "../../../lib/format";
import { validatePassword } from "../../../lib/validate";
import { resetPassword } from "../services/auth.api";
import AuthLayout from "./AuthLayout";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    const problem = validatePassword(password);
    setErrors({ password: problem });
    if (problem) return;
    setBusy(true);
    try {
      await resetPassword({ token, password });
      navigate("/login", { replace: true, state: { message: "Your password has been reset. Sign in with your new password." } });
    } catch (error) {
      setErrors({ form: messageFrom(error, "Unable to reset your password. Request a new link and try again.") });
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Choose a new password" intro="Reset links work once and expire after 30 minutes." reached={2} footer={<p><Link to="/login">Back to sign in</Link></p>}>
      {!token ? (
        <Alert>This reset link is missing or invalid. <Link to="/forgot-password">Request a new one</Link>.</Alert>
      ) : (
        <form className="form" onSubmit={onSubmit} noValidate>
          <PasswordField label="New password" id="password" name="password" hint="At least 8 characters" autoComplete="new-password" maxLength={72} value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
          <Alert>{errors.form && <>{errors.form} <Link to="/forgot-password">Request a new link</Link></>}</Alert>
          <button className="btn btn-primary btn-large" type="submit" disabled={busy}>{busy ? "Updating password…" : "Update password"}</button>
        </form>
      )}
    </AuthLayout>
  );
}

export default ResetPassword;
