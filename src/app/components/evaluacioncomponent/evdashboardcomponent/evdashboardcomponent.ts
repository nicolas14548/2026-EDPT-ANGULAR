import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { Menucomponent } from '../../menucomponent/menucomponent';
import { Evaluacionservice } from '../../../services/evaluacionservice';
import { Usuarioservice } from '../../../services/usuarioservice';
import { EvaluacionResumenDTO } from '../../../models/EvaluacionResumenDTO';
import { UsuarioDTO } from '../../../models/UsuarioDTO';
import { EvaluacionesPorEstudianteDTO } from '../../../models/EvaluacionesPorEstudianteDTO';
import { ProgresoEstudianteDTO } from '../../../models/ProgresoEstudianteDTO';
import { Loginservice } from '../../../services/loginservice';

type TipoGrafico = 'doughnut' | 'bar' | 'pie';

@Component({
  selector: 'app-evdashboardcomponent',
  imports: [
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    BaseChartDirective,
    Menucomponent
  ],
  templateUrl: './evdashboardcomponent.html',
  styleUrl: './evdashboardcomponent.css',
})
export class Evdashboardcomponent implements OnInit {
  cantidades: EvaluacionesPorEstudianteDTO[] = []
  estudiantes: UsuarioDTO[] = []
  progresoApoderado: ProgresoEstudianteDTO[] = []
  evaluaciones: EvaluacionResumenDTO[] = []
  estudianteSeleccionado: number | null = null
  mensaje: string = ''
  esApoderado = inject(Loginservice).hasAnyRole(['APODERADO'])

  displayedColumns = ['id', 'estado', 'puntaje', 'ejercicios']

  public chartEstudiantesType: TipoGrafico = 'doughnut'
  public chartEstudiantesData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [{ label: 'Evaluaciones', data: [], borderWidth: 1 }]
  }

  public chartEstadosType: TipoGrafico = 'bar'
  public chartEstadosData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [{ label: 'Evaluaciones', data: [], borderWidth: 1 }]
  }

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

  public chartEstadosOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    }
  }

  constructor(
    private evS: Evaluacionservice,
    private uS: Usuarioservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    if (this.esApoderado) {
      this.cargarProgresoApoderado()
      return
    }

    this.evS.getCantidadesPorEstudiante().subscribe({
      next: data => {
        this.cantidades = data
        this.chartEstudiantesData = {
          labels: data.map(item => item.nombre),
          datasets: [{
            label: 'Cantidad de evaluaciones',
            data: data.map(item => item.cantidad),
            backgroundColor: ['#D71920', '#A8141A', '#F46B70', '#F5A5A8', '#8D99A6'],
            borderWidth: 1
          }]
        }
        this.cdr.detectChanges()
      },
      error: err => console.error(err)
    })

    this.evS.getEvaluacion().subscribe({
      next: data => {
        const estados = [...new Set(data.map(item => item.estado))]
        this.chartEstadosData = {
          labels: estados,
          datasets: [{
            label: 'Cantidad de evaluaciones',
            data: estados.map(estado =>
              data.filter(item => item.estado === estado).length
            ),
            backgroundColor: ['#D71920', '#A8141A', '#F46B70', '#8D99A6'],
            borderWidth: 1
          }]
        }
        this.cdr.detectChanges()
      },
      error: err => console.error(err)
    })

    this.uS.getUsuario().subscribe({
      next: data => {
        this.estudiantes = data
        this.cdr.detectChanges()
      },
      error: err => console.error(err)
    })
  }

  buscarPorEstudiante(): void {
    if (!this.estudianteSeleccionado) {
      this.evaluaciones = []
      this.mensaje = 'Seleccione un estudiante'
      return
    }

    if (this.esApoderado) {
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
      return
    }

    this.mensaje = 'Buscando...'
    this.evS.getPorEstudiante(this.estudianteSeleccionado).subscribe({
      next: data => {
        this.evaluaciones = data

        this.actualizarGraficoResultado(data)
        this.mensaje = data.length === 0
          ? 'No se encontraron evaluaciones'
          : ''
        this.cdr.detectChanges()
      },
      error: err => {
        console.error(err)
        this.evaluaciones = []
        this.mensaje = 'Error al realizar la búsqueda'
        this.cdr.detectChanges()
      }
    })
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
