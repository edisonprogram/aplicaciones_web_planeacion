import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ConfiguracionService } from '../../../core/services/configuracion.service';
import { exito } from '../../../core/utils/alertas';

@Component({
  selector: 'app-configuracion',
  imports: [FormsModule],
  templateUrl: './configuracion.html'
})
export class ConfiguracionPage implements OnInit {
  private readonly servicio = inject(ConfiguracionService);

  institucion = '';
  anio = new Date().getFullYear();
  numeroPeriodos = 4;
  mensajeError = '';

  ngOnInit(): void {
    this.servicio.obtener().subscribe((c) => {
      if (!c) return;
      this.institucion = c.institucion;
      this.anio = c.anio;
      this.numeroPeriodos = c.numeroPeriodos;
    });
  }

  guardar(): void {
    this.mensajeError = '';
    this.servicio.guardar(this.institucion, Number(this.anio), Number(this.numeroPeriodos)).subscribe({
      next: () => exito('Configuración guardada'),
      error: (e: Error) => (this.mensajeError = e.message)
    });
  }
}
