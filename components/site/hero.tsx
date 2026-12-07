"use client"

import { useCallback, useRef, useState } from "react"
import { ArrowDownIcon, ArrowUpRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { MENU, SITE, formatPrice } from "@/lib/menu-data"
import type { MeatType, WrapType } from "@/components/doner/colors"
import { DonerStage } from "@/components/doner/stage/doner-stage"

const COMBOS: { meat: MeatType; wrap: WrapType }[] = [
  { meat: "tavuk", wrap: "lavas" },
  { meat: "et", wrap: "ekmek" },
  { meat: "et", wrap: "lavas" },
  { meat: "tavuk", wrap: "ekmek" },
]

const ALL_ITEMS = MENU.flatMap((c) => c.items)
const productFor = (meat: MeatType, wrap: WrapType) =>
  ALL_ITEMS.find((i) => i.meat === meat && i.hero === wrap)

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full border border-fg/10 bg-fg/5 p-1">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-ember focus-visible:outline-none",
              active ? "bg-fg text-bg shadow" : "text-fg/65 hover:text-fg"
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function Hero() {
  const [combo, setCombo] = useState(COMBOS[0])
  const step = useRef(0)
  const userPicked = useRef(false)

  // Kullanıcı seçim yapmadıkça her döngüde bir sonraki ürüne geç
  const handleCycle = useCallback(() => {
    if (userPicked.current) return
    step.current = (step.current + 1) % COMBOS.length
    setCombo(COMBOS[step.current])
  }, [])

  const pick = (next: Partial<typeof combo>) => {
    userPicked.current = true
    setCombo((c) => ({ ...c, ...next }))
  }

  const product = productFor(combo.meat, combo.wrap)

  return (
    <section className="grain relative isolate overflow-hidden bg-bg text-fg">
      {/* Köz ışığı */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_70%_45%,rgba(255,107,31,0.22),transparent_70%),radial-gradient(40%_40%_at_15%_90%,rgba(255,107,31,0.08),transparent_70%)]"
      />

      <div className="mx-auto grid min-h-svh max-w-7xl items-center gap-8 px-5 pt-28 pb-16 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-6 lg:pt-24 lg:pb-10">
        <div className="flex flex-col gap-7 max-lg:contents max-lg:text-center">
          <p className="inline-flex items-center gap-2.5 justify-self-center text-xs max-lg:order-1 font-semibold tracking-[0.22em] text-fg/60 uppercase">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ember opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-ember" />
            </span>
            Ocaktan taze · Kesim anında
          </p>

          <h1 className="max-lg:order-2 font-heading text-5xl leading-[1.02] font-bold tracking-[-0.035em] text-balance sm:text-6xl xl:text-7xl">
            Ustanın bıçağından,{" "}
            <em>sıcacık lavaşına.</em>
          </h1>

          <p className="max-w-lg text-lg leading-relaxed text-fg/70 max-lg:order-4 max-lg:mx-auto">
            Tavuk ya da et; döneriniz siparişinizle birlikte ocaktan kesilir,
            ister ince lavaşa sarılır, ister çıtır ekmeğin arasına doldurulur.
          </p>

          <div className="flex flex-wrap items-center gap-3 max-lg:order-5 max-lg:justify-center">
            <a
              href={SITE.orderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex h-13 items-center gap-2 rounded-full bg-ember px-7 text-base font-semibold text-coal shadow-[0_10px_40px_-10px_rgba(255,107,31,0.8)] transition-all hover:-translate-y-0.5 hover:bg-[#ff7d39] focus-visible:ring-2 focus-visible:ring-fg focus-visible:outline-none"
            >
              Yemeksepeti&apos;nden Sipariş Ver
              <ArrowUpRightIcon className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href="#menu"
              className="inline-flex h-13 items-center gap-2 rounded-full border border-fg/15 px-7 text-base font-medium text-fg transition-colors hover:bg-fg/5 focus-visible:ring-2 focus-visible:ring-ember focus-visible:outline-none"
            >
              Menüyü İncele
            </a>
          </div>

          {/* Canlı seçim */}
          <div className="mt-2 flex w-full max-w-lg flex-col gap-4 max-lg:order-6 max-lg:mx-auto rounded-3xl border border-fg/10 bg-fg/[0.03] p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-3 max-sm:flex-col">
              <span className="text-sm text-fg/60">Ustaya ne kessin?</span>
              <div className="flex flex-wrap gap-2 max-sm:justify-center">
                <Segmented
                  label="Döner türü"
                  value={combo.meat}
                  onChange={(meat) => pick({ meat })}
                  options={[
                    { value: "tavuk", label: "Tavuk" },
                    { value: "et", label: "Et" },
                  ]}
                />
                <Segmented
                  label="Servis"
                  value={combo.wrap}
                  onChange={(wrap) => pick({ wrap })}
                  options={[
                    { value: "lavas", label: "Lavaş" },
                    { value: "ekmek", label: "Ekmek" },
                  ]}
                />
              </div>
            </div>
            {product && (
              <div
                key={product.id}
                aria-live="polite"
                className="flex items-baseline justify-between gap-4 border-t border-fg/10 pt-4 text-left animate-in fade-in duration-500"
              >
                <div>
                  <p className="font-heading text-xl font-semibold">{product.name}</p>
                  <p className="text-sm text-fg/55">{product.description}</p>
                </div>
                <p className="shrink-0 font-heading text-2xl font-semibold text-flame">
                  {formatPrice(product.price)}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[620px] max-lg:order-3">
          <DonerStage meat={combo.meat} wrap={combo.wrap} onCycle={handleCycle} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-bg to-transparent" />
        </div>
      </div>

      <a
        href="#ustalik"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-xs tracking-[0.2em] text-fg/40 uppercase transition-colors hover:text-fg lg:flex"
      >
        <ArrowDownIcon className="size-4 animate-bounce motion-reduce:animate-none" />
        Kaydır
      </a>
    </section>
  )
}
