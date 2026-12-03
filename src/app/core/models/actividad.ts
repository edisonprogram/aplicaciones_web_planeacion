import { Entidad } from './entidad';
import { fechaValida } from '../utils/fechas';

export type EstadoActividad = 'pendiente' | 'en_desarrollo' | 'completada';

export interface ActividadJSON {
  id: number;
  nombre: string;
  descripcion: string;
  fecha: string;
  tipo: string;
  estado: EstadoActividad;
}

/** Actividad pedagógica que hace parte de una planeación. */
export class Actividad implements Entidad<ActividadJSON> {
  private _id = 0;
  private _nombre = '';
  private _descripcion = '';
  private _fecha = '';
  private _tipo = '';
  private _estado: EstadoActividad = 'pendiente';

  constructor(id: number, nombre: string, descripcion: string, fecha: string, tipo: string, estado: EstadoActividad = 'pendiente') {
    this._id = id;
    this.nombre = nombre;
    this._descripcion = descripcion;
    this.fecha = fecha;
    this._tipo = tipo;
    this._estado = estado;
  }

  get id(): number { return this._id; }
  set id(valor: number) { this._id = valor; }

  get nombre(): string { return this._nombre; }
  set nombre(valor: string) {
    if (!valor || !valor.trim()) throw new Error('El nombre de la actividad es obligatorio.');
    this._nombre = valor.trim();
  }

  get descripcion(): string { return this._descripcion; }
  set descripcion(valor: string) { this._descripcion = (valor ?? '').trim(); }

  get fecha(): string { return this._fecha; }
  set fecha(valor: string) {
    if (!fechaValida(valor)) throw new Error('La fecha de la actividad no es válida.');
    this._fecha = valor;
  }

  get tipo(): string { return this._tipo; }
  set tipo(valor: string) { this._tipo = valor; }

  get estado(): EstadoActividad { return this._estado; }
  set estado(valor: EstadoActividad) { this._estado = valor; }

  marcarCompletada(): void {
    this._estado = 'completada';
  }

  estaVencida(hoy: string): boolean {
    return this._estado !== 'completada' && this._fecha < hoy;
  }

  toJSON(): ActividadJSON {
    return { id: this._id, nombre: this._nombre, descripcion: this._descripcion, fecha: this._fecha, tipo: this._tipo, estado: this._estado };
  }

  static fromJSON(d: ActividadJSON): Actividad {
    return new Actividad(d.id, d.nombre, d.descripcion, d.fecha, d.tipo, d.estado);
  }
}
