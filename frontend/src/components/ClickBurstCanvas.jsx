import React, { useEffect, useRef } from 'react';

const COLORS = ['#00e5ff', '#a78bfa', '#ff6b35', '#00ffb3', '#ffffff'];

export default function ClickBurstCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cc = canvasRef.current;
    if (!cc) return;
    const cx = cc.getContext('2d');
    cc.width = window.innerWidth;
    cc.height = window.innerHeight;

    const bursts = [];
    const waves = [];
    let animActive = false;
    let rafId = null;

    const onResize = () => {
      cc.width = window.innerWidth;
      cc.height = window.innerHeight;
    };

    const spawnBurst = (x, y) => {
      for (let i = 0; i < 22; i++) {
        const angle = ((Math.PI * 2) / 22) * i + Math.random() * 0.5;
        const speed = 2 + Math.random() * 5;
        bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.03 + Math.random() * 0.04,
          size: 1.5 + Math.random() * 3.5,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
        });
      }
      waves.push({
        x,
        y,
        r: 0,
        maxR: 100,
        life: 1,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      });
    };

    const animBursts = () => {
      cx.clearRect(0, 0, cc.width, cc.height);
      let alive = false;
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.r += (w.maxR - w.r) * 0.18;
        w.life -= 0.045;
        if (w.life <= 0) {
          waves.splice(i, 1);
          continue;
        }
        cx.beginPath();
        cx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        cx.strokeStyle = w.color;
        cx.globalAlpha = w.life * 0.5;
        cx.lineWidth = 1.5;
        cx.stroke();
        alive = true;
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const p = bursts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.vy += 0.06;
        p.life -= p.decay;
        if (p.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        cx.globalAlpha = p.life;
        cx.fillStyle = p.color;
        cx.beginPath();
        cx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        cx.fill();
        alive = true;
      }
      cx.globalAlpha = 1;
      if (alive) {
        rafId = requestAnimationFrame(animBursts);
      } else {
        animActive = false;
      }
    };

    const onClick = (e) => {
      spawnBurst(e.clientX, e.clientY);
      if (!animActive) {
        animActive = true;
        animBursts();
      }
    };

    window.addEventListener('resize', onResize);
    document.addEventListener('click', onClick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('click', onClick);
    };
  }, []);

  return <canvas id="click-canvas" ref={canvasRef} />;
}
