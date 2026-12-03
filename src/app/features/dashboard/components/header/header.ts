import { Component, inject } from '@angular/core';
import { AuthFacade } from '../../../../core/facades/auth.facade';

@Component({
  selector: 'app-header',
  templateUrl: './header.html'
})
export class Header {
  private readonly auth = inject(AuthFacade);

  readonly nombre = this.auth.sesion?.nombre ?? '';
  readonly rol = this.auth.sesion?.rol === 'admin' ? 'Administrador' : 'Docente';
  readonly fecha = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
