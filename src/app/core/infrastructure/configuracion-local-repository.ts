import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LocalStorageRepository } from './local-storage-repository';
import { ConfiguracionRepository } from '../repositories/configuracion-repository';
import { Configuracion, ConfiguracionJSON } from '../models/configuracion';

@Injectable()
export class ConfiguracionLocalRepository extends LocalStorageRepository<Configuracion, ConfiguracionJSON> implements ConfiguracionRepository {
  constructor() {
    super('sgctic_configuraciones', Configuracion.fromJSON);
  }

  getByDocente(docenteId: number): Observable<Configuracion[]> {
    return this.buscar((c) => c.docenteId === docenteId);
  }
}
