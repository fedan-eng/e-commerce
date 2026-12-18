"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaFacebookF, FaInstagram, FaTiktok } from "react-icons/fa6";
import { Snowflake } from "lucide-react";
import { SOCIALS } from "@/lib/socials";
import { STORE_CATEGORIES } from "@/lib/categories";
import { MAGFLEX_PATH } from "@/lib/seo";
import FloatingActions from "@/components/FloatingActions";

const SOCIAL_ICONS = { TikTok: FaTiktok, Instagram: FaInstagram, Facebook: FaFacebookF };

const HELP_LINKS = [
  ["Track your order", "/contact#track"],
  ["Delivery and payment", "/policies"],
  ["Returns and warranty", "/policies"],
  ["Blog", "/blog"],
  ["WhatsApp support", "https://wa.me/2347018900705"],
];

const STORES = [
  { city: "Ikeja", address: "3 Otigba St, Computer Village", phone: "0702 500 4757" },
  { city: "Alaba", address: "20 Fedan St, Ojo, Lagos", phone: "0701 890 0705" },
  { city: "Awka", address: "Awka, Anambra" },
];

const linkClass = "text-white/70 hover:text-white text-[14px] transition-colors";

// [left %, top %, size px]
const SNOW = [
  [62, 9, 3], [41, 17, 3], [47, 26, 4], [56, 33, 3], [6, 41, 2], [42, 45, 3],
  [86, 50, 5], [30, 55, 3], [49, 63, 4], [65, 72, 5], [84, 73, 4], [20, 77, 3],
  [92, 86, 3], [10, 90, 5], [74, 92, 3],
];

const Bauble = ({ className, size, light, dark }) => (
  <div className={`absolute top-0 flex flex-col items-center ${className}`}>
    <span className="w-px flex-1 bg-gradient-to-b from-[#E9B949]/40 to-[#E9B949]" />
    <svg width={size} height={size + 6} viewBox="0 0 24 30">
      <rect x="8.5" y="0" width="7" height="7" rx="1.5" fill="#E9B949" />
      <circle cx="12" cy="18" r="12" fill={dark} />
      <circle cx="10.5" cy="16.5" r="9" fill={light} />
      <ellipse cx="7.5" cy="13.5" rx="2" ry="3.5" fill="#fff" opacity="0.7" transform="rotate(35 7.5 13.5)" />
    </svg>
  </div>
);

// Pine trees repeat as a pattern (no stretching); the snow drift sits in front of them
const Forest = () => (
  <div aria-hidden="true" className="pointer-events-none">
    <svg className="block h-[90px] w-full">
      <defs>
        <pattern id="footer-pines" width="220" height="90" patternUnits="userSpaceOnUse">
          {[[22, 44], [62, 22], [106, 2], [150, 34], [192, 16]].map(([x, top]) => (
            <path key={x} fill={top < 20 ? "#0E4A28" : "#0C3D21"}
              d={`M${x} ${top}l14 24h-7l16 24h-9l16 ${90 - top - 48}h-60l16 ${48 + top - 90}h-9l16 -24h-7z`} />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#footer-pines)" />
    </svg>
    <svg viewBox="0 0 1440 40" preserveAspectRatio="none" className="-mt-7 block h-10 w-full">
      <path fill="#fff" d="M0 18C120 0 250 6 370 20S610 34 730 16S990 0 1110 18S1330 30 1440 12V40H0Z" />
    </svg>
  </div>
);

const Footer = () => {
  const pathname = usePathname();

  const staticPaths = ["/register", "/login", "/verify-email", "/reset-password", "/reset-password/token"];
  if (staticPaths.includes(pathname)) return null;

  return (
    <footer className="relative bg-[#082C17] pt-16 text-white md:pt-20">
      {/* Floating Action Buttons (WhatsApp & back to top) */}
      <FloatingActions />

      {/* Decorations: never block clicks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {SNOW.map(([left, top, size], i) => (
          <span key={i} className="absolute animate-pulse rounded-full bg-white/80 motion-reduce:animate-none"
            style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, animationDelay: `${(i % 5) * 0.4}s` }} />
        ))}
        <Bauble className="right-12 h-[400px] lg:h-[170px]" size={22} light="#FFD666" dark="#C98A0A" />
        <Bauble className="right-5 h-[460px] lg:h-[230px]" size={26} light="#F0345A" dark="#9E0F2D" />
      </div>

      <div className="relative max-w-[1400px] mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          {/* Brand & Socials */}
          <div className="flex flex-col gap-5 max-w-sm pr-14 sm:pr-0">
            <Image src="/fillogo-white.webp" alt="Fil Store Logo" width={65} height={28} className="brightness-200 contrast-100" />
            <p className="text-white/80 text-[14px] leading-relaxed">
              Everyday tech for real Nigerian days.<br />
              {/* Extensions hidden — no stock. Was: "Power banks, audio, chargers, cables, sockets and fans." */}
              Power banks, chargers, wearables and lifestyle gadgets.
            </p>
            <div className="flex items-center gap-5 mt-2">
              {SOCIALS.map(({ name, url }) => {
                const Icon = SOCIAL_ICONS[name];
                return (
                  <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={`FIL on ${name}`}
                    className="text-white hover:text-[#00E575] transition-colors">
                    <Icon size={20} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-semibold text-[15px] mb-5">Shop</h3>
            <ul className="flex flex-col gap-3.5">
              {/* The category pages (lib/categories.js), so this follows whatever the store sells */}
              {STORE_CATEGORIES.map((c) => (
                <li key={c.slug}><Link href={`/products/${c.slug}`} className={linkClass}>{c.title}</Link></li>
              ))}
              <li><Link href={MAGFLEX_PATH} className={linkClass}>MagFlex Power Bank</Link></li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="font-semibold text-[15px] mb-5">Help</h3>
            <ul className="flex flex-col gap-3.5">
              {HELP_LINKS.map(([label, href]) => (
                <li key={label}><Link href={href} className={linkClass}>{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Visit Us */}
          <div>
            <h3 className="font-semibold text-[15px] mb-5">Visit us</h3>
            <ul className="flex flex-col gap-6">
              {STORES.map((s) => (
                <li key={s.city}>
                  <p className="font-semibold text-[14px] mb-1">{s.city}</p>
                  <p className="text-white/70 text-[13px] leading-snug mb-0.5">{s.address}</p>
                  {s.phone && (
                    <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="text-white/70 text-[13px] hover:text-[#00E575] transition-colors">{s.phone}</a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Holiday greeting */}
        <div className="relative mt-12 px-8 py-4 text-center">
          <Snowflake aria-hidden size={22} strokeWidth={1.25} className="absolute left-0 top-0 text-white/60" />
          <Snowflake aria-hidden size={14} strokeWidth={1.25} className="absolute left-0 bottom-0 text-white/50" />
          <Snowflake aria-hidden size={24} strokeWidth={1.25} className="absolute right-0 top-5 text-white/60" />
          <p className="text-[20px] sm:text-[28px] font-extrabold leading-tight">
            <span className="block text-[#FFD97A]">Merry Christmas</span>
            &amp; a Happy New Year
          </p>
          <p className="mt-2 text-[13px] text-white/70">From all of us at FIL. Think quality, think FIL.</p>
        </div>
      </div>

      <Forest />

      {/* Bottom row, on the snow */}
      <div className="relative -mt-px bg-white px-4 pb-8 pt-1 text-[#1a1a1a]">
        <div className="max-w-[1336px] mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-[13px] text-[#1a1a1a]/70">© 2026 FIL E-Commerce</p>
          <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6 text-[13px]">
            <div className="flex items-center gap-2">
              <span>Secure payments by</span>
              <span className="flex items-center justify-center rounded-sm border border-black/10 bg-white px-2 py-1">
                <Image src="/paystack.png" alt="Paystack" width={100} height={60} className="h-3 w-auto object-contain" />
              </span>
            </div>
            <Link href="/policies" className="hover:underline">Terms</Link>
            <Link href="/policies" className="hover:underline">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;