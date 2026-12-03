import { Observable } from 'rxjs';
import { NivelEducativo } from '../models/nivel-educativo';
import { UsuarioJSON } from '../models/usuario';

export interface EstadoCatalogo {
  codigo: string;
  nombre: string;
}

export interface EtiquetaSugerida {
  nombre: string;
  color: string;
}

/** Contrato para recuperar los catálogos que viven en archivos JSON (solo lectura). */
export abstract class CatalogoRepository {
  abstract getNiveles(): Observable<NivelEducativo[]>;
  abstract getAreasSugeridas(): Observable<string[]>;
  abstract getTiposActividad(): Observable<string[]>;
  abstract getEstados(): Observable<EstadoCatalogo[]>;
  abstract getEtiquetasSugeridas(): Observable<EtiquetaSugerida[]>;
  abstract getUsuariosSemilla(): Observable<UsuarioJSON[]>;
}
