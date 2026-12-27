import { countByStatus } from "./statuses";

// One segment per status. With `onSelect` the segments filter the list below.
function Pipeline({ applications, selected, onSelect, compact = false }) {
  const most = Math.max(1, ...countByStatus(applications).map(({ count }) => count));
  return (
    <ul className={`pipeline${compact ? " is-compact" : ""}`} aria-label="Applications by status">
      {countByStatus(applications).map(({ value, label, count }) => {
        const content = <><strong>{count}</strong><span>{label}</span><i className={`status-${value}`} style={{ "--share": `${(count / most) * 100}%` }} aria-hidden="true" /></>;
        return (
          <li key={value}>
            {onSelect
              ? <button type="button" aria-pressed={selected === value} onClick={() => onSelect(selected === value ? "" : value)}>{content}</button>
              : <div>{content}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export default Pipeline;
