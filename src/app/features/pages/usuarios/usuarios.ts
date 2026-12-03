import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthFacade } from '../../../core/facades/auth.facade';
import { UsuarioService } from '../../../core/services/usuario.service';
import { Rol, Usuario } from '../../../core/models/usuario';
import { confirmar, error, exito } from '../../../core/utils/alertas';

@Component({
  selector: 'app-usuarios',
  imports: [FormsModule],
  templateUrl: './usuarios.html'
})
export class Usuarios implements OnInit {
  private readonly servicio = inject(UsuarioService);
  private readonly auth = inject(AuthFacade);

  usuarios: Usuario[] = [];
  readonly miId = this.auth.sesion?.id ?? 0;
  nombre = '';
  correo = '';
  password = '';
  rol: Rol = 'docente';
  mensajeError = '';

  ngOnInit(): void {
    this.cargar();
  }

  crear(): void {
    this.mensajeError = '';
    this.servicio.crear(this.nombre, this.correo, this.password, this.rol).subscribe({
      next: (u) => {
        exito(`Usuario ${u.nombre} creado`);
        this.nombre = this.correo = this.password = '';
        this.rol = 'docente';
        this.cargar();
      },
      error: (e: Error) => (this.mensajeError = e.message)
    });
  }

  cambiarActivo(u: Usuario): void {
    this.servicio.cambiarActivo(u.id, !u.activo).subscribe({
      next: () => this.cargar(),
      error: (e: Error) => error(e.message)
    });
  }

  async eliminar(u: Usuario): Promise<void> {
    if (!(await confirmar('Eliminar usuario', `¿Eliminar la cuenta de ${u.nombre}?`, 'Sí, eliminar'))) return;
    this.servicio.eliminar(u.id).subscribe({
      next: () => { exito('Usuario eliminado'); this.cargar(); },
      error: (e: Error) => error(e.message)
    });
  }

  private cargar(): void {
    this.servicio.listar().subscribe((l) => (this.usuarios = l));
  }
}
