"use client";

import { Reveal } from "@/components/motion/Reveal";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Maximize2, MoreVertical, Phone, Quote, User, Video } from 'lucide-react';
import { enterFullscreen } from './creatorsShared';

// The full-screen viewer only downloads when someone taps a screenshot
const ReviewsViewer = dynamic(() => import('./ReviewsViewer'), { ssr: false });

// Fallback for the homepage until the admin adds screenshots (Admin → WhatsApp reviews)
const SAMPLE_SCREENSHOTS = [
  'https://pub-2808252d92f04792b5072c00044ff5b2.r2.dev/ReviewW1.png',
  'https://pub-2808252d92f04792b5072c00044ff5b2.r2.dev/ReviewW2.png',
];
// Only three samples — repeat them so the carousel has room to scroll
const SAMPLE_CHATS = Array.from({ length: SAMPLE_SCREENSHOTS.length * 3 }, (_, i) => ({
  id: `sample-${i}`,
  src: SAMPLE_SCREENSHOTS[i % SAMPLE_SCREENSHOTS.length],
}));

// Bubble colours, cycled across the cards
const BUBBLES = ['#D1FADF', '#FEF0C7', '#DCEEFF'];

// Admin links can point at any host; only optimise the ones next.config allows
const OPTIMISED_HOSTS = [
  'pub-2808252d92f04792b5072c00044ff5b2.r2.dev',
  'pub-2793ec977eaa425a9595b78bd8c10d2b.r2.dev',
  'res.cloudinary.com',
];
const canOptimise = (src) => {
  try {
    return OPTIMISED_HOSTS.includes(new URL(src).hostname);
  } catch {
    return false;
  }
};

// chats = [{ id, src }] from lib/whatsappReviews (empty → homepage samples)
// variant "home": intro + controls beside the cards; "category": title row above them
export default function WhatsAppReviews({
  chats: items = [],
  variant = 'home',
  title = 'What our customers are saying',
  subtitle = 'Real chats from WhatsApp. Names hidden for privacy.',
}) {
  const chats = (items.length ? items : SAMPLE_CHATS).map((chat, i) => ({ ...chat, bubble: BUBBLES[i % BUBBLES.length] }));
  const isCategory = variant === 'category';
  const scrollRef = useRef(null);
  // thumb: visible share of the track (%), progress: 0 → 1 across the scroll range
  const [bar, setBar] = useState({ thumb: 33, progress: 0 });
  const [viewerIndex, setViewerIndex] = useState(null);
  const closeViewer = useCallback(() => setViewerIndex(null), []);

  const openViewer = (i) => {
    enterFullscreen();
    setViewerIndex(i);
  };

  const updateBar = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setBar({
      thumb: Math.min(100, (el.clientWidth / el.scrollWidth) * 100),
      progress: max > 0 ? el.scrollLeft / max : 0,
    });
  };

  useEffect(() => {
    updateBar();
    window.addEventListener('resize', updateBar);
    return () => window.removeEventListener('resize', updateBar);
  }, [chats.length]);

  const scroll = (direction) => {
    scrollRef.current?.scrollBy({
      left: direction === 'left' ? -280 : 280,
      behavior: 'smooth',
    });
  };

  const atStart = bar.progress <= 0.01;
  const atEnd = bar.progress >= 0.99;

  const arrowClass = (inactive) =>
    `w-11 h-11 rounded-full border flex items-center justify-center transition-colors ${
      inactive
        ? 'border-gray-300 text-gray-400'
        : 'border-[#004328] text-[#004328] hover:bg-[#004328] hover:text-white'
    }`;

  const arrows = (
    <>
      <button onClick={() => scroll('left')} className={arrowClass(atStart)} aria-label="Previous chats">
        <ArrowLeft className="w-5 h-5" strokeWidth={2} />
      </button>
      {/* Progress (homepage only) */}
      {!isCategory && (
        <div className="relative flex-1 max-w-[110px] h-[2px] bg-gray-300 rounded-full">
          <div
            className="absolute inset-y-0 bg-[#004328] rounded-full transition-[left] duration-150"
            style={{ width: `${bar.thumb}%`, left: `${bar.progress * (100 - bar.thumb)}%` }}
          />
        </div>
      )}
      <button onClick={() => scroll('right')} className={arrowClass(atEnd)} aria-label="Next chats">
        <ArrowRight className="w-5 h-5" strokeWidth={2} />
      </button>
    </>
  );

  return (
    <section className="w-full bg-[#F1F5F2] py-10 md:py-24 overflow-hidden">
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div
        className={`max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col ${
          isCategory ? 'gap-5 sm:gap-10' : 'lg:flex-row lg:items-center gap-5 sm:gap-10 lg:gap-12'
        }`}
      >

        {isCategory ? (
          /* Title row with the arrows on the right */
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6">
            <Reveal>
              <h2 className="text-[24px] sm:text-[32px] md:text-[40px] leading-tight font-bold text-[#0A321B] tracking-tight">{title}</h2>
              <p className="text-gray-500 mt-1 sm:mt-2 text-[13px] sm:text-base">{subtitle}</p>
            </Reveal>
            <div className="flex items-center gap-3 self-start sm:self-auto">{arrows}</div>
          </div>
        ) : (
          /* Intro + controls */
          <Reveal className="lg:w-[240px] shrink-0">
            <Quote className="w-9 h-9 sm:w-12 sm:h-12 text-[#1FA34A] fill-[#1FA34A] rotate-180 mb-3 sm:mb-4" strokeWidth={0} />
            <h2 className="text-[24px] sm:text-[36px] leading-[1.1] font-bold text-[#004328] tracking-tight">{title}</h2>
            <p className="text-gray-500 mt-2 sm:mt-4 text-[13px] sm:text-[15px] leading-relaxed">{subtitle}</p>
            <div className="flex items-center gap-3 mt-5 sm:mt-8">{arrows}</div>
          </Reveal>
        )}

        {/* Chat bubbles: slide in from the right */}
        <Reveal y={0} x={60} delay={0.15} className="flex-1 min-w-0 flex">
        <div
          ref={scrollRef}
          onScroll={updateBar}
          className="flex-1 min-w-0 flex gap-3 sm:gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 sm:pb-4 -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:scroll-px-0"
        >
          {chats.map((chat, i) => (
            <div key={chat.id} className="flex-none w-[62vw] max-w-[240px] sm:max-w-none sm:w-[260px] snap-start">
              <div className="relative">
              <button
                type="button"
                onClick={() => openViewer(i)}
                aria-label="View chat full screen"
                className="group block w-full text-left rounded-[18px] sm:rounded-[24px] p-1.5 sm:p-2.5"
                style={{ backgroundColor: chat.bubble }}
              >
                <div className="rounded-[12px] sm:rounded-[16px] overflow-hidden bg-[#0B141A]">
                {/* WhatsApp chat header (the screenshots are cropped below it) */}
                <div className="flex items-center gap-1.5 sm:gap-2 bg-[#1F2C34] px-2 py-1.5 sm:px-3 sm:py-2 text-white">
                  <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={2} />
                  <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#6B7C85] flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#CFD8DC]" strokeWidth={2} />
                  </span>
                  <span className="flex-1 min-w-0 truncate text-[11px] sm:text-[13px] font-medium">FIL customer</span>
                  <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={2} />
                  <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ml-1" strokeWidth={2} />
                  <MoreVertical className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={2} />
                </div>
                <div className="relative aspect-[5/6]">
                  <Image
                    src={chat.src}
                    alt="WhatsApp chat with a FIL customer"
                    fill
                    sizes="(max-width: 640px) 62vw, 260px"
                    unoptimized={!canOptimise(chat.src)}
                    className="object-cover object-top"
                  />
                  <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/45 backdrop-blur-sm flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                  </span>
                </div>
                </div>
              </button>

              {/* Bubble tail */}
              <div
                aria-hidden
                className="absolute left-5 -bottom-[18px] w-5 h-5 sm:left-7 sm:-bottom-[26px] sm:w-7 sm:h-7"
                style={{ backgroundColor: chat.bubble, clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
              />
              </div>

              {/* Who sent it */}
              <div className="flex items-center gap-3 mt-7 sm:mt-10">
                <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-[#004328]" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] sm:text-[15px] font-semibold text-[#004328] leading-tight">FIL customer</p>
                  <p className="text-[12px] sm:text-[13px] text-gray-500 mt-0.5">via WhatsApp</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        </Reveal>

      </div>

      <AnimatePresence>
        {viewerIndex !== null && (
          <ReviewsViewer key="viewer" chats={chats} startIndex={viewerIndex} onClose={closeViewer} />
        )}
      </AnimatePresence>
    </section>
  );
}
