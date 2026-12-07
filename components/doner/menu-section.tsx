import { MENU, formatPrice } from "@/lib/menu-data"
import { MenuIcon } from "./menu-icon"

export function MenuSection() {
  return (
    <section id="menu" className="scroll-mt-20 border-t bg-secondary/40 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wider text-primary uppercase">
            Menü
          </p>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">
            Lavaşta mı, ekmekte mi?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Her sipariş ocaktan taze kesilir. Dürümlerimiz ince lavaşla, ekmek
            aralarımız günlük somunla hazırlanır.
          </p>
        </div>

        <nav
          aria-label="Menü kategorileri"
          className="sticky top-19 z-10 mx-auto mt-10 flex w-fit max-w-full gap-2 overflow-x-auto rounded-full border bg-background/90 p-1.5 shadow-sm backdrop-blur"
        >
          {MENU.map((category) => (
            <a
              key={category.id}
              href={`#${category.id}`}
              className="shrink-0 rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {category.title}
            </a>
          ))}
        </nav>

        <div className="mt-12 flex flex-col gap-16">
          {MENU.map((category) => (
            <div key={category.id} id={category.id} className="scroll-mt-36">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-2 border-b pb-3">
                <h3 className="text-2xl font-semibold">{category.title}</h3>
                <p className="text-muted-foreground">{category.subtitle}</p>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {category.items.map((item) => (
                  <li
                    key={item.id}
                    className="group flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                  >
                    <div className="flex size-20 shrink-0 items-center justify-center rounded-xl bg-primary/6 transition-transform group-hover:scale-105">
                      <MenuIcon item={item} />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-semibold leading-tight">
                          {item.name}
                        </h4>
                        <span className="shrink-0 font-semibold text-primary">
                          {formatPrice(item.price)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {item.description}
                      </p>
                      {item.badge && (
                        <span className="mt-1 w-fit rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
