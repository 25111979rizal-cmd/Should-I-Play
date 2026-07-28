"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/rankings", label: "Rankings" },
  { href: "/upcoming", label: "Upcoming" },
  { href: "/compare", label: "Compare" },
];

const mobileExtraItems = [
  { href: "/benchmarks", label: "FPS Benchmarks" },
  { href: "/mobile", label: "Mobile Games" },
];

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [wishCount, setWishCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const hasSeenIntro = sessionStorage.getItem("sip-intro-seen") === "1";
    const timer = window.setTimeout(() => {
      if (!hasSeenIntro) sessionStorage.setItem("sip-intro-seen", "1");
      setLoading(false);
    }, hasSeenIntro ? 0 : 380);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const refreshWishlist = () => {
      try {
        const stored = JSON.parse(localStorage.getItem("sip-wishlist") || "[]") as string[];
        setWishCount(stored.length);
      } catch {
        setWishCount(0);
      }
    };
    refreshWishlist();
    window.addEventListener("sip-wishlist-change", refreshWishlist);
    return () => window.removeEventListener("sip-wishlist-change", refreshWishlist);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let mouseX = -100;
    let mouseY = -100;
    let raf = 0;
    const paint = () => {
      document.documentElement.style.setProperty("--mouse-x", `${mouseX}px`);
      document.documentElement.style.setProperty("--mouse-y", `${mouseY}px`);
      raf = 0;
    };
    const move = (event: MouseEvent) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => {
      window.removeEventListener("mousemove", move);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className={`loader ${loading ? "is-loading" : "is-done"}`} aria-hidden={!loading}>
        <div className="loader-inner">
          <div className="brand-mark brand-mark-large">S?</div>
          <p>Reading your playstyle</p>
          <div className="loader-track">
            <span />
          </div>
          <strong>READY</strong>
        </div>
      </div>

      <div className="ambient-orb ambient-one" />
      <div className="ambient-orb ambient-two" />

      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="site-nav glass">
          <Link className="brand" href="/" aria-label="Should I Play home">
            <span className="brand-mark">S?</span>
            <span className="brand-copy">
              Should I Play?
              <small>AI game matchmaker</small>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname === item.href ? "active" : ""}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <Link href="/discover?view=wishlist" className="wishlist-link" aria-label={`${wishCount} game di wishlist`}>
              <span className="nav-icon">♡</span>
              <span>{wishCount}</span>
            </Link>
            <Link href="/discover?focus=search" className="search-pill">
              <span>Search</span>
              <kbd>⌘ K</kbd>
            </Link>
            <button
              className={`menu-toggle ${menuOpen ? "active" : ""}`}
              onClick={() => setMenuOpen((value) => !value)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        <div className={`mobile-menu glass ${menuOpen ? "open" : ""}`}>
          {navItems.map((item, index) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              <span>0{index + 1}</span>
              {item.label}
            </Link>
          ))}
          {mobileExtraItems.map((item, index) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              <span>0{navItems.length + index + 1}</span>
              {item.label}
            </Link>
          ))}
          <Link href="/discover?view=wishlist" onClick={() => setMenuOpen(false)}>
            <span>0{navItems.length + mobileExtraItems.length + 1}</span>
            Wishlist ({wishCount})
          </Link>
        </div>
      </header>

      <div className="route-shell" key={pathname}>
        {children}
      </div>

      <footer className="site-footer">
        <div className="footer-orbit" aria-hidden="true">
          <span>PLAY</span>
        </div>
        <div className="footer-grid">
          <div>
            <Link className="brand footer-brand" href="/">
              <span className="brand-mark">S?</span>
              <span className="brand-copy">Should I Play?</span>
            </Link>
            <p>Lebih sedikit bingung. Lebih banyak main.</p>
          </div>
          <div className="footer-links">
            <span>Explore</span>
            <Link href="/discover">Game library</Link>
            <Link href="/compare">Compare games</Link>
            <Link href="/#match">AI recommendation</Link>
          </div>
          <div className="footer-links">
            <span>Intelligence</span>
            <Link href="/rankings">Tier List & GOTY</Link>
            <Link href="/upcoming">Release calendar</Link>
            <Link href="/benchmarks">FPS benchmarks</Link>
            <Link href="/mobile">Mobile performance</Link>
            <Link href="/admin">Local data studio</Link>
          </div>
          <div className="footer-links">
            <span>Platform</span>
            <a href="https://store.steampowered.com/" target="_blank" rel="noreferrer">Steam</a>
            <a href="https://store.epicgames.com/" target="_blank" rel="noreferrer">Epic Games</a>
            <a href="https://www.playstation.com/" target="_blank" rel="noreferrer">PlayStation</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Should I Play?</span>
          <span>Curated for curious players.</span>
        </div>
      </footer>
    </>
  );
}
