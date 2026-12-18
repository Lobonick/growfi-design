// La casa virtual, construida 100 % en código.
//
// Planta (metros, Y arriba, -Z hacia el fondo):
//   Pasillo de llegada   x[-2, 2]    z[0, -10]
//   Sala                 x[-2, 12]   z[-10, -22]   ventanal al sur (z = -22)
//   Cine                 x[-14, -2]  z[-10, -22]   puerta en x = -2, z[-11.5, -15]
//   Terraza y piscina    x[-2, 14]   z[-22, -36]
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { texMadera, texPiedra, texTela, texRugosidad, texPanel } from './texturas'
import { cieloUniforms, materialCielo, materialPantalla, materialFuego, materialAgua, materialOnda } from './shaders'

export type Zona = 'pasillo' | 'sala' | 'cine' | 'exterior'

interface LedRef { mat: THREE.MeshBasicMaterial; base: THREE.Color; zona: Zona; orden: number }
interface LuzRef { luz: THREE.Light; base: number; zona: Zona }
interface Onda { malla: THREE.Mesh; mat: THREE.ShaderMaterial; origen: THREE.Vector3; fase: number }

export interface Casa {
  grupo: THREE.Group
  cielo: THREE.Mesh
  sol: THREE.DirectionalLight
  hemi: THREE.HemisphereLight
  fuego: { value: number }
  brilloPantalla: { value: number }
  nivelOndas: { value: number }
  /** Posiciones de interés (para hotspots). */
  puntos: Record<string, THREE.Vector3>
  aplicarLuces(factor: Record<Zona, number>, barrido: number, t: number): void
  actualizar(t: number, dt: number): void
}

const H = 3.4 // altura de techo

// ───────────────────────── utilidades ─────────────────────────

/** Reescala las UV de una BoxGeometry a metros reales (`escala` = metros por repetición). */
function uvMundo(geo: THREE.BoxGeometry, w: number, h: number, d: number, su = 2, sv = su) {
  const uv = geo.attributes.uv as THREE.BufferAttribute
  // Orden de caras de BoxGeometry: +x, -x, +y, -y, +z, -z
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]
  for (let i = 0; i < uv.count; i++) {
    const [a, b] = dims[Math.floor(i / 4)]
    uv.setXY(i, uv.getX(i) * a / su, uv.getY(i) * b / sv)
  }
  uv.needsUpdate = true
}

export function construirCasa(): Casa {
  const grupo = new THREE.Group()
  const leds: LedRef[] = []
  const luces: LuzRef[] = []
  const ondas: Onda[] = []
  const puntos: Record<string, THREE.Vector3> = {}

  // ───────────── materiales ─────────────
  const rug = texRugosidad()
  const nogal = new THREE.MeshStandardMaterial({ map: texMadera('#5e3b22', 1), roughness: 0.55, roughnessMap: rug })
  const nogalOscuro = new THREE.MeshStandardMaterial({ map: texMadera('#3a2416', 2), roughness: 0.5 })
  const maderaClara = new THREE.MeshStandardMaterial({ map: texMadera('#9b6b42', 4, 8), roughness: 0.6 })
  const piso = new THREE.MeshStandardMaterial({ map: texPiedra('#8a7f72', 3, 2), roughness: 0.34, roughnessMap: rug, metalness: 0.0 })
  const pisoTerraza = new THREE.MeshStandardMaterial({ map: texPiedra('#a39684', 8, 4), roughness: 0.7 })
  const piedraMuro = new THREE.MeshStandardMaterial({ map: texPiedra('#7a6f63', 11, 3), roughness: 0.85 })
  const fachada = new THREE.MeshStandardMaterial({ map: texPiedra('#b3a898', 13, 2), roughness: 0.9 })
  const yeso = new THREE.MeshStandardMaterial({ color: '#2c2621', roughness: 0.92 })
  const yesoClaro = new THREE.MeshStandardMaterial({ color: '#cdbfab', roughness: 0.9 })
  const negro = new THREE.MeshStandardMaterial({ color: '#0b0a09', roughness: 0.85 })
  const pantallaNegra = new THREE.MeshStandardMaterial({ color: '#040404', roughness: 0.08, metalness: 0.3 })
  const metal = new THREE.MeshStandardMaterial({ color: '#16130f', roughness: 0.35, metalness: 0.8 })
  const bronce = new THREE.MeshStandardMaterial({ color: '#8a6a45', roughness: 0.3, metalness: 1 })
  const telaSofa = new THREE.MeshStandardMaterial({ map: texTela('#cfc3b1', 5), roughness: 0.95 })
  const telaOscura = new THREE.MeshStandardMaterial({ map: texTela('#3d2c22', 6), roughness: 0.6 })
  const alfombra = new THREE.MeshStandardMaterial({ map: texTela('#a99a85', 7), roughness: 1 })
  const alfombraCine = new THREE.MeshStandardMaterial({ map: texTela('#2a221d', 8), roughness: 1 })
  const cesped = new THREE.MeshStandardMaterial({ map: texTela('#24331c', 12), roughness: 1 })
  const hoja = new THREE.MeshStandardMaterial({ color: '#2f4a25', roughness: 0.7 })
  const follaje = new THREE.MeshStandardMaterial({ color: '#1a2617', roughness: 1 })
  const tronco = new THREE.MeshStandardMaterial({ color: '#2b1f17', roughness: 1 })
  const vidrio = new THREE.MeshPhysicalMaterial({
    color: '#9fb6bd', transparent: true, opacity: 0.14, roughness: 0.12, specularIntensity: 0.15, metalness: 0,
    envMapIntensity: 0.5, depthWrite: false, side: THREE.DoubleSide,
  })
  ;[nogal.map, nogalOscuro.map, maderaClara.map].forEach((t) => t && (t.repeat.set(1, 1)))

  // ───────────── constructores ─────────────
  function caja(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, su = 2, sv = su, padre: THREE.Object3D = grupo) {
    const geo = new THREE.BoxGeometry(w, h, d)
    uvMundo(geo, w, h, d, su, sv)
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = true
    m.receiveShadow = true
    padre.add(m)
    return m
  }
  /** Caja por sus límites (más legible para muros). */
  function bloque(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, mat: THREE.Material, su = 2, sv = su) {
    return caja(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, su, sv)
  }
  function blanda(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, r = 0.08, padre: THREE.Object3D = grupo) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat)
    m.position.set(x, y, z)
    m.castShadow = true
    m.receiveShadow = true
    padre.add(m)
    return m
  }
  /** Tira LED emisiva: brilla por encima del umbral del bloom. */
  function led(w: number, h: number, d: number, x: number, y: number, z: number, zona: Zona, color = new THREE.Color(1.0, 0.62, 0.3), k = 4, orden = 0) {
    const base = color.clone().multiplyScalar(k)
    const mat = new THREE.MeshBasicMaterial({ color: base.clone() })
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
    m.position.set(x, y, z)
    grupo.add(m)
    leds.push({ mat, base, zona, orden })
    return m
  }
  function luzPunto(x: number, y: number, z: number, zona: Zona, intensidad = 6, color = '#ffb878', distancia = 9) {
    const l = new THREE.PointLight(color, intensidad, distancia, 2)
    l.position.set(x, y, z)
    grupo.add(l)
    luces.push({ luz: l, base: intensidad, zona })
    return l
  }
  /** Bañador de pared: luz rectangular que mira a `mira`. */
  function bañador(ancho: number, alto: number, pos: THREE.Vector3, mira: THREE.Vector3, zona: Zona, intensidad = 6, color = '#ffb36b') {
    const l = new THREE.RectAreaLight(color, intensidad, ancho, alto)
    l.position.copy(pos)
    l.lookAt(mira)
    grupo.add(l)
    luces.push({ luz: l, base: intensidad, zona })
    return l
  }
  function plano(w: number, h: number, mat: THREE.Material, pos: THREE.Vector3, rot: THREE.Euler, padre: THREE.Object3D = grupo) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
    m.position.copy(pos)
    m.rotation.copy(rot)
    m.receiveShadow = true
    padre.add(m)
    return m
  }
  function downlight(x: number, z: number, zona: Zona) {
    led(0.14, 0.01, 0.14, x, H - 0.018, z, zona, new THREE.Color(1, 0.8, 0.55), 6)
  }
  function planta(x: number, z: number, escala = 1) {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.scale.setScalar(escala)
    const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.55, 24), new THREE.MeshStandardMaterial({ color: '#cbbba3', roughness: 0.8 }))
    maceta.position.y = 0.275
    maceta.castShadow = true
    g.add(maceta)
    const geoHoja = new THREE.SphereGeometry(0.5, 10, 8)
    for (let i = 0; i < 14; i++) {
      const h = new THREE.Mesh(geoHoja, hoja)
      const a = (i / 14) * Math.PI * 2 + Math.sin(i * 3.1)
      const inc = 0.5 + (i % 3) * 0.25
      h.scale.set(0.1, 0.55 + (i % 4) * 0.12, 0.03)
      h.position.set(Math.cos(a) * 0.18, 0.75 + (i % 4) * 0.1, Math.sin(a) * 0.18)
      h.rotation.set(Math.sin(a) * inc, -a, -Math.cos(a) * inc)
      h.castShadow = true
      g.add(h)
    }
    grupo.add(g)
    return g
  }
  /** Listones verticales de madera (instanciados) a lo largo de Z. */
  function listones(x: number, z0: number, z1: number, mat: THREE.Material, paso = 0.13) {
    const n = Math.floor(Math.abs(z1 - z0) / paso)
    const geo = new THREE.BoxGeometry(0.06, H - 0.2, 0.075)
    uvMundo(geo, 0.06, H - 0.2, 0.075, 0.5, 4)
    const im = new THREE.InstancedMesh(geo, mat, n)
    const m = new THREE.Matrix4()
    for (let i = 0; i < n; i++) {
      m.makeTranslation(0, 0, 0)
      m.setPosition(x, (H - 0.2) / 2 + 0.06, Math.min(z0, z1) + paso / 2 + i * paso)
      im.setMatrixAt(i, m)
    }
    im.castShadow = true
    im.receiveShadow = true
    grupo.add(im)
    return im
  }
  function fuegoLineal(ancho: number, pos: THREE.Vector3, rotY: number, zona: Zona, intensidadUniform: { value: number }) {
    // hueco negro + vidrio + llamas
    const g = new THREE.Group()
    g.position.copy(pos)
    g.rotation.y = rotY
    caja(ancho + 0.3, 0.75, 0.3, negro, 0, 0, -0.1, 2, 2, g)
    const llamas = new THREE.Mesh(new THREE.PlaneGeometry(ancho, 0.55), materialFuego(intensidadUniform))
    llamas.position.set(0, -0.06, 0.06)
    g.add(llamas)
    // brasas
    const brasas = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.05, 0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 0.6, 0.1) }))
    brasas.position.set(0, -0.32, 0.02)
    g.add(brasas)
    grupo.add(g)
    const l1 = luzPunto(0, 0, 0, zona, 5, '#ff8a3c', 7)
    const l2 = luzPunto(0, 0, 0, zona, 5, '#ff8a3c', 7)
    const mundo = new THREE.Vector3()
    l1.position.copy(g.localToWorld(mundo.set(-ancho / 4, 0.1, 0.6)))
    l2.position.copy(g.localToWorld(mundo.set(ancho / 4, 0.1, 0.6)))
    return { grupo: g, luces: [l1, l2], brasas }
  }

  // ───────────── cielo, sol, ambiente ─────────────
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), materialCielo())
  cielo.frustumCulled = false
  cielo.renderOrder = -1
  grupo.add(cielo)

  const hemi = new THREE.HemisphereLight('#7d8fb8', '#3a2a1c', 0.35)
  grupo.add(hemi)

  const sol = new THREE.DirectionalLight('#ffb070', 2.2)
  sol.castShadow = true
  sol.shadow.mapSize.set(2048, 2048)
  sol.shadow.camera.left = -32
  sol.shadow.camera.right = 32
  sol.shadow.camera.top = 32
  sol.shadow.camera.bottom = -32
  sol.shadow.camera.near = 1
  sol.shadow.camera.far = 160
  sol.shadow.bias = -0.0004
  sol.shadow.normalBias = 0.04
  sol.target.position.set(2, 0, -18)
  grupo.add(sol, sol.target)

  // ───────────── terreno exterior ─────────────
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(70, 64), cesped)
  suelo.rotation.x = -Math.PI / 2
  suelo.position.set(0, -0.3, -16)
  ;(cesped.map as THREE.Texture).repeat.set(40, 40)
  suelo.receiveShadow = true
  grupo.add(suelo)

  // árboles instanciados (dejando libre la vista al lago, hacia -Z)
  {
    const nArb = 140
    const geoT = new THREE.CylinderGeometry(0.12, 0.2, 4, 6)
    const geoF = new THREE.ConeGeometry(1.6, 7, 8)
    const troncos = new THREE.InstancedMesh(geoT, tronco, nArb)
    const copas = new THREE.InstancedMesh(geoF, follaje, nArb * 2)
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3()
    let k = 0, c = 0, semilla = 7
    const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647)
    while (k < nArb) {
      const a = rnd() * Math.PI * 2
      const r = 20 + rnd() * 48
      const x = 2 + Math.cos(a) * r, z = -14 + Math.sin(a) * r
      // cuña abierta hacia el lago y fuera de la casa/terraza
      const az = Math.atan2(x - 5, -(z + 30))
      if (z < -26 && Math.abs(az) < 0.9) continue
      if (x > -17 && x < 17 && z < 6 && z > -38) continue
      const e = 0.7 + rnd() * 0.9
      s.set(e, e, e)
      p.set(x, -0.3 + 2 * e, z)
      m.compose(p, q, s)
      troncos.setMatrixAt(k, m)
      for (let j = 0; j < 2; j++) {
        p.set(x, -0.3 + (4.2 + j * 2.3) * e, z)
        s.set(e * (1 - j * 0.3), e * (1 - j * 0.2), e * (1 - j * 0.3))
        m.compose(p, q, s)
        copas.setMatrixAt(c++, m)
      }
      k++
    }
    troncos.castShadow = copas.castShadow = true
    grupo.add(troncos, copas)
  }

  // ───────────── estructura ─────────────
  bloque(-14.2, 12.2, -0.3, 0, 0.2, -22, fachada, 3) // zócalo
  // piso interior (pulido) y alfombra del cine
  const pisoInt = plano(26, 22, piso, new THREE.Vector3(-1, 0.001, -11), new THREE.Euler(-Math.PI / 2, 0, 0))
  ;(piso.map as THREE.Texture).repeat.set(26 / 2.4, 22 / 2.4)
  ;(piso.roughnessMap as THREE.Texture | null)?.repeat.set(4, 4)
  pisoInt.receiveShadow = true
  plano(12, 12, alfombraCine, new THREE.Vector3(-8, 0.004, -16), new THREE.Euler(-Math.PI / 2, 0, 0))
  ;(alfombraCine.map as THREE.Texture).repeat.set(6, 6)

  // techos (caras inferiores) por zona
  plano(4, 10, yeso, new THREE.Vector3(0, H - 0.01, -5), new THREE.Euler(Math.PI / 2, 0, 0))
  const techoSala = plano(14, 12, maderaClara, new THREE.Vector3(5, H - 0.01, -16), new THREE.Euler(Math.PI / 2, 0, Math.PI / 2))
  ;(maderaClara.map as THREE.Texture).repeat.set(3, 2.5)
  techoSala.receiveShadow = false
  plano(12, 12, yeso, new THREE.Vector3(-8, H - 0.01, -16), new THREE.Euler(Math.PI / 2, 0, 0))
  // losa de cubierta + vuelo sobre la terraza
  bloque(-14.4, 12.4, H, H + 0.45, 0.35, -22.1, negro, 4)
  bloque(-2, 14.5, H, H + 0.4, -22.1, -27.5, negro, 4)
  plano(16.5, 5.4, maderaClara, new THREE.Vector3(6.25, H - 0.01, -24.8), new THREE.Euler(Math.PI / 2, 0, 0))

  // fachada de llegada (z = 0) y muros perimetrales
  bloque(-14.2, -2.2, 0, H, 0.2, 0, fachada, 3)
  bloque(2.2, 12.2, 0, H, 0.2, 0, fachada, 3)
  bloque(-14.2, -14, 0, H, 0.2, -22, fachada, 3)
  bloque(12, 12.2, 0, H, 0.2, -22, fachada, 3)

  // ── Pasillo de llegada ──
  bloque(-2.2, -2, 0, H, 0, -10, yeso)
  bloque(2, 2.2, 0, H, 0, -10, yeso)
  listones(-1.95, 0, -10, nogal)
  listones(1.95, 0, -10, nogal)
  led(0.03, 0.02, 10, -1.86, H - 0.12, -5, 'pasillo', undefined, 5)
  led(0.03, 0.02, 10, 1.86, H - 0.12, -5, 'pasillo', undefined, 5)
  bloque(-1.9, -1.6, H - 0.1, H, 0, -10, yeso) // pequeño faldón que oculta la tira
  bloque(1.6, 1.9, H - 0.1, H, 0, -10, yeso)
  bañador(10, 0.25, new THREE.Vector3(-1.45, H - 0.2, -5), new THREE.Vector3(-2, 0.8, -5), 'pasillo', 7)
  bañador(10, 0.25, new THREE.Vector3(1.45, H - 0.2, -5), new THREE.Vector3(2, 0.8, -5), 'pasillo', 7)
  for (let z = -1.5; z > -10; z -= 2.5) downlight(0, z, 'pasillo')
  luzPunto(0, H - 1.0, -3, 'pasillo', 2.5)
  luzPunto(0, H - 1.0, -8, 'pasillo', 2.5)
  // puerta pivotante abierta + apliques de entrada
  caja(0.08, H - 0.2, 1.5, nogalOscuro, 1.75, (H - 0.2) / 2, -0.8)
  caja(0.03, 0.35, 0.03, bronce, 1.68, 1.1, -1.4)
  led(0.08, 0.5, 0.04, -2.6, 2.1, 0.25, 'exterior', new THREE.Color(1, 0.7, 0.4), 6)
  led(0.08, 0.5, 0.04, 2.6, 2.1, 0.25, 'exterior', new THREE.Color(1, 0.7, 0.4), 6)
  luzPunto(-2.6, 2.4, 0.9, 'exterior', 3, '#ffb070', 6)
  luzPunto(2.6, 2.4, 0.9, 'exterior', 3, '#ffb070', 6)
  planta(-3.2, 1.2, 1.3)
  puntos.cornisa = new THREE.Vector3(1.86, H - 0.12, -4)
  puntos.puerta = new THREE.Vector3(1.7, 1.4, -1.2)

  // ── Sala ──
  bloque(2.2, 12, 0, H, -10, -10.2, nogal, 2, 4) // muro norte
  // muro de piedra con chimenea y TV (este)
  bloque(11.7, 12, 0, H, -10.2, -22, piedraMuro, 3)
  const chimenea = fuegoLineal(5, new THREE.Vector3(11.68, 0.85, -16), -Math.PI / 2, 'sala', { value: 1 })
  const fuegoU = (chimenea.grupo.children[1] as THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>).material.uniforms.uInt as { value: number }
  caja(0.06, 1.25, 2.2, pantallaNegra, 11.66, 2.35, -16)
  caja(0.02, 1.3, 2.25, metal, 11.69, 2.35, -16)
  bañador(10, 0.25, new THREE.Vector3(11.1, H - 0.15, -16), new THREE.Vector3(11.9, 0.5, -16), 'sala', 8)
  bañador(9, 0.25, new THREE.Vector3(7, H - 0.15, -10.7), new THREE.Vector3(7, 0.5, -10.1), 'sala', 6)
  // cornisa LED perimetral en el techo de madera (en orden, para el barrido)
  {
    const y = H - 0.08
    const tramos: [number, number, number, number][] = [
      [-1.6, -10.6, 11.4, -10.6], [11.4, -10.6, 11.4, -21.6], [11.4, -21.6, -1.6, -21.6], [-1.6, -21.6, -1.6, -10.6],
    ]
    let orden = 0
    for (const [x0, z0, x1, z1] of tramos) {
      const largo = Math.hypot(x1 - x0, z1 - z0)
      const piezas = Math.round(largo / 1.2)
      for (let i = 0; i < piezas; i++) {
        const f0 = i / piezas, f1 = (i + 1) / piezas
        const cx = x0 + (x1 - x0) * (f0 + f1) / 2, cz = z0 + (z1 - z0) * (f0 + f1) / 2
        const w = Math.abs(x1 - x0) / piezas, d = Math.abs(z1 - z0) / piezas
        led(Math.max(w, 0.03), 0.02, Math.max(d, 0.03), cx, y, cz, 'sala', undefined, 4, orden++)
      }
    }
  }
  for (let x = 1; x <= 10; x += 3) for (let z = -12.5; z >= -20; z -= 3.5) downlight(x, z, 'sala')
  luzPunto(4, H - 1.2, -14, 'sala', 4, '#ffbf85', 10)
  luzPunto(8.5, H - 1.2, -16, 'sala', 4, '#ffbf85', 10)
  luzPunto(4, H - 1.2, -19.5, 'sala', 3.5, '#ffbf85', 10)
  // ventanal sur con hueco corredizo abierto (x 1 → 4.5)
  {
    const zV = -22
    plano(3, H, vidrio, new THREE.Vector3(-0.5, H / 2, zV), new THREE.Euler())
    plano(7.5, H, vidrio, new THREE.Vector3(8.25, H / 2, zV), new THREE.Euler())
    plano(3.3, H, vidrio, new THREE.Vector3(6.3, H / 2, zV - 0.12), new THREE.Euler()) // hoja corrida
    for (const x of [-2, 1, 4.5, 6.6, 8.7, 10.8, 12]) caja(0.07, H, 0.1, metal, x, H / 2, zV)
    caja(14, 0.1, 0.12, metal, 5, H - 0.05, zV)
    caja(14, 0.04, 0.12, metal, 5, 0.02, zV)
  }
  // sofá en L frente a la chimenea
  {
    const sx = 6.4, sz = -16
    blanda(1.05, 0.42, 4.4, telaSofa, sx, 0.21 + 0.02, sz, 0.06)
    blanda(0.28, 0.82, 4.4, telaSofa, sx - 0.4, 0.43, sz, 0.1)
    for (let i = 0; i < 3; i++) blanda(0.85, 0.18, 1.35, telaSofa, sx + 0.08, 0.52, sz - 1.45 + i * 1.45, 0.08)
    blanda(2.4, 0.42, 1.05, telaSofa, sx + 1.2, 0.23, sz - 2.7, 0.06)
    blanda(2.4, 0.82, 0.28, telaSofa, sx + 1.2, 0.43, sz - 3.1, 0.1)
    blanda(0.45, 0.4, 0.14, telaOscura, sx + 0.1, 0.78, sz + 1.2, 0.06)
    blanda(0.45, 0.4, 0.14, telaOscura, sx + 0.9, 0.78, sz - 2.85, 0.06)
    // mesa de centro, alfombra, sillones
    const mesa = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.34, 48), nogalOscuro)
    mesa.position.set(8.6, 0.17, -15.7)
    mesa.castShadow = mesa.receiveShadow = true
    grupo.add(mesa)
    const cuenco = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), bronce)
    cuenco.position.set(8.45, 0.56, -15.6)
    grupo.add(cuenco)
    plano(4.6, 5.6, alfombra, new THREE.Vector3(8.4, 0.008, -16), new THREE.Euler(-Math.PI / 2, 0, 0))
    ;(alfombra.map as THREE.Texture).repeat.set(3, 3)
    for (const z of [-12.2, -19.9]) {
      const s = new THREE.Group()
      s.position.set(9.6, 0, z)
      s.rotation.y = z > -16 ? Math.PI * 0.85 : Math.PI * 0.15
      blanda(0.9, 0.4, 0.9, telaOscura, 0, 0.3, 0, 0.08, s)
      blanda(0.9, 0.55, 0.2, telaOscura, 0, 0.6, -0.4, 0.08, s)
      grupo.add(s)
    }
  }
  planta(11.1, -21.3, 1.3)
  planta(-1.2, -21.3, 1.1)
  planta(2.8, -10.8, 0.9)
  puntos.chimenea = new THREE.Vector3(11.6, 0.9, -15)
  puntos.tv = new THREE.Vector3(11.6, 2.35, -16)
  puntos.ventanal = new THREE.Vector3(6.3, 1.8, -22)
  puntos.techoSala = new THREE.Vector3(6, H - 0.1, -21.5)

  // ── Detalles: armario técnico y teclados en el muro sala/cine ──
  bloque(-2.2, -2, 0, H, -10, -11.1, yeso)
  bloque(-2.2, -2, 0, H, -15, -22, nogal, 2, 4)
  bloque(-2.2, -2, 2.6, H, -11.1, -15, yeso) // dintel de la puerta del cine
  // muro de la sala al norte del pasillo (x -2..2 ya es abertura)
  bloque(-14, -2.2, 0, H, -10, -10.2, nogalOscuro, 2, 4)
  // armario
  const rackX = -1.95
  // armario abierto: fondo, laterales, techo y base (los equipos se ven tras el vidrio)
  caja(0.06, 2.3, 2.8, metal, rackX + 0.03, 1.25, -19)
  caja(0.5, 0.06, 2.8, metal, rackX + 0.25, 2.37, -19)
  caja(0.5, 0.06, 2.8, metal, rackX + 0.25, 0.13, -19)
  caja(0.5, 2.3, 0.05, metal, rackX + 0.25, 1.25, -17.62)
  caja(0.5, 2.3, 0.05, metal, rackX + 0.25, 1.25, -20.38)
  plano(2.75, 2.25, vidrio, new THREE.Vector3(rackX + 0.51, 1.25, -19), new THREE.Euler(0, Math.PI / 2, 0))
  const nUnid = 9
  const frente = new THREE.MeshStandardMaterial({ color: '#2f2a25', roughness: 0.35, metalness: 0.7 })
  for (let i = 0; i < nUnid; i++) caja(0.1, 0.16, 2.4, i % 3 === 0 ? bronce : frente, rackX + 0.44, 0.35 + i * 0.22, -19, 1)
  luzPunto(-0.6, 2.2, -19, 'sala', 2.5, '#cfe0ff', 4)
  led(0.02, 2.2, 0.02, rackX + 0.48, 1.25, -17.65, 'sala', new THREE.Color(0.7, 0.8, 1), 3)
  led(0.02, 2.2, 0.02, rackX + 0.48, 1.25, -20.35, 'sala', new THREE.Color(0.7, 0.8, 1), 3)
  const nLed = nUnid * 10
  const rackLeds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.01, 0.02, 0.03), new THREE.MeshBasicMaterial(), nLed)
  {
    const m = new THREE.Matrix4()
    for (let i = 0; i < nLed; i++) {
      const u = Math.floor(i / 10), j = i % 10
      m.makeTranslation(rackX + 0.5, 0.35 + u * 0.22, -20 + j * 0.09)
      rackLeds.setMatrixAt(i, m)
      rackLeds.setColorAt(i, new THREE.Color(0, 0, 0))
    }
    grupo.add(rackLeds)
  }
  // teclado de escenas y panel táctil
  caja(0.02, 0.16, 0.16, bronce, -1.99, 1.25, -16.3)
  for (let i = 0; i < 4; i++) led(0.01, 0.025, 0.06, -1.975, 1.3 - i * 0.035, -16.3, 'sala', new THREE.Color(1, 0.85, 0.6), 1.5)
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), new THREE.MeshBasicMaterial({ map: texPanel(), color: new THREE.Color(0.85, 0.85, 0.85) }))
  panel.position.set(-1.985, 1.35, -15.6)
  panel.rotation.y = Math.PI / 2
  grupo.add(panel)
  caja(0.015, 0.31, 0.45, metal, -1.995, 1.35, -15.6)
  puntos.rack = new THREE.Vector3(-1.5, 1.6, -19)
  puntos.panel = new THREE.Vector3(-1.98, 1.35, -15.6)

  // ── Cine ──
  {
    // paneles de madera con ranuras de luz en muros norte y sur
    bloque(-14, -2.2, 0, H, -21.8, -22, nogalOscuro, 2, 4)
    for (const zMuro of [-10.25, -21.75]) {
      for (let x = -13; x <= -3; x += 1.5) {
        caja(1.4, H - 0.5, 0.08, nogal, x + 0.75, (H - 0.5) / 2 + 0.25, zMuro, 1.4, 4)
        led(0.03, H - 0.7, 0.02, x, H / 2, zMuro + (zMuro > -16 ? -0.03 : 0.03), 'cine', undefined, 3.5)
      }
    }
    // muro de pantalla (oeste) y pantalla
    bloque(-14, -13.8, 0, H, -10.2, -21.8, negro, 2)
    const brilloPantalla = { value: 1 }
    const pant = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.0), materialPantalla(brilloPantalla))
    pant.position.set(-13.72, 1.75, -16)
    pant.rotation.y = Math.PI / 2
    grupo.add(pant)
    caja(0.04, 3.2, 6.6, negro, -13.79, 1.75, -16)
    const luzPant = bañador(6.4, 3, new THREE.Vector3(-13.6, 1.75, -16), new THREE.Vector3(0, 1.6, -16), 'cine', 4, '#ffb680')
    ;(grupo.userData as Record<string, unknown>).luzPantalla = luzPant
    ;(grupo.userData as Record<string, unknown>).brilloPantalla = brilloPantalla
    // bandeja de techo con LED
    for (const [w, d, x, z] of [[10, 0.03, -8, -11.2], [10, 0.03, -8, -20.8], [0.03, 9.6, -13, -16], [0.03, 9.6, -3, -16]] as const) {
      led(w, 0.02, d, x, H - 0.1, z, 'cine', undefined, 4)
    }
    bañador(10, 0.2, new THREE.Vector3(-8, H - 0.2, -10.8), new THREE.Vector3(-8, 0.5, -10.2), 'cine', 3)
    bañador(10, 0.2, new THREE.Vector3(-8, H - 0.2, -21.2), new THREE.Vector3(-8, 0.5, -21.8), 'cine', 3)
    // tarima y butacas
    bloque(-7.4, -2.4, 0, 0.32, -13.2, -18.8, alfombraCine, 1)
    led(0.02, 0.02, 5.6, -7.41, 0.3, -16, 'cine', undefined, 3)
    const butaca = (x: number, y: number, z: number) => {
      const g = new THREE.Group()
      g.position.set(x, y, z)
      blanda(0.95, 0.46, 0.85, telaOscura, 0, 0.28, 0, 0.08, g)
      blanda(0.3, 0.95, 0.85, telaOscura, 0.42, 0.55, 0, 0.1, g)
      blanda(0.9, 0.62, 0.16, telaOscura, 0.02, 0.45, 0.48, 0.06, g)
      blanda(0.9, 0.62, 0.16, telaOscura, 0.02, 0.45, -0.48, 0.06, g)
      grupo.add(g)
    }
    for (const z of [-14.6, -16, -17.4]) {
      butaca(-9.3, 0, z)
      butaca(-6.3, 0.32, z)
    }
    // altavoces de techo y proyector
    const geoAlt = new THREE.CircleGeometry(0.2, 32)
    const matAlt = new THREE.MeshStandardMaterial({ color: '#2b2824', roughness: 0.6, metalness: 0.4 })
    const altavoces = [new THREE.Vector3(-5.5, H - 0.015, -13.2), new THREE.Vector3(-5.5, H - 0.015, -18.8), new THREE.Vector3(-10.5, H - 0.015, -13.2), new THREE.Vector3(-10.5, H - 0.015, -18.8)]
    for (const p of altavoces) {
      const alt = new THREE.Mesh(geoAlt, matAlt)
      alt.position.copy(p)
      alt.rotation.x = Math.PI / 2
      grupo.add(alt)
      for (let k = 0; k < 3; k++) {
        const mat = materialOnda()
        const malla = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
        malla.rotation.x = Math.PI / 2
        grupo.add(malla)
        ondas.push({ malla, mat, origen: p.clone(), fase: k / 3 })
      }
    }
    caja(0.5, 0.25, 0.55, negro, -3.2, H - 0.25, -16)
    led(0.01, 0.06, 0.06, -3.46, H - 0.25, -16, 'cine', new THREE.Color(0.8, 0.9, 1), 4)
    puntos.pantalla = new THREE.Vector3(-13.7, 2.6, -16)
    puntos.altavoz = altavoces[2].clone().add(new THREE.Vector3(0, -0.1, 0))
    puntos.butaca = new THREE.Vector3(-9.3, 1.0, -16)
  }

  // ── Terraza, piscina y lounge exterior ──
  bloque(-2, 14.5, -0.3, 0, -22, -28, pisoTerraza, 2.4)
  bloque(-2, 1, -0.3, 0, -28, -35.5, pisoTerraza, 2.4)
  bloque(11, 14.5, -0.3, 0, -28, -35.5, pisoTerraza, 2.4)
  bloque(1, 11, -0.5, -0.12, -34.6, -35.5, pisoTerraza, 2.4) // borde infinito, más bajo
  bloque(1, 11, -1.3, -1.2, -28, -34.6, new THREE.MeshStandardMaterial({ color: '#0e3a40' }), 2)
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(10, 6.6), materialAgua())
  agua.rotation.x = -Math.PI / 2
  agua.position.set(6, -0.08, -31.3)
  grupo.add(agua)
  const luzPiscina = luzPunto(6, -0.4, -31.3, 'exterior', 6, '#5fe6ff', 9)
  // muro exterior con chimenea y TV
  bloque(14.3, 14.6, 0, H, -22.1, -27.5, piedraMuro, 3)
  const fuegoExt = fuegoLineal(3.2, new THREE.Vector3(14.28, 0.75, -24.8), -Math.PI / 2, 'exterior', fuegoU)
  caja(0.06, 1.0, 1.8, pantallaNegra, 14.26, 2.15, -24.8)
  // lounge
  {
    const lx = 11.2, lz = -24.8
    blanda(1.0, 0.4, 3.4, telaSofa, lx, 0.22, lz, 0.06)
    blanda(0.25, 0.75, 3.4, telaSofa, lx - 0.4, 0.42, lz, 0.1)
    for (const z of [-23.0, -26.6]) {
      const s = new THREE.Group()
      s.position.set(lx + 1.6, 0, z)
      s.rotation.y = z > -24.8 ? -Math.PI / 2 : Math.PI / 2
      blanda(0.85, 0.38, 0.85, telaSofa, 0, 0.27, 0, 0.08, s)
      blanda(0.85, 0.5, 0.2, nogal, 0, 0.55, -0.38, 0.05, s)
      grupo.add(s)
    }
    const mesa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 1.6), piedraMuro)
    mesa.position.set(lx + 1.55, 0.18, lz)
    mesa.castShadow = mesa.receiveShadow = true
    grupo.add(mesa)
  }
  // tumbonas junto a la piscina
  for (const x of [2.2, 4.2, 6.2]) {
    const t = new THREE.Group()
    t.position.set(x, 0, -26.2)
    blanda(0.7, 0.18, 1.9, telaSofa, 0, 0.3, 0, 0.05, t)
    const resp = blanda(0.7, 0.12, 0.8, telaSofa, 0, 0.55, 0.85, 0.05, t)
    resp.rotation.x = -0.6
    grupo.add(t)
  }
  // luces del vuelo y balizas
  for (let x = 0; x <= 13; x += 2.6) downlight(x, -24.8, 'exterior')
  luzPunto(3, H - 0.4, -24.5, 'exterior', 4, '#ffbf85', 9)
  luzPunto(9, H - 0.4, -24.5, 'exterior', 4, '#ffbf85', 9)
  for (const [x, z] of [[-1.6, -29], [-1.6, -33], [14, -29], [14, -33]]) {
    caja(0.12, 0.5, 0.12, metal, x, 0.25, z)
    led(0.06, 0.08, 0.06, x, 0.46, z, 'exterior', new THREE.Color(1, 0.7, 0.4), 6)
  }
  planta(13.6, -22.7, 1.4)
  planta(-1.4, -27.3, 1.2)
  puntos.piscina = new THREE.Vector3(6, 0, -31)
  puntos.lounge = new THREE.Vector3(14.2, 0.8, -24.8)

  const brilloPantalla = (grupo.userData as { brilloPantalla: { value: number } }).brilloPantalla
  const luzPantalla = (grupo.userData as { luzPantalla: THREE.RectAreaLight }).luzPantalla
  const nivelOndas = { value: 0.3 }
  const lucesFuego = [...chimenea.luces, ...fuegoExt.luces]
  const brasas = [chimenea.brasas, fuegoExt.brasas]
  void luzPiscina

  // ───────────── animación ─────────────
  let acumRack = 0
  const colRack = new THREE.Color()
  const coloresRack = [new THREE.Color(0.2, 2.2, 0.6), new THREE.Color(0.3, 0.9, 2.6), new THREE.Color(2.4, 1.2, 0.2)]

  return {
    grupo, cielo, sol, hemi, puntos, nivelOndas, brilloPantalla,
    fuego: fuegoU,

    aplicarLuces(factor, barrido, t) {
      for (const l of leds) {
        let k = factor[l.zona]
        if (barrido > 0 && l.zona === 'sala') {
          // ola de luz que recorre la cornisa
          const ola = 0.5 + 0.5 * Math.sin(t * 2.2 - l.orden * 0.45)
          k *= 1 - barrido + barrido * (0.08 + 1.4 * ola * ola)
        }
        l.mat.color.copy(l.base).multiplyScalar(k)
      }
      for (const l of luces) {
        if (l.luz === luzPantalla) continue
        l.luz.intensity = l.base * factor[l.zona]
      }
      luzPantalla.intensity = 4 * brilloPantalla.value
    },

    actualizar(t, dt) {
      cieloUniforms.uTiempo.value = t
      // parpadeo de las llamas
      const f = fuegoU.value
      lucesFuego.forEach((l, i) => {
        l.intensity *= f * (0.75 + 0.25 * Math.sin(t * 11 + i * 2.3) * Math.sin(t * 7.3 + i))
      })
      brasas.forEach((b) => ((b.material as THREE.MeshBasicMaterial).color.setRGB(2.5 * f, 0.6 * f, 0.1 * f)))
      // LEDs del rack
      acumRack += dt
      if (acumRack > 0.09) {
        acumRack = 0
        for (let n = 0; n < 9; n++) {
          const i = Math.floor(Math.random() * nLed)
          const on = Math.random() > 0.35
          colRack.copy(coloresRack[i % 3]).multiplyScalar(on ? 1 : 0.05)
          rackLeds.setColorAt(i, colRack)
        }
        if (rackLeds.instanceColor) rackLeds.instanceColor.needsUpdate = true
      }
      // ondas de sonido bajando desde los altavoces
      const nivel = nivelOndas.value
      for (const o of ondas) {
        const s = (t * 0.45 + o.fase) % 1
        o.malla.position.set(o.origen.x, o.origen.y - 0.02 - s * 1.5, o.origen.z)
        o.malla.scale.setScalar(0.35 + s * 2.6)
        o.mat.uniforms.uAlfa.value = nivel * Math.sin(s * Math.PI) * (1 - s) * 1.8
        o.malla.visible = nivel > 0.01
      }
    },
  }
}
