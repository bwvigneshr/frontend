import React, { useEffect, useRef } from "react";

// 0 = Color Blobs, 1 = Matrix, 2 = Constellation, 3 = Aurora, 4 = Text Rain
const TEXTS = [
  "caption", "story", "meme", "quote", "punchline", "headline",
  "reaction", "dialogue", "title", "subtitle", "description", "prompt", "hashtag", "trend"
];

export default function AnimatedBG({ animationMode = 0 }) {
  const ref = useRef(null);

  useEffect(() => {
    let frame, t = 0;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = window.innerWidth, h = window.innerHeight, running = true;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener("resize", resize);

    // Color Blobs
    function drawColorBlobs() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 4; ++i) {
        const angle = t * (0.12 + i * 0.15) + i;
        const x = w / 2 + Math.sin(angle) * (w * 0.19 + i * 50);
        const y = h / 2 + Math.cos(angle) * (h * 0.19 + i * 40);
        const r = 220 + Math.sin(angle + i) * 40;
        const grad = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
        grad.addColorStop(0, ["#3a5fffcc", "#34e6b0cc", "#a259f7cc", "#ffb347cc"][i % 4]);
        grad.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.66;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      t += 0.009;
      if (running) frame = requestAnimationFrame(drawColorBlobs);
    }

    // Matrix Rain
    let matrixCols, matrixY, matrixChars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズヅブプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン";
    function drawMatrix() {
      ctx.fillStyle = "rgba(4,6,12,0.19)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = "23px 'DM Mono', 'Fira Mono', 'Menlo', monospace";
      ctx.globalAlpha = 1;
      ctx.shadowColor = "#33ffbb";
      ctx.shadowBlur = 9;

      for (let i = 0; i < matrixCols; i++) {
        // Main falling char (bright)
        const text = matrixChars[Math.floor(Math.random() * matrixChars.length)];
        ctx.fillStyle = "#bfffe4";
        ctx.fillText(text, i * 22, matrixY[i] * 22);

        // Trailing chars (darker, fade out)
        for (let j = 1; j < 5; ++j) {
          const fadedChar = matrixChars[Math.floor(Math.random() * matrixChars.length)];
          ctx.globalAlpha = 1 - j * 0.18;
          ctx.fillStyle = j % 2 === 0 ? "#3ae6b0" : "#3356ff";
          ctx.fillText(fadedChar, i * 22, (matrixY[i] - j) * 22);
        }
        ctx.globalAlpha = 1;

        if (Math.random() > 0.96) matrixY[i] = 0;
        else matrixY[i] += 1.5; // Faster fall
      }
      ctx.shadowBlur = 0;
      if (running) frame = requestAnimationFrame(drawMatrix);
    }

    // Constellation
    let particles;
    function drawConstellation() {
      ctx.clearRect(0, 0, w, h);
      for (let p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
      }
      for (let i = 0; i < particles.length; ++i) {
        for (let j = i + 1; j < particles.length; ++j) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.strokeStyle = "rgba(52,230,176," + (0.18 - dist / 1000) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      for (let p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.7, 0, 2 * Math.PI);
        ctx.fillStyle = "#3ae6b0";
        ctx.shadowColor = "#3ae6b0";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      frame = requestAnimationFrame(drawConstellation);
    }

    // Aurora (faster, more wave-like)
    function drawAurora() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < 4; ++i) {
        ctx.save();
        ctx.translate(0, h * (0.24 + i * 0.16));
        ctx.beginPath();
        for (let x = 0; x < w; x += 2) {
          const y =
            Math.sin((x + t * 2200 * (0.13 + i * 0.09)) / (44 + i * 24)) *
            (47 + 16 * i) +
            Math.cos((x + t * 1100 * (0.21 + i * 0.12)) / (63 + i * 21)) *
            (16 + 4 * i);
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = ["#35f", "#3ae6b0", "#a259f7", "#ffb347"][i % 4];
        ctx.globalAlpha = 0.19 + 0.12 * Math.sin(t * (1.2 + i));
        ctx.lineWidth = 14 - i * 2;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 18 - i * 4;
        ctx.stroke();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      t += 0.013; // Faster
      frame = requestAnimationFrame(drawAurora);
    }

    // Text Rain (faster, staggered, nice fade)
    let textDrops;
    function drawTextRain() {
      ctx.clearRect(0, 0, w, h);
      ctx.font = "bold 2.2rem 'DM Sans', 'Inter', system-ui, sans-serif";
      ctx.textAlign = "center";
      for (let d of textDrops) {
        ctx.save();
        ctx.globalAlpha = d.alpha;
        ctx.fillStyle = d.color;
        ctx.fillText(d.text, d.x, d.y);
        ctx.restore();
        d.y += d.speed * 1.8 + Math.sin(t * 2 + d.x / 80) * 0.7; // Faster, wavy
        d.alpha -= 0.012 + Math.random() * 0.004;
        if (d.y > h + 60 || d.alpha <= 0) {
          // reset
          d.text = TEXTS[Math.floor(Math.random() * TEXTS.length)];
          d.x = Math.random() * w;
          d.y = -30 - Math.random() * 140;
          d.alpha = 0.92 + Math.random() * 0.15;
          d.speed = 1.8 + Math.random() * 1.9;
          d.color = ["#3ae6b0", "#3356ff", "#ffb347", "#a259f7"][Math.floor(Math.random() * 4)];
        }
      }
      frame = requestAnimationFrame(drawTextRain);
    }

    // Choose animation
    if (animationMode === 0) {
      drawColorBlobs();
    } else if (animationMode === 1) {
      ctx.clearRect(0, 0, w, h);
      matrixCols = Math.floor(w / 22);
      matrixY = Array(matrixCols).fill(0);
      drawMatrix();
    } else if (animationMode === 2) {
      ctx.clearRect(0, 0, w, h);
      particles = Array.from({ length: 50 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
      }));
      drawConstellation();
    } else if (animationMode === 3) {
      drawAurora();
    } else if (animationMode === 4) {
      // Text rain
      let dropCount = Math.floor(w / 100) + 12;
      textDrops = Array.from({ length: dropCount }, () => ({
        text: TEXTS[Math.floor(Math.random() * TEXTS.length)],
        x: Math.random() * w,
        y: Math.random() * h,
        alpha: 0.92 + Math.random() * 0.15,
        speed: 1.8 + Math.random() * 1.9,
        color: ["#3ae6b0", "#3356ff", "#ffb347", "#a259f7"][Math.floor(Math.random() * 4)]
      }));
      drawTextRain();
    }

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [animationMode]);

  return (
    <canvas
      ref={ref}
      className="mj-bgcanvas"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}