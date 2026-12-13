import { describe, expect, it } from 'vitest';
import { AsignacionPorCercania } from '../../src/models/AsignacionPorCercania.js';
import { AsignacionPorMenorCarga } from '../../src/models/AsignacionPorMenorCarga.js';
import { Cuadrilla } from '../../src/models/Cuadrilla.js';
import { ContextoAsignacion } from '../../src/models/EstrategiaAsignacion.js';
import { Incidente } from '../../src/models/Incidente.js';
import { RegistroDeEstrategias } from '../../src/models/RegistroDeEstrategias.js';
import { Ubicacion } from '../../src/models/Ubicacion.js';
import { BACHE, BRUNO, INICIO, LUMINARIA, MIEMBRO_LUMINARIAS, MIEMBRO_NORTE, OBELISCO } from './escenario.js';

// Las mismas cuadrillas que el seed de la demo, con la luminaria de Av. Rivadavia 3900.
const NORTE = new Cuadrilla('Norte', new Ubicacion(-34.5975, -58.4195), [BACHE, LUMINARIA], [MIEMBRO_NORTE]);
const LUMINARIAS = new Cuadrilla('Luminarias', OBELISCO, [LUMINARIA], [MIEMBRO_LUMINARIAS]);
const SUR = new Cuadrilla('Sur', new Ubicacion(-34.629, -58.417), [BACHE], [MIEMBRO_NORTE]);
const CUADRILLAS = [NORTE, LUMINARIAS, SUR];

const luminariaEnRivadavia = () =>
  Incidente.reportar(LUMINARIA, 'Luminaria apagada', new Ubicacion(-34.6107, -58.4207, 'Av. Rivadavia 3900'), BRUNO, INICIO);

const cargas = new ContextoAsignacion(new Map([['Norte', 4], ['Luminarias', 1], ['Sur', 2]]));

const nombres = (propuestas: { cuadrilla: Cuadrilla }[]) => propuestas.map((propuesta) => propuesta.cuadrilla.nombre);

describe('Estrategias de asignación', () => {
  it('por cercanía propone primero la base más cercana y explica la distancia', () => {
    const propuestas = new AsignacionPorCercania().proponer(luminariaEnRivadavia(), CUADRILLAS, cargas);

    expect(nombres(propuestas)).toEqual(['Norte', 'Luminarias']);
    expect(propuestas[0]!.justificacion).toMatch(/^A 1[,.]\d km de la base$/);
    expect(propuestas[0]!.score).toBeGreaterThan(propuestas[1]!.score);
  });

  it('por menor carga propone primero la cuadrilla con menos incidentes activos', () => {
    const propuestas = new AsignacionPorMenorCarga().proponer(luminariaEnRivadavia(), CUADRILLAS, cargas);

    expect(nombres(propuestas)).toEqual(['Luminarias', 'Norte']);
    expect(propuestas.map((propuesta) => propuesta.score)).toEqual([0.5, 0.2]);
    expect(propuestas[0]!.justificacion).toBe('1 incidente activo');
  });

  it('las dos estrategias proponen cuadrillas distintas para el mismo incidente', () => {
    const incidente = luminariaEnRivadavia();

    const porCercania = new AsignacionPorCercania().proponer(incidente, CUADRILLAS, cargas);
    const porMenorCarga = new AsignacionPorMenorCarga().proponer(incidente, CUADRILLAS, cargas);

    expect(porCercania[0]!.cuadrilla).not.toBe(porMenorCarga[0]!.cuadrilla);
  });

  it('no propone cuadrillas que no atienden el tipo del incidente', () => {
    const propuestas = new AsignacionPorMenorCarga().proponer(luminariaEnRivadavia(), [SUR], cargas);

    expect(propuestas).toEqual([]);
  });

  it('una cuadrilla sin incidentes activos tiene carga 0 y puntaje 1', () => {
    const [propuesta] = new AsignacionPorMenorCarga().proponer(luminariaEnRivadavia(), [LUMINARIAS], new ContextoAsignacion(new Map()));

    expect(propuesta).toMatchObject({ score: 1, justificacion: 'Sin incidentes activos' });
  });

  it('el registro devuelve cada estrategia por su nombre', () => {
    const registro = new RegistroDeEstrategias([new AsignacionPorCercania(), new AsignacionPorMenorCarga()]);

    expect(registro.disponibles()).toEqual(['cercania', 'menor-carga']);
    expect(registro.obtener('menor-carga')).toBeInstanceOf(AsignacionPorMenorCarga);
    expect(registro.obtener('al-azar')).toBeUndefined();
  });
});
