// Materiales de shader propios: cielo con montañas y lago, pantalla de cine,
// fuego de chimenea, agua de piscina y ondas de sonido.
import * as THREE from 'three'

/** Uniformes del cielo compartidos por el domo, la pantalla de cine y el agua. */
export const cieloUniforms = {
  uTiempo: { value: 0 },
  uAlto: { value: new THREE.Color('#1c2a4c') },
  uHorizonte: { value: new THREE.Color('#f0a35e') },
  uSolColor: { value: new THREE.Color('#ffb46e') },
  uSolDir: { value: new THREE.Vector3(0.25, 0.04, -1).normalize() },
  uMonteLejos: { value: new THREE.Color('#6a5a6e') },
  uMonteCerca: { value: new THREE.Color('#2a2430') },
  uNoche: { value: 0 },
}

// Función de cielo en GLSL: degradado, sol, nubes en franjas, dos cordilleras
// (frecuencias enteras en el azimut para que cierren sin costura) y lago.
const GLSL_CIELO = /* glsl */ `
uniform float uTiempo;
uniform vec3 uAlto, uHorizonte, uSolColor, uSolDir, uMonteLejos, uMonteCerca;
uniform float uNoche;

float h11(float n){ return fract(sin(n)*43758.5453); }
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){
  vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),u.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),u.x), u.y);
}
float fbm2(vec2 p){ float t=0., a=.5; for(int i=0;i<5;i++){ t+=a*n2(p); p*=2.03; a*=.5; } return t; }

vec3 cieloBase(vec3 d){
  float y = max(d.y, 0.);
  vec3 c = mix(uHorizonte, uAlto, pow(smoothstep(0., .55, y), .6));
  // brillo cálido alrededor del sol
  float s = max(dot(d, uSolDir), 0.);
  c += uSolColor * (pow(s, 8.) * .55 + pow(s, 64.) * .8);
  c += uSolColor * smoothstep(.9994, .9998, s) * 6.;
  // nubes en franjas cerca del horizonte
  vec2 q = d.xz / (y + .08);
  float nub = fbm2(q * vec2(.35, 1.4) + vec2(uTiempo * .01, 0.));
  float banda = smoothstep(.0, .12, y) * (1. - smoothstep(.12, .45, y));
  vec3 colNube = mix(uAlto * .9, uSolColor * 1.1, pow(s, 3.) * .8 + .2);
  c = mix(c, colNube, smoothstep(.5, .78, nub) * banda * .7);
  // estrellas (de noche)
  vec2 st = floor(d.xz / (d.y + .2) * 220.);
  c += uNoche * step(.9965, h21(st)) * smoothstep(.05, .3, d.y) * .9;
  return c;
}

vec3 cielo(vec3 d){
  float az = atan(d.x, d.z);
  vec3 c = cieloBase(d);
  // cordillera lejana
  float r1 = .055 + .03*sin(az*3.+1.) + .018*sin(az*7.+2.) + .01*sin(az*17.) + .005*sin(az*41.+.5);
  // cordillera cercana
  float r2 = .022 + .018*sin(az*5.+4.) + .01*sin(az*11.+1.) + .006*sin(az*23.+2.) + .003*sin(az*61.);
  float bruma = 1. - smoothstep(0., .08, d.y);
  if (d.y < r1) c = mix(c, mix(uMonteLejos, uHorizonte, .45), .85);
  if (d.y < r2) c = mix(uMonteCerca, uHorizonte * .5, .25 * bruma);
  // lago bajo el horizonte: reflejo del cielo, más oscuro, con ondas
  if (d.y < 0.) {
    vec3 r = vec3(d.x, -d.y, d.z);
    r.x += (n2(d.xz / max(-d.y, .01) * 2. + uTiempo * .2) - .5) * .02;
    vec3 refl = cieloBase(normalize(r));
    float fres = pow(1. - clamp(-d.y * 6., 0., 1.), 3.);
    c = mix(uMonteCerca * .6, refl * .85, .35 + .6 * fres);
  }
  return c;
}
`

export function materialCielo(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: cieloUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      ${GLSL_CIELO}
      varying vec3 vDir;
      void main(){ gl_FragColor = vec4(cielo(normalize(vDir)), 1.); }`,
  })
}

/** Pantalla de cine: un paisaje al atardecer con paneo lento. */
export function materialPantalla(brillo: { value: number }): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...cieloUniforms, uBrillo: brillo, uSolPant: { value: new THREE.Vector3(.2, .05, -1).normalize() } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      ${GLSL_CIELO}
      uniform float uBrillo;
      varying vec2 vUv;
      void main(){
        float pan = sin(uTiempo * .05) * .35;
        vec3 d = normalize(vec3((vUv.x - .5) * 1.7 + pan, (vUv.y - .42) * .95, -1.));
        vec3 c = cielo(d);
        float v = smoothstep(1.2, .3, length(vUv - .5));
        gl_FragColor = vec4(c * v * uBrillo, 1.);
      }`,
  })
}

/** Llamas de chimenea lineal. Mezcla aditiva para que el bloom haga el resto. */
export function materialFuego(intensidad: { value: number }): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uTiempo: cieloUniforms.uTiempo, uInt: intensidad },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      uniform float uTiempo, uInt;
      varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),u.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x), u.y); }
      float fbm(vec2 p){ float t=0., a=.5; for(int i=0;i<5;i++){ t+=a*n(p); p*=2.1; a*=.5; } return t; }
      void main(){
        vec2 uv = vUv;
        float f = fbm(vec2(uv.x * 14., uv.y * 3. - uTiempo * 2.2));
        float f2 = fbm(vec2(uv.x * 30. + 3., uv.y * 5. - uTiempo * 3.1));
        float forma = (1. - uv.y) * (0.65 + f * 0.9) - uv.y * .25 + f2 * .25;
        forma *= smoothstep(0., .06, uv.x) * smoothstep(1., .94, uv.x);
        float a = smoothstep(.35, .8, forma);
        vec3 c = mix(vec3(1., .25, .03), vec3(1., .75, .35), smoothstep(.55, 1., forma));
        c = mix(c, vec3(1., .95, .8), smoothstep(.9, 1.2, forma));
        gl_FragColor = vec4(c * a * 3.2 * uInt, a * uInt);
      }`,
  })
}

/** Agua de piscina: reflejo del cielo, ondas y luz subacuática. */
export function materialAgua(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...cieloUniforms },
    vertexShader: /* glsl */ `
      varying vec3 vMundo;
      void main(){ vec4 w = modelMatrix * vec4(position,1.); vMundo = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      ${GLSL_CIELO}
      varying vec3 vMundo;
      void main(){
        vec2 p = vMundo.xz;
        float t = uTiempo;
        vec2 g = vec2(
          sin(p.x*1.7 + t*1.1) * .5 + sin(p.y*2.3 - t*.9 + p.x*.6) * .5 + sin((p.x+p.y)*4.1 + t*1.7) * .25,
          cos(p.y*1.9 + t*1.3) * .5 + cos(p.x*2.7 + t*.7 - p.y*.4) * .5 + cos((p.x-p.y)*3.7 - t*1.5) * .25
        );
        vec3 n = normalize(vec3(g.x * .05, 1., g.y * .05));
        vec3 v = normalize(vMundo - cameraPosition);
        vec3 r = reflect(v, n);
        r.y = abs(r.y);
        float fres = .04 + .96 * pow(1. - max(dot(-v, n), 0.), 5.);
        vec3 fondo = vec3(.02, .22, .26) + vec3(.05, .35, .38) * (1. - uNoche * .3);
        float caus = pow(abs(sin(p.x*6. + g.x*2. + t) * sin(p.y*6. + g.y*2. - t)), 6.) * .5;
        fondo += vec3(.2, .55, .55) * caus;
        vec3 c = mix(fondo, cielo(r), fres);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

/** Anillo de onda sonora: un aro difuso que se expande y desvanece. */
export function materialOnda(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uAlfa: { value: 0 }, uColor: { value: new THREE.Color(1.6, 1.05, .6) } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      uniform float uAlfa; uniform vec3 uColor; varying vec2 vUv;
      void main(){
        float r = length(vUv - .5) * 2.;
        float a = smoothstep(.78, .95, r) * smoothstep(1., .95, r);
        gl_FragColor = vec4(uColor * a * uAlfa, a * uAlfa);
      }`,
  })
}
