import { motion, useReducedMotion, useSpring } from "motion/react";
import { type ReactNode, useRef } from "react";

const SPRING = { stiffness: 220, damping: 16, mass: 0.4 };

/** Link "magnético": segue ligeiramente o cursor e volta ao lugar com mola. */
export function Magnetic({
  href,
  children,
  className,
  strength = 0.3,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduce = useReducedMotion();
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);

  return (
    <motion.a
      ref={ref}
      href={href}
      className={className}
      style={reduce ? undefined : { x, y }}
      whileTap={{ scale: 0.96 }}
      onPointerMove={(event) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect || reduce) return;
        x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
        y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.a>
  );
}
