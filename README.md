# ProfeDigital

Planeador de clases de **Tecnología e Informática** (y de cualquier área en primaria) para docentes de colegio.
Proyecto final de *Aplicaciones web del lado del cliente* — Licenciatura en Informática, Universidad de Nariño.

Hecho con **Angular 20 + TypeScript**, POO, patrón **Repository**, **localStorage**, archivos **JSON** y las librerías
**Chart.js**, **SweetAlert2** y **FullCalendar**.

## Problema que resuelve

Los docentes de informática planean sus clases en documentos sueltos, cuadernos o de memoria. No hay un lugar donde ver,
por grupo y por periodo, qué se planeó, qué actividades siguen pendientes ni cuáles ya se vencieron.
ProfeDigital centraliza la planeación: el docente crea sus asignaturas, grupos y etiquetas libremente,
planea por periodo con actividades y fechas, y ve su avance en un panel con datos reales.

## Cómo ejecutarlo

```bash
npm install
npm start          # equivale a: ng serve
```

Abrir <http://localhost:4200>. Cuentas de prueba (se cargan desde `public/data/usuarios-semilla.json`):

| Rol | Correo | Contraseña |
|---|---|---|
| Docente | docente@profedigital.co | docente123 |
| Administrador | admin@profedigital.co | admin123 |

Para reiniciar los datos: en el navegador, F12 → Application → Local Storage → borrar las claves `profedigital_*`.

## Reglas de negocio

- **Grados 1.º a 5.º**: el docente puede crear y planear **cualquier asignatura**.
- **Grados 6.º a 11.º**: solo **Tecnología e Informática**. La regla se lee de `public/data/niveles-educativos.json`
  y se aplica en `Grupo.permiteAsignatura()`. *(Verifícala con los lineamientos y con el profesor antes de presentarla como norma oficial.)*
- Se trabaja por **periodos** (2, 3 o 4), configurables por docente. No hay semestres.
- **Títulos y etiquetas libres**: el docente crea sus propias etiquetas (seguridad, redes, algoritmia…).
- Cada docente **solo ve y edita lo suyo** (los repositorios filtran por `docenteId` y los servicios verifican la propiedad).
- No se elimina un grupo o asignatura con planeaciones asociadas. Al eliminar una etiqueta se quita de las planeaciones que la usaban.
- No se reduce el número de periodos si ya hay planeaciones en los periodos que se quitarían.
- Roles: **Administrador** (gestiona usuarios y ve estadísticas generales) y **Docente** (todo lo de planeación).

## Arquitectura (misma idea de App Tareas)

```
Componente  →  Facade  →  Service  →  Repository (abstracto)  →  LocalRepository  →  localStorage
(pantalla)    (coordina)  (reglas)    (contrato)                 (implementación)
```

```
public/data/                  JSON: niveles, áreas, tipos de actividad, estados, etiquetas sugeridas, usuarios semilla
src/app/
  core/
    models/                   clases del dominio (encapsulamiento, validaciones y métodos de negocio)
    repositories/             contratos abstractos (Repository<T> + uno por entidad + CatalogoRepository)
    infrastructure/           LocalStorageRepository (base genérica), repos locales y CatalogoHttpRepository (HttpClient)
    services/                 reglas de negocio y validaciones entre entidades
    facades/                  AuthFacade (sesión) y PlaneacionFacade (arma los datos de las pantallas)
    guards/                   authGuard (sesión) y roleGuard (rol)
    utils/                    fechas, texto y alertas (SweetAlert2)
  features/
    auth/                     login y registro
    dashboard/                layout, aside, header y home (Chart.js)
    pages/                    planeaciones, agenda (FullCalendar), grupos, asignaturas, etiquetas, configuración, usuarios
  app.config.ts               aquí se enlaza cada Repository abstracto con su implementación
  app.routes.ts               rutas protegidas por guards
```

## Cómo se cumple la guía del trabajo final

| Requisito | Dónde está |
|---|---|
| Problema cotidiano, no tradicional | Planeación docente por grupo, asignatura y periodo |
| Clases con encapsulamiento, relaciones y métodos | `core/models/*` (atributos privados `_x`, getters/setters con validación, `calcularAvance()`, `clonar()`, `permiteAsignatura()`…) |
| Lógica fuera de los formularios | Los componentes solo llaman a facades; las reglas viven en servicios y modelos |
| Separar interfaz, lógica y archivos | `features/` · `core/services` y `core/models` · `core/repositories` y `core/infrastructure` |
| Patrón Repository | `core/repositories` (contratos) + `core/infrastructure` (implementaciones), enlazados en `app.config.ts` |
| localStorage | `LocalStorageRepository<T, J>`; al leer se **reconstruyen instancias** de las clases con `fromJSON()` |
| Recuperar datos desde JSON | `CatalogoHttpRepository` carga `public/data/*.json` con `HttpClient`; también siembra los usuarios iniciales |
| Librerías | Chart.js (gráficos del panel), FullCalendar (agenda), SweetAlert2 (confirmaciones y mensajes) |
| Usuarios, inicio de sesión, roles y permisos | `AuthFacade`, `authGuard`, `roleGuard`, páginas de login, registro y usuarios |
| Persistencia real | Cerrar y abrir el navegador conserva los datos (usuarios, grupos, asignaturas, etiquetas, planeaciones, configuración) |

## Modelo de clases (UML)

```mermaid
classDiagram
  direction LR
  class Usuario {
    -number id
    -string nombre
    -string correo
    -string password
    -Rol rol
    +esAdmin() boolean
    +credencialesValidas(correo, clave) boolean
  }
  class Configuracion {
    -number docenteId
    -string institucion
    -number anio
    -number numeroPeriodos
    +periodos() List~number~
  }
  class NivelEducativo {
    -string nombre
    -number gradoMin
    -number gradoMax
    -boolean areasLibres
    -List~string~ areasPermitidas
    +incluyeGrado(grado) boolean
    +permiteArea(nombre) boolean
  }
  class Grupo {
    -number docenteId
    -number grado
    -string seccion
    +nombre() string
    +permiteAsignatura(asig, niveles) boolean
  }
  class Asignatura {
    -number docenteId
    -string nombre
    +esTecnologia() boolean
  }
  class Etiqueta {
    -number docenteId
    -string nombre
    -string color
  }
  class Planeacion {
    -number docenteId
    -number grupoId
    -number asignaturaId
    -number periodo
    -string titulo
    -string descripcion
    -string fechaInicio
    -string fechaFin
    -List~number~ etiquetaIds
    +agregarActividad(act)
    +calcularAvance() number
    +estaVencida(hoy) boolean
    +validar() List~string~
    +clonar() Planeacion
  }
  class Actividad {
    -number id
    -string nombre
    -string descripcion
    -string fecha
    -string tipo
    -string estado
    +marcarCompletada()
    +estaVencida(hoy) boolean
  }
  Usuario "1" --> "0..1" Configuracion : configura
  Usuario "1" --> "*" Planeacion : crea
  Planeacion "*" --> "1" Grupo : dirigida a
  Planeacion "*" --> "1" Asignatura : de
  Planeacion "*" --> "*" Etiqueta : etiquetada con
  Planeacion "1" *-- "*" Actividad : contiene
  Grupo ..> NivelEducativo : valida con
```

Todas las entidades (menos `NivelEducativo`, que viene del JSON) guardan el `docenteId` de su dueño.

## Guía rápida para la sustentación

- **¿Dónde está el patrón Repository?** `core/repositories/*` define el contrato; `core/infrastructure/*` lo implementa con localStorage.
  Cambiar a otra fuente de datos solo exige otra implementación y cambiar una línea en `app.config.ts`.
- **¿Por qué hay una clase base `LocalStorageRepository`?** Para no repetir el CRUD en cada entidad (reutilización de código). Cada repo concreto solo indica su clave de almacenamiento y cómo reconstruir sus objetos.
- **¿Cómo se recuperan las clases desde localStorage?** `leer()` hace `JSON.parse` y llama a `fromJSON()` de cada clase, que ejecuta el constructor (y sus validaciones). Los registros inválidos se descartan sin romper la app.
- **¿Por qué los formularios usan "borradores"?** Los setters validan y lanzan error; con `ngModel` eso fallaría mientras el usuario escribe. El facade convierte el borrador en entidades al guardar.
- **¿Dónde está la regla de grados 1–5 / 6–11?** `Grupo.permiteAsignatura()` + `NivelEducativo.permiteArea()` + `niveles-educativos.json`; se aplica en `PlaneacionService.guardar()`.
- **¿Qué hace cada guard?** `authGuard` exige sesión; `roleGuard` compara el rol con `data.roles` de la ruta.
- **¿Dónde se leen los JSON?** `CatalogoHttpRepository` (HttpClient) → `CatalogoService` (caché con `shareReplay`).

## Limitaciones (decirlas con honestidad en la presentación)

- La autenticación es **local, solo para el prototipo**: las contraseñas se guardan sin cifrar en localStorage y no hay servidor. No es un sistema de autenticación de producción.
- La sesión vive en `sessionStorage` (se cierra al cerrar la pestaña); los datos viven en `localStorage` (permanecen).
- Los datos quedan en el navegador y equipo donde se usan; no hay sincronización entre dispositivos.
- Las fechas se guardan como texto `yyyy-mm-dd` para evitar errores de zona horaria.
- Los contenidos curriculares (DBA, estándares) **no** vienen precargados: el docente escribe los suyos. No se presenta información como oficial.

## Ideas para una versión futura

Diario de clase (lo realmente dictado frente a lo planeado), estudiantes y seguimiento, exportación de planeaciones, referencias a DBA verificados.

## Pendiente por confirmar con el profesor

- Que **Angular** sea aceptable (la guía menciona HTML, CSS y JS).
- A qué se refiere "almacenamiento binario" en el punto 5 de la exposición, ya que los requerimientos hablan de localStorage y JSON.
