import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogoService } from '../../../core/services/catalogo.service';
import { GrupoService } from '../../../core/services/grupo.service';
import { Grupo } from '../../../core/models/grupo';
import { NivelEducativo } from '../../../core/models/nivel-educativo';
import { confirmar, error, exito } from '../../../core/utils/alertas';

@Component({
  selector: 'app-grupos',
  imports: [FormsModule],
  templateUrl: './grupos.html'
})
export class Grupos implements OnInit {
  private readonly servicio = inject(GrupoService);
  private readonly catalogo = inject(CatalogoService);

  grupos: Grupo[] = [];
  niveles: NivelEducativo[] = [];
  readonly grados = Array.from({ length: 11 }, (_, i) => i + 1);
  grado = 1;
  seccion = '';
  mensajeError = '';

  ngOnInit(): void {
    this.catalogo.niveles$.subscribe((n) => (this.niveles = n));
    this.cargar();
  }

  nivelDe(grupo: Grupo): string {
    return grupo.nivel(this.niveles)?.nombre ?? '—';
  }

  agregar(): void {
    this.mensajeError = '';
    this.servicio.crear(this.grado, this.seccion).subscribe({
      next: (g) => { exito(`Grupo ${g.nombre()} creado`); this.seccion = ''; this.cargar(); },
      error: (e: Error) => (this.mensajeError = e.message)
    });
  }

  async eliminar(grupo: Grupo): Promise<void> {
    if (!(await confirmar('Eliminar grupo', `¿Eliminar el grupo ${grupo.nombre()}?`, 'Sí, eliminar'))) return;
    this.servicio.eliminar(grupo.id).subscribe({
      next: () => { exito('Grupo eliminado'); this.cargar(); },
      error: (e: Error) => error(e.message)
    });
  }

  private cargar(): void {
    this.servicio.listar().subscribe((g) => (this.grupos = g.sort((a, b) => a.grado - b.grado || a.seccion.localeCompare(b.seccion))));
  }
}
