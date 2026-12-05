import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import type { MotionSensorState } from '../hooks/useMotionSensor';

interface KineticFieldCanvasProps {
  sensor: MotionSensorState;
  theme: 'dark' | 'light';
}

interface FieldNode {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  phase: number;
  radius: number;
}

export function KineticFieldCanvas({ sensor, theme }: KineticFieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({
    x: sensor.x,
    y: sensor.y,
    enabled: sensor.enabled,
    theme,
  });
  const prefersReduced = useReducedMotion();

  stateRef.current.x = sensor.x;
  stateRef.current.y = sensor.y;
  stateRef.current.enabled = sensor.enabled;
  stateRef.current.theme = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const NODE_COUNT = 42;
    const nodes: FieldNode[] = Array.from({ length: NODE_COUNT }, (_, idx) => {
      const col = idx % 7;
      const row = Math.floor(idx / 7);
      const bx = (col + 0.5) / 7;
      const by = (row + 0.5) / 6;
      return {
        baseX: bx,
        baseY: by,
        x: bx,
        y: by,
        phase: idx * 0.65,
        radius: idx % 4 === 0 ? 2.4 : 1.5,
      };
    });

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    let rafId = 0;
    let time = 0;
    let lastFrameTime = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const sx = stateRef.current.enabled ? stateRef.current.x : 0;
      const sy = stateRef.current.enabled ? stateRef.current.y : 0;
      const isDark = stateRef.current.theme === 'dark';

      const focusX = (0.5 + sx * 0.38) * width;
      const focusY = (0.5 + sy * 0.38) * height;

      for (let i = 0; i < NODE_COUNT; i += 1) {
        const n = nodes[i];
        const driftX = prefersReduced ? 0 : Math.sin(time * 0.7 + n.phase) * 0.016;
        const driftY = prefersReduced ? 0 : Math.cos(time * 0.55 + n.phase) * 0.016;
        const px = (n.baseX + driftX + sx * 0.035) * width;
        const py = (n.baseY + driftY + sy * 0.035) * height;

        const dx = px - focusX;
        const dy = py - focusY;
        const distSq = dx * dx + dy * dy;
        let offsetX = 0;
        let offsetY = 0;
        if (distSq > 1 && distSq < 48400) {
          const dist = Math.sqrt(distSq);
          const push = ((220 - dist) / 220) * 18;
          offsetX = (dx / dist) * push;
          offsetY = (dy / dist) * push;
        }
        n.x = px + offsetX;
        n.y = py + offsetY;
      }

      ctx.lineWidth = 1;
      const linkRgb = isDark ? '96, 165, 250' : '29, 78, 216';
      const focalRgb = isDark ? '59, 130, 246' : '37, 99, 235';

      for (let i = 0; i < NODE_COUNT; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < NODE_COUNT; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 36100) {
            const alpha = (1 - Math.sqrt(distSq) / 190) * (isDark ? 0.24 : 0.16);
            ctx.strokeStyle = `rgba(${linkRgb}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < NODE_COUNT; i += 1) {
        const n = nodes[i];
        const dx = n.x - focusX;
        const dy = n.y - focusY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 175 && stateRef.current.enabled) {
          const linkAlpha = ((1 - dist / 175) * (isDark ? 0.36 : 0.22)).toFixed(3);
          ctx.strokeStyle = `rgba(${focalRgb}, ${linkAlpha})`;
          ctx.beginPath();
          ctx.moveTo(focusX, focusY);
          ctx.lineTo(n.x, n.y);
          ctx.stroke();
        }

        if (isDark) {
          ctx.fillStyle = dist < 175 ? 'rgba(147, 197, 253, 0.85)' : 'rgba(148, 163, 184, 0.4)';
        } else {
          ctx.fillStyle = dist < 175 ? 'rgba(29, 78, 216, 0.72)' : 'rgba(100, 116, 139, 0.35)';
        }
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      rafId = 0;
      if (!isVisible || prefersReduced) {
        drawFrame();
        return;
      }
      if (now - lastFrameTime >= 32) {
        lastFrameTime = now;
        time += 0.032;
        drawFrame();
      }
      rafId = window.requestAnimationFrame(loop);
    };

    resize();
    drawFrame();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId && !prefersReduced) {
          rafId = window.requestAnimationFrame(loop);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });

    if (!prefersReduced) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
    />
  );
}
