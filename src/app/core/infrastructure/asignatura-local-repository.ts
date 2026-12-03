import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LocalStorageRepository } from './local-storage-repository';
import { AsignaturaRepository } from '../repositories/asignatura-repository';
import { Asignatura, AsignaturaJSON } from '../models/asignatura';

@Injectable()
export class AsignaturaLocalRepository extends LocalStorageRepository<Asignatura, AsignaturaJSON> implements AsignaturaRepository {
  constructor() {
    super('sgctic_asignaturas', Asignatura.fromJSON);
  }

  getByDocente(docenteId: number): Observable<Asignatura[]> {
    return this.buscar((a) => a.docenteId === docenteId);
  }
}
