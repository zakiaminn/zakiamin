import React, { useEffect, useRef } from 'react';

const CELL = 3.2; // px between dots, at every size: fine enough to print glasses and eyes
const MIN_COLS = 48;
const FLOOR = 0.16; // every opaque pixel keeps a small dot, so the silhouette stays unbroken
const CAP = 0.86; // the heaviest ink stops short of solid, so dark cloth keeps its texture
const INFLUENCE = 95; // px radius of the cursor's pull
const SETTLED = 0.01; // px: this close to the cursor, the lift has caught up with it
const MIN_WEIGHT = 0.04; // below this a cell prints no dot
const INTRO_DELAY = 180;
const INTRO_SWEEP = 760; // ms from the first row starting to the last
const INTRO_DOT = 420; // ms for one dot to reach full size
const RIPPLE_SPEED = 0.95; // px per ms
const RIPPLE_WIDTH = 46; // px, the thickness of the ring
const HOVER_LIFT = CELL * 0.7; // how far a dot is pushed; under one cell, so the gap at the cursor stays tiny
const RIPPLE_LIFT = CELL * 0.87;
const SHADES = 16; // steps of fade and of accent; dots that share a shade are filled together
const INK_FALLBACK = [22, 22, 14];
const PAPER_FALLBACK = [250, 250, 249];
const ACCENT_FALLBACK = [111, 122, 0];

const luma = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;

function hexToRgb(hex) {
  const m = hex.trim().replace('#', '');
  if (m.length === 6) {
    return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
  }
  if (m.length === 3) {
    return [parseInt(m[0] + m[0], 16), parseInt(m[1] + m[1], 16), parseInt(m[2] + m[2], 16)];
  }
  return null;
}
function jitter(i) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export default function HalftonePortrait({
  src,
  aspect,
  className = '',
  label = 'Portrait',
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const schemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    let reduced = motionQuery.matches;
    let onScreen = true;
    let frame = null;
    let cols = 0; // the grid follows the plate's width, so the dots stay the same size
    let rows = 0;
    let tone = null; // Float32Array of normalized ink weight, cols*rows
    let firstRow = 0; // the print pass spans only the rows that carry ink
    let rowSpan = 1;
    let introStart = null; // set when the plate first renders
    let ripples = [];
    const mouse = { x: -9999, y: -9999, active: false };
    const smoothed = { x: -9999, y: -9999 };
    let ink = INK_FALLBACK;
    let accent = ACCENT_FALLBACK;
    let inkIsDark = true; // dark ink on light paper prints shadows, not highlights
    let sample = null; // { lum, alpha, min, range } read once from the photo
    const readPalette = () => {
      const styles = getComputedStyle(container);
      ink = hexToRgb(styles.getPropertyValue('--ink')) || INK_FALLBACK;
      accent = hexToRgb(styles.getPropertyValue('--brand-ink')) || ACCENT_FALLBACK;
      const paper = hexToRgb(styles.getPropertyValue('--bg')) || PAPER_FALLBACK;
      inkIsDark = luma(ink) < luma(paper);
    };
    readPalette();
    const buildTone = () => {
      if (!sample) return;
      const { lum, alpha, min, range } = sample;
      const next = new Float32Array(cols * rows);
      let top = rows, bottom = 0;
      for (let i = 0; i < cols * rows; i++) {
        let norm = Math.max((lum[i] - min) / range, 0);
        if (inkIsDark) norm = 1 - norm;
        norm = CAP * Math.pow(norm, 0.85);
        next[i] = alpha[i] > 0.05 ? (FLOOR + (1 - FLOOR) * norm) * alpha[i] : 0;
        if (next[i] >= MIN_WEIGHT) {
          const row = Math.floor(i / cols);
          if (row < top) top = row;
          if (row > bottom) bottom = row;
        }
      }
      tone = next;
      firstRow = top;
      rowSpan = Math.max(bottom - top, 1);
    };

    const img = new Image();
    img.src = src;
    // Read the photo at the grid's size. Runs again when a resize changes the grid.
    const readPhoto = () => {
      const next = Math.max(MIN_COLS, Math.round(container.getBoundingClientRect().width / CELL));
      if (next === cols) return;
      cols = next;
      rows = Math.round(cols / aspect);
      const grid = document.createElement('canvas');
      grid.width = cols;
      grid.height = rows;
      const gctx = grid.getContext('2d');

      gctx.imageSmoothingQuality = 'high';
      gctx.drawImage(img, 0, 0, cols, rows);

      const { data } = gctx.getImageData(0, 0, cols, rows);
      const lum = new Float32Array(cols * rows);
      const alpha = new Float32Array(cols * rows);
      let min = 1, max = 0;
      for (let i = 0; i < cols * rows; i++) {
        const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], a = data[i * 4 + 3];
        const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        lum[i] = l;
        alpha[i] = a / 255;
        if (a > 16) {
          if (l < min) min = l;
          if (l > max) max = l;
        }
      }
      sample = { lum, alpha, min, range: Math.max(max - min, 0.05) };
      buildTone();
    };

    img.onload = () => {
      readPhoto();
      if (reduced) container.dataset.ready = 'true';
      request();
    };

    const draw = (now) => {
      if (!tone) return false;

      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const w = Math.round(rect.width * dpr);
      const h = Math.round(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const cellW = rect.width / cols;
      const cellH = rect.height / rows;
      const maxRadius = Math.min(cellW, cellH) * 0.58;

      // Intro progress. Under reduced motion the plate is simply there.
      if (introStart == null) introStart = now + INTRO_DELAY;
      const introElapsed = reduced ? Infinity : now - introStart;
      const introRunning = introElapsed < INTRO_SWEEP + INTRO_DOT + 120;

      const interactive = mouse.active && !reduced;
      let easing = false;
      if (interactive) {
        const gapX = mouse.x - smoothed.x;
        const gapY = mouse.y - smoothed.y;
        easing = Math.hypot(gapX, gapY) > SETTLED;
        smoothed.x = easing ? smoothed.x + gapX * 0.18 : mouse.x;
        smoothed.y = easing ? smoothed.y + gapY * 0.18 : mouse.y;
      }

      // Retire ripples once their ring has left the plate.
      const reach = Math.hypot(rect.width, rect.height) + RIPPLE_WIDTH;
      ripples = ripples.filter((rp) => (now - rp.t0) * RIPPLE_SPEED < reach);

      const shades = new Map(); // shade -> [x, y, radius, ...]

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const idx = row * cols + col;
          const weight = tone[idx];
          if (weight < MIN_WEIGHT) continue;

          const cx = col * cellW + cellW / 2;
          const cy = row * cellH + cellH / 2;

          // Print-in: rows start in order, with a little per-dot grain.
          let grow = 1;
          let alpha = 1;
          if (introRunning) {
            const delay = ((row - firstRow) / rowSpan) * INTRO_SWEEP + jitter(idx) * 110;
            const t = Math.min(Math.max((introElapsed - delay) / INTRO_DOT, 0), 1);
            if (t <= 0) continue;
            const e = easeOut(t);
            grow = 0.35 + 0.65 * e;
            alpha = e;
          }

          let boost = 0;
          let liftX = 0, liftY = 0;

          if (interactive) {
            const dx = cx - smoothed.x;
            const dy = cy - smoothed.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < INFLUENCE) {
              const t = 1 - dist / INFLUENCE;
              boost = t * t;
              if (dist > 0.001) {
                liftX = (dx / dist) * boost * HOVER_LIFT;
                liftY = (dy / dist) * boost * HOVER_LIFT;
              }
            }
          }

          for (const rp of ripples) {
            const radius = (now - rp.t0) * RIPPLE_SPEED;
            const dx = cx - rp.x;
            const dy = cy - rp.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const band = 1 - Math.abs(dist - radius) / RIPPLE_WIDTH;
            if (band > 0) {
              // The ring loses energy as it travels outward.
              const energy = Math.max(0, 1 - radius / reach);
              const k = band * band * energy;
              if (k > boost) boost = k;
              if (dist > 0.001) {
                liftX += (dx / dist) * k * RIPPLE_LIFT;
                liftY += (dy / dist) * k * RIPPLE_LIFT;
              }
            }
          }

          const radius = Math.min(maxRadius, maxRadius * (weight * 0.92 + 0.08) * (1 + boost * 0.65)) * grow;
          const shade = Math.round(alpha * SHADES) * (SHADES + 1) + Math.round(boost * SHADES);
          let dots = shades.get(shade);
          if (!dots) shades.set(shade, (dots = []));
          dots.push(cx + liftX, cy + liftY, radius);
        }
      }

      for (const [shade, dots] of shades) {
        const accentShare = (shade % (SHADES + 1)) / SHADES;
        const [r, g, b] = ink.map((c, i) => Math.round(c + (accent[i] - c) * accentShare));
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.floor(shade / (SHADES + 1)) / SHADES})`;
        ctx.beginPath();
        for (let i = 0; i < dots.length; i += 3) {
          ctx.moveTo(dots[i] + dots[i + 2], dots[i + 1]);
          ctx.arc(dots[i], dots[i + 1], dots[i + 2], 0, Math.PI * 2);
        }
        ctx.fill();
      }

      // Keep going only while something is still moving. A cursor at rest keeps its lift
      // on the canvas without a redraw; the next move or click starts the loop again.
      return introRunning || ripples.length > 0 || easing;
    };

    const loop = (now) => {
      frame = null;
      const moving = draw(now);
      if (moving && onScreen) frame = requestAnimationFrame(loop);
    };
    const request = () => {
      if (frame == null) frame = requestAnimationFrame(loop);
    };

    const local = (e) => {
      const rect = container.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    // The lift follows a real cursor only; a finger gets the ripple instead.
    const handleMove = (e) => {
      if (reduced || e.pointerType !== 'mouse') return;
      const p = local(e);
      if (!mouse.active) {
        smoothed.x = p.x;
        smoothed.y = p.y;
      }
      mouse.x = p.x;
      mouse.y = p.y;
      mouse.active = true;
      request();
    };
    const handleLeave = () => {
      mouse.active = false;
      request(); // one final frame settles the dots back to rest
    };
    const handleDown = (e) => {
      if (reduced) return;
      const p = local(e);
      ripples.push({ x: p.x, y: p.y, t0: performance.now() });
      if (ripples.length > 4) ripples.shift();
      request();
    };
    const handleResize = () => {
      if (sample) readPhoto();
      request();
    };
    const handleMotionChange = () => {
      reduced = motionQuery.matches;
      if (reduced) {
        mouse.active = false;
        ripples = [];
        container.dataset.ready = 'true';
      }
      request();
    };
    const handleSchemeChange = () => {
      readPalette();
      buildTone();
      request();
    };

    // Stop rendering entirely once the plate scrolls out of view.
    let observer;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        ([entry]) => {
          onScreen = entry.isIntersecting;
          if (onScreen) request();
        },
        { threshold: 0 }
      );
      observer.observe(container);
    }

    container.addEventListener('pointermove', handleMove);
    container.addEventListener('pointerleave', handleLeave);
    container.addEventListener('pointerdown', handleDown);
    window.addEventListener('resize', handleResize);
    schemeQuery.addEventListener('change', handleSchemeChange);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      if (frame != null) cancelAnimationFrame(frame);
      img.onload = null;
      observer?.disconnect();
      container.removeEventListener('pointermove', handleMove);
      container.removeEventListener('pointerleave', handleLeave);
      container.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('resize', handleResize);
      schemeQuery.removeEventListener('change', handleSchemeChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [src, aspect]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={label}
      style={{ aspectRatio: aspect }}
      className={`relative w-full select-none motion-reduce:opacity-0 motion-reduce:transition-opacity motion-reduce:duration-300 motion-reduce:data-[ready=true]:opacity-100 ${className}`}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
