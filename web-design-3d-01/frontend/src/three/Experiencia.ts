// Motor de la experiencia: renderer, postproceso, cámara guiada por scroll,
// escenas de luz (domótica) y proyección de hotspots a pantalla.
import * as THREE from 'three'
import gsap from 'gsap'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { construirCasa, type Casa, type Zona } from './casa'
import { cieloUniforms } from './shaders'
import { PARADAS, camaraEn, indiceDesde } from './recorrido'

export type NombreEscena = 'dia' | 'atardecer' | 'noche'

interface Escena {
  alto: string; horizonte: string; sol: string; monteLejos: string; monteCerca: string
  solDir: [number, number, number]; solInt: number; hemi: number; ambiente: number
  interior: number; exterior: number; noche: number; exposicion: number; niebla: string
}

const ESCENAS: Record<NombreEscena, Escena> = {
  atardecer: {
    alto: '#1d2b4f', horizonte: '#f2a45c', sol: '#ffb06a', monteLejos: '#6d5a6c', monteCerca: '#2a2230',
    solDir: [0.32, 0.045, -1], solInt: 1.1, hemi: 0.3, ambiente: 0.9, interior: 1, exterior: 1, noche: 0, exposicion: 1.0, niebla: '#6b5a5a',
  },
  noche: {
    alto: '#03060f', horizonte: '#16203a', sol: '#7f97d8', monteLejos: '#151a2a', monteCerca: '#07080d',
    solDir: [-0.4, 0.35, -1], solInt: 0.25, hemi: 0.08, ambiente: 0.5, interior: 1.15, exterior: 1.25, noche: 1, exposicion: 1.1, niebla: '#0b0f1a',
  },
  dia: {
    alto: '#3b78c9', horizonte: '#cfe1ee', sol: '#fff1d8', monteLejos: '#8ea2b4', monteCerca: '#3f5246',
    solDir: [0.5, 0.75, -0.6], solInt: 2.6, hemi: 1.0, ambiente: 1.8, interior: 0.3, exterior: 0.05, noche: 0, exposicion: 0.9, niebla: '#a9bccb',
  },
}

/**
 * Entorno para reflejos: una sala oscura y cálida con tiras de luz y un ventanal
 * al atardecer. Sustituye a RoomEnvironment, cuyas lámparas blancas se
 * reflejaban en el piso pulido como un destello en ángulos rasantes.
 */
function entornoCalido(): THREE.Scene {
  const s = new THREE.Scene()
  s.add(new THREE.Mesh(new THREE.BoxGeometry(24, 8, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.038, 0.03), side: THREE.BackSide })))
  const panel = (w: number, h: number, pos: [number, number, number], rotY: number, color: THREE.Color) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }))
    m.position.set(...pos)
    m.rotation.y = rotY
    s.add(m)
  }
  const calido = new THREE.Color(1, 0.62, 0.32).multiplyScalar(2.2)
  panel(22, 0.15, [0, 3.7, -11.5], 0, calido)
  panel(22, 0.15, [0, 3.7, 11.5], 0, calido)
  panel(22, 0.15, [-11.5, 3.7, 0], Math.PI / 2, calido)
  panel(22, 0.15, [11.5, 3.7, 0], Math.PI / 2, calido)
  panel(12, 4, [0, 0.5, -11.9], 0, new THREE.Color(0.9, 0.55, 0.32))
  return s
}

export interface Hotspot { id: string; punto: string; titulo: string; texto: string; parada: number; accion?: 'chimenea' | 'cine' | 'musica' | 'luces' }

export const HOTSPOTS: Hotspot[] = [
  { id: 'h-cornisa', punto: 'cornisa', titulo: 'Luz de cornisa', texto: 'Tiras LED ocultas que bañan la madera sin deslumbrar.', parada: 0, accion: 'luces' },
  { id: 'h-chimenea', punto: 'chimenea', titulo: 'Chimenea lineal', texto: 'Se enciende con la escena "Llegada". Tócala para probarla.', parada: 1, accion: 'chimenea' },
  { id: 'h-tv', punto: 'tv', titulo: 'Pantalla 85"', texto: 'Integrada en la piedra, sin cables a la vista.', parada: 1 },
  { id: 'h-pantalla', punto: 'pantalla', titulo: 'Proyección 4K', texto: 'Pantalla de 6,4 m. La sala se atenúa sola al empezar.', parada: 2, accion: 'cine' },
  { id: 'h-altavoz', punto: 'altavoz', titulo: 'Altavoces ocultos', texto: 'Audio envolvente 9.2.4 en el techo. Tócalo para oírlo "ver".', parada: 3, accion: 'musica' },
  { id: 'h-techo', punto: 'techoSala', titulo: 'Escenas de luz', texto: 'Cada circuito se programa por hora y por estado de ánimo.', parada: 4, accion: 'luces' },
  { id: 'h-panel', punto: 'panel', titulo: 'Panel táctil', texto: 'Escenas, clima y seguridad desde la pared o el móvil.', parada: 5 },
  { id: 'h-rack', punto: 'rack', titulo: 'Armario técnico', texto: 'Red, audio y control centralizados y monitorizados.', parada: 5 },
  { id: 'h-piscina', punto: 'piscina', titulo: 'Piscina infinita', texto: 'Iluminación subacuática sincronizada con la escena.', parada: 6 },
  { id: 'h-lounge', punto: 'lounge', titulo: 'Fuego exterior', texto: 'Chimenea y pantalla exteriores, resistentes a la intemperie.', parada: 6, accion: 'chimenea' },
]

export interface ProyeccionHotspot { id: string; x: number; y: number; visible: boolean }

export class Experiencia {
  readonly renderer: THREE.WebGLRenderer
  readonly escena = new THREE.Scene()
  readonly camara = new THREE.PerspectiveCamera(56, 1, 0.05, 1200)
  private composer: EffectComposer
  private bloom: UnrealBloomPass
  private ao: GTAOPass
  private final: ShaderPass
  private casa: Casa
  private reloj = new THREE.Clock()

  /** Estado que el usuario controla desde la interfaz. */
  readonly estado = {
    progreso: 0, luces: 1, chimenea: true, cine: true, musica: false,
    interior: 1, exterior: 1,
  }
  private indiceSuave = 0
  private raton = new THREE.Vector2()
  private ratonSuave = new THREE.Vector2()
  private pos = new THREE.Vector3()
  private mira = new THREE.Vector3()
  private tmp = new THREE.Vector3()
  private dpr = 1
  private muestras: number[] = []
  private parado = false

  onFrame?: (indice: number) => void

  constructor(private lienzo: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' })
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1
    this.dpr = Math.min(window.devicePixelRatio, 1.75)
    this.renderer.setPixelRatio(this.dpr)

    RectAreaLightUniformsLib.init()
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.escena.environment = pmrem.fromScene(entornoCalido(), 0.03).texture
    this.escena.environmentIntensity = ESCENAS.atardecer.ambiente

    this.casa = construirCasa()
    this.escena.add(this.casa.grupo)
    this.escena.fog = new THREE.Fog(ESCENAS.atardecer.niebla, 40, 160)

    // Postproceso: AO de contacto → bloom de las luces → grano/viñeta → salida
    this.composer = new EffectComposer(this.renderer)
    this.composer.addPass(new RenderPass(this.escena, this.camara))
    this.ao = new GTAOPass(this.escena, this.camara, 512, 512)
    this.ao.blendIntensity = 0.9
    this.ao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.5, thickness: 1, scale: 1 })
    this.composer.addPass(this.ao)
    this.bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.38, 0.4, 1.0)
    this.composer.addPass(this.bloom)
    this.final = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uVin: { value: 0.32 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `
        uniform sampler2D tDiffuse; uniform float uT, uVin; varying vec2 vUv;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uT) * 43758.5453); }
        void main(){
          vec2 d = vUv - .5;
          float ab = dot(d, d) * .006;
          vec3 c = vec3(texture2D(tDiffuse, vUv + d * ab).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d * ab).b);
          c *= 1. - uVin * smoothstep(.25, .95, length(d * vec2(1.1, 1.)));
          c += (h(vUv * 917.) - .5) * .035 * (1. - c * .5);
          gl_FragColor = vec4(max(c, 0.), 1.);
        }`,
    })
    this.composer.addPass(this.final)
    this.composer.addPass(new OutputPass())

    this.aplicarEscena('atardecer', 0)
    this.redimensionar()
    window.addEventListener('resize', this.redimensionar)
    window.addEventListener('pointermove', this.alMoverRaton)
  }

  /** Compila shaders y renderiza un par de cuadros antes de mostrar la escena. */
  async preparar() {
    camaraEn(0, this.pos, this.mira)
    this.camara.position.copy(this.pos)
    this.camara.lookAt(this.mira)
    await this.renderer.compileAsync(this.escena, this.camara)
    this.composer.render()
    this.renderer.setAnimationLoop(this.cuadro)
  }

  setProgreso(p: number) { this.estado.progreso = p }

  aplicarEscena(nombre: NombreEscena, duracion = 1.6) {
    const e = ESCENAS[nombre]
    const u = cieloUniforms
    const col = (c: THREE.Color, hex: string) => {
      const d = new THREE.Color(hex)
      gsap.to(c, { r: d.r, g: d.g, b: d.b, duration: duracion, ease: 'power2.inOut' })
    }
    col(u.uAlto.value, e.alto)
    col(u.uHorizonte.value, e.horizonte)
    col(u.uSolColor.value, e.sol)
    col(u.uMonteLejos.value, e.monteLejos)
    col(u.uMonteCerca.value, e.monteCerca)
    col(this.casa.sol.color, e.sol)
    col((this.escena.fog as THREE.Fog).color, e.niebla)
    const dir = new THREE.Vector3(...e.solDir).normalize()
    gsap.to(u.uSolDir.value, { x: dir.x, y: dir.y, z: dir.z, duration: duracion, ease: 'power2.inOut' })
    gsap.to(u.uNoche, { value: e.noche, duration: duracion })
    gsap.to(this.casa.sol, { intensity: e.solInt, duration: duracion })
    gsap.to(this.casa.hemi, { intensity: e.hemi, duration: duracion })
    gsap.to(this.escena, { environmentIntensity: e.ambiente, duration: duracion })
    gsap.to(this.renderer, { toneMappingExposure: e.exposicion, duration: duracion })
    gsap.to(this.estado, { interior: e.interior, exterior: e.exterior, duration: duracion })
  }

  setLuces(k: number) { gsap.to(this.estado, { luces: k, duration: 0.6 }) }
  setChimenea(on: boolean) { this.estado.chimenea = on; gsap.to(this.casa.fuego, { value: on ? 1 : 0, duration: on ? 1.5 : 0.8 }) }
  setCine(on: boolean) { this.estado.cine = on; gsap.to(this.casa.brilloPantalla, { value: on ? 1 : 0, duration: 1.2 }) }
  setMusica(on: boolean) { this.estado.musica = on }

  /** Proyecta los hotspots a coordenadas de pantalla (px). */
  proyectarHotspots(salida: ProyeccionHotspot[]) {
    const w = this.lienzo.clientWidth, h = this.lienzo.clientHeight
    salida.length = 0
    for (const hs of HOTSPOTS) {
      const p = this.casa.puntos[hs.punto]
      if (!p) continue
      this.tmp.copy(p).project(this.camara)
      const cerca = Math.abs(this.indiceSuave - hs.parada) < 0.32
      const dentro = this.tmp.z < 1 && Math.abs(this.tmp.x) < 0.92 && Math.abs(this.tmp.y) < 0.85
      salida.push({ id: hs.id, x: (this.tmp.x * 0.5 + 0.5) * w, y: (-this.tmp.y * 0.5 + 0.5) * h, visible: cerca && dentro })
    }
  }

  /** Renderiza una parada (con postproceso) y devuelve un recorte vertical como imagen. */
  capturar(indice: number, ancho = 520, alto = 680): string {
    camaraEn(indice, this.pos, this.mira)
    this.camara.position.copy(this.pos)
    this.camara.lookAt(this.mira)
    this.casa.cielo.position.copy(this.camara.position)
    this.casa.aplicarLuces(this.factores(indice), 0, this.reloj.elapsedTime)
    this.composer.render()
    // se copia en la misma tarea, antes de que el navegador limpie el búfer
    const src = this.renderer.domElement
    const ratio = ancho / alto
    const sh = src.height, sw = Math.min(src.width, sh * ratio)
    const c = document.createElement('canvas')
    c.width = ancho
    c.height = alto
    c.getContext('2d')!.drawImage(src, (src.width - sw) / 2, 0, sw, sh, 0, 0, ancho, alto)
    return c.toDataURL('image/jpeg', 0.85)
  }

  destruir() {
    this.parado = true
    this.renderer.setAnimationLoop(null)
    window.removeEventListener('resize', this.redimensionar)
    window.removeEventListener('pointermove', this.alMoverRaton)
    this.renderer.dispose()
  }

  // ───────────── internos ─────────────

  private alMoverRaton = (e: PointerEvent) => {
    this.raton.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
  }

  private redimensionar = () => {
    const w = this.lienzo.clientWidth || window.innerWidth
    const h = this.lienzo.clientHeight || window.innerHeight
    this.camara.aspect = w / h
    // en pantallas verticales se abre el campo de visión para no perder la escena
    this.camara.fov = w / h < 1 ? 72 : 56
    this.camara.updateProjectionMatrix()
    this.renderer.setPixelRatio(this.dpr)
    this.renderer.setSize(w, h, false)
    this.composer.setPixelRatio(this.dpr)
    this.composer.setSize(w, h)
  }

  private factores(indice: number): Record<Zona, number> {
    const e = this.estado
    const base = e.luces
    const cercaCine = 1 - THREE.MathUtils.smoothstep(Math.abs(indice - 2.5), 0.6, 1.4)
    return {
      pasillo: base * e.interior,
      sala: base * e.interior,
      // la sala de cine se atenúa sola al llegar (si la proyección está encendida)
      cine: base * e.interior * (e.cine ? 1 - 0.55 * cercaCine : 1),
      exterior: base * e.exterior,
    }
  }

  private cuadro = () => {
    if (this.parado) return
    const dt = Math.min(this.reloj.getDelta(), 0.1)
    const t = this.reloj.elapsedTime

    // cámara: el scroll ya llega suavizado por Lenis; aquí un último amortiguado
    const objetivo = indiceDesde(this.estado.progreso)
    this.indiceSuave += (objetivo - this.indiceSuave) * (1 - Math.exp(-dt * 6))
    camaraEn(this.indiceSuave, this.pos, this.mira)
    // mirada libre con el ratón (parallax sutil) y respiración de cámara
    this.ratonSuave.lerp(this.raton, 1 - Math.exp(-dt * 3))
    this.camara.position.copy(this.pos)
    this.camara.position.y += Math.sin(t * 0.6) * 0.015
    this.camara.lookAt(this.mira)
    this.camara.rotateY(-this.ratonSuave.x * 0.09)
    this.camara.rotateX(-this.ratonSuave.y * 0.05)
    this.casa.cielo.position.copy(this.camara.position)
    // el sol (luz direccional) sigue la posición del sol dibujado en el cielo
    this.casa.sol.position.copy(this.casa.sol.target.position).addScaledVector(cieloUniforms.uSolDir.value, 80)

    // domótica: zonas de luz, barrido en "Iluminación", ondas en "Sonido"
    const i = this.indiceSuave
    const barrido = 1 - THREE.MathUtils.smoothstep(Math.abs(i - 4), 0.25, 0.7)
    const sonido = 1 - THREE.MathUtils.smoothstep(Math.abs(i - 3), 0.2, 0.8)
    this.casa.nivelOndas.value = Math.max(this.estado.musica ? 1 : 0, 0.12 + 0.88 * sonido)
    this.casa.aplicarLuces(this.factores(i), barrido, t)
    this.casa.actualizar(t, dt)
    ;(this.final.uniforms.uT as { value: number }).value = t % 10

    this.composer.render(dt)
    this.vigilarRendimiento(dt)
    this.onFrame?.(i)
  }

  /** Calidad adaptativa: si el equipo no llega a ~45 fps, baja resolución y luego AO. */
  private vigilarRendimiento(dt: number) {
    this.muestras.push(dt)
    if (this.muestras.length < 90) return
    const media = this.muestras.reduce((a, b) => a + b, 0) / this.muestras.length
    this.muestras.length = 0
    if (media > 1 / 45) {
      if (this.dpr > 1) {
        this.dpr = Math.max(1, this.dpr - 0.25)
        this.redimensionar()
      } else if (this.ao.enabled) {
        this.ao.enabled = false
      }
    }
  }

  get paradas() { return PARADAS }
}
