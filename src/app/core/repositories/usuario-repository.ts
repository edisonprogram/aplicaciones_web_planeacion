import { Observable } from 'rxjs';
import { Repository } from './repository';
import { Usuario } from '../models/usuario';

export abstract class UsuarioRepository extends Repository<Usuario> {
  abstract buscarPorCorreo(correo: string): Observable<Usuario | undefined>;
}
