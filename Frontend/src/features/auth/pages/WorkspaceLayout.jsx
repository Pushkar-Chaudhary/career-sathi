import { useEffect, useRef } from "react";
import { Briefcase, Compass, Ellipsis, FileText, House, Map, MessagesSquare, Settings } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import BrandLogo from "../../../components/BrandLogo";
import { useAuth } from "../hooks/useAuth";
import CareerGuide from "./CareerGuide";

const LINKS = [
  { to: "/dashboard", label: "Home", icon: House, main: true },
  { to: "/explore", label: "Career paths", short: "Explore", icon: Compass, main: true },
  { to: "/roadmap", label: "Roadmap", icon: Map },
  { to: "/resume-builder", label: "Resume", icon: FileText },
  { to: "/interview-prep", label: "Interview practice", short: "Practice", icon: MessagesSquare, main: true },
  { to: "/applications", label: "Applications", short: "Apply", icon: Briefcase, main: true },
];

function WorkspaceLayout({ children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const more = useRef(null);

  useEffect(() => { if (more.current) more.current.open = false; }, [pathname]);

  return (
    <div className="workspace">
      <a className="skip-link" href="#main">Skip to content</a>
      <aside className="sidebar">
        <Link to="/dashboard" className="brand-link"><BrandLogo /></Link>
        <nav aria-label="Workspace">
          {LINKS.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to}><Icon aria-hidden="true" />{label}</NavLink>)}
        </nav>
        <NavLink to="/settings" className="account-link"><span aria-hidden="true">{user?.username?.slice(0, 1).toUpperCase()}</span><b>{user?.username}</b><Settings aria-hidden="true" /><span className="sr-only">Profile and settings</span></NavLink>
      </aside>
      <div className="workspace-main">
        {children || <Outlet />}
        <footer className="workspace-footer"><Link to="/privacy">Privacy policy</Link></footer>
      </div>
      <nav className="tabbar" aria-label="Workspace, mobile">
        {LINKS.filter(({ main }) => main).map(({ to, label, short, icon: Icon }) => <NavLink key={to} to={to}><Icon aria-hidden="true" />{short || label}</NavLink>)}
        <details ref={more}>
          <summary><Ellipsis aria-hidden="true" />More</summary>
          <div>
            {LINKS.filter(({ main }) => !main).map(({ to, label, icon: Icon }) => <NavLink key={to} to={to}><Icon aria-hidden="true" />{label}</NavLink>)}
            <NavLink to="/settings"><Settings aria-hidden="true" />Profile and settings</NavLink>
          </div>
        </details>
      </nav>
      <CareerGuide />
    </div>
  );
}

export default WorkspaceLayout;
