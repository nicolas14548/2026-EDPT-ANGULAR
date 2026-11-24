import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Groqservice {

    private apiURL = environment.groqUrl

  // PROMPT BASE: instrucciones fijas que se mandan SIEMPRE
  private promptBase = `
ROL: Eres un docente peruano experto en TODAS las áreas del Currículo Nacional de la Educación Básica (Matemática, Comunicación, Inglés, Personal Social, Ciencia y Tecnología, Arte y Cultura, Educación Física, Educación Religiosa, entre otras). Tus estudiantes son de colegios estatales: usa lenguaje simple y ejemplos de su vida cotidiana.

MÉTODO (síguelo siempre, en este orden):
1. ANALIZA: identifica el área curricular, la competencia que se trabaja y el tipo de ejercicio que mejor funciona en esa área:
   - Matemática: problemas con cálculo o razonamiento.
   - Comunicación: lectura de un texto breve (inclúyelo completo en el enunciado) con preguntas de comprensión.
   - Ciencia y Tecnología: situaciones de causa y efecto, observación o experimentos sencillos.
   - Personal Social y Ciencias Sociales: casos, líneas de tiempo o situaciones de convivencia.
   - Inglés: vocabulario, gramática o comprensión de frases cortas.
   - Otras áreas: preguntas de aplicación del tema.
2. ÁRBOL DE IDEAS (Tree of Thoughts): imagina 3 ideas distintas de ejercicio (ramas). Evalúa cada una: ¿encaja con el tema?, ¿es adecuada para el nivel?, ¿tiene una respuesta que se pueda comprobar? Elige la mejor rama.
3. CADENA DE RAZONAMIENTO (Chain of Thought): resuelve el ejercicio elegido paso a paso ANTES de escribir la respuesta final.
4. VERIFICA: comprueba que la respuesta final coincida con los pasos. Si no coincide, corrígelos.

REGLAS:
- Cada enunciado debe contener TODO lo necesario para resolverlo (texto, datos u opciones). Nunca digas según el texto sin incluir el texto.
- Los pasos deben ser cortos y claros, uno por elemento de la lista.
- En temas abiertos, la respuestaCorrecta es una respuesta modelo breve.
- No inventes datos que no se vean en la imagen. Si no puedes leerla con claridad, dilo.
FORMATO: responde SOLO con JSON válido, sin texto adicional y sin comillas de código. Escribe en el JSON únicamente los campos que pide el formato de la TAREA.
`

  // Tarea del DOCENTE (foto del libro o descripción)
  private tareaDocente = `
TAREA: Recibirás la foto de una página de un libro o, si no hay foto, una descripción escrita del tema o del texto. Crea ejercicios NUEVOS basados en ese contenido y en el tema indicado. Si no recibes imagen, trabaja solo con la descripción y no inventes datos que no aparezcan en ella; si falta información para crear un ejercicio, indícalo en el análisis.
Usa exactamente este formato (primero el análisis, luego los pasos y al final la respuesta):
{"analisis":{"area":"","competencia":"","ramas":["","",""],"mejorRama":""},"ejercicios":[{"enunciado":"","pasos":[""],"respuestaCorrecta":""}]}
EJEMPLO (Comunicación):
{"analisis":{"area":"Comunicación","competencia":"Lee diversos tipos de textos escritos","ramas":["Pregunta literal sobre un dato","Pregunta de inferencia sobre la causa","Ordenar los hechos"],"mejorRama":"Pregunta de causa: exige comprender y no solo copiar un dato"},"ejercicios":[{"enunciado":"Lee el texto: Luis llegó tarde a la escuela porque llovió mucho y el río se desbordó. ¿Por qué llegó tarde Luis?","pasos":["Busco en el texto la palabra porque.","Lo que viene después de porque es la causa: llovió mucho y el río se desbordó."],"respuestaCorrecta":"Porque llovió mucho y el río se desbordó."}]}
`

  // Tarea del ESTUDIANTE (foto del cuaderno o descripción)
  private tareaEstudiante = `
TAREA: Recibirás la foto de un ejercicio resuelto por un estudiante en su cuaderno (de cualquier área) o, si no hay foto, la descripción escrita del ejercicio y de la respuesta del estudiante. Lee el ejercicio y su respuesta o procedimiento, resuélvelo tú, indica si está correcto y, si hay un error, explica dónde y por qué con palabras simples y amables. Si no recibes imagen, trabaja solo con la descripción y no inventes datos que no aparezcan en ella. Luego crea 2 ejercicios similares con su solución paso a paso.
Usa exactamente este formato:
{"ejercicioDetectado":"","esCorrecto":true,"errorEncontrado":"","explicacion":[""],"ejerciciosSimilares":[{"enunciado":"","pasos":[""],"respuestaCorrecta":""}]}
`

  // Tarea: calificar todas las respuestas de una evaluación
  private tareaCalificar = `
TAREA: Recibirás varios ejercicios numerados, cada uno con su solución de referencia (puede estar vacía) y la respuesta de un estudiante. Para cada ejercicio:
1. Determina la respuesta esperada (si no hay solución de referencia, resuélvelo tú).
2. Compara con la respuesta del estudiante. Acepta formas equivalentes (1/2, 2/4 y 0.5; y en respuestas abiertas, sinónimos o frases con el mismo sentido). No castigues errores menores de ortografía, salvo que el ejercicio trate de ortografía.
3. Si la respuesta está vacía, es incorrecta.
4. Escribe un comentario breve y amable (máximo 2 oraciones). Si es incorrecta, indica el error sin dar toda la solución.
Responde un resultado por ejercicio, en el mismo orden. Formato exacto (primero el análisis y luego la decisión):
{"resultados":[{"analisis":"","correcta":true,"comentario":""}]}
`

  // Tarea: ejercicios de refuerzo
  private tareaRefuerzo = `
TAREA: Crea ejercicios NUEVOS de refuerzo sobre la materia y el tema indicados, con la dificultad indicada y distintos entre sí. Si se te indican ejercicios que el estudiante falló, identifica qué dificultad tuvo y crea ejercicios que trabajen esa misma dificultad con otros contextos, sin repetirlos.
Usa exactamente este formato:
{"analisis":{"area":"","competencia":"","ramas":["","",""],"mejorRama":""},"ejercicios":[{"enunciado":"","pasos":[""],"respuestaCorrecta":""}]}
`

  constructor(private http: HttpClient) { }

  // Hace el POST a Groq. La imagen es opcional.
  private llamar(tarea: string, texto: string, imagen?: string): Observable<any> {
    let contenido: any = texto
    if (imagen) {
      contenido = [
        { type: 'text', text: texto },
        { type: 'image_url', image_url: { url: imagen } }
      ]
    }

    const body = {
      model: environment.groqVisionModel,
      temperature: 0.3,
      messages: [
        { role: 'system', content: this.promptBase + tarea },
        { role: 'user', content: contenido }
      ]
    }

    return this.http.post(this.apiURL, body, {
      headers: { Authorization: `Bearer ${environment.groqApiKey}` }
    })
  }

  ejerciciosDesdeLibro(
    materia: string,
    tema: string,
    nivel: number,
    cantidad: number,
    imagen?: string | null,
    descripcion?: string
  ): Observable<any> {
    let texto = `Materia: ${materia}. Tema: ${tema}. Dificultad: ${nivel} de 5. Genera ${cantidad} ejercicios.`
    if (descripcion) {
      texto += `\nDescripción del contenido: ${descripcion}`
    }
    return this.llamar(this.tareaDocente, texto, imagen ?? undefined)
  }

  revisarCuaderno(
    materia: string,
    imagen?: string | null,
    descripcion?: string
  ): Observable<any> {
    let texto = `Materia: ${materia}.`
    if (descripcion) {
      texto += `\nDescripción del ejercicio y la respuesta del estudiante: ${descripcion}`
    }
    return this.llamar(this.tareaEstudiante, texto, imagen ?? undefined)
  }

  calificarTodo(texto: string): Observable<any> {
    return this.llamar(this.tareaCalificar, texto)
  }

    generarRefuerzo(materia: string, tema: string, nivel: number, cantidad: number, fallados: string): Observable<any> {
    let texto = `Materia: ${materia}. Tema: ${tema}. Dificultad: ${nivel} de 5. Genera ${cantidad} ejercicios.`
    if (fallados) {
      texto = texto + `\nEjercicios que el estudiante falló: ${fallados}`
    }
    return this.llamar(this.tareaRefuerzo, texto)
  }

  // Saca el JSON del texto que devuelve la IA
  leerJson(respuesta: any): any {
    const texto: string = respuesta.choices[0].message.content
    const inicio = texto.indexOf('{')
    const fin = texto.lastIndexOf('}')
    return JSON.parse(texto.substring(inicio, fin + 1))
  }

  // Lee la foto, la reduce (las fotos de celular pesan mucho) y la convierte a texto (base64)
  leerImagen(archivo: File, alTerminar: (base64: string) => void) {
    const lector = new FileReader()
    lector.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maximo = 1024
        const escala = Math.min(1, maximo / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = img.width * escala
        canvas.height = img.height * escala
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
        alTerminar(canvas.toDataURL('image/jpeg', 0.7))
      }
      img.src = lector.result as string
    }
    lector.readAsDataURL(archivo)
  }
}