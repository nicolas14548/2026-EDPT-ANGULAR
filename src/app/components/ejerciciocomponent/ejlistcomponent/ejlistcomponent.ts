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
        this.cdr.detectChanges()
      }, error: err => {
        console.log(err)
        this.mensaje = err?.error?.message ?? 'Error al cargar los datos'
        this.cdr.detectChanges()
      }
    })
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
    const i = p.indexOf(':')
    return i > 0 ? p.substring(0, i) : 'Paso'
  }

  texto(p: string): string {
    const i = p.indexOf(':')
    return i > 0 ? p.substring(i + 1).trim() : p
  }
}