/**
 * Döneri WebGL ile çizer: düz dokuyu koniye silindirik olarak sarar, böylece
 * dönerken yüzey kenarlara doğru sıkışır ve gerçek bir silindir gibi görünür.
 */
import type { MeatType } from "../colors"
import { createMeatTexture } from "./meat-texture"

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTavuk;
uniform sampler2D uEt;
uniform float uMix;      // 0 = tavuk, 1 = et
uniform float uRot;      // dönüş (tur)
uniform float uBottom;   // alttaki yarı genişlik oranı (üst = 0.5)
uniform float uHeat;     // ısıtıcı parlaklığı
uniform float uCut;      // bıçak geçerken taze kesim parlaması
uniform vec2 uCutY;      // kesim çizgilerinin u = 0 noktasındaki v değeri (başlangıç, şimdiki)
uniform float uCutSlope; // bıçak ağzının UV eğimi
uniform float uAspect;   // yükseklik / genişlik

void main() {
  float y = vUv.y;
  float hw = mix(0.5, uBottom, y);
  float nx = (vUv.x - 0.5) / hw;
  if (abs(nx) > 1.0) discard;
  float nz = sqrt(max(0.0, 1.0 - nx * nx));

  // Alt kenar elips: ortası aşağıda, yanları yukarıda
  float bottom = 0.968 + 0.032 * nz;
  if (y > bottom) discard;
  // Üst kenar elips (üst tabla bunu kapatır)
  float top = 0.03 - 0.03 * nz;
  if (y < top) discard;

  float theta = asin(nx);
  vec2 tuv = vec2(theta / 6.2831853 + uRot, y);
  vec3 col = mix(texture2D(uTavuk, tuv).rgb, texture2D(uEt, tuv).rgb, uMix);

  // Koni yüzey normali (yukarı doğru genişlediği için hafif yukarı bakar)
  vec3 n = normalize(vec3(nx, -0.16, nz));
  vec3 L = normalize(vec3(-0.45, -0.35, 0.82));
  float diff = max(dot(n, L), 0.0);
  col *= 0.3 + 0.72 * diff;

  // Arkadaki ısıtıcıdan gelen turuncu kenar ışığı
  float rim = pow(1.0 - nz, 2.2);
  col += vec3(1.0, 0.42, 0.1) * rim * 0.75 * uHeat;

  // Yağ parlaması
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float spec = pow(max(dot(n, H), 0.0), 28.0) * smoothstep(0.25, 0.75, lum);
  col += vec3(1.0, 0.88, 0.7) * spec * 0.18;

  // Çapraz bıçağın geçtiği ön-sağ yüzde taze kesim (ağız çizgisi: v = c + s*u)
  float l0 = uCutY.x + uCutSlope * vUv.x;
  float l1 = uCutY.y + uCutSlope * vUv.x;
  float cutBand = smoothstep(-0.45, 0.1, nx)
    * smoothstep(l0 - 0.004, l0 + 0.012, y)
    * (1.0 - smoothstep(l1 - 0.006, l1, y));
  vec3 fresh = col * 1.2 + vec3(0.06, 0.035, 0.0);
  fresh += vec3(1.0, 0.9, 0.75) * pow(max(dot(n, H), 0.0), 10.0) * 0.08;
  col = mix(col, fresh, uCut * cutBand);

  // Kenar yumuşatma
  float a = (1.0 - smoothstep(0.985, 1.0, abs(nx))) * (1.0 - smoothstep(bottom - 0.006, bottom, y));
  gl_FragColor = vec4(col * a, a);
}`

export type ConeState = {
  /** 0 = tavuk, 1 = et */
  mix: number
  heat: number
  cut: number
  cutY0: number
  cutY1: number
}

export function createConeRenderer(
  canvas: HTMLCanvasElement,
  bottomRatio: number,
  cutSlope = 0
) {
  const gl = canvas.getContext("webgl", {
    premultipliedAlpha: true,
    antialias: true,
    alpha: true,
  })
  if (!gl) return null

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(s))
      return null
    }
    return s
  }
  const vs = compile(gl.VERTEX_SHADER, VERT)
  const fs = compile(gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()!
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  )
  const aPos = gl.getAttribLocation(prog, "aPos")
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  const loadTexture = (unit: number, meat: MeatType) => {
    const tex = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, createMeatTexture(meat))
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  }
  loadTexture(0, "tavuk")
  loadTexture(1, "et")

  const u = (name: string) => gl.getUniformLocation(prog, name)
  gl.uniform1i(u("uTavuk"), 0)
  gl.uniform1i(u("uEt"), 1)
  gl.uniform1f(u("uBottom"), bottomRatio)
  gl.uniform1f(u("uCutSlope"), cutSlope)
  const uMix = u("uMix")
  const uRot = u("uRot")
  const uHeat = u("uHeat")
  const uCut = u("uCut")
  const uCutY = u("uCutY")
  const uAspect = u("uAspect")

  gl.clearColor(0, 0, 0, 0)

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(canvas.clientWidth * dpr)
    const h = Math.round(canvas.clientHeight * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform1f(uAspect, h / Math.max(w, 1))
  }

  const render = (rotation: number, s: ConeState) => {
    resize()
    gl.uniform1f(uMix, s.mix)
    gl.uniform1f(uRot, rotation)
    gl.uniform1f(uHeat, s.heat)
    gl.uniform1f(uCut, s.cut)
    gl.uniform2f(uCutY, s.cutY0, s.cutY1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }

  // Bağlamı bilerek kapatmıyoruz: React aynı tuvali yeniden bağlayabilir
  // (StrictMode) ve kapatılmış bir bağlam geri döner.
  const dispose = () => {
    gl.deleteProgram(prog)
  }

  return { render, dispose }
}
