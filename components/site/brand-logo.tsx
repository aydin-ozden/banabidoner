import { cn } from "@/lib/utils"

/**
 * Bana Bi Döner Düzce logosu — örnek logodan kodla çizildi.
 * Boyut `font-size` ile ayarlanır (ör. `text-[18px]`); "Döner" yazısı
 * `currentColor` kullanır, böylece aydınlık/karanlık temaya uyar.
 */
export function BrandLogo({
  className,
  tagline = true,
}: {
  className?: string
  /** Alttaki "Düzce" fırça darbesi */
  tagline?: boolean
}) {
  return (
    <span
      role="img"
      aria-label="Bana Bi Döner Düzce"
      className={cn(
        "inline-flex flex-col items-stretch font-logo leading-[0.9] font-extrabold tracking-[-0.03em] select-none",
        className
      )}
    >
      <span aria-hidden="true" className="flex items-center gap-[0.1em]">
        <span className="text-brand">Bana</span>
        <span className="relative inline-grid h-[0.98em] place-items-center rounded-[0.2em] rounded-bl-[0.04em] bg-brand px-[0.13em] text-[0.86em] leading-none text-white shadow-[0_0.06em_0_rgba(0,0,0,0.18)]">
          Bi
        </span>
      </span>
      <span aria-hidden="true">Döner</span>
      {tagline && (
        <span
          aria-hidden="true"
          className="brand-brush mx-[0.1em] mt-[0.12em] py-[0.12em] text-center text-[0.36em] leading-none font-bold tracking-normal text-white"
        >
          Düzce
        </span>
      )}
    </span>
  )
}
