// Sala con modelos reales escaneados (Poly Haven, CC0): carcasa en código + muebles glTF + luz HDRI.
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

const BASE = '/modelos/polyhaven'
const ANCHO = 8, FONDO = 6, ALTO = 3 // sala de x[-4,4] · z[-3,3]

/** Dónde va cada mueble: posición del suelo, giro en Y (grados) y escala. */
const MUEBLES: { id: string; pos: [number, number, number]; giro?: number; escala?: number }[] = [
  { id: 'sofa_03', pos: [3.42, 0, 0.1], giro: -90 },
  { id: 'modern_coffee_table_01', pos: [2.15, 0, 0.1] },
  { id: 'modern_arm_chair_01', pos: [0.85, 0, -0.55], giro: 95 },
  { id: 'mid_century_lounge_chair', pos: [-2.55, 0, -1.75], giro: 35 },
  { id: 'side_table_01', pos: [-1.55, 0, -2.3] },
  { id: 'desk_lamp_arm_01', pos: [-1.62, 0.55, -2.3], giro: 150 },
  { id: 'wooden_display_shelves_01', pos: [-3.78, 0, 0.9], giro: 180 },
  { id: 'potted_plant_04', pos: [-3.78, 1.56, 0.55] },
  { id: 'pachira_aquatica_01', pos: [3.25, 0, -2.35], giro: 20 },
  { id: 'potted_plant_02', pos: [-3.35, 0, 2.45], escala: 1.3 },
  { id: 'modern_ceiling_lamp_01', pos: [2.15, ALTO - 1.17, 0.1] },
  { id: 'ornate_mirror_01', pos: [3.97, 1.95, 0.1], giro: -90, escala: 1.4 },
]

/** Recorrido de cámara: posición y punto al que mira en cada parada. */
const PARADAS: [THREE.Vector3, THREE.Vector3][] = [
  [new THREE.Vector3(0, 1.6, 2.75), new THREE.Vector3(0.2, 1.25, -3)],
  [new THREE.Vector3(0.05, 1.3, 1.25), new THREE.Vector3(3.2, 0.7, -0.15)],
  [new THREE.Vector3(-0.4, 1.4, 0.35), new THREE.Vector3(-2.7, 0.8, -2.3)],
  [new THREE.Vector3(-1.4, 1.45, 2.0), new THREE.Vector3(-3.8, 1.0, 0.7)],
  [new THREE.Vector3(3.45, 2.05, 2.8), new THREE.Vector3(-1.2, 0.6, -1.4)],
]

export class Sala {
  renderer: THREE.WebGLRenderer
  escena = new THREE.Scene()
  camara = new THREE.PerspectiveCamera(50, 1, 0.05, 200)
  private composer: EffectComposer
  private gestor = new THREE.LoadingManager()
  private curvaPos: THREE.CatmullRomCurve3
  private curvaMira: THREE.CatmullRomCurve3
  private progreso = 0
  private progresoSuave = 0
  private raton = new THREE.Vector2()
  private ratonSuave = new THREE.Vector2()
  private reloj = new THREE.Clock()

  onCarga?: (p: number) => void

  constructor(lienzo: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05

    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
    this.composer = new EffectComposer(this.renderer, rt)
    this.composer.addPass(new RenderPass(this.escena, this.camara))
    const ao = new GTAOPass(this.escena, this.camara, 512, 512)
    ao.blendIntensity = 1
    ao.updateGtaoMaterial({ radius: 0.5, distanceExponent: 1.5, thickness: 1, scale: 1 })
    this.composer.addPass(ao)
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.14, 0.4, 1.8))
    this.composer.addPass(new OutputPass())

    this.curvaPos = new THREE.CatmullRomCurve3(PARADAS.map((p) => p[0]), false, 'centripetal')
    this.curvaMira = new THREE.CatmullRomCurve3(PARADAS.map((p) => p[1]), false, 'centripetal')
    this.gestor.onProgress = (_u, hechos, total) => this.onCarga?.(hechos / total)

    this.construirCarcasa()
    this.redimensionar()
    window.addEventListener('resize', this.redimensionar)
    window.addEventListener('pointermove', (e) => this.raton.set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5))
  }

  get numeroParadas() { return PARADAS.length }

  /** Paredes, suelo, techo y ventanal: lo único hecho en código. */
  private construirCarcasa() {
    const tex = new THREE.TextureLoader(this.gestor)
    const pbr = (id: string, rx: number, ry: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
      const mapa = (m: string, color = false) => {
        const t = tex.load(`${BASE}/texturas/${id}_${m}.jpg`)
        t.wrapS = t.wrapT = THREE.RepeatWrapping
        t.repeat.set(rx, ry)
        t.anisotropy = 8
        if (color) t.colorSpace = THREE.SRGBColorSpace
        return t
      }
      return new THREE.MeshStandardMaterial({ map: mapa('diff', true), normalMap: mapa('nor_gl'), roughnessMap: mapa('rough'), ...extra })
    }

    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, FONDO), pbr('herringbone_parquet', 4, 3, { envMapIntensity: 0.8 }))
    suelo.rotation.x = -Math.PI / 2
    suelo.receiveShadow = true
    this.escena.add(suelo)

    const pared = pbr('beige_wall_001', 3, 1.2, { color: 0xf3ece2 })
    const techo = new THREE.MeshStandardMaterial({ color: 0xf4f0ea, roughness: 0.95 })
    const caja = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
      b.position.set(x, y, z)
      b.castShadow = b.receiveShadow = true
      this.escena.add(b)
      return b
    }
    const e = 0.2 // grosor de muro
    // pared del fondo con ventanal (x -2.6..2.6, y 0.35..2.65)
    const vx = 2.6, vy0 = 0.35, vy1 = 2.65
    caja(ANCHO / 2 - vx + e, ALTO, e, -(vx + (ANCHO / 2 - vx) / 2) - e / 2, ALTO / 2, -FONDO / 2 - e / 2, pared)
    caja(ANCHO / 2 - vx + e, ALTO, e, vx + (ANCHO / 2 - vx) / 2 + e / 2, ALTO / 2, -FONDO / 2 - e / 2, pared)
    caja(vx * 2, vy0, e, 0, vy0 / 2, -FONDO / 2 - e / 2, pared)
    caja(vx * 2, ALTO - vy1, e, 0, (ALTO + vy1) / 2, -FONDO / 2 - e / 2, pared)
    caja(e, ALTO, FONDO + 2 * e, -ANCHO / 2 - e / 2, ALTO / 2, 0, pared)
    caja(e, ALTO, FONDO + 2 * e, ANCHO / 2 + e / 2, ALTO / 2, 0, pared)
    caja(ANCHO + 2 * e, ALTO, e, 0, ALTO / 2, FONDO / 2 + e / 2, pared)
    const t = caja(ANCHO + 2 * e, e, FONDO + 2 * e, 0, ALTO + e / 2, 0, techo)
    t.castShadow = true

    // carpintería del ventanal: marco negro mate y montantes
    const marco = new THREE.MeshStandardMaterial({ color: 0x1b1a18, roughness: 0.45, metalness: 0.6 })
    const zv = -FONDO / 2 - 0.02
    caja(vx * 2 + 0.08, 0.06, 0.09, 0, vy0, zv, marco)
    caja(vx * 2 + 0.08, 0.06, 0.09, 0, vy1, zv, marco)
    for (const x of [-vx, -vx / 3, vx / 3, vx]) caja(0.05, vy1 - vy0, 0.09, x, (vy0 + vy1) / 2, zv, marco)
    caja(vx * 2, 0.04, 0.07, 0, 2.05, zv, marco)
    // vidrio muy sutil (solo reflejo)
    const vidrio = new THREE.Mesh(
      new THREE.PlaneGeometry(vx * 2, vy1 - vy0),
      new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.08, envMapIntensity: 0.6 }),
    )
    vidrio.position.set(0, (vy0 + vy1) / 2, zv)
    this.escena.add(vidrio)

    // rodapié
    const rodapie = new THREE.MeshStandardMaterial({ color: 0xece5da, roughness: 0.6 })
    caja(0.02, 0.1, FONDO, -ANCHO / 2 + 0.01, 0.05, 0, rodapie)
    caja(0.02, 0.1, FONDO, ANCHO / 2 - 0.01, 0.05, 0, rodapie)
    caja(ANCHO, 0.1, 0.02, 0, 0.05, FONDO / 2 - 0.01, rodapie)

    // alfombra de lana (textura procedural)
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const g = c.getContext('2d')!
    g.fillStyle = '#d9cdb9'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 26000; i++) {
      const v = 190 + Math.random() * 40
      g.fillStyle = `rgba(${v},${v - 12},${v - 30},0.35)`
      g.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 1.5)
    }
    g.strokeStyle = 'rgba(120,96,70,0.55)'
    g.lineWidth = 6
    g.strokeRect(28, 28, 456, 456)
    const tAlf = new THREE.CanvasTexture(c)
    tAlf.colorSpace = THREE.SRGBColorSpace
    const alfombra = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.012, 3.2), new THREE.MeshStandardMaterial({ map: tAlf, roughness: 1 }))
    alfombra.position.set(2, 0.006, 0.1)
    alfombra.receiveShadow = true
    this.escena.add(alfombra)

    // sol que entra por el ventanal
    const sol = new THREE.DirectionalLight(0xffe6c4, 2.1)
    sol.position.set(-3.5, 5.5, -9)
    sol.target.position.set(0.5, 0, 0.5)
    sol.castShadow = true
    sol.shadow.mapSize.set(2048, 2048)
    Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 })
    sol.shadow.bias = -0.0004
    sol.shadow.normalBias = 0.02
    this.escena.add(sol, sol.target)

    // relleno cálido de la lámpara de techo y del flexo
    const bombilla = new THREE.PointLight(0xffc98a, 1.4, 6, 2)
    bombilla.position.set(2.15, ALTO - 0.95, 0.1)
    const flexo = new THREE.SpotLight(0xffd29c, 2.2, 4, 0.7, 0.6, 2)
    flexo.position.set(-1.7, 1.15, -2.2)
    flexo.target.position.set(-2.3, 0.3, -1.7)
    this.escena.add(bombilla, flexo, flexo.target, new THREE.HemisphereLight(0xfff4e6, 0x8a7560, 0.55))
  }

  async cargar() {
    const hdr = await new HDRLoader(this.gestor).loadAsync(`${BASE}/hdri/garden_nook_2k.hdr`)
    hdr.mapping = THREE.EquirectangularReflectionMapping
    this.escena.background = hdr
    this.escena.backgroundIntensity = 1
    this.escena.backgroundRotation.y = 1.2
    this.escena.environment = hdr
    this.escena.environmentRotation.y = 1.2
    this.escena.environmentIntensity = 0.95

    const gltf = new GLTFLoader(this.gestor)
    await Promise.all(MUEBLES.map(async (m) => {
      const { scene } = await gltf.loadAsync(`${BASE}/modelos/${m.id}/${m.id}.gltf`)
      scene.traverse((o) => {
        const malla = o as THREE.Mesh
        if (!malla.isMesh) return
        malla.castShadow = malla.receiveShadow = true
        const mat = malla.material as THREE.MeshStandardMaterial
        if (mat.map) mat.map.anisotropy = 8
      })
      scene.position.set(...m.pos)
      scene.rotation.y = THREE.MathUtils.degToRad(m.giro ?? 0)
      scene.scale.setScalar(m.escala ?? 1)
      this.escena.add(scene)
    }))
    this.colocarCamara(0)
    this.renderer.compile(this.escena, this.camara)
  }

  /** p: progreso del scroll de 0 a 1. */
  irA(p: number) { this.progreso = p }

  /** Se detiene un rato en cada parada (como en el recorrido principal). */
  private conPausas(p: number) {
    const n = PARADAS.length - 1
    const x = p * n
    const i = Math.floor(x)
    const f = x - i
    const s = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2
    return Math.min((i + s) / n, 1)
  }

  private colocarCamara(p: number) {
    const t = this.conPausas(p)
    this.camara.position.copy(this.curvaPos.getPoint(t))
    const mira = this.curvaMira.getPoint(t)
    mira.x += this.ratonSuave.x * 0.5
    mira.y -= this.ratonSuave.y * 0.3
    this.camara.lookAt(mira)
  }

  arrancar() {
    this.renderer.setAnimationLoop(() => {
      const dt = Math.min(this.reloj.getDelta(), 0.05)
      this.progresoSuave += (this.progreso - this.progresoSuave) * (1 - Math.exp(-dt * 5))
      this.ratonSuave.lerp(this.raton, 1 - Math.exp(-dt * 3))
      this.colocarCamara(this.progresoSuave)
      this.composer.render()
    })
  }

  private redimensionar = () => {
    const w = innerWidth, h = innerHeight
    this.camara.aspect = w / h
    this.camara.fov = w < 700 ? 62 : 50
    this.camara.updateProjectionMatrix()
    this.renderer.setSize(w, h, false)
    this.composer.setPixelRatio(this.renderer.getPixelRatio())
    this.composer.setSize(w, h)
  }
}
