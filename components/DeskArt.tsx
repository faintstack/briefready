import React from "react";

export default function DeskArt() {
  return (
    <div className="deskArt" aria-hidden="true">
      <svg viewBox="0 0 200 180">
        <g transform="rotate(-12 100 90)">
          <path fill="#ffcb56" d="M31 74 90 25q8-7 16 0l60 49v70H31Z" />
          <rect x="48" y="36" width="100" height="97" rx="5" fill="white" />
          <path stroke="#91efba" strokeWidth="10" d="M63 57h52" />
          <path d="M63 56h48M63 70h69M63 82h42" />
          <path
            fill="#ffe8a1"
            d="M31 74 98 116 166 74v67q0 6-6 6H37q-6 0-6-6Z"
          />
          <path
            fill="#ffdb72"
            d="m32 144 60-40q6-4 12 0l60 40q-1 3-6 3H38q-4 0-6-3Z"
          />
          <circle cx="151" cy="130" r="21" fill="#a2f4c8" />
          <path strokeWidth="4" d="m141 130 7 7 13-15" />
        </g>
        <path d="m13 66 10 5M24 45l9 12M44 37l2 9" />
      </svg>
      <svg viewBox="0 0 200 180">
        <path
          stroke="#ffda65"
          strokeWidth="13"
          strokeLinecap="butt"
          d="M12 141q30-7 80-3l-55 13 79-3"
        />
        <g transform="translate(76 134) rotate(-49)">
          <path fill="#ffbe36" d="M0 0 12-10h17v20H10Z" />
          <path fill="#17392c" d="M19-13h26v26H19Z" />
          <rect x="35" y="-20" width="110" height="40" rx="7" fill="#82e9af" />
          <path fill="#34b981" d="M35 6h110v7q0 7-7 7H42q-7 0-7-7Z" />
          <path d="M47-20v40M129-20v40M57-8h44" />
          <path stroke="white" strokeWidth="3" d="M58-14h62" />
        </g>
        <path d="m52 114-13-3m23-10-10-13m25 4-1-10" />
      </svg>
    </div>
  );
}
