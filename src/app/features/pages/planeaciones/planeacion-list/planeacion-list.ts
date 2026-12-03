import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlaneacionFacade, PlaneacionVista } from '../../../../core/facades/planeacion.facade';
import { ConfiguracionService } from '../../../../core/services/configuracion.service';
import { confirmar, error, exito } from '../../../../core/utils/alertas';
import { normalizar } from '../../../../core/utils/texto';

@Component({
  selector: 'app-planeacion-list',
  imports: [FormsModule, RouterLink],
  templateUrl: './planeacion-list.html'
})
export class PlaneacionList implements OnInit {
  private readonly facade = inject(PlaneacionFacade);
  private readonly configuracion = inject(ConfiguracionService);

  vistas: PlaneacionVista[] = [];
  periodos: number[] = [];
  busqueda = '';
  periodoFiltro = 0;

  ngOnInit(): void {
    this.cargar();
    this.configuracion.obtener().subscribe((c) => (this.periodos = c ? c.periodos() : [1, 2, 3, 4]));
  }

  get filtradas(): PlaneacionVista[] {
    const texto = normalizar(this.busqueda);
    return this.vistas.filter((v) =>
      (!this.periodoFiltro || v.planeacion.periodo === this.periodoFiltro) &&
      (!texto ||
        normalizar(v.planeacion.titulo).includes(texto) ||
        normalizar(v.asignatura).includes(texto) ||
        v.etiquetas.some((e) => normalizar(e.nombre).includes(texto)))
    );
  }

  async duplicar(v: PlaneacionVista): Promise<void> {
    if (!(await confirmar('Duplicar planeación', `Se creará una copia de "${v.planeacion.titulo}" con las actividades en estado pendiente.`, 'Duplicar'))) return;
    this.facade.duplicar(v.planeacion.id).subscribe({
      next: () => { exito('Planeación duplicada'); this.cargar(); },
      error: (e: Error) => error(e.message)
    });
  }

  async eliminar(v: PlaneacionVista): Promise<void> {
    if (!(await confirmar('Eliminar planeación', `Se eliminará "${v.planeacion.titulo}" con todas sus actividades.`, 'Sí, eliminar'))) return;
    this.facade.eliminar(v.planeacion.id).subscribe({
      next: () => { exito('Planeación eliminada'); this.cargar(); },
      error: (e: Error) => error(e.message)
    });
  }

  private cargar(): void {
    this.facade.listado().subscribe((v) => (this.vistas = v));
  }
}
