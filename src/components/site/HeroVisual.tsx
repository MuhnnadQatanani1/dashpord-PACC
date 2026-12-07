import { useId, type PointerEvent } from "react";

const ILLUSTRATION_SRC = "/marsad-data-illustration.webp";

// Match the plot areas in the illustration's original 1536 × 1024 composition.
const PLOT_AREAS = [
  { id: "left-bars", x: 163, y: 432, width: 263, height: 184, direction: "up" },
  { id: "right-bars", x: 1112, y: 450, width: 270, height: 166, direction: "up" },
  { id: "line", x: 560, y: 551, width: 430, height: 139, direction: "across" },
];

function moveIllustration(event: PointerEvent<HTMLDivElement>) {
  const element = event.currentTarget;
  const { left, top, width, height } = element.getBoundingClientRect();
  const x = (event.clientX - left) / width - 0.5;
  const y = (event.clientY - top) / height - 0.5;
  element.style.setProperty("--illustration-x", `${x * 22}px`);
  element.style.setProperty("--illustration-y", `${y * 16}px`);
}

function resetIllustration(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty("--illustration-x");
  event.currentTarget.style.removeProperty("--illustration-y");
}

export function HeroVisual() {
  const id = useId();

  return (
    <div
      className="w-full max-w-[560px]"
      onPointerMove={moveIllustration}
      onPointerLeave={resetIllustration}
      onPointerCancel={resetIllustration}
    >
      <div className="hero-illustration relative">
        <img
          src={ILLUSTRATION_SRC}
          alt=""
          width={1200}
          height={800}
          fetchPriority="high"
          className="block h-auto w-full"
        />
        <svg
          viewBox="0 0 1536 1024"
          className="hero-plots pointer-events-none absolute inset-0 size-full"
          aria-hidden="true"
        >
          <defs>
            <image id={`${id}-art`} href={ILLUSTRATION_SRC} width={1536} height={1024} />
            {PLOT_AREAS.map(({ id: plot, x, y, width, height, direction }) => (
              <clipPath key={plot} id={`${id}-${plot}`}>
                <rect
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  className={`hero-plot-${direction}`}
                />
              </clipPath>
            ))}
            <mask
              id={`${id}-ring`}
              maskUnits="userSpaceOnUse"
              x={503}
              y={281}
              width={256}
              height={256}
            >
              <circle
                cx={631}
                cy={409}
                r={92}
                fill="none"
                stroke="white"
                strokeWidth={72}
                pathLength={100}
                transform="rotate(-90 631 409)"
                className="hero-plot-ring"
              />
            </mask>
          </defs>
          {PLOT_AREAS.map(({ id: plot, x, y, width, height }) => (
            <g key={plot}>
              <rect x={x} y={y} width={width} height={height} fill="#fcf5ea" />
              <use href={`#${id}-art`} clipPath={`url(#${id}-${plot})`} />
            </g>
          ))}
          <circle cx={631} cy={409} r={126} fill="#fcf5ea" />
          <use href={`#${id}-art`} mask={`url(#${id}-ring)`} />
        </svg>
      </div>
    </div>
  );
}
