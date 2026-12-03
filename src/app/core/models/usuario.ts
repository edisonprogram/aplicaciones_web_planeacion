import { Entidad } from './entidad';

export type Rol = 'admin' | 'docente';

export interface UsuarioJSON {
  id: number;
  nombre: string;
  correo: string;
  password: string;
  rol: Rol;
  activo: boolean;
}

export class Usuario implements Entidad<UsuarioJSON> {
  private _id = 0;
  private _nombre = '';
  private _correo = '';
  private _password = '';
  private _rol: Rol = 'docente';
  private _activo = true;

  constructor(id: number, nombre: string, correo: string, password: string, rol: Rol = 'docente', activo = true) {
    this._id = id;
    this.nombre = nombre;
    this.correo = correo;
    this.password = password;
    this._rol = rol;
    this._activo = activo;
  }

  get id(): number { return this._id; }
  set id(valor: number) { this._id = valor; }

  get nombre(): string { return this._nombre; }
  set nombre(valor: string) {
    if (!valor || !valor.trim()) throw new Error('El nombre es obligatorio.');
    this._nombre = valor.trim();
  }

  get correo(): string { return this._correo; }
  set correo(valor: string) {
    const limpio = (valor ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) throw new Error('El correo no es válido.');
    this._correo = limpio;
  }

  get password(): string { return this._password; }
  set password(valor: string) {
    if (!valor || valor.length < 6) throw new Error('La contraseña debe tener mínimo 6 caracteres.');
    this._password = valor;
  }

  get rol(): Rol { return this._rol; }
  set rol(valor: Rol) { this._rol = valor; }

  get activo(): boolean { return this._activo; }
  set activo(valor: boolean) { this._activo = valor; }

  esAdmin(): boolean {
    return this._rol === 'admin';
  }

  credencialesValidas(correo: string, clave: string): boolean {
    return this._correo === correo.trim().toLowerCase() && this._password === clave;
  }

  toJSON(): UsuarioJSON {
    return { id: this._id, nombre: this._nombre, correo: this._correo, password: this._password, rol: this._rol, activo: this._activo };
  }

  static fromJSON(d: UsuarioJSON): Usuario {
    return new Usuario(d.id, d.nombre, d.correo, d.password, d.rol, d.activo);
  }
}
