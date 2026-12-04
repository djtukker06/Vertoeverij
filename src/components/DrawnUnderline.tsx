import { motion, useReducedMotion } from "motion/react";

const penEase = [0.65, 0, 0.35, 1] as const;

/**
 * Getekende dubbele streep onder een woord: eerst de lange haal, dan een kortere terug, `delay` seconden na het
 * laden. Zet hem in een `relative inline-block` om het woord. Bij reduced motion staat de streep er meteen.
 */
export function DrawnUnderline({ delay = 0 }: { delay?: number }) {
  const reduce = useReducedMotion();
  const draw = (wait: number, duration: number) => {
    if (reduce) return {};
    return {
      initial: { pathLength: 0, opacity: 0 },
      animate: { pathLength: 1, opacity: 1 },
      transition: {
        pathLength: { duration, ease: penEase, delay: wait },
        opacity: { duration: 0.01, delay: wait },
      },
    };
  };

  return (
    <svg
      aria-hidden
      viewBox="0 0 300 26"
      preserveAspectRatio="none"
      fill="none"
      className="pointer-events-none absolute -inset-x-[3%] top-[86%] h-[0.3em] w-[106%] overflow-visible text-pen"
    >
      <motion.path
        d="M3 10 C 48 4 96 14 150 8 S 252 3 297 9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        {...draw(delay, 0.8)}
      />
      <motion.path
        d="M46 20 C 104 15 168 22 258 16"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        {...draw(delay + 0.7, 0.55)}
      />
    </svg>
  );
}
