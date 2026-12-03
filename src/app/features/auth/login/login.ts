import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthFacade } from '../../../core/facades/auth.facade';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html'
})
export class Login {
  private readonly auth = inject(AuthFacade);
  private readonly router = inject(Router);

  correo = '';
  clave = '';
  error = '';

  ingresar(): void {
    this.error = '';
    this.auth.login(this.correo, this.clave).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (e: Error) => (this.error = e.message)
    });
  }
}
