import type { CSSProperties } from "react"
import { ArrowUpRightIcon, StarIcon } from "lucide-react"
import { SITE } from "@/lib/menu-data"

/* -------------------------------------------------------------------------- */
/*  Yorumlar — Yemeksepeti'ndeki gerçek müşteri değerlendirmelerinden seçildi. */
/*  Metinler aynen alındı; yalnızca bariz yazım hataları düzeltildi.           */
/* -------------------------------------------------------------------------- */

const RATING = { score: 4.3, count: "100+", source: "Yemeksepeti" }

type Review = { text: string; who: string; item?: string }

const REVIEWS: Review[] = [
  {
    text: "Düzce'de yediğim en iyi döner. Çok sıcak geldi, dışı çıtır içi sulu; böylesini Hatay'da yiyemezsiniz.",
    who: "i",
  },
  {
    text: "Her yediğimde Hatay'a ışınlanıp geliyorum, daha iyi bi dürüm hiçbir yerde yemedim. Daimi müşteriyim.",
    who: "l",
    item: "Menü 1",
  },
  {
    text: "Paket içeriği dolu doluydu, ücreti hak eden bir hizmet oldu. Lezzeti ve dürümün görünüşü de göz doyurdu.",
    who: "n",
    item: "Menü 8",
  },
  {
    text: "Hatay'ı aratmayan döner. İbrahim ustamın ellerine sağlık, çok lezzetliydi.",
    who: "s",
    item: "Mega Tavuk Dürüm",
  },
  {
    text: "Hem lezzetli yapıyorlar, hem notlar dikkate alınıyor hem de çok hızlı teslimat. Bir insan daha ne ister ki?",
    who: "a",
    item: "Menü 5",
  },
  {
    text: "Patatesin baharatı mükemmeldi. Dönerde aynı şekilde: dışı çıtır, içi sulu.",
    who: "r",
    item: "Menü 8",
  },
  {
    text: "Hayatımda yediğim en güzel döner.",
    who: "u",
    item: "Menü 1",
  },
  {
    text: "Uzun zamandır yediğim en iyi dönerlerden biri. Kütüphanedeydim, ders bölünmesin diye kurye geldiğinde aradı. Çok anlayışlı bir işletme.",
    who: "k",
  },
  {
    text: "Eskisi gibi bol soslu, ekmeği de çıtır yapıp getirdiler. Bayıldım.",
    who: "ş",
  },
  {
    text: "Kalitesi muhteşem, gerçek bi döner lezzeti.",
    who: "m",
  },
  {
    text: "Bu soğuk havada bile yemek sıcacık ve hızlı geldi. Yemek de 10 numaraydı.",
    who: "k",
    item: "Mega Tavuk Dürüm",
  },
  {
    text: "Fazlasıyla doyurucu ve güzel bi menü.",
    who: "u",
    item: "Menü 8",
  },
]

const ROWS = [REVIEWS.filter((_, i) => i % 2 === 0), REVIEWS.filter((_, i) => i % 2 === 1)]
const TILT = [-1.4, 0.9, -0.5, 1.3, -0.9, 0.4]

/** Kısmi dolu yıldızlar (ör. 4,3) */
function Stars({ value, className }: { value: number; className?: string }) {
  const row = (filled: boolean) => (
    <div className="flex w-max gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon
          key={i}
          className={className}
          strokeWidth={1.5}
          fill={filled ? "currentColor" : "none"}
        />
      ))}
    </div>
  )
  return (
    <div className="relative inline-flex w-fit self-start" role="img" aria-label={`5 üzerinden ${String(value).replace(".", ",")} yıldız`}>
      <div className="text-fg/20">{row(false)}</div>
      <div className="absolute inset-y-0 left-0 overflow-hidden text-ember" style={{ width: `${(value / 5) * 100}%` }}>
        {row(true)}
      </div>
    </div>
  )
}

/** Dürüm kâğıdına basılmış fiş gibi bir yorum kartı */
function ReviewCard({ review, tilt }: { review: Review; tilt: number }) {
  return (
    <figure
      className="relative flex w-[18.5rem] shrink-0 flex-col overflow-hidden rounded-2xl bg-paper text-coal shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)] ring-1 ring-black/5 transition-transform duration-300 hover:!rotate-0 hover:-translate-y-1 sm:w-[22rem]"
      style={{ rotate: `${tilt}deg` } as CSSProperties}
    >
      {/* Dürüm kâğıdının kırmızı çizgileri */}
      <div
        aria-hidden="true"
        className="h-2.5 bg-[repeating-linear-gradient(-45deg,var(--color-ember)_0_9px,transparent_9px_18px)]"
      />
      <div className="flex flex-1 flex-col px-6 pt-5 pb-6 sm:px-7">
        <span aria-hidden="true" className="font-heading text-5xl leading-none text-ember">
          “
        </span>
        <blockquote className="-mt-3 flex-1 font-heading text-lg leading-snug font-medium text-pretty sm:text-xl">
          {review.text}
        </blockquote>
        <figcaption className="mt-6 flex items-center gap-3 border-t border-dashed border-coal/20 pt-4">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-coal font-heading text-base text-ember uppercase"
          >
            {review.who}
          </span>
          <span className="flex min-w-0 flex-col text-sm leading-tight">
            <span className="font-semibold">
              <span className="sr-only">Yemeksepeti müşterisi</span>
              <span aria-hidden="true">•••{review.who}</span>
            </span>
            <span className="truncate text-coal/55">
              {review.item ? `${review.item} söyledi` : "Sipariş vermiş müşteri"}
            </span>
          </span>
        </figcaption>
      </div>
    </figure>
  )
}

export function ReviewsSection() {
  return (
    <section id="yorumlar" className="grain relative scroll-mt-20 overflow-hidden bg-bg-2 py-24 text-fg sm:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,rgba(255,107,31,0.14),transparent_70%)]" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div data-reveal>
          <p className="text-xs font-semibold tracking-[0.22em] text-flame uppercase">Müdavimler ne diyor?</p>
          <h2 className="mt-4 font-heading text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
            Bir yiyen, <em>bir daha</em> söylüyor.
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-fg/65">
            Biz dönerimizi kestik, onlar yorumlarını yazdı. Bu sözler, Yemeksepeti&apos;nde bizden
            sipariş vermiş müşterilerimize ait.
          </p>
        </div>

        <div data-reveal className="flex flex-col gap-4 rounded-[2rem] border border-line bg-gradient-to-b from-fg/[0.06] to-fg/[0.01] p-7 sm:p-8 lg:justify-self-end">
          <div className="flex items-end gap-4">
            <p className="font-heading text-7xl leading-none font-bold tracking-tight">
              {String(RATING.score).replace(".", ",")}
              <span className="text-2xl font-medium text-fg/40"> / 5</span>
            </p>
            <span className="mb-2 rounded-full border border-flame/40 bg-flame/10 px-3 py-1 text-xs font-semibold tracking-wide text-flame">
              Süper Restoran
            </span>
          </div>
          <Stars value={RATING.score} className="size-6" />
          <p className="text-sm text-fg/55">
            {RATING.source}&apos;nde {RATING.count} değerlendirme
          </p>
          <a
            href={SITE.orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-fg/85 transition-colors hover:text-flame"
          >
            Tüm yorumları oku
            <ArrowUpRightIcon className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* İki sıra, ters yönlerde kayan yorum fişleri */}
      <div className="reviews-marquee relative mt-16 flex flex-col gap-8 sm:mt-20">
        {ROWS.map((row, r) => (
          <div key={r} className="overflow-hidden py-4">
            <div className="reviews-track flex w-max" data-reverse={r === 1 ? "" : undefined}>
              {[0, 1].map((copy) => (
                <ul
                  key={copy}
                  className={copy === 1 ? "reviews-dup flex shrink-0 gap-6 pr-6" : "flex shrink-0 gap-6 pr-6"}
                  aria-hidden={copy === 1 ? true : undefined}
                  aria-label={copy === 0 ? "Müşteri yorumları" : undefined}
                >
                  {row.map((rev, i) => (
                    <li key={i} className="flex">
                      <ReviewCard review={rev} tilt={TILT[(i + r * 3) % TILT.length]} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
