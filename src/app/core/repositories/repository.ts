import { Observable } from 'rxjs';

/** Contrato base del patrón Repository: las operaciones CRUD que toda entidad necesita. */
export abstract class Repository<T> {
  abstract getAll(): Observable<T[]>;
  abstract getById(id: number): Observable<T>;
  abstract create(item: T): Observable<T>;
  abstract update(id: number, item: T): Observable<T>;
  abstract delete(id: number): Observable<void>;
}
