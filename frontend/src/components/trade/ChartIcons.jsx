import React from 'react';

const Svg = ({ size = 16, children }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const AreaIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M1.5 13.5l3.5-5 3 2.5 3-5.5 3.5 4" />
    <path d="M1.5 14.5h13" />
    <path d="M1.5 13.5l3.5-5 3 2.5 3-5.5 3.5 4v4h-13z" fill="currentColor" fillOpacity="0.25" stroke="none" />
  </Svg>
);

export const CandlesIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M5 1.5v3M5 11.5v3M11 3v3M11 12v1.5" />
    <rect x="3.3" y="4.5" width="3.4" height="7" rx="0.6" fill="currentColor" stroke="none" />
    <rect x="9.3" y="6" width="3.4" height="6" rx="0.6" />
  </Svg>
);

export const BarsIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M5 2v12M3 4.5h2M5 11h2" />
    <path d="M11 4v10M9 6h2M11 12h2" />
  </Svg>
);

export const HeikinIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M5 1.5v3M5 11.5v3M11 4v2.5M11 12v2" />
    <rect x="3.3" y="4.5" width="3.4" height="7" rx="0.6" fill="currentColor" stroke="none" />
    <rect x="9.3" y="6.5" width="3.4" height="5.5" rx="0.6" fill="currentColor" stroke="none" />
  </Svg>
);

export const IndicatorIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M1.5 11c2-5 4-5 6-1.5s4 3.5 7-3.5" />
    <path d="M1.5 14.5h13" />
    <circle cx="14.5" cy="6" r="0.9" fill="currentColor" stroke="none" />
  </Svg>
);
