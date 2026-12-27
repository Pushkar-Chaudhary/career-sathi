import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Trail from "../../../components/trail/Trail";
import { AIConsent, Alert, ConfirmDialog, Field, Loading, PageHeader } from "../../../components/ui";
import { readDevice, writeDevice } from "../../../lib/deviceStore";
import { formatDate, messageFrom } from "../../../lib/format";
import { WEEKLY_HOURS } from "../../onboarding/stages";
import { useAuth } from "../hooks/useAuth";
import { createCareerRoadmap } from "../services/auth.api";

function Roadmap() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const requestedGoal = params.get("goal")?.slice(0, 160);
  const [plan, setPlan] = useState(() => readDevice(user.id, "roadmap"));
  const [saved, setSaved] = useState(Boolean(plan));
  const [editing, setEditing] = useState(!plan || Boolean(requestedGoal));
  const [form, setForm] = useState({ goal: requestedGoal || user.profile?.goal || "", currentLevel: "", skills: "", weeklyHours: String(user.profile?.weeklyHours || 5) });
  const [consentToAI, setConsentToAI] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const bind = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });
  const hours = WEEKLY_HOURS.some(({ value }) => String(value) === form.weeklyHours) ? WEEKLY_HOURS : [...WEEKLY_HOURS, { value: form.weeklyHours, label: `About ${form.weeklyHours} hours` }];

  const onGenerate = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { roadmap } = await createCareerRoadmap({ ...form, weeklyHours: Number(form.weeklyHours), consentToAI });
      setPlan({ goal: form.goal.trim(), weeklyHours: Number(form.weeklyHours), createdAt: new Date().toISOString(), roadmap, done: [] });
      setSaved(false);
      setEditing(false);
      window.scrollTo({ top: 0 });
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not create your roadmap. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const store = (next) => {
    const stored = writeDevice(user.id, "roadmap", next);
    setSaved(stored && Boolean(next));
    setError(stored ? "" : "This browser is blocking storage, so the roadmap could not be saved.");
  };
  const onToggle = (index) => {
    const done = plan.done.includes(index) ? plan.done.filter((item) => item !== index) : [...plan.done, index];
    const next = { ...plan, done };
    setPlan(next);
    if (saved) store(next);
  };
  const onDelete = () => { store(null); setPlan(null); setEditing(true); };

  return (
    <main className="page" id="main">
      <PageHeader title={editing ? "Plan your route" : `Your route: ${plan.goal}`} action={!editing && <button type="button" className="btn btn-outline" onClick={() => setEditing(true)}>Make a new plan</button>}>
        {editing ? "Tell us where you are starting. You will get four to six stages with actions, outcomes and a weekly rhythm." : `About ${plan.weeklyHours} hours a week. Created ${formatDate(plan.createdAt)}.`}
      </PageHeader>
      {editing ? (
        <form className="form form-panel form-columns" onSubmit={onGenerate}>
          <Field className="wide" label="Target role or career goal" maxLength={160} placeholder="For example, junior data analyst" required {...bind("goal")} />
          <Field label="Where are you starting?" as="textarea" rows={5} maxLength={3000} hint="Studies, work, projects or your current stage" required {...bind("currentLevel")} />
          <Field label="Skills and interests" optional as="textarea" rows={5} maxLength={3000} hint="What you know, enjoy or want to learn" {...bind("skills")} />
          <Field label="Time each week" as="select" {...bind("weeklyHours")}>{hours.map(({ value, label }) => <option value={value} key={value}>{label}</option>)}</Field>
          <div className="wide"><AIConsent checked={consentToAI} onChange={setConsentToAI} /></div>
          <div className="wide"><Alert>{error}</Alert></div>
          <div className="form-actions wide">
            {plan && <button type="button" className="btn btn-quiet" onClick={() => setEditing(false)}>Keep my current plan</button>}
            <button className="btn btn-primary btn-large" type="submit" disabled={busy || !consentToAI || !form.goal.trim() || !form.currentLevel.trim()}>{busy ? "Planning…" : "Create my roadmap"}</button>
            {busy && <Loading>Building stages around your time. This can take up to a minute.</Loading>}
          </div>
        </form>
      ) : (
        <>
          {!saved && <div className="notice"><p>This plan is only on this page. Save it in this browser to keep it and track your progress.</p><button type="button" className="btn btn-primary" onClick={() => store(plan)}>Save roadmap</button></div>}
          <Alert>{error}</Alert>
          <RoadmapResult key={plan.createdAt} plan={plan} onToggle={onToggle} />
          {saved && <p className="muted">Saved in this browser. <button type="button" className="link-button" onClick={() => setConfirming(true)}>Delete this roadmap</button></p>}
        </>
      )}
      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} onConfirm={onDelete} title="Delete this roadmap?" confirmLabel="Delete roadmap">The plan and your progress will be removed from this browser. This cannot be undone.</ConfirmDialog>
    </main>
  );
}

function RoadmapResult({ plan, onToggle }) {
  const { roadmap, done } = plan;
  const { stages } = roadmap;
  const firstOpen = stages.findIndex((_, index) => !done.includes(index));
  const [selected, setSelected] = useState(Math.max(0, firstOpen));
  const stage = stages[selected];
  const isDone = done.includes(selected);
  // Titles come from the AI and may repeat, so make them unique for the waypoint list.
  const waypoints = stages.map(({ title }, index) => ({ title: stages.findIndex((item) => item.title === title) === index ? title : `${title} (${index + 1})` }));
  return (
    <section className="roadmap" aria-label="Your roadmap">
      <p className="lead">{roadmap.summary}</p>
      <div className="path-trail">
        <div><Trail stages={waypoints} active={selected} reached={firstOpen < 0 ? stages.length : firstOpen} onSelect={setSelected} /><p className="journey-count">{done.length} of {stages.length} stages done</p></div>
        <div className="stage-card" aria-live="polite" key={selected}>
          <p>Stage {selected + 1}, {stage.duration}</p>
          <h2>{stage.title}</h2>
          <p>{stage.outcome}</p>
          <ul>{stage.actions.map((action, index) => <li key={index}>{action}</li>)}</ul>
          <label className="check"><input type="checkbox" checked={isDone} onChange={() => onToggle(selected)} />I have finished this stage</label>
          <div className="stage-nav">
            <button type="button" className="btn btn-quiet" onClick={() => setSelected(selected - 1)} disabled={selected === 0}>Previous</button>
            <button type="button" className="btn btn-quiet" onClick={() => setSelected(selected + 1)} disabled={selected === stages.length - 1}>Next stage</button>
          </div>
        </div>
      </div>
      <div className="split">
        <section><h2>Your week</h2><dl className="week">{roadmap.weeklyRhythm.map((item, index) => <div key={index}><dt>{item.time}</dt><dd><b>{item.focus}</b>{item.action}</dd></div>)}</dl></section>
        <section><h2>Signs you are on track</h2><ul>{roadmap.milestones.map((item, index) => <li key={index}>{item}</li>)}</ul></section>
      </div>
      <p className="muted">Written by AI as a flexible guide. Requirements and hiring timelines vary by role, employer and place.</p>
    </section>
  );
}

export default Roadmap;
