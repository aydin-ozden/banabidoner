"use client"

import { useEffect, useState } from "react"
import { ArrowUpRightIcon, MenuIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { SITE } from "@/lib/menu-data"
import { BrandLogo } from "./brand-logo"
import { ThemeToggle } from "./theme-toggle"

const LINKS = [
  { href: "#menu", label: "Menü" },
  { href: "#ustalik", label: "Ustalık" },
  { href: "#yorumlar", label: "Yorumlar" },
  { href: "#iletisim", label: "İletişim" },
]

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 text-fg transition-all duration-500",
        scrolled || open
          ? "border-b border-line bg-bg/85 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.5)] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <a
          href="#"
          className="flex items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ember"
        >
          <BrandLogo tagline={false} className="text-[21px] sm:text-[24px]" />
        </a>

        <nav aria-label="Ana menü" className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-fg/70 transition-colors hover:bg-fg/5 hover:text-fg focus-visible:ring-2 focus-visible:ring-ember focus-visible:outline-none"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={SITE.orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-10 items-center gap-1.5 rounded-full bg-ember px-5 text-sm font-semibold text-coal transition-transform hover:-translate-y-px hover:bg-[#ff7d39] focus-visible:ring-2 focus-visible:ring-fg focus-visible:outline-none sm:inline-flex"
          >
            Sipariş Ver
            <ArrowUpRightIcon className="size-4" />
          </a>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobil-menu"
            className="inline-flex size-10 items-center justify-center rounded-full border border-fg/15 md:hidden"
          >
            {open ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
            <span className="sr-only">Menüyü {open ? "kapat" : "aç"}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobil-menu" aria-label="Mobil menü" className="border-t border-line px-5 pb-6 md:hidden">
          <ul className="flex flex-col py-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block border-b border-fg/5 py-4 font-heading text-2xl font-semibold"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={SITE.orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full bg-ember font-semibold text-coal"
          >
            Yemeksepeti&apos;nden Sipariş Ver
            <ArrowUpRightIcon className="size-4" />
          </a>
        </nav>
      )}
    </header>
  )
}
