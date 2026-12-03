import { Observable } from 'rxjs';
import { Repository } from './repository';
import { Etiqueta } from '../models/etiqueta';

export abstract class EtiquetaRepository extends Repository<Etiqueta> {
  abstract getByDocente(docenteId: number): Observable<Etiqueta[]>;
}
