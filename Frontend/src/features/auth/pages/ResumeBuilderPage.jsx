import { useEffect, useRef, useState } from "react";
import { Copy, Download, FileText } from "lucide-react";
import { AIConsent, Alert, Field, Loading, PageHeader } from "../../../components/ui";
import { messageFrom } from "../../../lib/format";
import { validateEmail } from "../../../lib/validate";
import { useAuth } from "../hooks/useAuth";
import { createResumeDraft } from "../services/auth.api";

const EMPTY_PROFILE = { name: "", email: "", phone: "", location: "", targetRole: "", experience: "", education: "", skills: "", jobDescription: "" };

function ResumeBuilderPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({ ...EMPTY_PROFILE, targetRole: user.profile?.goal || "" });
  const [consentToAI, setConsentToAI] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [notice, setNotice] = useState("");
  const draftPanel = useRef(null);
  const [draftCount, setDraftCount] = useState(0);

  useEffect(() => { if (draftCount) draftPanel.current?.scrollIntoView({ block: "nearest" }); }, [draftCount]);

  const bind = (name) => ({ name, value: profile[name], onChange: (event) => setProfile((current) => ({ ...current, [name]: event.target.value })) });
  const hasDetails = [profile.experience, profile.education, profile.skills].some((value) => value.trim());

  const onBuild = async (event) => {
    event.preventDefault();
    const problem = profile.email.trim() ? validateEmail(profile.email) : "";
    setEmailError(problem);
    if (problem) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { resumeDraft } = await createResumeDraft({ profile, consentToAI });
      setDraft(resumeDraft);
      setDraftCount((count) => count + 1);
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not build your resume draft. Please try again."));
    } finally {
      setBusy(false);
    }
  };

  const onDownload = () => {
    const filename = profile.targetRole.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "my";
    const url = URL.createObjectURL(new Blob([draft], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${filename}-resume.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Downloaded. Check every detail before you send it.");
  };

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setNotice("Copied to your clipboard.");
    } catch {
      setNotice("Copying is blocked in this browser. Select the text and copy it instead.");
    }
  };

  return (
    <main className="page" id="main">
      <PageHeader title="Resume builder">Rough notes are fine. The draft uses only the facts you give, and nothing on this page is saved to your account.</PageHeader>
      <div className="resume">
        <form className="form form-panel" onSubmit={onBuild} noValidate>
          <Field label="Target role" maxLength={160} placeholder="For example, product designer" {...bind("targetRole")} />
          <fieldset className="form-columns">
            <legend>Your experience <span>Fill in at least one</span></legend>
            <Field className="wide" label="Work and projects" as="textarea" rows={6} maxLength={12000} hint="Roles, dates, what you did and what came of it" {...bind("experience")} />
            <Field label="Education" as="textarea" rows={4} maxLength={4000} hint="Degrees, schools, dates" {...bind("education")} />
            <Field label="Skills" as="textarea" rows={4} maxLength={3000} hint="Ones you can back up with an example" {...bind("skills")} />
          </fieldset>
          <fieldset className="form-columns">
            <legend>Contact details <span>Optional</span></legend>
            <Field label="Name" autoComplete="name" maxLength={120} {...bind("name")} />
            <Field label="Email" type="email" autoComplete="email" maxLength={250} error={emailError} {...bind("email")} />
            <Field label="Phone" type="tel" autoComplete="tel" maxLength={80} {...bind("phone")} />
            <Field label="Location" maxLength={120} placeholder="City, country" {...bind("location")} />
          </fieldset>
          <Field label="Job description" optional as="textarea" rows={4} maxLength={12000} hint="Paste a posting to tailor the draft to it" {...bind("jobDescription")} />
          <AIConsent checked={consentToAI} onChange={setConsentToAI} />
          <Alert>{error}</Alert>
          <div className="form-actions">
            <button className="btn btn-primary btn-large" type="submit" disabled={busy || !consentToAI || !profile.targetRole.trim() || !hasDetails}>{busy ? "Writing draft…" : draft ? "Rebuild draft" : "Build my draft"}</button>
            {busy && <Loading>Organising your experience</Loading>}
          </div>
          {draft && <p className="muted">Rebuilding replaces the draft, including any edits you made to it.</p>}
        </form>
        <section className="resume-draft" ref={draftPanel} aria-labelledby="draft-title">
          <header>
            <h2 id="draft-title">Your draft</h2>
            {draft && <div><button type="button" className="btn btn-quiet" onClick={onCopy}><Copy aria-hidden="true" />Copy</button><button type="button" className="btn btn-outline" onClick={onDownload}><Download aria-hidden="true" />Download</button></div>}
          </header>
          {draft
            ? <textarea aria-label="Resume draft, editable" value={draft} onChange={(event) => setDraft(event.target.value)} spellCheck="true" />
            : <div className="resume-blank"><FileText aria-hidden="true" /><p>Your draft will appear here, ready to edit.</p></div>}
          <p className="muted" role="status">{notice || (draft ? "Edit directly on the page. Check names, dates and every achievement: AI can make mistakes." : "")}</p>
        </section>
      </div>
    </main>
  );
}

export default ResumeBuilderPage;
