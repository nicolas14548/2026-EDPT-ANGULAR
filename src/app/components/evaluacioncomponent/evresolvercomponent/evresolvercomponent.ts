import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { Ejercicioservice } from '../../../services/ejercicioservice';
import { Evaluacionservice } from '../../../services/evaluacionservice';
import { Groqservice } from '../../../services/groqservice';
import { Loginservice } from '../../../services/loginservice';
import { EjercicioDTO } from '../../../models/EjercicioDTO';
import { EjercicioIADTO } from '../../../models/EjercicioIADTO';
import { EvaluacionInsertDTO } from '../../../models/EvaluacionInsertDTO';
import { ResultadoItemDTO } from '../../../models/ResultadoItemDTO';
import { Usuarioservice } from '../../../services/usuarioservice';
import { textoPaso, tituloPaso } from '../../../core/utils/pasos';

@Component({
  selector: 'app-evresolvercomponent',
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatStepperModule],
  templateUrl: './evresolvercomponent.html',
  styleUrl: './evresolvercomponent.css',
})
export class Evresolvercomponent implements OnInit {
  form: FormGroup
  fase: string = 'inicio'
  mensaje: string = ''
  ejercicios: EjercicioDTO[] = []
  idEstudiante: number = 0
  estudianteNombre: string = ''
  examen: EjercicioDTO[] = []
  indice: number = 0
  respuestas: string[] = []
  fechaInicio: string = ''
  resultados: ResultadoItemDTO[] = []
  puntaje: number = 0
  guardada: boolean = false
  refuerzo: EjercicioIADTO[] = []
  mensajeRefuerzo: string = ''

  constructor(
    private eS: Ejercicioservice,
    private evS: Evaluacionservice,
    private uS: Usuarioservice,
    private gS: Groqservice,
    private lS: Loginservice,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      materia: [''],
      tema: [''],
      cantidad: [3],
      respuesta: ['']
    });
  }

  titulo(p: string): string {
    return tituloPaso(p)
  }

  texto(p: string): string {
    return textoPaso(p)
  }

  get materias(): string[] {
    return [...new Set(this.ejercicios
      .filter(e => e.estado === 'ACTIVO')
      .map(e => e.materia))]
  }

  get temas(): string[] {
    return [...new Set(this.ejercicios
      .filter(e => e.estado === 'ACTIVO' && e.materia === this.form.value.materia)
      .map(e => e.tema))]
  }

  ngOnInit(): void {
    this.idEstudiante = this.lS.getUserId() ?? 0
    this.estudianteNombre = this.lS.getUsername()
    if (this.idEstudiante < 1) {
      this.uS.getMe().subscribe({
        next: usuario => {
          this.idEstudiante = usuario.id
          this.cdr.detectChanges()
        },
        error: err => {
          console.error('Error al cargar el usuario autenticado', err)
          this.mensaje = 'No se pudo identificar su usuario. Cierre sesión e inicie de nuevo.'
          this.cdr.detectChanges()
        }
      })
    }
    this.cargarEjercicios()
  }

  private cargarEjercicios(): void {
    this.eS.getEjercicio().subscribe({
      next: data => {
        this.ejercicios = data
        this.cdr.detectChanges()
      },
      error: err => {
        console.log(err)
        this.mensaje = 'Error al cargar los ejercicios'
        this.cdr.detectChanges()
      }
    })
  }

  private ahora(): string {
    const d = new Date()
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
    return d.toISOString().slice(0, 16)
  }

  leerPasos(e: EjercicioDTO): string[] {
    try {
      return JSON.parse(e.contenidoJson).pasos ?? []
    } catch {
      return []
    }
  }

  private disponibles(): EjercicioDTO[] {
    const datos = this.form.value
    return this.ejercicios.filter(e =>
      e.estado === 'ACTIVO' &&
      e.materia === datos.materia &&
      e.tema === datos.tema)
  }

  comenzar() {
    if (!this.validarComienzo()) return
    this.prepararExamen()
  }

  private validarComienzo(): boolean {
    const datos = this.form.value
    if (this.idEstudiante < 1) {
      this.mensaje = 'Su sesión no tiene id de usuario. Cierre sesión e inicie de nuevo.'
      return false
    }
    if (!datos.materia || !datos.tema) {
      this.mensaje = 'Seleccione la materia y el tema'
      return false
    }
    if (this.disponibles().length === 0) {
      this.mensaje = 'No hay ejercicios disponibles para esa materia y tema'
      return false
    }
    return true
  }

  private prepararExamen(): void {
    const cantidad = Math.min(5, Math.max(1, Number(this.form.value.cantidad)))
    this.examen = this.disponibles().slice(0, cantidad)
    this.respuestas = this.examen.map(() => '')
    this.form.patchValue({ respuesta: '' })
    this.indice = 0
    this.fechaInicio = this.ahora()
    this.mensaje = ''
    this.fase = 'resolviendo'
  }

  private guardarRespuesta(): void {
    this.respuestas[this.indice] = this.form.value.respuesta ?? ''
  }

  private mostrarRespuesta(): void {
    this.form.patchValue({ respuesta: this.respuestas[this.indice] })
  }

  siguiente() {
    if (this.indice < this.examen.length - 1) {
      this.guardarRespuesta()
      this.indice++
      this.mostrarRespuesta()
    }
  }

  anterior() {
    if (this.indice > 0) {
      this.guardarRespuesta()
      this.indice--
      this.mostrarRespuesta()
    }
  }

  finalizar() {
    this.guardarRespuesta()
    this.fase = 'calificando'
    this.mensaje = ''

    this.resultados = this.examen.map((e, i) => {
      const r = new ResultadoItemDTO()
      r.idEjercicio = e.id
      r.enunciado = e.enunciado
      r.pasos = this.leerPasos(e)
      r.respuesta = this.respuestas[i]
      return r
    })

    const texto = this.resultados.map((r, i) =>
      `Ejercicio ${i + 1}: ${r.enunciado}\nSolución de referencia: ${r.pasos.join(' ')}\nRespuesta del estudiante: ${r.respuesta}`
    ).join('\n\n')

    this.gS.calificarTodo(texto).subscribe({
      next: data => {
        try {
          const lista = this.gS.leerJson(data).resultados ?? []
          this.resultados = this.resultados.map((r, i) => {
            r.correcta = lista[i]?.correcta === true
            r.comentario = lista[i]?.comentario ?? ''
            return r
          })
        } catch {
          this.mensaje = 'La IA no devolvió un formato válido. Intente finalizar de nuevo.'
          this.fase = 'resolviendo'
          this.cdr.detectChanges()
          return
        }
        this.guardarEvaluacion()
      },
      error: err => {
        console.error(err)
        this.mensaje = 'No se pudo calificar. Intente finalizar de nuevo.'
        this.fase = 'resolviendo'
        this.cdr.detectChanges()
      }
    })
  }

  guardarEvaluacion() {
    const correctas = this.resultados.filter(r => r.correcta).length
    this.puntaje = Math.round((correctas / this.resultados.length) * 20)

    const dto: EvaluacionInsertDTO = {
      id: 0,
      idEstudiante: this.idEstudiante,
      tipo: 'PRACTICA',
      estado: 'FINALIZADA',
      totalEjercicios: this.resultados.length,
      fechaInicio: this.fechaInicio,
      fechaFin: this.ahora(),
      puntaje: this.puntaje,
      respuestas: JSON.stringify(this.resultados.map(r => [r.idEjercicio, r.correcta ? 1 : 0])),
      idCreadoPor: this.lS.getUserId(),
      idActualizadoPor: null
    }

    this.evS.insertEvaluacion(dto).subscribe({
      next: () => {
        this.guardada = true
        this.fase = 'resultado'
        this.cdr.detectChanges()
      },
      error: err => {
        console.error(err)
        this.mensaje = err?.error?.message ?? 'No se pudo guardar la evaluación'
        this.fase = 'resultado'
        this.cdr.detectChanges()
      }
    })
  }

  reforzar() {
    const datos = this.form.value
    let nivel = this.examen[0].nivelDificultad
    if (this.puntaje >= 16) nivel++
    if (this.puntaje < 11) nivel--
    nivel = Math.min(5, Math.max(1, nivel))

    const fallados = this.resultados.filter(r => !r.correcta).map(r => r.enunciado).join(' | ')

    this.mensajeRefuerzo = 'Generando.....'
    this.refuerzo = []

    this.gS.generarRefuerzo(datos.materia, datos.tema, nivel, 3, fallados).subscribe({
      next: data => {
        try {
          this.refuerzo = this.gS.leerJson(data).ejercicios ?? []
          this.mensajeRefuerzo = ''
        } catch {
          this.mensajeRefuerzo = 'La IA no devolvió un formato válido. Intente de nuevo.'
        }
        this.cdr.detectChanges()
      },
      error: err => {
        console.error(err)
        this.mensajeRefuerzo = 'No se pudo generar el refuerzo'
        this.cdr.detectChanges()
      }
    })
  }

  reiniciar() {
    this.fase = 'inicio'
    this.mensaje = ''
    this.form.patchValue({ materia: '', tema: '', respuesta: '' })
    this.resultados = []
    this.refuerzo = []
    this.mensajeRefuerzo = ''
    this.guardada = false
  }
}
