import { Link } from "react-router-dom";
import BrandLogo from "../../../components/BrandLogo";
import Trail from "../../../components/trail/Trail";

const STAGES = ["Explore", "Plan", "Prepare", "Practise", "Apply"].map((title) => ({ title }));

function AuthLayout({ title, intro, reached = 1, children, footer }) {
  return (
    <div className="auth">
      <aside className="auth-aside" aria-hidden="true"><Trail stages={STAGES} active={reached - 1} decor /></aside>
      <main className="auth-main" id="main">
        <Link to="/" className="brand-link"><BrandLogo /></Link>
        <div className="auth-form">
          <h1>{title}</h1>
          {intro && <p>{intro}</p>}
          {children}
        </div>
        <footer>{footer}<Link to="/privacy">Privacy policy</Link></footer>
      </main>
    </div>
  );
}

export default AuthLayout;
