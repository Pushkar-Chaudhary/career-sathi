import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Field, PasswordField } from "../../../components/ui";
import { messageFrom } from "../../../lib/format";
import { validateEmail, validatePassword, validateUsername } from "../../../lib/validate";
import { useAuth } from "../hooks/useAuth";
import AuthLayout from "./AuthLayout";

const CHECKS = { username: validateUsername, email: validateEmail, password: validatePassword };

function Register() {
  const { handleRegister } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const bind = (name) => ({
    id: name,
    name,
    value: form[name],
    error: errors[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
    onBlur: () => { if (form[name]) setErrors((current) => ({ ...current, [name]: CHECKS[name](form[name]) })); },
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = Object.fromEntries(Object.entries(CHECKS).map(([name, check]) => [name, check(form[name])]));
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      const data = await handleRegister(form);
      if (data.verificationRequired) navigate("/verify-email", { state: { email: data.email, sent: true } });
    } catch (error) {
      setErrors({ form: messageFrom(error, "Unable to create your account. Please try again.") });
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Create your account" intro="We will email you a code to confirm your address." reached={1} footer={<p>Already have an account? <Link to="/login">Sign in</Link></p>}>
      <form className="form" onSubmit={onSubmit} noValidate>
        <Field label="Username" hint="3 to 32 letters or numbers, no spaces" autoComplete="username" maxLength={32} {...bind("username")} />
        <Field label="Email" type="email" autoComplete="email" maxLength={254} {...bind("email")} />
        <PasswordField hint="At least 8 characters" autoComplete="new-password" maxLength={72} {...bind("password")} />
        <Alert>{errors.form}</Alert>
        <button type="submit" className="btn btn-primary btn-large" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      </form>
    </AuthLayout>
  );
}

export default Register;
