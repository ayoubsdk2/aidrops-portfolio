"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const links = [
  ["Work", "#work"],
  ["About", "#about"],
  ["Expertise", "#expertise"],
  ["Process", "#process"],
];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 35);

    function keydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }

    const desktop = matchMedia("(min-width: 801px)");
    const close = () => setOpen(false);

    const initial = requestAnimationFrame(scroll);

    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", keydown);
    desktop.addEventListener("change", close);

    return () => {
      cancelAnimationFrame(initial);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", keydown);
      desktop.removeEventListener("change", close);
    };
  }, []);

  return (
    <header className={`header ${scrolled || open ? "solid" : ""}`}>
      <div className="container-main nav-inner">
        <a
          className="brand"
          href="#top"
          aria-label="AIDrops home"
          onClick={() => setOpen(false)}
        >
          <svg
            width="29"
            height="32"
            viewBox="0 0 32 36"
            fill="none"
            aria-hidden="true"
          >
            <path d="M16 2L29 27H22L16 14L10 27H3L16 2Z" fill="currentColor" />
            <path d="M13 29L16 23L19 29L16 34Z" fill="#ee9968" />
          </svg>

          <span>
            AI<span>Drops</span>
          </span>
        </a>

        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>

        <a className="nav-contact" href="#contact">
          Let&apos;s talk
          <ArrowUpRight size={16} />
        </a>

        <button
          className="menu-button"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"}
          ref={toggle}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="mobile-nav"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
          >
            {[...links, ["Contact", "#contact"]].map(([label, href], index) => (
              <a href={href} key={href} onClick={() => setOpen(false)}>
                <span>0{index + 1}</span>
                {label}
                <ArrowUpRight />
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
