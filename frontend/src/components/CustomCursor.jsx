import React, { useEffect, useRef } from 'react';

const HOVER_SELECTOR = 'a,button,.btn-p,.btn-o,.proj-c,.c-card,.badge-card,.cert-c,.edu-c,.hire-link';

export default function CustomCursor() {
  const curRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return undefined;

    const cur = curRef.current;
    const ring = ringRef.current;
    if (!cur || !ring) return undefined;

    let cmx = -100;
    let cmy = -100;
    let rx = -100;
    let ry = -100;
    let rafId = null;
    let visible = false;

    const setCursorTransform = (el, x, y, scale = 1) => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
    };

    const animateRing = () => {
      const dx = cmx - rx;
      const dy = cmy - ry;
      rx += dx * 0.16;
      ry += dy * 0.16;
      setCursorTransform(ring, rx, ry);

      if (Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25) {
        rafId = requestAnimationFrame(animateRing);
      } else {
        rx = cmx;
        ry = cmy;
        setCursorTransform(ring, rx, ry);
        rafId = null;
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') {
        document.body.classList.add('iframe-hov');
        return;
      }
      cmx = e.clientX;
      cmy = e.clientY;
      if (!visible) {
        visible = true;
        rx = cmx;
        ry = cmy;
        cur.style.opacity = '1';
        ring.style.opacity = '1';
        setCursorTransform(ring, rx, ry);
      }
      setCursorTransform(cur, cmx, cmy, document.body.classList.contains('clk') ? 0.5 : 1);
      if (rafId === null) {
        rafId = requestAnimationFrame(animateRing);
      }
    };

    const onMouseDown = () => {
      document.body.classList.add('clk');
      if (visible) setCursorTransform(cur, cmx, cmy, 0.5);
    };

    const onMouseUp = () => {
      document.body.classList.remove('clk');
      if (visible) setCursorTransform(cur, cmx, cmy, 1);
    };

    const onMouseOver = (e) => {
      if (e.target && e.target.tagName === 'IFRAME') {
        document.body.classList.add('iframe-hov');
        return;
      }
      if (e.target.closest && e.target.closest(HOVER_SELECTOR)) {
        document.body.classList.add('hov');
      }
    };

    const onMouseOut = (e) => {
      if (e.target && e.target.tagName === 'IFRAME') {
        document.body.classList.remove('iframe-hov');
        return;
      }
      if (e.target.closest && e.target.closest(HOVER_SELECTOR)) {
        document.body.classList.remove('hov');
      }
    };

    const onMouseLeave = () => {
      visible = false;
      cur.style.opacity = '0';
      ring.style.opacity = '0';
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseover', onMouseOver);
    document.addEventListener('mouseout', onMouseOut);
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mouseout', onMouseOut);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.body.classList.remove('hov', 'clk', 'iframe-hov');
    };
  }, []);

  return (
    <>
      <div id="cur" ref={curRef} style={{ opacity: 0 }} />
      <div id="cur-ring" ref={ringRef} style={{ opacity: 0 }} />
    </>
  );
}
