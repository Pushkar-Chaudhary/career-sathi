import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import SessionGate from "./SessionGate";

// Once someone is signed in this sends them on, so auth pages only set the user.
function GuestRoute({ children, signedInTo }) {
  const { user } = useAuth();
  const location = useLocation();
  if (user) return <Navigate to={signedInTo || location.state?.from || "/dashboard"} replace />;
  return <SessionGate>{children}</SessionGate>;
}

export default GuestRoute;
