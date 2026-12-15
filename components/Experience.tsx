"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

import { useEffect, useState, type ReactNode, type MouseEvent } from "react";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 32 }}
      animate={reduced ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: reduced ? 0 : 0.85,
        delay: reduced ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

export function Magnetic({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();

  const x = useSpring(0, { stiffness: 240, damping: 20 });
  const y = useSpring(0, { stiffness: 240, damping: 20 });

  function move(event: MouseEvent<HTMLAnchorElement>) {
    if (reduced || !window.matchMedia("(pointer: fine)").matches) return;

    const rect = event.currentTarget.getBoundingClientRect();

    x.set((event.clientX - rect.left - rect.width / 2) * 0.13);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.18);
  }

  return (
    <motion.a
      href={href}
      className={className}
      style={{ x, y }}
      onMouseMove={move}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.a>
  );
}

export function ProjectCursor() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(false);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  const left = useSpring(x, { stiffness: 480, damping: 32 });
  const top = useSpring(y, { stiffness: 480, damping: 32 });

  useEffect(() => {
    if (reduced || !matchMedia("(pointer: fine)").matches) return;

    function move(event: PointerEvent) {
      x.set(event.clientX);
      y.set(event.clientY);

      const target = event.target;

      setActive(
        target instanceof Element && Boolean(target.closest("[data-project]"))
      );
    }

    function hide() {
      setActive(false);
    }

    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("mouseleave", hide);
    window.addEventListener("blur", hide);
    window.addEventListener("scroll", hide, { passive: true });

    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("mouseleave", hide);
      window.removeEventListener("blur", hide);
      window.removeEventListener("scroll", hide);
    };
  }, [reduced, x, y]);

  return (
    <motion.div
      aria-hidden="true"
      className="project-cursor"
      style={{ left, top }}
      initial={false}
      animate={{
        scale: active ? 1 : 0,
        opacity: active ? 1 : 0,
      }}
      transition={{ duration: 0.2 }}
    >
      OPEN ↗
    </motion.div>
  );
}
