// Ruta de cámara del recorrido: una parada por espacio (mismos ids que el backend).
import * as THREE from 'three'

export interface Parada { id: string; pos: [number, number, number]; mira: [number, number, number] }

export const PARADAS: Parada[] = [
  { id: 'llegada', pos: [0, 1.6, 2.6], mira: [0.3, 1.45, -20] },
  { id: 'sala', pos: [1.2, 1.6, -12.4], mira: [9.5, 1.3, -17.8] },
  { id: 'cine', pos: [-4.4, 1.55, -13.4], mira: [-13.5, 1.75, -16.4] },
  { id: 'sonido', pos: [-5.6, 1.5, -12.3], mira: [-12.5, 2.75, -17.2] },
  { id: 'iluminacion', pos: [4.6, 1.55, -11.4], mira: [7.2, 2.9, -21.5] },
  { id: 'detalles', pos: [2.4, 1.55, -14.4], mira: [-2, 1.3, -18.2] },
  { id: 'exterior', pos: [4.2, 1.65, -24.2], mira: [9.5, 0.6, -34] },
  { id: 'final', pos: [4.5, 6.2, -46], mira: [4.5, 1.6, -16] },
]

const curvaPos = new THREE.CatmullRomCurve3(PARADAS.map((p) => new THREE.Vector3(...p.pos)), false, 'centripetal')
const curvaMira = new THREE.CatmullRomCurve3(PARADAS.map((p) => new THREE.Vector3(...p.mira)), false, 'centripetal')

const N = PARADAS.length

/** Suavizado con meseta: la cámara se detiene un momento en cada parada. */
function conPausa(f: number, pausa = 0.14) {
  const x = Math.min(1, Math.max(0, (f - pausa) / (1 - 2 * pausa)))
  return x * x * x * (x * (x * 6 - 15) + 10)
}

/** Progreso 0..1 del recorrido → índice continuo de parada (0..N-1). */
export function indiceDesde(progreso: number) {
  return Math.min(N - 1, Math.max(0, progreso * (N - 1)))
}

export function camaraEn(indice: number, pos: THREE.Vector3, mira: THREE.Vector3) {
  const i = Math.min(N - 2, Math.floor(indice))
  const f = conPausa(indice - i)
  const u = (i + f) / (N - 1)
  curvaPos.getPoint(u, pos)
  curvaMira.getPoint(u, mira)
}
