import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../../src/app.js';
import type { Usuario } from '../../src/models/Usuario.js';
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
});

const avanzar = (horas: unknown) => como(escenario.admin).post('/api/demo/reloj/avances', { horas });

/** Reporta un bache como Ana y, si se pide, lo valida como la operadora (desde ahí corre el SLA de 48 h). */
const unBache = async ({ validado }: { validado: boolean }) => {
  const { body } = await como(escenario.ana.usuario).post('/api/incidentes', {
    tipoIncidenteId: escenario.bache.id,
    descripcion: 'Bache profundo',
    latitud: -34.5986,
    longitud: -58.4202,
  });
  if (validado) {
    await como(escenario.operadora).post(`/api/incidentes/${body.id}/cambios-de-estado`, { accion: 'VALIDAR' });
  }
  return body.id as number;
};

describe('API de demo: reloj y control de SLA', () => {
  beforeAll(conectarBaseDePruebas);

  afterAll(async () => {
    configurarReloj(new RelojDelSistema());
    await desconectarBaseDePruebas();
  });

  beforeEach(async () => {
    configurarReloj(new RelojDeDemo(INICIO));
    escenario = await reiniciarBase();
  });

  it('GET /api/demo/reloj devuelve la hora del reloj de demo', async () => {
    const respuesta = await como(escenario.ana.usuario).get('/api/demo/reloj');

    expect(respuesta.body).toEqual({ ahora: INICIO.toISOString(), modoDemo: true });
  });

  it('"+48 h" escala los incidentes con el SLA vencido, y solo esos', async () => {
    const vencido = await unBache({ validado: true });
    await unBache({ validado: false });

    const antes = await avanzar(47);
    const despues = await avanzar(1);

    expect(antes.body.escalados).toEqual([]);
    expect(despues.status).toBe(201);
    expect(despues.body).toEqual({
      ahora: new Date(INICIO.getTime() + 48 * 3_600_000).toISOString(),
      modoDemo: true,
      escalados: [{ id: vencido, nivel: 1 }],
    });
    const { body: incidente } = await como(escenario.operadora).get(`/api/incidentes/${vencido}`);
    expect(incidente.nivelEscalamiento).toBe(1);
  });

  it('escala como máximo un nivel por período de SLA', async () => {
    const id = await unBache({ validado: true });
    await avanzar(48);

    const otraVez = await como(escenario.admin).post('/api/demo/controles-sla');
    const otroPeriodo = await avanzar(48);

    expect(otraVez.body.escalados).toEqual([]);
    expect(otroPeriodo.body.escalados).toEqual([{ id, nivel: 2 }]);
  });

  it('solo un rol con permiso de demo opera el reloj, con horas válidas y en modo demo', async () => {
    const operadora = await como(escenario.operadora).post('/api/demo/reloj/avances', { horas: 48 });
    const horasInvalidas = await avanzar(-5);
    configurarReloj(new RelojDelSistema());
    const sinModoDemo = await avanzar(48);

    expect(operadora.status).toBe(403);
    expect(horasInvalidas.status).toBe(400);
    expect(sinModoDemo.status).toBe(409);
  });
});
