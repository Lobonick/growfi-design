<script setup lang="ts">
// Tarjetas de servicios. Las imágenes NO son fotos: se renderizan desde la
// propia escena 3D al cargar la página (Experiencia.capturar).
import { T } from '@/idiomas'
defineProps<{ tarjetas: { titulo: string; texto: string; imagen: string; parada: number }[] }>()
const emit = defineEmits<{ ir: [number] }>()
</script>

<template>
  <section id="tecnologia" class="tecnologia">
    <div class="cabecera">
      <p class="etiqueta">{{ T.tec.etiqueta }}</p>
      <h2>{{ T.tec.titulo }} <em>{{ T.tec.cursiva }}</em></h2>
      <p class="intro">{{ T.tec.intro }}</p>
    </div>
    <div class="rejilla">
      <button v-for="(t, i) in tarjetas" :key="t.parada" class="tarjeta revelar" :style="{ '--i': i }" @click="emit('ir', t.parada)">
        <img v-if="t.imagen" :src="t.imagen" :alt="t.titulo" loading="lazy" />
        <div v-else class="vacia" />
        <div class="texto">
          <h3>{{ t.titulo }}</h3>
          <p>{{ t.texto }}</p>
          <span class="ver">{{ T.tec.ver }}</span>
        </div>
      </button>
    </div>
  </section>
</template>

<style scoped>
.tecnologia { padding: 9rem 4vw 7rem; background: linear-gradient(#0d0b09, #15110d); }
.cabecera { max-width: 760px; margin-bottom: 3.5rem; }
h2 { font-family: var(--serif); font-weight: 300; font-size: clamp(2.2rem, 4.6vw, 4rem); line-height: 1.02; margin-top: 1rem; letter-spacing: -0.02em; }
h2 em { display: block; color: var(--crema-2); }
.intro { color: var(--crema-2); max-width: 480px; margin-top: 1.4rem; line-height: 1.6; }
.rejilla { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; }
.tarjeta { position: relative; aspect-ratio: 3 / 4; border-radius: 18px; overflow: hidden; text-align: left; border: 1px solid var(--borde); }
.tarjeta img, .vacia { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform 1.2s cubic-bezier(0.2, 0.7, 0.2, 1); background: #221b14; }
.tarjeta::after { content: ''; position: absolute; inset: 0; background: linear-gradient(transparent 40%, rgba(10, 8, 6, 0.9)); }
.tarjeta:hover img { transform: scale(1.06); }
.texto { position: absolute; left: 0; right: 0; bottom: 0; padding: 1.2rem; z-index: 1; }
h3 { font-family: var(--serif); font-weight: 400; font-size: 1.45rem; line-height: 1.05; }
.texto p { font-size: 0.78rem; color: var(--crema-2); margin-top: 0.45rem; line-height: 1.45; }
.ver { display: inline-block; margin-top: 0.8rem; font-size: 0.7rem; color: var(--oro); opacity: 0; transform: translateY(4px); transition: 0.4s; }
.tarjeta:hover .ver { opacity: 1; transform: none; }
@media (max-width: 1100px) { .rejilla { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 560px) { .rejilla { grid-template-columns: 1fr; } .tarjeta { aspect-ratio: 4 / 3; } }
</style>
