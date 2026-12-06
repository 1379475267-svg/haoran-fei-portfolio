import { useEffect, useRef, type MutableRefObject } from "react";
import { INK_PAD, INK_SKEW, TWO_LINE_QUERY, inkLayout } from "./OpeningInk";

interface Props {
  assembled: boolean;
  energy: MutableRefObject<number>;
  reduced: boolean;
  onFontReady: () => void;
  onReady: () => void;
}

const FONT_FAMILY = '"Archivo", "Arial Black", "Helvetica Neue", sans-serif';
const SCAN_SECONDS = 2.4;
const INK = "242, 239, 233";
const LASER = "224, 190, 108";

function easeOut(k: number) {
  return 1 - (1 - k) ** 3;
}

function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Builds the HAORAN FEI point cloud plus a receding floor grid. The name is not a typeface:
 * particles settle along the same hand-written strokes the opening draws in ink, at the same
 * place and size (see `.opening-ink`), so the ink name turns into a dotted one.
 */
function buildCloud(width: number, height: number) {
  const compact = width < 760;
  const off = document.createElement("canvas");
  off.width = Math.ceil(width);
  off.height = Math.ceil(height);
  const g = off.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  const twoLines = window.matchMedia(TWO_LINE_QUERY).matches;
  const ink = inkLayout(twoLines);
  const inkWidth = twoLines ? width * 0.86 : Math.min(width * 0.84, 992);
  const scale = inkWidth / (ink.width + INK_PAD * 2);
  const centerY = height * (compact ? 0.35 : 0.34);
  const left = (width - inkWidth) / 2 + INK_PAD * scale;
  const top = centerY - (ink.height * scale) / 2;
  const skew = Math.tan((INK_SKEW * Math.PI) / 180);
  g.strokeStyle = "#fff";
  g.lineCap = "round";
  g.lineJoin = "round";
  g.lineWidth = compact ? 9 : 8.5;
  for (const stroke of ink.strokes) {
    g.setTransform(scale, 0, 0, scale, left, top);
    g.translate(stroke.x + 6, stroke.y);
    g.transform(1, 0, skew, 1, 0, 0);
    g.stroke(new Path2D(stroke.d));
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  // FEI is gold: right of the gap between the words, or the second line on phones.
  const firstEnd = Math.max(...ink.strokes.filter((s) => !s.second).map((s) => s.x)) + 60;
  const isGold = (x: number, y: number) => (twoLines ? y > top + 101 * scale : x > left + (firstEnd + 6) * scale);
  const data = g.getImageData(0, 0, off.width, off.height).data;
  const sample = (step: number) => {
    const points: number[] = [];
    for (let row = 0; row * step < off.height; row += 1) {
      const y = row * step;
      const offset = compact && row % 2 ? step / 2 : 0;
      for (let x = offset; x < off.width; x += step) {
        const pixel = Math.floor(y) * off.width + Math.floor(x);
        if (data[pixel * 4 + 3] > 140) points.push(x, y);
      }
    }
    return points;
  };
  const target = compact ? 3600 : 4400;
  const baseStep = compact ? 1.5 : 2.2;
  let step = baseStep;
  let glyph = sample(step);
  const ratio = Math.sqrt(glyph.length / 2 / target);
  if (ratio > 1.05) {
    step = compact ? step * ratio : Math.max(baseStep, Math.round(step * ratio));
    glyph = sample(step);
  }

  const textCount = glyph.length / 2;
  const floorCols = compact ? 28 : 56;
  const floorRows = compact ? 12 : 16;
  const dustCount = compact ? 140 : 320;
  const count = textCount + floorCols * floorRows + dustCount;
  const cloud = {
    count,
    textCount,
    tx: new Float32Array(count), ty: new Float32Array(count), tz: new Float32Array(count),
    sx: new Float32Array(count), sy: new Float32Array(count), sz: new Float32Array(count),
    nx: new Float32Array(count), seed: new Float32Array(count), gold: new Uint8Array(count),
    edgeLight: new Uint8Array(count),
    ox: new Float32Array(count), oy: new Float32Array(count),
    kind: new Uint8Array(count),
    left: Infinity, right: -Infinity,
  };
  const grainSpread = step * (compact ? 0.44 : 0.6);
  for (let i = 0; i < textCount; i += 1) {
    const x = glyph[i * 2] - width / 2 + (rand(i) - 0.5) * grainSpread;
    const y = glyph[i * 2 + 1] - height / 2 + (rand(i + 7) - 0.5) * grainSpread;
    cloud.tx[i] = x; cloud.ty[i] = y; cloud.tz[i] = (rand(i + 3) - 0.5) * 46;
    cloud.left = Math.min(cloud.left, x); cloud.right = Math.max(cloud.right, x);
  }
  for (let n = 0; n < textCount; n += 1) {
    cloud.gold[n] = isGold(glyph[n * 2], glyph[n * 2 + 1]) ? 1 : 0;
  }
  const span = Math.max(1, cloud.right - cloud.left);
  const rowCount = compact ? 16 : 24;
  const columnCount = Math.ceil(textCount / rowCount);
  for (let i = 0; i < textCount; i += 1) {
    cloud.nx[i] = (cloud.tx[i] - cloud.left) / span;
    // Cross-sections of a twisted blade. Parallel rows catch light along the fold.
    const row = i % rowCount;
    const u = (Math.floor(i / rowCount) + (row % 2) * 0.5 + rand(i + 11) * 0.12) / columnCount;
    const v = row / (rowCount - 1) * 2 - 1;
    const twist = (u * 1.12 - 0.15) * Math.PI;
    const spine = 0.12 - u * 0.24 + Math.sin(u * 5.8 - 0.8) * 0.12;
    const breadth = Math.min(height * 0.22, width * 0.22);
    cloud.sx[i] = (u - 0.5) * width * 1.32;
    cloud.sy[i] = height * spine + breadth * (v * Math.cos(twist) + (v * v - 0.5) * 0.42 * Math.sin(twist));
    cloud.sz[i] = v * Math.sin(twist) * 180;
    cloud.edgeLight[i] = v > 0.62 || (u > 0.58 && v < -0.72) ? 1 : 0;
    cloud.seed[i] = rand(i + 19) * Math.PI * 2;
  }
  let i = textCount;
  const floorY = height * (compact ? 0.26 : 0.3);
  for (let row = 0; row < floorRows; row += 1) {
    for (let col = 0; col < floorCols; col += 1) {
      const x = (col / (floorCols - 1) - 0.5) * width * 2.2;
      const z = 60 + (row / (floorRows - 1)) ** 1.4 * 2200;
      cloud.tx[i] = x; cloud.ty[i] = floorY; cloud.tz[i] = z;
      cloud.sx[i] = x; cloud.sy[i] = floorY + 260; cloud.sz[i] = z;
      cloud.nx[i] = col / (floorCols - 1);
      cloud.seed[i] = rand(i) * Math.PI * 2;
      cloud.kind[i] = 1;
      i += 1;
    }
  }
  for (let d = 0; d < dustCount; d += 1, i += 1) {
    const x = (rand(i + 1) - 0.5) * width * 1.8;
    const y = (rand(i + 2) - 0.5) * height * 1.2;
    const z = rand(i + 3) * 1600 - 200;
    cloud.tx[i] = x; cloud.ty[i] = y; cloud.tz[i] = z;
    cloud.sx[i] = x; cloud.sy[i] = y; cloud.sz[i] = z;
    cloud.nx[i] = rand(i + 4);
    cloud.seed[i] = rand(i + 5) * Math.PI * 2;
    cloud.kind[i] = 2;
  }
  return cloud;
}

type Cloud = NonNullable<ReturnType<typeof buildCloud>>;

export default function HeroCloud({ assembled, energy, reduced, onFontReady, onReady }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanStart = useRef<number | null>(null);
  const redrawStill = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (assembled && scanStart.current === null) {
      scanStart.current = performance.now();
      redrawStill.current?.();
    }
  }, [assembled, reduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      onReady();
      return undefined;
    }
    let cloud: Cloud | null = null;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let bootFrame = 0;
    let ready = false;
    let visible = true;
    let disposed = false;
    const mouse = { x: -9999, y: -9999, nx: 0, ny: 0, sx: 0, sy: 0 };
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let bucket = new Uint8Array(0);
    let size = new Float32Array(0);
    let gold = new Uint8Array(0);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const resolution = Math.min(window.devicePixelRatio || 1, 2);
      if (rect.width === width && rect.height === height && resolution === dpr) return;
      width = rect.width;
      height = rect.height;
      dpr = resolution;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      cloud = buildCloud(width, height);
      if (cloud) {
        px = new Float32Array(cloud.count);
        py = new Float32Array(cloud.count);
        bucket = new Uint8Array(cloud.count);
        size = new Float32Array(cloud.count);
        gold = new Uint8Array(cloud.count);
      }
      draw(performance.now());
      if (!ready) {
        ready = true;
        onReady();
      }
    };

    const draw = (now: number) => {
      if (!cloud) return;
      const t = now / 1000;
      const e = energy.current;
      const compact = width < 760;
      const scanSeconds = compact ? 1.65 : SCAN_SECONDS;
      const start = scanStart.current;
      const scan = start === null ? -0.25 : reduced ? 2 : (compact ? 0 : -0.12) + ((now - start) / 1000 / scanSeconds) * 1.44;
      const sweepPhase = ((t % 7) / 7) * 1.6 - 0.3;
      mouse.sx += (mouse.nx - mouse.sx) * 0.05;
      mouse.sy += (mouse.ny - mouse.sy) * 0.05;
      const yaw = reduced ? 0 : mouse.sx * 0.16 + Math.sin(t * 0.42) * 0.075;
      const pitch = reduced ? 0 : mouse.sy * 0.07 + Math.sin(t * 0.48) * 0.043 - 0.02;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const f = 1000;
      const cx0 = width / 2, cy0 = height / 2;
      const radius = Math.min(150, width * 0.14);
      const lift = reduced ? 0 : Math.sin(t * 0.8) * Math.min(24, height * 0.028);
      const ripple = reduced ? 0 : Math.min(17, height * 0.024);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < cloud.count; i += 1) {
        const kind = cloud.kind[i];
        let x: number, y: number, z: number;
        let k = 1;
        if (kind === 0) {
          k = Math.min(1, Math.max(0, (scan - cloud.nx[i]) / 0.22));
          const m = easeOut(k);
          const s = cloud.seed[i];
          x = cloud.sx[i];
          y = cloud.sy[i] + (ripple ? Math.sin(cloud.sx[i] / width * 6 - t * 0.95) * ripple : 0);
          z = cloud.sz[i];
          x += (cloud.tx[i] - x) * m;
          y += (cloud.ty[i] - y) * m;
          y += lift * (1 - m * 0.65);
          z += (cloud.tz[i] + Math.sin(t * 1.6 + s) * e * 60 - z) * m;
        } else if (kind === 1) {
          k = Math.min(1, Math.max(0, (scan + 0.15 - cloud.nx[i]) / 0.5));
          const m = easeOut(k);
          x = cloud.tx[i];
          y = cloud.sy[i] + (cloud.ty[i] - cloud.sy[i]) * m + Math.sin(t * 0.8 + cloud.tx[i] * 0.01) * e * 10;
          z = cloud.tz[i];
        } else {
          x = cloud.tx[i] + Math.sin(t * 0.1 + cloud.seed[i]) * 30;
          y = cloud.ty[i] + Math.cos(t * 0.13 + cloud.seed[i]) * 20;
          z = cloud.tz[i];
        }
        const xr = x * cy - z * sy;
        const zr = x * sy + z * cy;
        const yr = y * cp - zr * sp;
        const zz = y * sp + zr * cp;
        const depth = f / (f + zz);
        if (depth <= 0) { bucket[i] = 255; continue; }
        let sx = cx0 + xr * depth;
        let syy = cy0 + yr * depth;
        // Land narrow-screen glyphs on the sampling grid after the 3D reveal.
        // The remaining cloud keeps its depth and musical response.
        if (compact && kind === 0) {
          const settle = k * k * (3 - 2 * k);
          sx += (cx0 + cloud.tx[i] - sx) * settle;
          syy += (cy0 + cloud.ty[i] - syy) * settle;
        }
        if (kind === 0 && !compact && !reduced) {
          const dx = sx - mouse.x, dy = syy - mouse.y;
          const d2 = dx * dx + dy * dy;
          let tx = 0, ty = 0;
          if (d2 < radius * radius) {
            const d = Math.sqrt(d2) || 1;
            const push = (1 - d / radius) ** 2 * 46;
            tx = (dx / d) * push; ty = (dy / d) * push;
          }
          cloud.ox[i] += (tx - cloud.ox[i]) * 0.14;
          cloud.oy[i] += (ty - cloud.oy[i]) * 0.14;
          sx += cloud.ox[i]; syy += cloud.oy[i];
        }
        px[i] = sx * dpr; py[i] = syy * dpr;
        gold[i] = kind === 0 && k < 0.5 ? cloud.edgeLight[i] : cloud.gold[i];
        const nx = cloud.nx[i];
        const lit = kind !== 2 && scan < 1.3
          ? Math.abs(nx - scan) < (kind === 0 ? 0.025 : 0.04)
          : kind === 0 && !compact && Math.abs(nx - sweepPhase) < 0.012 + e * 0.02;
        if (lit) bucket[i] = 4;
        else {
          const alpha = kind === 0 ? (0.42 + k * 0.53 + (1 - k) * cloud.edgeLight[i] * 0.35) * Math.min(1.2, depth) : kind === 1 ? depth * 0.9 * k : 0.4 * depth;
          bucket[i] = alpha > 0.75 ? 3 : alpha > 0.45 ? 2 : alpha > 0.2 ? 1 : 0;
        }
        const projectedScale = Math.max(0.5, Math.min(1.6, depth));
        if (compact && kind === 0) {
          const grain = 1.03 + 0.15 * Math.sin(cloud.seed[i]);
          size[i] = grain * ((1 - k) * projectedScale + k) * dpr;
        } else {
          size[i] = (kind === 0 ? 1.7 : kind === 1 ? 1.4 : 1.1) * projectedScale * dpr;
        }
      }

      const alphas = [0.14, 0.32, 0.58, 0.92];
      for (let gl = 0; gl < 2; gl += 1) {
        for (let b = 0; b < 4; b += 1) {
          ctx.fillStyle = `rgba(${gl ? LASER : INK}, ${alphas[b]})`;
          for (let i = 0; i < cloud.count; i += 1) {
            if (bucket[i] !== b || gold[i] !== gl) continue;
            const s = Math.max(1, Math.round(size[i]));
            ctx.fillRect(Math.round(px[i] - s / 2), Math.round(py[i] - s / 2), s, s);
          }
        }
      }
      ctx.fillStyle = `rgb(${LASER})`;
      for (let i = 0; i < cloud.count; i += 1) {
        if (bucket[i] !== 4) continue;
        const s = Math.max(1, Math.round(size[i] * 1.5));
        ctx.fillRect(Math.round(px[i] - s / 2), Math.round(py[i] - s / 2), s, s);
      }

      if (scan > -0.2 && scan < 1.25) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const lineX = cx0 + ((cloud.left + scan * (cloud.right - cloud.left)) * cy);
        const glow = ctx.createLinearGradient(lineX - 60, 0, lineX + 4, 0);
        glow.addColorStop(0, `rgba(${LASER}, 0)`);
        glow.addColorStop(1, `rgba(${LASER}, 0.16)`);
        ctx.fillStyle = glow;
        ctx.fillRect(lineX - 60, 0, 64, height);
        ctx.fillStyle = `rgba(${LASER}, 0.9)`;
        ctx.fillRect(lineX, 0, 1, height);
      }
    };

    const loop = (now: number) => {
      frame = 0;
      if (disposed) return;
      draw(now);
      if (visible && !document.hidden) frame = requestAnimationFrame(loop);
    };
    if (reduced) redrawStill.current = () => draw(performance.now());
    const wake = () => {
      if (!frame && visible && !document.hidden && !reduced) frame = requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !visible || reduced) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
      mouse.nx = (mouse.x / rect.width) * 2 - 1;
      mouse.ny = (mouse.y / rect.height) * 2 - 1;
    };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; mouse.nx = 0; mouse.ny = 0; };

    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(() => resize());

    let fontTimeout = 0;
    const fontReady = Promise.race([
      document.fonts.load(`900 100px ${FONT_FAMILY}`, "HAORAN FEI").catch(() => []),
      new Promise((resolve) => { fontTimeout = window.setTimeout(resolve, 1600); }),
    ]);
    void fontReady.then(() => {
      window.clearTimeout(fontTimeout);
      if (disposed) return;
      onFontReady();
      bootFrame = requestAnimationFrame(() => {
        resize();
        resizeObserver.observe(canvas);
        wake();
      });
    });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", wake);

    return () => {
      disposed = true;
      redrawStill.current = null;
      window.clearTimeout(fontTimeout);
      cancelAnimationFrame(bootFrame);
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [energy, reduced, onFontReady, onReady]);

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />;
}
