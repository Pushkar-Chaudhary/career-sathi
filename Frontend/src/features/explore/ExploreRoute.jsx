import { Loading } from "../../components/ui";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";
import { useAuth } from "../auth/hooks/useAuth";
import WorkspaceLayout from "../auth/pages/WorkspaceLayout";
import Explore from "./Explore";

// Open to everyone: visitors get the public frame, signed-in people keep their workspace.
function ExploreRoute() {
  const { user, loading } = useAuth();
  if (loading) return <main className="screen-message"><Loading /></main>;
  if (user) return <WorkspaceLayout><Explore /></WorkspaceLayout>;
  return <><SiteHeader /><Explore /><SiteFooter /></>;
}

export default ExploreRoute;
