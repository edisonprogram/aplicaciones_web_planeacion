import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LocalStorageRepository } from './local-storage-repository';
import { GrupoRepository } from '../repositories/grupo-repository';
import { Grupo, GrupoJSON } from '../models/grupo';

@Injectable()
export class GrupoLocalRepository extends LocalStorageRepository<Grupo, GrupoJSON> implements GrupoRepository {
  constructor() {
    super('sgctic_grupos', Grupo.fromJSON);
  }

  getByDocente(docenteId: number): Observable<Grupo[]> {
    return this.buscar((g) => g.docenteId === docenteId);
  }
}
