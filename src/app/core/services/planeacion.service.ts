import { inject, Injectable } from '@angular/core';
import { defer, forkJoin, Observable, switchMap, take, throwError, of } from 'rxjs';
import { PlaneacionRepository } from '../repositories/planeacion-repository';
import { GrupoRepository } from '../repositories/grupo-repository';
import { AsignaturaRepository } from '../repositories/asignatura-repository';
import { CatalogoService } from './catalogo.service';
import { ConfiguracionService } from './configuracion.service';
import { AuthFacade } from '../facades/auth.facade';
import { Planeacion } from '../models/planeacion';

@Injectable({ providedIn: 'root' })
export class PlaneacionService {
  private readonly repo = inject(PlaneacionRepository);
  private readonly grupos = inject(GrupoRepository);
  private readonly asignaturas = inject(AsignaturaRepository);
  private readonly catalogo = inject(CatalogoService);
  private readonly configuracion = inject(ConfiguracionService);
  private readonly auth = inject(AuthFacade);

  listar(): Observable<Planeacion[]> {
    return this.repo.getByDocente(this.auth.docenteId);
  }

  /** Un docente solo puede consultar sus propias planeaciones. */
  obtener(id: number): Observable<Planeacion> {
    return this.repo.getById(id).pipe(
      switchMap((p) => p.docenteId === this.auth.docenteId
        ? of(p)
        : throwError(() => new Error('No tienes permiso para ver esta planeación.')))
    );
  }

  /** Valida las reglas (propias y cruzadas con grupo, asignatura y periodos) y guarda. */
  guardar(planeacion: Planeacion): Observable<Planeacion> {
    return defer(() => {
      const errores = planeacion.validar();
      if (errores.length) throw new Error(errores.join(' '));

      const docenteId = this.auth.docenteId;
      const existente$: Observable<Planeacion | null> = planeacion.id ? this.obtener(planeacion.id) : of(null);

      return existente$.pipe(
        switchMap(() => forkJoin({
          grupo: this.grupos.getById(planeacion.grupoId),
          asignatura: this.asignaturas.getById(planeacion.asignaturaId),
          niveles: this.catalogo.niveles$.pipe(take(1)),
          config: this.configuracion.obtener()
        })),
        switchMap(({ grupo, asignatura, niveles, config }) => {
          if (grupo.docenteId !== docenteId || asignatura.docenteId !== docenteId) {
            throw new Error('El grupo o la asignatura no te pertenecen.');
          }
          if (!grupo.permiteAsignatura(asignatura, niveles)) {
            const nivel = grupo.nivel(niveles);
            const permitidas = nivel ? nivel.areasPermitidas.join(', ') : '';
            throw new Error(`En ${grupo.nombre()} (${nivel?.nombre ?? 'sin nivel'}) solo se puede planear: ${permitidas}.`);
          }
          const maximo = config?.numeroPeriodos ?? 4;
          if (planeacion.periodo < 1 || planeacion.periodo > maximo) {
            throw new Error(`El periodo debe estar entre 1 y ${maximo}.`);
          }
          return planeacion.id ? this.repo.update(planeacion.id, planeacion) : this.repo.create(planeacion);
        })
      );
    });
  }

  duplicar(id: number): Observable<Planeacion> {
    return this.obtener(id).pipe(switchMap((p) => this.repo.create(p.clonar())));
  }

  eliminar(id: number): Observable<void> {
    return this.obtener(id).pipe(switchMap(() => this.repo.delete(id)));
  }
}
