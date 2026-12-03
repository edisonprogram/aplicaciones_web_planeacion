import { Observable } from 'rxjs';
import { Repository } from './repository';
import { Grupo } from '../models/grupo';

export abstract class GrupoRepository extends Repository<Grupo> {
  abstract getByDocente(docenteId: number): Observable<Grupo[]>;
}
