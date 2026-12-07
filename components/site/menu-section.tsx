"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { MENU, formatPrice } from "@/lib/menu-data"
import { MenuIcon } from "@/components/doner/menu-icon"

export function MenuSection() {
  const [active, setActive] = useState(MENU[0].id)
  const category = MENU.find((c) => c.id === active) ?? MENU[0]

  // "Menüde gör" bağlantıları ilgili sekmeyi açar
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-menu-tab]")
      if (el?.dataset.menuTab) setActive(el.dataset.menuTab)
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [])

  return (
    <section id="menu" className="scroll-mt-20 bg-bg py-24 text-fg sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div data-reveal className="flex flex-col items-center text-center">
          <p className="text-xs font-semibold tracking-[0.22em] text-flame uppercase">Menü</p>
          <h2 className="mt-4 font-heading text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
            Ocaktan <em>tabağınıza</em>
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Menü kategorileri"
          className="mx-auto mt-12 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-fg/10 bg-bg-2 p-1.5"
        >
          {MENU.map((c) => (
            <button
              key={c.id}
              role="tab"
              id={`tab-${c.id}`}
              aria-selected={c.id === active}
              aria-controls={`panel-${c.id}`}
              onClick={() => setActive(c.id)}
              className={cn(
                "shrink-0 rounded-full px-5 py-2.5 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                c.id === active ? "bg-fg text-bg shadow" : "text-fg/60 hover:text-fg"
              )}
            >
              {c.title}
            </button>
          ))}
        </div>

        <div
          key={category.id}
          role="tabpanel"
          id={`panel-${category.id}`}
          aria-labelledby={`tab-${category.id}`}
          className="mt-14 animate-in fade-in slide-in-from-bottom-2 duration-500"
        >
          <p className="text-center text-lg text-muted-foreground">{category.subtitle}</p>
          <ul className="mt-10 grid gap-x-14 gap-y-2 md:grid-cols-2">
            {category.items.map((item) => (
              <li key={item.id} className="group flex gap-5 rounded-2xl p-4 transition-colors hover:bg-bg-2">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-bg-2 ring-1 ring-line transition-transform duration-300 group-hover:scale-105 group-hover:bg-bg">
                  <MenuIcon item={item} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-heading text-lg font-semibold sm:text-xl">{item.name}</h3>
                    <span aria-hidden="true" className="mb-1 flex-1 border-b border-dotted border-fg/25" />
                    <span className="shrink-0 font-heading text-xl font-semibold text-flame tabular-nums">{formatPrice(item.price)}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                  {item.badge && (
                    <span className="mt-2 inline-block rounded-full bg-flame/10 px-2.5 py-0.5 text-xs font-semibold text-flame">
                      {item.badge}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-12 text-center text-sm text-muted-foreground">
          Fiyatlar Yemeksepeti menümüzden alınmıştır; güncel fiyat ve kampanyalar için Yemeksepeti sayfamıza göz atın.
        </p>
      </div>
    </section>
  )
}
