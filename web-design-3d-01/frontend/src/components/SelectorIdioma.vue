<script setup lang="ts">
// Selector de idioma con banderas (mismo patrón que AURUM-ERP).
import { onMounted, onUnmounted, ref } from 'vue'
import { IDIOMAS, idioma, idiomaActivo, T } from '@/idiomas'
import type { CodigoIdioma } from '@/datos/espacios'

const abierto = ref(false)
function elegir(c: CodigoIdioma) {
  idioma.value = c
  abierto.value = false
}
const cerrar = () => { abierto.value = false }
const escape = (e: KeyboardEvent) => { if (e.key === 'Escape') abierto.value = false }
onMounted(() => { document.addEventListener('click', cerrar); document.addEventListener('keydown', escape) })
onUnmounted(() => { document.removeEventListener('click', cerrar); document.removeEventListener('keydown', escape) })
</script>

<template>
  <div class="selector" @click.stop>
    <button
      type="button" class="boton vidrio" :class="{ abierto }"
      :title="`${T.idioma}: ${idiomaActivo.nombre}`" :aria-label="`${T.idioma}: ${idiomaActivo.nombre}`"
      aria-haspopup="listbox" :aria-expanded="abierto" @click="abierto = !abierto"
    >
      <img :src="idiomaActivo.bandera" alt="" class="bandera" />
    </button>
    <Transition name="lista">
      <ul v-if="abierto" class="lista vidrio" role="listbox" :aria-label="T.idioma">
        <li v-for="i in IDIOMAS" :key="i.codigo">
          <button
            type="button" role="option" class="opcion" :class="{ activa: i.codigo === idioma }"
            :aria-selected="i.codigo === idioma" :lang="i.lang" @click="elegir(i.codigo)"
          >
            <img :src="i.bandera" alt="" class="bandera" />
            <span class="nombre">{{ i.nombre }}</span>
            <span v-if="i.codigo === idioma" class="marca">✓</span>
          </button>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.selector { position: relative; }
.boton { display: flex; align-items: center; justify-content: center; padding: 0.4rem 0.75rem; border-radius: 999px; transition: background 0.25s, transform 0.25s; box-shadow: none; }
.boton:hover, .boton.abierto { background: rgba(255, 255, 255, 0.14); transform: translateY(-1px); }
.bandera { width: 28px; height: 19px; object-fit: cover; border-radius: 4px; display: block; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.3); }
.lista { position: absolute; top: calc(100% + 8px); right: 0; z-index: 20; list-style: none; padding: 6px; min-width: 200px; border-radius: 14px; background: rgba(24, 19, 14, 0.9); }
.opcion { width: 100%; display: flex; align-items: center; gap: 0.7rem; padding: 0.55rem 0.65rem; border-radius: 9px; font-size: 0.85rem; color: var(--crema-2); text-align: left; }
.opcion:hover { background: rgba(255, 255, 255, 0.08); color: var(--crema); }
.opcion.activa { background: rgba(217, 163, 91, 0.18); color: var(--crema); font-weight: 600; }
.nombre { flex: 1; white-space: nowrap; }
.marca { color: var(--oro); font-weight: 700; }
.lista-enter-active, .lista-leave-active { transition: opacity 0.15s, transform 0.15s; }
.lista-enter-from, .lista-leave-to { opacity: 0; transform: translateY(-4px); }
</style>
