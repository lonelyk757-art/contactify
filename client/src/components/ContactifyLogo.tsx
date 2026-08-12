import type { HTMLAttributes } from "react";

const SIZE_CLASSES = {
  sm: "h-9 w-9 rounded-xl",
  md: "h-12 w-12 rounded-2xl",
  lg: "h-20 w-20 rounded-[1.5rem]",
} as const;

type ContactifyLogoProps = HTMLAttributes<HTMLSpanElement> & {
  size?: keyof typeof SIZE_CLASSES;
};

export function ContactifyLogo({ size = "md", className = "", ...props }: ContactifyLogoProps) {
  return (
    <span
      {...props}
      role="img"
      aria-label="CONTACTIFY logo"
      className={`inline-grid shrink-0 place-items-center overflow-hidden border border-white/10 bg-[#070b18] shadow-2xl shadow-cyan-500/20 ${SIZE_CLASSES[size]} ${className}`}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true" className="h-full w-full">
        <defs>
          <linearGradient id="contactify-logo-gradient" x1="8" y1="10" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop stopColor="#19d8ff" />
            <stop offset="0.52" stopColor="#347dff" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
          <linearGradient id="contactify-logo-line" x1="27" y1="27" x2="51" y2="45" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7dd3fc" />
            <stop offset="1" stopColor="#c084fc" />
          </linearGradient>
          <filter id="contactify-logo-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="1.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect width="64" height="64" rx="16" fill="#080d1d" />
        <path d="M38 13H27c-8.3 0-15 6.7-15 15v8c0 8.3 6.7 15 15 15h11" fill="none" stroke="url(#contactify-logo-gradient)" strokeLinecap="round" strokeWidth="5.2" filter="url(#contactify-logo-glow)" />
        <rect x="25" y="22" width="26" height="21" rx="4.5" fill="#0b1328" stroke="url(#contactify-logo-line)" strokeWidth="1.4" />
        <circle cx="31.5" cy="28.5" r="2.7" fill="#22d3ee" />
        <path d="M27.8 35.7c.9-2.2 2.3-3.4 3.7-3.4s2.8 1.2 3.7 3.4" fill="none" stroke="#a78bfa" strokeLinecap="round" strokeWidth="1.7" />
        <path d="M39.5 28h7M39.5 32h6M39.5 36h4.5" fill="none" stroke="url(#contactify-logo-line)" strokeLinecap="round" strokeWidth="1.8" />
        <circle cx="50.5" cy="22" r="2.2" fill="#22d3ee" />
        <circle cx="50.5" cy="43" r="2.2" fill="#a855f7" />
        <path d="M50.5 24.2v16.6" stroke="url(#contactify-logo-line)" strokeWidth="1.2" />
      </svg>
    </span>
  );
}
