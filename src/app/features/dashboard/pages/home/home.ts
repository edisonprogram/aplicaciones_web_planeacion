import { AfterViewInit, Component, ElementRef, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcElement, BarController, BarElement, CategoryScale, Chart, DoughnutController, Legend, LinearScale, Tooltip } from 'chart.js';
import { AuthFacade } from '../../../../core/facades/auth.facade';
import { ReporteService, ResumenAdmin, ResumenDocente } from '../../../../core/services/reporte.service';

Chart.register(ArcElement, BarController, BarElement, CategoryScale, DoughnutController, Legend, LinearScale, Tooltip);

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html'
})
export class Home implements OnInit, AfterViewInit, OnDestroy {
  private readonly auth = inject(AuthFacade);
  private readonly reportes = inject(ReporteService);

  @ViewChild('graficoEstados') graficoEstados?: ElementRef<HTMLCanvasElement>;
  @ViewChild('graficoPeriodos') graficoPeriodos?: ElementRef<HTMLCanvasElement>;

  readonly esAdmin = this.auth.esAdmin();
  docente: ResumenDocente | null = null;
  admin: ResumenAdmin | null = null;
  private graficos: Chart[] = [];

  ngOnInit(): void {
    if (this.esAdmin) {
      this.reportes.resumenAdmin().subscribe((r) => (this.admin = r));
    } else {
      this.reportes.resumenDocente().subscribe((r) => (this.docente = r));
    }
  }

  ngAfterViewInit(): void {
    const r = this.docente;
    if (!r) return;

    if (this.graficoEstados) {
      this.graficos.push(new Chart(this.graficoEstados.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['Pendientes', 'En desarrollo', 'Completadas'],
          datasets: [{ data: [r.porEstado.pendiente, r.porEstado.en_desarrollo, r.porEstado.completada], backgroundColor: ['#d98e04', '#3b82f6', '#2f9e6b'] }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
      }));
    }
    if (this.graficoPeriodos) {
      this.graficos.push(new Chart(this.graficoPeriodos.nativeElement, {
        type: 'bar',
        data: {
          labels: r.porPeriodo.map((p) => `Periodo ${p.periodo}`),
          datasets: [{ label: 'Planeaciones', data: r.porPeriodo.map((p) => p.cantidad), backgroundColor: '#5ecb8f', borderRadius: 6 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }
      }));
    }
  }

  ngOnDestroy(): void {
    this.graficos.forEach((g) => g.destroy());
  }
}
