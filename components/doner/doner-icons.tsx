import type { SVGAttributes } from "react"
import { cn } from "@/lib/utils"
import { MEAT_COLORS, type MeatType } from "./colors"

type ThumbProps = { meat?: MeatType; className?: string }

/** Lavaşa sarılı dürüm, kâğıda sarılmış halde. */
export function DurumThumb({ meat = "tavuk", className }: ThumbProps) {
  const c = MEAT_COLORS[meat]

  return (
    <svg viewBox="0 0 100 100" className={cn("size-full", className)} aria-hidden="true">
      <g transform="rotate(-16 50 55)">
        {/* Lavaş */}
        <path d="M30 56 L30 28 Q50 21 70 28 L70 56 Z" fill="#f1d8a2" stroke="#d6ad6c" strokeWidth={1.2} />
        <ellipse cx={38} cy={40} rx={3} ry={1.8} fill="#c98f4a" opacity={0.55} />
        <ellipse cx={60} cy={46} rx={3.5} ry={2} fill="#c98f4a" opacity={0.55} />
        {/* Ağız kısmı ve içerik */}
        <ellipse cx={50} cy={27} rx={20} ry={7} fill="#f7e6bd" stroke="#d6ad6c" strokeWidth={1.2} />
        <ellipse cx={50} cy={26.5} rx={16} ry={5} fill={c.mid} />
        <path d="M38 25 q4 -9 9 -3" fill={c.slice} stroke={c.sliceDark} strokeWidth={0.8} />
        <path d="M49 24 q5 -10 10 -2" fill={c.light} stroke={c.sliceDark} strokeWidth={0.8} />
        <circle cx={44} cy={27} r={2.6} fill="#e2483a" />
        <circle cx={57} cy={28} r={2.4} fill="#e2483a" />
        <path d="M52 22 l-2 -6 M55 23 l3 -5" stroke="#4f8f2f" strokeWidth={1.6} strokeLinecap="round" />
        {/* Kâğıt */}
        <path d="M29 54 L71 54 L67 91 Q50 95 33 91 Z" fill="#fffaf0" stroke="#e5d8c1" strokeWidth={1.2} />
        <path d="M30.5 64 H69.5 M31.5 76 H68.5" className="stroke-primary" strokeWidth={3} />
      </g>
    </svg>
  )
}

/** Ekmek arası döner. */
export function EkmekThumb({ meat = "tavuk", className }: ThumbProps) {
  const c = MEAT_COLORS[meat]

  return (
    <svg viewBox="0 0 100 100" className={cn("size-full", className)} aria-hidden="true">
      <g transform="rotate(-8 50 55)">
        <path d="M12 62 Q14 78 50 80 Q86 78 88 62 Z" fill="#c57b37" stroke="#9c5a22" strokeWidth={1} />
        <ellipse cx={50} cy={62} rx={38} ry={3} fill="#f3dcaa" />
        <path
          d="M12 60 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 q4 -6 8 0 L88 62 L12 62 Z"
          fill="#7fb24a"
        />
        <path d="M13 57 Q50 42 87 57 Q50 62 13 57 Z" fill={c.mid} />
        <path d="M22 54 q6 -6 12 -1 M40 50 q6 -6 12 -1 M58 51 q6 -6 12 -1" stroke={c.light} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d="M30 56 a6 6 0 0 1 12 0 Z M62 56 a6 6 0 0 1 12 0 Z" fill="#e2483a" />
        <path d="M12 51 Q16 24 50 22 Q84 24 88 51 Q50 44 12 51 Z" fill="#d08840" stroke="#9c5a22" strokeWidth={1} />
        <path d="M24 38 Q36 28 50 27.5 Q66 28 76 38" stroke="#ecbb7a" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.7} />
        <path d="M30 42 l7 -8 M46 40 l7 -8 M62 41 l7 -8" stroke="#f0c486" strokeWidth={2} strokeLinecap="round" />
      </g>
    </svg>
  )
}

/** Porsiyon / İskender tabağı. */
export function PlateThumb({
  meat = "tavuk",
  sauce = false,
  className,
}: ThumbProps & { sauce?: boolean }) {
  const c = MEAT_COLORS[meat]

  return (
    <svg viewBox="0 0 100 100" className={cn("size-full", className)} aria-hidden="true">
      <ellipse cx={50} cy={64} rx={44} ry={20} fill="#fff" stroke="#e5d8c1" strokeWidth={1.4} />
      <ellipse cx={50} cy={63} rx={34} ry={14} fill="#f6efe2" />
      {sauce ? (
        <>
          <path d="M24 62 Q30 50 50 50 Q72 50 76 62 Q60 70 50 70 Q36 70 24 62 Z" fill="#c9412b" />
          <path d="M26 64 Q40 72 58 70 Q70 68 74 64" stroke="#fff6e6" strokeWidth={4} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <path d="M58 64 Q60 52 70 52 Q80 54 80 64 Q70 68 58 64 Z" fill="#fbf7ee" stroke="#e8dcc6" />
      )}
      <path d={sauce ? "M30 58 Q40 44 56 46 Q66 50 64 58 Q48 62 30 58 Z" : "M22 62 Q30 46 46 46 Q58 48 56 62 Q40 66 22 62 Z"} fill={c.mid} />
      <path d="M28 56 q6 -6 12 -1 M40 52 q6 -5 11 -1" stroke={c.light} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M62 58 q8 -10 16 -2" stroke="#5a9a2f" strokeWidth={3} fill="none" strokeLinecap="round" />
      <circle cx={70} cy={62} r={3} fill="#e2483a" />
    </svg>
  )
}

/** Logo: daire içinde döner ve şiş. */
export function DonerLogo(props: SVGAttributes<SVGElement>) {
  return (
    <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true" {...props}>
      <circle cx={16} cy={16} r={16} className="fill-primary" />
      <path d="M16 4.5 V27.5" className="stroke-primary-foreground" strokeWidth={1.4} strokeLinecap="round" />
      <path d="M9.5 9.5 Q16 8.2 22.5 9.5 L19.8 23 Q16 24 12.2 23 Z" className="fill-primary-foreground" />
      <path d="M10.4 13 Q16 14 21.6 13 M11 16.5 Q16 17.4 21 16.5 M11.6 20 Q16 20.8 20.4 20" className="stroke-primary" strokeWidth={1} fill="none" />
      <path d="M10 24.6 H22" className="stroke-primary-foreground" strokeWidth={1.4} strokeLinecap="round" />
    </svg>
  )
}
