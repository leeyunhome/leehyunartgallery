"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_LINKS = [
  { href: "/", label: "홈" },
  { href: "/gallery", label: "갤러리" },
  { href: "/contact", label: "연락하기" },
];

export default function Navigation() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-gallery-border bg-gallery-bg/90 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="text-lg font-semibold tracking-widest text-gallery-text hover:text-gallery-gold transition-colors"
        >
          LEEHYUNART
        </Link>

        {/* Desktop */}
        <ul className="hidden gap-8 md:flex">
          {NAV_LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={`text-sm tracking-wider transition-colors ${
                  pathname === href
                    ? "text-gallery-gold"
                    : "text-gallery-muted hover:text-gallery-text"
                }`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile hamburger */}
        <button
          className="flex flex-col gap-1.5 p-1 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="메뉴"
        >
          <span
            className={`block h-px w-6 bg-gallery-text transition-transform ${menuOpen ? "translate-y-2.5 rotate-45" : ""}`}
          />
          <span
            className={`block h-px w-6 bg-gallery-text transition-opacity ${menuOpen ? "opacity-0" : ""}`}
          />
          <span
            className={`block h-px w-6 bg-gallery-text transition-transform ${menuOpen ? "-translate-y-2.5 -rotate-45" : ""}`}
          />
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-gallery-border bg-gallery-surface md:hidden">
          <ul className="flex flex-col px-6 py-4 gap-4">
            {NAV_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`block text-sm tracking-wider transition-colors ${
                    pathname === href
                      ? "text-gallery-gold"
                      : "text-gallery-muted hover:text-gallery-text"
                  }`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
