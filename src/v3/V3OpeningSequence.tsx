import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useTransform, type MotionStyle } from "framer-motion";
import { VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import V3BrandLogo from "./V3BrandLogo";
import { HOME_HEART_MOTION, V3_BACKGROUND_TRACK } from "./V3MusicTrack";
import useV3CompactScreen from "./useV3CompactScreen";

const IS_HOME_HEART = V3_BACKGROUND_TRACK.id === "home-heart";
const IS_MOUNTAIN = V3_BACKGROUND_TRACK.id === "the-mountain";
const IS_MUSIC_SYNC = IS_HOME_HEART || IS_MOUNTAIN;
const CUES = IS_MOUNTAIN ? { wake: 0.16, sweepStart: 0.60, sweepEnd: 1.04, gatherStart: 0.60, gatherAccent: 1.10, gatherEnd: 1.50 } : HOME_HEART_MOTION;

const {
  duration: OPENING_DURATION,
  contentReveal: CONTENT_REVEAL_TIME,
  logoFlightStart: LOGO_FLIGHT_START,
  logoFlightEnd: LOGO_FLIGHT_END,
  apertureStart: APERTURE_START,
  apertureEnd: APERTURE_END,
} = V3_BACKGROUND_TRACK.opening;
const REDUCED_OPENING_DURATION = 0.28;
const AUDIO_START_TIMEOUT = 3000;
const AUDIO_STALL_TIMEOUT = 400;
const GEOMETRY_SAMPLE_INTERVAL = 1000 / 30;
// V3Nav's reveal takes 0.7 s; the extra frame margin covers its React commit.
const HEADER_REVEAL_SETTLE_TIME = 0.8;
const FLIGHT_PREPARE_TIME = LOGO_FLIGHT_START - 0.2;
const FLIGHT_CLOCK_SAMPLE_INTERVAL = 100;
const FLIGHT_CLOCK_TOLERANCE = 50;

function smoothstep(value: number) {
  const progress = Math.min(Math.max(value, 0), 1);
  return progress * progress * (3 - 2 * progress);
}

export type OpeningCompletionReason = "natural" | "skipped";

interface V3OpeningSequenceProps {
  onComplete: (reason: OpeningCompletionReason) => void;
  onReveal: () => void;
  onStart: () => Promise<HTMLAudioElement | null>;
}

export default function V3OpeningSequence({ onComplete, onReveal, onStart }: V3OpeningSequenceProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const compactScreen = useV3CompactScreen();
  const nativeFlightAvailable = compactScreen && !reduceMotion && typeof Element !== "undefined"
    && typeof Element.prototype.animate === "function";
  const [phase, setPhase] = useState<"idle" | "waiting" | "playing">("idle");
  const [flightPrepared, setFlightPrepared] = useState(false);
  const [soundUnavailable, setSoundUnavailable] = useState(false);
  const startedRef = useRef(false);
  const revealedRef = useRef(false);
  const completedRef = useRef(false);
  const animationStartedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioStartTimeRef = useRef(0);
  const lastAudioTimeRef = useRef(0);
  const lastAudioProgressRef = useRef(0);
  const wallAnchorRef = useRef(0);
  const wallElapsedRef = useRef(0);
  const elapsedRef = useRef(0);
  const waitingTimeoutRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const anchorRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLSpanElement>(null);
  const navLogoRef = useRef<SVGSVGElement | null>(null);
  const lastGeometrySampleRef = useRef(0);
  const landingMeasuredRef = useRef(false);
  const flightPreparedRef = useRef(false);
  const flightAnimationRef = useRef<Animation | null>(null);
  const lastFlightClockSampleRef = useRef(0);
  const soundButtonRef = useRef<HTMLButtonElement>(null);
  const skipButtonRef = useRef<HTMLButtonElement>(null);
  const clock = useMotionValue(0);
  const anchorX = useMotionValue(0);
  const anchorY = useMotionValue(0);
  const logoSize = useMotionValue(0);
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const targetScale = useMotionValue(0.18);
  const maxRadius = useMotionValue(0);
  const openingDuration = reduceMotion ? REDUCED_OPENING_DURATION : OPENING_DURATION;
  const flightProgress = useTransform(clock, (time) => (
    reduceMotion ? 0 : smoothstep((time - LOGO_FLIGHT_START) / (LOGO_FLIGHT_END - LOGO_FLIGHT_START))
  ));
  const logoX = useTransform(() => targetX.get() * flightProgress.get());
  const logoY = useTransform(() => targetY.get() * flightProgress.get());
  // The mark settles in the centre before travelling; its scale arrives with its position.
  const logoScale = useTransform(() => {
    if (!IS_MUSIC_SYNC) return 1 + (targetScale.get() - 1) * flightProgress.get();
    const gather = smoothstep((clock.get() - CUES.gatherEnd) / (LOGO_FLIGHT_START - CUES.gatherEnd));
    return 1 - 0.09 * gather + (targetScale.get() - 0.91) * flightProgress.get();
  });
  const moonOpacity = useTransform(clock,
    IS_MUSIC_SYNC ? [0, CUES.wake, 0.4, LOGO_FLIGHT_START, LOGO_FLIGHT_END] : [3.6, LOGO_FLIGHT_END],
    IS_MUSIC_SYNC ? [0.78, 1, 0.88, 0.88, 0] : [1, 0]);
  const compactMoonOpacity = useTransform(clock,
    [FLIGHT_PREPARE_TIME - 0.25, FLIGHT_PREPARE_TIME], [1, 0]);
  const baseOpacity = useTransform(clock,
    IS_MUSIC_SYNC ? [0, 0.34, CUES.gatherStart, CUES.gatherEnd - 0.21, CUES.gatherEnd]
      : [0, 0.24, 1.7, 3.45, LOGO_FLIGHT_END],
    IS_MUSIC_SYNC ? [0.92, 0.17, 0.17, 0.17, 1] : [0.9, 0.16, 0.22, 0.22, 1]);
  const baseBrightness = useTransform(clock,
    IS_MUSIC_SYNC ? [CUES.gatherEnd, LOGO_FLIGHT_END] : [3.45, LOGO_FLIGHT_END],
    ["brightness(1.22)", "brightness(1)"]);
  const gatherOpacity = useTransform(clock,
    IS_MUSIC_SYNC ? [0, CUES.gatherEnd, CUES.gatherEnd + 0.25] : [3.45, LOGO_FLIGHT_END],
    IS_MUSIC_SYNC ? [1, 1, 0] : [1, 0]);
  // No separately running SVG animation: every stroke follows the same media clock.
  const drawClock = useTransform(clock,
    [CUES.gatherStart, CUES.gatherAccent, CUES.gatherEnd],
    [0, 0.8, 1.54]);
  const copyOpacity = useTransform(clock, IS_MUSIC_SYNC ? [0, 0.28] : [0, 1.38, 2.35], IS_MUSIC_SYNC ? [1, 0] : [1, 1, 0]);
  const lightOpacity = useTransform(clock,
    IS_MUSIC_SYNC ? [CUES.sweepStart - 0.13, CUES.sweepStart, CUES.sweepEnd - 0.17, CUES.sweepEnd] : [0, 0.4, 1.68, 2.15],
    IS_MUSIC_SYNC ? [0, 0.72, 0.55, 0] : [0, 0.7, 0.7, 0]);
  const lightMask = useTransform(clock, (time) => {
    const progress = IS_MUSIC_SYNC
      ? (time - (CUES.sweepStart - 0.13)) / (CUES.sweepEnd - (CUES.sweepStart - 0.13)) : time / 2.05;
    const position = -35 + smoothstep(progress) * 180;
    return `linear-gradient(115deg, transparent ${position - 18}%, #000 ${position}%, transparent ${position + 18}%)`;
  });
  const veilOpacity = useTransform(
    clock,
    reduceMotion ? [0, REDUCED_OPENING_DURATION] : [0, IS_MUSIC_SYNC ? OPENING_DURATION - 0.34 : 4.5, OPENING_DURATION],
    reduceMotion ? [1, 0] : [1, 1, 0],
  );
  // Touch layouts crossfade a cached veil rather than repainting a full-screen
  // radial mask on every frame. The reveal keeps the same musical interval.
  const compactVeilOpacity = useTransform(clock,
    [0, APERTURE_START, APERTURE_END, OPENING_DURATION], [1, 1, 0, 0]);

  const flightTransform = useCallback((atTarget: boolean) => (
    atTarget
      ? `translate3d(${targetX.get()}px, ${targetY.get()}px, 0) scale(${targetScale.get()})`
      : `translate3d(0px, 0px, 0) scale(${IS_MUSIC_SYNC ? 0.91 : 1})`
  ), [targetScale, targetX, targetY]);

  const retargetNativeFlight = useCallback(() => {
    const animation = flightAnimationRef.current;
    if (animation?.effect instanceof KeyframeEffect) {
      animation.effect.setKeyframes([
        { transform: flightTransform(false) }, { transform: flightTransform(true) },
      ]);
    }
  }, [flightTransform]);

  // The opening moon belongs to the existing artwork's 624 × 624 viewBox.
  const moonX = useTransform(() => anchorX.get() + logoX.get() + logoSize.get() * logoScale.get() * (225 / 624));
  const moonY = useTransform(() => anchorY.get() + logoY.get() - logoSize.get() * logoScale.get() * (166 / 624));
  const apertureRadius = useTransform(clock, (time) => reduceMotion ? 0 : (
    maxRadius.get() * smoothstep((time - APERTURE_START) / (APERTURE_END - APERTURE_START))
  ));
  const apertureMask = useTransform(() => {
    const radius = apertureRadius.get();
    const feather = IS_MUSIC_SYNC && radius > 0 ? 28 : 2;
    return `radial-gradient(circle at ${moonX.get().toFixed(1)}px ${moonY.get().toFixed(1)}px, transparent ${radius.toFixed(1)}px, #000 ${(radius + feather).toFixed(1)}px)`;
  });
  const apertureSize = useTransform(apertureRadius, (radius) => `${radius * 2}px`);
  const apertureOpacity = useTransform(clock,
    IS_MOUNTAIN ? [APERTURE_START, 2.35, 2.9, APERTURE_END] : IS_MUSIC_SYNC ? [APERTURE_START, 3.48, 4.3, APERTURE_END] : [APERTURE_START, 3.34, 4.2, APERTURE_END],
    IS_MUSIC_SYNC ? [0, 0.22, 0.10, 0] : [0, 0.42, 0.18, 0]);

  const syncTargetGeometry = useCallback(() => {
    if (!navLogoRef.current?.isConnected) {
      navLogoRef.current = document.querySelector<SVGSVGElement>(".v3-nav-mark [data-v3-reveal-origin]");
    }
    const navBounds = navLogoRef.current?.getBoundingClientRect();
    const destinationX = navBounds ? navBounds.left + navBounds.width / 2 : 44;
    const destinationY = navBounds ? navBounds.top + navBounds.height / 2 : 44;
    targetX.set(destinationX - anchorX.get());
    targetY.set(destinationY - anchorY.get());
    targetScale.set(navBounds && logoSize.get() ? navBounds.width / logoSize.get() : 0.18);
    lastGeometrySampleRef.current = performance.now();
    retargetNativeFlight();
  }, [anchorX, anchorY, logoSize, retargetNativeFlight, targetScale, targetX, targetY]);

  const syncGeometry = useCallback(() => {
    const anchor = anchorRef.current?.getBoundingClientRect();
    const frame = frameRef.current;
    if (!anchor || !frame) return;
    const sourceX = anchor.left;
    const sourceY = anchor.top;
    const sourceSize = Number.parseFloat(window.getComputedStyle(frame).width);
    anchorX.set(sourceX);
    anchorY.set(sourceY);
    logoSize.set(sourceSize);
    syncTargetGeometry();
    // Cover the viewport while the source moon travels towards the header.
    maxRadius.set(Math.hypot(window.innerWidth, window.innerHeight) + sourceSize);
  }, [anchorX, anchorY, logoSize, maxRadius, syncTargetGeometry]);

  const reveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    onReveal();
  }, [onReveal]);

  const finish = useCallback((reason: OpeningCompletionReason) => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (waitingTimeoutRef.current !== null) {
      window.clearTimeout(waitingTimeoutRef.current);
      waitingTimeoutRef.current = null;
    }
    reveal();
    onComplete(reason);
  }, [onComplete, reveal]);

  const beginAnimation = useCallback((audio: HTMLAudioElement | null) => {
    if (!mountedRef.current || completedRef.current || animationStartedRef.current) return;
    animationStartedRef.current = true;
    if (waitingTimeoutRef.current !== null) {
      window.clearTimeout(waitingTimeoutRef.current);
      waitingTimeoutRef.current = null;
    }
    const now = performance.now();
    const audioTime = audio && Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
    audioRef.current = reduceMotion ? null : audio;
    // Home's cues refer to the MP3 itself, including time elapsed while play() resolves.
    audioStartTimeRef.current = IS_MUSIC_SYNC ? 0 : audioTime;
    lastAudioTimeRef.current = audioTime;
    lastAudioProgressRef.current = now;
    wallAnchorRef.current = now;
    wallElapsedRef.current = 0;
    elapsedRef.current = 0;
    landingMeasuredRef.current = false;
    flightPreparedRef.current = false;
    flightAnimationRef.current?.cancel();
    flightAnimationRef.current = null;
    setFlightPrepared(false);
    syncGeometry();
    clock.set(0);
    setPhase("playing");
  }, [clock, reduceMotion, syncGeometry]);

  const start = useCallback((withSound: boolean) => {
    if (startedRef.current) return;
    startedRef.current = true;
    if (!withSound) {
      beginAnimation(null);
      return;
    }
    setPhase("waiting");
    // Playback is requested on the gesture's synchronous call chain. Only its
    // successful resolution starts the song-driven visual timeline.
    waitingTimeoutRef.current = window.setTimeout(() => beginAnimation(null), AUDIO_START_TIMEOUT);
    const recoverWithoutSound = () => {
      if (!mountedRef.current || completedRef.current) return;
      setSoundUnavailable(true);
      beginAnimation(null);
    };
    try {
      void onStart().then(
        (audio) => {
          if (audio && !audio.paused && !audio.error) beginAnimation(audio);
          else recoverWithoutSound();
        },
        recoverWithoutSound,
      );
    } catch {
      recoverWithoutSound();
    }
  }, [beginAnimation, onStart]);

  const advance = useCallback(() => {
    if (!animationStartedRef.current || completedRef.current) return;
    const now = performance.now();
    const audio = audioRef.current;
    let elapsed = wallElapsedRef.current + (now - wallAnchorRef.current) / 1000;
    if (audio) {
      const audioTime = audio.currentTime;
      if (Number.isFinite(audioTime) && audioTime > lastAudioTimeRef.current + 0.001) {
        lastAudioTimeRef.current = audioTime;
        lastAudioProgressRef.current = now;
      }
      if (!audio.paused && !audio.ended && !audio.error && Number.isFinite(audioTime)
        && now - lastAudioProgressRef.current < AUDIO_STALL_TIMEOUT) {
        elapsed = Math.max(elapsedRef.current, audioTime - audioStartTimeRef.current);
        wallAnchorRef.current = now;
        wallElapsedRef.current = elapsed;
      } else {
        // Continue from the last displayed moment if playback pauses, errors,
        // or stalls; never rewind the reveal when the audio later recovers.
        audioRef.current = null;
      }
    }
    elapsed = Math.max(elapsedRef.current, elapsed, 0);
    elapsedRef.current = elapsed;
    // Flatten the ornamental SVG layers before travel, leaving a static mark
    // that the browser can cache while animating only its transform.
    if (compactScreen && !reduceMotion && elapsed >= FLIGHT_PREPARE_TIME && !flightPreparedRef.current) {
      flightPreparedRef.current = true;
      setFlightPrepared(true);
    }
    if (nativeFlightAvailable && !reduceMotion && elapsed >= LOGO_FLIGHT_START) {
      const frame = frameRef.current;
      const expectedTime = Math.min(elapsed - LOGO_FLIGHT_START, LOGO_FLIGHT_END - LOGO_FLIGHT_START) * 1000;
      if (frame && !flightAnimationRef.current) {
        syncTargetGeometry();
        const animation = frame.animate([
          { transform: flightTransform(false) }, { transform: flightTransform(true) },
        ], {
          duration: (LOGO_FLIGHT_END - LOGO_FLIGHT_START) * 1000,
          // Linear Bezier x coordinates make this the original smoothstep.
          easing: "cubic-bezier(0.3333333333, 0, 0.6666666667, 1)",
          fill: "forwards",
        });
        animation.currentTime = expectedTime;
        flightAnimationRef.current = animation;
        lastFlightClockSampleRef.current = now;
      } else if (flightAnimationRef.current && now - lastFlightClockSampleRef.current >= FLIGHT_CLOCK_SAMPLE_INTERVAL) {
        const animation = flightAnimationRef.current;
        if (typeof animation.currentTime === "number"
          && Math.abs(animation.currentTime - expectedTime) > FLIGHT_CLOCK_TOLERANCE) animation.currentTime = expectedTime;
        lastFlightClockSampleRef.current = now;
      }
    }
    // Source size stays fixed throughout the flight. Only the header's short
    // reveal changes its target, so don't force layout reads every media frame.
    const headerIsRevealing = elapsed >= CONTENT_REVEAL_TIME
      && elapsed <= CONTENT_REVEAL_TIME + HEADER_REVEAL_SETTLE_TIME;
    if (!reduceMotion && !compactScreen && headerIsRevealing
      && now - lastGeometrySampleRef.current >= GEOMETRY_SAMPLE_INTERVAL) {
      syncTargetGeometry();
    }
    // Take an unthrottled final sample before the logo reaches the target.
    if (!reduceMotion && elapsed >= LOGO_FLIGHT_END && !landingMeasuredRef.current) {
      syncTargetGeometry();
      landingMeasuredRef.current = true;
    }
    clock.set(Math.min(elapsed, openingDuration));
    if (elapsed >= (reduceMotion ? 0 : CONTENT_REVEAL_TIME)) reveal();
    if (elapsed >= openingDuration) {
      if (!reduceMotion) syncTargetGeometry();
      finish("natural");
    }
  }, [clock, compactScreen, finish, flightTransform, nativeFlightAvailable, openingDuration, reduceMotion, reveal, syncTargetGeometry]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      flightAnimationRef.current?.cancel();
      if (waitingTimeoutRef.current !== null) window.clearTimeout(waitingTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    syncGeometry();
    const frame = frameRef.current;
    const observer = frame && typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncGeometry) : null;
    if (frame) observer?.observe(frame);
    window.addEventListener("resize", syncGeometry);
    window.visualViewport?.addEventListener("resize", syncGeometry);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", syncGeometry);
      window.visualViewport?.removeEventListener("resize", syncGeometry);
    };
  }, [syncGeometry]);

  useEffect(() => {
    if (phase === "idle") {
      soundButtonRef.current?.focus({ preventScroll: true });
      return undefined;
    }
    skipButtonRef.current?.focus({ preventScroll: true });
    if (phase === "waiting") return undefined;
    // Advance outside rAF too, so a hidden tab or suspended frame updates cannot
    // strand the entry gate while the media clock continues.
    const timer = window.setInterval(advance, 100);
    return () => window.clearInterval(timer);
  }, [advance, phase]);

  useAnimationFrame(() => {
    if (phase !== "playing" || completedRef.current) return;
    advance();
  });

  return (
    <div
      className="v3-opening v3-opening--manifold"
      data-choreography={IS_MOUNTAIN ? "the-mountain" : IS_HOME_HEART ? "home-heart" : undefined}
      data-phase={phase}
      data-mobile-flight={compactScreen || undefined}
      data-flight-prepared={flightPrepared || undefined}
      data-flight-driver={nativeFlightAvailable ? "native-transform" : "motion"}
      data-reduced-motion={reduceMotion || undefined}
      role="dialog"
      aria-modal="true"
      aria-label="Haoran Fei"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        finish("skipped");
      }}
    >
      <motion.div
        className="v3-opening-veil"
        aria-hidden="true"
        initial={false}
        style={{
          opacity: phase === "playing" ? (compactScreen && !reduceMotion ? compactVeilOpacity : veilOpacity) : 1,
          WebkitMaskImage: compactScreen || reduceMotion || phase !== "playing" ? undefined : apertureMask,
          maskImage: compactScreen || reduceMotion || phase !== "playing" ? undefined : apertureMask,
        }}
      />
      {!compactScreen && <motion.span
        className="v3-opening-aperture"
        aria-hidden="true"
        initial={false}
        style={{ top: moonY, left: moonX, width: apertureSize, height: apertureSize, opacity: reduceMotion || phase !== "playing" ? 0 : apertureOpacity }}
      />}
      <div ref={anchorRef} className="v3-opening-anchor" aria-hidden="true">
        <motion.span
          ref={frameRef}
          className="v3-opening-logo-frame"
          initial={false}
          style={{
            ...(nativeFlightAvailable && flightPrepared ? {
              transform: flightTransform(false),
            } : {
              x: phase === "playing" ? logoX : 0,
              y: phase === "playing" ? logoY : 0,
              scale: phase === "playing" ? logoScale : 1,
            }),
            opacity: phase === "playing" && reduceMotion ? veilOpacity : 1,
            "--opening-moon-opacity": compactScreen && flightPrepared ? undefined
              : phase === "playing" ? (compactScreen ? compactMoonOpacity : moonOpacity) : 1,
          } as MotionStyle & { "--opening-moon-opacity"?: number | typeof moonOpacity }}
        >
          <motion.span className="v3-opening-mark-base" initial={false} style={{
            opacity: phase === "playing" && !reduceMotion ? baseOpacity : 0.92,
            filter: compactScreen ? "none" : phase === "playing" && !reduceMotion ? baseBrightness : "brightness(1.22)",
          }}>
            <V3BrandLogo animationMode="static" openingMoon={!(compactScreen && flightPrepared)} className="v3-brand-logo--opening" decorative />
          </motion.span>
          {phase === "playing" && !reduceMotion && !(compactScreen && flightPrepared) ? (
            <motion.span className="v3-opening-mark-gather" initial={false} style={{ opacity: gatherOpacity }}>
              <V3BrandLogo animationMode="draw" drawTimeline={IS_MUSIC_SYNC ? drawClock : undefined}
                openingMoon className="v3-brand-logo--opening" decorative />
            </motion.span>
          ) : null}
          {!(compactScreen && flightPrepared) && <motion.span
            className="v3-opening-light-pass"
            initial={false}
            style={{ opacity: phase === "playing" && !reduceMotion ? lightOpacity : 0, WebkitMaskImage: lightMask, maskImage: lightMask }}
          >
            <V3BrandLogo animationMode="static" className="v3-brand-logo--opening" decorative />
          </motion.span>}
        </motion.span>
      </div>
      <motion.button ref={soundButtonRef} className="v3-opening-sound-entry" type="button" initial={false}
        style={{ opacity: phase === "playing" ? (reduceMotion ? veilOpacity : copyOpacity) : 1 }}
        aria-label="Click anywhere to enter with sound" aria-hidden={phase === "playing" || undefined}
        disabled={phase !== "idle"} onClick={() => start(true)}>
        <span className="v3-opening-copy">{phase === "waiting" ? "Loading…" : "Click to enter"}</span>
      </motion.button>
      <button className="v3-opening-silent-entry" type="button" aria-label="Enter silently"
        title="Enter silently" disabled={phase !== "idle"} onClick={() => start(false)}>
        <VolumeX aria-hidden="true" />
      </button>
      {phase !== "idle" ? (
        <button ref={skipButtonRef} className="v3-opening-skip" type="button" onClick={() => finish("skipped")}>
          Skip
        </button>
      ) : null}
      <p className="v3-opening-live-status" role="status" aria-live="polite">
        {soundUnavailable
          ? "Music is unavailable. Entering the portfolio."
          : (phase === "waiting"
            ? "Preparing music. You can skip at any time."
            : (phase === "playing" ? "Entering the portfolio. You can skip the intro." : ""))}
      </p>
    </div>
  );
}
