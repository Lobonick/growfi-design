# Growfi Living · Recorrido 3D por scroll (muestra)

Web de muestra con un recorrido 3D, en tiempo real y guiado por scroll, por el interior de una casa
inteligente, inspirada en el video de referencia (`model-web-01.mov`). Monorepo con la misma estructura que AURUM-ERP:
`backend/` (Node + Express + TypeScript) y `frontend/` (Vue 3 + TypeScript + Vite), gestionado con pnpm.

![Capturas del recorrido](docs/capturas-recorrido.jpg)

## Cómo montarlo

**Requisitos:** Node.js 22 o superior y pnpm 10. Si no tienes pnpm, actívalo con Corepack, que viene con Node:

```bash
corepack enable
```

**Instalar y arrancar** (desde esta carpeta, `web-design-3d-01/`):

```bash
pnpm install
pnpm dev
```

Abre http://localhost:5180. `pnpm dev` levanta los dos servicios a la vez:

| Servicio | Puerto | Comando suelto |
|---|---|---|
| Frontend (Vite) | 5180 | `pnpm dev:frontend` |
| Backend (Express) | 5011 | `pnpm dev:backend` |

El frontend redirige `/api` al backend, así que no hace falta configurar CORS. Si el backend está apagado,
el frontend sigue funcionando con su copia local de los textos.

**Variables de entorno:** no son obligatorias. Para cambiar el puerto del API, copia `backend/.env.example`
a `backend/.env`. Para apuntar el frontend a otro backend, usa `VITE_DEV_API_TARGET`.

**Compilar para producción:**

```bash
pnpm build                    # backend → backend/dist, frontend → frontend/dist
pnpm --filter growfi-web-3d_backend start   # sirve el API compilado
```

`frontend/dist` es estático y se puede publicar en cualquier hosting; solo necesita que `/api` llegue al backend.

**Si el puerto 5180 está ocupado**, cierra el otro proceso de Vite o cambia `server.port` en `frontend/vite.config.ts`.

### Estructura

```
web-design-3d-01/
├── backend/            API Express + TypeScript
│   └── src/            index.ts, routes/ (espacios, contacto), datos/ (textos en 5 idiomas)
├── frontend/           Vue 3 + TypeScript + Vite
│   ├── public/marca/   logos de Growfi Software
│   └── src/
│       ├── three/      escena 3D: casa.ts, shaders.ts, texturas.ts, recorrido.ts, Experiencia.ts
│       ├── sala/       página "Sala con modelos reales" (sala.html): escena.ts, textos.ts
│       ├── components/ interfaz (domótica, hotspots, selector de idioma, secciones)
│       ├── idiomas/    diccionario de la interfaz (ES, EN, PT, ZH, JA)
│       └── datos/      copia local de los textos de los espacios
├── scripts/           descargar-modelos.mjs (vuelve a bajar los recursos de Poly Haven)
├── .claude/skills/     skills de Claude Code usadas en el proyecto (ver skills-lock.json)
└── docs/               capturas
```

**Dónde tocar qué:** la ruta de cámara y las paradas están en `frontend/src/three/recorrido.ts`; la casa,
sus luces y muebles en `casa.ts`; las escenas Día/Atardecer/Noche en `Experiencia.ts`; los textos de cada
espacio en `backend/src/datos/espacios.ts` (con copia en `frontend/src/datos/espacios.ts`).

## Qué hace

| Pieza | Cómo |
|---|---|
| Recorrido de cámara | 8 paradas (`frontend/src/three/recorrido.ts`) unidas por una curva Catmull-Rom. El scroll mueve la cámara, que se detiene un momento en cada espacio. |
| Scroll | Lenis (scroll suave) + GSAP ScrollTrigger (progreso de la sección fija). Funcionan también las flechas del teclado y la barra inferior de espacios. |
| Casa 3D | Toda generada en código (`casa.ts`): pasillo con listones, sala con chimenea y TV, cine, armario técnico, terraza con piscina, bosque, lago y montañas. No hay modelos ni imágenes que descargar. |
| Realismo | Luces de área (bañadores de pared), tiras LED con bloom, sombras del sol, oclusión ambiental (GTAO), tonemapping ACES, grano y viñeta. Texturas procedurales de madera, piedra y tela. |
| Shaders propios | Cielo de atardecer con nubes, montañas y lago; pantalla de cine; fuego; agua de piscina; ondas de sonido (`shaders.ts`). |
| Domótica en vivo | Panel "Control del hogar": escenas Día / Atardecer / Noche, regulador de luces, chimeneas, proyección y música. |
| Automatismos | La sala de cine se atenúa sola al llegar; en "Iluminación" una ola de luz recorre la cornisa; en "Sonido" los altavoces emiten ondas visibles. |
| Hotspots | Puntos anclados a objetos 3D (chimenea, pantalla, altavoces, rack…) con ficha y acción. |
| Tarjetas de servicios | Sus imágenes se renderizan desde la propia escena al cargar la página. |
| Idiomas | Selector con banderas (ES, EN, PT, ZH, JA) arriba a la derecha. Traduce toda la interfaz y se recuerda en el navegador. Diccionario en `frontend/src/idiomas/`. |
| Marca | Logo Growfi sobre "Desplaza para explorar" y pie con logo y créditos de Growfi Software (`frontend/public/marca/`). |
| Backend | `GET /api/espacios?idioma=es` (textos de cada espacio en 5 idiomas), `POST /api/contacto` (solicitud de visita, guardada en `backend/datos-locales/`). |
| Rendimiento | Calidad adaptativa: si baja de unos 45 fps, reduce la resolución y después la oclusión ambiental. Unos 350 KB gzip en total. |

## Sala con modelos reales (comparativa)

En `http://localhost:5180/sala.html` (o con el botón **Sala con modelos reales** de la cabecera) hay una segunda
página para comparar el realismo: una sala amueblada con **modelos escaneados de objetos reales** de
[Poly Haven](https://polyhaven.com), iluminada con una foto HDRI de 360° de un jardín real.

- Solo la carcasa (paredes, ventanal, alfombra) está hecha en código; sofá, sillas, mesas, estantería, plantas,
  lámparas y espejo son archivos glTF. El suelo y las paredes usan texturas PBR de Poly Haven.
- Todo tiene licencia **CC0** (dominio público): uso comercial libre. Igualmente se acreditan en la última parada.
- Los recursos están en `frontend/public/modelos/polyhaven/` (unos 30 MB, versión 1k). Para bajar otra resolución:
  `RES=2k pnpm modelos` (borra antes la carpeta). Para cambiar muebles, edita la lista `MUEBLES` en
  `frontend/src/sala/escena.ts` y la de `scripts/descargar-modelos.mjs`.
- Para producción conviene comprimir con Draco/Meshopt y texturas KTX2 (`gltf-transform optimize`).

## Viabilidad frente al video

**Sí es alcanzable.** La web del video (una marca de domótica de lujo) usa casi con seguridad *frames* o video
pre-renderizados que avanzan con el scroll. Por eso se ve fotorrealista, pero es plana: la cámara solo puede seguir
la ruta grabada y no se puede interactuar con la escena.

Esta muestra hace lo mismo en 3D real: el mismo recorrido por espacios, tarjetas de vidrio, barra de espacios,
"saltar recorrido" y sección de servicios. Además añade lo que un video no permite: mirar con el ratón, cambiar la
hora del día, encender y apagar luces, chimeneas o la proyección, y abrir hotspots interactivos.

Lo que queda por debajo del video es el **fotorrealismo puro**, porque aquí la geometría está hecha en código.
Hay tres caminos para cerrar esa distancia, y se pueden combinar:

1. **Modelos GLB de la casa real** (Blender, SketchUp o Revit) con iluminación *baked* (lightmaps). Es el salto de calidad más grande y mantiene la interactividad.
2. **Gaussian Splatting** (por ejemplo con Spark o Luma) capturado de una casa real o de un render. Da fotorrealismo de foto con navegación 3D.
3. **Híbrido**: secuencia de imágenes renderizadas en Blender para el recorrido principal, y 3D en tiempo real para las partes interactivas.

## Skills y librerías instaladas

Buscador: `find-skills` (Vercel Labs, CLI `npx skills find <tema>`), en `.claude/skills/`. Con él se instalaron:
`gsap-scrolltrigger` (oficial de GreenSock), y `threejs-fundamentals`, `threejs-lighting`, `threejs-materials` y
`threejs-animation` (cloudai-x/threejs-skills).

Librerías: three, gsap (ScrollTrigger), lenis, vue. Alternativas evaluadas para el siguiente paso: TresJS (Three.js declarativo
para Vue), Theatre.js (editor visual de cámaras y animaciones), Spark/Luma (Gaussian splats) y Blender con exportación GLB.
