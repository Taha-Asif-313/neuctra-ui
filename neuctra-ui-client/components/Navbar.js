"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Moon, Sun, X, ExternalLink, ArrowRight } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light theme" : "Dark theme"}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-secondary transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
    </button>
  );

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Docs", href: "/docs" },
    { label: "AI Assistant", href: "/docs/ai-assistant" },
    { label: "Local MCP", href: "/docs/mcp" },
    { label: "Remote MCP", href: "/docs/mcp-http" },
    { label: "CLI", href: "/docs/cli" },
    { label: "Blog", href: "/blog" },
    { label: "About", href: "/about" },
  ];

  // Handle scroll background
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 rounded-b-lg left-1/2 -translate-x-1/2 w-full z-50 transition-colors duration-300 ${
        isOpen || isScrolled ? "bg-background/85 backdrop-blur-md border-border" : "bg-transparent border-transparent"
      } text-foreground border-b`}
    >
      <div className="max-w-6xl mx-auto flex items-center justify-between lg:px-0 md:px-8 px-4 py-3 lg:py-3">
        {/* Logo */}
        <Link className="flex items-center gap-2 cursor-pointer" href="/">
          <img src="/logo.png" className="w-10 h-10 invert hue-rotate-180 dark:invert-0 dark:hue-rotate-0" alt="logo" />
          <h2 className="text-base font-bold tracking-tight">
            Neuctra <span className="text-primary">UI</span>
          </h2>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden xl:flex items-center gap-4">
          {navLinks.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              className="hover:text-primary text-xs 2xl:text-sm transition whitespace-nowrap"
            >
              {label}
            </Link>
          ))}

          <button
            onClick={() => router.push("/docs")}
            className="flex items-center gap-2 px-4 py-1.5 rounded text-sm bg-primary text-primary-foreground hover:bg-primary/80 font-semibold transition duration-300"
          >
            Get started <ArrowRight size={18} />
          </button>
          {themeButton}
        </div>

        {/* Mobile Toggle */}
        <div className="flex items-center gap-3 xl:hidden">
        {themeButton}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-2xl focus:outline-none"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
        </div>
      </div>

      {/* Mobile Drawer Nav */}
      <div
        id="mobile-navigation"
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`xl:hidden overflow-hidden transition-all duration-300 ${
          isOpen ? "max-h-[560px] pb-4" : "max-h-0"
        }`}
      >
        <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2 px-4 sm:px-6">
          {navLinks.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setIsOpen(false)}
              className="rounded-lg border border-border px-3 py-3 text-center text-sm transition hover:border-primary/40 hover:text-primary"
            >
              {label}
            </Link>
          ))}
          <button
            onClick={() => {
              setIsOpen(false);
              router.push("/docs");
            }}
            className="col-span-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/80"
          >
            Get started <ExternalLink size={14} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
