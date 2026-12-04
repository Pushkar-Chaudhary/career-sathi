function BrandLogo({ compact = false, inverse = false, className = "" }) {
  const ink = inverse ? "#ffffff" : "#17203b";
  const accent = inverse ? "#83e4d8" : "#615eea";
  const supporting = inverse ? "#b8c4ff" : "#726fef";
  const label = compact ? "Career Sathi" : "Career Sathi — Guide to Get Hired";

  return (
    <svg
      className={`brand-logo${compact ? " brand-logo-compact" : ""}${inverse ? " brand-logo-inverse" : ""}${className ? ` ${className}` : ""}`}
      viewBox={compact ? "0 0 48 48" : "0 0 252 58"}
      role="img"
      aria-label={label}
      focusable="false"
    >
      <rect x="2" y="2" width="44" height="44" rx="14" fill={inverse ? "rgba(255,255,255,.12)" : "#eef0ff"} />
      <path d="M13 34.5 20.2 27l6.1 4.1L35 18" fill="none" stroke={accent} strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" />
      <path d="M13 34.5h22" fill="none" stroke={supporting} strokeLinecap="round" strokeWidth="2" opacity=".75" />
      <circle cx="35" cy="18" r="3.2" fill={inverse ? "#ffffff" : "#17203b"} />
      {!compact && (
        <>
          <text x="60" y="28" fill={ink} fontFamily="Inter, Arial, sans-serif" fontSize="21" fontWeight="750" letterSpacing="-.7">Career</text>
          <text x="134" y="28" fill={inverse ? "#83e4d8" : "#615eea"} fontFamily="Inter, Arial, sans-serif" fontSize="21" fontWeight="750" letterSpacing="-.7">Sathi</text>
          <text x="61" y="45" fill={inverse ? "#b8c4ff" : "#7b8198"} fontFamily="Inter, Arial, sans-serif" fontSize="8.5" fontWeight="650" letterSpacing="2.1">MAKE YOUR NEXT MOVE</text>
        </>
      )}
    </svg>
  );
}

export default BrandLogo;
