import { inject, Injectable } from '@angular/core';
import { defer, Observable, switchMap, throwError } from 'rxjs';
import { AsignaturaRepository } from '../repositories/asignatura-repository';
import { PlaneacionRepository } from '../repositories/planeacion-repository';
import { AuthFacade } from '../facades/auth.facade';
import { Asignatura } from '../models/asignatura';
import { normalizar } from '../utils/texto';

@Injectable({ providedIn: 'root' })
export class AsignaturaService {
  private readonly repo = inject(AsignaturaRepository);
  private readonly planeaciones = inject(PlaneacionRepository);
  private readonly auth = inject(AuthFacade);

  listar(): Observable<Asignatura[]> {
    return this.repo.getByDocente(this.auth.docenteId);
  }

  crear(nombre: string): Observable<Asignatura> {
    return defer(() => {
      const nueva = new Asignatura(0, this.auth.docenteId, nombre);
      return this.listar().pipe(
        switchMap((lista) => lista.some((a) => normalizar(a.nombre) === normalizar(nueva.nombre))
          ? throwError(() => new Error(`La asignatura "${nueva.nombre}" ya existe.`))
          : this.repo.create(nueva))
      );
    });
  }

  eliminar(id: number): Observable<void> {
    return this.planeaciones.getByDocente(this.auth.docenteId).pipe(
      switchMap((lista) => lista.some((p) => p.asignaturaId === id)
        ? throwError(() => new Error('No se puede eliminar: la asignatura tiene planeaciones asociadas.'))
        : this.repo.delete(id))
    );
  }
}
