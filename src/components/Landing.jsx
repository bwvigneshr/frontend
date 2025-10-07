import "../main.css";
import "../landing.css";
import React, { useState, useEffect } from "react";
import AnimatedBG from "./AnimatedBG";
import SnapScribeLogo from "./SnapScribeLogo"; // <-- Add this line
import { useNavigate } from "react-router-dom";

// SnapScribe Matrix/Midjourney animation, supports re-animation on trigger
function MatrixAssembleText({ text, animateSeed }) {
  const [display, setDisplay] = useState(
    Array.from(text, c => (c === " " ? " " : ""))
  );
  useEffect(() => {
    let timeouts = [];
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@";
    for (let idx = 0; idx < text.length; ++idx) {
      if (text[idx] === " ") continue;
      let frame = 0;
      function revealChar() {
        setDisplay(d => {
          const arr = [...d];
          arr[idx] = frame < 8
            ? charset[Math.floor(Math.random() * charset.length)]
            : text[idx];
          return arr;
        });
        if (frame++ < 8) {
          timeouts[idx] = setTimeout(revealChar, 22 + Math.random() * 18);
        }
      }
      timeouts[idx] = setTimeout(revealChar, 70 * idx);
    }
    return () => timeouts.forEach(clearTimeout);
  }, [text, animateSeed]);
  return (
    <span className="matrix-assemble matrix-gradient-text">
      {display.map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </span>
  );
}

// --- REMOVE the SnapScribeLogo function here ---

// Animation picker FAB (animated on click)
function AnimationPicker({ onNext, pulse }) {
  return (
    <button
      className={`mj-bg-picker-fab${pulse ? " pulse" : ""}`}
      title="Switch background animation"
      onClick={onNext}
      tabIndex={0}
      aria-label="Switch background animation"
    >
      <svg width="29" height="29" viewBox="0 0 29 29" fill="none" className="fab-anim-icon">
        <g>
          <circle cx="14.5" cy="14.5" r="12" stroke="#34e6b0" strokeWidth="2.2" opacity="0.29" />
          <path
            d="M14.5 5v2.5M14.5 21.5v2.5M5 14.5h2.5M21.5 14.5H24
             M8.4 8.4l1.8 1.8M18.8 18.8l1.8 1.8
             M8.4 20.6l1.8-1.8M18.8 10.2l1.8-1.8"
            stroke="#34e6b0"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.6"
          />
          <circle cx="14.5" cy="14.5" r="5.2"
            fill="none"
            stroke="#3ae6b0"
            strokeWidth="1.4"
            opacity="0.65"
          />
        </g>
      </svg>
    </button>
  );
}

export default function Landing({ onSignUp, onLogin, onExplore }) {
  const [animationMode, setAnimationMode] = useState(4); // Start with "words" animation (text rain)
  const [animateSeed, setAnimateSeed] = useState(0);
  const [fabPulse, setFabPulse] = useState(false);
  const navigate = useNavigate();

  const loginBtn = () => {    
    // then navigate
    navigate("/login");
  };

  const signupBtn = () => {    
    // then navigate
    navigate("/signup");
  };

  // Animate SnapScribe and FAB on animation change
  const handleNextAnim = () => {
    setAnimationMode(m => (m + 1) % 5); // 5 modes (0-4), including text rain
    setAnimateSeed(s => s + 1);
    setFabPulse(true);
    setTimeout(() => setFabPulse(false), 420);
  };

  // Keyboard accessibility
  useEffect(() => {
    function handle(e) {
      if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
        setAnimationMode(m => (m + (e.key === "ArrowRight" ? 1 : 4)) % 5);
        setAnimateSeed(s => s + 1);
        setFabPulse(true);
        setTimeout(() => setFabPulse(false), 420);
      }
    }
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);

  return (
    <div className="mj-landing-bg">
      <AnimatedBG animationMode={animationMode} />
      <div className="mj-landing-center">
        <div className="mj-landing-logo-wrap">
          <SnapScribeLogo />
          <MatrixAssembleText text="Snapscribe" animateSeed={animateSeed} />
        </div>
        <div className="mj-landing-tagline" style={{ marginBottom: "7rem" }}>
          Turn <span className="mj-landing-tag-gradient">images</span> into imagination.
        </div>
      </div>
      <AnimationPicker onNext={handleNextAnim} pulse={fabPulse} />
      <div className="mj-landing-btns-row">
        <button className="mj-btn mj-signup" onClick={signupBtn}>
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
          </svg>
          Sign Up
        </button>
        <button className="mj-btn mj-login" onClick={loginBtn}>
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path>
          </svg>
          Log In
        </button>
        {/* <button className="mj-btn mj-explore" onClick={onExplore}>
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
          </svg>
          Explore
        </button> */}
      </div>
    </div>
  );
}