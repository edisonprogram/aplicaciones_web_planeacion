import { inject, Injectable } from '@angular/core';
import { defer, Observable, switchMap, throwError } from 'rxjs';
import { GrupoRepository } from '../repositories/grupo-repository';
import { PlaneacionRepository } from '../repositories/planeacion-repository';
import { AuthFacade } from '../facades/auth.facade';
import { Grupo } from '../models/grupo';

@Injectable({ providedIn: 'root' })
export class GrupoService {
  private readonly repo = inject(GrupoRepository);
  private readonly planeaciones = inject(PlaneacionRepository);
  private readonly auth = inject(AuthFacade);

  listar(): Observable<Grupo[]> {
    return this.repo.getByDocente(this.auth.docenteId);
  }

  crear(grado: number, seccion: string): Observable<Grupo> {
    return defer(() => {
      const nuevo = new Grupo(0, this.auth.docenteId, grado, seccion);
      return this.listar().pipe(
        switchMap((lista) => lista.some((g) => g.nombre() === nuevo.nombre())
          ? throwError(() => new Error(`El grupo ${nuevo.nombre()} ya existe.`))
          : this.repo.create(nuevo))
      );
    });
  }

  /** No se puede eliminar un grupo que todavía tiene planeaciones asociadas. */
  eliminar(id: number): Observable<void> {
    return this.planeaciones.getByDocente(this.auth.docenteId).pipe(
      switchMap((lista) => lista.some((p) => p.grupoId === id)
        ? throwError(() => new Error('No se puede eliminar: el grupo tiene planeaciones asociadas.'))
        : this.repo.delete(id))
    );
  }
}
