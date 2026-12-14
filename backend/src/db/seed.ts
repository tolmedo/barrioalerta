import bcrypt from 'bcryptjs';
import { Cuadrilla } from '../models/Cuadrilla.js';
import { Incidente } from '../models/Incidente.js';
import { Permiso, TipoCanal } from '../models/Permiso.js';
import { Evidencia } from '../models/RegistrosIncidente.js';
import { TipoIncidente } from '../models/TipoIncidente.js';
import { Ubicacion } from '../models/Ubicacion.js';
import { Rol, Usuario } from '../models/Usuario.js';
import { Vecino } from '../models/Vecino.js';
import * as cuadrillaRepo from '../repositories/cuadrillaRepository.js';
import * as incidenteRepo from '../repositories/incidenteRepository.js';
import * as rolRepo from '../repositories/rolRepository.js';
import * as tipoIncidenteRepo from '../repositories/tipoIncidenteRepository.js';
import * as usuarioRepo from '../repositories/usuarioRepository.js';
import * as vecinoRepo from '../repositories/vecinoRepository.js';
import { masHoras } from '../utils/reloj.js';
import { AppDataSource, ESQUEMA } from './connection.js';

/** Fotos de los incidentes ya resueltos. `npm run seed` las copia desde demo/fotos. */
export const FOTOS_DEL_SEED = { luminaria: 'luminaria-ok.jpg', vereda: 'vereda-ok.jpg' } as const;

/** Contraseña común de los usuarios demo (no se muestra en las slides). */
export const CLAVE_DEMO = process.env.CLAVE_DEMO ?? 'demo2026';

const lugar = (latitud: number, longitud: number, direccion: string, barrio: string) =>
  new Ubicacion(latitud, longitud, direccion, barrio);

/** El próximo incidente que se guarde va a tener este número (los del guion: #101, #110, ...). */
const continuarNumeracionEn = (numero: number) =>
  AppDataSource.query(`SELECT setval(pg_get_serial_sequence('"${ESQUEMA}".incidente', 'id'), $1)`, [numero - 1]);

/**
 * Borra la base y carga los datos de la demo. Los incidentes se arman con el propio dominio
 * (reportar, validar, asignar...), así su historial es real. Todas las fechas son relativas a
 * `inicio`, la hora a la que arranca el reloj de demo.
 */
export async function cargarSeed(inicio: Date) {
  await AppDataSource.synchronize(true);
  const hora = (horas: number) => masHoras(inicio, horas);
  const passwordHash = await bcrypt.hash(CLAVE_DEMO, 10);

  // ─── roles y usuarios ────────────────────────────────────────────────────────
  const rolVecino = await rolRepo.create(new Rol('VECINO', [Permiso.REPORTAR_INCIDENTE, Permiso.ADHERIR_INCIDENTE]));
  const rolOperador = await rolRepo.create(new Rol('OPERADOR', [Permiso.GESTIONAR_INCIDENTES, Permiso.ASIGNAR_CUADRILLAS]));
  const rolCuadrilla = await rolRepo.create(new Rol('CUADRILLA', [Permiso.EJECUTAR_TRABAJOS]));
  const rolAdmin = await rolRepo.create(
    new Rol('ADMIN', [Permiso.ADMINISTRAR_CONFIGURACION, Permiso.IMPORTAR_DATOS, Permiso.OPERAR_DEMO]),
  );

  const usuario = (username: string, rol: Rol) => usuarioRepo.create(new Usuario(username, rol), passwordHash);
  const vecino = async (username: string, nombre: string, barrio: string, canal: TipoCanal) =>
    vecinoRepo.create(new Vecino(nombre, await usuario(username, rolVecino), barrio, canal));

  // Los 7 usuarios demo
  const ana = await vecino('vecina.ana', 'Ana', 'Almagro', TipoCanal.WHATSAPP);
  const bruno = await vecino('vecino.bruno', 'Bruno', 'Almagro', TipoCanal.EMAIL);
  const carla = await usuario('operadora.carla', rolOperador);
  const miembroNorte = await usuario('cuadrilla.norte.1', rolCuadrilla);
  const miembroLuminarias = await usuario('cuadrilla.luminarias.1', rolCuadrilla);
  const miembroSur = await usuario('cuadrilla.sur.1', rolCuadrilla);
  await usuario('admin', rolAdmin);

  // Otros vecinos del barrio, para las adhesiones y los reportes de fondo
  const diego = await vecino('vecino.diego', 'Diego', 'Almagro', TipoCanal.SMS);
  const elena = await vecino('vecina.elena', 'Elena', 'Boedo', TipoCanal.IN_APP);
  const fede = await vecino('vecino.fede', 'Federico', 'Balvanera', TipoCanal.EMAIL);

  // ─── tipos y cuadrillas ──────────────────────────────────────────────────────
  const bache = await tipoIncidenteRepo.create(new TipoIncidente('Bache', 48));
  const luminaria = await tipoIncidenteRepo.create(new TipoIncidente('Luminaria', 72));
  const basural = await tipoIncidenteRepo.create(new TipoIncidente('Basural', 24));
  const arbolCaido = await tipoIncidenteRepo.create(new TipoIncidente('Árbol caído', 12));
  const veredaRota = await tipoIncidenteRepo.create(new TipoIncidente('Vereda rota', 120));

  // Norte queda cerca de todo pero cargada; Luminarias, lejos pero libre: así las dos estrategias
  // de asignación proponen cuadrillas distintas para una luminaria en Almagro.
  const norte = await cuadrillaRepo.create(
    new Cuadrilla('Norte', lugar(-34.596589, -58.420041, 'Av. Medrano 1100', 'Palermo'), [bache, luminaria, veredaRota], [miembroNorte]),
  );
  const luminarias = await cuadrillaRepo.create(
    new Cuadrilla('Luminarias', lugar(-34.603668, -58.380983, 'Av. Corrientes y 9 de Julio', 'San Nicolás'), [luminaria], [miembroLuminarias]),
  );
  const sur = await cuadrillaRepo.create(
    new Cuadrilla('Sur', lugar(-34.631289, -58.415859, 'Av. Boedo 1500', 'Boedo'), [bache, basural, arbolCaido, veredaRota], [miembroSur]),
  );

  // ─── incidentes ──────────────────────────────────────────────────────────────
  const reportar = (tipo: TipoIncidente, ubicacion: Ubicacion, descripcion: string, reportante: Vecino, horas: number) =>
    Incidente.reportar(tipo, descripcion, ubicacion, reportante, hora(horas));

  const validado = (incidente: Incidente, horas: number) => {
    incidente.validar(carla, hora(horas));
    return incidente;
  };

  const asignado = (incidente: Incidente, cuadrilla: Cuadrilla, horas: number) => {
    validado(incidente, horas - 1).asignar(cuadrilla, carla, hora(horas));
    return incidente;
  };

  const enCurso = (incidente: Incidente, cuadrilla: Cuadrilla, horas: number) => {
    asignado(incidente, cuadrilla, horas - 2).iniciarTrabajo(cuadrilla.miembros[0]!, hora(horas));
    return incidente;
  };

  const resuelto = (incidente: Incidente, cuadrilla: Cuadrilla, foto: string, horas: number) => {
    const miembro = cuadrilla.miembros[0]!;
    enCurso(incidente, cuadrilla, horas - 4).resolver(miembro, new Evidencia(foto, 'Reparado', miembro, hora(horas)), hora(horas));
    return incidente;
  };

  const guardar = (incidente: Incidente) => incidenteRepo.save(incidente);

  // Incidentes del guion
  await continuarNumeracionEn(101);
  const i101 = validado(
    reportar(bache, lugar(-34.598503, -58.420346, 'Av. Medrano 950', 'Almagro'), 'Bache profundo en la mano que va al centro', diego, -26),
    -25,
  );
  i101.adherir(elena, hora(-20));
  i101.adherir(fede, hora(-10));
  await guardar(i101);
  const i102 = await guardar(
    validado(reportar(luminaria, lugar(-34.611515, -58.420871, 'Av. Rivadavia 3900', 'Almagro'), 'Luminaria apagada en la esquina', bruno, -30), -29),
  );
  await guardar(
    asignado(reportar(luminaria, lugar(-34.603916, -58.415515, 'Av. Corrientes 3600', 'Almagro'), 'Poste sin luz frente a la plaza', elena, -50), luminarias, -48),
  );
  await guardar(
    resuelto(
      reportar(luminaria, lugar(-34.606436, -58.412309, 'Sarmiento 3300', 'Balvanera'), 'Luminaria intermitente toda la noche', fede, -72),
      luminarias,
      `fotos/${FOTOS_DEL_SEED.luminaria}`,
      -56,
    ),
  );

  await continuarNumeracionEn(110);
  await guardar(validado(reportar(bache, lugar(-34.608676, -58.422807, 'Av. Díaz Vélez 4000', 'Almagro'), 'Bache que crece con cada lluvia', bruno, 0), 0));
  await guardar(validado(reportar(bache, lugar(-34.602736, -58.415549, 'Billinghurst 600', 'Almagro'), 'Bache sobre la senda peatonal', diego, -72), -71));

  // Carga de las cuadrillas: Norte 4, Luminarias 1 (#103), Sur 2
  await continuarNumeracionEn(200);
  await guardar(asignado(reportar(bache, lugar(-34.615412, -58.411036, 'Av. Belgrano 3200', 'Balvanera'), 'Bache en la parada del colectivo', elena, -40), norte, -38));
  await guardar(enCurso(reportar(veredaRota, lugar(-34.603259, -58.421045, 'Av. Medrano 600', 'Almagro'), 'Baldosas levantadas por una raíz', ana, -100), norte, -90));
  await guardar(asignado(reportar(bache, lugar(-34.60458, -58.40548, 'Av. Pueyrredón 500', 'Balvanera'), 'Bache frente a la escuela', fede, -20), norte, -18));
  await guardar(enCurso(reportar(luminaria, lugar(-34.608622, -58.419925, 'Av. Díaz Vélez 3800', 'Almagro'), 'Dos luminarias apagadas en la cuadra', diego, -15), norte, -12));
  await guardar(asignado(reportar(basural, lugar(-34.622346, -58.416299, 'Av. Boedo 800', 'Boedo'), 'Basural en la vereda del baldío', elena, -10), sur, -8));
  await guardar(enCurso(reportar(arbolCaido, lugar(-34.620928, -58.414899, 'Av. Independencia 3500', 'Boedo'), 'Rama caída sobre la calle', fede, -5), sur, -3));

  // Otros estados, para que la bandeja y "Mis reportes" no estén vacíos
  await guardar(reportar(bache, lugar(-34.618187, -58.428468, 'Av. La Plata 300', 'Almagro'), 'Bache en la bajada del garaje', ana, -3));
  const rechazado = reportar(basural, lugar(-34.606711, -58.408483, 'Sarmiento 3000', 'Balvanera'), 'Basura acumulada en la esquina', bruno, -12);
  rechazado.rechazar(carla, 'Es un contenedor municipal, no un basural', hora(-11));
  await guardar(rechazado);
  const cerrado = resuelto(reportar(veredaRota, lugar(-34.627776, -58.415825, 'Av. Boedo 1200', 'Boedo'), 'Vereda hundida', ana, -200), sur, `fotos/${FOTOS_DEL_SEED.vereda}`, -160);
  cerrado.cerrar(ana.usuario, hora(-150));
  await guardar(cerrado);
  const duplicado = reportar(luminaria, lugar(-34.611515, -58.420871, 'Av. Rivadavia 3900', 'Almagro'), 'No hay luz en la esquina', fede, -28);
  duplicado.marcarDuplicadoDe(i102, carla, hora(-27));
  await guardar(duplicado);
}
