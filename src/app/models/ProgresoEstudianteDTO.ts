import { EvaluacionResumenDTO } from './EvaluacionResumenDTO';

export class ProgresoEstudianteDTO {
  id: number = 0;
  nombre: string = '';
  apellido: string = '';
  grado: number | null = null;
  seccion: string | null = null;
  evaluaciones: EvaluacionResumenDTO[] = [];
}
