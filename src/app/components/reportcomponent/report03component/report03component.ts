import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { Evaluacionservice } from '../../../services/evaluacionservice';
import { Usuarioservice } from '../../../services/usuarioservice';
import { UsuarioDTO } from '../../../models/UsuarioDTO';
import { EvaluacionDTO } from '../../../models/EvaluacionDTO';

type TipoGrafico = 'pie';

@Component({
  selector: 'app-report03component',
  imports: [
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatTableModule,
    BaseChartDirective
  ],
  templateUrl: './report03component.html',
  styleUrl: './report03component.css',
})
export class Report03component implements OnInit {
  estudiantes: UsuarioDTO[] = []
  estudianteSeleccionado: number | null = null
  mensaje: string = ''
  evaluaciones: EvaluacionDTO[] = []
  displayedColumns = ['id', 'estado', 'puntaje', 'ejercicios']

  public chartType: TipoGrafico = 'pie'
  public chartData: ChartData<TipoGrafico> = {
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
    private uS: Usuarioservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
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
      this.mensaje = 'Seleccione un estudiante'
      return
    }

    this.mensaje = 'Buscando...'
    this.evS.getPorEstudiante(this.estudianteSeleccionado).subscribe({
      next: data => {
        this.evaluaciones = data
        const excelente = data.filter(item =>
          item.puntaje !== null && item.puntaje >= 16
        ).length
        const regular = data.filter(item =>
          item.puntaje !== null && item.puntaje >= 11 && item.puntaje < 16
        ).length
        const bajo = data.filter(item =>
          item.puntaje !== null && item.puntaje < 11
        ).length

        this.chartData = {
          labels: ['Excelente', 'Regular', 'Bajo'],
          datasets: [{
            label: 'Nivel de resultado',
            data: [excelente, regular, bajo],
            backgroundColor: ['#4CAF50', '#F5A5A8', '#D71920'],
            borderWidth: 1
          }]
        }
        this.mensaje = data.length === 0
          ? 'No se encontraron evaluaciones'
          : ''
        this.cdr.detectChanges()
      },
      error: err => {
        console.error(err)
        this.mensaje = 'Error al realizar la búsqueda'
        this.cdr.detectChanges()
      }
    })
  }
}
