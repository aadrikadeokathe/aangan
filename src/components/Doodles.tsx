'use client';

import React from 'react';

export function TulipMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 4c-3.8 0-6.5 3.7-6.5 7.8 0 4.9 4.2 7.8 6.5 10 2.3-2.2 6.5-5.1 6.5-10C22.5 7.7 19.8 4 16 4Z"
        fill="#EF9C93"
        stroke="#8B3B32"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M16 4.5c-1.5 2-2.2 5.2-2 9.2"
        stroke="#FCEAE7"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M16 21.8V29M16 24.5c-3-1.6-5.8-.9-7.5 1M16 23.2c3-1.6 5.8-.9 7.5 1"
        stroke="#4F7845"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SparkleStars({ className = 'w-5 h-5 text-butter-deep' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M11 3c.5 5 2 6.5 7 7-5 .5-6.5 2-7 7-.5-5-2-6.5-7-7 5-.5 6.5-2 7-7Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M22 15c.3 2.3 1 3 3.2 3.2-2.2.3-2.9 1-3.2 3.3-.3-2.3-1-3-3.2-3.3 2.2-.2 2.9-.9 3.2-3.2Z"
        fill="#DC774E"
        opacity="0.8"
      />
    </svg>
  );
}

export function SmilingSun({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <circle cx="36" cy="36" r="17" fill="#F9CF68" stroke="#B67617" strokeWidth="1.7" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1="36"
          y1="7"
          x2="36"
          y2="13"
          stroke="#DC774E"
          strokeWidth="2.5"
          strokeLinecap="round"
          transform={`rotate(${deg} 36 36)`}
        />
      ))}
      <circle cx="30" cy="34" r="2" fill="#4A3620" />
      <circle cx="42" cy="34" r="2" fill="#4A3620" />
      <path
        d="M31.5 40c1.4 2.3 7.6 2.3 9 0"
        stroke="#4A3620"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="25.5" cy="39" r="2.6" fill="#E67E6D" opacity="0.7" />
      <circle cx="46.5" cy="39" r="2.6" fill="#E67E6D" opacity="0.7" />
    </svg>
  );
}

export function RantScribble({ className = 'w-20 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 80" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 50c-8-22 22-36 34-16 10 17-20 34-12 10 7-22 44-34 40-10-4 25-38 28-24 6 12-19 44-2 26 17-15 16-42 6-26-13 13-15 48-28 52-4"
        stroke="#7F3028"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M84 55l4-7 5 6 7-2-4 6 4 6-7-1-4 6-3-7-7-2 5-5Z"
        fill="#E98672"
        stroke="#7F3028"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <rect
        x="10"
        y="10"
        width="36"
        height="22"
        rx="11"
        fill="#FFFEFC"
        stroke="#7F3028"
        strokeWidth="1.6"
      />
      <circle cx="21" cy="21" r="2.2" fill="#DC774E" />
      <circle cx="28" cy="21" r="2.2" fill="#D17064" />
      <circle cx="35" cy="21" r="2.2" fill="#8670C2" />
    </svg>
  );
}

export function ReflectBubbles({ className = 'w-20 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 110 80" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 18c0-5 5-9 12-9h24c7 0 12 4 12 9v14c0 5-5 9-12 9H34l-10 8 2-8c-6-.6-10-4.4-10-9V18Z"
        fill="#D7CCF4"
        stroke="#423073"
        strokeWidth="1.5"
      />
      <circle cx="40" cy="25" r="8" stroke="#6E57AD" strokeWidth="1.6" opacity="0.85" />
      <circle cx="40" cy="25" r="3" fill="#6E57AD" opacity="0.85" />
      <path
        d="M48 40c0-5 5-9 12-9h24c7 0 12 4 12 9v14c0 5-5 9-12 9h-8l4 8-12-8H60c-7 0-12-4-12-9V40Z"
        fill="#C9DFBE"
        stroke="#2F4D28"
        strokeWidth="1.5"
      />
      <path
        d="M72 52.5c-5-4-8-6.8-8-9.8 0-2 1.6-3.7 3.7-3.7 1.4 0 2.7.7 4.3 2.2 1.6-1.5 2.9-2.2 4.3-2.2 2.1 0 3.7 1.7 3.7 3.7 0 3-3 5.8-8 9.8Z"
        fill="#D17064"
        opacity="0.9"
      />
      <path
        d="M89 14c4 3 1 8-2 5-3-3 1-7 4-4M14 58c3 2 2 7-2 5"
        stroke="#DC774E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
