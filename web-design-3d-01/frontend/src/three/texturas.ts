// Texturas procedurales (canvas). Ningún archivo de imagen que descargar:
// la escena completa pesa lo que pesa su JavaScript.
import * as THREE from 'three'

type Dibujo = (img: ImageData, w: number, h: number) => void

function crear(w: number, h: number, dibujar: Dibujo, color = true): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(w, h)
  dibujar(img, w, h)
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  if (color) t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

// Ruido de valor 2D, periódico en `periodo` para que la textura sea repetible.
function hash(x: number, y: number, s: number) {
  const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
  return n - Math.floor(n)
}
function ruido(x: number, y: number, periodo: number, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const p = (a: number) => ((a % periodo) + periodo) % periodo
  const a = hash(p(xi), p(yi), s), b = hash(p(xi + 1), p(yi), s)
  const c = hash(p(xi), p(yi + 1), s), d = hash(p(xi + 1), p(yi + 1), s)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
function fbm(x: number, y: number, periodo: number, s = 0, oct = 4) {
  let t = 0, amp = 0.5, f = 1
  for (let i = 0; i < oct; i++) { t += amp * ruido(x * f, y * f, periodo * f, s + i); amp *= 0.5; f *= 2 }
  return t
}

function hex(c: string): [number, number, number] {
  const n = parseInt(c.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Madera de vetas verticales, en tablas de `tablas` piezas por textura. */
export function texMadera(base = '#6b4428', semilla = 1, tablas = 4): THREE.CanvasTexture {
  const [r0, g0, b0] = hex(base)
  return crear(512, 1024, (img, w, h) => {
    const ancho = w / tablas
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const tabla = Math.floor(x / ancho)
        const tinte = 0.86 + 0.28 * hash(tabla, 3, semilla)
        const lx = x + tabla * 91.3
        const onda = fbm(lx / 64, y / 256, 8 * 4, semilla, 3) * 30
        const g = lx + onda
        let v = 0.72 + 0.12 * Math.sin(g * 0.31) + 0.08 * Math.sin(g * 1.37 + semilla) + 0.1 * (fbm(lx / 6, y / 90, 1000, semilla + 7, 2) - 0.5)
        v *= tinte
        if (x % ancho < 1.5) v *= 0.45 // junta entre tablas
        const i = (y * w + x) * 4
        img.data[i] = Math.min(255, r0 * v)
        img.data[i + 1] = Math.min(255, g0 * v)
        img.data[i + 2] = Math.min(255, b0 * v)
        img.data[i + 3] = 255
      }
    }
  })
}

/** Piedra/porcelanato de gran formato con juntas finas. */
export function texPiedra(base = '#8c8275', semilla = 3, losas = 2): THREE.CanvasTexture {
  const [r0, g0, b0] = hex(base)
  const N = 512
  return crear(N, N, (img) => {
    const l = N / losas
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const losa = Math.floor(x / l) + Math.floor(y / l) * 7
        let v = 0.9 + 0.1 * hash(losa, 1, semilla)
        v *= 0.82 + 0.3 * fbm(x / 64, y / 64, 8, semilla, 5)
        v += 0.05 * (fbm(x / 8, y / 8, 64, semilla + 5, 2) - 0.5)
        if (x % l < 1 || y % l < 1) v *= 0.55
        const i = (y * N + x) * 4
        img.data[i] = Math.min(255, r0 * v)
        img.data[i + 1] = Math.min(255, g0 * v)
        img.data[i + 2] = Math.min(255, b0 * v)
        img.data[i + 3] = 255
      }
    }
  })
}

/** Tela/tejido suave para sofás, butacas y alfombras. */
export function texTela(base = '#cfc6b8', semilla = 5): THREE.CanvasTexture {
  const [r0, g0, b0] = hex(base)
  const N = 256
  return crear(N, N, (img) => {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        let v = 0.9 + 0.08 * Math.sin(x * 1.6) * Math.sin(y * 1.6)
        v += 0.1 * (fbm(x / 16, y / 16, 16, semilla, 3) - 0.5)
        const i = (y * N + x) * 4
        img.data[i] = Math.min(255, r0 * v)
        img.data[i + 1] = Math.min(255, g0 * v)
        img.data[i + 2] = Math.min(255, b0 * v)
        img.data[i + 3] = 255
      }
    }
  })
}

/** Mapa de rugosidad genérico (no color). */
export function texRugosidad(semilla = 9, min = 0.35, max = 0.75): THREE.CanvasTexture {
  const N = 256
  return crear(N, N, (img) => {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const v = (min + (max - min) * fbm(x / 32, y / 32, 8, semilla, 4)) * 255
        const i = (y * N + x) * 4
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v
        img.data[i + 3] = 255
      }
    }
  }, false)
}

/** Pantalla del panel táctil: una interfaz de domótica dibujada en canvas. */
export function texPanel(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 340
  const x = c.getContext('2d')!
  const g = x.createLinearGradient(0, 0, 0, 340)
  g.addColorStop(0, '#1b1712')
  g.addColorStop(1, '#0c0a08')
  x.fillStyle = g
  x.fillRect(0, 0, 512, 340)
  x.fillStyle = '#e9dcc6'
  x.font = '300 64px sans-serif'
  x.fillText('19:42', 32, 90)
  x.font = '22px sans-serif'
  x.fillStyle = '#a8977d'
  x.fillText('Escena · Atardecer', 34, 130)
  const btn = ['Llegada', 'Cine', 'Cena', 'Noche']
  btn.forEach((b, i) => {
    const bx = 32 + (i % 2) * 230, by = 170 + Math.floor(i / 2) * 76
    x.fillStyle = i === 0 ? '#d9a35b' : '#2a241c'
    x.beginPath()
    x.roundRect(bx, by, 210, 60, 14)
    x.fill()
    x.fillStyle = i === 0 ? '#1b1308' : '#d8c8ad'
    x.font = '24px sans-serif'
    x.fillText(b, bx + 22, by + 39)
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
