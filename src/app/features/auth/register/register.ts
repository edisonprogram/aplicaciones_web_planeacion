import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthFacade } from '../../../core/facades/auth.facade';
import { exito } from '../../../core/utils/alertas';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html'
})
export class Register {
  private readonly auth = inject(AuthFacade);
  private readonly router = inject(Router);

  nombre = '';
  correo = '';
  password = '';
  confirmar = '';
  error = '';

  registrar(): void {
    this.error = '';
    if (this.password !== this.confirmar) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }
    this.auth.registrar(this.nombre, this.correo, this.password).subscribe({
      next: () => {
        exito('Cuenta creada. Ya puedes iniciar sesión.');
        this.router.navigate(['/login']);
      },
      error: (e: Error) => (this.error = e.message)
    });
  }
}
