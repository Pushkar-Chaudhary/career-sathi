import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, ConfirmDialog, Field, PageHeader } from "../../components/ui";
import { clearDevice } from "../../lib/deviceStore";
import { messageFrom } from "../../lib/format";
import { useAuth } from "../auth/hooks/useAuth";
import { requestPasswordReset } from "../auth/services/auth.api";
import { CAREER_STAGES, WEEKLY_HOURS } from "../onboarding/stages";

function Settings() {
  const { user, handleProfile, handleLogout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ stage: "", goal: "", weeklyHours: 5, ...user.profile });
  const [busy, setBusy] = useState("");
  const [result, setResult] = useState({});
  const [confirming, setConfirming] = useState(false);
  const hours = WEEKLY_HOURS.some(({ value }) => value === profile.weeklyHours) ? WEEKLY_HOURS : [...WEEKLY_HOURS, { value: profile.weeklyHours, label: `About ${profile.weeklyHours} hours` }];

  const run = async (area, action, success, fallback) => {
    setBusy(area);
    setResult({});
    try {
      await action();
      setResult({ area, kind: "success", text: success });
    } catch (error) {
      setResult({ area, kind: "error", text: messageFrom(error, fallback) });
    } finally {
      setBusy("");
    }
  };
  const feedback = (area) => result.area === area && <Alert kind={result.kind}>{result.text}</Alert>;

  const onSaveProfile = (event) => {
    event.preventDefault();
    run("profile", () => handleProfile(profile), "Profile saved.", "Could not save your profile. Please try again.");
  };
  const onClear = () => {
    const cleared = clearDevice(user.id);
    setResult({ area: "device", kind: cleared ? "success" : "error", text: cleared ? "Saved roadmap and progress removed from this browser." : "This browser is blocking access to its storage." });
  };
  const onSignOut = async () => {
    setBusy("session");
    try {
      await handleLogout();
      navigate("/login", { replace: true });
    } catch (error) {
      setResult({ area: "session", kind: "error", text: messageFrom(error, "Could not sign you out. Please try again.") });
      setBusy("");
    }
  };

  return (
    <main className="page page-narrow" id="main">
      <PageHeader title="Profile and settings">Your profile fills in roadmaps and shapes the suggestions on your home page.</PageHeader>

      <section className="setting" aria-labelledby="profile-title">
        <h2 id="profile-title">Career profile</h2>
        <form className="form" onSubmit={onSaveProfile}>
          <Field label="Where you are now" as="select" value={profile.stage} onChange={(event) => setProfile({ ...profile, stage: event.target.value })} required>
            <option value="" disabled>Choose one</option>
            {CAREER_STAGES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </Field>
          <Field label="Role or career goal" optional value={profile.goal} onChange={(event) => setProfile({ ...profile, goal: event.target.value })} maxLength={160} />
          <Field label="Time each week" as="select" value={profile.weeklyHours} onChange={(event) => setProfile({ ...profile, weeklyHours: Number(event.target.value) })}>
            {hours.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </Field>
          {feedback("profile")}
          <div className="form-actions"><button className="btn btn-primary" type="submit" disabled={busy === "profile"}>{busy === "profile" ? "Saving…" : "Save profile"}</button></div>
        </form>
      </section>

      <section className="setting" aria-labelledby="account-title">
        <h2 id="account-title">Account</h2>
        <div>
          <dl className="details"><div><dt>Username</dt><dd>{user.username}</dd></div><div><dt>Email</dt><dd>{user.email}</dd></div></dl>
          <p className="muted">To change your password, we email you a link that works once and expires after 30 minutes.</p>
          {feedback("password")}
          <button type="button" className="btn btn-outline" disabled={busy === "password"} onClick={() => run("password", () => requestPasswordReset(user.email), `If email delivery is working, a reset link is on its way to ${user.email}.`, "Could not send a reset link. Please try again.")}>{busy === "password" ? "Sending…" : "Email me a reset link"}</button>
        </div>
      </section>

      <section className="setting" aria-labelledby="device-title">
        <h2 id="device-title">Saved in this browser</h2>
        <div>
          <p>A roadmap you save and the tasks you tick off stay in this browser, not in your account. Clear them if you share this computer.</p>
          {feedback("device")}
          <button type="button" className="btn btn-outline" onClick={() => setConfirming(true)}>Clear saved progress</button>
        </div>
      </section>

      <section className="setting" aria-labelledby="session-title">
        <h2 id="session-title">Session and privacy</h2>
        <div>
          <p>You stay signed in for 24 hours. <Link to="/privacy">Read what we store and why</Link>.</p>
          {feedback("session")}
          <button type="button" className="btn btn-outline" onClick={onSignOut} disabled={busy === "session"}>{busy === "session" ? "Signing out…" : "Sign out"}</button>
        </div>
      </section>

      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} onConfirm={onClear} title="Clear saved progress?" confirmLabel="Clear progress">Your saved roadmap and ticked tasks will be removed from this browser. This cannot be undone.</ConfirmDialog>
    </main>
  );
}

export default Settings;
