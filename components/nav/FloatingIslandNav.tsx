"use client";

import { useEffect, useRef, useState } from "react";
import { ThemeToggleButton } from "./ThemeToggleButton";

const NAV_SECTIONS = [
  { id: "hero", idx: "01", label: "Overview" },
  { id: "gap", idx: "02", label: "The Gap" },
  { id: "philosophy", idx: "03", label: "Manifesto" },
  { id: "method", idx: "04", label: "Method" },
  { id: "work", idx: "05", label: "Work" },
  { id: "about", idx: "06", label: "Principles" },
  { id: "contact", idx: "07", label: "Contact" },
];

interface FloatingIslandNavProps {
  brandName: string;
}

export function FloatingIslandNav({ brandName }: FloatingIslandNavProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState({ id: "hero", idx: "01", label: "Overview" });
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = NAV_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0 || !("IntersectionObserver" in window)) return;

    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = NAV_SECTIONS.find((s) => s.id === entry.target.id);
            if (match) setActive(match);
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );

    for (const sec of sections) spy.observe(sec);
    return () => spy.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      firstLinkRef.current?.focus({ preventScroll: true });
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a
            className="brand"
            href="#hero"
            aria-label={`${brandName} Systems and Build — Beranda`}
          >
            <span className="orb" aria-hidden="true" />
            <b>{brandName}</b>
            <span className="mono">Systems</span>
          </a>

          <div className={`island ${open ? "open" : ""}`}>
            <div className="island-pill">
              <button
                type="button"
                className="nav-label"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="island-drawer"
              >
                <span className="nav-dot" aria-hidden="true" />
                <span className="lbl">
                  <span>{active.idx}</span> <span className="sep">/</span>{" "}
                  <span>{active.label}</span>
                </span>
              </button>

              <ThemeToggleButton />

              <button
                ref={menuBtnRef}
                type="button"
                className="icon-btn"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
                aria-expanded={open}
                aria-controls="island-drawer"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  {open ? (
                    <path d="M6 6l12 12M18 6 6 18" />
                  ) : (
                    <path d="M4 8h16M4 16h16" />
                  )}
                </svg>
              </button>
            </div>

            <nav
              className="drawer"
              id="island-drawer"
              aria-label="Navigasi bagian"
            >
              {NAV_SECTIONS.map((sec, index) => (
                <a
                  key={sec.id}
                  ref={index === 0 ? firstLinkRef : undefined}
                  href={`#${sec.id}`}
                  aria-current={active.id === sec.id ? "true" : undefined}
                  onClick={() => setOpen(false)}
                >
                  <span className="idx">{sec.idx}</span>
                  {sec.label}
                  <span className="d" aria-hidden="true" />
                </a>
              ))}
              <a
                className="drawer-cta"
                href="#contact"
                onClick={() => setOpen(false)}
              >
                Mulai diskusi →
              </a>
            </nav>
          </div>

          <a className="nav-cta" href="#contact">
            Kontak <i aria-hidden="true" />
          </a>
        </div>
      </header>
      <div
        className={`scrim ${open ? "on" : ""}`}
        hidden={!open}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
    </>
  );
}
