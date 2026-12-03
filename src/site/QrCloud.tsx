import { useEffect, useRef } from "react";

interface Props {
  src: string;
  alt: string;
  reduced: boolean;
  onSettled?: (settled: boolean) => void;
}

function rand(seed: number) {
  const x = Math.sin(seed * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
}
const ease = (k: number) => 1 - (1 - k) ** 3;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** A QR code that assembles from drifting points as the page is scrolled, then resolves to the real image. */
export default function QrCloud({ src, alt, reduced, onSettled }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const settledRef = useRef(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const img = imgRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !img || !ctx) return undefined;
    if (reduced) {
      img.style.opacity = "1";
      onSettled?.(true);
      return undefined;
    }

    const wide = window.matchMedia("(min-width: 900px)");
    let startedAt: number | undefined;
    const N = 69;
    let cells: { x: number; y: number; sx: number; sy: number; delay: number }[] = [];
    let size = 0;
    let dpr = 1;
    let frame = 0;
    let visible = false;
    let ready = false;
    let last = -1;

    const build = () => {
      const off = document.createElement("canvas");
      off.width = N; off.height = N;
      const g = off.getContext("2d", { willReadFrequently: true });
      if (!g) return;
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.onload = () => {
        g.fillStyle = "#fff"; g.fillRect(0, 0, N, N);
        g.drawImage(image, 0, 0, N, N);
        const d = g.getImageData(0, 0, N, N).data;
        cells = [];
        for (let y = 0; y < N; y += 1) {
          for (let x = 0; x < N; x += 1) {
            const o = (y * N + x) * 4;
            const lum = d[o] * 0.299 + d[o + 1] * 0.587 + d[o + 2] * 0.114;
            if (lum < 110) {
              const i = y * N + x;
              const ang = rand(i) * Math.PI * 2;
              const dist = 0.35 + rand(i + 3) * 1.1;
              cells.push({ x, y, sx: Math.cos(ang) * dist, sy: Math.sin(ang) * dist - 0.4, delay: (y / N) * 0.5 + rand(i + 9) * 0.18 });
            }
          }
        }
        ready = true; last = -1; schedule();
      };
      image.src = src;
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      size = rect.width;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr); canvas.height = Math.round(size * dpr);
      last = -1;
    };

    const progress = () => {
      if (wide.matches) {
        if (startedAt === undefined && visible) startedAt = performance.now();
        return startedAt === undefined ? 0 : clamp((performance.now() - startedAt) / 820);
      }
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      return clamp((vh * 0.98 - rect.top) / (vh * 0.62));
    };

    const draw = (force = false) => {
      frame = 0;
      if (!ready || !size) return;
      const p = progress();
      if (!force && Math.abs(p - last) < 0.0005) return;
      if (wide.matches && visible && p < 1) frame = requestAnimationFrame(() => draw(true));
      last = p;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const cell = size / N;
      const dotsAlpha = 1 - clamp((p - 0.82) / 0.14);
      if (dotsAlpha > 0) {
        for (const c of cells) {
          const k = ease(clamp((p * 1.35 - c.delay) / 0.38));
          if (k <= 0) continue;
          const x = (c.x + 0.5) * cell + c.sx * size * (1 - k);
          const y = (c.y + 0.5) * cell + c.sy * size * (1 - k);
          const gold = k < 0.98;
          ctx.fillStyle = gold ? `rgba(224, 190, 108, ${k * dotsAlpha})` : `rgba(242, 239, 233, ${dotsAlpha})`;
          const s = cell * (0.55 + 0.4 * k);
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      img.style.opacity = String(clamp((p - 0.8) / 0.16));
      wrap.style.setProperty("--qp", p.toFixed(3));
      const nextSettled = p >= 0.92;
      if (nextSettled !== settledRef.current) {
        settledRef.current = nextSettled;
        onSettled?.(nextSettled);
      }
    };

    const schedule = () => { if (!frame && visible) frame = requestAnimationFrame(() => draw()); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting && entry.intersectionRatio >= 0.15; schedule(); }, { threshold: 0.15 });
    observer.observe(wrap);
    const ro = new ResizeObserver(() => { resize(); schedule(); });
    ro.observe(wrap);
    window.addEventListener("scroll", schedule, { passive: true });
    resize(); build();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect(); ro.disconnect();
      window.removeEventListener("scroll", schedule);
    };
  }, [src, reduced, onSettled]);

  return (
    <div className="qr" ref={wrapRef}>
      <span className="qr-frame" aria-hidden="true" />
      <img ref={imgRef} src={src} alt={alt} width={256} height={256} loading="lazy" decoding="async" />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
