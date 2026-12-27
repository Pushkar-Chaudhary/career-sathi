import { Loading } from "../../../components/ui";
import { useAuth } from "../hooks/useAuth";

// Shared waiting and connection-problem screens for guarded routes.
function SessionGate({ children }) {
  const { loading, sessionError, retrySession } = useAuth();
  if (loading) return <main className="screen-message"><Loading>Checking your session</Loading></main>;
  if (sessionError) {
    return (
      <main className="screen-message" role="alert">
        <h1>We can't reach Career Sathi</h1>
        <p>Check your internet connection, then try again.</p>
        <button type="button" className="btn btn-primary" onClick={retrySession}>Try again</button>
      </main>
    );
  }
  return children;
}

export default SessionGate;
