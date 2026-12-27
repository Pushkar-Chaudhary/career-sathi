// Vector version of the Career Sathi mark: the open ring and the rising arrow.
function BrandLogo({ compact = false, className = "" }) {
  return (
    <span className={`brand${className ? ` ${className}` : ""}`}>
      <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="brand-sweep" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#0b4da2" />
            <stop offset="1" stopColor="#17bdb8" />
          </linearGradient>
        </defs>
        <path d="M27 9.6A17 17 0 1 0 38.8 30" fill="none" stroke="url(#brand-sweep)" strokeWidth="4" strokeLinecap="round" />
        <path d="M4 45c9-12 23-9 32.500-25.500l-4.700-2.200L45 4l1.500 18.500-4.900-2.400C32 40 17 35 4 45Z" fill="url(#brand-sweep)" />
      </svg>
      {compact ? <span className="sr-only">Career Sathi</span> : <span className="brand-name">Career <b>Sathi</b></span>}
    </span>
  );
}

export default BrandLogo;
