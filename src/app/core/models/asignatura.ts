import { Entidad } from './entidad';
import { normalizar } from '../utils/texto';

export interface AsignaturaJSON {
  id: number;
  docenteId: number;
  nombre: string;
}

export class Asignatura implements Entidad<AsignaturaJSON> {
  private _id = 0;
  private _docenteId = 0;
  private _nombre = '';

  constructor(id: number, docenteId: number, nombre: string) {
    this._id = id;
    this._docenteId = docenteId;
    this.nombre = nombre;
  }

  get id(): number { return this._id; }
  set id(valor: number) { this._id = valor; }
  get docenteId(): number { return this._docenteId; }

  get nombre(): string { return this._nombre; }
  set nombre(valor: string) {
    if (!valor || !valor.trim()) throw new Error('El nombre de la asignatura es obligatorio.');
    this._nombre = valor.trim();
  }

  esTecnologia(): boolean {
    return normalizar(this._nombre) === 'tecnologia e informatica';
  }

  toJSON(): AsignaturaJSON {
    return { id: this._id, docenteId: this._docenteId, nombre: this._nombre };
  }

  static fromJSON(d: AsignaturaJSON): Asignatura {
    return new Asignatura(d.id, d.docenteId, d.nombre);
  }
}
