import { UnprocessableEntityError } from '../errors/AppError.js';
import { masHoras } from '../utils/reloj.js';
import type { Usuario } from './Usuario.js';
import type { Accion } from './Accion.js';
import type { Cuadrilla } from './Cuadrilla.js';
import { type EstadoIncidente, Reportado } from './EstadoIncidente.js';
import type { EventoDominio } from './EventosIncidente.js';
import type { Adhesion, CambioDeEstado, Evidencia } from './RegistrosIncidente.js';
import type { TipoIncidente } from './TipoIncidente.js';
import type { Ubicacion } from './Ubicacion.js';
import type { Vecino } from './Vecino.js';

/**
 * Raíz del agregado. Encapsula las reglas del ciclo de vida (modelo de dominio rico): los servicios
 * de aplicación solo cargan el incidente, invocan uno de estos métodos, lo guardan y publican los
 * eventos que devuelve extraerEventos().
 *
 * La hora actual llega como parámetro (`ahora`): la obtiene el servicio de un Reloj inyectado,
 * porque las entidades no reciben inyección de dependencias.
 */
export class Incidente {
  private _id: number | undefined;
  private readonly _descripcion: string;
  private _vencimientoSla: Date;
  private _estado: EstadoIncidente;
  private _cuadrillaAsignada: Cuadrilla | null = null;
  private _original: Incidente | null = null;
  private _nivelEscalamiento = 0;
  private readonly _historial: CambioDeEstado[] = [];
  private readonly _adhesiones: Adhesion[] = [];
  private readonly _evidencias: Evidencia[] = [];
  private _eventos: EventoDominio[] = [];

  private constructor(
    readonly tipo: TipoIncidente,
    descripcion: string,
    readonly ubicacion: Ubicacion,
    readonly reportante: Vecino,
    readonly fechaReporte: Date,
  ) {
    this._descripcion = descripcion.trim();
    this._vencimientoSla = masHoras(fechaReporte, tipo.slaHoras);
    this._estado = Reportado.INSTANCIA;
    this._historial.push({
      estadoAnterior: null,
      estadoNuevo: Reportado.INSTANCIA.nombre,
      actor: reportante.usuario,
      fecha: fechaReporte,
      motivo: null,
    });
    this._eventos.push({ tipo: 'IncidenteReportado', incidente: this, ocurridoEn: fechaReporte });
  }

  static reportar(
    tipo: TipoIncidente,
    descripcion: string,
    ubicacion: Ubicacion,
    reportante: Vecino,
    ahora: Date,
    foto: Evidencia | null = null,
  ): Incidente {
    const incidente = new Incidente(tipo, descripcion, ubicacion, reportante, ahora);
    if (foto) incidente.agregarEvidencia(foto);
    return incidente;
  }

  /** Rearma un incidente guardado, sin volver a ejecutar las reglas ni los eventos del alta. Lo usa el repositorio. */
  static reconstituir(datos: DatosIncidente): Incidente {
    const incidente = new Incidente(datos.tipo, datos.descripcion, datos.ubicacion, datos.reportante, datos.fechaReporte);
    incidente._id = datos.id;
    incidente._vencimientoSla = datos.vencimientoSla;
    incidente._estado = datos.estado;
    incidente._cuadrillaAsignada = datos.cuadrillaAsignada;
    incidente._original = datos.original;
    incidente._nivelEscalamiento = datos.nivelEscalamiento;
    incidente._historial.splice(0, incidente._historial.length, ...datos.historial);
    incidente._adhesiones.push(...datos.adhesiones);
    incidente._evidencias.push(...datos.evidencias);
    incidente._eventos = [];
    return incidente;
  }

  // ---------------------------------------------------------------- comportamiento de negocio

  adherir(vecino: Vecino, ahora: Date): void {
    if (!this._estado.admiteAdhesiones()) {
      throw new UnprocessableEntityError(`Un incidente en estado ${this._estado.nombre} no admite adhesiones`);
    }
    if (this.esReportante(vecino.usuario)) {
      throw new UnprocessableEntityError('Quien reportó el incidente no puede adherir a él');
    }
    if (this._adhesiones.some((adhesion) => adhesion.vecino.usuario.esIgualA(vecino.usuario))) {
      throw new UnprocessableEntityError('El vecino ya adhirió a este incidente');
    }
    this._adhesiones.push({ vecino, fecha: ahora });
    this._eventos.push({ tipo: 'AdhesionRegistrada', incidente: this, vecino, ocurridoEn: ahora });
  }

  validar(operador: Usuario, ahora: Date): void {
    this._estado.validar(this, operador, ahora);
  }

  rechazar(operador: Usuario, motivo: string, ahora: Date): void {
    exigirMotivo(motivo);
    this._estado.rechazar(this, operador, motivo, ahora);
  }

  marcarDuplicadoDe(original: Incidente, operador: Usuario, ahora: Date): void {
    if (original === this || (original.id !== undefined && original.id === this.id)) {
      throw new UnprocessableEntityError('Un incidente no puede ser duplicado de sí mismo');
    }
    if (!original.tipo.esIgualA(this.tipo)) {
      throw new UnprocessableEntityError('El incidente original debe ser del mismo tipo');
    }
    this._estado.marcarDuplicadoDe(this, original, operador, ahora);
  }

  asignar(cuadrilla: Cuadrilla, operador: Usuario, ahora: Date): void {
    if (!cuadrilla.puedeAtender(this.tipo)) {
      throw new UnprocessableEntityError(`La cuadrilla ${cuadrilla.nombre} no tiene la especialidad ${this.tipo.nombre}`);
    }
    this._estado.asignar(this, cuadrilla, operador, ahora);
  }

  iniciarTrabajo(miembro: Usuario, ahora: Date): void {
    this._estado.iniciarTrabajo(this, miembro, ahora);
  }

  resolver(miembro: Usuario, evidencia: Evidencia | null, ahora: Date): void {
    if (!evidencia) {
      throw new UnprocessableEntityError('Para resolver un incidente hace falta una foto de evidencia');
    }
    this._estado.resolver(this, evidencia, miembro, ahora);
  }

  reabrir(vecino: Vecino, motivo: string, ahora: Date): void {
    if (!this.esReportante(vecino.usuario)) {
      throw new UnprocessableEntityError('Solo quien reportó el incidente puede reabrirlo');
    }
    exigirMotivo(motivo);
    this._estado.reabrir(this, vecino, motivo, ahora);
  }

  /** Lo cierra el vecino que reportó, confirmando la resolución. */
  cerrar(actor: Usuario, ahora: Date): void {
    if (!this.esReportante(actor)) {
      throw new UnprocessableEntityError('Solo quien reportó el incidente puede cerrarlo');
    }
    this._estado.cerrar(this, actor, ahora);
  }

  estaVencido(ahora: Date): boolean {
    return this._estado.cuentaParaSla() && ahora >= this._vencimientoSla;
  }

  /**
   * Escala como máximo una vez por período de SLA: con un SLA de 48 h, el nivel 1 llega a las 48 h
   * del reporte, el nivel 2 a las 96 h, etc. El escalamiento no es un estado porque no cambia el
   * comportamiento del incidente (no se usa State si el comportamiento no varía).
   */
  debeEscalar(ahora: Date): boolean {
    const proximoEscalamiento = masHoras(this._vencimientoSla, this.tipo.slaHoras * this._nivelEscalamiento);
    return this._estado.cuentaParaSla() && ahora >= proximoEscalamiento;
  }

  escalar(ahora: Date): void {
    if (!this.debeEscalar(ahora)) {
      throw new UnprocessableEntityError('El incidente no está en condiciones de escalar');
    }
    this._nivelEscalamiento++;
    this._eventos.push({ tipo: 'IncidenteEscalado', incidente: this, nivel: this._nivelEscalamiento, ocurridoEn: ahora });
  }

  accionesPermitidas(): ReadonlySet<Accion> {
    return this._estado.accionesPermitidas();
  }

  /** Devuelve los eventos ocurridos desde la última extracción, para publicarlos después de guardar. */
  extraerEventos(): EventoDominio[] {
    const pendientes = this._eventos;
    this._eventos = [];
    return pendientes;
  }

  esReportante(usuario: Usuario): boolean {
    return this.reportante.usuario.esIgualA(usuario);
  }

  // ------------------------------------------------- uso exclusivo de los estados (EstadoIncidente)

  /** Único punto de cambio de estado: garantiza que toda transición quede auditada y publicada. */
  cambiarEstado(nuevo: EstadoIncidente, actor: Usuario, motivo: string | null, ahora: Date): void {
    const anterior = this._estado;
    this._estado = nuevo;
    this._historial.push({ estadoAnterior: anterior.nombre, estadoNuevo: nuevo.nombre, actor, fecha: ahora, motivo });
    this._eventos.push({
      tipo: 'EstadoIncidenteCambiado',
      incidente: this,
      estadoAnterior: anterior.nombre,
      estadoNuevo: nuevo.nombre,
      actor,
      ocurridoEn: ahora,
    });
  }

  asignarCuadrilla(cuadrilla: Cuadrilla): void {
    this._cuadrillaAsignada = cuadrilla;
  }

  liberarCuadrilla(): void {
    this._cuadrillaAsignada = null;
  }

  registrarOriginal(original: Incidente): void {
    this._original = original;
  }

  agregarEvidencia(evidencia: Evidencia): void {
    this._evidencias.push(evidencia);
  }

  verificarMiembroDeCuadrillaAsignada(usuario: Usuario): void {
    if (!this._cuadrillaAsignada?.tieneMiembro(usuario)) {
      throw new UnprocessableEntityError(`${usuario} no pertenece a la cuadrilla asignada`);
    }
  }

  fechaUltimoCambio(): Date {
    return this._historial[this._historial.length - 1]!.fecha;
  }

  // ------------------------------------------------------------ uso exclusivo del repositorio

  /** Lo llama el repositorio después de guardar un incidente nuevo. */
  asignarId(id: number): void {
    if (this._id !== undefined) {
      throw new Error(`El incidente ya tiene id ${this._id}`);
    }
    this._id = id;
  }

  // ---------------------------------------------------------------- consultas

  get id(): number | undefined {
    return this._id;
  }

  get descripcion(): string {
    return this._descripcion;
  }

  get vencimientoSla(): Date {
    return this._vencimientoSla;
  }

  get estado(): EstadoIncidente {
    return this._estado;
  }

  get cuadrillaAsignada(): Cuadrilla | null {
    return this._cuadrillaAsignada;
  }

  get original(): Incidente | null {
    return this._original;
  }

  get nivelEscalamiento(): number {
    return this._nivelEscalamiento;
  }

  get historial(): readonly CambioDeEstado[] {
    return [...this._historial];
  }

  get adhesiones(): readonly Adhesion[] {
    return [...this._adhesiones];
  }

  get cantidadAdhesiones(): number {
    return this._adhesiones.length;
  }

  get evidencias(): readonly Evidencia[] {
    return [...this._evidencias];
  }
}

export interface DatosIncidente {
  id: number;
  tipo: TipoIncidente;
  descripcion: string;
  ubicacion: Ubicacion;
  reportante: Vecino;
  fechaReporte: Date;
  vencimientoSla: Date;
  estado: EstadoIncidente;
  cuadrillaAsignada: Cuadrilla | null;
  original: Incidente | null;
  nivelEscalamiento: number;
  historial: CambioDeEstado[];
  adhesiones: Adhesion[];
  evidencias: Evidencia[];
}

function exigirMotivo(motivo: string): void {
  if (!motivo.trim()) {
    throw new UnprocessableEntityError('El motivo es obligatorio');
  }
}
