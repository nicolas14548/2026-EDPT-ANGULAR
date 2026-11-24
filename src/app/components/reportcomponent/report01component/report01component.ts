import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { MatTableModule } from '@angular/material/table';
import { ChartData, ChartOptions } from 'chart.js';
import { Evaluacionservice } from '../../../services/evaluacionservice';
import { EvaluacionesPorEstudianteDTO } from '../../../models/EvaluacionesPorEstudianteDTO';

type TipoGrafico = 'doughnut';

@Component({
  selector: 'app-report01component',
  imports: [BaseChartDirective, MatTableModule],
  templateUrl: './report01component.html',
  styleUrl: './report01component.css',
})
export class Report01component implements OnInit {
  lista: EvaluacionesPorEstudianteDTO[] = []
  displayedColumns = ['estudiante', 'evaluaciones']

  public chartType: TipoGrafico = 'doughnut'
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
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.obtener()
  }

  obtener(): void {
    this.evS.getCantidadesPorEstudiante().subscribe({
      next: data => {
        this.lista = data
        this.chartData = {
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
  }
}
