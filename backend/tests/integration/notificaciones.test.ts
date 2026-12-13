import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../../src/app.js';
import { TipoCanal } from '../../src/models/Permiso.js';
import type { Usuario } from '../../src/models/Usuario.js';
import { CanalEmail, CanalInApp, CanalSms, CanalWhatsApp } from '../../src/services/canales/CanalNotificacion.js';
import { crearCanal } from '../../src/services/canales/fabricaDeCanales.js';
import { configurarReloj, RelojDelSistema } from '../../src/utils/reloj.js';
import { RelojDeDemo } from '../../src/utils/relojDeDemo.js';
import {
  autorizacion,
  conectarBaseDePruebas,
  desconectarBaseDePruebas,
  type EscenarioGuardado,
  reiniciarBase,
} from '../db/baseDePruebas.js';
import { INICIO } from '../domain/escenario.js';

let escenario: EscenarioGuardado;

const como = (usuario: Usuario) => ({
  get: (ruta: string) => request(app).get(ruta).set('Authorization', autorizacion(usuario)),
  post: (ruta: string, cuerpo: object = {}) => request(app).post(ruta).set('Authorization', autorizacion(usuario)).send(cuerpo),
  patch: (ruta: string, cuerpo: object = {}) => request(app).patch(ruta).set('Authorization', autorizacion(usuario)).send(cuerpo),
});

/** Bruno (canal preferido: email) reporta un bache; la operadora lo valida y lo asigna a Norte. */
const bacheDeBrunoAsignado = async () => {
  const { body } = await como(escenario.bruno.usuario).post('/api/incidentes', {
    tipoIncidenteId: escenario.bache.id,
    descripcion: 'Bache profundo',
    latitud: -34.5986,
    longitud: -58.4202,
  });
  const cambio = (datos: object) => como(escenario.operadora).post(`/api/incidentes/${body.id}/cambios-de-estado`, datos);
  await cambio({ accion: 'VALIDAR' });
  await cambio({ accion: 'ASIGNAR', cuadrillaId: escenario.norte.id });
  return body.id as number;
};

describe('Notificaciones', () => {
  beforeAll(conectarBaseDePruebas);

  afterAll(async () => {
    configurarReloj(new RelojDelSistema());
    await desconectarBaseDePruebas();
  });

  beforeEach(async () => {
    configurarReloj(new RelojDeDemo(INICIO));
    escenario = await reiniciarBase();
  });

  it('la fábrica devuelve el adapter de cada canal', () => {
    expect(crearCanal(TipoCanal.IN_APP)).toBeInstanceOf(CanalInApp);
    expect(crearCanal(TipoCanal.EMAIL)).toBeInstanceOf(CanalEmail);
    expect(crearCanal(TipoCanal.SMS)).toBeInstanceOf(CanalSms);
    expect(crearCanal(TipoCanal.WHATSAPP)).toBeInstanceOf(CanalWhatsApp);
  });

  it('asignar avisa al vecino en la campana y por su canal preferido', async () => {
    const id = await bacheDeBrunoAsignado();

    const campana = await como(escenario.bruno.usuario).get('/api/notificaciones');
    const simuladas = await como(escenario.admin).get('/api/notificaciones/simuladas');

    expect(campana.status).toBe(200);
    expect(campana.body.noLeidas).toBe(2);
    expect(campana.body.notificaciones.map((n: { mensaje: string }) => n.mensaje)).toEqual([
      `El reclamo #${id} (Bache) fue asignado a la cuadrilla Norte.`,
      `El reclamo #${id} (Bache) fue validado por el municipio.`,
    ]);
    expect(simuladas.body).toHaveLength(2);
    expect(simuladas.body[0]).toMatchObject({ canal: 'EMAIL', destinatario: 'vecino.bruno', incidenteId: id });
  });

  it('no avisa a quien hizo el cambio ni a otros vecinos', async () => {
    await bacheDeBrunoAsignado();

    const operadora = await como(escenario.operadora).get('/api/notificaciones');
    const ana = await como(escenario.ana.usuario).get('/api/notificaciones');

    expect(operadora.body.notificaciones).toEqual([]);
    expect(ana.body.notificaciones).toEqual([]);
  });

  it('avisa a quien reportó cuando el reclamo se escala', async () => {
    const id = await bacheDeBrunoAsignado();

    await como(escenario.admin).post('/api/demo/reloj/avances', { horas: 48 });
    const campana = await como(escenario.bruno.usuario).get('/api/notificaciones');

    expect(campana.body.notificaciones[0].mensaje).toBe(`El reclamo #${id} (Bache) superó su plazo de atención y se priorizó.`);
  });

  it('cada uno marca como leídas solo sus notificaciones', async () => {
    await bacheDeBrunoAsignado();
    const { body } = await como(escenario.bruno.usuario).get('/api/notificaciones');
    const [ultima] = body.notificaciones;

    const deOtro = await como(escenario.ana.usuario).patch(`/api/notificaciones/${ultima.id}`, { leida: true });
    const sinDatos = await como(escenario.bruno.usuario).patch(`/api/notificaciones/${ultima.id}`, {});
    const propia = await como(escenario.bruno.usuario).patch(`/api/notificaciones/${ultima.id}`, { leida: true });
    const despues = await como(escenario.bruno.usuario).get('/api/notificaciones');
    const todas = await como(escenario.bruno.usuario).patch('/api/notificaciones', { leida: true });

    expect(deOtro.status).toBe(404);
    expect(sinDatos.status).toBe(400);
    expect(propia.body.leida).toBe(true);
    expect(despues.body.noLeidas).toBe(1);
    expect(todas.body.noLeidas).toBe(0);
  });

  it('solo el admin ve los envíos simulados', async () => {
    const respuesta = await como(escenario.bruno.usuario).get('/api/notificaciones/simuladas');

    expect(respuesta.status).toBe(403);
  });
});
