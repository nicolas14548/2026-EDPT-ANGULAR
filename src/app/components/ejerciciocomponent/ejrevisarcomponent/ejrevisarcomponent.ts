import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatStepperModule } from '@angular/material/stepper';
import { Groqservice } from '../../../services/groqservice';
import { EjercicioIADTO } from '../../../models/EjercicioIADTO';
import { RevisionIADTO } from '../../../models/RevisionIADTO';

@Component({
  selector: 'app-ejrevisarcomponent',
  imports: [FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatStepperModule],
  templateUrl: './ejrevisarcomponent.html',
  styleUrl: './ejrevisarcomponent.css',
})
export class Ejrevisarcomponent {
  materia: string = ''
  descripcion: string = ''
  imagenBase64: string | null = null
  revision: RevisionIADTO | null = null
  mensaje: string = ''
  refuerzo: EjercicioIADTO[] = []
  mensajeRefuerzo: string = ''
  reforzando: boolean = false

  constructor(
    private gS: Groqservice,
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

  revisarEjercicio() {
    if (!this.validarDatos()) return
    this.iniciarRevision()
    this.obtenerRevision()
  }

  private validarDatos(): boolean {
    if (!this.materia.trim()) {
      this.mensaje = 'Ingrese la materia'
      return false
    }
    if (!this.imagenBase64 && !this.descripcion.trim()) {
      this.mensaje = 'Suba una foto de su ejercicio o escríbalo en la descripción'
      return false
    }
    return true
  }

  private iniciarRevision(): void {
    this.mensaje = 'Revisando.....'
    this.revision = null
    this.refuerzo = []
    this.mensajeRefuerzo = ''
  }

  private obtenerRevision(): void {
    this.gS.revisarCuaderno(
      this.materia,
      this.imagenBase64,
      this.descripcion.trim()
    ).subscribe({
      next: data => {
        try {
          this.revision = this.gS.leerJson(data)
          this.mensaje = ''
        } catch (err) {
          console.error('JSON inválido', err)
          this.mensaje = 'La IA no devolvió un formato válido. Intente de nuevo.'
        }
        this.cdr.detectChanges()
      },
      error: err => {
        console.error('Error al llamar a Groq', err)
        this.mensaje = 'No se pudo revisar el ejercicio'
        this.cdr.detectChanges()
      }
    })
  }

  reforzar(): void {
    if (!this.revision || this.reforzando) return

    const referencia = this.revision.ejercicioDetectado
    const errores = this.revision.esCorrecto
      ? ''
      : `Error identificado: ${this.revision.errorEncontrado}`

    this.reforzando = true
    this.refuerzo = []
    this.mensajeRefuerzo = 'Generando ejercicios de refuerzo...'

    this.gS.generarRefuerzo(this.materia, referencia, null, 3, errores).subscribe({
      next: data => {
        try {
          const ejercicios = this.gS.leerJson(data).ejercicios
          this.refuerzo = Array.isArray(ejercicios) ? ejercicios : []
          this.mensajeRefuerzo = this.refuerzo.length
            ? ''
            : 'No se pudieron crear ejercicios con la información recibida.'
        } catch (err) {
          console.error('JSON inválido', err)
          this.mensajeRefuerzo = 'La IA no devolvió un formato válido. Intente de nuevo.'
        }
        this.reforzando = false
        this.cdr.detectChanges()
      },
      error: err => {
        console.error('Error al generar el refuerzo', err)
        this.reforzando = false
        this.mensajeRefuerzo = 'No se pudo generar el refuerzo'
        this.cdr.detectChanges()
      }
    })
  }
}