import { useEffect, useState } from "react";
import { useRouteError } from "react-router-dom";
import { Loading } from "./ui";

const RELOAD_KEY = "career-sathi:reloaded-at";
const RELOAD_WINDOW_MS = 30000;

// Browsers word this differently. It usually means a new version was deployed
// while this tab was open, so the page files it knows about are gone.
const MISSING_FILE = /dynamically imported module|importing a module script failed|valid javascript mime type|unable to preload css/i;

function canReload(error) {
  if (!MISSING_FILE.test(error?.message || "") || navigator.onLine === false) return false;
  try {
    // Reload once only, so a file that is really broken cannot cause a loop.
    return Date.now() - Number(sessionStorage.getItem(RELOAD_KEY) || 0) > RELOAD_WINDOW_MS;
  } catch {
    return false;
  }
}

function RouteError() {
  const error = useRouteError();
  const [reloading] = useState(() => canReload(error));

  useEffect(() => {
    if (!reloading) return;
    try {
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
      return;
    }
    window.location.reload();
  }, [reloading]);

  if (reloading) return <main className="screen-message"><Loading>Getting the latest version</Loading></main>;

  return (
    <main className="screen-message" role="alert">
      <h1>This page didn't load</h1>
      <p>Check your internet connection, then reload. Anything you saved is still there.</p>
      <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload page</button>
      <a href="/">Go to the home page</a>
    </main>
  );
}

export default RouteError;
