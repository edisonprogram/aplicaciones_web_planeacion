import {
  AfterViewInit, Component, ElementRef,
  inject, OnDestroy, OnInit, ViewChild
} from '@angular/core';
import { Calendar } from '@fullcalendar/core';
import esLocale from '@fullcalendar/core/locales/es';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import { PlaneacionFacade, EventoAgenda } from '../../../core/facades/planeacion.facade';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-agenda',
  templateUrl: './agenda.html'
})
export class Agenda implements OnInit, AfterViewInit, OnDestroy {
  private readonly facade = inject(PlaneacionFacade);

  @ViewChild('calendario') contenedor!: ElementRef<HTMLDivElement>;

  eventos: EventoAgenda[] = [];
  private calendario?: Calendar;

  // Para la lista lateral
  eventoSeleccionadoFecha: string | null = null;
  eventosDia: EventoAgenda[] = [];

  ngOnInit(): void {
    this.facade.eventosAgenda().subscribe((e) => (this.eventos = e));
  }

  ngAfterViewInit(): void {
    this.calendario = new Calendar(this.contenedor.nativeElement, {
      plugins: [dayGridPlugin, interactionPlugin],
      initialView: 'dayGridMonth',
      locale: esLocale,
      height: 'auto',
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,dayGridWeek'
      },
      buttonText: { today: 'Hoy', month: 'Mes', week: 'Semana' },
      events: this.eventosParaCalendario(),
      eventClick: (info) => this.abrirModal(info),
      dateClick: (info) => this.mostrarDia(info.dateStr)
    });
    this.calendario.render();
  }

  ngOnDestroy(): void {
    this.calendario?.destroy();
  }

  private eventosParaCalendario() {
    return this.eventos.map((e) => ({
      id: e.id,
      title: e.title,
      start: e.start,
      color: e.color,
      extendedProps: { detalle: e.detalle, estado: e.estado, tipo: e.tipo, planeacion: e.planeacion, grupo: e.grupo, asignatura: e.asignatura }
    }));
  }

  private mostrarDia(fecha: string): void {
    this.eventoSeleccionadoFecha = fecha;
    this.eventosDia = this.eventos.filter((e) => e.start === fecha);
  }

  abrirModal(info: any): void {
    const p = info.event.extendedProps;
    const estadoClase: Record<string, string> = {
      pendiente: '#d97706',
      en_desarrollo: '#2563eb',
      completada: '#059669'
    };
    const estadoNombre: Record<string, string> = {
      pendiente: 'Pendiente',
      en_desarrollo: 'En desarrollo',
      completada: 'Completada'
    };
    const color = estadoClase[p['estado']] ?? '#6b7280';
    const colorFondo = info.event.backgroundColor;

    Swal.fire({
      html: `
        <div style="text-align:left">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
            <span style="width:12px;height:12px;border-radius:50%;background:${colorFondo};display:inline-block;flex-shrink:0"></span>
            <strong style="font-size:16px;color:#111c16">${info.event.title}</strong>
          </div>
          <div style="display:grid;gap:10px">
            <div style="display:flex;gap:8px;align-items:center">
              <span style="font-size:18px">📅</span>
              <div>
                <div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;font-weight:600">Fecha</div>
                <div style="font-weight:600;color:#111c16">${p['fecha'] ?? info.event.startStr}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <span style="font-size:18px">🔖</span>
              <div>
                <div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;font-weight:600">Estado</div>
                <span style="display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;background:${color}22;color:${color};border:1px solid ${color}44">
                  ${estadoNombre[p['estado']] ?? p['estado']}
                </span>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <span style="font-size:18px">📝</span>
              <div>
                <div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;font-weight:600">Tipo de actividad</div>
                <div style="color:#111c16">${p['tipo'] ?? '—'}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <span style="font-size:18px">📋</span>
              <div>
                <div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;font-weight:600">Planeación</div>
                <div style="color:#111c16">${p['planeacion'] ?? '—'}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <span style="font-size:18px">🏫</span>
              <div>
                <div style="font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;font-weight:600">Grupo · Asignatura</div>
                <div style="color:#111c16">${p['grupo'] ?? '—'} · ${p['asignatura'] ?? '—'}</div>
              </div>
            </div>
          </div>
        </div>`,
      showConfirmButton: false,
      showCloseButton: true,
      width: 400,
      padding: '24px',
      background: '#fff',
      customClass: { popup: 'sgctic-popup' }
    });
  }

  contarPorEstado(estado: string): number {
    return this.eventos.filter((e) => e.estado === estado).length;
  }
}
