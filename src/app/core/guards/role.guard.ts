import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthFacade } from '../facades/auth.facade';
import { Rol } from '../models/usuario';

/** Permite entrar solo a los roles indicados en data: { roles: [...] } de la ruta. */
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthFacade);
  const router = inject(Router);
  const roles = (route.data['roles'] ?? []) as Rol[];
  const rol = auth.sesion?.rol;
  return rol && roles.includes(rol) ? true : router.createUrlTree(['/dashboard']);
};
