import { inject, Injectable } from '@angular/core';
import { forkJoin, map, Observable } from 'rxjs';
import { PlaneacionService } from './planeacion.service';
import { GrupoService } from './grupo.service';
import { AsignaturaService } from './asignatura.service';
import { ConfiguracionService } from './configuracion.service';
import { UsuarioService } from './usuario.service';
import { PlaneacionRepository } from '../repositories/planeacion-repository';
import { hoy } from '../utils/fechas';

export interface ActividadResumen {
  actividad: string;
  planeacion: string;
  fecha: string;
}

export interface ResumenDocente {
  totalPlaneaciones: number;
  totalGrupos: number;
  totalAsignaturas: number;
  totalActividades: number;
  configurado: boolean;
  avanceGeneral: number;
  porEstado: { pendiente: number; en_desarrollo: number; completada: number };
  porPeriodo: { periodo: number; cantidad: number }[];
  proximas: ActividadResumen[];
  vencidas: ActividadResumen[];
}

export interface ResumenAdmin {
  totalUsuarios: number;
  docentes: number;
  administradores: number;
  inactivos: number;
  totalPlaneaciones: number;
}

/** Calcula las estadísticas del panel a partir de los datos reales guardados. */
@Injectable({ providedIn: 'root' })
export class ReporteService {
  private readonly planeaciones = inject(PlaneacionService);
  private readonly grupos = inject(GrupoService);
  private readonly asignaturas = inject(AsignaturaService);
  private readonly configuracion = inject(ConfiguracionService);
  private readonly usuarios = inject(UsuarioService);
  private readonly todasPlaneaciones = inject(PlaneacionRepository);

  resumenDocente(): Observable<ResumenDocente> {
    return forkJoin({
      planeaciones: this.planeaciones.listar(),
      grupos: this.grupos.listar(),
      asignaturas: this.asignaturas.listar(),
      config: this.configuracion.obtener()
    }).pipe(
      map(({ planeaciones, grupos, asignaturas, config }) => {
        const fechaHoy = hoy();
        const porEstado = { pendiente: 0, en_desarrollo: 0, completada: 0 };
        const proximas: ActividadResumen[] = [];
        const vencidas: ActividadResumen[] = [];
        let totalActividades = 0;

        for (const p of planeaciones) {
          for (const a of p.actividades) {
            totalActividades++;
            porEstado[a.estado]++;
            const item = { actividad: a.nombre, planeacion: p.titulo, fecha: a.fecha };
            if (a.estaVencida(fechaHoy)) vencidas.push(item);
            else if (a.estado !== 'completada') proximas.push(item);
          }
        }
        proximas.sort((a, b) => a.fecha.localeCompare(b.fecha));
        vencidas.sort((a, b) => a.fecha.localeCompare(b.fecha));

        const periodos = config ? config.periodos() : [1, 2, 3, 4];
        const avanceGeneral = planeaciones.length
          ? Math.round(planeaciones.reduce((suma, p) => suma + p.calcularAvance(), 0) / planeaciones.length)
          : 0;

        return {
          totalPlaneaciones: planeaciones.length,
          totalGrupos: grupos.length,
          totalAsignaturas: asignaturas.length,
          totalActividades,
          configurado: config !== undefined,
          avanceGeneral,
          porEstado,
          porPeriodo: periodos.map((n) => ({ periodo: n, cantidad: planeaciones.filter((p) => p.periodo === n).length })),
          proximas: proximas.slice(0, 5),
          vencidas
        };
      })
    );
  }

  resumenAdmin(): Observable<ResumenAdmin> {
    return forkJoin({ usuarios: this.usuarios.listar(), planeaciones: this.todasPlaneaciones.getAll() }).pipe(
      map(({ usuarios, planeaciones }) => ({
        totalUsuarios: usuarios.length,
        docentes: usuarios.filter((u) => u.rol === 'docente').length,
        administradores: usuarios.filter((u) => u.rol === 'admin').length,
        inactivos: usuarios.filter((u) => !u.activo).length,
        totalPlaneaciones: planeaciones.length
      }))
    );
  }
}
