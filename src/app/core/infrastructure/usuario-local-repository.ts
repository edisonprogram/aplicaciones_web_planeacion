import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { LocalStorageRepository } from './local-storage-repository';
import { UsuarioRepository } from '../repositories/usuario-repository';
import { Usuario, UsuarioJSON } from '../models/usuario';

@Injectable()
export class UsuarioLocalRepository extends LocalStorageRepository<Usuario, UsuarioJSON> implements UsuarioRepository {
  constructor() {
    super('sgctic_usuarios', Usuario.fromJSON);
  }

  buscarPorCorreo(correo: string): Observable<Usuario | undefined> {
    const buscado = correo.trim().toLowerCase();
    return this.buscar((u) => u.correo === buscado).pipe(map((lista) => lista[0]));
  }
}
