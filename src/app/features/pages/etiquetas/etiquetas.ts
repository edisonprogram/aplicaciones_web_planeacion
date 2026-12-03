import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogoService } from '../../../core/services/catalogo.service';
import { EtiquetaService } from '../../../core/services/etiqueta.service';
import { EtiquetaSugerida } from '../../../core/repositories/catalogo-repository';
import { Etiqueta } from '../../../core/models/etiqueta';
import { confirmar, error, exito } from '../../../core/utils/alertas';
import { normalizar } from '../../../core/utils/texto';

@Component({
  selector: 'app-etiquetas',
  imports: [FormsModule],
  templateUrl: './etiquetas.html'
})
export class Etiquetas implements OnInit {
  private readonly servicio = inject(EtiquetaService);
  private readonly catalogo = inject(CatalogoService);

  etiquetas: Etiqueta[] = [];
  sugeridas: EtiquetaSugerida[] = [];
  private todasSugeridas: EtiquetaSugerida[] = [];
  nombre = '';
  color = '#5ecb8f';
  mensajeError = '';

  ngOnInit(): void {
    this.catalogo.etiquetasSugeridas$.subscribe((s) => { this.todasSugeridas = s; this.cargar(); });
  }

  agregar(nombre: string = this.nombre, color: string = this.color): void {
    this.mensajeError = '';
    this.servicio.crear(nombre, color).subscribe({
      next: (e) => { exito(`Etiqueta "${e.nombre}" creada`); this.nombre = ''; this.cargar(); },
      error: (e: Error) => (this.mensajeError = e.message)
    });
  }

  async eliminar(e: Etiqueta): Promise<void> {
    if (!(await confirmar('Eliminar etiqueta', `Se quitará "${e.nombre}" de las planeaciones que la usan.`, 'Sí, eliminar'))) return;
    this.servicio.eliminar(e.id).subscribe({
      next: () => { exito('Etiqueta eliminada'); this.cargar(); },
      error: (err: Error) => error(err.message)
    });
  }

  private cargar(): void {
    this.servicio.listar().subscribe((lista) => {
      this.etiquetas = lista;
      this.sugeridas = this.todasSugeridas.filter((s) => !lista.some((e) => normalizar(e.nombre) === normalizar(s.nombre)));
    });
  }
}
