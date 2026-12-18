<script setup lang="ts">
// Puntos interactivos anclados a objetos 3D. Su posición se actualiza en cada
// cuadro tocando el DOM directamente (sin pasar por la reactividad de Vue).
import { ref } from 'vue'
import { HOTSPOTS, type Experiencia, type Hotspot, type ProyeccionHotspot } from '@/three/Experiencia'
import { T, type Textos } from '@/idiomas'

const emit = defineEmits<{ accion: [NonNullable<Hotspot['accion']>] }>()

const nodos = ref<HTMLElement[]>([])
const abierto = ref<string | null>(null)
const buffer: ProyeccionHotspot[] = []
const texto = (h: Hotspot) => T.value.hotspots[h.id.slice(2) as keyof Textos['hotspots']]

function actualizar(exp: Experiencia) {
  exp.proyectarHotspots(buffer)
  buffer.forEach((p, i) => {
    const el = nodos.value[i]
    if (!el) return
    el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`
    el.classList.toggle('visible', p.visible)
    if (!p.visible && abierto.value === p.id) abierto.value = null
  })
}

function tocar(h: Hotspot) {
  abierto.value = abierto.value === h.id ? null : h.id
  if (h.accion) emit('accion', h.accion)
}

defineExpose({ actualizar })
</script>

<template>
  <div class="capa">
    <div v-for="h in HOTSPOTS" :key="h.id" ref="nodos" class="hotspot">
      <button class="pulso" :aria-label="texto(h)[0]" @click="tocar(h)"><span /></button>
      <Transition name="info">
        <div v-if="abierto === h.id" class="info vidrio">
          <strong>{{ texto(h)[0] }}</strong>
          <p>{{ texto(h)[1] }}</p>
          <small v-if="h.accion">{{ T.acciones[h.accion] }}</small>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.capa { position: absolute; inset: 0; pointer-events: none; z-index: 4; overflow: hidden; }
.hotspot { position: absolute; left: 0; top: 0; opacity: 0; transition: opacity 0.5s; will-change: transform; }
.hotspot.visible { opacity: 1; }
.hotspot.visible .pulso { pointer-events: auto; }
.pulso { position: absolute; left: -14px; top: -14px; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; }
.pulso span { width: 10px; height: 10px; border-radius: 50%; background: var(--crema); box-shadow: 0 0 0 4px rgba(239, 230, 216, 0.25); }
.pulso::before { content: ''; position: absolute; inset: 0; border-radius: 50%; border: 1px solid rgba(239, 230, 216, 0.7); animation: onda 2.4s infinite; }
@keyframes onda { from { transform: scale(0.5); opacity: 1; } to { transform: scale(1.8); opacity: 0; } }
.info { position: absolute; left: 22px; top: -10px; width: 220px; border-radius: 14px; padding: 0.8rem 0.9rem; pointer-events: auto; }
.info strong { font-family: var(--serif); font-weight: 400; font-size: 1.05rem; }
.info p { font-size: 0.78rem; color: var(--crema-2); margin-top: 0.3rem; line-height: 1.45; }
.info small { display: block; margin-top: 0.5rem; font-size: 0.66rem; color: var(--oro); }
.info-enter-active, .info-leave-active { transition: opacity 0.3s, transform 0.3s; }
.info-enter-from, .info-leave-to { opacity: 0; transform: translateX(-6px); }
</style>
