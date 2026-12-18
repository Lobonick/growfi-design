<script setup lang="ts">
import { ref } from 'vue'
import { computed } from 'vue'
import type { NombreEscena } from '@/three/Experiencia'
import { T } from '@/idiomas'

defineProps<{ escena: NombreEscena; luces: number; chimenea: boolean; cine: boolean; musica: boolean }>()
const emit = defineEmits<{
  escena: [NombreEscena]; luces: [number]; chimenea: [boolean]; cine: [boolean]; musica: [boolean]
}>()

const abierto = ref(false)
const escenas = computed<{ id: NombreEscena; nombre: string }[]>(() => [
  { id: 'dia', nombre: T.value.domotica.dia },
  { id: 'atardecer', nombre: T.value.domotica.atardecer },
  { id: 'noche', nombre: T.value.domotica.noche },
])
</script>

<template>
  <div class="domotica" :class="{ abierto }">
    <button class="lanzador vidrio" :aria-expanded="abierto" @click="abierto = !abierto">
      <span class="punto" />
      <span>{{ T.domotica.titulo }}</span>
      <span class="flecha">{{ abierto ? '–' : '+' }}</span>
    </button>
    <Transition name="panel">
      <div v-if="abierto" class="panel vidrio" role="group" :aria-label="T.domotica.titulo">
        <p class="etiqueta">{{ T.domotica.escena }}</p>
        <div class="segmentos">
          <button v-for="e in escenas" :key="e.id" :class="{ activo: escena === e.id }" @click="emit('escena', e.id)">{{ e.nombre }}</button>
        </div>

        <label class="fila">
          <span class="etiqueta">{{ T.domotica.luces }}</span>
          <span class="valor">{{ Math.round(luces * 100) }}%</span>
        </label>
        <input type="range" min="0" max="1.5" step="0.01" :value="luces" :aria-label="T.domotica.luces"
          @input="emit('luces', Number(($event.target as HTMLInputElement).value))" />

        <div class="interruptores">
          <button :class="{ on: chimenea }" @click="emit('chimenea', !chimenea)"><i />{{ T.domotica.chimeneas }}</button>
          <button :class="{ on: cine }" @click="emit('cine', !cine)"><i />{{ T.domotica.proyeccion }}</button>
          <button :class="{ on: musica }" @click="emit('musica', !musica)"><i />{{ T.domotica.musica }}</button>
        </div>
        <p class="nota">{{ T.domotica.nota }}</p>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.domotica { position: absolute; right: 1.5rem; bottom: 5.6rem; z-index: 6; display: flex; flex-direction: column-reverse; align-items: flex-end; gap: 0.6rem; }
.lanzador { display: flex; align-items: center; gap: 0.6rem; border-radius: 999px; padding: 0.6rem 1rem; font-size: 0.78rem; }
.punto { width: 7px; height: 7px; border-radius: 50%; background: var(--oro); box-shadow: 0 0 10px var(--oro); animation: latido 2s infinite; }
@keyframes latido { 50% { opacity: 0.35; } }
.flecha { color: var(--tenue); width: 0.6rem; text-align: center; }
.panel { width: 260px; border-radius: 18px; padding: 1.1rem; display: grid; gap: 0.7rem; }
.segmentos { display: grid; grid-template-columns: repeat(3, 1fr); background: rgba(0, 0, 0, 0.3); border-radius: 999px; padding: 3px; }
.segmentos button { padding: 0.45rem 0; border-radius: 999px; font-size: 0.74rem; color: var(--crema-2); transition: 0.3s; }
.segmentos button.activo { background: var(--crema); color: #1a140e; }
.fila { display: flex; justify-content: space-between; align-items: baseline; margin-top: 0.3rem; }
.valor { font-size: 0.75rem; color: var(--crema-2); font-variant-numeric: tabular-nums; }
input[type='range'] { accent-color: var(--oro); width: 100%; }
.interruptores { display: grid; gap: 0.35rem; margin-top: 0.2rem; }
.interruptores button { display: flex; align-items: center; gap: 0.6rem; font-size: 0.8rem; padding: 0.45rem 0.2rem; color: var(--crema-2); text-align: left; }
.interruptores i { width: 28px; height: 16px; border-radius: 999px; background: rgba(255, 255, 255, 0.12); position: relative; transition: 0.3s; }
.interruptores i::after { content: ''; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: var(--crema-2); transition: 0.3s; }
.interruptores .on { color: var(--crema); }
.interruptores .on i { background: var(--oro); }
.interruptores .on i::after { left: 14px; background: #fff; }
.nota { font-size: 0.68rem; color: var(--tenue); }
.panel-enter-active, .panel-leave-active { transition: opacity 0.35s, transform 0.35s; }
.panel-enter-from, .panel-leave-to { opacity: 0; transform: translateY(8px); }
@media (max-width: 900px) { .domotica { right: 0.8rem; top: 4.8rem; bottom: auto; flex-direction: column; } }
</style>
