"use client"

import type { ReactNode } from "react"
import { FlameIcon } from "lucide-react"
import HeroSection41 from "@/components/ui/shadcn-studio-hero-section-41"
import type {
  MenuData,
  NavigationSection,
} from "@/components/ui/shadcn-studio-hero-section-41"
import { HERO_ITEMS, SITE, formatPrice } from "@/lib/menu-data"
import { DonerScene } from "./doner-scene"
import { DonerLogo, DurumThumb, EkmekThumb } from "./doner-icons"

const navigationData: NavigationSection[] = [
  {
    title: "Menü",
    items: [
      { title: "Lavaş Dürüm", href: "#lavas" },
      { title: "Ekmek Arası", href: "#ekmek" },
      { title: "Porsiyon & Tabak", href: "#tabak" },
      { title: "Yan Ürünler", href: "#yan" },
      { title: "İçecekler", href: "#icecek" },
    ],
  },
  { title: "Lavaş", href: "#lavas" },
  { title: "Ekmek Arası", href: "#ekmek" },
  { title: "Hakkımızda", href: "#hakkimizda" },
  { title: "İletişim", href: "#iletisim" },
]

// Lavaş ve ekmek ürünlerini sırayla dizer: lavaş, ekmek, lavaş, ekmek...
const lavas = HERO_ITEMS.filter((i) => i.hero === "lavas")
const ekmek = HERO_ITEMS.filter((i) => i.hero === "ekmek")
const ordered = Array.from(
  { length: Math.max(lavas.length, ekmek.length) },
  (_, i) => [lavas[i], ekmek[i]]
)
  .flat()
  .filter((i): i is (typeof HERO_ITEMS)[number] => Boolean(i))

const menudata: (MenuData & {
  meat: (typeof HERO_ITEMS)[number]["meat"]
  wrap: (typeof HERO_ITEMS)[number]["hero"]
})[] = ordered.map((item, index) => ({
  id: index + 1,
  imgAlt: item.name,
  title: item.name,
  price: formatPrice(item.price),
  userComment: item.description,
  meat: item.meat,
  wrap: item.hero,
  thumbnail:
    item.hero === "lavas" ? (
      <DurumThumb meat={item.meat} />
    ) : (
      <EkmekThumb meat={item.meat} />
    ),
}))

export function DonerHero({ children }: { children?: ReactNode }) {
  return (
    <HeroSection41
      navigationData={navigationData}
      menudata={menudata}
      brandName={SITE.brandName}
      logo={<DonerLogo />}
      headerCtaLabel="Sipariş Ver"
      headerCtaHref={SITE.orderUrl}
      eyebrow={
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
          <FlameIcon className="size-4" />
          Ocaktan taze, kesim anında
        </span>
      }
      heading={
        <>
          Ustanın bıçağından,{" "}
          <span className="text-primary">sıcacık lavaşına</span>
        </>
      }
      description="Tavuk ya da et; ustamız dönerinizi siparişinizle birlikte keser, ister ince lavaşa sarar, ister çıtır ekmeğin arasına doldurur."
      primaryCtaLabel="Sipariş Ver"
      primaryCtaHref={SITE.orderUrl}
      secondaryCtaLabel="Menüyü Gör"
      secondaryCtaHref="#menu"
      autoplayDelay={4800}
      heroVisual={(item) => {
        const active = menudata.find((m) => m.id === item.id) ?? menudata[0]
        return (
          <figure className="flex w-full flex-col items-center gap-3">
            <DonerScene meat={active.meat} wrap={active.wrap} />
            <figcaption
              key={active.id}
              className="animate-in fade-in slide-in-from-bottom-1 inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1.5 text-sm shadow-sm"
            >
              <span
                className={
                  active.meat === "tavuk"
                    ? "size-2.5 rounded-full bg-amber-400"
                    : "size-2.5 rounded-full bg-amber-800"
                }
              />
              <span className="font-medium">
                {active.meat === "tavuk" ? "Tavuk" : "Et"} döner
              </span>
              <span className="text-muted-foreground">
                → {active.wrap === "lavas" ? "lavaşa" : "ekmeğe"}
              </span>
            </figcaption>
          </figure>
        )
      }}
    >
      {children}
    </HeroSection41>
  )
}
