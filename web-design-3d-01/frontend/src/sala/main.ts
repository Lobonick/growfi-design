import '../style.css'
import './sala.css'
import Lenis from 'lenis'
import { Sala } from './escena'
import { RECURSOS, TEXTOS, type Codigo } from './textos'

const guardado = localStorage.getItem('growfi-living-idioma') as Codigo | null
const idioma: Codigo = guardado && guardado in TEXTOS ? guardado : 'es'
const t = TEXTOS[idioma]
document.documentElement.lang = idioma

const $ = (id: string) => document.getElementById(id)!
$('volver').textContent = `← ${t.volver}`
$('sello').textContent = t.sello
$('txt-cargando').textContent = t.cargando
$('pista').textContent = t.pista

// Una sección de pantalla completa por parada; la última lleva los créditos.
const contenedor = $('paradas')
t.paradas.forEach((p, i) => {
  const s = document.createElement('section')
  s.className = 'parada'
  const final = i === t.paradas.length - 1
  s.innerHTML = `
    <article class="ficha vidrio ${i % 2 ? 'derecha' : ''}">
      <span class="etiqueta">${p.eyebrow}</span>
      <h1>${p.titulo} <em>${p.cursiva}</em></h1>
      <p class="texto">${p.texto}</p>
      ${final ? `<h2 class="etiqueta">${t.creditos}</h2><ul class="creditos">${RECURSOS.map((r) =>
        `<li><a href="https://polyhaven.com/a/${r.id}" target="_blank" rel="noopener">${r.nombre}</a></li>`).join('')}</ul>
        <p class="licencia">${t.licencia} · <a href="https://polyhaven.com/license" target="_blank" rel="noopener">polyhaven.com</a></p>` : ''}
    </article>`
  contenedor.appendChild(s)
})

const sala = new Sala($('lienzo') as HTMLCanvasElement)
sala.onCarga = (p) => { ($('carga') as HTMLElement).style.width = `${Math.round(p * 100)}%` }

const fichas = [...document.querySelectorAll<HTMLElement>('.ficha')]
const lenis = new Lenis({ lerp: 0.09 })
function alDesplazar({ progress }: { progress: number }) {
  sala.irA(progress)
  const x = progress * (fichas.length - 1)
  fichas.forEach((f, i) => {
    const v = Math.max(0, 1 - Math.abs(x - i) * 2.2)
    f.style.opacity = String(v)
    f.style.transform = `translateY(${(i - x) * 50}px)`
    f.style.pointerEvents = v > 0.5 ? 'auto' : 'none'
  })
  $('pista').style.opacity = String(Math.max(0, 1 - progress * 8))
}
lenis.on('scroll', alDesplazar)
requestAnimationFrame(function bucle(ms) { lenis.raf(ms); requestAnimationFrame(bucle) })

sala.cargar().then(() => {
  sala.arrancar()
  alDesplazar({ progress: lenis.progress || 0 })
  $('cargador').classList.add('fuera')
  if (import.meta.env.DEV) Object.assign(window, { __sala: sala, __lenis: lenis })
})
