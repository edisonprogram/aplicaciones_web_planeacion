import { inject, Injectable } from '@angular/core';
import { shareReplay } from 'rxjs';
import { CatalogoRepository } from '../repositories/catalogo-repository';

/** Expone los catálogos JSON. Cada archivo se pide una sola vez y se guarda en caché. */
@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly repo = inject(CatalogoRepository);

  readonly niveles$ = this.repo.getNiveles().pipe(shareReplay(1));
  readonly areasSugeridas$ = this.repo.getAreasSugeridas().pipe(shareReplay(1));
  readonly tiposActividad$ = this.repo.getTiposActividad().pipe(shareReplay(1));
  readonly estados$ = this.repo.getEstados().pipe(shareReplay(1));
  readonly etiquetasSugeridas$ = this.repo.getEtiquetasSugeridas().pipe(shareReplay(1));

  usuariosSemilla() {
    return this.repo.getUsuariosSemilla();
  }
}
