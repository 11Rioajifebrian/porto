"use client";

import { useEffect, useRef, useState, type ReactNode, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import { PAGES } from "@/lib/site";
import { cn } from "@/lib/utils";
import { LocalTime } from "./LocalTime";

const EASE = [0.22, 1, 0.36, 1] as const;
const LINKS = PAGES.filter((p) => p.href !== "/");

export function openSearch() {
  window.dispatchEvent(new CustomEvent("raf:open-search"));
}

/* Teks yang "roll" saat hover */
function RollText({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-flex overflow-hidden leading-[1.2]">
      <span className="transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full">
        {children}
      </span>
      <span
        aria-hidden="true"
        className="absolute left-0 top-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full"
      >
        {children}
      </span>
    </span>
  );
}

/* Tombol magnetik */
function MagneticCTA({ onClick, reduce }: { onClick?: () => void; reduce: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.4 });

  const onMove = (e: MouseEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * 0.28);
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
  };

  return (
    <motion.span style={{ x: sx, y: sy }} className="inline-flex">
      <Link
        ref={ref}
        href="/contact"
        onClick={onClick}
        onMouseMove={onMove}
        onMouseLeave={() => {
          x.set(0);
          y.set(0);
        }}
        className="group inline-flex min-h-10 items-center gap-2 rounded-xs bg-acid px-4 text-sm font-medium text-acid-ink transition-colors hover:bg-fg"
      >
        <RollText>Let&apos;s talk</RollText>
        <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M3.5 10.5 10.5 3.5M10.5 3.5h-6M10.5 3.5v6" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </Link>
    </motion.span>
  );
}

function SearchButton({ compact = false }: { compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={openSearch}
      className="group inline-flex min-h-10 items-center gap-3 border border-line-2 px-3 text-sm text-fg-2 transition-colors hover:border-fg hover:text-fg"
      aria-label="Cari di situs (Ctrl+K)"
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
        <path d="m11 11 3.5 3.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      {!compact && <span className="mono text-[0.6875rem] tracking-[0.08em] text-fg-3">CTRL K</span>}
    </button>
  );
}

export default function Navbar() {
  const reduce = useReducedMotion() ?? false;
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  const lastY = useRef(0);

  useMotionValueEvent(scrollY, "change", (y) => {
    const diff = y - lastY.current;
    setScrolled(y > 24);
    if (!menuOpen) {
      if (y > 240 && diff > 6) setHidden(true);
      else if (diff < -6 || y < 240) setHidden(false);
    }
    lastY.current = y;
  });

  // Tutup menu saat berpindah halaman
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = (e: MediaQueryListEvent) => e.matches && setMenuOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [menuOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const indicator = hovered ?? LINKS.find((l) => isActive(l.href))?.href ?? null;

  return (
    <>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            className="fixed inset-0 z-40 flex flex-col bg-ink-950 px-5 pb-8 pt-24 lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <ul className="flex flex-1 flex-col justify-center">
              {PAGES.map((link, i) => (
                <li key={link.href} className="overflow-hidden border-b border-line">
                  <motion.div
                    initial={{ y: "110%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "110%", transition: { duration: 0.25, ease: EASE } }}
                    transition={{ duration: 0.7, ease: EASE, delay: reduce ? 0 : 0.12 + i * 0.05 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={pathname === link.href ? "page" : undefined}
                      className={cn(
                        "flex items-baseline justify-between py-3 text-[clamp(2rem,9vw,3.25rem)] font-semibold leading-none tracking-[-0.04em]",
                        (link.href === "/" ? pathname === "/" : isActive(link.href)) ? "text-acid" : "text-fg",
                      )}
                    >
                      {link.label}
                      <span className="mono text-xs font-normal tracking-normal text-fg-3">{link.no}</span>
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <motion.div
              className="flex items-center justify-between gap-4 pt-6"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE, delay: reduce ? 0 : 0.45 }}
            >
              <LocalTime className="text-xs" />
              <div className="flex items-center gap-3">
                <SearchButton compact />
                <MagneticCTA reduce onClick={() => setMenuOpen(false)} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.header
        className="no-print fixed inset-x-0 top-0 z-50"
        style={{ viewTransitionName: "site-header" }}
        initial={reduce ? false : { y: -40, opacity: 0 }}
        animate={{ y: hidden && !menuOpen ? "-110%" : 0, opacity: 1 }}
        transition={{ duration: hidden ? 0.4 : 0.7, ease: EASE }}
      >
        <nav
          aria-label="Navigasi utama"
          className={cn(
            "relative border-b transition-[background-color,border-color] duration-300",
            scrolled && !menuOpen ? "border-line bg-ink-950/85 backdrop-blur-md" : "border-transparent bg-transparent",
          )}
        >
          <div className="shell flex h-16 items-center gap-6 md:h-[72px]">
            <Link href="/" className="group flex items-center gap-3" aria-label="Rio Aji Febrian — beranda">
              <span className="mono grid size-9 place-items-center border border-line-2 text-[0.7rem] font-medium tracking-[0.06em] transition-colors group-hover:border-acid group-hover:text-acid">
                RAF
              </span>
              <span className="hidden flex-col leading-tight sm:flex">
                <span className="text-sm font-semibold tracking-[-0.01em]">Rio Aji Febrian</span>
                <span className="mono text-[0.625rem] uppercase tracking-[0.12em] text-fg-3">Software Developer</span>
              </span>
            </Link>

            <ul className="ml-auto hidden items-center lg:flex" onMouseLeave={() => setHovered(null)}>
              {LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onMouseEnter={() => setHovered(link.href)}
                      onFocus={() => setHovered(link.href)}
                      onBlur={() => setHovered(null)}
                      className={cn(
                        "group relative flex min-h-11 items-center gap-1.5 px-3 text-sm transition-colors",
                        active ? "text-fg" : "text-fg-2 hover:text-fg",
                      )}
                    >
                      <span className={cn("mono text-[0.625rem]", active ? "text-acid" : "text-fg-3")}>{link.no}</span>
                      <RollText>{link.label}</RollText>
                      {indicator === link.href && (
                        <motion.span
                          layoutId="nav-indicator"
                          className={cn("absolute inset-x-3 bottom-2 h-px", active ? "bg-acid" : "bg-fg-2")}
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="ml-auto flex items-center gap-3 lg:ml-4">
              <LocalTime className="hidden text-[0.6875rem] xl:inline-flex" />
              <span className="hidden md:inline-flex">
                <SearchButton />
              </span>
              <span className="hidden lg:inline-flex">
                <MagneticCTA reduce={reduce} />
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                className="relative grid size-11 place-items-center border border-line-2 lg:hidden"
              >
                <span
                  className={cn(
                    "absolute h-px w-5 bg-fg transition-transform duration-300",
                    menuOpen ? "rotate-45" : "-translate-y-[4px]",
                  )}
                />
                <span
                  className={cn(
                    "absolute h-px w-5 bg-fg transition-transform duration-300",
                    menuOpen ? "-rotate-45" : "translate-y-[4px]",
                  )}
                />
              </button>
            </div>
          </div>
          <motion.span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-[-1px] h-px origin-left bg-acid"
            style={{ scaleX: progress }}
          />
        </nav>
      </motion.header>
    </>
  );
}
