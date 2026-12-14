"use client";

import { Phone } from "lucide-react";

export default function FloatingContact() {
  const phoneNumber = "+919971234474";

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3.5 pointer-events-auto select-none">
      {/* Phone Call Floating Button */}
      <a
        href={`tel:${phoneNumber}`}
        className="group relative flex items-center justify-center w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full bg-[#05526e] hover:bg-[#033b50] text-white shadow-lg shadow-[#05526e]/30 hover:shadow-xl hover:scale-110 active:scale-95 transition-all duration-300 animate-float"
        aria-label="Call MQTL Laboratory"
      >
        <Phone className="w-5 h-5 sm:w-6 sm:h-6 fill-white stroke-none" />

        {/* Desktop Tooltip */}
        <span className="absolute right-full mr-3 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold whitespace-nowrap shadow-md opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 pointer-events-none hidden sm:block">
          Call: +91 99712 34474
        </span>
      </a>
    </div>
  );
}
