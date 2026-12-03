import { Observable } from 'rxjs';
import { Repository } from './repository';
import { Planeacion } from '../models/planeacion';

export abstract class PlaneacionRepository extends Repository<Planeacion> {
  abstract getByDocente(docenteId: number): Observable<Planeacion[]>;
}
