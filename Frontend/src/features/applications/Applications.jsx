import { useEffect, useState } from "react";
import { Briefcase, ExternalLink, Plus, Search, Trash2 } from "lucide-react";
import { Alert, ConfirmDialog, Dialog, EmptyState, Field, Loading, PageHeader } from "../../components/ui";
import { formatDate, messageFrom } from "../../lib/format";
import { validateJobUrl } from "../../lib/validate";
import { createApplication, deleteApplication, getApplications, updateApplicationStatus } from "../auth/services/applications.api";
import Pipeline from "./Pipeline";
import { STATUSES } from "./statuses";

const BLANK = { role: "", company: "", jobUrl: "", notes: "", status: "saved" };

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    let active = true;
    getApplications()
      .then((data) => { if (active) setApplications(data.applications); })
      .catch((requestError) => { if (active) { setFailed(true); setError(messageFrom(requestError, "Could not load your applications. Refresh the page to try again.")); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const onStatus = async (application, next) => {
    setError("");
    try {
      const { application: updated } = await updateApplicationStatus(application._id, next);
      setApplications((current) => current.map((item) => (item._id === updated._id ? updated : item)));
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not update this application."));
    }
  };

  const onRemove = async () => {
    const { _id: id } = removing;
    setError("");
    try {
      await deleteApplication(id);
      setApplications((current) => current.filter((item) => item._id !== id));
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not remove this application."));
    }
  };

  const search = query.trim().toLowerCase();
  const visible = applications.filter((item) => (!status || item.status === status) && (!search || `${item.role} ${item.company} ${item.notes || ""}`.toLowerCase().includes(search)));

  return (
    <main className="page" id="main">
      <PageHeader title="Applications" action={<button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><Plus aria-hidden="true" />Add application</button>}>Keep track of roles you find anywhere, and what happens next.</PageHeader>
      <Alert>{error}</Alert>
      {loading && <Loading>Loading your applications</Loading>}
      {!loading && !failed && applications.length === 0 && (
        <EmptyState icon={Briefcase} title="No applications yet" action={<button type="button" className="btn btn-primary" onClick={() => setAdding(true)}>Add your first role</button>}>
          When you see a role you like on a job site, a company page or a notice board, save it here before you lose the link.
        </EmptyState>
      )}
      {applications.length > 0 && (
        <>
          <Pipeline applications={applications} selected={status} onSelect={setStatus} />
          <div className="list-tools">
            <label className="search"><Search aria-hidden="true" /><span className="sr-only">Search applications</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search role, company or notes" /></label>
            <p className="muted" role="status">{visible.length} of {applications.length} shown</p>
          </div>
          {visible.length === 0 && <p className="muted">Nothing matches. <button type="button" className="link-button" onClick={() => { setStatus(""); setQuery(""); }}>Show everything</button></p>}
          <ul className="application-list">
            {visible.map((item) => (
              <li key={item._id}>
                <div className="application-main">
                  <h2>{item.role}</h2>
                  <p>{item.company}</p>
                  {item.notes && <p className="application-notes">{item.notes}</p>}
                  <p className="muted">{item.appliedAt ? `Applied ${formatDate(item.appliedAt)}` : `Saved ${formatDate(item.createdAt)}`}{item.jobUrl && <> · <a href={item.jobUrl} target="_blank" rel="noreferrer">Job posting <ExternalLink aria-hidden="true" /></a></>}</p>
                </div>
                <div className="application-actions">
                  <label className={`status-select status-${item.status}`}><span className="sr-only">Status of {item.role} at {item.company}</span>
                    <select value={item.status} onChange={(event) => onStatus(item, event.target.value)}>{STATUSES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</select>
                  </label>
                  <button type="button" className="icon-btn" onClick={() => setRemoving(item)} aria-label={`Remove ${item.role} at ${item.company}`}><Trash2 aria-hidden="true" /></button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <Dialog open={adding} onClose={() => setAdding(false)} title="Add application">
        <ApplicationForm onCancel={() => setAdding(false)} onSaved={(application) => { setApplications((current) => [application, ...current]); setAdding(false); }} />
      </Dialog>
      <ConfirmDialog open={Boolean(removing)} onClose={() => setRemoving(null)} onConfirm={onRemove} title="Remove this application?" confirmLabel="Remove">{removing && `${removing.role} at ${removing.company} and its notes will be deleted.`}</ConfirmDialog>
    </main>
  );
}

function ApplicationForm({ onSaved, onCancel }) {
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const bind = (name) => ({ name, value: form[name], error: errors[name], onChange: (event) => setForm({ ...form, [name]: event.target.value }) });

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = {
      role: form.role.trim() ? "" : "Enter the job title.",
      company: form.company.trim() ? "" : "Enter the company or organisation.",
      jobUrl: validateJobUrl(form.jobUrl),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      const { application } = await createApplication(form);
      onSaved(application);
    } catch (requestError) {
      setErrors({ form: messageFrom(requestError, "Could not save this application.") });
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <Field label="Job title" maxLength={160} {...bind("role")} />
      <Field label="Company" maxLength={160} {...bind("company")} />
      <Field label="Job link" optional type="url" inputMode="url" placeholder="https://" maxLength={2000} {...bind("jobUrl")} />
      <Field label="Status" as="select" {...bind("status")}>{STATUSES.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</Field>
      <Field label="Notes" optional as="textarea" rows={3} maxLength={3000} placeholder="Contact person, deadline, follow-up date" {...bind("notes")} />
      <Alert>{errors.form}</Alert>
      <div className="dialog-actions">
        <button type="button" className="btn btn-quiet" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save application"}</button>
      </div>
    </form>
  );
}

export default Applications;
