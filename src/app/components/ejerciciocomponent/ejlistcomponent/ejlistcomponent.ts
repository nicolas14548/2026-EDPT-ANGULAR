import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Loginservice } from '../../../services/loginservice';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatStepperModule } from '@angular/material/stepper';
import { RouterLink } from '@angular/router';
import { EjercicioDTO } from '../../../models/EjercicioDTO';
import { Ejercicioservice } from '../../../services/ejercicioservice';
import { textoPaso, tituloPaso } from '../../../core/utils/pasos';

@Component({
  selector: 'app-ejlistcomponent',
  imports: [MatTableModule, MatIconModule, MatButtonModule, MatCardModule, MatStepperModule, RouterLink],
  templateUrl: './ejlistcomponent.html',
  styleUrl: './ejlistcomponent.css',
})
export class Ejlistcomponent implements OnInit {

  esAdmin = inject(Loginservice).hasAnyRole(['ADMIN'])

  displayedColumns: string[] = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C13']
  dataSource: EjercicioDTO[] = []
  paginaActual = 1
  tamanoPagina = 10
  mensaje: string = ''

  seleccionado: EjercicioDTO | null = null
  pasos: string[] = []
  imagen: string | null = null

  constructor(private cS: Ejercicioservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.obtener()
  }

  obtener(): void {
    this.cS.getEjercicio().subscribe({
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

  get datosPaginados(): EjercicioDTO[] {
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

  eliminarEjercicio(id: number): void {
    this.cS.deleteEjercicio(id).subscribe({
      next: () => {
        this.mensaje = 'Ejercicio eliminado correctamente'
        this.obtener()
        this.cdr.detectChanges()
      }, error: err => {
        console.log(err)
        this.mensaje = err?.error?.message ?? 'Error al eliminar'
        this.cdr.detectChanges()
      }
    })
  }

  verDetalle(e: EjercicioDTO): void {
    this.seleccionado = e
    this.pasos = []
    this.imagen = null
    try {
      const contenido = JSON.parse(e.contenidoJson)
      this.pasos = contenido.pasos ?? []
      this.imagen = contenido.imagen ?? null
    } catch (err) {
      // ejercicios creados a mano no tienen JSON: se muestran sin pasos
    }
  }

  cerrarDetalle(): void {
    this.seleccionado = null
  }

  titulo(p: string): string {
    return tituloPaso(p)
  }

  texto(p: string): string {
    return textoPaso(p)
  }
}