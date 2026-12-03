import { inject, Injectable } from '@angular/core';
import { defer, forkJoin, map, Observable, of, take } from 'rxjs';
import { PlaneacionService } from '../services/planeacion.service';
import { GrupoService } from '../services/grupo.service';
import { AsignaturaService } from '../services/asignatura.service';
import { EtiquetaService } from '../services/etiqueta.service';
import { ConfiguracionService } from '../services/configuracion.service';
import { CatalogoService } from '../services/catalogo.service';
import { EstadoCatalogo } from '../repositories/catalogo-repository';
import { AuthFacade } from './auth.facade';
import { Planeacion } from '../models/planeacion';
import { Actividad, EstadoActividad } from '../models/actividad';
import { Grupo } from '../models/grupo';
import { Asignatura } from '../models/asignatura';
import { Etiqueta } from '../models/etiqueta';
import { hoy } from '../utils/fechas';

/** Datos editables en el formulario. Son simples para poder usarlos con ngModel sin disparar validaciones a medio escribir. */
export interface ActividadBorrador {
  nombre: string;
  descripcion: string;
  fecha: string;
  tipo: string;
  estado: EstadoActividad;
}

export interface PlaneacionBorrador {
  id: number;
  grupoId: number;
  asignaturaId: number;
  periodo: number;
  titulo: string;
  descripcion: string;
  fechaInicio: string;
  fechaFin: string;
  etiquetaIds: number[];
  actividades: ActividadBorrador[];
}

export interface PlaneacionVista {
  planeacion: Planeacion;
  grupo: string;
  asignatura: string;
  etiquetas: Etiqueta[];
  avance: number;
  vencida: boolean;
}

export interface DatosFormulario {
  borrador: PlaneacionBorrador;
  grupos: Grupo[];
  asignaturas: Asignatura[];
  etiquetas: Etiqueta[];
  periodos: number[];
  tipos: string[];
  estados: EstadoCatalogo[];
}

export interface EventoAgenda {
  id: string;
  title: string;
  start: string;
  color: string;
  detalle: string;
  estado: string;
  tipo: string;
  planeacion: string;
  grupo: string;
  asignatura: string;
}

/** Coordina varios servicios para entregar a las pantallas los datos ya listos. */
@Injectable({ providedIn: 'root' })
export class PlaneacionFacade {
  private readonly planeaciones = inject(PlaneacionService);
  private readonly grupos = inject(GrupoService);
  private readonly asignaturas = inject(AsignaturaService);
  private readonly etiquetas = inject(EtiquetaService);
  private readonly configuracion = inject(ConfiguracionService);
  private readonly catalogo = inject(CatalogoService);
  private readonly auth = inject(AuthFacade);

  listado(): Observable<PlaneacionVista[]> {
    return forkJoin({
      planeaciones: this.planeaciones.listar(),
      grupos: this.grupos.listar(),
      asignaturas: this.asignaturas.listar(),
      etiquetas: this.etiquetas.listar()
    }).pipe(
      map(({ planeaciones, grupos, asignaturas, etiquetas }) => {
        const fechaHoy = hoy();
        return planeaciones
          .map((p) => ({
            planeacion: p,
            grupo: grupos.find((g) => g.id === p.grupoId)?.nombre() ?? '—',
            asignatura: asignaturas.find((a) => a.id === p.asignaturaId)?.nombre ?? '—',
            etiquetas: etiquetas.filter((e) => p.etiquetaIds.includes(e.id)),
            avance: p.calcularAvance(),
            vencida: p.estaVencida(fechaHoy)
          }))
          .sort((a, b) => a.planeacion.periodo - b.planeacion.periodo || a.planeacion.fechaInicio.localeCompare(b.planeacion.fechaInicio));
      })
    );
  }

  datosFormulario(id: number | null): Observable<DatosFormulario> {
    const planeacion$ = id ? this.planeaciones.obtener(id) : of(null);
    return forkJoin({
      planeacion: planeacion$,
      grupos: this.grupos.listar(),
      asignaturas: this.asignaturas.listar(),
      etiquetas: this.etiquetas.listar(),
      config: this.configuracion.obtener(),
      tipos: this.catalogo.tiposActividad$.pipe(take(1)),
      estados: this.catalogo.estados$.pipe(take(1))
    }).pipe(
      map(({ planeacion, grupos, asignaturas, etiquetas, config, tipos, estados }) => ({
        borrador: planeacion ? this.aBorrador(planeacion) : this.borradorVacio(),
        grupos, asignaturas, etiquetas, tipos, estados,
        periodos: config ? config.periodos() : [1, 2, 3, 4]
      }))
    );
  }

  guardar(borrador: PlaneacionBorrador): Observable<Planeacion> {
    return defer(() => {
      const p = new Planeacion(borrador.id, this.auth.docenteId, Number(borrador.grupoId), Number(borrador.asignaturaId),
        Number(borrador.periodo), borrador.titulo, borrador.descripcion, borrador.fechaInicio, borrador.fechaFin, borrador.etiquetaIds);
      borrador.actividades.forEach((a) => p.agregarActividad(new Actividad(0, a.nombre, a.descripcion, a.fecha, a.tipo, a.estado)));
      return this.planeaciones.guardar(p);
    });
  }

  duplicar(id: number) { return this.planeaciones.duplicar(id); }
  eliminar(id: number) { return this.planeaciones.eliminar(id); }

  eventosAgenda(): Observable<EventoAgenda[]> {
    return this.listado().pipe(
      map((vistas) => {
        const fechaHoy = hoy();
        const eventos: EventoAgenda[] = [];
        for (const v of vistas) {
          for (const a of v.planeacion.actividades) {
            const color = a.estado === 'completada' ? '#2f9e6b' : a.estaVencida(fechaHoy) ? '#e5484d' : a.estado === 'en_desarrollo' ? '#3b82f6' : '#d98e04';
            eventos.push({
              id: `${v.planeacion.id}-${a.id}`,
              title: a.nombre,
              start: a.fecha,
              color,
              detalle: `${v.planeacion.titulo} (${v.asignatura}, periodo ${v.planeacion.periodo})`,
              estado: a.estado,
              tipo: a.tipo,
              planeacion: v.planeacion.titulo,
              grupo: v.grupo,
              asignatura: v.asignatura
            });
          }
        }
        return eventos;
      })
    );
  }

  borradorVacio(): PlaneacionBorrador {
    return { id: 0, grupoId: 0, asignaturaId: 0, periodo: 1, titulo: '', descripcion: '', fechaInicio: '', fechaFin: '', etiquetaIds: [], actividades: [] };
  }

  nuevaActividad(tipoPorDefecto: string): ActividadBorrador {
    return { nombre: '', descripcion: '', fecha: '', tipo: tipoPorDefecto, estado: 'pendiente' };
  }

  private aBorrador(p: Planeacion): PlaneacionBorrador {
    return {
      id: p.id, grupoId: p.grupoId, asignaturaId: p.asignaturaId, periodo: p.periodo, titulo: p.titulo,
      descripcion: p.descripcion, fechaInicio: p.fechaInicio, fechaFin: p.fechaFin, etiquetaIds: p.etiquetaIds,
      actividades: p.actividades.map((a) => ({ nombre: a.nombre, descripcion: a.descripcion, fecha: a.fecha, tipo: a.tipo, estado: a.estado }))
    };
  }
}
