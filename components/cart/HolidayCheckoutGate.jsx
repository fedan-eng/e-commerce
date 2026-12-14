"use client";

// components/cart/HolidayCheckoutGate.jsx
// During the holiday break, asks where the order is going BEFORE the checkout modal opens.
//   const { startCheckout, holidayGate } = useHolidayCheckout(openCheckout);
import { useState } from "react";
import { createPortal } from "react-dom";

// Lagos time (UTC+1). Closed from 18 Dec; normal again from the start of 12 Jan.
const CLOSED_FROM = new Date("2026-12-18T00:00:00+01:00");
const RESUMES_AT = new Date("2027-01-12T00:00:00+01:00");

export const isHolidayBreak = (now = new Date()) => now >= CLOSED_FROM && now < RESUMES_AT;

const primary = "w-full rounded-full bg-[#0A321B] px-5 py-3 text-[14px] font-semibold text-white hover:bg-black";
const secondary = "w-full rounded-full border-[1.5px] border-[#0A321B] px-5 py-3 text-[14px] font-semibold text-[#0A321B] hover:bg-[#0A321B]/5";

const STEPS = {
  location: {
    title: "Where are we delivering?",
    text: "We're on holiday break. Only Lagos deliveries are available until 12 January 2027.",
  },
  interstate: {
    title: "Interstate delivery resumes 12 January",
    text: "You can still place your order now, or cancel and go back to your cart.",
  },
  dispatch: {
    title: "Your order will ship later",
    text: "Your order will be dispatched on 12 January 2027.",
  },
};

export function useHolidayCheckout(openCheckout) {
  const [step, setStep] = useState(null);

  const startCheckout = (...args) => {
    if (isHolidayBreak()) setStep("location");
    else openCheckout(...args);
  };

  const close = () => setStep(null); // the cart is still open underneath
  const proceed = () => {
    close();
    openCheckout();
  };

  const actions = {
    location: [
      ["Deliver within Lagos", proceed, primary],
      ["Deliver outside Lagos", () => setStep("interstate"), secondary],
    ],
    interstate: [
      ["Continue with my order", () => setStep("dispatch"), primary],
      ["Cancel order", close, secondary],
    ],
    dispatch: [
      ["OK", proceed, primary],
      ["Cancel", close, secondary],
    ],
  };

  // step is only set after a click, so document exists here
  const holidayGate = step && createPortal(
    <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/50 p-4 sm:items-center" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="holiday-title"
        className="w-full max-w-[400px] rounded-3xl bg-white p-6 text-center"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && close()}
      >
        <h2 id="holiday-title" className="text-[20px] font-bold leading-tight text-[#0A321B]">{STEPS[step].title}</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-[#1a1a1a]/75">{STEPS[step].text}</p>
        <div className="mt-5 flex flex-col gap-2.5">
          {actions[step].map(([label, onClick, style], i) => (
            <button key={`${step}-${label}`} type="button" autoFocus={i === 0} onClick={onClick} className={style}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );

  return { startCheckout, holidayGate };
}
