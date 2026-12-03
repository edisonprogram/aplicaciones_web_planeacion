import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { routes } from './app.routes';

import { UsuarioRepository } from './core/repositories/usuario-repository';
import { ConfiguracionRepository } from './core/repositories/configuracion-repository';
import { GrupoRepository } from './core/repositories/grupo-repository';
import { AsignaturaRepository } from './core/repositories/asignatura-repository';
import { EtiquetaRepository } from './core/repositories/etiqueta-repository';
import { PlaneacionRepository } from './core/repositories/planeacion-repository';
import { CatalogoRepository } from './core/repositories/catalogo-repository';

import { UsuarioLocalRepository } from './core/infrastructure/usuario-local-repository';
import { ConfiguracionLocalRepository } from './core/infrastructure/configuracion-local-repository';
import { GrupoLocalRepository } from './core/infrastructure/grupo-local-repository';
import { AsignaturaLocalRepository } from './core/infrastructure/asignatura-local-repository';
import { EtiquetaLocalRepository } from './core/infrastructure/etiqueta-local-repository';
import { PlaneacionLocalRepository } from './core/infrastructure/planeacion-local-repository';
import { CatalogoHttpRepository } from './core/infrastructure/catalogo-http-repository';

import { UsuarioService } from './core/services/usuario.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),

    // Patrón Repository: cada contrato abstracto se enlaza con su implementación concreta.
    { provide: UsuarioRepository, useClass: UsuarioLocalRepository },
    { provide: ConfiguracionRepository, useClass: ConfiguracionLocalRepository },
    { provide: GrupoRepository, useClass: GrupoLocalRepository },
    { provide: AsignaturaRepository, useClass: AsignaturaLocalRepository },
    { provide: EtiquetaRepository, useClass: EtiquetaLocalRepository },
    { provide: PlaneacionRepository, useClass: PlaneacionLocalRepository },
    { provide: CatalogoRepository, useClass: CatalogoHttpRepository },

    // Al arrancar: si no hay usuarios guardados, se cargan desde public/data/usuarios-semilla.json
    provideAppInitializer(() => firstValueFrom(inject(UsuarioService).sembrarSiVacio()))
  ]
};
