// Hand-drawn ink marks used as accents on top of the main dark design.
// Each path is drawn slightly wobbly on purpose; `pathLength={1}` lets CSS "draw" it in (see sketch.css).
import type { CSSProperties } from "react";

import "./sketch.css";

type Props = { className?: string; style?: CSSProperties; delay?: number };

const vars = (delay = 0, style?: CSSProperties) => ({ "--d": `${delay}ms`, ...style }) as CSSProperties;

export function SketchCircle({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch sketch-circle ${className}`} viewBox="0 0 100 100" style={vars(delay, style)} aria-hidden="true" preserveAspectRatio="none">
      <path pathLength={1} d="M54 7C79 5 96 24 94 50C92 76 72 94 47 93C21 92 5 73 7 47C9 23 29 7 58 11" />
    </svg>
  );
}

export function SketchCheck({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch sketch-check ${className}`} viewBox="0 0 24 24" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M3.5 13.2C5.6 14.6 7.4 16.6 9 19.4C12.3 12.4 16.4 7.2 21 3.6" />
    </svg>
  );
}

export function SketchUnderline({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch sketch-underline ${className}`} viewBox="0 0 200 14" style={vars(delay, style)} aria-hidden="true" preserveAspectRatio="none">
      <path pathLength={1} d="M3 9C26 4 46 11 70 7.5S116 3.5 140 8 182 9.5 197 5" />
    </svg>
  );
}

export function SketchArrow({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch sketch-arrow ${className}`} viewBox="0 0 48 24" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M3 15C13 9 25 8.5 41 11.5" />
      <path pathLength={1} d="M33.5 5.5C36.8 7.8 39.4 9.6 42.5 11.6C39.2 13.4 36.6 15.6 34 18.6" />
    </svg>
  );
}

export function DoodleDrone({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch doodle ${className}`} viewBox="0 0 64 40" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M23 20.5C27 17.6 37 17.4 41.4 20.6C41 24.6 36.4 26.4 32 26.3C27.4 26.2 23.2 24.4 23 20.5Z" />
      <path pathLength={1} d="M24 20.5L12.5 12.2M40.6 20.3L51.6 12.4M24.4 23.6L13.2 30.6M39.8 23.6L51 30.4" />
      <path pathLength={1} d="M4.5 11.6C8.6 9.6 15.8 9.8 20.6 11.8M43.6 11.6C48.2 9.7 55 9.9 59.6 11.9M5.2 31C9.6 29.2 16.4 29.4 21 31.4M43.2 31.2C47.6 29.3 54.6 29.5 59 31.4" />
      <path pathLength={1} d="M30.2 26.6L28.8 32.6M34 26.6L35.4 32.4" />
    </svg>
  );
}

export function DoodlePencil({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch doodle ${className}`} viewBox="0 0 40 40" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M8.6 31.6L11 23.4L28.6 5.8C30.4 4.2 33.2 4.6 34.8 6.4C36.2 8 36.2 10.4 34.6 12L17 29.6L8.6 31.6Z" />
      <path pathLength={1} d="M25.4 9L31.4 15M11 23.4C13.6 24 16.2 26.4 17 29.6" />
      <path pathLength={1} d="M5 36.4C11 35 17.6 36.6 23.6 35.2" />
    </svg>
  );
}

export function DoodleSpark({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch doodle ${className}`} viewBox="0 0 32 32" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M16 3.5C16.8 11 18.6 14 28 15.8C18.8 17.4 16.8 20.4 16 28.6C15 20.6 13.2 17.6 4 16C13 14.2 15 11.2 16 3.5Z" />
    </svg>
  );
}

export function DoodleBird({ className = "", style, delay }: Props) {
  // A small songbird facing right, perched on a twig.
  return (
    <svg className={`sketch doodle ${className}`} viewBox="0 0 48 40" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M3 21.4L12.2 20.6C13 14.8 18 11 24.6 11.2C27.4 6.4 33.4 5 36.8 8.8L42.4 10L37.4 12.6C38 19.4 32.8 25.8 24.2 26.8C17.6 27.6 12.6 26 10.2 23.8L3 21.4Z" />
      <path pathLength={1} d="M15.4 18.8C20.2 16.8 25.8 17.8 29.2 21.8M33.4 9.4L33.6 9.8" />
      <path pathLength={1} d="M21.8 26.8L20.8 32.6M26.4 26.4L27.4 32.6M12.6 33.4C21.6 32.4 32.4 32.8 42 34" />
    </svg>
  );
}

export function DoodleWaves({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch doodle ${className}`} viewBox="0 0 30 32" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M3 15.6C3.4 16.4 3.6 16.6 4.2 16.2M8 9.6C10.8 13 10.6 19.6 7.8 22.6" />
      <path pathLength={1} d="M13.6 5.4C18.2 10.4 18 22 13.4 27" />
      <path pathLength={1} d="M19.6 1.8C26.4 9 26.2 23.4 19.4 30.6" />
    </svg>
  );
}

export function SketchArrowLong({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch sketch-arrow-long ${className}`} viewBox="0 0 120 64" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M4 12C26 3.6 64 6 88 28C96 35.4 101 44 103.6 53" />
      <path pathLength={1} d="M93.4 46.6C97.4 49 100.6 51.6 104.4 55.4C106 50.4 107.2 46 107.6 40.8" />
    </svg>
  );
}

export function DoodleClip({ className = "", style, delay }: Props) {
  // A paperclip, slightly crooked.
  return (
    <svg className={`sketch doodle ${className}`} viewBox="0 0 24 48" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M15.6 14.4L15.8 35.4C15.8 39.4 13.6 41.6 11.2 41.6C8.6 41.6 6.6 39.4 6.6 35.6L6.4 9.8C6.4 5.6 9 3.4 12.2 3.4C15.6 3.4 18.4 5.8 18.4 10L18.6 37.6C18.6 43 15.4 45.8 11.4 45.8C7.2 45.8 3.6 43 3.6 37.4L3.4 16" />
    </svg>
  );
}

export function DoodleLens({ className = "", style, delay }: Props) {
  // A magnifying glass with a little glint.
  return (
    <svg className={`sketch doodle ${className}`} viewBox="0 0 40 40" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M17.4 4.6C25 4.2 30.4 10 30 17C29.6 24.2 23.6 29.4 16.6 29C9.6 28.6 4.4 22.6 4.8 15.8C5.2 9.4 10.4 4.8 18.6 5.4" />
      <path pathLength={1} d="M26.6 26.2L36.4 36.2" />
      <path pathLength={1} d="M11 13.4C12 10.8 14 9.4 16.6 9" />
    </svg>
  );
}

export function SketchArrowDown({ className = "", style, delay }: Props) {
  return (
    <svg className={`sketch sketch-arrow-down ${className}`} viewBox="0 0 20 40" style={vars(delay, style)} aria-hidden="true">
      <path pathLength={1} d="M10.4 3C9.2 12 11.2 24 9.8 35.6" />
      <path pathLength={1} d="M4 28.4C6.6 30.6 8.2 32.8 9.8 36.4C11.8 33 13.6 30.8 16.4 28.8" />
    </svg>
  );
}
