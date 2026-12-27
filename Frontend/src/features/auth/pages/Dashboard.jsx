import { useEffect, useState } from "react";
import { ArrowRight, Briefcase, MessagesSquare } from "lucide-react";
import { Link } from "react-router-dom";
import Trail from "../../../components/trail/Trail";
import { Alert, EmptyState, Loading } from "../../../components/ui";
import { readDevice } from "../../../lib/deviceStore";
import { excerpt, formatDate, messageFrom } from "../../../lib/format";
import Pipeline from "../../applications/Pipeline";
import { STATUSES } from "../../applications/statuses";
import { useAuth } from "../hooks/useAuth";
import { getApplications } from "../services/applications.api";
import { getInterviewReports } from "../services/auth.api";

// Every step is judged from something the person has actually done.
function getJourney({ user, roadmap, reports, applications }) {
  const goal = user.profile?.goal;
  return [
    { title: "Set a goal", done: Boolean(goal), detail: "Choose a role to aim for. You can change it later.", doneDetail: "Your goal is set. Update it whenever your plans change.", to: goal ? "/settings" : "/explore", link: "Explore career paths" },
    { title: "Plan the route", done: Boolean(roadmap), detail: "Turn your goal into stages that fit your week, and save the plan.", doneDetail: "Your roadmap is saved. Open it to mark stages as you finish them.", to: "/roadmap", link: "Build a roadmap" },
    { title: "Practise", done: reports.length > 0, detail: "Get questions and a 7-day plan for a role you like.", doneDetail: "You have a practice set. Go back to its questions and 7-day plan.", to: "/interview-prep", link: "Create a practice set" },
    { title: "Apply", done: applications.some(({ status }) => status !== "saved"), detail: "Save a role you have found, then mark it applied when you send it.", doneDetail: "You have started applying. Keep each status up to date.", to: "/applications", link: "Track an application" },
    { title: "Interview", done: applications.some(({ status }) => ["interviewing", "offer"].includes(status)), detail: "Keep applying, and move a role to Interviewing when you hear back.", doneDetail: "You have reached the interview stage. Practise for that role before the day.", to: "/applications", link: "Update your applications" },
  ];
}

function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ reports: [], applications: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const roadmap = readDevice(user.id, "roadmap");

  useEffect(() => {
    let active = true;
    Promise.all([getInterviewReports(), getApplications()])
      .then(([{ reports }, { applications }]) => { if (active) setData({ reports, applications }); })
      .catch((requestError) => { if (active) setError(messageFrom(requestError, "Could not load your workspace. Refresh the page to try again.")); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <main className="page" id="main"><Loading>Opening your workspace</Loading></main>;

  const { reports, applications } = data;
  const journey = getJourney({ user, roadmap, reports, applications });
  const done = journey.filter((step) => step.done).length;
  const nextIndex = journey.findIndex((step) => !step.done);
  const shown = selected ?? (nextIndex < 0 ? journey.length - 1 : nextIndex);
  const step = journey[shown];
  const recent = applications.slice(0, 4);

  return (
    <main className="page dashboard" id="main">
      <Alert>{error}</Alert>
      <section className="journey">
        <div className="journey-copy">
          <h1>Namaste, {user.username}</h1>
          <p>{user.profile?.goal ? <>You are aiming for <b>{user.profile.goal}</b>. <Link to="/settings">Change</Link></> : "Tell us where you are heading and we will shape your workspace around it."}</p>
          {!user.profile && <Link to="/welcome">Set up your profile</Link>}
          {!error && (
            <div className="next-step" aria-live="polite">
              <p>{step.done ? "Done" : shown === nextIndex ? "Your next step" : "Coming up"}</p>
              <h2>{step.title}</h2>
              <p>{step.done ? step.doneDetail : step.detail}</p>
              <Link className="btn btn-primary" to={step.to}>{step.done ? "Open" : step.link} <ArrowRight aria-hidden="true" /></Link>
            </div>
          )}
        </div>
        {!error && <div className="journey-trail">
          <Trail stages={journey} active={shown} reached={nextIndex < 0 ? journey.length : nextIndex} onSelect={setSelected} />
          <p className="journey-count">{done} of {journey.length} steps done</p>
        </div>}
      </section>

      {!error && <div className="dashboard-grid">
        <section aria-labelledby="applications-title">
          <header><h2 id="applications-title">Applications</h2><Link to="/applications">{applications.length ? "See all" : "Open tracker"}</Link></header>
          {applications.length ? (
            <>
              <Pipeline applications={applications} compact />
              <ul className="rows">{recent.map((item) => <li key={item._id}><div><b>{item.role}</b><span>{item.company}</span></div><span className={`tag status-${item.status}`}>{STATUSES.find(({ value }) => value === item.status)?.label}</span></li>)}</ul>
            </>
          ) : <EmptyState icon={Briefcase} title="Nothing tracked yet">Save the next role you like so you do not lose the link or the deadline.</EmptyState>}
        </section>
        <section aria-labelledby="practice-title">
          <header><h2 id="practice-title">Interview practice</h2><Link to="/interview-prep">{reports.length ? "See all" : "Start"}</Link></header>
          {reports.length ? (
            <ul className="rows">{reports.slice(0, 5).map((report) => <li key={report._id}><Link to={`/interview-prep?report=${report._id}`}><b>{excerpt(report.jobDescription, 64)}</b><span>{formatDate(report.createdAt)}</span></Link><span className="tag">{report.matchScore}% match</span></li>)}</ul>
          ) : <EmptyState icon={MessagesSquare} title="No practice sets yet">Paste a job description to get questions written for that role.</EmptyState>}
        </section>
      </div>}
    </main>
  );
}

export default Dashboard;
