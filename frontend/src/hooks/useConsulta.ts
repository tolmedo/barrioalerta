import { useCallback, useEffect, useState } from 'react'
import { usePeticion } from './usePeticion'

/**
 * Trae datos al montar el componente (y cada vez que cambia `clave`) y expone `recargar`
 * para refrescarlos después de una acción.
 */
export function useConsulta<T>(llamada: () => Promise<T>, clave: string, mensajeError: string) {
  const [datos, setDatos] = useState<T | null>(null)
  const { cargando, error, ejecutar } = usePeticion(true)

  // `clave` resume los parámetros de la llamada: evita pedir de nuevo en cada render.
  const recargar = useCallback(() => ejecutar(llamada, mensajeError).then((respuesta) => {
    if (respuesta !== null) setDatos(respuesta)
  }), [clave, ejecutar])

  useEffect(() => {
    recargar()
  }, [recargar])

  return { datos, setDatos, cargando, error, recargar }
}
