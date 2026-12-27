import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import SessionGate from "./SessionGate";

function ProtectedRoute() {
  const { user } = useAuth();
  const { pathname, search } = useLocation();
  return <SessionGate>{user ? <Outlet /> : <Navigate to="/login" replace state={{ from: `${pathname}${search}` }} />}</SessionGate>;
}

export default ProtectedRoute;
