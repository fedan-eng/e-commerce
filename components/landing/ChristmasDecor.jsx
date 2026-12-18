// components/landing/ChristmasDecor.jsx
// Seasonal layer for BundleHero: string lights, hanging baubles, snow, a sparkle and a ribbon curl.
// Purely decorative: never blocks clicks, hidden from screen readers, still for "reduce motion".
// (The Christmas cap is part of the product art.)

const BULBS = ["#ff4d4f", "#ffd23f", "#4ade80", "#f8fafc", "#60a5fa"];

// [left %, top %, size px]
const SNOW = [
  [6, 17, 5], [31, 9, 3], [58, 14, 4], [72, 24, 6], [47, 31, 3], [89, 36, 4],
  [9, 42, 7], [38, 47, 3], [64, 43, 5], [4, 61, 4], [81, 58, 3], [95, 70, 5],
];

// right = distance from the right edge, drop = length of the string
const BAUBLES = [
  { right: 14, drop: 92, size: 22, light: "#ffe58a", dark: "#d98e04" },
  { right: 44, drop: 156, size: 18, light: "#ff7a7a", dark: "#b3121b" },
];

export default function ChristmasDecor() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* String lights: one swag and bulb, repeated, so they never stretch */}
      <div className="absolute inset-x-0 top-0 flex">
        {Array.from({ length: 56 }, (_, i) => {
          const color = BULBS[i % BULBS.length];
          return (
            <svg key={i} width="48" height="36" viewBox="0 0 48 36" className="shrink-0 overflow-visible">
              <path d="M0 4 Q24 20 48 4" fill="none" stroke="#12251f" strokeWidth="1.5" />
              <rect x="21" y="11" width="6" height="6" rx="1" fill="#1f3a30" />
              <g className="animate-pulse motion-reduce:animate-none" style={{ animationDelay: `${(i % 4) * 0.4}s` }}>
                <ellipse cx="24" cy="24" rx="9" ry="11" fill={color} opacity="0.25" />
                <ellipse cx="24" cy="23" rx="5" ry="7.5" fill={color} />
                <ellipse cx="22.5" cy="20.5" rx="1.3" ry="2.4" fill="#fff" opacity="0.8" />
              </g>
            </svg>
          );
        })}
      </div>

      {BAUBLES.map((b) => (
        <div key={b.right} className="absolute top-3 flex flex-col items-center" style={{ right: b.right }}>
          <span className="w-px bg-gradient-to-b from-[#f5d67b]/40 to-[#f5d67b]" style={{ height: b.drop }} />
          <span className="h-1.5 w-2 rounded-sm bg-[#f5d67b]" />
          <span
            className="rounded-full shadow-md"
            style={{ width: b.size, height: b.size, background: `radial-gradient(circle at 32% 30%, ${b.light}, ${b.dark} 75%)` }}
          />
        </div>
      ))}

      {SNOW.map(([x, y, size], i) => (
        <span
          key={i}
          className="absolute animate-pulse rounded-full bg-white/80 motion-reduce:animate-none"
          style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${(i % 5) * 0.5}s` }}
        />
      ))}

      {/* Sparkle */}
      <svg viewBox="0 0 24 24" className="absolute left-[86%] top-[47%] h-5 w-5 animate-pulse fill-white motion-reduce:animate-none">
        <path d="M12 0Q13.5 10.5 24 12Q13.5 13.5 12 24Q10.5 13.5 0 12Q10.5 10.5 12 0Z" />
      </svg>

      {/* Red ribbon curl */}
      <svg viewBox="0 0 20 40" className="absolute right-2 top-[43%] h-10 w-5">
        <path d="M14 2C2 8 2 14 11 19S18 30 5 38" fill="none" stroke="#e5252c" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}
