import { ArrowUpRightIcon, ClockIcon, MapPinIcon, PhoneIcon } from "lucide-react"
import { SITE } from "@/lib/menu-data"
import { BrandLogo } from "./brand-logo"

/* ------------------------------- Kayan şerit ------------------------------ */

const WORDS = ["Tavuk Döner", "Et Döner", "Mega Dürüm", "Ekmek Arası", "Çıtır Patates", "Ayran", "Acılı Şalgam"]

export function Marquee() {
  const row = [...WORDS, ...WORDS]
  return (
    <div className="relative overflow-hidden border-y border-coal/10 bg-ember py-4 text-coal" aria-hidden="true">
      <div className="marquee-track flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((w, i) => (
              <span key={`${k}-${i}`} className="flex items-center font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                <span className="px-6">{w}</span>
                <span className="text-lg">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------- Ustalık -------------------------------- */

const STEPS = [
  {
    title: "Hazırlık",
    text: "Et ve tavuk marine edilir, yaprak yaprak şişe dizilerek ters koni biçimini alır.",
  },
  {
    title: "Ocak",
    text: "Döner, ısıtıcının önünde ağır ağır döner; dış yüzü kızarırken içi sulu kalır.",
  },
  {
    title: "Kesim",
    text: "Usta, kızaran dış katmanı uzun döner bıçağıyla yukarıdan aşağı ince yapraklar halinde keser.",
  },
  {
    title: "Servis",
    text: "Küreğe toplanan döner sıcak sıcak lavaşa ya da ekmeğe konur, malzemesiyle hazırlanır.",
  },
]

export function CraftSection() {
  return (
    <section id="ustalik" className="scroll-mt-20 bg-bg py-24 text-fg sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:items-end">
          <div data-reveal>
            <p className="text-xs font-semibold tracking-[0.22em] text-flame uppercase">Ustalık</p>
            <h2 className="mt-4 font-heading text-4xl leading-tight font-bold tracking-tight sm:text-5xl">
              Bir dönerin <em>yolculuğu</em>
            </h2>
          </div>
          <p data-reveal className="max-w-xl text-lg leading-relaxed text-muted-foreground lg:justify-self-end">
            İyi döner acele etmez. Ocakta sabırla kızarır, ustanın elinde ince
            ince kesilir ve tam kıvamındayken size ulaşır.
          </p>
        </div>

        <ol className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} data-reveal className="group border-t border-fg/15 pt-6">
              <span className="inline-block font-heading text-5xl font-extrabold text-flame/90 tabular-nums transition-transform duration-300 group-hover:-translate-y-1">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 font-heading text-2xl font-semibold">{s.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* --------------------------- Sipariş & alt bilgi -------------------------- */

const tel = (p: string) => `tel:+90${p.replace(/\s/g, "").replace(/^0/, "")}`

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function OrderCta() {
  return (
    <section className="bg-bg-2 px-5 py-24 sm:px-8">
      <div
        data-reveal
        className="grain relative mx-auto flex max-w-7xl flex-col items-center gap-8 overflow-hidden rounded-[2.5rem] border border-white/10 bg-coal px-6 py-20 text-center text-cream"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_100%,rgba(255,107,31,0.35),transparent_70%)]" />
        <BrandLogo className="relative text-[26px] text-cream" />
        <h2 className="relative font-heading text-4xl leading-tight font-bold tracking-tight text-balance sm:text-6xl">
          Acıktınız mı? <br className="sm:hidden" />
          <em className="!text-ember">Ocak hazır.</em>
        </h2>
        <p className="relative max-w-md text-lg text-cream/70">
          Siparişinizi Yemeksepeti üzerinden verin, ustamız dönerinizi hemen kesmeye başlasın.
        </p>
        <div className="relative flex flex-wrap items-center justify-center gap-3">
          <a
            href={SITE.orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex h-14 items-center gap-2 rounded-full bg-ember px-8 text-lg font-semibold text-coal shadow-[0_10px_50px_-10px_rgba(255,107,31,0.9)] transition-all hover:-translate-y-0.5 hover:bg-[#ff7d39] focus-visible:ring-2 focus-visible:ring-cream focus-visible:outline-none"
          >
            Yemeksepeti&apos;nden Sipariş Ver
            <ArrowUpRightIcon className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <a
            href={tel(SITE.phones[0])}
            className="inline-flex h-14 items-center gap-2 rounded-full border border-white/15 px-7 text-lg font-medium text-cream transition-colors hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-ember focus-visible:outline-none"
          >
            <PhoneIcon className="size-5" />
            Telefonla Sipariş
          </a>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  return (
    <footer id="iletisim" className="scroll-mt-20 border-t border-white/10 bg-coal text-cream">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.2fr_0.8fr_1.4fr]">
        <div className="flex flex-col items-start gap-5">
          <BrandLogo className="text-[34px] text-cream" />
          <p className="max-w-xs text-cream/55">
            Ocaktan taze kesilen tavuk ve et döner; lavaşta ve ekmek arasında.
          </p>
          <a
            href={SITE.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-cream/80 transition-colors hover:border-ember/50 hover:text-ember"
          >
            <InstagramGlyph className="size-4" />
            {SITE.instagramHandle}
          </a>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-cream/40 uppercase">Keşfet</p>
          <ul className="mt-4 flex flex-col gap-2">
            {[
              ["#menu", "Menü"],
              ["#ustalik", "Ustalık"],
              ["#yorumlar", "Yorumlar"],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="text-cream/75 transition-colors hover:text-ember">{label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-cream/40 uppercase">İletişim</p>
          <ul className="mt-4 flex flex-col gap-3.5 text-cream/75">
            <li>
              <a
                href={SITE.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 transition-colors hover:text-ember"
              >
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-ember" />
                {SITE.address}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <PhoneIcon className="mt-0.5 size-4 shrink-0 text-ember" />
              <span className="flex flex-wrap gap-x-2">
                {SITE.phones.map((p, i) => (
                  <span key={p}>
                    <a href={tel(p)} className="transition-colors hover:text-ember">{p}</a>
                    {i < SITE.phones.length - 1 && <span className="text-cream/30"> · </span>}
                  </span>
                ))}
              </span>
            </li>
            <li className="flex items-start gap-3">
              <ClockIcon className="mt-0.5 size-4 shrink-0 text-ember" />
              {SITE.hours}
            </li>
            <li>
              <a
                href={SITE.orderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-ember hover:underline"
              >
                Yemeksepeti sayfamız
                <ArrowUpRightIcon className="size-4" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-sm text-cream/40">
        © {SITE.brandName} {SITE.branch}. Tüm hakları saklıdır.
      </div>
    </footer>
  )
}
