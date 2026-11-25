import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { Groqservice } from '../../../services/groqservice';
import { Ejercicioservice } from '../../../services/ejercicioservice';
import { Loginservice } from '../../../services/loginservice';
import { EjercicioIADTO } from '../../../models/EjercicioIADTO';
import { EjercicioInsertDTO } from '../../../models/EjercicioInsertDTO';

@Component({
  selector: 'app-ejiacomponent',
  imports: [
    FormsModule, MatButtonModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatCardModule, MatStepperModule
  ],
  templateUrl: './ejiacomponent.html',
  styleUrl: './ejiacomponent.css',
})
export class Ejiacomponent {
  materia: string = ''
  tema: string = ''
  descripcion: string = ''
  nivel: number = 1
  cantidad: number = 3
  imagenBase64: string | null = null
  ejercicios: EjercicioIADTO[] = []
  guardados: boolean[] = []
  mensaje: string = ''
  generando: boolean = false
  analisis: any = null
  materias: string[] = [
    'Matemática',
    'Comunicación',
    'Inglés',
    'Personal Social',
    'Ciencia y Tecnología',
    'Arte y Cultura',
    'Educación Física',
    'Educación Religiosa',
    'Ciencias Sociales',
    'Desarrollo Personal, Ciudadanía y Cívica',
    'Educación para el Trabajo'
  ]

  constructor(
    private gS: Groqservice,
    private eS: Ejercicioservice,
    private lS: Loginservice,
    private cdr: ChangeDetectorRef
  ) { }

  titulo(p: string): string {
    const i = p.indexOf(':')
    return i > 0 ? p.substring(0, i) : 'Paso'
  }

  texto(p: string): string {
    const i = p.indexOf(':')
    return i > 0 ? p.substring(i + 1).trim() : p
  }

  onFileSelected(event: Event) {
    const archivo = (event.target as HTMLInputElement).files?.[0]
    if (!archivo) return
    this.cargarImagen(archivo)
  }

  private cargarImagen(archivo: File): void {
    this.gS.leerImagen(archivo, base64 => {
      this.imagenBase64 = base64
      this.cdr.detectChanges()
    })
  }

  generarEjercicios() {
    if (!this.validarDatos()) return
    this.iniciarGeneracion()
    this.obtenerEjercicios()
  }

  private validarDatos(): boolean {
    if (!this.materia) {
      this.mensaje = 'Seleccione la materia'
      return false
    }
    if (!this.tema.trim()) {
      this.mensaje = 'Ingrese el tema'
      return false
    }
    if (!this.imagenBase64 && !this.descripcion.trim()) {
      this.mensaje = 'Suba la foto de la página del libro o escriba una descripción del contenido'
      return false
    }
    return true
  }

  private iniciarGeneracion(): void {
    this.mensaje = 'Generando.....'
    this.generando = true
    this.ejercicios = []
    this.guardados = []
    this.analisis = null
  }

  private obtenerEjercicios(): void {
    this.gS.ejerciciosDesdeLibro(
      this.materia,
      this.tema,
      Number(this.nivel),
      Number(this.cantidad),
      this.imagenBase64,
      this.descripcion.trim()
    ).subscribe({
      next: data => {
        try {
          const resultado = this.gS.leerJson(data)
          this.ejercicios = resultado.ejercicios ?? []
          this.analisis = resultado.analisis ?? null
          this.mensaje = ''
        } catch (err) {
          console.error('JSON inválido', err)
          this.mensaje = 'La IA no devolvió un formato válido. Intente de nuevo.'
        }
        this.generando = false
        this.cdr.detectChanges()
      },
      error: err => {
        console.error('Error al llamar a Groq', err)
        this.generando = false
        this.mensaje = 'No se pudo generar los ejercicios'
        this.cdr.detectChanges()
      }
    })
  }

  guardarEjercicio(e: EjercicioIADTO, i: number) {
    const dto: EjercicioInsertDTO = {
      id: 0,
      materia: this.materia,
      tema: this.tema,
      enunciado: e.enunciado,
      contenidoJson: JSON.stringify({ pasos: e.pasos, imagen: this.imagenBase64 }),
      respuestaCorrecta: e.respuestaCorrecta,
      nivelDificultad: Number(this.nivel),
      generadoPorIa: true,
      idCreadoPor: this.lS.getUserId(),
      idActualizadoPor: null,
      estado: 'ACTIVO'
    }
    this.eS.insertEjercicio(dto).subscribe({
      next: () => {
        this.guardados[i] = true
        this.cdr.detectChanges()
      },
      error: err => {
        console.error(err)
        this.mensaje = err?.error?.message ?? 'Error al guardar el ejercicio'
        this.cdr.detectChanges()
      }
    })
  }
}