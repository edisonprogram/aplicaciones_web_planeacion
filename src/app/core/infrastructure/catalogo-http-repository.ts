import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { CatalogoRepository, EstadoCatalogo, EtiquetaSugerida } from '../repositories/catalogo-repository';
import { NivelEducativo, NivelEducativoJSON } from '../models/nivel-educativo';
import { UsuarioJSON } from '../models/usuario';

/** Recupera los catálogos desde los archivos JSON de la carpeta public/data usando HttpClient. */
@Injectable()
export class CatalogoHttpRepository implements CatalogoRepository {
  private readonly http = inject(HttpClient);
  private readonly ruta = 'data/';

  getNiveles(): Observable<NivelEducativo[]> {
    return this.http.get<NivelEducativoJSON[]>(`${this.ruta}niveles-educativos.json`)
      .pipe(map((lista) => lista.map((n) => NivelEducativo.fromJSON(n))));
  }

  getAreasSugeridas(): Observable<string[]> {
    return this.http.get<string[]>(`${this.ruta}areas-sugeridas.json`);
  }

  getTiposActividad(): Observable<string[]> {
    return this.http.get<string[]>(`${this.ruta}tipos-actividad.json`);
  }

  getEstados(): Observable<EstadoCatalogo[]> {
    return this.http.get<EstadoCatalogo[]>(`${this.ruta}estados.json`);
  }

  getEtiquetasSugeridas(): Observable<EtiquetaSugerida[]> {
    return this.http.get<EtiquetaSugerida[]>(`${this.ruta}etiquetas-sugeridas.json`);
  }

  getUsuariosSemilla(): Observable<UsuarioJSON[]> {
    return this.http.get<UsuarioJSON[]>(`${this.ruta}usuarios-semilla.json`);
  }
}
