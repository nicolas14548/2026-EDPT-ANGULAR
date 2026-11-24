import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Menucomponent } from '../../menucomponent/menucomponent';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { Evaluacionservice } from '../../../services/evaluacionservice';
import { Usuarioservice } from '../../../services/usuarioservice';
import { EvaluacionDTO } from '../../../models/EvaluacionDTO';
import { UsuarioDTO } from '../../../models/UsuarioDTO';
import { EvaluacionesPorEstudianteDTO } from '../../../models/EvaluacionesPorEstudianteDTO';

type TipoGrafico = 'doughnut' | 'bar' | 'line';

@Component({
  selector: 'app-evdashboardcomponent',
  imports: [
    CommonModule,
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
  evaluaciones: EvaluacionDTO[] = []
  estudianteSeleccionado: number | null = null
  mensaje: string = ''
  totalEstudiantes: number = 0
  totalEvaluaciones: number = 0
  promedioGeneral: number = 0

  displayedColumns = ['id', 'estado', 'puntaje', 'ejercicios', 'inicio', 'fin']

  chartType: TipoGrafico = 'doughnut'
  chartData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [{ label: 'Evaluaciones', data: [], borderWidth: 1 }]
  }
  chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom' }
    }
  }

  chartTipoEstado: TipoGrafico = 'bar'
  chartEstadoData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [{ label: 'Evaluaciones', data: [], borderWidth: 1 }]
  }
  chartEstadoOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    }
  }

  chartTipoEstudiante: TipoGrafico = 'line'
  chartEstudianteData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [{
      label: 'Puntaje',
      data: [],
      borderColor: '#D71920',
      backgroundColor: 'rgba(215, 25, 32, 0.15)',
      borderWidth: 2,
      tension: 0.3,
      fill: true
    }]
  }
  chartEstudianteOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true, suggestedMax: 20 }
    },
    plugins: {
      legend: { display: true, position: 'bottom' }
    }
  }

  constructor(
    private evS: Evaluacionservice,
    private uS: Usuarioservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.evS.getCantidadesPorEstudiante().subscribe({
      next: data => {
        this.cantidades = data
        this.totalEstudiantes = data.length
        this.totalEvaluaciones = data.reduce((total, item) => total + item.cantidad, 0)
        this.chartData = {
          labels: data.map(item => item.nombre),
          datasets: [{
            label: 'Evaluaciones',
            data: data.map(item => item.cantidad),
            backgroundColor: ['#D71920', '#A8141A', '#F46B70', '#F5A5A8', '#8D99A6'],
            borderWidth: 1
          }]
        }
        this.cdr.detectChanges()
      },
      error: err => {
        console.error(err)
        this.mensaje = 'Error al cargar las cantidades'
        this.cdr.detectChanges()
      }
    })

    this.uS.getUsuario().subscribe({
      next: data => {
        this.estudiantes = data
        this.cdr.detectChanges()
      },
      error: err => console.error(err)
    })

    this.evS.getEvaluacion().subscribe({
      next: data => {
        const puntajes = data
          .map(item => item.puntaje)
          .filter((puntaje): puntaje is number => puntaje !== null)
        this.promedioGeneral = puntajes.length
          ? Math.round((puntajes.reduce((total, puntaje) => total + puntaje, 0) / puntajes.length) * 10) / 10
          : 0
        const estados = [...new Set(data.map(item => item.estado))]
        this.chartEstadoData = {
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
  }

  buscarPorEstudiante(): void {
    if (!this.estudianteSeleccionado) {
      this.evaluaciones = []
      this.chartEstudianteData = {
        labels: [],
        datasets: [{
          label: 'Puntaje',
          data: [],
          borderColor: '#D71920',
          backgroundColor: 'rgba(215, 25, 32, 0.15)',
          borderWidth: 2,
          fill: true
        }]
      }
      this.mensaje = 'Seleccione un estudiante'
      return
    }

    this.mensaje = 'Buscando...'
    this.evS.getPorEstudiante(this.estudianteSeleccionado).subscribe({
      next: data => {
        this.evaluaciones = data
        const evaluacionesOrdenadas = [...data].sort((a, b) =>
          (a.fechaInicio ?? '').localeCompare(b.fechaInicio ?? '')
        )
        this.chartEstudianteData = {
          labels: evaluacionesOrdenadas.map((item, i) =>
            `Evaluación ${i + 1}`
          ),
          datasets: [{
            label: 'Puntaje',
            data: evaluacionesOrdenadas.map(item => item.puntaje ?? 0),
            borderColor: '#D71920',
            backgroundColor: 'rgba(215, 25, 32, 0.15)',
            borderWidth: 2,
            tension: 0.3,
            fill: true
          }]
        }
        this.mensaje = data.length === 0 ? 'No se encontraron evaluaciones' : ''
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
}
