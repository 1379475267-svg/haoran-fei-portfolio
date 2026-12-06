import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { useCopy, useReveal } from "./hooks";
import { revealIfHidden } from "./smooth";
import { SketchArrow, SketchCircle, DoodleLens } from "./Sketch";

import "./FieldKit.css";
import SectionTag from "./SectionTag";

const PHOTO = "./pc/fieldkit-detail.webp";

type Point = { x: number; y: number };
type Lens = Point & { itemId: string | null };

export default function FieldKit() {
  const { t } = useCopy();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const [headRef, headSeen] = useReveal<HTMLElement>(0.4);
  const [selected, setSelected] = useState<Lens | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [pointerItem, setPointerItem] = useState<string | null | undefined>();
  const previewItem = t.kit.items.find((item) => item.id === preview);
  const pointerActive = !previewItem && pointerItem !== undefined;
  const lens = previewItem ?? selected;
  const active = previewItem?.id ?? (pointerActive ? pointerItem : selected?.itemId);
  const current = t.kit.items.find((item) => item.id === active);
  const lensStyle = {
    "--lens-x": `${lens?.x ?? 50}%`,
    "--lens-y": `${lens?.y ?? 50}%`,
  } as CSSProperties;

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const ctx = canvas?.getContext("2d");
    const image = photoRef.current;
    const off = document.createElement("canvas");
    const sample = off.getContext("2d", { willReadFrequently: true });
    if (!canvas || !stage || !ctx || !image || !sample) return undefined;
    const render = () => {
      if (!image.complete || !image.naturalWidth) return;
      const { width, height } = stage.getBoundingClientRect();
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      const spacing = width < 600 ? 3.5 : 4.7;
      const cols = Math.min(220, Math.max(85, Math.round(width / spacing)));
      const rows = Math.max(1, Math.round(height / (width / cols)));
      const cellWidth = width / cols, cellHeight = height / rows;
      off.width = cols; off.height = rows;
      sample.imageSmoothingQuality = "high";
      sample.drawImage(image, 0, 0, cols, rows);
      const data = sample.getImageData(0, 0, cols, rows).data;
      ctx.clearRect(0, 0, width, height);
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const o = (y * cols + x) * 4;
          const lum = (data[o] * 0.299 + data[o + 1] * 0.587 + data[o + 2] * 0.114) / 255;
          const nx = (x / cols - 0.5) * 2;
          const ny = (y / rows - 0.5) * 2;
          const edge = Math.max(0.23, 1 - Math.max(0, Math.hypot(nx * 0.86, ny * 0.8) - 0.53) * 1.25);
          const v = Math.min(1, Math.max(0, (0.72 - lum) / 0.57)) * edge;
          const r = cellWidth * (0.1 + 0.37 * v);
          ctx.fillStyle = v > 0.54 ? "#f1e4ca" : v > 0.25 ? "#a19680" : "#534d40";
          ctx.beginPath();
          ctx.arc((x + 0.5) * cellWidth, (y + 0.5) * cellHeight, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    image.addEventListener("load", render);
    const observer = new ResizeObserver(render);
    observer.observe(stage);
    render();
    return () => {
      image.removeEventListener("load", render);
      observer.disconnect();
    };
  }, []);

  const locate = (event: MouseEvent<HTMLDivElement> | PointerEvent<HTMLDivElement>): Lens => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100));
    let nearest = Math.max(29, rect.height * 0.14);
    let itemId: string | null = null;
    for (const item of t.kit.items) {
      const distance = Math.hypot((x - item.x) * rect.width / 100, (y - item.y) * rect.height / 100);
      if (distance >= nearest) continue;
      nearest = distance;
      itemId = item.id;
    }
    return { x, y, itemId };
  };

  const toggleLens = (next: Lens) => {
    const alreadySelected = selected && (next.itemId
      ? selected.itemId === next.itemId
      : !selected.itemId && Math.hypot(selected.x - next.x, selected.y - next.y) < 8);
    setSelected(alreadySelected ? null : next);
  };

  const moveLens = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const point = locate(event);
    event.currentTarget.style.setProperty("--pointer-x", `${point.x}%`);
    event.currentTarget.style.setProperty("--pointer-y", `${point.y}%`);
    setPointerItem(point.itemId);
  };

  return (
    <section className="kit" id="field-kit" aria-labelledby="kit-title">
      <header className="kit-head" ref={headRef} data-sketch={headSeen ? "on" : ""}>
        <SectionTag n="02">{t.kit.kicker}</SectionTag>
        <h2 id="kit-title" className="kit-title" data-par="0.05">{t.kit.title}<DoodleLens className="kit-lens" delay={400} /></h2>
      </header>

      <div className="kit-spread">
        <figure className="kit-figure">
          <div className="kit-stage" ref={stageRef} data-reveal={!!lens || pointerActive || undefined}
            data-pointer={pointerActive || undefined} style={lensStyle}
            onPointerMove={moveLens}
            onPointerLeave={() => setPointerItem(undefined)}
            onClick={(event) => toggleLens(locate(event))}>
            <canvas ref={canvasRef} className="kit-dots" aria-hidden="true" />
            <img ref={photoRef} className="kit-original" src={PHOTO}
              alt={t.kit.alt} width={2000} height={1120} loading="lazy" decoding="async" />
            {current && (
              <SketchCircle key={current.id} className="kit-ring"
                style={{ "--ring-x": `${current.x}%`, "--ring-y": `${current.y}%` } as CSSProperties} />
            )}
            {current && (
              <span className="kit-label" aria-hidden="true" style={{ "--label-x": `${current.x}%`, "--label-y": `${current.y}%` } as CSSProperties}>
                <b>{current.code}</b>{current.name}
              </span>
            )}
          </div>
          <figcaption className="kit-hint">
            <span className="kit-hint-hover">{t.kit.inspect}</span>
            <span className="kit-hint-touch">{t.kit.touch}</span>
          </figcaption>
        </figure>
        <ol className="kit-legend" aria-label={t.kit.legend}>
          {t.kit.items.map((item) => (
            <li key={item.id}>
              <button type="button" aria-pressed={selected?.itemId === item.id} data-active={active === item.id || undefined}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") setPreview(item.id); }}
                onPointerLeave={() => setPreview(null)}
                onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setPreview(item.id); }}
                onBlur={() => setPreview(null)}
                onClick={() => {
                  setPreview(null);
                  const picking = selected?.itemId !== item.id;
                  toggleLens({ x: item.x, y: item.y, itemId: item.id });
                  if (picking) requestAnimationFrame(() => revealIfHidden(stageRef.current));
                }}>
                {active === item.id && <SketchArrow key={item.id} className="kit-pointer" />}
                <span className="kit-code">{item.code}</span>
                <strong>{item.name}</strong>
                {item.note && <small>{item.note}</small>}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
