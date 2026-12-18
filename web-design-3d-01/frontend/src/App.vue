<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { Experiencia, type NombreEscena, type Hotspot } from '@/three/Experiencia'
import { PARADAS } from '@/three/recorrido'
import { cargarEspacios } from '@/services/api'
import { espaciosEn, type Espacio } from '@/datos/espacios'
import { idioma, T } from '@/idiomas'
import SelectorIdioma from '@/components/SelectorIdioma.vue'
import PanelDomotica from '@/components/PanelDomotica.vue'
import CapaHotspots from '@/components/CapaHotspots.vue'
import SeccionTecnologia from '@/components/SeccionTecnologia.vue'
import SeccionContacto from '@/components/SeccionContacto.vue'

gsap.registerPlugin(ScrollTrigger)

const N = PARADAS.length
const lienzo = ref<HTMLCanvasElement>()
const tour = ref<HTMLElement>()
const capa = ref<InstanceType<typeof CapaHotspots>>()
const exp = shallowRef<Experiencia>()
const espacios = ref<Espacio[]>(espaciosEn(idioma.value))
watch(idioma, async (i) => { espacios.value = espaciosEn(i); espacios.value = await cargarEspacios(i) })
const indice = ref(0)
const listo = ref(false)
const carga = ref(0)
const sinWebGL = ref(false)

// estado de domótica (la fuente de verdad para la UI)
const escena = ref<NombreEscena>('atardecer')
const luces = ref(1)
const chimenea = ref(true)
const cine = ref(true)
const musica = ref(false)
watch(escena, (v) => exp.value?.aplicarEscena(v))
watch(luces, (v) => exp.value?.setLuces(v))
watch(chimenea, (v) => exp.value?.setChimenea(v))
watch(cine, (v) => exp.value?.setCine(v))
watch(musica, (v) => exp.value?.setMusica(v))

// imágenes renderizadas desde la escena; los textos salen del diccionario
const imagenes = ref<string[]>(['', '', '', '', ''])
const PARADAS_TARJETAS = [2, 3, 4, 5, 6]
const tarjetas = computed(() => T.value.tec.tarjetas.map(([titulo, texto], i) => ({ titulo, texto, imagen: imagenes.value[i], parada: PARADAS_TARJETAS[i] })))

let lenis: Lenis | undefined
let disparador: ScrollTrigger | undefined
let observador: IntersectionObserver | undefined

/** Opacidad de cada tarjeta según la distancia de la cámara a su parada. */
function visibilidad(i: number) {
  const d = Math.abs(indice.value - i)
  return Math.max(0, Math.min(1, 1 - (d - 0.1) / 0.2))
}
const activo = computed(() => Math.round(indice.value))
const ladoDerecho = (id: string) => id === 'sonido'

function irA(i: number) {
  if (!disparador || !lenis) return
  const y = disparador.start + (disparador.end - disparador.start) * (i / (N - 1))
  lenis.scrollTo(y, { duration: 1.6 + Math.abs(i - indice.value) * 0.35, easing: (t: number) => 1 - Math.pow(1 - t, 3) })
}
function saltarRecorrido() { lenis?.scrollTo('#tecnologia', { duration: 1.6 }) }

const ordenEscenas: NombreEscena[] = ['atardecer', 'noche', 'dia']
function alAccion(a: NonNullable<Hotspot['accion']>) {
  if (a === 'chimenea') chimenea.value = !chimenea.value
  else if (a === 'cine') cine.value = !cine.value
  else if (a === 'musica') musica.value = !musica.value
  else escena.value = ordenEscenas[(ordenEscenas.indexOf(escena.value) + 1) % 3]
}

function teclado(e: KeyboardEvent) {
  if (!disparador || window.scrollY > disparador.end) return
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); irA(Math.min(N - 1, activo.value + 1)) }
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); irA(Math.max(0, activo.value - 1)) }
}

onMounted(async () => {
  const barra = gsap.to(carga, { value: 0.85, duration: 2.2, ease: 'power2.out' })
  cargarEspacios(idioma.value).then((e) => (espacios.value = e))

  let e: Experiencia
  try {
    e = new Experiencia(lienzo.value!)
  } catch {
    sinWebGL.value = true
    return
  }
  exp.value = e
  if (import.meta.env.DEV) (window as unknown as { __exp: Experiencia }).__exp = e
  e.onFrame = (i) => {
    indice.value = i
    capa.value?.actualizar(e)
  }
  await e.preparar()

  // imágenes de las tarjetas: renders de la propia escena
  imagenes.value = PARADAS_TARJETAS.map((p) => e.capturar(p))

  barra.kill()
  gsap.to(carga, { value: 1, duration: 0.4, onComplete: () => { listo.value = true } })

  lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)

  disparador = ScrollTrigger.create({
    trigger: tour.value!,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (s) => e.setProgreso(s.progress),
  })

  // apariciones suaves de las secciones inferiores. Con IntersectionObserver y
  // una clase CSS: si la animación no llega a dispararse (salto directo con un
  // ancla, recarga a mitad de página), el contenido nunca se queda invisible.
  observador = new IntersectionObserver((entradas) => {
    for (const en of entradas) {
      if (en.isIntersecting || en.boundingClientRect.top < 0) {
        en.target.classList.add('visible')
        observador?.unobserve(en.target)
      }
    }
  }, { rootMargin: '0px 0px -8% 0px' })
  document.querySelectorAll('.revelar').forEach((el) => observador!.observe(el))
  window.addEventListener('keydown', teclado)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', teclado)
  observador?.disconnect()
  ScrollTrigger.getAll().forEach((s) => s.kill())
  lenis?.destroy()
  exp.value?.destruir()
})
</script>

<template>
  <!-- Pantalla de carga -->
  <Transition name="fundido">
    <div v-if="!listo" class="cargador">
      <p class="marca-grande">Growfi <em>Living</em></p>
      <div class="barra-carga"><span :style="{ transform: `scaleX(${carga})` }" /></div>
      <p class="etiqueta">{{ sinWebGL ? T.sinWebGL : T.cargando }}</p>
    </div>
  </Transition>

  <section ref="tour" class="tour" :style="{ height: `${N * 115}vh` }">
    <div class="escenario">
      <canvas ref="lienzo" class="lienzo" />

      <!-- Navegación superior -->
      <header class="nav">
        <a href="#" class="marca" aria-label="Inicio">
          <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" stroke-width="1" /><path d="M8 19 L16 10 L24 19 M11 16 V23 H21 V16" fill="none" stroke="currentColor" stroke-width="1.2" /></svg>
          <span><strong>GROWFI</strong><small>Living · {{ T.lema }}</small></span>
        </a>
        <nav class="menu vidrio">
          <a class="activo" href="#">{{ T.nav[0] }}</a>
          <a href="#tecnologia">{{ T.nav[1] }}</a>
          <a href="#tecnologia">{{ T.nav[2] }}</a>
          <a href="#contacto">{{ T.nav[3] }}</a>
        </nav>
        <div class="acciones">
          <a href="#contacto" class="pildora clara" @click.prevent="lenis?.scrollTo('#contacto')">{{ T.agendar }}</a>
          <a href="/sala.html" class="pildora linea sala-real">{{ T.salaReal }}</a>
          <button class="pildora linea" @click="saltarRecorrido">{{ T.saltar }}</button>
          <SelectorIdioma />
        </div>
      </header>

      <!-- Tarjetas de cada espacio -->
      <article
        v-for="(e, i) in espacios"
        :key="e.id"
        class="tarjeta vidrio"
        :class="{ derecha: ladoDerecho(e.id) }"
        :style="{ opacity: visibilidad(i), transform: `translateY(${(indice - i) * -60}px)`, pointerEvents: visibilidad(i) > 0.5 ? 'auto' : 'none' }"
        :aria-hidden="visibilidad(i) < 0.5"
      >
        <p class="etiqueta">{{ e.numero }} / {{ e.etiqueta }}</p>
        <h1>{{ e.titulo }} <em>{{ e.tituloCursiva }}</em></h1>
        <p class="texto">{{ e.texto }}</p>
        <div class="pie-tarjeta">
          <a v-if="e.id === 'final'" href="#contacto" class="enlace" @click.prevent="lenis?.scrollTo('#contacto')">{{ e.enlace }}</a>
          <button v-else class="enlace" @click="irA(Math.min(N - 1, i + 1))">{{ T.siguiente }}</button>
          <button class="pildora clara" @click="i < N - 1 ? irA(i + 1) : saltarRecorrido()">{{ i < N - 1 ? T.continuar : T.verServicios }}</button>
        </div>
      </article>

      <CapaHotspots ref="capa" @accion="alAccion" />

      <PanelDomotica
        :escena="escena" :luces="luces" :chimenea="chimenea" :cine="cine" :musica="musica"
        @escena="escena = $event" @luces="luces = $event" @chimenea="chimenea = $event" @cine="cine = $event" @musica="musica = $event"
      />

      <!-- Barra de espacios -->
      <footer class="barra">
        <div class="pista">
          <img src="/marca/growfi-software-sin-descriptor-negativo.svg" alt="Growfi" class="logo-pista" />
          <p class="etiqueta">{{ T.desplaza }}</p>
          <small>{{ T.flechas }}</small>
        </div>
        <ol class="espacios">
          <li class="relleno" :style="{ transform: `scaleX(${indice / (N - 1)})` }" aria-hidden="true" />
          <li v-for="(e, i) in espacios" :key="e.id">
            <button :class="{ activo: activo === i }" @click="irA(i)">
              <i />{{ e.etiqueta }}
            </button>
          </li>
        </ol>
      </footer>
    </div>
  </section>

  <SeccionTecnologia :tarjetas="tarjetas" @ir="irA" />
  <SeccionContacto />
</template>

<style scoped>
.cargador { position: fixed; inset: 0; z-index: 50; background: var(--fondo); display: grid; place-content: center; justify-items: center; gap: 1.6rem; }
.marca-grande { font-family: var(--serif); font-weight: 300; font-size: clamp(2.4rem, 6vw, 4.5rem); letter-spacing: -0.02em; }
.marca-grande em { color: var(--oro); }
.barra-carga { width: 220px; height: 1px; background: var(--borde); overflow: hidden; }
.barra-carga span { display: block; height: 100%; background: var(--crema); transform-origin: left; }
.fundido-leave-active { transition: opacity 1.2s ease; }
.fundido-leave-to { opacity: 0; }

.tour { position: relative; }
.escenario { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; }
.lienzo { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }

.nav { position: absolute; top: 0; left: 0; right: 0; z-index: 8; display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; padding: 1.4rem 1.6rem; }
.marca { display: flex; align-items: center; gap: 0.7rem; }
.marca strong { display: block; font-family: var(--serif); font-weight: 500; letter-spacing: 0.22em; font-size: 0.95rem; }
.marca small { display: block; font-size: 0.6rem; letter-spacing: 0.14em; color: var(--crema-2); text-transform: uppercase; }
.menu { display: flex; gap: 0.2rem; padding: 0.3rem; border-radius: 999px; }
.menu a { padding: 0.45rem 1rem; border-radius: 999px; font-size: 0.78rem; color: var(--crema-2); transition: 0.3s; }
.menu a:hover { color: var(--crema); }
.menu a.activo { background: var(--crema); color: #1a140e; }
.acciones { display: flex; gap: 0.5rem; justify-content: flex-end; align-items: center; }

.tarjeta { position: absolute; left: 3.2vw; top: 50%; margin-top: -11rem; width: min(400px, 88vw); border-radius: 22px; padding: 1.8rem 1.8rem 1.5rem; z-index: 5; will-change: transform, opacity; }
.tarjeta.derecha { left: auto; right: 3.2vw; }
.tarjeta h1 { font-family: var(--serif); font-weight: 400; font-size: clamp(1.9rem, 2.8vw, 2.6rem); line-height: 1.04; margin: 0.9rem 0 1rem; letter-spacing: -0.015em; }
.tarjeta h1 em { display: block; font-weight: 300; }
.texto { font-size: 0.9rem; line-height: 1.6; color: var(--crema-2); }
.pie-tarjeta { display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem; }
.enlace { font-size: 0.78rem; border-bottom: 1px solid var(--borde); padding-bottom: 2px; color: var(--crema-2); }
.enlace:hover { color: var(--crema); }

.barra { position: absolute; left: 0; right: 0; bottom: 0; z-index: 7; display: grid; grid-template-columns: 220px 1fr; align-items: end; gap: 2rem; padding: 1.2rem 1.6rem 1.4rem; background: linear-gradient(transparent, rgba(8, 6, 4, 0.75)); }
.logo-pista { display: block; height: 18px; width: auto; margin-bottom: 0.7rem; opacity: 0.9; }
.pista small { font-size: 0.68rem; color: var(--tenue); }
.espacios { position: relative; list-style: none; display: grid; grid-template-columns: repeat(8, 1fr); border-top: 1px solid var(--borde); }
.relleno { position: absolute; top: -1px; left: 0; right: 0; height: 1px; background: var(--crema); transform-origin: left; }
.espacios button { display: flex; flex-direction: column; align-items: flex-start; gap: 0.55rem; padding-top: 0.7rem; font-size: 0.72rem; color: var(--tenue); transition: color 0.3s; }
.espacios button i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; margin-top: -0.98rem; transition: 0.3s; }
.espacios button:hover, .espacios button.activo { color: var(--crema); }
.espacios button.activo i { background: var(--oro); box-shadow: 0 0 10px var(--oro); transform: scale(1.6); }

@media (max-width: 1380px) {
  .acciones button.linea { display: none; }
}
@media (max-width: 1150px) {
  .acciones .linea { display: none; }
}
@media (max-width: 900px) {
  .nav { grid-template-columns: 1fr auto; }
  .menu { display: none; }
  .acciones .linea { display: none; }
  .barra { grid-template-columns: 1fr; gap: 0.6rem; }
  .pista { display: none; }
  .espacios button { font-size: 0; gap: 0; }
  .espacios button.activo { font-size: 0.7rem; gap: 0.5rem; }
  .tarjeta { top: auto; bottom: 5.5rem; margin-top: 0; left: 4vw; right: 4vw; width: auto; padding: 1.3rem; }
  .tarjeta.derecha { left: 4vw; right: 4vw; }
  .tarjeta h1 { font-size: 1.7rem; }
  .texto { font-size: 0.82rem; }
}
</style>
