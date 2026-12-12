import type { TestBack } from '../test-back.entity.js';

/** What the API returns: never the entity itself. */
export class TestBackResponseDto {
  id: string;
  fecha: string;
  nombre: string;

  constructor(entity: TestBack) {
    this.id = entity.id;
    this.fecha = entity.fecha;
    this.nombre = entity.nombre;
  }
}
