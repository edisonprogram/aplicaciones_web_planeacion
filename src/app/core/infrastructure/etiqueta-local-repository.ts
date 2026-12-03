import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LocalStorageRepository } from './local-storage-repository';
import { EtiquetaRepository } from '../repositories/etiqueta-repository';
import { Etiqueta, EtiquetaJSON } from '../models/etiqueta';

@Injectable()
export class EtiquetaLocalRepository extends LocalStorageRepository<Etiqueta, EtiquetaJSON> implements EtiquetaRepository {
  constructor() {
    super('sgctic_etiquetas', Etiqueta.fromJSON);
  }

  getByDocente(docenteId: number): Observable<Etiqueta[]> {
    return this.buscar((e) => e.docenteId === docenteId);
  }
}
