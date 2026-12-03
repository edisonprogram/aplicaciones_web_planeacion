import { Entidad } from './entidad';
import { Asignatura } from './asignatura';
import { NivelEducativo } from './nivel-educativo';

export interface GrupoJSON {
  id: number;
  docenteId: number;
  grado: number;
  seccion: string;
}

export class Grupo implements Entidad<GrupoJSON> {
  private _id = 0;
  private _docenteId = 0;
  private _grado = 1;
  private _seccion = '';

  constructor(id: number, docenteId: number, grado: number, seccion: string) {
    this._id = id;
    this._docenteId = docenteId;
    this.grado = grado;
    this.seccion = seccion;
  }

  get id(): number { return this._id; }
  set id(valor: number) { this._id = valor; }
  get docenteId(): number { return this._docenteId; }

  get grado(): number { return this._grado; }
  set grado(valor: number) {
    if (!Number.isInteger(valor) || valor < 1 || valor > 11) throw new Error('El grado debe estar entre 1 y 11.');
    this._grado = valor;
  }

  get seccion(): string { return this._seccion; }
  set seccion(valor: string) {
    if (!valor || !valor.trim()) throw new Error('La sección es obligatoria (ej. A, B, 01).');
    this._seccion = valor.trim().toUpperCase();
  }

  /** Nombre para mostrar, por ejemplo "5.º A". */
  nombre(): string {
    return `${this._grado}.º ${this._seccion}`;
  }

  nivel(niveles: NivelEducativo[]): NivelEducativo | undefined {
    return niveles.find((n) => n.incluyeGrado(this._grado));
  }

  /** Regla de negocio: en grados 1 a 5 cualquier área; de 6 a 11 solo Tecnología e Informática. */
  permiteAsignatura(asignatura: Asignatura, niveles: NivelEducativo[]): boolean {
    const nivel = this.nivel(niveles);
    return nivel ? nivel.permiteArea(asignatura.nombre) : false;
  }

  toJSON(): GrupoJSON {
    return { id: this._id, docenteId: this._docenteId, grado: this._grado, seccion: this._seccion };
  }

  static fromJSON(d: GrupoJSON): Grupo {
    return new Grupo(d.id, d.docenteId, d.grado, d.seccion);
  }
}
