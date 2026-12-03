import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthFacade } from '../../../../core/facades/auth.facade';

@Component({
  selector: 'app-aside',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './aside.html'
})
export class Aside {
  private readonly auth = inject(AuthFacade);
  private readonly router = inject(Router);

  readonly sesion = this.auth.sesion;
  readonly esAdmin = this.auth.esAdmin();
  readonly iniciales = (this.sesion?.nombre ?? '?')
    .split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

  salir(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
