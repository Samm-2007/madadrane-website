import Image from "next/image";
import type { ProjectVisual } from "@/data/portfolio";

type WorkVisualProps = {
  variant: ProjectVisual;
  label?: string;
  priority?: boolean;
  className?: string;
};

export default function WorkVisual({
  variant,
  label,
  priority = false,
  className = "",
}: WorkVisualProps) {
  return (
    <div
      className={`work-visual work-visual--${variant} ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      {variant === "portal" ? (
        <>
          <Image
            src="/Images/poster.png"
            alt=""
            fill
            priority={priority}
            loading={priority ? "eager" : "lazy"}
            sizes="(max-width: 768px) 100vw, 70vw"
            className="work-visual__image"
          />
          <span className="work-visual__portal-glow" />
          <span className="work-visual__corner-label" dir="ltr">
            ENTER / 01
          </span>
        </>
      ) : null}

      {variant === "growth" ? (
        <>
          <span className="work-visual__growth-word" aria-hidden="true">
            رشد
          </span>
          <span className="work-visual__growth-ring" />
          <Image
            src="/icons/minimalLogo.svg"
            alt=""
            width={210}
            height={194}
            className="work-visual__growth-leaf"
          />
          <span className="work-visual__corner-label" dir="ltr">
            IDENTITY / 02
          </span>
        </>
      ) : null}

      {variant === "signal" ? (
        <>
          <span className="work-visual__grid" />
          <span className="work-visual__signal-word" dir="ltr">
            SIGNAL
          </span>
          <span className="work-visual__signal-line work-visual__signal-line--one" />
          <span className="work-visual__signal-line work-visual__signal-line--two" />
          <span className="work-visual__signal-dot" />
          <span className="work-visual__corner-label" dir="ltr">
            CAMPAIGN / 03
          </span>
        </>
      ) : null}

      {variant === "culture" ? (
        <>
          <span className="work-visual__sun" />
          <span className="work-visual__culture-word">جنوب</span>
          <span className="work-visual__culture-caption">نور / گرما / زندگی</span>
          <span className="work-visual__corner-label" dir="ltr">
            STORY / 04
          </span>
        </>
      ) : null}

      {variant === "motion" ? (
        <>
          <span className="work-visual__motion-track work-visual__motion-track--one" />
          <span className="work-visual__motion-track work-visual__motion-track--two" />
          <span className="work-visual__motion-track work-visual__motion-track--three" />
          <span className="work-visual__motion-word" dir="ltr">
            MOVE
          </span>
          <span className="work-visual__corner-label" dir="ltr">
            MOTION / 05
          </span>
        </>
      ) : null}
    </div>
  );
}
