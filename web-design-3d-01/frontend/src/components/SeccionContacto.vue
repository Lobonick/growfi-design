<script setup lang="ts">
import { reactive, ref } from 'vue'
import { enviarSolicitud } from '@/services/api'
import { T } from '@/idiomas'

const form = reactive({ nombre: '', correo: '', mensaje: '' })
const estado = ref<'listo' | 'enviando' | 'ok' | 'error'>('listo')
const error = ref('')

async function enviar() {
  estado.value = 'enviando'
  try {
    await enviarSolicitud({ ...form })
    estado.value = 'ok'
  } catch (e) {
    error.value = (e as Error).message
    estado.value = 'error'
  }
}
</script>

<template>
  <section id="contacto" class="contacto">
    <div class="col revelar">
      <p class="etiqueta">{{ T.contacto.etiqueta }}</p>
      <h2>{{ T.contacto.titulo }} <em>{{ T.contacto.cursiva }}</em></h2>
      <p class="intro">{{ T.contacto.intro }}</p>
    </div>
    <form class="vidrio revelar" @submit.prevent="enviar">
      <template v-if="estado !== 'ok'">
        <label>{{ T.contacto.nombre }}<input v-model="form.nombre" required minlength="2" maxlength="120" autocomplete="name" /></label>
        <label>{{ T.contacto.correo }}<input v-model="form.correo" type="email" required maxlength="160" autocomplete="email" /></label>
        <label>{{ T.contacto.mensaje }}<textarea v-model="form.mensaje" rows="3" maxlength="1000" /></label>
        <p v-if="estado === 'error'" class="error">{{ error }}</p>
        <button class="pildora clara" :disabled="estado === 'enviando'">{{ estado === 'enviando' ? T.contacto.enviando : T.contacto.enviar }}</button>
      </template>
      <p v-else class="gracias">{{ T.contacto.gracias.replace('{n}', form.nombre) }}</p>
    </form>
  </section>
  <footer class="pie">
    <p class="derechos">
      <span>© {{ new Date().getFullYear() }}</span>
      <img src="/marca/growfi-software-negativo.svg" alt="Growfi Software" class="logo-pie" />
      <span>{{ T.pie.derechos }}</span>
    </p>
    <p class="credito">{{ T.pie.credito }} · <strong>Growfi Software</strong></p>
  </footer>
</template>

<style scoped>
.contacto { display: grid; grid-template-columns: 1.1fr 1fr; gap: 4rem; padding: 8rem 4vw; align-items: center; background: #15110d; }
h2 { font-family: var(--serif); font-weight: 300; font-size: clamp(2.2rem, 4.2vw, 3.6rem); line-height: 1.04; margin-top: 1rem; }
h2 em { display: block; color: var(--crema-2); }
.intro { color: var(--crema-2); margin-top: 1.2rem; max-width: 420px; line-height: 1.6; }
form { border-radius: 22px; padding: 2rem; display: grid; gap: 1rem; }
label { display: grid; gap: 0.4rem; font-size: 0.72rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--crema-2); }
input, textarea { font: inherit; font-size: 0.95rem; text-transform: none; letter-spacing: 0; color: var(--crema); background: rgba(0, 0, 0, 0.25); border: 1px solid var(--borde); border-radius: 10px; padding: 0.75rem 0.9rem; resize: vertical; }
input:focus, textarea:focus { outline: none; border-color: var(--oro); }
button { justify-self: start; padding: 0.8rem 1.5rem; }
.error { color: #ff9b85; font-size: 0.85rem; }
.gracias { font-family: var(--serif); font-size: 1.5rem; }
.pie { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.2rem; padding: 2rem 4vw; font-size: 0.8rem; letter-spacing: 0.06em; color: var(--tenue); border-top: 1px solid var(--borde); background: #15110d; }
.derechos { display: flex; align-items: center; gap: 0.75rem; }
.logo-pie { height: 30px; width: auto; display: block; }
.credito strong { font-weight: 500; color: var(--crema-2); }
@media (max-width: 860px) { .contacto { grid-template-columns: 1fr; gap: 2rem; } }
</style>
