import { espaciosEn, type CodigoIdioma, type Espacio } from '@/datos/espacios'

/** Contenido de los espacios desde la API; si no responde, la copia local. */
export async function cargarEspacios(idioma: CodigoIdioma): Promise<Espacio[]> {
  try {
    const r = await fetch(`/api/espacios?idioma=${idioma}`, { signal: AbortSignal.timeout(2500) })
    if (!r.ok) throw new Error(String(r.status))
    const d = (await r.json()) as { espacios: Espacio[] }
    return d.espacios?.length ? d.espacios : espaciosEn(idioma)
  } catch {
    return espaciosEn(idioma)
  }
}

export async function enviarSolicitud(datos: { nombre: string; correo: string; mensaje: string }) {
  const r = await fetch('/api/contacto', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  })
  const cuerpo = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error((cuerpo as { error?: string }).error || 'No se pudo enviar.')
}
