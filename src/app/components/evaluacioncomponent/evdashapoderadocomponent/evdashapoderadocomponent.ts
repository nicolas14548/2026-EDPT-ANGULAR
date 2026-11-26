import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { Evaluacionservice } from '../../../services/evaluacionservice';
import { EvaluacionResumenDTO } from '../../../models/EvaluacionResumenDTO';
import { ProgresoEstudianteDTO } from '../../../models/ProgresoEstudianteDTO';

type TipoGrafico = 'doughnut' | 'bar' | 'pie';

@Component({
  selector: 'app-evdashapoderadocomponent',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    BaseChartDirective
  ],
  templateUrl: './evdashapoderadocomponent.html',
  styleUrl: './evdashapoderadocomponent.css',
})
export class Evdashapoderadocomponent implements OnInit {
  progresoApoderado: ProgresoEstudianteDTO[] = []
  evaluaciones: EvaluacionResumenDTO[] = []
  estudianteSeleccionado: number | null = null
  mensaje: string = ''
  displayedColumns = ['id', 'estado', 'puntaje', 'ejercicios']

  public chartResultadoType: TipoGrafico = 'pie'
  public chartResultadoData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [{ label: 'Evaluaciones', data: [], borderWidth: 1 }]
  }

  public chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom' }
    }
  }

  constructor(
    private evS: Evaluacionservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.cargarProgresoApoderado()
  }

  buscarPorEstudiante(): void {
    if (!this.estudianteSeleccionado) {
      this.evaluaciones = []
      this.mensaje = 'Seleccione un estudiante'
      return
    }

    const estudiante = this.progresoApoderado.find(
      item => item.id === this.estudianteSeleccionado
    )

    if (!estudiante) {
      this.evaluaciones = []
      this.mensaje = 'No se encontró el estudiante asociado a su cuenta'
      return
    }

    this.evaluaciones = estudiante.evaluaciones
    this.actualizarGraficoResultado(this.evaluaciones)
    this.mensaje = this.evaluaciones.length === 0
      ? 'Este estudiante aún no tiene evaluaciones registradas'
      : ''
    this.cdr.detectChanges()
  }

  get estudianteApoderadoSeleccionado(): ProgresoEstudianteDTO | null {
    return this.progresoApoderado.find(
      item => item.id === this.estudianteSeleccionado
    ) ?? null
  }

  private cargarProgresoApoderado(): void {
    this.mensaje = 'Cargando el progreso de sus estudiantes...'
    this.evS.getProgresoApoderado().subscribe({
      next: data => {
        this.progresoApoderado = data
        this.estudianteSeleccionado = data[0]?.id ?? null

        if (this.estudianteSeleccionado === null) {
          this.mensaje = 'No hay estudiantes asociados a su cuenta'
        } else {
          this.mensaje = ''
          this.buscarPorEstudiante()
        }
        this.cdr.detectChanges()
      },
      error: err => {
        console.error('Error al cargar el progreso del apoderado', err)
        this.mensaje = 'No se pudo cargar el progreso de sus estudiantes'
        this.cdr.detectChanges()
      }
    })
  }

  private actualizarGraficoResultado(data: EvaluacionResumenDTO[]): void {
    const excelente = data.filter(item =>
      item.puntaje !== null && item.puntaje >= 16
    ).length

    const regular = data.filter(item =>
      item.puntaje !== null && item.puntaje >= 11 && item.puntaje < 16
    ).length

    const bajo = data.filter(item =>
      item.puntaje !== null && item.puntaje < 11
    ).length

    this.chartResultadoData = {
      labels: ['Excelente', 'Regular', 'Bajo'],
      datasets: [{
        label: 'Nivel de resultado',
        data: [excelente, regular, bajo],
        backgroundColor: ['#4CAF50', '#F5A5A8', '#D71920'],
        borderWidth: 1
      }]
    }
  }
}
