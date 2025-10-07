import React from "react";
import { FaBolt } from "react-icons/fa";

export default function SnapScribeLogo({ className = "mj-landing-logo-svg", style }) {
  return (
    <svg
      className={className}
      style={style}
      width="90"
      height="90"
      viewBox="0 0 90 90"
      fill="none"
      aria-label="SnapScribe Logo"
    >
      {/* Box with missing top-right and bottom-left corners */}
      {/* Top (missing right gap) */}
      <line x1="10" y1="10" x2="62" y2="10" stroke="#3356ff" strokeWidth="5" />
      {/* Right */}
      <line x1="80" y1="28" x2="80" y2="80" stroke="#3356ff" strokeWidth="5" />
      {/* Bottom (missing left gap) */}
      <line x1="28" y1="80" x2="80" y2="80" stroke="#3356ff" strokeWidth="5" />
      {/* Left */}
      <line x1="10" y1="10" x2="10" y2="62" stroke="#3356ff" strokeWidth="5" />

      {/* Centered thinner lightning bolt icon */}
      <foreignObject x="25" y="18" width="40" height="60">
        <FaBolt
          style={{
            width: "40px",
            height: "60px",
            color: "#34e6b0",
            transform: "scaleX(0.7)",
            display: "block",
            margin: "auto",
          }}
          aria-label="Lightning bolt"
        />
      </foreignObject>
    </svg>
  );
}