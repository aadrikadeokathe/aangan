'use client';

import React from 'react';
import { MoodLevel } from '@/lib/types';

export function MoodFlower({
  level,
  className = 'w-9 h-9',
}: {
  level: MoodLevel;
  className?: string;
}) {
  // 5 = Great (beaming golden sunflower with green leaves)
  if (level === 5) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {/* Green leaves at base */}
        <path
          d="M11 33c3.5 1 6 3.5 6.5 7-3.8-.3-6.4-2.5-6.5-7ZM37 33c-3.5 1-6 3.5-6.5 7 3.8-.3 6.4-2.5 6.5-7Z"
          fill="#6FA353"
        />
        <path
          d="M13 38c3.2-1.2 5.2-1 7.2.4-2.6 1.7-5 1.8-7.2-.4ZM35 38c-3.2-1.2-5.2-1-7.2.4 2.6 1.7 5 1.8 7.2-.4Z"
          fill="#54843D"
        />
        {/* Golden petals */}
        {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
          <ellipse
            key={deg}
            cx="24"
            cy="10"
            rx="4.8"
            ry="6.8"
            fill="#F6D155"
            transform={`rotate(${deg} 24 24)`}
          />
        ))}
        {/* Face center */}
        <circle cx="24" cy="24" r="12.5" fill="#FCE06F" />
        <circle cx="19" cy="22" r="1.7" fill="#3D3122" />
        <circle cx="29" cy="22" r="1.7" fill="#3D3122" />
        <path
          d="M18.5 26.5c.8 4.4 10.2 4.4 11 0H18.5Z"
          fill="#3D3122"
          stroke="#3D3122"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
        <circle cx="15.5" cy="26" r="2" fill="#F09A7B" opacity="0.55" />
        <circle cx="32.5" cy="26" r="2" fill="#F09A7B" opacity="0.55" />
      </svg>
    );
  }

  // 4 = Good (warm smiling yellow flower with a tiny white cloud puff)
  if (level === 4) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (
          <ellipse
            key={deg}
            cx="24"
            cy="10.5"
            rx="5"
            ry="6.6"
            fill="#F7D86A"
            transform={`rotate(${deg} 24 24)`}
          />
        ))}
        <circle cx="24" cy="24" r="12.5" fill="#FCE484" />
        {/* Little cream puff */}
        <circle cx="33" cy="13" r="4.2" fill="#FFFDF6" />
        <circle cx="36.5" cy="15.5" r="3" fill="#FFFDF6" />
        <circle cx="19.5" cy="22.5" r="1.6" fill="#3D3122" />
        <circle cx="28.5" cy="22.5" r="1.6" fill="#3D3122" />
        <path
          d="M19.8 27.2c1.6 2.6 6.8 2.6 8.4 0"
          stroke="#3D3122"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="16" cy="26.5" r="1.8" fill="#F09A7B" opacity="0.45" />
        <circle cx="32" cy="26.5" r="1.8" fill="#F09A7B" opacity="0.45" />
      </svg>
    );
  }

  // 3 = Okay (calm neutral cream daisy with soft butter center)
  if (level === 3) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
          <ellipse
            key={deg}
            cx="24"
            cy="10.5"
            rx="4.8"
            ry="6.5"
            fill="#FFFDF6"
            transform={`rotate(${deg} 24 24)`}
          />
        ))}
        <circle cx="24" cy="24" r="11" fill="#F8DC78" />
        <circle cx="19.5" cy="22.5" r="1.6" fill="#3D3122" />
        <circle cx="28.5" cy="22.5" r="1.6" fill="#3D3122" />
        <line
          x1="21"
          y1="27.5"
          x2="27"
          y2="27.5"
          stroke="#3D3122"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 2 = Meh / Heavy (soft cream cloud-flower with gentle downturn)
  if (level === 2) {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((deg) => (
          <circle
            key={deg}
            cx={24 + 13 * Math.cos((deg * Math.PI) / 180)}
            cy={24 + 13 * Math.sin((deg * Math.PI) / 180)}
            r="6.2"
            fill="#FBF8EE"
          />
        ))}
        <circle cx="24" cy="24" r="12.5" fill="#F6F2E5" />
        <circle cx="19" cy="23.5" r="1.6" fill="#463E35" />
        <circle cx="29" cy="23.5" r="1.6" fill="#463E35" />
        <path
          d="M20.5 29c1.6-2 5.4-2 7 0"
          stroke="#463E35"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // 1 = Low / Grieving / Crying (soft dandelion puff with gentle tear)
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <circle
          key={deg}
          cx={24 + 12.5 * Math.cos((deg * Math.PI) / 180)}
          cy={24 + 12.5 * Math.sin((deg * Math.PI) / 180)}
          r="6.2"
          fill="#F9F6ED"
        />
      ))}
      <circle cx="24" cy="24" r="12.2" fill="#F3EFE2" />
      {/* Tiny drifting seeds */}
      <path
        d="M36 9l2.5 2.5M38.5 9L36 11.5M40.5 14l1.5 1.5"
        stroke="#B5D0E6"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="19" cy="22.5" r="1.5" fill="#463E35" />
      <circle cx="29" cy="22.5" r="1.5" fill="#463E35" />
      {/* Tear drop */}
      <path d="M31 24.5c1 2 1 3.6 0 3.6s-1-1.6 0-3.6Z" fill="#7AB3DE" />
      <path
        d="M19 30.2c1.2-3.5 8.8-3.5 10 0 0 .8-1 1.2-5 1.2s-5-.4-5-1.2Z"
        fill="#463E35"
      />
    </svg>
  );
}

export function MeadowBanner({ className = 'w-full h-24' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 110"
      fill="none"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
    >
      {/* Soft drifting clouds */}
      <path
        d="M10 64c0-10 10-18 22-18 5-10 16-16 28-14 10-12 30-10 38 4 12 0 22 10 22 22v14H10V64Z"
        fill="#FFFFFF"
        fillOpacity="0.88"
      />
      <path
        d="M275 58c0-12 12-20 26-18 8-16 28-22 46-12 14-8 34-2 42 12 14-2 26 8 26 22v22H275V58Z"
        fill="#FFFFFF"
        fillOpacity="0.9"
      />
      {/* Drifting dandelion seeds */}
      <g stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity="0.85">
        <path d="M165 26l6-6M162 21l4 2M170 25l-2-4" />
        <path d="M214 38l5-4M212 33l3 2" />
        <path d="M242 20l5-5M240 16l3 2" />
      </g>
      {/* Rolling green hills */}
      <path
        d="M0 84c40-26 92-22 142-6 52 16 98 4 150-12 46-14 90-12 128 14v30H0V84Z"
        fill="#6A9C52"
      />
      <path
        d="M0 94c54-18 118-8 178 4 62 12 126-10 184-16 22-2 40 2 58 8v20H0V94Z"
        fill="#8BB864"
      />
      {/* Little meadow flowers */}
      <path d="M0 100c64-10 132 6 208 2 76-4 148-12 212 0v8H0v-10Z" fill="#DFD972" opacity="0.65" />
      {[28, 62, 108, 152, 196, 238, 286, 330, 376].map((x, idx) => (
        <circle
          key={x}
          cx={x}
          cy={94 + (idx % 3) * 4}
          r={idx % 2 === 0 ? 4.2 : 3.2}
          fill={idx % 3 === 0 ? '#F9DE6B' : '#FFFDF2'}
        />
      ))}
    </svg>
  );
}
