import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LocalStorageRepository } from './local-storage-repository';
import { PlaneacionRepository } from '../repositories/planeacion-repository';
import { Planeacion, PlaneacionJSON } from '../models/planeacion';

@Injectable()
export class PlaneacionLocalRepository extends LocalStorageRepository<Planeacion, PlaneacionJSON> implements PlaneacionRepository {
  constructor() {
    super('sgctic_planeaciones', Planeacion.fromJSON);
  }

  getByDocente(docenteId: number): Observable<Planeacion[]> {
    return this.buscar((p) => p.docenteId === docenteId);
  }
}
