"use client"

import { useEffect, useId, useRef, useState } from "react"
import type { CSSProperties } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { cn } from "@/lib/utils"
import { MEAT_COLORS, type MeatType, type WrapType } from "../colors"
import { createConeRenderer, type ConeState } from "./cone-renderer"

gsap.registerPlugin(useGSAP)

/* -------------------------------------------------------------------------- */
/*  Geometri (viewBox 600 x 640)                                              */
/* -------------------------------------------------------------------------- */

const VB_W = 600
const VB_H = 640
/** Koninin WebGL tuvalinin kapladığı kutu */
const CONE = { x: 150, y: 70, w: 220, h: 412 }
/** Alt yarı genişlik oranı (üst = 0.5): alt çap 132 birim */
const CONE_BOTTOM = 0.3
/** Koninin sağ kenarının x'i (bıçak bu çizgi boyunca kayar) */
const edgeX = (y: number) =>
  CONE.x + CONE.w * (0.5 + (0.5 - (0.5 - CONE_BOTTOM) * ((y - CONE.y) / CONE.h)))
const EDGE_SLOPE = (CONE.w * (0.5 - CONE_BOTTOM)) / CONE.h // ≈ 0.107

/**
 * Döner bıçağı koninin önünde çapraz durur: sap sağ altta, uç sol üstte.
 * Bıçak grubunun (0,0) noktası ustanın yumruğudur; ağız yerel −x yönündedir.
 */
const KNIFE_DEG = 24
const K_RAD = (KNIFE_DEG * Math.PI) / 180
const K_COS = Math.cos(K_RAD)
const K_SIN = Math.sin(K_RAD)
const K_TAN = Math.tan(K_RAD)
/** Darbeler arasında bıçağın beklediği yer */
const REST = { x: 472, y: 196 }
/** Bir kesim darbesinin dikey boyu */
const STROKE = 160
/** k'inci darbenin başladığı yumruk konumu */
const strokeStart = (k: number) => ({ x: 452 - k * 3, y: 204 + k * 10 })
/** Bıçağın kesici ağzı (yerel y = +11) — konide UV olarak u = 0'daki v değeri */
const edgeLineV = (hx: number, hy: number) => {
  const px = hx - 11 * K_SIN
  const py = hy + 11 * K_COS
  return (py + (CONE.x - px) * K_TAN - CONE.y) / CONE.h
}
/** Ağız çizgisinin UV eğimi (dv/du) */
const CUT_SLOPE = (CONE.w * K_TAN) / CONE.h

/**
 * Testere gibi ileri geri çekerek aşağı inen kesim. Ağız kendi ekseninde
 * kaydığı için kesim çizgisi kaymaz; sadece aşağı ilerler.
 */
const sawKeys = (
  from: { x: number; y: number },
  to: { x: number; y: number },
  duration: number,
  cycles = 3,
  amp = 10
) => {
  const n = cycles * 2
  return Array.from({ length: n }, (_, i) => {
    const f = (i + 1) / n
    const off = i === n - 1 ? 0 : i % 2 === 0 ? -amp : amp
    return {
      x: from.x + (to.x - from.x) * f + off * K_COS,
      y: from.y + (to.y - from.y) * f + off * K_SIN,
      rotation: KNIFE_DEG + (i % 2 === 0 ? -0.8 : 0.8),
      duration: duration / n,
      ease: "sine.inOut",
    }
  })
}
/** Küreğin sapını tutan el (başlangıç) */
const HAND = { x: 486, y: 512 }
/** Kürek ağzının ortası (el koordinatına göre) */
const PLATE_C = { x: -134, y: -30 }
/** Lavaş / ekmeğin tezgâhtaki yeri */
const WRAP = { x: 230, y: 590 }

const FADE_MASK =
  "linear-gradient(to bottom, transparent 0%, #000 9%), linear-gradient(to left, transparent 0%, #000 10%)"

const SKIN = "#d9a07a"
const SKIN_SHADE = "#b77c58"

/* -------------------------------------------------------------------------- */
/*  Küçük parçalar                                                            */
/* -------------------------------------------------------------------------- */

/** Kesilen döner yaprağı (bıçak yerel koordinatlarında, alt kenarı ağzın sırtında) */
const SHEET =
  "M-92 -3 C-120 -1 -200 -1 -238 -3 C-240 -18 -232 -30 -236 -44 C-238 -54 -230 -60 -226 -64 C-206 -68 -190 -62 -170 -67 C-150 -71 -132 -64 -114 -69 C-104 -71 -98 -66 -96 -62 C-98 -46 -90 -34 -94 -20 C-95 -12 -92 -8 -92 -3 Z"
/** Yaprağın üst kenarı öne kıvrılır: içteki açık renkli yüz görünür */
const SHEET_CURL =
  "M-226 -64 C-206 -68 -190 -62 -170 -67 C-150 -71 -132 -64 -114 -69 C-104 -71 -98 -66 -96 -62 C-104 -52 -122 -56 -140 -51 C-162 -45 -196 -55 -218 -50 C-228 -48 -234 -52 -236 -56 C-234 -60 -230 -62 -226 -64 Z"
const SHEET_CREASE =
  "M-96 -62 C-104 -52 -122 -56 -140 -51 C-162 -45 -196 -55 -218 -50 C-228 -48 -234 -52 -236 -56"
/** Yapraktaki kızarmış ve yağlı lifler (x, y, boy, açı) */
const SHEET_GRAIN = [
  [-222, -10, 22, -4], [-190, -8, 30, 3], [-150, -12, 26, -2], [-118, -9, 18, 5],
  [-214, -24, 18, 6], [-178, -22, 26, -3], [-140, -27, 30, 2], [-108, -24, 12, -6],
  [-224, -38, 14, -2], [-196, -40, 24, 4], [-160, -37, 20, -5], [-122, -42, 22, 1],
]
/** Bıçak ağzı: düz sırt, hafif daralan ağız, yuvarlak uç */
const BLADE =
  "M-32 -8 L-312 -8 C-326 -8 -334 -2 -334 3 C-334 9 -326 12 -314 11 L-32 13 Z"
/** Tırtıklı (parmak yuvalı) siyah sap */
const HANDLE =
  "M-26 -9 L52 -10 C60 -10 66 -6 66 1 C66 8 62 12 56 13 C51 14 48 11 44 11 C39 11 36 15 30 15 C24 15 21 11 16 11 C11 11 8 15 2 15 C-4 15 -7 11 -12 11 L-26 11 Z"

/** Kesilmiş döner yaprakları yığını */
const Pile = ({ width = 150, seed = 0 }: { width?: number; seed?: number }) => {
  const strips = Array.from({ length: 16 }, (_, i) => {
    const t = ((i * 37 + seed * 11) % 16) / 15
    const x = (t - 0.5) * width * 0.8
    const y = -6 - Math.sin(t * Math.PI) * 22 - (i % 3) * 3
    const r = ((i * 53 + seed * 7) % 70) - 35
    return { x, y, r, s: 0.8 + ((i * 17) % 5) / 10 }
  })

  return (
    <g>
      <path
        d={`M${-width / 2} 0 Q${-width / 3} ${-30} 0 ${-34} Q${width / 3} ${-30} ${width / 2} 0 Z`}
        style={{ fill: "var(--m-dark)" }}
      />
      {strips.map((s, i) => (
        <path
          key={i}
          d="M-13 -2 C -6 -7, 6 -7, 13 -3 C 10 2, -8 3, -13 -2 Z"
          transform={`translate(${s.x} ${s.y}) rotate(${s.r}) scale(${s.s})`}
          style={{
            fill: i % 3 === 0 ? "var(--m-light)" : "var(--m-slice)",
            stroke: "var(--m-slice-dark)",
          }}
          strokeWidth={0.7}
        />
      ))}
      {/* Yağ parlamaları */}
      {strips.slice(0, 6).map((s, i) => (
        <ellipse
          key={i}
          cx={s.x + 2}
          cy={s.y - 2}
          rx={3}
          ry={1}
          fill="#fff3d6"
          opacity={0.45}
        />
      ))}
    </g>
  )
}

/** Domates, sumaklı soğan ve maydanoz */
const Toppings = ({ spread = 120 }: { spread?: number }) => {
  const s = spread / 120
  const items = [
    { k: "tomato", x: -40, y: -22 },
    { k: "tomato", x: 18, y: -30 },
    { k: "tomato", x: 46, y: -16 },
    { k: "onion", x: -12, y: -34 },
    { k: "onion", x: 30, y: -38 },
    { k: "onion", x: -50, y: -12 },
    { k: "parsley", x: -24, y: -40 },
    { k: "parsley", x: 6, y: -44 },
    { k: "parsley", x: 52, y: -30 },
    { k: "parsley", x: -2, y: -20 },
    { k: "pickle", x: 34, y: -24 },
    { k: "pickle", x: -30, y: -30 },
  ]

  return (
    <g className="st-toppings">
      {items.map((it, i) => (
        <g
          key={i}
          className="st-topping"
          transform={`translate(${it.x * s} ${it.y})`}
        >
          {it.k === "tomato" && (
            <>
              <path d="M-8 0 A8 8 0 0 1 8 0 Z" fill="#d8392b" />
              <path d="M-5.5 -0.5 A5.5 5.5 0 0 1 5.5 -0.5 Z" fill="#f0705c" />
              <circle cx={-2} cy={-2.5} r={0.9} fill="#ffe08a" />
              <circle cx={2.4} cy={-2.2} r={0.9} fill="#ffe08a" />
            </>
          )}
          {it.k === "onion" && (
            <>
              <path
                d="M-9 0 Q0 -8 9 0"
                fill="none"
                stroke="#f3e6f0"
                strokeWidth={2.6}
                strokeLinecap="round"
              />
              <circle cx={-3} cy={-3} r={1} fill="#8e2a3b" />
              <circle cx={3} cy={-3.5} r={0.9} fill="#8e2a3b" />
            </>
          )}
          {it.k === "parsley" && (
            <path
              d="M0 0 C -3 -3, -2 -7, 1 -7 C 4 -7, 4 -3, 0 0 Z"
              fill="#3f8a2a"
            />
          )}
          {it.k === "pickle" && (
            <ellipse rx={6} ry={2.6} fill="#8aa83c" stroke="#5f7a22" strokeWidth={0.6} />
          )}
        </g>
      ))}
    </g>
  )
}

/** Lavaş: düz açılmış hali + sarılmış dürüm hali */
const LavasWrap = () => (
  <g className="st-wrap st-wrap-lavas" transform={`translate(${WRAP.x} ${WRAP.y})`}>
    <g className="st-flat">
      <path
        d="M-112 2 C -110 -14, -60 -22, 0 -22 C 62 -22, 112 -14, 112 2 C 112 16, 60 22, 0 22 C -60 22, -112 16, -112 2 Z"
        fill="#efd7a4"
        stroke="#cfa262"
        strokeWidth={1.2}
      />
      <path
        d="M-100 4 C -96 -8, -50 -14, 0 -14 C 52 -14, 98 -8, 100 4"
        fill="none"
        stroke="#f8e8c4"
        strokeWidth={3}
        opacity={0.7}
      />
      {[
        [-78, -4, 6],
        [-40, 10, 5],
        [12, 12, 7],
        [58, 4, 5],
        [84, -6, 4],
        [-12, -12, 4],
      ].map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.55} fill="#b97a3a" opacity={0.45} />
      ))}
      <g className="st-pile-w" transform="translate(0 4)">
        <Pile width={150} seed={2} />
      </g>
      <g transform="translate(0 2)">
        <Toppings spread={120} />
      </g>
    </g>

    {/* Sarılmış dürüm */}
    <g className="st-rolled" opacity={0}>
      <rect x={-98} y={-36} width={196} height={42} rx={21} fill="#ecd29c" stroke="#c99a58" strokeWidth={1.2} />
      <path d="M-80 -28 Q0 -36 80 -28" stroke="#f8e7c2" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
      {[[-50, -20], [-10, -10], [30, -22], [60, -8]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={5} ry={2.6} fill="#b97a3a" opacity={0.45} />
      ))}
      {/* Uçtan görünen iç */}
      <ellipse cx={-96} cy={-15} rx={10} ry={20} fill="#e2c288" stroke="#c99a58" />
      <ellipse cx={-96} cy={-15} rx={6} ry={13} style={{ fill: "var(--m-mid)" }} />
      <circle cx={-95} cy={-20} r={2.4} fill="#d8392b" />
      <path d="M-98 -8 l3 -3" stroke="#3f8a2a" strokeWidth={2} />
      {/* Kâğıt */}
      <path d="M20 -37 L100 -37 Q104 -15 100 7 L20 7 Z" fill="#fbf6ea" stroke="#e3d6bc" />
      <path d="M34 -37 L34 7 M48 -37 L48 7" className="stroke-primary" strokeWidth={4} />
    </g>
  </g>
)

/** Yarım ekmek: alt yarı + menteşe gibi açılan üst yarı */
const EkmekWrap = () => (
  <g className="st-wrap st-wrap-ekmek" transform={`translate(${WRAP.x} ${WRAP.y})`}>
    {/* Üst yarı (kapak) — sol uçtan menteşeli */}
    <g className="st-lid">
      <path
        d="M-104 -16 C -104 -52, -60 -66, 0 -66 C 62 -66, 104 -52, 104 -18 C 60 -24, -60 -24, -104 -16 Z"
        fill="#c87b36"
        stroke="#94531c"
        strokeWidth={1}
      />
      <path d="M-80 -40 C -50 -58, 50 -58, 82 -42" stroke="#e8ad66" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
      {[-62, -22, 18, 58].map((x) => (
        <path key={x} d={`M${x} -40 l18 -16`} stroke="#f1c486" strokeWidth={3} strokeLinecap="round" />
      ))}
      <path d="M-104 -16 C -60 -24, 60 -24, 104 -18 C 60 -20, -60 -20, -104 -16 Z" fill="#f2dbab" />
    </g>
    {/* Alt yarı */}
    <path
      d="M-106 -10 C -60 -4, 60 -4, 106 -10 C 110 4, 100 18, 80 20 C 30 24, -30 24, -80 20 C -100 18, -110 4, -106 -10 Z"
      fill="#c87b36"
      stroke="#94531c"
      strokeWidth={1}
    />
    <ellipse cx={0} cy={-8} rx={104} ry={6} fill="#f2dbab" />
    <g className="st-flat">
      <g className="st-pile-w" transform="translate(0 -8)">
        <Pile width={170} seed={5} />
      </g>
      <g transform="translate(0 -12)">
        <Toppings spread={150} />
      </g>
    </g>
  </g>
)

/* -------------------------------------------------------------------------- */
/*  Sahne                                                                     */
/* -------------------------------------------------------------------------- */

export type DonerStageProps = {
  meat: MeatType
  wrap: WrapType
  /** Her döngü (kes → koy → sar → servis) bittiğinde çağrılır. */
  onCycle?: () => void
  className?: string
}

export function DonerStage({ meat, wrap, onCycle, className }: DonerStageProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fallbackRef = useRef<SVGPathElement>(null)
  const onCycleRef = useRef(onCycle)
  const cone = useRef<ConeState>({
    mix: meat === "et" ? 1 : 0,
    heat: 1,
    cut: 0,
    cutY0: 0,
    cutY1: 0,
  })
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const id = (n: string) => `st-${uid}-${n}`

  useEffect(() => {
    onCycleRef.current = onCycle
  }, [onCycle])

  /* ---------------- Döner: WebGL çizim döngüsü --------------------------- */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const renderer = createConeRenderer(canvas, CONE_BOTTOM, CUT_SLOPE)
    if (!renderer) {
      // WebGL yoksa SVG yedek koni görünür kalır
      canvas.style.display = "none"
      return
    }
    if (fallbackRef.current) fallbackRef.current.style.opacity = "0"

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let rotation = 0.1
    let last = performance.now()
    let raf = 0
    let visible = true

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // Gerçek ocaklarda döner yavaş döner: bir tur ~40 sn
      rotation -= dt / 40
      const t = now / 1000
      cone.current.heat =
        0.85 + Math.sin(t * 2.3) * 0.06 + Math.sin(t * 5.7 + 1) * 0.04
      renderer.render(rotation, cone.current)
      if (visible && !reduce) raf = requestAnimationFrame(frame)
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    })
    io.observe(canvas)
    raf = requestAnimationFrame(frame)
    const onResize = () => renderer.render(rotation, cone.current)
    window.addEventListener("resize", onResize)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener("resize", onResize)
      renderer.dispose()
    }
  }, [])

  /* ---------------- Et türü değişimi: renk geçişi ------------------------- */
  useGSAP(
    () => {
      const c = MEAT_COLORS[meat]
      gsap.to(rootRef.current, {
        "--m-light": c.light,
        "--m-mid": c.mid,
        "--m-dark": c.dark,
        "--m-slice": c.slice,
        "--m-slice-dark": c.sliceDark,
        duration: 0.8,
        ease: "power1.inOut",
      })
      gsap.to(cone.current, {
        mix: meat === "et" ? 1 : 0,
        duration: 0.9,
        ease: "power1.inOut",
      })
    },
    { dependencies: [meat], scope: rootRef }
  )

  /* ---------------- Ana koreografi --------------------------------------- */
  useGSAP(
    () => {
      const q = gsap.utils.selector(rootRef)
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches

      const active = q(`.st-wrap-${wrap}`)[0]
      const inactive = q(`.st-wrap-${wrap === "lavas" ? "ekmek" : "lavas"}`)[0]
      gsap.set(inactive, { autoAlpha: 0 })
      gsap.set(active, { autoAlpha: 1, x: WRAP.x, y: WRAP.y })

      const flat = active.querySelector(".st-flat")
      const pileW = active.querySelector(".st-pile-w")
      const toppings = active.querySelectorAll(".st-topping")
      const rolled = active.querySelector(".st-rolled")
      const lid = active.querySelector(".st-lid")
      const knife = q(".st-knife")[0]
      const ribbons = q(".st-ribbon")
      const sheets = q(".st-sheet")
      const gleam = q(".st-gleam")[0]
      const crumbs = q(".st-crumb")
      const spatula = q(".st-spatula")[0]
      const pileS = q(".st-pile-s")[0]
      const steam = q(".st-steam")

      // Başlangıç durumu
      const resetWrap = () => {
        gsap.set(flat, { autoAlpha: 1, scaleX: 1, scaleY: 1, transformOrigin: "50% 90%" })
        gsap.set(pileW, { scale: 0, transformOrigin: "50% 100%" })
        gsap.set(toppings, { scale: 0, transformOrigin: "50% 50%" })
        if (rolled) gsap.set(rolled, { autoAlpha: 0, scale: 0.7, transformOrigin: "50% 50%" })
        if (lid) gsap.set(lid, { rotation: -26, transformOrigin: "0% 100%" })
      }
      gsap.set(knife, { x: REST.x, y: REST.y, rotation: KNIFE_DEG - 4, svgOrigin: "0 0" })
      gsap.set(gleam, { x: -40 })
      gsap.set(spatula, { x: HAND.x, y: HAND.y, rotation: 0, svgOrigin: "0 0" })
      gsap.set(pileS, { scale: 0, x: 0, y: 0, autoAlpha: 1, transformOrigin: "50% 100%" })
      gsap.set(ribbons, { autoAlpha: 0, svgOrigin: "0 0" })
      gsap.set(sheets, { scaleY: 0, scaleX: 1, transformOrigin: "50% 100%" })
      gsap.set(crumbs, { autoAlpha: 0 })
      resetWrap()

      if (reduce) {
        // Hareket azaltılmışsa: lavaşa konmuş, hazır bir kare göster
        gsap.set(pileW, { scale: 1 })
        gsap.set(toppings, { scale: 1 })
        if (lid) gsap.set(lid, { rotation: 0 })
        const s = strokeStart(0)
        gsap.set(knife, { x: s.x - EDGE_SLOPE * 70, y: s.y + 70, rotation: KNIFE_DEG })
        return
      }

      // Buhar ve yağ damlaları sürekli
      steam.forEach((s, i) => {
        gsap.fromTo(
          s,
          { y: 0, autoAlpha: 0, scaleY: 0.8 },
          {
            y: -46,
            scaleY: 1.2,
            keyframes: { autoAlpha: [0, 0.5, 0] },
            duration: 3.2,
            delay: i * 1.05,
            repeat: -1,
            ease: "sine.out",
          }
        )
      })
      q(".st-drip").forEach((d, i) => {
        gsap.fromTo(
          d,
          { y: 0, autoAlpha: 0 },
          {
            y: 22,
            keyframes: { autoAlpha: [0, 0.9, 0.9, 0] },
            duration: 1.1,
            ease: "power2.in",
            repeat: -1,
            repeatDelay: 1.4 + i * 0.7,
            delay: i * 0.9,
          }
        )
      })
      q(".st-radiant").forEach((r) => {
        gsap.to(r, {
          opacity: () => gsap.utils.random(0.78, 1),
          duration: () => gsap.utils.random(0.6, 1.4),
          repeat: -1,
          repeatRefresh: true,
          yoyo: true,
          ease: "sine.inOut",
        })
      })

      const tl = gsap.timeline({
        repeat: -1,
        defaults: { ease: "power1.inOut" },
        onRepeat: () => onCycleRef.current?.(),
      })

      /* 1) Üç uzun kesim darbesi -------------------------------------------- */
      // Usta bıçağı koninin önüne çapraz yaslar, testere gibi ileri geri
      // çekerek aşağı iner; kesilen yaprak bıçağın sırtında birikip öne kıvrılır.
      const D = 0.95 // bir darbenin süresi
      const strokeStarts = [0.2, 1.65, 3.1]
      strokeStarts.forEach((t0, k) => {
        const ribbon = ribbons[k]
        const sheet = sheets[k]
        const s = strokeStart(k)
        const e = { x: s.x - EDGE_SLOPE * STROKE, y: s.y + STROKE }
        const tc = t0 + 0.22 // bıçak etle temas eder

        // Bekleme yerinden koniye yaklaş ve yüzeye yasla
        tl.to(knife, { x: s.x, y: s.y, rotation: KNIFE_DEG, duration: 0.22, ease: "power2.out" }, t0)

        // Testere hareketiyle aşağı in — yaprak bıçağa yapışık gelir
        tl.set(ribbon, { autoAlpha: 1, x: s.x, y: s.y, rotation: KNIFE_DEG }, tc)
        tl.set(sheet, { scaleY: 0.02, scaleX: 1 }, tc)
        tl.to([knife, ribbon], { keyframes: sawKeys(s, e, D) }, tc)
        tl.to(sheet, { scaleY: 1, duration: D, ease: "power1.in" }, tc)
        // Çeliğin üstünde kayan parlama
        tl.fromTo(gleam, { x: -30 }, { x: -300, duration: D, ease: "sine.inOut", immediateRender: false }, tc)

        // Kesilen yüzeyde taze kesim parlaması (ağız çizgisini izler)
        const v0 = edgeLineV(s.x, s.y)
        tl.fromTo(
          cone.current,
          { cut: 0, cutY0: v0, cutY1: v0 },
          { cut: 1, cutY1: edgeLineV(e.x, e.y), duration: D, ease: "none", immediateRender: false },
          tc
        )
        tl.to(cone.current, { cut: 0, duration: 1.1, ease: "sine.out" }, tc + D)

        // Kırıntılar: ağzın koninin sağ kenarını kestiği yerden dökülür
        crumbs.slice(k * 4, k * 4 + 4).forEach((c, i) => {
          const dt = 0.15 + i * 0.2
          const hx = s.x + (e.x - s.x) * (dt / D)
          const hy = s.y + (e.y - s.y) * (dt / D)
          const cx = edgeX(hy - 30) - 6
          const cy = hy + 11 * K_COS + (cx - hx) * K_TAN
          tl.fromTo(
            c,
            { autoAlpha: 1, x: cx, y: cy },
            { x: cx + 10 + i * 5, y: 500, autoAlpha: 0, duration: 0.6, ease: "power2.in", immediateRender: false },
            tc + dt
          )
        })

        // Darbe bitti: yaprak bıçaktan ayrılır, katlanıp küreğe düşer
        const tA = tc + D
        const r = -4 + k * 5
        const rr = (r * Math.PI) / 180
        const land = { x: HAND.x + PLATE_C.x - 18 + k * 18, y: HAND.y + PLATE_C.y - 4 }
        // Yaprağın alt orta noktası (yerel -165, -3) iniş noktasına gelsin
        const ax = -165 * Math.cos(rr) + 3 * Math.sin(rr)
        const ay = -165 * Math.sin(rr) - 3 * Math.cos(rr)
        tl.to(ribbon, { x: e.x + 8, y: e.y + 8, rotation: KNIFE_DEG - 6, duration: 0.16, ease: "power1.out" }, tA)
        tl.to(ribbon, { x: land.x - ax, y: land.y - ay, rotation: r, duration: 0.45, ease: "power2.in" }, tA + 0.16)
        tl.to(sheet, { scaleY: 0.34, scaleX: 0.6, duration: 0.45, ease: "power2.in" }, tA + 0.16)
        tl.to(ribbon, { autoAlpha: 0, duration: 0.12 }, tA + 0.58)
        tl.to(pileS, { scale: (k + 1) / 3, duration: 0.25, ease: "back.out(2.5)" }, tA + 0.56)

        // Bıçak yüzeyden ayrılır ve yukarı döner
        tl.to(
          knife,
          {
            keyframes: [
              { x: e.x + 16, y: e.y - 4, rotation: KNIFE_DEG + 3, duration: 0.14, ease: "power1.out" },
              { x: REST.x, y: REST.y, rotation: KNIFE_DEG - 4, duration: 0.32, ease: "power2.inOut" },
            ],
          },
          tA
        )
      })

      /* 2) Küreği lavaşın / ekmeğin üstüne boşalt --------------------------- */
      const T = 5.0
      const target = {
        x: WRAP.x - PLATE_C.x + 10,
        y: WRAP.y - PLATE_C.y - 52,
      }
      tl.to(spatula, { x: target.x, y: target.y, rotation: 4, duration: 0.7, ease: "power2.inOut" }, T)
      tl.to(knife, { x: REST.x + 8, y: REST.y, rotation: KNIFE_DEG - 6, duration: 0.7 }, T)
      tl.to(spatula, { rotation: -24, duration: 0.35, ease: "power2.in" }, T + 0.7)
      tl.to(pileS, { x: -36, y: 26, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, T + 0.82)
      tl.to(pileW, { scale: 1, duration: 0.45, ease: "back.out(1.8)" }, T + 0.95)
      tl.to(spatula, { x: HAND.x, y: HAND.y, rotation: 0, duration: 0.7, ease: "power2.inOut" }, T + 1.25)
      tl.set(pileS, { scale: 0, x: 0, y: 0, autoAlpha: 1 }, T + 1.95)
      tl.to(knife, { x: REST.x, y: REST.y, rotation: KNIFE_DEG - 4, duration: 0.6 }, T + 1.3)

      /* 3) Malzemeler ve sarma ---------------------------------------------- */
      const M = T + 1.35
      tl.to(toppings, { scale: 1, duration: 0.3, ease: "back.out(3)", stagger: 0.05 }, M)

      const W = M + 0.95
      if (wrap === "lavas") {
        tl.to(flat, { scaleY: 0.25, scaleX: 0.86, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, W)
        tl.to(rolled, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, W + 0.3)
      } else {
        tl.to(lid, { rotation: 0, duration: 0.5, ease: "power2.in" }, W)
        tl.to(active, { y: WRAP.y + 2, duration: 0.08, yoyo: true, repeat: 1 }, W + 0.5)
      }

      /* 4) Servis: hazır ürün kayar, yenisi gelir --------------------------- */
      const S = W + 1.25
      tl.to(active, { x: WRAP.x + 420, autoAlpha: 0, duration: 0.7, ease: "power2.in" }, S)
      tl.call(resetWrap, [], S + 0.72)
      tl.fromTo(
        active,
        { x: WRAP.x - 190, autoAlpha: 0 },
        { x: WRAP.x, autoAlpha: 1, duration: 0.65, ease: "power2.out", immediateRender: false },
        S + 0.75
      )
      tl.to({}, { duration: 0.25 }, S + 1.4)
    },
    { dependencies: [wrap], scope: rootRef, revertOnUpdate: true }
  )

  // CSS değişkenlerinin ilk değeri; sonraki değişimleri GSAP yumuşakça yapar
  const [initialMeat] = useState(meat)
  const c = MEAT_COLORS[initialMeat]

  return (
    <div
      ref={rootRef}
      className={cn("relative w-full select-none", className)}
      style={
        {
          aspectRatio: `${VB_W} / ${VB_H}`,
          // Üst ve sağ kenar karanlığa karışır: kollar kadrajın dışından girer
          maskImage: FADE_MASK,
          WebkitMaskImage: FADE_MASK,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
          "--m-light": c.light,
          "--m-mid": c.mid,
          "--m-dark": c.dark,
          "--m-slice": c.slice,
          "--m-slice-dark": c.sliceDark,
        } as CSSProperties
      }
      role="img"
      aria-label={`Döner ustası ${meat === "tavuk" ? "tavuk" : "et"} döneri uzun bıçakla yukarıdan aşağı kesiyor, yaprakları küreğe topluyor ve ${wrap === "lavas" ? "lavaşa koyup dürüm yapıyor" : "yarım ekmeğe dolduruyor"}.`}
    >
      {/* ---------------- Arka katman: ocak ------------------------------- */}
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <radialGradient id={id("spot")} cx="0.45" cy="0.42" r="0.6">
            <stop offset="0%" stopColor="#ff7a2a" stopOpacity={0.28} />
            <stop offset="55%" stopColor="#ff5a1a" stopOpacity={0.08} />
            <stop offset="100%" stopColor="#000" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={id("panel")} x1="0" x2="1">
            <stop offset="0%" stopColor="#2c2420" />
            <stop offset="50%" stopColor="#3a302a" />
            <stop offset="100%" stopColor="#221b18" />
          </linearGradient>
          <radialGradient id={id("radiant")}>
            <stop offset="0%" stopColor="#ffb45e" />
            <stop offset="50%" stopColor="#e8601a" />
            <stop offset="100%" stopColor="#6e1e08" />
          </radialGradient>
          <pattern id={id("honey")} width="7" height="6" patternUnits="userSpaceOnUse">
            <circle cx="3.5" cy="3" r="1.5" fill="#7a1f08" opacity="0.55" />
          </pattern>
          <radialGradient id={id("glow")}>
            <stop offset="0%" stopColor="#ff8a2a" stopOpacity={0.75} />
            <stop offset="100%" stopColor="#ff8a2a" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={id("steel")} x1="0" x2="1">
            <stop offset="0%" stopColor="#6b737a" />
            <stop offset="45%" stopColor="#e3e7ea" />
            <stop offset="100%" stopColor="#5d656c" />
          </linearGradient>
          <linearGradient id={id("fallback")} x1="0" x2="1">
            <stop offset="0%" stopColor="var(--m-dark)" />
            <stop offset="55%" stopColor="var(--m-light)" />
            <stop offset="100%" stopColor="var(--m-dark)" />
          </linearGradient>
        </defs>

        <rect width={VB_W} height={VB_H} fill={`url(#${id("spot")})`} />

        {/* Üst motor kutusu */}
        <rect x={196} y={4} width={128} height={30} rx={8} fill="#2a2320" />
        <rect x={206} y={12} width={108} height={4} rx={2} fill="#4a403a" />

        {/* Isıtıcı panel ve seramik radyanlar */}
        <rect x={112} y={34} width={296} height={494} rx={20} fill={`url(#${id("panel")})`} />
        {Array.from({ length: 5 }, (_, row) =>
          [0, 1].map((col) => {
            const x = 124 + col * 140
            const y = 48 + row * 92
            return (
              <g key={`${row}-${col}`} className="st-radiant">
                <rect x={x} y={y} width={132} height={82} rx={8} fill={`url(#${id("radiant")})`} />
                <rect x={x} y={y} width={132} height={82} rx={8} fill={`url(#${id("honey")})`} />
              </g>
            )
          })
        )}
        <ellipse cx={260} cy={270} rx={200} ry={260} fill={`url(#${id("glow")})`} />

        {/* Şiş ve tablalar */}
        <rect x={257} y={14} width={6} height={562} rx={3} fill={`url(#${id("steel")})`} />
        <path
          ref={fallbackRef}
          d="M150 76 L370 76 L326 476 Q260 488 194 476 Z"
          fill={`url(#${id("fallback")})`}
          className="transition-opacity"
        />
        <ellipse cx={260} cy={484} rx={74} ry={9} fill="#8f989f" />
        <ellipse cx={260} cy={512} rx={124} ry={16} fill="#868f96" />
        <ellipse cx={260} cy={509} rx={114} ry={11} fill="#4d545a" />
        <ellipse cx={248} cy={508} rx={60} ry={5} style={{ fill: "var(--m-dark)" }} opacity={0.5} />
      </svg>

      {/* ---------------- Döner (WebGL) ----------------------------------- */}
      <canvas
        ref={canvasRef}
        className="absolute"
        style={{
          left: `${(CONE.x / VB_W) * 100}%`,
          top: `${(CONE.y / VB_H) * 100}%`,
          width: `${(CONE.w / VB_W) * 100}%`,
          height: `${(CONE.h / VB_H) * 100}%`,
        }}
        aria-hidden="true"
      />

      {/* ---------------- Ön katman: usta, kürek, tezgâh ------------------ */}
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <linearGradient id={id("plate")} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#eef1f3" />
            <stop offset="100%" stopColor="#9aa3aa" />
          </linearGradient>
          {/* Çelik: sırttan ağza doğru; sırtta ocağın sıcak yansıması */}
          <linearGradient id={id("blade")} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#7a838a" />
            <stop offset="10%" stopColor="#d8c3b1" />
            <stop offset="34%" stopColor="#f5f7f8" />
            <stop offset="56%" stopColor="#bcc4ca" />
            <stop offset="74%" stopColor="#959ea5" />
            <stop offset="82%" stopColor="#dfe4e7" />
            <stop offset="100%" stopColor="#fbfcfc" />
          </linearGradient>
          <linearGradient id={id("bolster")} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#9aa3aa" />
            <stop offset="40%" stopColor="#eef1f3" />
            <stop offset="100%" stopColor="#6f787f" />
          </linearGradient>
          <linearGradient id={id("handle")} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#4a423d" />
            <stop offset="30%" stopColor="#1c1816" />
            <stop offset="100%" stopColor="#070606" />
          </linearGradient>
          <linearGradient id={id("gleam")} x1="0" x2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity={0} />
            <stop offset="50%" stopColor="#fff" stopOpacity={0.85} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <clipPath id={id("bladeClip")}>
            <path d={BLADE} />
          </clipPath>
          <linearGradient id={id("sheet")} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--m-mid)" }} />
            <stop offset="100%" style={{ stopColor: "var(--m-dark)" }} />
          </linearGradient>
          <linearGradient id={id("skin")} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#e7b48e" />
            <stop offset="100%" stopColor={SKIN_SHADE} />
          </linearGradient>
          <linearGradient id={id("sleeve")} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#d9d2c6" />
          </linearGradient>
          <linearGradient id={id("fadeX")} x1="0" x2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity={0} />
            <stop offset="10%" stopColor="#fff" stopOpacity={1} />
            <stop offset="90%" stopColor="#fff" stopOpacity={1} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </linearGradient>
          <mask id={id("counterMask")} maskUnits="userSpaceOnUse" x={0} y={560} width={VB_W} height={80}>
            <rect x={0} y={560} width={VB_W} height={80} fill={`url(#${id("fadeX")})`} />
          </mask>
          <linearGradient id={id("counter")} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#d9dde0" />
            <stop offset="12%" stopColor="#9aa1a7" />
            <stop offset="100%" stopColor="#3c4146" />
          </linearGradient>
        </defs>

        {/* Üst tabla */}
        <ellipse cx={260} cy={74} rx={116} ry={11} fill="#b9c1c7" />
        <ellipse cx={260} cy={72} rx={110} ry={8} fill="#dde2e6" />
        <circle cx={260} cy={66} r={7} fill="#8f989f" />

        {/* Yağ damlaları */}
        {[226, 262, 292].map((x, i) => (
          <ellipse key={x} className="st-drip" cx={x} cy={482 - (i % 2) * 6} rx={2.2} ry={3} style={{ fill: "var(--m-mid)" }} />
        ))}

        {/* Kırıntılar */}
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} className="st-crumb" x={-1.5} y={-1.5} width={3 + (i % 3)} height={2.4} rx={1} style={{ fill: i % 2 ? "var(--m-slice)" : "var(--m-dark)" }} />
        ))}

        {/* Tezgâh */}
        <g mask={`url(#${id("counterMask")})`}>
          <rect x={0} y={572} width={VB_W} height={68} fill={`url(#${id("counter")})`} />
          <rect x={0} y={572} width={VB_W} height={3} fill="#f2f4f5" opacity={0.8} />
        </g>

        {/* Sol tarafta lavaş destesi ve somun */}
        <g transform="translate(58 584)">
          <path d="M-46 -40 C -46 -58, 46 -58, 46 -40 C 46 -24, -46 -24, -46 -40 Z" fill="#c87b36" stroke="#94531c" />
          <path d="M-30 -48 l12 -8 M-4 -50 l12 -8 M22 -48 l12 -8" stroke="#f1c486" strokeWidth={2.5} strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx={0} cy={-4 - i * 4} rx={52} ry={10} fill={i === 4 ? "#f1dcac" : "#e6cb92"} stroke="#c99a58" strokeWidth={0.8} />
          ))}
        </g>

        {/* Lavaş ve ekmek */}
        <LavasWrap />
        <EkmekWrap />

        {/* Buhar */}
        {[-30, 4, 36].map((dx) => (
          <path
            key={dx}
            className="st-steam"
            d={`M${WRAP.x + dx} ${WRAP.y - 50} q-7 -10 0 -20 q7 -10 0 -20`}
            fill="none"
            stroke="#fff"
            strokeOpacity={0.35}
            strokeWidth={3}
            strokeLinecap="round"
          />
        ))}

        {/* Usta: sol el ve kürek */}
        <g className="st-spatula">
          {/* Kol */}
          <path d="M6 6 L118 92" stroke={`url(#${id("skin")})`} strokeWidth={30} strokeLinecap="round" />
          <path d="M120 96 L300 236" stroke="#cfc6b8" strokeWidth={70} strokeLinecap="round" />
          <path d="M120 96 L300 236" stroke={`url(#${id("sleeve")})`} strokeWidth={66} strokeLinecap="round" />
          <path d="M150 104 Q170 132 150 160" stroke="#c9c0b2" strokeWidth={2} fill="none" />
          {/* Sap */}
          <path d="M-92 -36 L-8 -4" stroke="#1f1a17" strokeWidth={10} strokeLinecap="round" />
          <path d="M-96 -37 L-74 -29" stroke="#b9c1c7" strokeWidth={8} strokeLinecap="round" />
          {/* Kürek ağzı */}
          <path d="M-186 -34 L-90 -46 L-82 -24 L-180 -12 Z" fill={`url(#${id("plate")})`} stroke="#7d868d" strokeWidth={1} />
          <path d="M-180 -30 L-94 -41" stroke="#fff" strokeWidth={1.2} opacity={0.8} />
          {/* Küreğin üstünde biriken döner */}
          <g transform={`translate(${PLATE_C.x} ${PLATE_C.y - 2}) rotate(-7)`}>
            <g className="st-pile-s">
              <Pile width={84} seed={9} />
            </g>
          </g>
          {/* El */}
          <ellipse cx={4} cy={2} rx={20} ry={16} fill={SKIN} />
          {[-8, -1, 6, 13].map((y, i) => (
            <rect key={i} x={-14 + i * 1.5} y={y - 4} width={22} height={9} rx={4.5} fill={SKIN} stroke={SKIN_SHADE} strokeWidth={0.8} />
          ))}
          <path d="M-12 -12 Q-4 -20 10 -14" stroke={SKIN_SHADE} strokeWidth={7} strokeLinecap="round" fill="none" />
          <path d="M-12 -12 Q-4 -20 10 -14" stroke={SKIN} strokeWidth={5.5} strokeLinecap="round" fill="none" />
        </g>

        {/* Kesilen yapraklar: bıçağın sırtında birikir, sonra küreğe düşer */}
        {[0, 1, 2].map((i) => (
          <g key={i} className="st-ribbon">
            <g className="st-sheet">
              <path d={SHEET} fill={`url(#${id("sheet")})`} style={{ stroke: "var(--m-slice-dark)" }} strokeWidth={0.7} />
              {SHEET_GRAIN.map(([x, y, len, r], j) => (
                <path
                  key={j}
                  d={`M${x} ${y} q${len / 2} ${j % 2 ? -2 : 2} ${len} 0`}
                  transform={`rotate(${r} ${x} ${y})`}
                  fill="none"
                  style={{ stroke: j % 3 === 0 ? "var(--m-light)" : "var(--m-dark)" }}
                  strokeWidth={j % 3 === 0 ? 1.4 : 2}
                  strokeLinecap="round"
                  opacity={j % 3 === 0 ? 0.6 : 0.45}
                />
              ))}
              {[
                [-206, -16, 6, 3],
                [-164, -30, 5, 2.4],
                [-128, -18, 7, 3],
                [-112, -40, 4, 2],
              ].map(([x, y, rx, ry]) => (
                <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} style={{ fill: "var(--m-dark)" }} opacity={0.35} />
              ))}
              {[
                [-196, -30],
                [-150, -20],
                [-120, -50],
              ].map(([x, y]) => (
                <ellipse key={x} cx={x} cy={y} rx={3.2} ry={1} fill="#fff3d6" opacity={0.4} />
              ))}
              <path d={SHEET_CREASE} fill="none" style={{ stroke: "var(--m-dark)" }} strokeWidth={3} opacity={0.4} />
              <path d={SHEET_CURL} style={{ fill: "var(--m-light)", stroke: "var(--m-slice-dark)" }} strokeWidth={0.5} />
            </g>
          </g>
        ))}

        {/* Usta: sağ el ve uzun döner bıçağı (ağız sol üste, koniye çapraz) */}
        <g className="st-knife">
          {/* Kol: yumruktan sağa, kadrajın dışına */}
          <path d="M16 -2 L84 -44" stroke={`url(#${id("skin")})`} strokeWidth={30} strokeLinecap="round" />
          <path d="M88 -46 L300 -184" stroke="#cfc6b8" strokeWidth={72} strokeLinecap="round" />
          <path d="M88 -46 L300 -184" stroke={`url(#${id("sleeve")})`} strokeWidth={68} strokeLinecap="round" />
          <path d="M100 -84 Q124 -70 128 -38" stroke="#c9c0b2" strokeWidth={2} fill="none" />
          <path d="M106 -84 L130 -48" className="stroke-primary" strokeWidth={7} strokeLinecap="round" />

          {/* Sap: siyah, parmak yuvalı, perçinli */}
          <path d={HANDLE} fill={`url(#${id("handle")})`} stroke="#000" strokeWidth={0.6} />
          <path d="M-22 -7.4 L54 -8.2" stroke="#6a615b" strokeWidth={0.9} strokeLinecap="round" opacity={0.8} />
          {[42, 56].map((x) => (
            <circle key={x} cx={x} cy={0.5} r={2} fill="#c9cfd4" stroke="#5d656c" strokeWidth={0.5} />
          ))}

          {/* Topuz (bolster) */}
          <rect x={-33} y={-11} width={9} height={25} rx={2.5} fill={`url(#${id("bolster")})`} stroke="#5d656c" strokeWidth={0.6} />

          {/* Ağız: uzun, ince, ucu yuvarlak */}
          <path d={BLADE} fill={`url(#${id("blade")})`} stroke="#6d767d" strokeWidth={0.7} />
          <g clipPath={`url(#${id("bladeClip")})`}>
            <rect className="st-gleam" x={-18} y={-12} width={36} height={28} fill={`url(#${id("gleam")})`} opacity={0.7} />
          </g>
          <path d="M-34 -7.2 L-312 -7.2" stroke="#eef1f3" strokeWidth={0.6} opacity={0.7} />
          <path d="M-36 5.6 L-318 5" stroke="#848d94" strokeWidth={0.6} opacity={0.6} />
          <path d="M-36 12 L-314 10.2" stroke="#fff" strokeWidth={0.9} opacity={0.9} />

          {/* Yumruk: başparmak üstte, dört parmak sapı sarar */}
          <path
            d="M6 -17 C22 -21 34 -12 34 1 C34 14 26 21 12 21 L-18 21 C-24 21 -27 16 -25 10 L-23 -11 C-21 -17 -8 -20 6 -17 Z"
            fill={`url(#${id("skin")})`}
          />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-25 + i * 10.5} y={-2} width={11} height={23} rx={5.5} fill={SKIN} stroke={SKIN_SHADE} strokeWidth={0.8} />
          ))}
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${-22 + i * 10.5} 9 h5`} stroke={SKIN_SHADE} strokeWidth={0.8} strokeLinecap="round" opacity={0.7} />
          ))}
          <path d="M16 -11 Q0 -17 -21 -12" stroke={SKIN_SHADE} strokeWidth={9.5} strokeLinecap="round" fill="none" />
          <path d="M16 -11 Q0 -17 -21 -12" stroke={SKIN} strokeWidth={8} strokeLinecap="round" fill="none" />
          <ellipse cx={-20} cy={-12.5} rx={3.2} ry={2.4} fill="#f1cdb0" />
        </g>
      </svg>
    </div>
  )
}

export default DonerStage
