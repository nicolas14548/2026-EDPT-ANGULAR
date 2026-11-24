import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions } from 'chart.js';
import { Evaluacionservice } from '../../../services/evaluacionservice';
import { EvaluacionDTO } from '../../../models/EvaluacionDTO';

type TipoGrafico = 'bar';

@Component({
  selector: 'app-report02component',
  imports: [BaseChartDirective],
  templateUrl: './report02component.html',
  styleUrl: './report02component.css',
})
export class Report02component implements OnInit {
  lista: EvaluacionDTO[] = []
  totalEvaluaciones: number = 0
  totalEstados: number = 0

  public chartType: TipoGrafico = 'bar'
  public chartData: ChartData<TipoGrafico> = {
    labels: [],
    datasets: [{ label: 'Evaluaciones', data: [], borderWidth: 1 }]
  }
  public chartOptions: ChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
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
    this.evS.getEvaluacion().subscribe({
      next: data => {
        this.lista = data
        this.totalEvaluaciones = data.length
        const estados = [...new Set(data.map(item => item.estado))]
        this.totalEstados = estados.length
        this.chartData = {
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
}
