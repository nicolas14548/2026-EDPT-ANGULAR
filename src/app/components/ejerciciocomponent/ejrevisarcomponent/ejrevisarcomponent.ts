import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Groqservice } from '../../../services/groqservice';
import { RevisionIADTO } from '../../../models/RevisionIADTO';

@Component({
  selector: 'app-ejrevisarcomponent',
  imports: [FormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './ejrevisarcomponent.html',
  styleUrl: './ejrevisarcomponent.css',
})
export class Ejrevisarcomponent {
  materia: string = ''
  descripcion: string = ''
  imagenBase64: string | null = null
  revision: RevisionIADTO | null = null
  mensaje: string = ''

  constructor(
    private gS: Groqservice,
    private cdr: ChangeDetectorRef
  ) { }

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
}