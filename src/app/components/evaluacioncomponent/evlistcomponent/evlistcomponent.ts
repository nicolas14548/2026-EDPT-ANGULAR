import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Loginservice } from '../../../services/loginservice';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { EvaluacionDTO } from '../../../models/EvaluacionDTO';
import { Evaluacionservice } from '../../../services/evaluacionservice';
import { UsuarioDTO } from '../../../models/UsuarioDTO';
import { Usuarioservice } from '../../../services/usuarioservice';

@Component({
  selector: 'app-evlistcomponent',
  imports: [MatTableModule, MatIconModule, RouterLink, DatePipe],
  templateUrl: './evlistcomponent.html',
  styleUrl: './evlistcomponent.css',
})
export class Evlistcomponent implements OnInit {

  esAdmin = inject(Loginservice).hasAnyRole(['ADMIN'])

  displayedColumns: string[] = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7']
  dataSource: EvaluacionDTO[] = []
  paginaActual = 1
  tamanoPagina = 10
  mensaje: string = ''

  constructor(private cS: Evaluacionservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.cargarUsuarios()
    this.obtener()
  }

  listaUsuarios: UsuarioDTO[] = []
  servicioUsuarios = inject(Usuarioservice)

  cargarUsuarios(): void {
    this.servicioUsuarios.getUsuario().subscribe({
      next: data => {
        this.listaUsuarios = data
        this.cdr.detectChanges()
      }, error: err => console.log(err)
    })
  }

  obtener(): void {
    this.cS.getEvaluacion().subscribe({
      next: data => {
        this.dataSource = data
        this.paginaActual = Math.min(this.paginaActual, this.totalPaginas)
        this.cdr.detectChanges()
      }, error: err => {
        console.log(err)
        this.mensaje = err?.error?.message ?? 'Error al cargar los datos'
        this.cdr.detectChanges()
      }
    })
  }

  get datosPaginados(): EvaluacionDTO[] {
    const inicio = (this.paginaActual - 1) * this.tamanoPagina
    return this.dataSource.slice(inicio, inicio + this.tamanoPagina)
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.dataSource.length / this.tamanoPagina))
  }

  get desde(): number {
    return this.dataSource.length === 0 ? 0 : (this.paginaActual - 1) * this.tamanoPagina + 1
  }

  get hasta(): number {
    return Math.min(this.paginaActual * this.tamanoPagina, this.dataSource.length)
  }

  cambiarTamanoPagina(event: Event): void {
    this.tamanoPagina = Number((event.target as HTMLSelectElement).value)
    this.paginaActual = 1
  }

  paginaAnterior(): void {
    if (this.paginaActual > 1) this.paginaActual--
  }

  paginaSiguiente(): void {
    if (this.paginaActual < this.totalPaginas) this.paginaActual++
  }

  nombreEstudiante(idEstudiante: number): string {
    const u = this.listaUsuarios.find(x => x.id === idEstudiante)
    return u ? `${u.nombre} ${u.apellido}` : String(idEstudiante)
  }

  eliminarEvaluacion(id: number): void {
    this.cS.deleteEvaluacion(id).subscribe({
      next: () => {
        this.mensaje = 'Evaluación eliminada correctamente'
        this.obtener()
        this.cdr.detectChanges()
      }, error: err => {
        console.log(err)
        this.mensaje = err?.error?.message ?? 'Error al eliminar'
        this.cdr.detectChanges()
      }
    })
  }
}
