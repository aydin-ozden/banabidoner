/**
 * Döner yüzeyi için yatayda kesintisiz tekrar eden (tileable) bir doku üretir.
 * Doku dönerin tüm çevresini temsil eder; WebGL tarafında silindirik olarak
 * koniye sarılır.
 */
import type { MeatType } from "../colors"

type Palette = {
  base: string
  light: string
  dark: string
  crust: string
  char: string
  fat: string
  spice: string
}

const PALETTES: Record<MeatType, Palette> = {
  tavuk: {
    base: "#d48a43",
    light: "#f1b866",
    dark: "#9a5422",
    crust: "#7a3b14",
    char: "#3d1d0a",
    fat: "#ffe2a6",
    spice: "#b8361a",
  },
  et: {
    base: "#874528",
    light: "#b66d45",
    dark: "#5a2814",
    crust: "#3e1a0b",
    char: "#1d0b05",
    fat: "#e8b48a",
    spice: "#5e1a0e",
  },
}

/** Tohumlanmış rastgele sayı üreteci: her açılışta aynı doku. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function createMeatTexture(meat: MeatType, size = 1024) {
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")!
  const p = PALETTES[meat]
  const r = rng(meat === "tavuk" ? 1337 : 4242)
  const W = size
  const H = size

  /** Bir şekli yatayda sarılı (wrap) çizer, böylece doku kesintisiz tekrar eder. */
  const wrapped = (x: number, draw: (x: number) => void) => {
    draw(x)
    draw(x - W)
    draw(x + W)
  }

  // 1) Taban
  ctx.fillStyle = p.base
  ctx.fillRect(0, 0, W, H)

  // 2) Üst üste dizilmiş et katmanları (yaprak yaprak görünüm)
  let y = 0
  while (y < H) {
    const h = 12 + r() * 16
    const tone = r()
    ctx.fillStyle = tone > 0.6 ? p.light : tone > 0.25 ? p.base : p.dark
    ctx.globalAlpha = 0.12 + r() * 0.22
    ctx.fillRect(0, y, W, h)

    // Katman dikişi: tam periyotlu sinüslerle dalgalı, kesintisiz çizgi
    const a1 = 1 + Math.floor(r() * 3)
    const a2 = 4 + Math.floor(r() * 5)
    const ph1 = r() * Math.PI * 2
    const ph2 = r() * Math.PI * 2
    const amp = 1.5 + r() * 3
    ctx.globalAlpha = 0.35 + r() * 0.25
    ctx.strokeStyle = p.crust
    ctx.lineWidth = 1.5 + r() * 2
    ctx.beginPath()
    for (let x = 0; x <= W; x += 8) {
      const t = (x / W) * Math.PI * 2
      const yy = y + Math.sin(t * a1 + ph1) * amp + Math.sin(t * a2 + ph2) * amp * 0.4
      if (x === 0) ctx.moveTo(x, yy)
      else ctx.lineTo(x, yy)
    }
    ctx.stroke()
    // Dikişin altındaki ince açık çizgi (yağ)
    ctx.globalAlpha = 0.25
    ctx.strokeStyle = p.fat
    ctx.lineWidth = 1
    ctx.translate(0, 2.5)
    ctx.stroke()
    ctx.translate(0, -2.5)
    y += h
  }
  ctx.globalAlpha = 1

  // 3) Kızarmış bölgeler (yumuşak kenarlı lekeler)
  for (let i = 0; i < 280; i++) {
    const x = r() * W
    const yy = r() * H
    const rad = 14 + r() * 60
    const alpha = 0.22 + r() * 0.36
    wrapped(x, (cx) => {
      const g = ctx.createRadialGradient(cx, yy, 0, cx, yy, rad)
      g.addColorStop(0, hexA(p.crust, alpha))
      g.addColorStop(1, hexA(p.crust, 0))
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.ellipse(cx, yy, rad * 1.3, rad * 0.7, 0, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  // 4) Açık, taze kesilmiş alanlar
  for (let i = 0; i < 40; i++) {
    const x = r() * W
    const yy = r() * H
    const rad = 20 + r() * 50
    wrapped(x, (cx) => {
      const g = ctx.createRadialGradient(cx, yy, 0, cx, yy, rad)
      g.addColorStop(0, hexA(p.light, 0.25))
      g.addColorStop(1, hexA(p.light, 0))
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.ellipse(cx, yy, rad * 0.8, rad * 1.2, 0, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  // 5) Bıçak izleri: ince dikey açık çizgiler
  for (let i = 0; i < 160; i++) {
    const x = r() * W
    const y0 = r() * H
    const len = 60 + r() * 320
    ctx.strokeStyle = hexA(r() > 0.5 ? p.light : p.fat, 0.08 + r() * 0.12)
    ctx.lineWidth = 0.8 + r() * 1.6
    wrapped(x, (cx) => {
      ctx.beginPath()
      ctx.moveTo(cx, y0)
      ctx.bezierCurveTo(cx + 3, y0 + len * 0.3, cx - 3, y0 + len * 0.7, cx + 1, y0 + len)
      ctx.stroke()
    })
  }

  // 6) Çıtır kenarlar: katman hizasında kısa koyu çizikler
  for (let i = 0; i < 1600; i++) {
    const x = r() * W
    const yy = r() * H
    const len = 3 + r() * 14
    ctx.strokeStyle = hexA(p.char, 0.25 + r() * 0.45)
    ctx.lineWidth = 0.8 + r() * 1.8
    wrapped(x, (cx) => {
      ctx.beginPath()
      ctx.moveTo(cx, yy)
      ctx.lineTo(cx + len, yy + (r() - 0.5) * 3)
      ctx.stroke()
    })
  }

  // 7) Yağ parlamaları
  for (let i = 0; i < 700; i++) {
    const x = r() * W
    const yy = r() * H
    ctx.fillStyle = hexA(p.fat, 0.25 + r() * 0.45)
    const rx = 0.8 + r() * 2.6
    wrapped(x, (cx) => {
      ctx.beginPath()
      ctx.ellipse(cx, yy, rx, rx * 0.6, 0, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  // 8) Baharat / pul biber taneleri
  for (let i = 0; i < 900; i++) {
    const x = r() * W
    const yy = r() * H
    ctx.fillStyle = hexA(r() > 0.5 ? p.spice : p.char, 0.35 + r() * 0.4)
    const s = 0.8 + r() * 1.6
    wrapped(x, (cx) => ctx.fillRect(cx, yy, s, s))
  }

  return canvas
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}
