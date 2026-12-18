// Descarga los recursos CC0 de Poly Haven que usa la página "Sala real".
// Uso: pnpm modelos  (desde la raíz). Resolución por defecto 1k (texturas) / 2k (HDRI).
import { mkdir, writeFile, access } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', 'frontend', 'public', 'modelos', 'polyhaven')
const API = 'https://api.polyhaven.com'
const RES = process.env.RES || '1k'

export const MODELOS = [
  'sofa_03', 'modern_arm_chair_01', 'mid_century_lounge_chair', 'modern_coffee_table_01',
  'side_table_01', 'wooden_display_shelves_01', 'potted_plant_02', 'potted_plant_04',
  'pachira_aquatica_01', 'modern_ceiling_lamp_01', 'desk_lamp_arm_01', 'ornate_mirror_01',
]
export const TEXTURAS = ['herringbone_parquet', 'beige_wall_001']
export const HDRI = 'garden_nook'

const existe = (p) => access(p).then(() => true, () => false)
async function bajar(url, destino) {
  if (await existe(destino)) return
  const r = await fetch(url)
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  await mkdir(dirname(destino), { recursive: true })
  await writeFile(destino, Buffer.from(await r.arrayBuffer()))
  console.log('  ✓', destino.replace(RAIZ + '/', ''))
}
const archivos = async (id) => (await fetch(`${API}/files/${id}`)).json()

for (const id of MODELOS) {
  const g = (await archivos(id)).gltf[RES].gltf
  await bajar(g.url, join(RAIZ, 'modelos', id, `${id}.gltf`))
  for (const [rel, f] of Object.entries(g.include)) await bajar(f.url, join(RAIZ, 'modelos', id, rel))
}
for (const id of TEXTURAS) {
  const f = await archivos(id)
  for (const [mapa, clave] of [['diff', 'Diffuse'], ['nor_gl', 'nor_gl'], ['rough', 'Rough']]) {
    await bajar(f[clave][RES].jpg.url, join(RAIZ, 'texturas', `${id}_${mapa}.jpg`))
  }
}
const h = await archivos(HDRI)
await bajar(h.hdri['2k'].hdr.url, join(RAIZ, 'hdri', `${HDRI}_2k.hdr`))
console.log('Listo: recursos CC0 de Poly Haven en', RAIZ)
