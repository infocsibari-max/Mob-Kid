import { forwardRef, useImperativeHandle, useRef } from 'react';

export interface ConfettiCanvasHandle {
  burst: (originX: number, originY: number) => void;
}

export const ConfettiCanvas = forwardRef<ConfettiCanvasHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useImperativeHandle(ref, () => ({
    burst(originX: number, originY: number) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      canvas.classList.remove('hidden');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const palette = ['#FCD34D', '#F59E0B', '#E11D48', '#38BDF8', '#10B981', '#8B5CF6', '#F8FAFC'];
      const COUNT = 1000;
      const particles = Array.from({ length: COUNT }, (_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.pow(Math.random(), 0.7) * 14.5;
        return {
          x: originX + (Math.random() - 0.5) * 18,
          y: originY + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (2.5 + Math.random() * 4.5),
          w: 4 + Math.random() * 5.5,
          h: 2.5 + Math.random() * 3.5,
          color: palette[i % palette.length],
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.28,
          tilt: Math.random() * Math.PI * 2,
          tiltSpeed: 0.08 + Math.random() * 0.14,
          alpha: 1,
          decay: 0.008 + Math.random() * 0.009,
          shape: i % 5 === 0 ? 1 : 0,
        };
      });

      let lastTime = performance.now();
      const tick = (now: number) => {
        const dt = Math.min((now - lastTime) / 16.6667, 2.2);
        lastTime = now;
        ctx.clearRect(0, 0, vw, vh);
        let alive = 0;

        for (let i = 0; i < COUNT; i++) {
          const p = particles[i];
          if (p.alpha <= 0.02) continue;
          alive++;
          p.vx *= Math.pow(0.982, dt);
          p.vy = p.vy * Math.pow(0.982, dt) + 0.24 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.rotSpeed * dt;
          p.tilt += p.tiltSpeed * dt;
          p.alpha -= p.decay * dt;

          if (p.alpha <= 0.02 || p.y > vh + 24) {
            p.alpha = 0;
            continue;
          }

          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillStyle = p.color;
          if (p.shape === 1) {
            ctx.beginPath();
            ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
          }
          ctx.restore();
        }

        if (alive > 0) {
          requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, vw, vh);
          canvas.classList.add('hidden');
        }
      };

      requestAnimationFrame(tick);
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      className="hidden fixed inset-0 z-[70] pointer-events-none"
      aria-hidden="true"
    />
  );
});

ConfettiCanvas.displayName = 'ConfettiCanvas';
