import type { Rol } from '../api/usuariosApi'

/** Una sección por rol. */
export const secciones: { ruta: string; titulo: string; rol: Rol }[] = [
  { ruta: '/vecino', titulo: 'Vecino', rol: 'VECINO' },
  { ruta: '/operador', titulo: 'Operador', rol: 'OPERADOR' },
  { ruta: '/cuadrilla', titulo: 'Cuadrilla', rol: 'CUADRILLA' },
  { ruta: '/admin', titulo: 'Admin', rol: 'ADMIN' },
]

/** Adónde va cada usuario después de loguearse. */
export const seccionDelRol = (rol: Rol) => secciones.find((seccion) => seccion.rol === rol)!
