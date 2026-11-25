import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/** Fades content up once when it scrolls into view (stands in for React Bits' GSAP Scroll Reveal). */
export default function Reveal({ children }: { children?: ReactNode }) {
  if (useReducedMotion()) return <div>{children}</div>;
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}
