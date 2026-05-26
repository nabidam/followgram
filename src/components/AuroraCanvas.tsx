import { useEffect, useRef } from 'react';

type RGB = [number, number, number];

interface Band {
  y: number; h: number; col: RGB; sp: number; amp: number; ph: number;
}
interface Spot {
  bi: number; cx: number; col: RGB; r: number; fq: number; ph: number;
}

const BANDS: Band[] = [
  { y: 0.40, h: 0.20, col: [115, 0, 248],  sp: 0.00015, amp: 0.045, ph: 0.0 },
  { y: 0.64, h: 0.16, col: [0,  165, 225], sp: 0.00012, amp: 0.038, ph: 2.5 },
];

const SPOTS: Spot[] = [
  { bi: 0, cx: 0.22, col: [130, 0,   255], r: 130, fq: 0.00020, ph: 0.0 },
  { bi: 0, cx: 0.78, col: [0,  210,  255], r: 110, fq: 0.00025, ph: 2.0 },
  { bi: 1, cx: 0.50, col: [0,  185,  228], r: 100, fq: 0.00018, ph: 4.0 },
];

const BAND_ALPHA = 0.055;
const SPOT_ALPHA_CENTER = 0.28;

export function AuroraCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf: number;

    function resize() {
      if (!canvas) return;
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function draw(now: number) {
      if (!canvas || !ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      const isDark = document.documentElement.classList.contains('dark');

      ctx.fillStyle = isDark ? '#060608' : '#f5f4fb';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = isDark ? 'lighter' : 'source-over';

      const bandAlpha   = isDark ? BAND_ALPHA : 0.035;
      const spotAlpha   = isDark ? SPOT_ALPHA_CENTER : 0.07;

      for (const band of BANDS) {
        const yc = H * (band.y + band.amp * Math.sin(now * band.sp + band.ph));
        const ht = H * band.h;
        const [r, g, b] = band.col;
        const grd = ctx.createLinearGradient(0, yc - ht, 0, yc + ht);
        grd.addColorStop(0,   `rgba(${r},${g},${b},0)`);
        grd.addColorStop(0.3, `rgba(${r},${g},${b},${bandAlpha})`);
        grd.addColorStop(0.5, `rgba(${r},${g},${b},${bandAlpha * 1.6})`);
        grd.addColorStop(0.7, `rgba(${r},${g},${b},${bandAlpha})`);
        grd.addColorStop(1,   `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grd;
        ctx.fillRect(0, yc - ht, W, ht * 2);
      }

      for (const spot of SPOTS) {
        const band = BANDS[spot.bi];
        const bYc = H * (band.y + band.amp * Math.sin(now * band.sp + band.ph));
        const sx  = W * spot.cx;
        const sy  = bYc + Math.sin(now * spot.fq + spot.ph) * 18;
        const [r, g, b] = spot.col;
        const grd = ctx.createRadialGradient(sx, sy, 0, sx, sy, spot.r);
        grd.addColorStop(0,   `rgba(${r},${g},${b},${spotAlpha})`);
        grd.addColorStop(0.4, `rgba(${r},${g},${b},${spotAlpha * 0.4})`);
        grd.addColorStop(1,   `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(sx, sy, spot.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed', inset: 0, zIndex: 0,
        pointerEvents: 'none', width: '100%', height: '100%',
      }}
    />
  );
}
