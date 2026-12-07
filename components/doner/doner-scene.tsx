"use client"

import { useId } from "react"
import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"
import { MEAT_COLORS, type MeatType, type WrapType } from "./colors"

export type { MeatType, WrapType } from "./colors"

const SKIN = "#e2a97f"
const SKIN_DARK = "#b97c55"
const CRUST = "#c57b37"
const CRUMB = "#f3dcaa"
const LAVAS = "#f3dcaa"
const LAVAS_EDGE = "#d6ad6c"

/** Board top line: everything on the counter sits on this y. */
const B = 394

const CONE =
  "M118 50 Q180 40 242 50 Q258 54 254 70 L228 290 Q226 302 212 304 Q180 310 148 304 Q134 302 132 290 L106 70 Q102 54 118 50 Z"

/** A single shaved slice, drawn around the origin. */
const SLICE = "M-10 -2 Q0 -8 10 -2 Q8 3 0 4.5 Q-8 3 -10 -2 Z"

/**
 * Slices fall while the knife travels down. Each one starts where the blade
 * touches the meat at that moment and lands in the lavaş / ekmek.
 */
const FALLING = [0, 1, 2, 3].map((i) => {
  const delay = i * 0.17
  const p = Math.min(1, delay / 0.8)
  const sx = 238 - 12 * p
  const sy = 150 + 92 * p
  const ex = 284 + i * 10
  const ey = B - 40 + (i % 2) * 6
  return {
    delay,
    sx,
    sy,
    mx: sx + 30,
    my: sy + (ey - sy) * 0.3,
    ex,
    ey,
    r: [140, -110, 210, -160][i],
  }
})

/** Shavings that make up the pile in the wrap. */
const PILE = [
  { x: 262, y: -18, r: -12 },
  { x: 284, y: -26, r: 8 },
  { x: 308, y: -30, r: -6 },
  { x: 332, y: -22, r: 14 },
  { x: 274, y: -34, r: 20 },
  { x: 298, y: -40, r: -18 },
  { x: 322, y: -36, r: 4 },
  { x: 250, y: -10, r: 6 },
  { x: 348, y: -12, r: -10 },
]

const MeatPile = ({ meat, lift = 0 }: { meat: MeatType; lift?: number }) => {
  const c = MEAT_COLORS[meat]

  return (
    <g className="ds-pile" transform={`translate(0 ${-lift})`}>
      <path
        d={`M236 ${B - 6} Q248 ${B - 38} 300 ${B - 44} Q352 ${B - 38} 364 ${B - 6} Z`}
        fill={c.mid}
      />
      {PILE.map((s, i) => (
        <path
          key={i}
          d={SLICE}
          transform={`translate(${s.x} ${B + s.y}) rotate(${s.r}) scale(1.15)`}
          fill={i % 2 ? c.slice : c.light}
          stroke={c.sliceDark}
          strokeWidth={0.8}
        />
      ))}
      {/* Domates */}
      <circle cx={270} cy={B - 14} r={6} fill="#e2483a" />
      <circle cx={270} cy={B - 14} r={3.4} fill="#f27c6a" />
      <circle cx={340} cy={B - 18} r={6} fill="#e2483a" />
      <circle cx={340} cy={B - 18} r={3.4} fill="#f27c6a" />
      {/* Turşu */}
      <ellipse cx={312} cy={B - 14} rx={7} ry={3.2} fill="#8bb24a" />
      <ellipse cx={286} cy={B - 42} rx={5} ry={2.4} fill="#7aa13d" />
      {/* Soğan & maydanoz */}
      <path
        d={`M296 ${B - 22} q6 -6 12 0`}
        stroke="#f4e9f2"
        strokeWidth={2.2}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M322 ${B - 42} q5 -5 10 0`}
        stroke="#e6cfe3"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      {[
        [256, -24],
        [304, -48],
        [330, -30],
        [292, -12],
        [350, -26],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={B + y} r={2} fill="#4f8f2f" />
      ))}
    </g>
  )
}

const Lavas = ({ meat }: { meat: MeatType }) => (
  <g key="lavas" className="animate-in duration-500 fade-in zoom-in-95">
    {/* Arkaya kıvrılan lavaş */}
    <path
      d={`M222 ${B - 4} Q232 ${B - 50} 300 ${B - 56} Q368 ${B - 50} 378 ${B - 4} Z`}
      fill="#f6e3b8"
      stroke={LAVAS_EDGE}
      strokeWidth={1.2}
    />
    {[
      [258, -36, 5],
      [300, -48, 4],
      [340, -38, 6],
      [318, -28, 3],
      [276, -22, 3],
    ].map(([x, y, r], i) => (
      <ellipse
        key={i}
        cx={x}
        cy={B + y}
        rx={r}
        ry={r * 0.6}
        fill="#c98f4a"
        opacity={0.45}
      />
    ))}
    <MeatPile meat={meat} />
    {/* Öndeki lavaş kenarı */}
    <path
      d={`M210 ${B} Q300 ${B + 10} 390 ${B} Q395 ${B - 6} 388 ${B - 10} Q300 ${B - 1} 212 ${B - 10} Q205 ${B - 6} 210 ${B} Z`}
      fill={LAVAS}
      stroke={LAVAS_EDGE}
      strokeWidth={1.2}
    />
    {[
      [236, -3],
      [270, 1],
      [330, 1],
      [366, -3],
    ].map(([x, y], i) => (
      <ellipse
        key={i}
        cx={x}
        cy={B + y}
        rx={4}
        ry={1.8}
        fill="#c98f4a"
        opacity={0.5}
      />
    ))}
  </g>
)

const Ekmek = ({ meat }: { meat: MeatType }) => (
  <g key="ekmek" className="animate-in duration-500 fade-in zoom-in-95">
    {/* Üst yarım: arkada, menteşe gibi açılmış */}
    <g transform={`translate(4 -8) rotate(-4 300 ${B - 50})`}>
      <path
        d={`M220 ${B - 34} Q222 ${B - 86} 300 ${B - 90} Q378 ${B - 86} 382 ${B - 38} Q300 ${B - 50} 220 ${B - 34} Z`}
        fill={CRUST}
        stroke="#9c5a22"
        strokeWidth={1}
      />
      <path
        d={`M236 ${B - 58} Q262 ${B - 82} 300 ${B - 84} Q340 ${B - 82} 362 ${B - 62}`}
        stroke="#e3a35d"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
        opacity={0.6}
      />
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M${252 + i * 30} ${B - 58} l14 -16`}
          stroke="#ecbb7a"
          strokeWidth={3}
          strokeLinecap="round"
        />
      ))}
      <path
        d={`M220 ${B - 34} Q300 ${B - 50} 382 ${B - 38} Q300 ${B - 42} 220 ${B - 34} Z`}
        fill={CRUMB}
      />
    </g>
    {/* Alt yarım */}
    <path
      d={`M216 ${B - 14} Q300 ${B - 6} 384 ${B - 14} Q388 ${B} 372 ${B + 2} Q300 ${B + 6} 228 ${B + 2} Q212 ${B} 216 ${B - 14} Z`}
      fill={CRUST}
      stroke="#9c5a22"
      strokeWidth={1}
    />
    <ellipse cx={300} cy={B - 13} rx={82} ry={6} fill={CRUMB} />
    <MeatPile meat={meat} lift={10} />
  </g>
)

export function DonerScene({
  meat = "tavuk",
  wrap = "lavas",
  className,
  title,
}: {
  meat?: MeatType
  wrap?: WrapType
  className?: string
  /** Accessible description of the scene. */
  title?: string
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const id = (name: string) => `ds-${uid}-${name}`
  const c = MEAT_COLORS[meat]

  return (
    <svg
      viewBox="0 0 400 420"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={
        title ??
        `Döner ustası ${meat === "tavuk" ? "tavuk" : "et"} döneri bıçakla kesiyor, dilimler ${wrap === "lavas" ? "lavaşa" : "ekmeğe"} düşüyor`
      }
      className={cn("ds-scene h-auto w-full max-w-[440px]", className)}
    >
      <defs>
        <linearGradient id={id("meat")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={c.dark} />
          <stop offset="35%" stopColor={c.mid} />
          <stop offset="58%" stopColor={c.light} />
          <stop offset="100%" stopColor={c.dark} />
        </linearGradient>
        <linearGradient id={id("shade")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity={0.4} />
          <stop offset="28%" stopColor="#000" stopOpacity={0} />
          <stop offset="56%" stopColor="#fff" stopOpacity={0.14} />
          <stop offset="78%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.45} />
        </linearGradient>
        <linearGradient id={id("heat")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#ffd98a" />
          <stop offset="50%" stopColor="#ff7a1f" />
          <stop offset="100%" stopColor="#c2330f" />
        </linearGradient>
        <radialGradient id={id("glow")}>
          <stop offset="0%" stopColor="#ff8a2a" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#ff8a2a" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={id("steel")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#7d868e" />
          <stop offset="50%" stopColor="#dfe4e8" />
          <stop offset="100%" stopColor="#7d868e" />
        </linearGradient>
        <linearGradient id={id("blade")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#f7f9fa" />
          <stop offset="45%" stopColor="#bcc5cc" />
          <stop offset="100%" stopColor="#e6eaed" />
        </linearGradient>
        <clipPath id={id("cone")}>
          <path d={CONE} />
        </clipPath>
      </defs>

      {/* Arka plan dairesi */}
      <circle cx={210} cy={214} r={196} className="fill-primary/8" />

      {/* Ocak ışıltısı ve rezistanslar */}
      <ellipse
        className="ds-glow"
        cx={120}
        cy={172}
        rx={120}
        ry={160}
        fill={`url(#${id("glow")})`}
      />
      <rect x={36} y={34} width={44} height={276} rx={12} fill="#3a2620" />
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          className="ds-heat"
          style={{ animationDelay: `${i * 0.35}s` }}
          x={45}
          y={46 + i * 64}
          width={26}
          height={52}
          rx={8}
          fill={`url(#${id("heat")})`}
        />
      ))}

      {/* Şiş */}
      <rect
        x={177}
        y={8}
        width={6}
        height={334}
        rx={3}
        fill={`url(#${id("steel")})`}
      />
      <circle cx={180} cy={10} r={7} fill="#8d969e" />

      {/* Döner gövdesi */}
      <path d={CONE} fill={`url(#${id("meat")})`} />
      <g clipPath={`url(#${id("cone")})`}>
        {/* Katmanlar */}
        {Array.from({ length: 15 }, (_, i) => 66 + i * 16).map((y) => (
          <path
            key={y}
            d={`M98 ${y} Q180 ${y + 6} 262 ${y}`}
            stroke={c.dark}
            strokeOpacity={0.25}
            strokeWidth={1.6}
            fill="none"
          />
        ))}
        {/* Dönen yüzey dokusu */}
        <g className="ds-rotate">
          {Array.from({ length: 12 }, (_, k) => 60 + k * 40).map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <rect
                x={0}
                y={40}
                width={7}
                height={272}
                fill={c.light}
                opacity={0.22}
              />
              {[
                [14, 80, 7],
                [28, 118, 5],
                [8, 160, 6],
                [30, 204, 7],
                [16, 246, 5],
                [26, 284, 6],
                [6, 222, 3],
                [20, 140, 3],
              ].map(([cx, cy, rx], j) => (
                <ellipse
                  key={j}
                  cx={cx}
                  cy={cy}
                  rx={rx}
                  ry={2.4}
                  fill={j > 5 ? c.light : c.char}
                  opacity={j > 5 ? 0.6 : 0.5}
                />
              ))}
            </g>
          ))}
        </g>
        <rect x={100} y={40} width={160} height={272} fill={`url(#${id("shade")})`} />
      </g>

      {/* Üst tabla ve alt yağ tepsisi */}
      <ellipse cx={180} cy={47} rx={56} ry={7} fill="#c3cad0" stroke="#8d969e" />
      <ellipse cx={180} cy={318} rx={66} ry={11} fill="#8d969e" />
      <ellipse cx={180} cy={316} rx={58} ry={7.5} fill="#646c73" />
      <rect x={173} y={320} width={14} height={44} fill={`url(#${id("steel")})`} />
      <ellipse cx={180} cy={366} rx={42} ry={6} fill="#646c73" />

      {/* Damlayan yağ */}
      {[
        [158, 302, 0],
        [198, 304, 0.8],
        [176, 308, 1.5],
      ].map(([x, y, d], i) => (
        <circle
          key={i}
          className="ds-drip"
          style={{ animationDelay: `${d}s` }}
          cx={x}
          cy={y}
          r={2.6}
          fill={c.mid}
        />
      ))}

      {/* Tezgâh tahtası */}
      <rect x={202} y={B} width={196} height={20} rx={10} fill="#c58a52" />
      <rect x={202} y={B - 2} width={196} height={8} rx={4} fill="#dca56d" />

      {/* Lavaş ya da ekmek */}
      {wrap === "lavas" ? <Lavas key={`l-${meat}`} meat={meat} /> : <Ekmek key={`e-${meat}`} meat={meat} />}

      {/* Buhar */}
      {[278, 300, 322].map((x, i) => (
        <path
          key={x}
          className="ds-steam stroke-muted-foreground/40"
          style={{ animationDelay: `${i * 0.9}s` }}
          d={`M${x} ${B - 70} q-6 -9 0 -18 q6 -9 0 -18`}
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      ))}

      {/* Düşen dilimler */}
      {FALLING.map((s, i) => (
        <path
          key={i}
          className="ds-slice"
          d={SLICE}
          fill={c.slice}
          stroke={c.sliceDark}
          strokeWidth={0.8}
          style={
            {
              animationDelay: `${s.delay}s`,
              "--sx": `${s.sx}px`,
              "--sy": `${s.sy}px`,
              "--mx": `${s.mx}px`,
              "--my": `${s.my}px`,
              "--ex": `${s.ex}px`,
              "--ey": `${s.ey}px`,
              "--r": `${s.r}deg`,
            } as CSSProperties
          }
        />
      ))}

      {/* Ustanın kolu ve döner bıçağı */}
      <g className="ds-knife">
        {/* Kol */}
        <path
          d="M276 66 L352 112"
          stroke={SKIN}
          strokeWidth={24}
          strokeLinecap="round"
        />
        <path
          d="M358 116 L470 176"
          stroke="#e3d9c9"
          strokeWidth={50}
          strokeLinecap="round"
        />
        <path
          d="M358 116 L470 176"
          stroke="#fffdf8"
          strokeWidth={46}
          strokeLinecap="round"
        />
        <path
          d="M369 99 L349 135"
          className="stroke-primary"
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* Sap */}
        <rect x={246} y={32} width={20} height={64} rx={7} fill="#2b1d17" />
        {[44, 86].map((y) => (
          <circle key={y} cx={256} cy={y} r={2} fill="#c9cfd4" />
        ))}
        <rect x={243} y={94} width={26} height={8} rx={2} fill="#9aa3ab" />

        {/* Uzun döner bıçağı */}
        <path
          d="M247 102 L267 102 L265 192 Q260 212 243 218 Q239 160 247 102 Z"
          fill={`url(#${id("blade")})`}
          stroke="#8d969e"
          strokeWidth={0.8}
        />
        <path
          d="M246 110 Q241 165 245 212"
          stroke="#fff"
          strokeWidth={1.3}
          fill="none"
          opacity={0.9}
        />

        {/* Yumruk */}
        <rect x={237} y={48} width={40} height={34} rx={14} fill={SKIN} />
        <path
          d="M240 59 H273 M240 70 H273"
          stroke={SKIN_DARK}
          strokeWidth={1.3}
          opacity={0.6}
        />
        <ellipse cx={267} cy={47} rx={11} ry={7} fill={SKIN} />
      </g>
    </svg>
  )
}

export default DonerScene
