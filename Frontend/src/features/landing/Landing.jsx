import { useState } from "react";
import { ArrowRight, Briefcase, Compass, FileText, MessagesSquare } from "lucide-react";
import { Link } from "react-router-dom";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import Trail from "../../components/trail/Trail";
import { TiltCard } from "../../components/ui";
import { useAuth } from "../auth/hooks/useAuth";
import { CAREER_PATHS } from "../explore/careerPaths";

const STAGES = [
  { title: "Explore", detail: "Compare career paths by what the work is like and how people get in.", to: "/explore", link: "Browse career paths" },
  { title: "Plan", detail: "Turn a goal into stages that fit the hours you have each week.", to: "/roadmap", link: "Build a roadmap" },
  { title: "Prepare", detail: "Shape your real experience into a resume you can edit and defend.", to: "/resume-builder", link: "Draft a resume" },
  { title: "Practise", detail: "Rehearse questions written for the role you want, with answer guidance.", to: "/interview-prep", link: "Practise questions" },
  { title: "Apply", detail: "Keep every application, link and follow-up note in one place.", to: "/applications", link: "Track applications" },
];

function Landing() {
  const { user } = useAuth();
  const [stage, setStage] = useState(0);
  const current = STAGES[stage];
  const start = user ? "/dashboard" : "/register";

  return (
    <div className="landing">
      <SiteHeader />
      <main id="main">
        <section className="hero">
          <div className="hero-copy">
            <h1>A companion for the climb to your career</h1>
            <p>Career Sathi helps students and young professionals in Nepal choose a direction, plan the steps, prepare for interviews and stay on top of applications.</p>
            <div className="hero-actions">
              <Link className="btn btn-primary btn-large" to={start}>{user ? "Open my workspace" : "Create your account"}</Link>
              <Link className="btn btn-outline btn-large" to="/explore">Explore career paths</Link>
            </div>
          </div>
          <Trail className="hero-trail" stages={STAGES} active={stage} onSelect={setStage} decor />
          <div className="hero-stage" aria-live="polite">
            <div key={stage}>
              <h2>{stage + 1}. {current.title}</h2>
              <p>{current.detail}</p>
            </div>
            <Link to={current.to}>{current.link} <ArrowRight aria-hidden="true" /></Link>
          </div>
        </section>

        <section className="band" aria-labelledby="tools-title">
          <h2 id="tools-title">Four tools that work on the same goal</h2>
          <p className="band-intro">Use one, or follow the trail from start to finish.</p>
          <div className="tool-grid">
            <TiltCard className="tool tool-plan">
              <div className="tool-art" aria-hidden="true">
                <ol className="mini-route"><li>Foundations</li><li>Core tools</li><li>Portfolio project</li><li>Job search</li></ol>
              </div>
              <Compass aria-hidden="true" /><h3>A roadmap that fits your week</h3>
              <p>Say where you are, where you want to be and how many hours you have. Get stages with clear actions and outcomes.</p>
            </TiltCard>
            <TiltCard className="tool tool-practice">
              <div className="tool-art" aria-hidden="true">
                <div className="mini-question"><b>Tell me about a time you worked with incomplete information.</b><span>What it tests: judgement and honesty</span></div>
              </div>
              <MessagesSquare aria-hidden="true" /><h3>Questions for the role you want</h3>
              <p>Paste a job description and your resume. Get likely questions, what each one tests, your skill gaps and a 7-day plan.</p>
            </TiltCard>
            <TiltCard className="tool tool-resume">
              <div className="tool-art" aria-hidden="true"><div className="mini-resume"><i /><i /><i /><i /><i /><i /></div></div>
              <FileText aria-hidden="true" /><h3>A resume from rough notes</h3>
              <p>Write what you did in your own words. Get an organised draft that uses only the facts you gave it.</p>
            </TiltCard>
            <TiltCard className="tool tool-track">
              <div className="tool-art" aria-hidden="true"><div className="mini-board"><span>Saved</span><span>Applied</span><span>Interviewing</span><span>Offer</span></div></div>
              <Briefcase aria-hidden="true" /><h3>Applications in one place</h3>
              <p>Save roles you find anywhere, move them through each stage and keep notes for the follow-up.</p>
            </TiltCard>
          </div>
        </section>

        <section className="band band-sky" aria-labelledby="paths-title">
          <h2 id="paths-title">Not sure what you want yet? Start here</h2>
          <p className="band-intro">Read what a job is like day to day before you choose a course or a college. No account needed.</p>
          <ul className="path-links">
            {CAREER_PATHS.map(({ id, title, summary }) => (
              <li key={id}><Link to={`/explore?path=${id}`}><h3>{title}</h3><p>{summary}</p><ArrowRight aria-hidden="true" /></Link></li>
            ))}
          </ul>
        </section>

        <section className="band band-deep" aria-labelledby="honest-title">
          <h2 id="honest-title">What you should know before you join</h2>
          <dl className="plain-facts">
            <div><dt>We do not promise a job</dt><dd>Career Sathi helps you prepare and stay organised. It does not list vacancies or place candidates.</dd></div>
            <div><dt>AI can be wrong</dt><dd>Roadmaps, questions and resume drafts are written by Google Gemini. Check them before you rely on them.</dd></div>
            <div><dt>AI tools are for adults</dt><dd>You must be 18 or older to use them. Career paths and the application tracker do not use AI.</dd></div>
            <div><dt>You decide what is sent</dt><dd>Nothing goes to the AI until you agree on that form. <Link to="/privacy">Read the privacy policy</Link>.</dd></div>
          </dl>
        </section>

        <section className="band closing">
          <p lang="ne" className="closing-word">साथी</p>
          <div>
            <h2>Sathi means companion</h2>
            <p>Bring a goal, or just a question.</p>
            <Link className="btn btn-primary btn-large" to={start}>{user ? "Open my workspace" : "Create your account"}</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export default Landing;
