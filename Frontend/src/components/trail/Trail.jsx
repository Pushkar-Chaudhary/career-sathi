import { useEffect, useRef, useState } from "react";
import TrailPins from "./TrailPins";
import TrailStatic from "./TrailStatic";
import { waypointFraction } from "./trailMath";

/**
 * The hill with its trail. `active` is the selected waypoint; `reached` is how many
 * waypoints the crimson trail has passed (defaults to everything up to `active`).
 */
function Trail({ stages, active = -1, reached = active + 1, onSelect, decor = false, className = "" }) {
  const host = useRef(null);
  const pins = useRef(null);
  const scene = useRef(null);
  const [ready, setReady] = useState(false);
  const count = stages.length;
  const progress = reached > 0 ? waypointFraction(reached - 1, count) : 0;
  const latestProgress = useRef(progress);

  useEffect(() => {
    latestProgress.current = progress;
    scene.current?.setProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (navigator.connection?.saveData) return undefined;
    let cancelled = false;
    const load = async () => {
      try {
        const { createTrailScene } = await import("./createTrailScene");
        if (cancelled) return;
        scene.current = createTrailScene({
          host: host.current,
          pins: pins.current,
          count,
          decor,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => setReady(true),
        });
        scene.current.setProgress(latestProgress.current);
      } catch {
        // No WebGL, or the chunk could not load: the static drawing stays in place.
      }
    };
    // Let the page's text and controls paint before fetching the 3D code.
    const timer = setTimeout(load, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, [count, decor]);

  const pinProps = { stages, active, progress, onSelect };
  return (
    <div className={`trail${ready ? " is-ready" : ""}${className ? ` ${className}` : ""}`}>
      {!ready && <TrailStatic {...pinProps} />}
      <div className="trail-canvas" ref={host} />
      <div className="trail-live" hidden={!ready}><TrailPins {...pinProps} listRef={pins} /></div>
    </div>
  );
}

export default Trail;
