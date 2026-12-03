import { Observable } from 'rxjs';
import { Repository } from './repository';
import { Asignatura } from '../models/asignatura';

export abstract class AsignaturaRepository extends Repository<Asignatura> {
  abstract getByDocente(docenteId: number): Observable<Asignatura[]>;
}
