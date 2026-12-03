import { inject, Injectable } from '@angular/core';
import { defer, forkJoin, Observable, of, switchMap } from 'rxjs';
import { EtiquetaRepository } from '../repositories/etiqueta-repository';
import { PlaneacionRepository } from '../repositories/planeacion-repository';
import { AuthFacade } from '../facades/auth.facade';
import { Etiqueta } from '../models/etiqueta';
import { normalizar } from '../utils/texto';
import { throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EtiquetaService {
  private readonly repo = inject(EtiquetaRepository);
  private readonly planeaciones = inject(PlaneacionRepository);
  private readonly auth = inject(AuthFacade);

  listar(): Observable<Etiqueta[]> {
    return this.repo.getByDocente(this.auth.docenteId);
  }

  crear(nombre: string, color: string): Observable<Etiqueta> {
    return defer(() => {
      const nueva = new Etiqueta(0, this.auth.docenteId, nombre, color);
      return this.listar().pipe(
        switchMap((lista) => lista.some((e) => normalizar(e.nombre) === normalizar(nueva.nombre))
          ? throwError(() => new Error(`La etiqueta "${nueva.nombre}" ya existe.`))
          : this.repo.create(nueva))
      );
    });
  }

  /** Al eliminar una etiqueta se quita también de las planeaciones que la usaban. */
  eliminar(id: number): Observable<void> {
    return this.planeaciones.getByDocente(this.auth.docenteId).pipe(
      switchMap((lista) => {
        const afectadas = lista.filter((p) => p.etiquetaIds.includes(id));
        afectadas.forEach((p) => p.quitarEtiqueta(id));
        const cambios = afectadas.map((p) => this.planeaciones.update(p.id, p));
        return cambios.length ? forkJoin(cambios) : of([]);
      }),
      switchMap(() => this.repo.delete(id))
    );
  }
}
