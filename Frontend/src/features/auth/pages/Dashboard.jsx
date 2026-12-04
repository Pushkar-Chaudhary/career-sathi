import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getInterviewReports } from "../services/auth.api";
import { createApplication, deleteApplication, getApplications, updateApplicationStatus } from "../services/applications.api";

const APPLICATION_STATUSES = ["saved", "applied", "interviewing", "offer", "rejected"];
const formatDate = (value) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));

function Dashboard() {
  const [reports, setReports] = useState([]);
  const [applications, setApplications] = useState([]);
  const [applicationForm, setApplicationForm] = useState({ role: "", company: "", jobUrl: "", notes: "" });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getInterviewReports(), getApplications()])
      .then(([reportData, applicationData]) => {
        if (!active) return;
        setReports(reportData.reports);
        setApplications(applicationData.applications);
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Could not load your workspace. Please refresh and try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const onAddApplication = async (event) => {
    event.preventDefault();
    setError(""); setBusy(true);
    try {
      const { application } = await createApplication(applicationForm);
      setApplications((current) => [application, ...current]);
      setApplicationForm({ role: "", company: "", jobUrl: "", notes: "" });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save this application.");
    } finally { setBusy(false); }
  };

  const onChangeStatus = async (application, status) => {
    setError("");
    try {
      const { application: updated } = await updateApplicationStatus(application._id, status);
      setApplications((current) => current.map((item) => item._id === updated._id ? updated : item));
    } catch (requestError) { setError(requestError.response?.data?.message || "Could not update this application."); }
  };

  const onDeleteApplication = async (id) => {
    if (!window.confirm("Remove this opportunity from your tracker?")) return;
    setError("");
    try {
      await deleteApplication(id);
      setApplications((current) => current.filter((item) => item._id !== id));
    } catch (requestError) { setError(requestError.response?.data?.message || "Could not remove this application."); }
  };

  const interviewingApplications = applications.filter((item) => item.status === "interviewing").length;
  const offers = applications.filter((item) => item.status === "offer").length;

  return (
    <main className="career-page workspace-page">
      <header className="page-intro home-intro">
        <div className="home-intro-copy">
          <p className="eyebrow"><span className="home-live-dot" /> YOUR CAREER WORKSPACE</p>
          <h1>Make your next move with confidence.</h1>
          <p>One place to prepare, keep track, and make steady progress toward work that fits.</p>
          <Link className="home-primary-link" to="/interview-prep">Prepare for an interview <span aria-hidden="true">→</span></Link>
        </div>
      </header>
      <section className="dashboard-stats home-stats" aria-label="Your career activity" aria-busy={loading}>
        <article className="stat-card"><span className="stat-symbol" aria-hidden="true">Q</span><div><strong>{loading ? "—" : reports.length}</strong><span>Practice reports</span></div><small>Interview prep saved</small></article>
        <article className="stat-card"><span className="stat-symbol" aria-hidden="true">↗</span><div><strong>{loading ? "—" : applications.length}</strong><span>Applications</span></div><small>Roles in your tracker</small></article>
        <article className="stat-card"><span className="stat-symbol" aria-hidden="true">◎</span><div><strong>{loading ? "—" : interviewingApplications}</strong><span>Interviewing</span></div><small>Moving through the process</small></article>
        <article className="stat-card"><span className="stat-symbol" aria-hidden="true">✳</span><div><strong>{loading ? "—" : offers}</strong><span>Offers</span></div><small>Recorded in your tracker</small></article>
      </section>
      <section className="home-section" aria-labelledby="tools-heading">
        <div className="home-section-heading"><div><p className="eyebrow">YOUR TOOLKIT</p><h2 id="tools-heading">Choose your next step</h2></div><p>Practical tools for every stage of your career journey.</p></div>
        <div className="home-feature-grid" aria-label="Career tools">
          <Link className="home-feature-card home-feature-interview" to="/interview-prep"><span className="feature-icon" aria-hidden="true">01</span><span className="feature-kicker">PRACTICE</span><h3>Interview preparation</h3><p>Practice questions shaped around a role and your experience.</p><span className="feature-arrow" aria-hidden="true">→</span></Link>
          <Link className="home-feature-card home-feature-resume" to="/resume-builder"><span className="feature-icon" aria-hidden="true">02</span><span className="feature-kicker">BUILD</span><h3>Resume builder</h3><p>Turn your real experience into a clear, editable first draft.</p><span className="feature-arrow" aria-hidden="true">→</span></Link>
          <Link className="home-feature-card home-feature-roadmap" to="/roadmap"><span className="feature-icon" aria-hidden="true">03</span><span className="feature-kicker">PLAN</span><h3>Career roadmap</h3><p>Break a career goal into realistic steps and milestones.</p><span className="feature-arrow" aria-hidden="true">→</span></Link>
        </div>
      </section>
      <aside className="home-promo" aria-label="Featured Career Sathi tool">
        <div className="promo-art" aria-hidden="true"><span>CV</span><i /><i /><i /></div>
        <div className="promo-copy"><span className="promo-label">FEATURED CAREER SATHI TOOL</span><h2>Make your experience easy to see.</h2><p>Build a resume draft from your experience, then review and edit every detail.</p></div>
        <Link className="promo-link" to="/resume-builder">Explore resume builder <span aria-hidden="true">→</span></Link>
      </aside>
      {error && <p className="form-error workspace-error" role="alert">{error}</p>}
      <section className="career-card applications-card" id="applications" aria-labelledby="applications-title">
        <div className="application-heading"><div><p className="eyebrow">STAY ORGANIZED</p><h2 id="applications-title">Application tracker</h2></div><span className="application-count">{applications.length} tracked</span></div>
        <form className="application-form" onSubmit={onAddApplication}>
          <label>Job title<input maxLength={160} value={applicationForm.role} onChange={(event) => setApplicationForm({ ...applicationForm, role: event.target.value })} required /></label>
          <label>Company<input maxLength={160} value={applicationForm.company} onChange={(event) => setApplicationForm({ ...applicationForm, company: event.target.value })} required /></label>
          <label>Job link <span>Optional</span><input type="url" placeholder="https://" maxLength={2000} value={applicationForm.jobUrl} onChange={(event) => setApplicationForm({ ...applicationForm, jobUrl: event.target.value })} /></label>
          <label>Notes <span>Optional</span><input maxLength={3000} placeholder="Follow up next week" value={applicationForm.notes} onChange={(event) => setApplicationForm({ ...applicationForm, notes: event.target.value })} /></label>
          <button className="primary-btn" type="submit" disabled={busy}>{busy ? "Saving…" : "Add application"}</button>
        </form>
        {applications.length ? <div className="application-list">{applications.map((application) => (
          <article className="application-item" key={application._id}>
            <div className="application-details"><h3>{application.role} <span>at {application.company}</span></h3>{application.jobUrl && <a href={application.jobUrl} target="_blank" rel="noreferrer">View job posting</a>}{application.notes && <p>{application.notes}</p>}<small>Updated {formatDate(application.updatedAt)}</small></div>
            <div className="application-actions"><label>Status<select value={application.status} onChange={(event) => onChangeStatus(application, event.target.value)}>{APPLICATION_STATUSES.map((status) => <option value={status} key={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}</select></label><button className="text-button" type="button" onClick={() => onDeleteApplication(application._id)}>Remove</button></div>
          </article>
        ))}</div> : <p className="muted-copy">{loading ? "Loading your applications…" : "Add a role to keep your job search organized."}</p>}
      </section>
      <section className="career-card recent-reports" aria-labelledby="recent-reports-title">
        <div className="application-heading"><div><p className="eyebrow">YOUR PRACTICE</p><h2 id="recent-reports-title">Recent interview reports</h2></div><Link to="/interview-prep">Create a report</Link></div>
        {reports.length ? <ul>{reports.slice(0, 4).map((report) => <li key={report._id}><span>{report.jobDescription.slice(0, 130)}{report.jobDescription.length > 130 ? "…" : ""}</span><span>{report.matchScore}% match · {formatDate(report.createdAt)}</span></li>)}</ul> : <p className="muted-copy">Your generated practice reports will appear here.</p>}
      </section>
      <footer className="career-footer"><Link to="/privacy">Privacy policy</Link></footer>
    </main>
  );
}

export default Dashboard;
