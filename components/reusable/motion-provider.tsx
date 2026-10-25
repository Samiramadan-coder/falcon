"use client";

import { MotionConfig } from "motion/react";

// Honours the visitor's "reduce motion" setting for every motion element:
// movement is skipped and only opacity fades remain.
export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
