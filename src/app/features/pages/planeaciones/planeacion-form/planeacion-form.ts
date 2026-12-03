import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatosFormulario, PlaneacionFacade } from '../../../../core/facades/planeacion.facade';
import { error as mostrarError, exito } from '../../../../core/utils/alertas';

@Component({
  selector: 'app-planeacion-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './planeacion-form.html'
})
export class PlaneacionForm implements OnInit {
  private readonly facade = inject(PlaneacionFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  datos: DatosFormulario | null = null;
  esEdicion = false;
  error = '';

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.esEdicion = id !== null;
    this.facade.datosFormulario(id ? Number(id) : null).subscribe({
      next: (d) => (this.datos = d),
      error: (e: Error) => {
        mostrarError(e.message);
        this.router.navigate(['/dashboard/planeaciones']);
      }
    });
  }

  agregarActividad(): void {
    if (!this.datos) return;
    this.datos.borrador.actividades.push(this.facade.nuevaActividad(this.datos.tipos[0] ?? ''));
  }

  quitarActividad(indice: number): void {
    this.datos?.borrador.actividades.splice(indice, 1);
  }

  alternarEtiqueta(id: number): void {
    if (!this.datos) return;
    const ids = this.datos.borrador.etiquetaIds;
    this.datos.borrador.etiquetaIds = ids.includes(id) ? ids.filter((e) => e !== id) : [...ids, id];
  }

  guardar(): void {
    if (!this.datos) return;
    this.error = '';
    this.facade.guardar(this.datos.borrador).subscribe({
      next: () => {
        exito(this.esEdicion ? 'Planeación actualizada' : 'Planeación creada');
        this.router.navigate(['/dashboard/planeaciones']);
      },
      error: (e: Error) => (this.error = e.message)
    });
  }
}
