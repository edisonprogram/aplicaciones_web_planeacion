import { inject, Injectable } from '@angular/core';
import { defer, map, Observable, switchMap, throwError } from 'rxjs';
import { ConfiguracionRepository } from '../repositories/configuracion-repository';
import { PlaneacionRepository } from '../repositories/planeacion-repository';
import { AuthFacade } from '../facades/auth.facade';
import { Configuracion } from '../models/configuracion';

@Injectable({ providedIn: 'root' })
export class ConfiguracionService {
  private readonly repo = inject(ConfiguracionRepository);
  private readonly planeaciones = inject(PlaneacionRepository);
  private readonly auth = inject(AuthFacade);

  obtener(): Observable<Configuracion | undefined> {
    return this.repo.getByDocente(this.auth.docenteId).pipe(map((lista) => lista[0]));
  }

  guardar(institucion: string, anio: number, numeroPeriodos: number): Observable<Configuracion> {
    return defer(() => {
      const docenteId = this.auth.docenteId;
      return this.planeaciones.getByDocente(docenteId).pipe(
        switchMap((lista) => {
          if (lista.some((p) => p.periodo > numeroPeriodos)) {
            return throwError(() => new Error('Hay planeaciones en periodos mayores al número que quieres configurar.'));
          }
          return this.obtener();
        }),
        switchMap((actual) => {
          if (actual) {
            actual.institucion = institucion;
            actual.anio = anio;
            actual.numeroPeriodos = numeroPeriodos;
            return this.repo.update(actual.id, actual);
          }
          return this.repo.create(new Configuracion(0, docenteId, institucion, anio, numeroPeriodos));
        })
      );
    });
  }
}
