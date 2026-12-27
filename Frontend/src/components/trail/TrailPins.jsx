import { waypointFraction } from "./trailMath";

// Waypoints are real buttons, so the trail works with a keyboard and screen reader.
function TrailPins({ stages, active, progress, onSelect, positions, listRef }) {
  return (
    <ol className="trail-pins" ref={listRef}>
      {stages.map((stage, index) => {
        const reached = waypointFraction(index, stages.length) <= progress + 0.001;
        const state = `${index === active ? " is-active" : ""}${reached ? " is-reached" : ""}`;
        const style = positions ? { left: `${positions[index][0]}%`, top: `${positions[index][1]}%` } : undefined;
        return (
          <li key={stage.title} style={style}>
            {onSelect ? (
              <button type="button" className={`trail-pin${state}`} onClick={() => onSelect(index)} aria-pressed={index === active} aria-label={`Stage ${index + 1}: ${stage.title}`}>{index + 1}</button>
            ) : (
              <span className={`trail-pin${state}`}>{index + 1}<span className="sr-only">: {stage.title}{reached ? ", reached" : ""}</span></span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default TrailPins;
