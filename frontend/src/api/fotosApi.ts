import apiClient from './apiClient'

/** Sube la foto y devuelve la ruta con la que se reporta o se resuelve el incidente. */
export const subirFoto = async (archivo: File): Promise<string> => {
  const formulario = new FormData()
  formulario.append('foto', archivo)
  // Con FormData, axios deja que el navegador complete el boundary del multipart.
  const response = await apiClient.post<{ rutaFoto: string }>('/fotos', formulario, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data.rutaFoto
}

/** URL para mostrar una foto guardada ("fotos/<archivo>"). */
export const urlDeFoto = (rutaFoto: string) => `/api/${rutaFoto}`
