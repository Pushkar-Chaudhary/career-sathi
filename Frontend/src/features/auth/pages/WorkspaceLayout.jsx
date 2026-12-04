import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import CareerGuide from "./CareerGuide";
import BrandLogo from "../../../components/BrandLogo";

const workspaceLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/interview-prep", label: "Interview questions" },
  { to: "/resume-builder", label: "Resume builder" },
  { to: "/roadmap", label: "Career roadmap" },
];

function WorkspaceLayout() {
  const { user, handleLogout, loading } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  const onLogout = async () => {
    setLogoutError("");
    try {
      await handleLogout();
      navigate("/login", { replace: true });
    } catch {
      setLogoutError("Unable to sign out. Please try again.");
    }
  };

  return (
    <>
      <header className="workspace-topbar">
        <nav className="workspace-nav" aria-label="Main navigation">
          <NavLink className="workspace-brand" to="/" aria-label="Career Sathi home"><BrandLogo compact /></NavLink>
          <div className="workspace-nav-links">
            {workspaceLinks.map(({ to, label, end }, index) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `workspace-nav-link${isActive ? " is-active" : ""}`}>
                <span className="nav-link-index">{String(index + 1).padStart(2, "0")}</span>{label}
              </NavLink>
            ))}
          </div>
          <div className="workspace-account">
            <div className="workspace-user"><span className="workspace-avatar" aria-hidden="true">{user?.username?.slice(0, 1).toUpperCase()}</span><span className="workspace-username">{user?.username}</span></div>
            <button className="workspace-signout" type="button" onClick={onLogout} disabled={loading}>{loading ? "Signing out..." : "Sign out"}</button>
          </div>
        </nav>
      </header>
      {logoutError && <p className="form-error workspace-logout-error" role="alert">{logoutError}</p>}
      <Outlet />
      <CareerGuide />
    </>
  );
}

export default WorkspaceLayout;
