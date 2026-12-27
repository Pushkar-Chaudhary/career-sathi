import { useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import Trail from "../../components/trail/Trail";
import { PageHeader } from "../../components/ui";
import { CAREER_PATHS, INTERESTS } from "./careerPaths";

function Explore() {
  const [params, setParams] = useSearchParams();
  const [interest, setInterest] = useState("");
  const path = CAREER_PATHS.find(({ id }) => id === params.get("path")) || CAREER_PATHS[0];
  const visible = CAREER_PATHS.filter(({ interests }) => !interest || interests.includes(interest));

  const choose = (id) => setParams({ path: id }, { replace: true, preventScrollReset: true });
  const chooseInterest = (id) => {
    const next = interest === id ? "" : id;
    setInterest(next);
    const matches = CAREER_PATHS.filter(({ interests }) => !next || interests.includes(next));
    if (!matches.includes(path)) choose(matches[0].id);
  };

  return (
    <main className="page" id="main">
      <PageHeader title="Explore career paths">See what the work is like, how people get in, and the stages along the way. Nothing here commits you to anything.</PageHeader>

      <div className="chips" role="group" aria-label="Filter by what you enjoy">
        <span>I enjoy</span>
        {INTERESTS.map(({ id, label }) => <button type="button" className="chip" key={id} aria-pressed={interest === id} onClick={() => chooseInterest(id)}>{label}</button>)}
      </div>

      <div className="explore">
        <nav className="path-list" aria-label="Career paths">
          {visible.map(({ id, title }) => <button type="button" key={id} aria-current={id === path.id ? "true" : undefined} onClick={() => choose(id)}>{title}</button>)}
        </nav>
        <PathDetail key={path.id} path={path} />
      </div>
    </main>
  );
}

function PathDetail({ path }) {
  const [stage, setStage] = useState(0);
  const stages = path.stages.map(([title, detail]) => ({ title, detail }));
  return (
    <article className="path" aria-labelledby="path-title">
      <div className="path-intro">
        <h2 id="path-title">{path.title}</h2>
        <p>{path.summary}</p>
      </div>
      <section className="path-trail" aria-label={`Stages toward becoming a ${path.title.toLowerCase()}`}>
        <Trail stages={stages} active={stage} onSelect={setStage} />
        <div className="stage-card" aria-live="polite" key={stage}>
          <p>Stage {stage + 1} of {stages.length}</p>
          <h3>{stages[stage].title}</h3>
          <p>{stages[stage].detail}</p>
          <div className="stage-nav">
            <button type="button" className="btn btn-quiet" onClick={() => setStage(stage - 1)} disabled={stage === 0}>Previous</button>
            <button type="button" className="btn btn-quiet" onClick={() => setStage(stage + 1)} disabled={stage === stages.length - 1}>Next stage</button>
          </div>
        </div>
      </section>
      <div className="path-facts">
        <section><h3>What you would do</h3><ul>{path.day.map((item) => <li key={item}>{item}</li>)}</ul></section>
        <section><h3>What helps</h3><ul>{path.skills.map((item) => <li key={item}>{item}</li>)}</ul></section>
        <section className="path-entry"><h3>Getting in</h3><p>{path.entry}</p></section>
        <section>
          <h3>Start learning</h3>
          <ul className="link-list">{path.resources.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}<ExternalLink aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a></li>)}</ul>
        </section>
      </div>
      <div className="path-next">
        <p>Interested? Build a plan around your own starting point and time.</p>
        <Link className="btn btn-primary" to={`/roadmap?goal=${encodeURIComponent(path.title)}`}>Plan this path <ArrowRight aria-hidden="true" /></Link>
      </div>
    </article>
  );
}

export default Explore;
