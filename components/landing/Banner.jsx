import React from 'react';
import Link from 'next/link';
import BatteryCharge from './BatteryCharge';
import { Reveal } from '@/components/motion/Reveal';

// Rounded so server and browser render identical numbers
const r = (n) => Math.round(n * 10) / 10;

// A pine sprig: a stem with pairs of needles
const Sprig = ({ x, len, lean }) => (
  <g strokeLinecap="round">
    <path d={`M${x} 8 q${lean / 2} ${len / 2} ${lean} ${len}`} fill="none" stroke="#0A321B" strokeWidth="2" />
    {Array.from({ length: Math.floor(len / 6) }, (_, i) => {
      const t = (i + 1) / (Math.floor(len / 6) + 1);
      const px = r(x + lean * t * t);
      const py = r(8 + len * t);
      return (
        <path key={i} d={`M${px - 11} ${py + 7}L${px} ${py}L${px + 11} ${py + 8}`}
          fill="none" stroke={i % 2 ? '#0F5C32' : '#0A4525'} strokeWidth="1.8" />
      );
    })}
  </g>
);

const Bauble = ({ x, y, light, dark }) => (
  <g>
    <path d={`M${x} 6V${y - 12}`} stroke="#B8860B" strokeWidth="1" />
    <circle cx={x} cy={y} r="10" fill={dark} />
    <circle cx={x - 1.5} cy={y - 1.5} r="7.5" fill={light} />
    <ellipse cx={x - 4} cy={y - 4} rx="2" ry="3" fill="#fff" opacity="0.7" transform={`rotate(35 ${x - 4} ${y - 4})`} />
    <rect x={x - 3.5} y={y - 13} width="7" height="4" rx="1" fill="#E9B949" />
    <path d={`M${x} ${y - 14}l-10 -5v10zM${x} ${y - 14}l10 -5v10z`} fill="#D7193F" />
    <circle cx={x} cy={y - 14} r="2.5" fill="#9E0F2D" />
  </g>
);

// Repeats as a pattern, so it covers any width without stretching
const Garland = () => (
  <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[84px] w-full">
    <defs>
      <pattern id="xmas-garland" width="240" height="84" patternUnits="userSpaceOnUse">
        {[14, 38, 60, 86, 108, 132, 156, 182, 204, 228].map((x, i) => (
          <Sprig key={x} x={x} len={[42, 26, 52, 32, 46][i % 5]} lean={i % 2 ? 8 : -8} />
        ))}
        {Array.from({ length: 40 }, (_, i) => (
          <path key={i} d={`M${i * 6} 4l${i % 2 ? 9 : -5} ${10 + (i % 3) * 4}`}
            stroke={i % 2 ? '#0F5C32' : '#0A321B'} strokeWidth="2" strokeLinecap="round" />
        ))}
        <path d="M0 5Q60 11 120 5T240 5" fill="none" stroke="#0A321B" strokeWidth="5" />
        <Bauble x={48} y={48} light="#FFD666" dark="#C98A0A" />
        <Bauble x={120} y={56} light="#F0345A" dark="#9E0F2D" />
        <Bauble x={198} y={40} light="#FFD666" dark="#C98A0A" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#xmas-garland)" />
  </svg>
);

// A gift box standing on the floor line (y = 250)
const Gift = ({ x, y, w, body, shade, lid, ribbon, bow, bowShade }) => {
  const c = x + w / 2;
  const s = w / 120;
  return (
    <g>
      <rect x={x} y={y + 22} width={w} height={250 - y - 22} fill={body} />
      <rect x={x + w * 0.68} y={y + 22} width={w * 0.32} height={250 - y - 22} fill={shade} />
      <rect x={x} y={y + 22} width={w} height="8" fill="#000" opacity="0.22" />
      <rect x={x - 7} y={y} width={w + 14} height="24" rx="3" fill={lid} />
      <rect x={x - 7} y={y} width={w + 14} height="4" rx="2" fill="#fff" opacity="0.22" />
      <rect x={c - 8 * s} y={y} width={16 * s} height={250 - y} fill={ribbon} />
      <rect x={c - 3 * s} y={y} width={3 * s} height={250 - y} fill="#fff" opacity="0.35" />
      <g transform={`translate(${c} ${y}) scale(${s})`}>
        <path d="M0 0C-14 -34 -54 -36 -50 -14C-47 2 -18 4 0 0Z" fill={bow} />
        <path d="M0 0C14 -34 54 -36 50 -14C47 2 18 4 0 0Z" fill={bow} />
        <path d="M-3 -3C-16 -20 -38 -22 -37 -12C-34 -3 -16 -2 -3 -3ZM3 -3C16 -20 38 -22 37 -12C34 -3 16 -2 3 -3Z" fill={bowShade} />
        <rect x="-9" y="-13" width="18" height="15" rx="6" fill={bow} stroke={bowShade} strokeWidth="1.5" />
      </g>
    </g>
  );
};

const Gifts = () => (
  <svg aria-hidden="true" viewBox="0 0 360 250" className="block h-auto w-full">
    <Gift x={32} y={112} w={126} body="#E0243F" shade="#B5142D" lid="#C91A36"
      ribbon="#E9B949" bow="#FFE08A" bowShade="#D49B1F" />
    <Gift x={200} y={70} w={126} body="#12764A" shade="#0B5A37" lid="#0E653F"
      ribbon="#E9B949" bow="#FFE08A" bowShade="#D49B1F" />
    <Gift x={146} y={172} w={70} body="#F4CA57" shade="#D39C21" lid="#E9B541"
      ribbon="#C91A36" bow="#F0345A" bowShade="#9E0F2D" />
  </svg>
);

// [left %, top %, size px]
const SNOW = [
  [8, 24, 4], [47, 18, 6], [90, 22, 7], [70, 34, 4], [4, 52, 3], [62, 49, 5],
  [93, 57, 4], [34, 66, 3], [78, 70, 3], [12, 76, 5], [52, 82, 4], [96, 84, 5],
];

const Banner = () => {
  return (
    <section className="relative w-full overflow-hidden bg-[#00E575] pt-24 md:pt-28">
      <Garland />

      {SNOW.map(([left, top, size], i) => (
        <span key={i} aria-hidden="true"
          className="pointer-events-none absolute animate-pulse rounded-full bg-white motion-reduce:animate-none"
          style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${(i % 4) * 0.5}s` }} />
      ))}

      <div className="relative mx-auto grid max-w-[1400px] px-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12 lg:px-8">
        {/* Copy */}
        <div className="min-w-0 pb-8 lg:pb-16">
          <Reveal as="h2" className="mb-6 text-[34px] font-bold leading-[1.05] tracking-tight text-[#0A321B] sm:text-[48px] md:mb-8 md:text-[56px]">
            Stay on.
          </Reveal>

          {/* Battery: charges up when it scrolls into view */}
          <BatteryCharge />

          <Reveal delay={0.3} className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between lg:flex-col lg:items-start xl:flex-row xl:items-center">
            <p className="max-w-[400px] text-[14px] font-bold leading-[1.45] text-[#0A321B] sm:text-[15px]">
              Find the power bank, earbuds or fan that fits your day.{' '}
              <br className="hidden sm:block" />
              Pay when it arrives.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link href="/products/power-banks"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-full border-[1.5px] border-[#0A321B] bg-[#0A321B] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-black">
                Shop all products
              </Link>
              <a href="https://wa.me/2347018900705" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-full border-[1.5px] border-[#0A321B] px-5 py-2.5 text-[13px] font-semibold text-[#0A321B] transition-colors duration-200 hover:bg-[#0A321B] hover:text-white">
                Chat on WhatsApp
              </a>
            </div>
          </Reveal>
        </div>

        {/* Gifts sit on the bottom edge: under the copy on small screens, beside it on large */}
        <div className="mx-auto w-full max-w-[420px] self-end sm:max-w-[460px] lg:max-w-[520px]">
          <Gifts />
        </div>
      </div>
    </section>
  );
};

export default Banner;