import { Entidad } from './entidad';
import { Actividad, ActividadJSON } from './actividad';
import { fechaValida } from '../utils/fechas';

export interface PlaneacionJSON {
  id: number;
  docenteId: number;
  grupoId: number;
  asignaturaId: number;
  periodo: number;
  titulo: string;
  descripcion: string;
  fechaInicio: string;
  fechaFin: string;
  etiquetaIds: number[];
  actividades: ActividadJSON[];
}

/** Planeación de clase: pertenece a un grupo, una asignatura y un periodo, y contiene actividades. */
export class Planeacion implements Entidad<PlaneacionJSON> {
  private _id = 0;
  private _docenteId = 0;
  private _grupoId = 0;
  private _asignaturaId = 0;
  private _periodo = 1;
  private _titulo = '';
  private _descripcion = '';
  private _fechaInicio = '';
  private _fechaFin = '';
  private _etiquetaIds: number[] = [];
  private _actividades: Actividad[] = [];

  constructor(id: number, docenteId: number, grupoId: number, asignaturaId: number, periodo: number, titulo: string,
              descripcion: string, fechaInicio: string, fechaFin: string, etiquetaIds: number[] = [], actividades: Actividad[] = []) {
    this._id = id;
    this._docenteId = docenteId;
    this._grupoId = grupoId;
    this._asignaturaId = asignaturaId;
    this._periodo = periodo;
    this.titulo = titulo;
    this._descripcion = descripcion;
    this._fechaInicio = fechaInicio;
    this._fechaFin = fechaFin;
    this._etiquetaIds = [...etiquetaIds];
    this._actividades = [...actividades];
  }

  get id(): number { return this._id; }
  set id(valor: number) { this._id = valor; }
  get docenteId(): number { return this._docenteId; }

  get grupoId(): number { return this._grupoId; }
  set grupoId(valor: number) { this._grupoId = valor; }

  get asignaturaId(): number { return this._asignaturaId; }
  set asignaturaId(valor: number) { this._asignaturaId = valor; }

  get periodo(): number { return this._periodo; }
  set periodo(valor: number) { this._periodo = valor; }

  get titulo(): string { return this._titulo; }
  set titulo(valor: string) {
    if (!valor || !valor.trim()) throw new Error('El título de la planeación es obligatorio.');
    this._titulo = valor.trim();
  }

  get descripcion(): string { return this._descripcion; }
  set descripcion(valor: string) { this._descripcion = (valor ?? '').trim(); }

  get fechaInicio(): string { return this._fechaInicio; }
  set fechaInicio(valor: string) { this._fechaInicio = valor; }

  get fechaFin(): string { return this._fechaFin; }
  set fechaFin(valor: string) { this._fechaFin = valor; }

  get etiquetaIds(): number[] { return [...this._etiquetaIds]; }
  set etiquetaIds(valor: number[]) { this._etiquetaIds = [...valor]; }

  get actividades(): Actividad[] { return [...this._actividades]; }

  agregarActividad(actividad: Actividad): void {
    actividad.id = this._actividades.reduce((max, a) => Math.max(max, a.id), 0) + 1;
    this._actividades.push(actividad);
  }

  eliminarActividad(actividadId: number): void {
    this._actividades = this._actividades.filter((a) => a.id !== actividadId);
  }

  quitarEtiqueta(etiquetaId: number): void {
    this._etiquetaIds = this._etiquetaIds.filter((e) => e !== etiquetaId);
  }

  /** Porcentaje (0 a 100) de actividades completadas. */
  calcularAvance(): number {
    if (this._actividades.length === 0) return 0;
    const completadas = this._actividades.filter((a) => a.estado === 'completada').length;
    return Math.round((completadas / this._actividades.length) * 100);
  }

  estaVencida(hoy: string): boolean {
    return this._fechaFin < hoy && this.calcularAvance() < 100;
  }

  /** Valida las reglas propias de la planeación y devuelve la lista de errores. */
  validar(): string[] {
    const errores: string[] = [];
    if (!this._grupoId) errores.push('Selecciona un grupo.');
    if (!this._asignaturaId) errores.push('Selecciona una asignatura.');
    if (!fechaValida(this._fechaInicio) || !fechaValida(this._fechaFin)) {
      errores.push('Las fechas de inicio y fin son obligatorias.');
    } else if (this._fechaFin < this._fechaInicio) {
      errores.push('La fecha de fin no puede ser anterior a la fecha de inicio.');
    }
    return errores;
  }

  /** Crea una copia lista para reutilizar: sin id y con las actividades en estado pendiente. */
  clonar(): Planeacion {
    const copia = new Planeacion(0, this._docenteId, this._grupoId, this._asignaturaId, this._periodo,
      `${this._titulo} (copia)`, this._descripcion, this._fechaInicio, this._fechaFin, this._etiquetaIds);
    this._actividades.forEach((a) => {
      copia.agregarActividad(new Actividad(0, a.nombre, a.descripcion, a.fecha, a.tipo, 'pendiente'));
    });
    return copia;
  }

  toJSON(): PlaneacionJSON {
    return {
      id: this._id, docenteId: this._docenteId, grupoId: this._grupoId, asignaturaId: this._asignaturaId,
      periodo: this._periodo, titulo: this._titulo, descripcion: this._descripcion,
      fechaInicio: this._fechaInicio, fechaFin: this._fechaFin, etiquetaIds: [...this._etiquetaIds],
      actividades: this._actividades.map((a) => a.toJSON())
    };
  }

  static fromJSON(d: PlaneacionJSON): Planeacion {
    return new Planeacion(d.id, d.docenteId, d.grupoId, d.asignaturaId, d.periodo, d.titulo, d.descripcion,
      d.fechaInicio, d.fechaFin, d.etiquetaIds, d.actividades.map((a) => Actividad.fromJSON(a)));
  }
}
