import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";

function SiteFooter() {
  return (
    <footer className="site-footer">
      <BrandLogo />
      <nav aria-label="Footer"><Link to="/explore">Career paths</Link><Link to="/login">Sign in</Link><Link to="/privacy">Privacy policy</Link></nav>
    </footer>
  );
}

export default SiteFooter;
