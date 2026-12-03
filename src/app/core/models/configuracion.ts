import { Entidad } from './entidad';

export interface ConfiguracionJSON {
  id: number;
  docenteId: number;
  institucion: string;
  anio: number;
  numeroPeriodos: number;
}

/** Configuración académica del docente: institución, año lectivo y número de periodos (2 a 4). */
export class Configuracion implements Entidad<ConfiguracionJSON> {
  private _id = 0;
  private _docenteId = 0;
  private _institucion = '';
  private _anio = new Date().getFullYear();
  private _numeroPeriodos = 4;

  constructor(id: number, docenteId: number, institucion: string, anio: number, numeroPeriodos: number) {
    this._id = id;
    this._docenteId = docenteId;
    this.institucion = institucion;
    this.anio = anio;
    this.numeroPeriodos = numeroPeriodos;
  }

  get id(): number { return this._id; }
  set id(valor: number) { this._id = valor; }
  get docenteId(): number { return this._docenteId; }

  get institucion(): string { return this._institucion; }
  set institucion(valor: string) {
    if (!valor || !valor.trim()) throw new Error('El nombre de la institución es obligatorio.');
    this._institucion = valor.trim();
  }

  get anio(): number { return this._anio; }
  set anio(valor: number) {
    if (!Number.isInteger(valor) || valor < 2000 || valor > 2100) throw new Error('El año lectivo no es válido.');
    this._anio = valor;
  }

  get numeroPeriodos(): number { return this._numeroPeriodos; }
  set numeroPeriodos(valor: number) {
    if (![2, 3, 4].includes(valor)) throw new Error('El número de periodos debe ser 2, 3 o 4.');
    this._numeroPeriodos = valor;
  }

  /** Devuelve [1, 2, ..., n] según el número de periodos configurado. */
  periodos(): number[] {
    return Array.from({ length: this._numeroPeriodos }, (_, i) => i + 1);
  }

  toJSON(): ConfiguracionJSON {
    return { id: this._id, docenteId: this._docenteId, institucion: this._institucion, anio: this._anio, numeroPeriodos: this._numeroPeriodos };
  }

  static fromJSON(d: ConfiguracionJSON): Configuracion {
    return new Configuracion(d.id, d.docenteId, d.institucion, d.anio, d.numeroPeriodos);
  }
}
