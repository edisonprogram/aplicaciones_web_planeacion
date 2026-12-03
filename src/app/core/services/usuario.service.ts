import { inject, Injectable } from '@angular/core';
import { defer, forkJoin, map, Observable, of, switchMap, throwError } from 'rxjs';
import { UsuarioRepository } from '../repositories/usuario-repository';
import { CatalogoService } from './catalogo.service';
import { Rol, Usuario } from '../models/usuario';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly repo = inject(UsuarioRepository);
  private readonly catalogo = inject(CatalogoService);

  listar(): Observable<Usuario[]> {
    return this.repo.getAll();
  }

  /** El administrador crea usuarios de cualquier rol. */
  crear(nombre: string, correo: string, password: string, rol: Rol): Observable<Usuario> {
    return defer(() => {
      const nuevo = new Usuario(0, nombre, correo, password, rol);
      return this.repo.buscarPorCorreo(nuevo.correo).pipe(
        switchMap((existe) => existe
          ? throwError(() => new Error('Ya existe una cuenta con ese correo.'))
          : this.repo.create(nuevo))
      );
    });
  }

  /** El registro público siempre crea docentes. */
  registrarDocente(nombre: string, correo: string, password: string): Observable<Usuario> {
    return this.crear(nombre, correo, password, 'docente');
  }

  cambiarActivo(id: number, activo: boolean): Observable<Usuario> {
    return this.repo.getById(id).pipe(
      switchMap((usuario) => {
        usuario.activo = activo;
        return this.repo.update(id, usuario);
      })
    );
  }

  eliminar(id: number): Observable<void> {
    return this.repo.delete(id);
  }

  iniciarSesion(correo: string, clave: string): Observable<Usuario> {
    return this.repo.buscarPorCorreo(correo).pipe(
      switchMap((usuario) => {
        if (!usuario || !usuario.credencialesValidas(correo, clave)) {
          return throwError(() => new Error('Correo o contraseña incorrectos.'));
        }
        if (!usuario.activo) {
          return throwError(() => new Error('Tu cuenta está desactivada. Contacta al administrador.'));
        }
        return of(usuario);
      })
    );
  }

  /** Primera ejecución: si no hay usuarios guardados, los carga desde usuarios-semilla.json. */
  sembrarSiVacio(): Observable<void> {
    return this.repo.getAll().pipe(
      switchMap((lista) => {
        if (lista.length > 0) return of(undefined);
        return this.catalogo.usuariosSemilla().pipe(
          switchMap((semilla) => forkJoin(semilla.map((d) => this.repo.create(Usuario.fromJSON(d))))),
          map(() => undefined)
        );
      })
    );
  }
}
