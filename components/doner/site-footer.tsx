import { ArrowRightIcon, ClockIcon, MapPinIcon, PhoneIcon } from "lucide-react"
import { SITE } from "@/lib/menu-data"
import { DonerLogo } from "./doner-icons"

export function AboutSection() {
  const steps = [
    {
      title: "Ocakta pişer",
      text: "Döner, ocağın karşısında ağır ağır döner; dışı kızarır, içi sulu kalır.",
    },
    {
      title: "Usta keser",
      text: "Siparişiniz gelince usta uzun bıçağıyla ince ince yaprak keser.",
    },
    {
      title: "Lavaşa ya da ekmeğe",
      text: "Kesilen döner doğrudan lavaşınıza ya da ekmeğinize düşer, sıcak sıcak gelir.",
    },
  ]

  return (
    <section id="hakkimizda" className="scroll-mt-20 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-wider text-primary uppercase">
            Hakkımızda
          </p>
          <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">
            Ocaktan elinize üç adımda
          </h2>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-2xl border bg-card p-6">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
                {i + 1}
              </span>
              <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function SiteFooter() {
  const details = [
    { icon: MapPinIcon, value: SITE.address },
    { icon: PhoneIcon, value: SITE.phones[0] },
    { icon: ClockIcon, value: SITE.hours },
  ].filter((d) => d.value)

  return (
    <footer id="iletisim" className="scroll-mt-20 bg-foreground text-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <DonerLogo />
            <span className="text-xl font-semibold">{SITE.brandName}</span>
          </div>
          <p className="max-w-md text-background/70">
            Acıktınız mı? Siparişinizi Yemeksepeti üzerinden verin, ustamız
            hemen kesmeye başlasın.
          </p>
          {details.length > 0 && (
            <ul className="flex flex-col gap-2 text-background/80">
              {details.map(({ icon: Icon, value }) => (
                <li key={value} className="flex items-center gap-2">
                  <Icon className="size-4 text-primary" />
                  {value}
                </li>
              ))}
            </ul>
          )}
        </div>
        <a
          href={SITE.orderUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 w-fit items-center gap-2 rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          Yemeksepeti&apos;nden sipariş ver
          <ArrowRightIcon className="size-4" />
        </a>
      </div>
      <div className="border-t border-background/10 py-5 text-center text-sm text-background/50">
        © {SITE.brandName}. Tüm hakları saklıdır.
      </div>
    </footer>
  )
}
