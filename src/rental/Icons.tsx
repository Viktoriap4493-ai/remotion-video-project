import React from "react";

const S = { fill: "none", stroke: "white", strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

// Headset — dispatch support.
export const HeadsetIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <path d="M12 38v-6a20 20 0 0 1 40 0v6" {...S} />
    <rect x="8" y="36" width="10" height="16" rx="3" {...S} />
    <rect x="46" y="36" width="10" height="16" rx="3" {...S} />
    <path d="M51 52c0 5-6 7-14 7" {...S} />
    <circle cx="34" cy="59" r="2.5" fill="white" />
  </svg>
);

// Car rolling up a ramp — loading assistance.
export const LoadingIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <path d="M4 56 L60 34" {...S} />
    <g transform="rotate(-21 32 34)">
      <path d="M16 34h30l-4-8H22z" {...S} />
      <path d="M14 34h34v6H14z" {...S} />
      <circle cx="21" cy="42" r="3.5" {...S} />
      <circle cx="41" cy="42" r="3.5" {...S} />
    </g>
  </svg>
);

// Wrench — trailer repairs.
export const WrenchIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <path d="M40 8a14 14 0 0 0-13 19L9 45a5 5 0 0 0 7 7l18-18a14 14 0 0 0 19-13l-8 4-7-3-3-7z" {...S} />
  </svg>
);
