import * as incidenteRepo from '../repositories/incidenteRepository.js';
import type { NombreEstado } from '../models/EstadoIncidente.js';
import { publicar } from './publicadorDeEventos.js';

/** Estados en los que corre el SLA. El dominio lo confirma con `debeEscalar`; esto solo evita cargar el resto. */
const ESTADOS_CON_SLA: readonly NombreEstado[] = ['VALIDADO', 'ASIGNADO', 'EN_CURSO'];

export interface IncidenteEscalado {
  id: number;
  nivel: number;
}

/**
 * Control de SLA: escala los incidentes con el plazo vencido a la hora `ahora`. Cada control sube
 * como máximo un nivel por incidente; la regla de cuándo escalar es del incidente, no de este servicio.
 */
export const controlarSla = async (ahora: Date): Promise<IncidenteEscalado[]> => {
  const candidatos = (await Promise.all(ESTADOS_CON_SLA.map((estado) => incidenteRepo.getAll({ estado })))).flat();
  const escalados: IncidenteEscalado[] = [];

  for (const incidente of candidatos.filter((candidato) => candidato.debeEscalar(ahora))) {
    incidente.escalar(ahora);
    await incidenteRepo.save(incidente);
    await publicar(incidente.extraerEventos());
    escalados.push({ id: incidente.id!, nivel: incidente.nivelEscalamiento });
  }
  return escalados.sort((a, b) => a.id - b.id);
};
