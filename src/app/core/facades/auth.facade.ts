import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { UsuarioService } from '../services/usuario.service';
import { Rol, Usuario } from '../models/usuario';

export interface Sesion {
  id: number;
  nombre: string;
  rol: Rol;
}

/**
 * Maneja la sesión del usuario. Es una autenticación local para el prototipo académico:
 * no es un sistema de autenticación de producción (las contraseñas no se cifran).
 */
@Injectable({ providedIn: 'root' })
export class AuthFacade {
  private readonly usuarios = inject(UsuarioService);
  private readonly claveSesion = 'sgctic_sesion';

  login(correo: string, clave: string): Observable<Usuario> {
    return this.usuarios.iniciarSesion(correo, clave).pipe(
      tap((u) => sessionStorage.setItem(this.claveSesion, JSON.stringify({ id: u.id, nombre: u.nombre, rol: u.rol } as Sesion)))
    );
  }

  registrar(nombre: string, correo: string, password: string): Observable<Usuario> {
    return this.usuarios.registrarDocente(nombre, correo, password);
  }

  logout(): void {
    sessionStorage.removeItem(this.claveSesion);
  }

  get sesion(): Sesion | null {
    const texto = sessionStorage.getItem(this.claveSesion);
    return texto ? (JSON.parse(texto) as Sesion) : null;
  }

  get docenteId(): number {
    const sesion = this.sesion;
    if (!sesion) throw new Error('No hay una sesión activa.');
    return sesion.id;
  }

  estaAutenticado(): boolean {
    return this.sesion !== null;
  }

  esAdmin(): boolean {
    return this.sesion?.rol === 'admin';
  }
}
