import type { MotionProps } from "motion/react";

// Shared animation presets for `motion/react-client` elements. They are plain
// objects, so server components can spread them straight onto
// `<motion.div {...fadeUp()} />`. Delays are in seconds.

const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Fades up the first time the element scrolls into view.
export const fadeUp = (delay = 0): MotionProps => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -10% 0px" },
  transition: { duration: 0.7, ease: "easeOut", delay },
});

// Hero entrance, played once on page load. It only moves: starting at opacity
// 0 would keep the text hidden until the JavaScript runs, and the largest
// paint waits for it (EFA-324).
export const rise = (delay = 0): MotionProps => ({
  initial: { y: 26 },
  animate: { y: 0 },
  transition: { duration: 1.1, ease: easeOutExpo, delay },
});

// Gentle endless bob for floating artwork (vouchers, the plane).
export const float = (delay = 0): MotionProps => ({
  animate: { y: [0, -9, 0] },
  transition: { duration: 6.5, ease: "easeInOut", repeat: Infinity, delay },
});

// Slow zoom-and-pan for hero background photos.
export const drift: MotionProps = {
  initial: { scale: 1.04, x: "0%" },
  animate: { scale: 1.08, x: "-1.5%" },
  transition: {
    duration: 30,
    ease: "easeInOut",
    repeat: Infinity,
    repeatType: "reverse",
  },
};
