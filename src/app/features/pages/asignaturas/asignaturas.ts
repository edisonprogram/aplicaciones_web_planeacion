import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AsignaturaService } from '../../../core/services/asignatura.service';
import { CatalogoService } from '../../../core/services/catalogo.service';
import { Asignatura } from '../../../core/models/asignatura';
import { confirmar, error, exito } from '../../../core/utils/alertas';
import { normalizar } from '../../../core/utils/texto';

@Component({
  selector: 'app-asignaturas',
  imports: [FormsModule],
  templateUrl: './asignaturas.html'
})
export class Asignaturas implements OnInit {
  private readonly servicio = inject(AsignaturaService);
  private readonly catalogo = inject(CatalogoService);

  asignaturas: Asignatura[] = [];
  sugeridas: string[] = [];
  private todasSugeridas: string[] = [];
  nombre = '';
  mensajeError = '';

  ngOnInit(): void {
    this.catalogo.areasSugeridas$.subscribe((a) => { this.todasSugeridas = a; this.cargar(); });
  }

  agregar(nombre: string = this.nombre): void {
    this.mensajeError = '';
    this.servicio.crear(nombre).subscribe({
      next: (a) => { exito(`Asignatura "${a.nombre}" creada`); this.nombre = ''; this.cargar(); },
      error: (e: Error) => (this.mensajeError = e.message)
    });
  }

  async eliminar(a: Asignatura): Promise<void> {
    if (!(await confirmar('Eliminar asignatura', `¿Eliminar "${a.nombre}"?`, 'Sí, eliminar'))) return;
    this.servicio.eliminar(a.id).subscribe({
      next: () => { exito('Asignatura eliminada'); this.cargar(); },
      error: (e: Error) => error(e.message)
    });
  }

  private cargar(): void {
    this.servicio.listar().subscribe((lista) => {
      this.asignaturas = lista;
      this.sugeridas = this.todasSugeridas.filter((s) => !lista.some((a) => normalizar(a.nombre) === normalizar(s)));
    });
  }
}
