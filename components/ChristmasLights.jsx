// components/ChristmasLights.jsx
// String lights along the top of a section. The parent needs `relative` and `overflow-hidden`.

const BULBS = ["#ff4d4f", "#4ade80", "#ffd23f", "#f8fafc"];

export default function ChristmasLights({ className = "" }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 flex ${className}`}>
      {/* One swag and bulb, repeated, so it never stretches */}
      {Array.from({ length: 56 }, (_, i) => {
        const color = BULBS[i % BULBS.length];
        return (
          <svg key={i} width="48" height="36" viewBox="0 0 48 36" className="shrink-0 overflow-visible">
            <path d="M0 4 Q24 20 48 4" fill="none" stroke="#5b7a68" strokeWidth="1.5" />
            <rect x="21" y="11" width="6" height="6" rx="1" fill="#2f5443" />
            <g className="animate-pulse motion-reduce:animate-none" style={{ animationDelay: `${(i % 4) * 0.4}s` }}>
              <ellipse cx="24" cy="24" rx="9" ry="11" fill={color} opacity="0.25" />
              <ellipse cx="24" cy="23" rx="5" ry="7.5" fill={color} />
              <ellipse cx="22.5" cy="20.5" rx="1.3" ry="2.4" fill="#fff" opacity="0.8" />
            </g>
          </svg>
        );
      })}
    </div>
  );
}
