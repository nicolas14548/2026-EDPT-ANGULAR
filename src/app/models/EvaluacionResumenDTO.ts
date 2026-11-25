export class EvaluacionResumenDTO {
  id: number = 0;
  tipo: string = '';
  estado: string = '';
  totalEjercicios: number = 0;
  fechaInicio: string = '';
  fechaFin: string | null = null;
  puntaje: number | null = null;
}
