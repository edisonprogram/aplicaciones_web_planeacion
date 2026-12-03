import { Observable } from 'rxjs';
import { Repository } from './repository';
import { Configuracion } from '../models/configuracion';

export abstract class ConfiguracionRepository extends Repository<Configuracion> {
  abstract getByDocente(docenteId: number): Observable<Configuracion[]>;
}
