import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import BrandLogo from "../../components/BrandLogo";
import Trail from "../../components/trail/Trail";
import { Alert, Field } from "../../components/ui";
import { messageFrom } from "../../lib/format";
import { useAuth } from "../auth/hooks/useAuth";
import { CAREER_PATHS } from "../explore/careerPaths";
import { CAREER_STAGES, WEEKLY_HOURS } from "./stages";

const STEPS = [{ title: "Where you are" }, { title: "Where you want to go" }, { title: "Your time" }];

function Onboarding() {
  const { user, handleProfile } = useAuth();
  const navigate = useNavigate();
  const heading = useRef(null);
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ stage: "", goal: "", weeklyHours: 5, ...user.profile });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { heading.current?.focus(); }, [step]);

  const onNext = async (event) => {
    event.preventDefault();
    setError("");
    if (step === 0 && !profile.stage) return setError("Choose the option closest to you.");
    if (step < 2) return setStep(step + 1);
    setBusy(true);
    try {
      await handleProfile(profile);
      return navigate("/dashboard");
    } catch (requestError) {
      return setError(messageFrom(requestError, "Could not save your answers. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="onboarding" id="main">
      <header><BrandLogo /><Link to="/dashboard">Skip for now</Link></header>
      <div className="onboarding-trail"><Trail stages={STEPS} active={step} /></div>
      <form onSubmit={onNext} noValidate>
        <p className="step-count">Step {step + 1} of 3</p>
        {step === 0 && (
          <fieldset>
            <legend><h1 ref={heading} tabIndex={-1}>Namaste, {user.username}. Where are you right now?</h1></legend>
            <div className="choices">
              {CAREER_STAGES.map(({ value, label, detail }) => (
                <label className="choice" key={value}>
                  <input type="radio" name="stage" value={value} checked={profile.stage === value} onChange={() => setProfile({ ...profile, stage: value })} />
                  <span><b>{label}</b>{detail}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {step === 1 && (
          <>
            <h1 ref={heading} tabIndex={-1}>What are you aiming for?</h1>
            <Field label="Role or career goal" optional value={profile.goal} onChange={(event) => setProfile({ ...profile, goal: event.target.value })} maxLength={160} placeholder="For example, junior data analyst" list="career-suggestions" />
            <datalist id="career-suggestions">{CAREER_PATHS.map(({ id, title }) => <option key={id} value={title} />)}</datalist>
            <p className="muted">Not sure yet? Leave it empty and explore career paths first. You can change this whenever you like.</p>
          </>
        )}
        {step === 2 && (
          <fieldset>
            <legend><h1 ref={heading} tabIndex={-1}>How much time can you give each week?</h1></legend>
            <div className="choices">
              {WEEKLY_HOURS.map(({ value, label }) => (
                <label className="choice" key={value}>
                  <input type="radio" name="hours" checked={profile.weeklyHours === value} onChange={() => setProfile({ ...profile, weeklyHours: value })} />
                  <span><b>{label}</b></span>
                </label>
              ))}
            </div>
            <p className="muted">A small, steady amount is better than a plan you cannot keep.</p>
          </fieldset>
        )}
        <Alert>{error}</Alert>
        <div className="form-actions">
          {step > 0 && <button type="button" className="btn btn-quiet" onClick={() => setStep(step - 1)}>Back</button>}
          <button type="submit" className="btn btn-primary btn-large" disabled={busy}>{step < 2 ? "Continue" : busy ? "Saving…" : "Go to my workspace"}</button>
        </div>
      </form>
    </main>
  );
}

export default Onboarding;
