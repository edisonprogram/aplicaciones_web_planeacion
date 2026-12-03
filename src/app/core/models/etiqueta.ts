import { Entidad } from './entidad';

export interface EtiquetaJSON {
  id: number;
  docenteId: number;
  nombre: string;
  color: string;
}

/** Etiqueta libre que el docente crea para clasificar sus planeaciones (seguridad, redes, etc.). */
export class Etiqueta implements Entidad<EtiquetaJSON> {
  private _id = 0;
  private _docenteId = 0;
  private _nombre = '';
  private _color = '#5ecb8f';

  constructor(id: number, docenteId: number, nombre: string, color = '#5ecb8f') {
    this._id = id;
    this._docenteId = docenteId;
    this.nombre = nombre;
    this._color = color;
  }

  get id(): number { return this._id; }
  set id(valor: number) { this._id = valor; }
  get docenteId(): number { return this._docenteId; }

  get nombre(): string { return this._nombre; }
  set nombre(valor: string) {
    if (!valor || !valor.trim()) throw new Error('El nombre de la etiqueta es obligatorio.');
    this._nombre = valor.trim();
  }

  get color(): string { return this._color; }
  set color(valor: string) { this._color = valor; }

  toJSON(): EtiquetaJSON {
    return { id: this._id, docenteId: this._docenteId, nombre: this._nombre, color: this._color };
  }

  static fromJSON(d: EtiquetaJSON): Etiqueta {
    return new Etiqueta(d.id, d.docenteId, d.nombre, d.color);
  }
}
