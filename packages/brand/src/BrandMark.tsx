import {
  LOGO_DOT_R,
  LOGO_DOT_Y,
  LOGO_LEFT_X,
  LOGO_RIGHT_X,
  LOGO_STROKE,
  LOGO_VIEWBOX,
  questionPath,
  threadPath,
} from "@pww/design-tokens";
import { BRAND_NAME } from "@pww/shared";
import { motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * "O Fio" — dois "?" (POR WHO? e WHY?) ligados por um fio em meia-lua. Geometria em `@pww/design-tokens/logo`.
 * `animate`: os "?" desenham-se, os pontos aparecem e o fio liga-os; ao passar o cursor o fio "sorri".
 * Fonte única do símbolo para as apps web e landing.
 */
export function BrandMark({
  size = 32,
  animate = false,
  className = "",
  tone = "default",
  label = BRAND_NAME,
}: {
  size?: number | string;
  animate?: boolean;
  className?: string;
  tone?: "default" | "inverted" | "mono";
  label?: string;
}) {
  const reduce = useReducedMotion();
  const play = animate && !reduce;
  const ink = tone === "inverted" ? "#FFFFFF" : "currentColor";
  const accent = tone === "mono" ? "currentColor" : "#00C7B7";

  return (
    <motion.svg
      viewBox={LOGO_VIEWBOX}
      width={size}
      height={size}
      className={`shrink-0 overflow-visible ${className}`}
      role="img"
      aria-label={label}
      initial="rest"
      whileHover="hover"
      animate="rest"
    >
      <g
        fill="none"
        stroke={ink}
        strokeWidth={LOGO_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {[LOGO_LEFT_X, LOGO_RIGHT_X].map((x, i) => (
          <motion.path
            key={x}
            d={questionPath(x)}
            initial={play ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.7, delay: i * 0.15, ease: EASE }}
            variants={{ hover: { y: [0, -3, 0], transition: { duration: 0.45, delay: i * 0.06 } } }}
          />
        ))}
      </g>
      {/* O fio (meia-lua) */}
      <motion.path
        d={threadPath}
        fill={accent}
        style={{ transformOrigin: "50px 68px" }}
        initial={play ? { scaleX: 0, opacity: 0 } : false}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.95, ease: EASE }}
        variants={{ hover: { scaleY: [1, 1.35, 1], transition: { duration: 0.5 } } }}
      />
      {[LOGO_LEFT_X, LOGO_RIGHT_X].map((x, i) => (
        <motion.circle
          key={`d-${x}`}
          cx={x}
          cy={LOGO_DOT_Y}
          r={LOGO_DOT_R}
          fill={accent}
          initial={play ? { scale: 0 } : false}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 14, delay: 0.7 + i * 0.12 }}
          style={{ transformOrigin: `${x}px ${LOGO_DOT_Y}px` }}
        />
      ))}
    </motion.svg>
  );
}
