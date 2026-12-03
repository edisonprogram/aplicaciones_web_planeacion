/** Contrato que cumplen todas las entidades que se guardan en localStorage. */
export interface Entidad<J> {
  id: number;
  toJSON(): J;
}
