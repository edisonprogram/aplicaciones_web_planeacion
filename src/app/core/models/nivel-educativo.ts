import { normalizar } from '../utils/texto';

export interface NivelEducativoJSON {
  nombre: string;
  gradoMin: number;
  gradoMax: number;
  areasLibres: boolean;
  areasPermitidas: string[];
}

/** Nivel educativo cargado desde un archivo JSON. Define qué áreas puede dictar el docente en cada grado. */
export class NivelEducativo {
  constructor(
    private readonly _nombre: string,
    private readonly _gradoMin: number,
    private readonly _gradoMax: number,
    private readonly _areasLibres: boolean,
    private readonly _areasPermitidas: string[]
  ) {}

  get nombre(): string { return this._nombre; }
  get areasLibres(): boolean { return this._areasLibres; }
  get areasPermitidas(): string[] { return [...this._areasPermitidas]; }

  incluyeGrado(grado: number): boolean {
    return grado >= this._gradoMin && grado <= this._gradoMax;
  }

  permiteArea(nombreArea: string): boolean {
    if (this._areasLibres) return true;
    return this._areasPermitidas.some((a) => normalizar(a) === normalizar(nombreArea));
  }

  static fromJSON(d: NivelEducativoJSON): NivelEducativo {
    return new NivelEducativo(d.nombre, d.gradoMin, d.gradoMax, d.areasLibres, d.areasPermitidas);
  }
}
