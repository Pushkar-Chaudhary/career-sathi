import { useEffect, useState } from "react";
import { MessagesSquare, Plus, Trash2 } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { AIConsent, Alert, ConfirmDialog, EmptyState, Field, Loading, PageHeader } from "../../../components/ui";
import { readDevice, writeDevice } from "../../../lib/deviceStore";
import { excerpt, formatDate, messageFrom } from "../../../lib/format";
import { useAuth } from "../hooks/useAuth";
import { createInterviewReport, deleteInterviewReport, getInterviewReports } from "../services/auth.api";

const BLANK = { jobDescription: "", resume: "", selfDescription: "" };

function InterviewPrep() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(BLANK);
  const [consentToAI, setConsentToAI] = useState(false);
  const [reports, setReports] = useState([]);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(null);
  const report = reports.find(({ _id: id }) => id === params.get("report")) || reports[0];
  const showForm = !loading && (creating || !report);

  useEffect(() => {
    let active = true;
    getInterviewReports()
      .then((data) => { if (active) setReports(data.reports); })
      .catch((requestError) => { if (active) setError(messageFrom(requestError, "Could not load your saved practice sets.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const bind = (name) => ({ value: form[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });
  const select = (id) => { setCreating(false); setParams({ report: id }, { replace: true }); };

  const onGenerate = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { report: created } = await createInterviewReport({ ...form, consentToAI });
      setReports((current) => [created, ...current].slice(0, 20));
      setForm(BLANK);
      select(created._id);
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not create your practice set. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const onDelete = async () => {
    const { _id: id } = removing;
    setError("");
    try {
      await deleteInterviewReport(id);
      writeDevice(user.id, `plan:${id}`, null);
      setReports((current) => current.filter((item) => item._id !== id));
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not delete this practice set."));
    }
  };

  return (
    <main className="page" id="main">
      <PageHeader title="Interview practice" action={!showForm && !loading && <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}><Plus aria-hidden="true" />New practice set</button>}>Get questions for a specific role, see what each one tests, and follow a 7-day plan.</PageHeader>
      <Alert>{error}</Alert>
      {loading && <Loading>Loading your practice sets</Loading>}
      <div className={reports.length ? "practice" : undefined}>
        {reports.length > 0 && (
          <nav className="practice-list" aria-label="Saved practice sets">
            <h2>Saved sets</h2>
            <ul>{reports.map((item) => (
              <li key={item._id}>
                <button type="button" aria-current={!showForm && item._id === report._id ? "true" : undefined} onClick={() => select(item._id)}><b>{excerpt(item.jobDescription, 60)}</b><span>{item.matchScore}% match, {formatDate(item.createdAt)}</span></button>
                <button type="button" className="icon-btn" onClick={() => setRemoving(item)} aria-label={`Delete practice set from ${formatDate(item.createdAt)}: ${excerpt(item.jobDescription, 40)}`}><Trash2 aria-hidden="true" /></button>
              </li>
            ))}</ul>
          </nav>
        )}
        {showForm && (
          <form className="form form-panel" onSubmit={onGenerate}>
            <Field label="Job description" as="textarea" rows={7} maxLength={20000} hint="Paste the posting, or list its main requirements" required {...bind("jobDescription")} />
            <Field label="Your resume" as="textarea" rows={7} maxLength={20000} hint="Paste the text. Remove anything you would rather not share" required {...bind("resume")} />
            <Field label="Anything else" optional as="textarea" rows={3} maxLength={5000} hint="Goals, projects or experience that your resume leaves out" {...bind("selfDescription")} />
            <AIConsent checked={consentToAI} onChange={setConsentToAI} />
            <div className="form-actions">
              {report && <button type="button" className="btn btn-quiet" onClick={() => setCreating(false)}>Cancel</button>}
              <button className="btn btn-primary btn-large" type="submit" disabled={busy || !consentToAI || !form.jobDescription.trim() || !form.resume.trim()}>{busy ? "Writing questions…" : "Create practice set"}</button>
              {busy && <Loading>Comparing your experience with the role. This can take up to a minute.</Loading>}
            </div>
            <p className="muted">Practice sets, including the text you paste here, are saved to your account until you delete them.</p>
          </form>
        )}
        {!showForm && report && <Report key={report._id} report={report} userId={user.id} />}
      </div>
      <ConfirmDialog open={Boolean(removing)} onClose={() => setRemoving(null)} onConfirm={onDelete} title="Delete this practice set?" confirmLabel="Delete">The questions, plan, job description and resume text saved with it will be deleted from your account.</ConfirmDialog>
    </main>
  );
}

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "technical", label: "Technical" },
  { id: "behavioral", label: "Behavioural" },
  { id: "plan", label: "7-day plan" },
];

function Report({ report, userId }) {
  const [tab, setTab] = useState("overview");
  const onKeyDown = (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const next = TABS[(TABS.findIndex(({ id }) => id === tab) + step + TABS.length) % TABS.length].id;
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };
  return (
    <section className="report" aria-label="Practice set">
      <div className="tabs" role="tablist" aria-label="Practice set sections" onKeyDown={onKeyDown}>
        {TABS.map(({ id, label }) => <button type="button" role="tab" key={id} id={`tab-${id}`} aria-selected={tab === id} aria-controls="report-panel" tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      <div id="report-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab}>
        {tab === "overview" && <Overview report={report} />}
        {tab === "technical" && <Questions items={report.technicalQuestions} />}
        {tab === "behavioral" && <Questions items={report.behavioralQuestions} />}
        {tab === "plan" && <PracticePlan report={report} userId={userId} />}
      </div>
    </section>
  );
}

function Overview({ report }) {
  return (
    <>
      <div className="score">
        <p><strong>{report.matchScore}%</strong> match</p>
        <div className="meter" role="img" aria-label={`${report.matchScore} out of 100`}><i style={{ width: `${report.matchScore}%` }} /></div>
        <p className="muted">How much of the role your resume shows evidence for, estimated by AI. It does not predict whether you will be hired.</p>
      </div>
      {report.summary && <p className="lead">{report.summary}</p>}
      <h2>Skills to strengthen</h2>
      {report.skillGaps?.length ? (
        <ul className="rows">{report.skillGaps.map((gap, index) => <li key={index}><b>{gap.skill}</b><span className={`tag gap-${gap.severity}`}>{{ high: "Focus here first", medium: "Worth improving", low: "Nice to have" }[gap.severity]}</span></li>)}</ul>
      ) : <p>No major gaps were found in the details you gave.</p>}
      <p className="next-link">Some gaps take longer than a week. <Link to="/roadmap">Plan them in a roadmap</Link></p>
    </>
  );
}

function Questions({ items = [] }) {
  if (!items.length) return <EmptyState icon={MessagesSquare} title="No questions in this section" />;
  return (
    <>
      <p className="muted">Answer out loud first, then open the guidance.</p>
      <ol className="questions">
        {items.map((item, index) => (
          <li key={index}>
            <h3>{item.question}</h3>
            <p><b>What it tests</b> {item.intention}</p>
            <details><summary>Show answer guidance</summary><p>{item.answer}</p></details>
          </li>
        ))}
      </ol>
    </>
  );
}

function PracticePlan({ report, userId }) {
  const key = `plan:${report._id}`;
  const [done, setDone] = useState(() => readDevice(userId, key) || []);
  const days = report.preparationPlan || [];
  const total = days.reduce((sum, { tasks }) => sum + tasks.length, 0);
  if (!total) return <EmptyState title="This set has no day plan" />;
  const toggle = (id) => {
    const next = done.includes(id) ? done.filter((item) => item !== id) : [...done, id];
    setDone(next);
    writeDevice(userId, key, next);
  };
  return (
    <>
      <div className="score">
        <p><strong>{done.length}</strong> of {total} tasks done</p>
        <div className="meter" role="img" aria-label={`${done.length} of ${total} tasks done`}><i style={{ width: `${(done.length / total) * 100}%` }} /></div>
        <p className="muted">Ticks are saved in this browser only.</p>
      </div>
      <ol className="days">
        {days.map((day, dayIndex) => (
          <li key={dayIndex}>
            <h3><span>Day {day.day}</span>{day.focus}</h3>
            {day.tasks.map((task, taskIndex) => {
              const id = `${dayIndex}-${taskIndex}`;
              return <label className="check" key={id}><input type="checkbox" checked={done.includes(id)} onChange={() => toggle(id)} /><span>{task}</span></label>;
            })}
          </li>
        ))}
      </ol>
    </>
  );
}

export default InterviewPrep;
