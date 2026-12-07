"use client"

import { useEffect, useState } from "react"
import { MoonIcon, SunIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type Theme = "light" | "dark"

const readTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light"

/** Aydınlık / karanlık görünüm tuşu — geçiş tuştan yayılan bir daireyle olur. */
export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null)

  useEffect(() => {
    // İlk tema <head> içindeki betikle seçildi; burada sadece okunur
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(readTheme())
  }, [])

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark"
    const apply = () => {
      document.documentElement.classList.toggle("dark", next === "dark")
      try {
        localStorage.setItem("theme", next)
      } catch {}
      setTheme(next)
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!document.startViewTransition || reduce) {
      apply()
      return
    }

    const r = e.currentTarget.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const transition = document.startViewTransition(apply)
    transition.finished.catch(() => {})
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 550, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" }
      )
    }, () => {})
  }

  const label = theme === "light" ? "Karanlık görünüme geç" : "Aydınlık görünüme geç"

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        "relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-fg/15 text-fg transition-colors hover:bg-fg/5 focus-visible:ring-2 focus-visible:ring-ember focus-visible:outline-none",
        className
      )}
    >
      {/* İkonlar CSS ile değişir: ilk boyamada da doğru ikon görünür */}
      <MoonIcon className="size-[18px] transition-all duration-500 dark:scale-50 dark:-rotate-90 dark:opacity-0" />
      <SunIcon className="absolute size-[18px] scale-50 rotate-90 opacity-0 transition-all duration-500 dark:scale-100 dark:rotate-0 dark:opacity-100" />
    </button>
  )
}
