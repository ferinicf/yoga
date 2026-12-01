import type { CSSProperties } from "react";

/** Trazos del símbolo de Marea (dirección «Ola»): la M hecha de olas y una segunda ola, la respiración. */
export const MAREA_OLA = "M13 59C17.34 51.11 22 23 34 23C45 23 39 43 50 43C61 43 58 23 70 23C81 23 82.9 49.88 87 59";
export const MAREA_RESPIRA = "M13 79C17.69 75.25 25 65 34 65C42 65 42.5 74 50 74C57.5 74 61 65 70 65C78 65 82.54 74.99 87 79";
/** Color de la segunda ola sobre el color de marca (Durazno claro). */
export const MAREA_DURAZNO = "#F6BFA3";

/** Solo el símbolo, sin fondo. `ola` y `respira` son los colores de cada trazo. */
export function MareaSymbol({
  ola = "currentColor",
  respira = MAREA_DURAZNO,
  className,
}: {
  ola?: string;
  respira?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden focusable="false">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={MAREA_OLA} stroke={ola} strokeWidth={9.5} />
        <path d={MAREA_RESPIRA} stroke={respira} strokeWidth={8} />
      </g>
    </svg>
  );
}

const SIZES = {
  sm: "h-8 w-8 rounded-xl",
  md: "h-10 w-10 rounded-2xl",
  lg: "h-11 w-11 rounded-2xl",
  xl: "h-16 w-16 rounded-3xl",
} as const;

/** El ícono de la app: el símbolo sobre el color de marca. */
export function BrandMark({
  size = "md",
  className = "",
  style,
}: {
  size?: keyof typeof SIZES;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center bg-brand text-brand-ink ${SIZES[size]} ${className}`}
      style={style}
      aria-hidden
    >
      <MareaSymbol className="h-[78%] w-[78%]" />
    </span>
  );
}
