import { Observable, of, throwError } from 'rxjs';
import { Entidad } from '../models/entidad';

/**
 * Implementación genérica del CRUD sobre localStorage.
 * Al leer, cada objeto JSON se reconstruye como instancia de su clase (no se usan objetos planos).
 */
export abstract class LocalStorageRepository<T extends Entidad<J>, J> {
  protected constructor(
    private readonly storageKey: string,
    private readonly reconstruir: (datos: J) => T
  ) {}

  getAll(): Observable<T[]> {
    return of(this.leer());
  }

  getById(id: number): Observable<T> {
    const item = this.leer().find((i) => i.id === id);
    return item ? of(item) : throwError(() => new Error(`No se encontró el registro con id ${id}.`));
  }

  create(item: T): Observable<T> {
    const items = this.leer();
    item.id = items.reduce((max, i) => Math.max(max, i.id), 0) + 1;
    items.push(item);
    this.guardar(items);
    return of(item);
  }

  update(id: number, item: T): Observable<T> {
    const items = this.leer();
    const indice = items.findIndex((i) => i.id === id);
    if (indice === -1) return throwError(() => new Error(`No se encontró el registro con id ${id}.`));
    item.id = id;
    items[indice] = item;
    this.guardar(items);
    return of(item);
  }

  delete(id: number): Observable<void> {
    const items = this.leer();
    const restantes = items.filter((i) => i.id !== id);
    if (restantes.length === items.length) return throwError(() => new Error(`No se encontró el registro con id ${id}.`));
    this.guardar(restantes);
    return of(undefined);
  }

  protected buscar(condicion: (item: T) => boolean): Observable<T[]> {
    return of(this.leer().filter(condicion));
  }

  private leer(): T[] {
    try {
      const texto = localStorage.getItem(this.storageKey);
      if (!texto) return [];
      const datos = JSON.parse(texto) as J[];
      const items: T[] = [];
      for (const d of datos) {
        try {
          items.push(this.reconstruir(d));
        } catch (error) {
          console.warn(`Registro inválido descartado en ${this.storageKey}`, error);
        }
      }
      return items;
    } catch (error) {
      console.error(`No se pudo leer ${this.storageKey}`, error);
      return [];
    }
  }

  private guardar(items: T[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(items.map((i) => i.toJSON())));
  }
}
