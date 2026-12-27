import { LAYERS, LAYER_HEIGHT, SUMMIT_HEIGHT, TRAIL_POINTS, layerColor, pointAt, radiusAt, sampleIndex, waypointFraction } from "./trailMath";
import TrailPins from "./TrailPins";

// Flat drawing of the same hill: shown while the 3D scene loads, and instead of
// it when WebGL is unavailable or the visitor has asked to save data.
const WIDTH = 9;
const HEIGHT = 6;
const project = ([x, y, z]) => [WIDTH / 2 + x, 4.55 - y * 0.95 + z * 0.3];
const toPath = (points) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");
const ANGLES = Array.from({ length: 73 }, (_, i) => (i / 72) * Math.PI * 2);
const outline = (level, height) => ANGLES.map((angle) => {
  const r = radiusAt(level, angle);
  return project([r * Math.cos(angle), height, r * Math.sin(angle)]);
});

const TERRACES = Array.from({ length: LAYERS }, (_, k) => {
  const bottom = outline(k, k * LAYER_HEIGHT);
  const top = outline(k, (k + 1) * LAYER_HEIGHT);
  return { bottom: `${toPath(bottom)}Z`, top: `${toPath(top)}Z`, side: layerColor(k, 0.82), face: layerColor(k) };
});
const TRAIL = TRAIL_POINTS.map(project);
const [flagX, flagY] = project([0, SUMMIT_HEIGHT, 0]);

function TrailStatic({ stages, active, progress, onSelect }) {
  const positions = stages.map((_, index) => {
    const [x, y] = project(pointAt(waypointFraction(index, stages.length)));
    return [(x / WIDTH) * 100, ((y - 0.42) / HEIGHT) * 100];
  });
  return (
    <div className="trail-static">
      <div className="trail-static-frame">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
          <ellipse cx={WIDTH / 2} cy="4.75" rx="3.9" ry="1.05" fill="#0b2f63" opacity=".12" />
          {TERRACES.map((terrace, index) => (
            <g key={index}>
              <path d={terrace.bottom} fill={terrace.side} stroke={terrace.side} strokeWidth=".1" />
              <path d={terrace.top} fill={terrace.face} />
            </g>
          ))}
          <path d={toPath(TRAIL)} fill="none" stroke="#fff" strokeWidth=".09" strokeLinejoin="round" strokeLinecap="round" />
          <path d={toPath(TRAIL.slice(0, sampleIndex(progress) + 1))} fill="none" stroke="#d42a4a" strokeWidth=".11" strokeLinejoin="round" strokeLinecap="round" />
          <g transform={`translate(${flagX} ${flagY})`}>
            <path d="M0 0V-.95" stroke="#5a4632" strokeWidth=".05" />
            <path d="M.02-.95.55-.66.2-.62.58-.3H.02Z" fill="#d42a4a" stroke="#123c8c" strokeWidth=".04" />
          </g>
        </svg>
        <TrailPins stages={stages} active={active} progress={progress} onSelect={onSelect} positions={positions} />
      </div>
    </div>
  );
}

export default TrailStatic;
