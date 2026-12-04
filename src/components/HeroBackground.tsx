import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { HERO_PHOTOS, HERO_VIDEO, HERO_VIDEO_POSTER } from "../lib/content";
import { useReducedMotion } from "motion/react";

// Remotion (± 450 kB) laadt na de foto, zodat de LCP de statische afbeelding is.
const HeroPlayer = lazy(() => import("./HeroPlayer"));

/**
 * Video achter de hero: speelt zonder geluid, pauzeert buiten beeld en op verzoek van de bezoeker.
 * `onFail` meldt dat de video niet gaat spelen (geweigerd door energiebesparing, of niet te laden).
 */
function HeroVideo({ src, paused, onFail }: { src: string; paused: boolean; onFail: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Afspelen kan geweigerd worden (energiebesparing): dan komt de foto ervoor in de plaats.
    // Een AbortError (pauze vlak na afspelen) is geen weigering.
    if (inView && !paused) {
      void el.play().catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "NotAllowedError") onFail();
      });
    } else el.pause();
  }, [inView, paused, onFail]);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
      disablePictureInPicture
      onPlaying={() => setPlaying(true)}
      onError={onFail}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-[1200ms] ease-(--ease-out-soft) ${
        playing ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}

// Container query units laten de 16:9 compositie de hero "coveren".
export function HeroBackground({ paused = false }: { paused?: boolean }) {
  const reduce = useReducedMotion();
  const video = HERO_VIDEO;
  const [videoFailed, setVideoFailed] = useState(false);
  const onFail = useCallback(() => setVideoFailed(true), []);
  // Met een video staat er eerst alleen het donkergroen van de hero en komt de video daar rustig in op. Een foto
  // eronder was een ander beeld dan de video en flitste bij het laden even voorbij. De foto staat er alleen nog
  // als de video niet speelt: bij "minder beweging", of als afspelen niet lukt.
  const showPhoto = !video || Boolean(reduce) || videoFailed;

  return (
    <div className="absolute inset-0 overflow-hidden [container-type:size]" aria-hidden>
      {showPhoto && (
        <img
          src={video ? HERO_VIDEO_POSTER : HERO_PHOTOS[0]}
          alt=""
          className={`absolute inset-0 size-full object-cover object-[50%_60%] ${videoFailed ? "hero-fade-in" : ""}`}
        />
      )}
      {!reduce && video && !videoFailed && <HeroVideo src={video} paused={paused} onFail={onFail} />}
      {!reduce && !video && (
        <div className="hero-fade-in absolute top-1/2 left-1/2 aspect-video w-[max(100cqw,177.78cqh)] -translate-x-1/2 -translate-y-1/2">
          <Suspense fallback={null}>
            <HeroPlayer />
          </Suspense>
        </div>
      )}
      {/* Donkere laag over het hele beeld, extra links voor de kop en onder voor het boekingspaneel */}
      <div className="absolute inset-0 bg-forest-950/40" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(12_20_15/0.7)_0%,rgb(12_20_15/0.2)_50%,rgb(12_20_15/0.5)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(12_20_15/0.4)_0%,rgb(12_20_15/0)_25%,rgb(12_20_15/0)_60%,rgb(12_20_15/0.6)_100%)]" />
    </div>
  );
}
