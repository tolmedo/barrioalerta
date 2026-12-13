import type { EventoDominio } from '../models/EventosIncidente.js';

/** Quien reacciona a los eventos del dominio (Observer). */
export type SuscriptorDeEventos = (evento: EventoDominio) => Promise<void>;

const suscriptores: SuscriptorDeEventos[] = [];

/** Se llama una vez, al armar la aplicación (app.ts). */
export const suscribir = (suscriptor: SuscriptorDeEventos) => {
  suscriptores.push(suscriptor);
};

/**
 * Los servicios publican los eventos del incidente después de guardarlo. Si un suscriptor falla,
 * se registra el error y la operación del usuario no se revierte: el incidente ya quedó guardado.
 */
export const publicar = async (eventos: readonly EventoDominio[]) => {
  for (const evento of eventos) {
    for (const suscriptor of suscriptores) {
      try {
        await suscriptor(evento);
      } catch (error) {
        console.error(`No se pudo procesar el evento ${evento.tipo}:`, error);
      }
    }
  }
};
