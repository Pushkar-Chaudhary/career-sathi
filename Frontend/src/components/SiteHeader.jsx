import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";
import BrandLogo from "./BrandLogo";

function SiteHeader() {
  const { user } = useAuth();
  return (
    <header className="site-header">
      <a className="skip-link" href="#main">Skip to content</a>
      <Link to="/" className="brand-link"><BrandLogo /></Link>
      <nav aria-label="Main">
        <NavLink to="/explore">Career paths</NavLink>
        {user
          ? <Link className="btn btn-primary" to="/dashboard">Open my workspace</Link>
          : <><Link to="/login">Sign in</Link><Link className="btn btn-primary" to="/register">Create account</Link></>}
      </nav>
    </header>
  );
}

export default SiteHeader;
