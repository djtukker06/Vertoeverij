import type { ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { Link } from "../lib/router";

// Stiftstrepen die de vorm inkleuren (zigzag van links naar rechts). De breedte schaalt mee met de knop.
const PILL = "M-4 30 L14 -2 L7 50 L41 -4 L29 52 L69 -4 L55 52 L97 -4 L85 52 L125 -4 L111 52 L153 -4 L141 52 L181 -4 L169 52 L204 6";
const DOT = "M-2 20 L16 -4 L8 52 L34 -4 L28 52 L50 8";

function Fill({ d, width, strokeWidth }: { d: string; width: number; strokeWidth: number }) {
  return (
    <svg className="ink-btn__fill" viewBox={`0 0 ${width} 48`} preserveAspectRatio="none" aria-hidden>
      <path d={d} pathLength={1} strokeWidth={strokeWidth} />
    </svg>
  );
}

/**
 * Pil met een los pijlrondje. Bij hover kleurt een stift eerst de pil en dan het rondje in (stijlen: `.ink-btn`
 * in index.css). Zonder hover (telefoon) blijft het de omlijnde knop.
 * tone "dark" = op een foto, video of donkergroen (beige lijn en stift); "light" = op beige (donkergroen).
 * Met `href` is het een link, met `onClick` een knop (bijvoorbeeld om een dialoog te openen).
 */
type InkButtonProps = { tone?: "dark" | "light"; children: ReactNode } & (
  | { href: string; onClick?: never }
  | { onClick: () => void; href?: never }
);

export function InkButton({ href, onClick, tone = "dark", children }: InkButtonProps) {
  const className = `ink-btn group inline-flex items-center gap-1 rounded-full text-sm font-medium transition-transform duration-200 ease-(--ease-out-soft) active:scale-[0.97] ${
    tone === "light" ? "ink-btn--light text-forest-950" : "text-bone"
  }`;
  const parts = (
    <>
      <span className="ink-btn__part inline-flex h-12 items-center px-6 whitespace-nowrap">
        <Fill d={PILL} width={200} strokeWidth={22} />
        {children}
      </span>
      <span className="ink-btn__part ink-btn__part--arrow inline-flex size-12 items-center justify-center" aria-hidden>
        <Fill d={DOT} width={48} strokeWidth={20} />
        <ArrowRight size={18} className="transition-transform duration-300 ease-(--ease-out-soft) group-hover:translate-x-0.5" />
      </span>
    </>
  );

  if (href !== undefined) {
    return (
      <Link href={href} className={className}>
        {parts}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={`${className} cursor-pointer`}>
      {parts}
    </button>
  );
}
