import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { V3_BACKGROUND_TRACK as TRACK } from "../v3/V3MusicTrack";

interface MusicValue {
  playing: boolean;
  loading: boolean;
  /** Smoothed low-frequency energy 0..1, updated every frame while playing. */
  energy: MutableRefObject<number>;
  start: () => void;
  toggle: () => void;
}

const MusicContext = createContext<MusicValue | null>(null);

function savedVolume() {
  try {
    for (const key of [TRACK.volumeStorage, TRACK.legacyVolumeStorage]) {
      const raw = localStorage.getItem(key);
      if (raw !== null && raw.trim() !== "") {
        const value = Number(raw);
        if (Number.isFinite(value) && value > 0 && value <= 1) return value;
      }
    }
  } catch {
    /* storage unavailable */
  }
  return TRACK.defaultVolume;
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const energy = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);

  const audio = useCallback(() => {
    if (!audioRef.current) {
      const el = new Audio(TRACK.source);
      el.loop = true;
      el.preload = "none";
      el.volume = savedVolume();
      el.addEventListener("playing", () => { setPlaying(true); setLoading(false); });
      el.addEventListener("pause", () => setPlaying(false));
      el.addEventListener("waiting", () => setLoading(true));
      el.addEventListener("canplay", () => setLoading(false));
      el.addEventListener("error", () => { setPlaying(false); setLoading(false); });
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  const connectAnalyser = useCallback((el: HTMLAudioElement) => {
    if (analyserRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      const ctx = ctxRef.current ?? new AudioContext();
      ctxRef.current = ctx;
      void ctx.resume().then(() => {
        if (analyserRef.current || ctx.state !== "running") return;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.75;
        ctx.createMediaElementSource(el).connect(analyser);
        analyser.connect(ctx.destination);
        analyserRef.current = analyser;
      }).catch(() => undefined);
    } catch {
      /* native playback still works */
    }
  }, []);

  const start = useCallback(() => {
    const el = audio();
    setLoading(true);
    connectAnalyser(el);
    void el.play().catch(() => setLoading(false));
  }, [audio, connectAnalyser]);

  const toggle = useCallback(() => {
    const el = audio();
    if (!el.paused) { el.pause(); return; }
    start();
  }, [audio, start]);

  useEffect(() => {
    if (!playing) {
      energy.current = 0;
      return undefined;
    }
    const bins = new Uint8Array(128);
    let frame = 0;
    const loop = () => {
      const analyser = analyserRef.current;
      if (analyser && !document.hidden) {
        analyser.getByteFrequencyData(bins);
        let sum = 0;
        for (let i = 1; i < 14; i += 1) sum += bins[i];
        const target = Math.min(1, (sum / 13 / 255) ** 1.6 * 1.4);
        energy.current += (target - energy.current) * 0.18;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => () => {
    audioRef.current?.pause();
    void ctxRef.current?.close().catch(() => undefined);
  }, []);

  const value = useMemo(() => ({ playing, loading, energy, start, toggle }), [playing, loading, start, toggle]);
  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const value = useContext(MusicContext);
  if (!value) throw new Error("useMusic must be used inside MusicProvider");
  return value;
}
