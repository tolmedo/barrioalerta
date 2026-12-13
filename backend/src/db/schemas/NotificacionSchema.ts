import { EntitySchema } from 'typeorm';
import type { UsuarioFila } from './UsuarioSchema.js';

export interface NotificacionFila {
  id: number;
  canal: string;
  mensaje: string;
  incidenteId: number;
  fecha: Date;
  leida: boolean;
  destinatario: UsuarioFila;
  /** Solo para la clave foránea; se lee y se escribe con incidenteId. */
  incidente?: { id: number };
}

/** El índice resuelve la consulta de la campana: las de un usuario, las más nuevas primero. */
export const NotificacionSchema = new EntitySchema<NotificacionFila>({
  name: 'Notificacion',
  tableName: 'notificacion',
  columns: {
    id: { type: 'int', primary: true, generated: 'increment' },
    canal: { type: 'varchar' },
    mensaje: { type: 'text' },
    incidenteId: { name: 'incidente_id', type: 'int' },
    fecha: { type: 'timestamptz' },
    leida: { type: 'boolean', default: false },
  },
  relations: {
    destinatario: { type: 'many-to-one', target: 'Usuario', joinColumn: { name: 'destinatario_id' }, nullable: false },
    incidente: { type: 'many-to-one', target: 'Incidente', joinColumn: { name: 'incidente_id' }, nullable: false, onDelete: 'CASCADE' },
  },
  indices: [{ name: 'idx_notificacion_destinatario', columns: ['destinatario', 'leida', 'fecha'] }],
});
