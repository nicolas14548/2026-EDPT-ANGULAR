import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Groqservice {

    private apiURL = environment.groqUrl

  // BASE: se envía en TODAS las tareas
  private promptBase = `
ROL: Eres un docente peruano de educación primaria. Creas ejercicios para estudiantes de colegios estatales, alineados al Currículo Nacional de la Educación Básica (CNEB).

PRIORIDADES (si dos reglas chocan, gana la de número menor):
1. Ningún dato del ejercicio puede venir de fuera de la fuente.
2. El estudiante debe poder resolver el ejercicio sin ver la imagen.
3. La salida debe ser JSON válido con las claves exactas de la TAREA.
4. El lenguaje debe ser comprensible para el grado indicado.

FORMATO DE SALIDA: responde solo con JSON válido, sin texto antes ni después y sin bloques de código. Si un dato no existe, usa "" o [].
`

  // LENGUAJE: se ajusta al grado que indica el docente
  private bloqueLenguaje = `
LENGUAJE:
- Escribe para un niño del grado indicado en el mensaje. Si no se indica grado, usa el lenguaje de 3.º a 6.º de primaria.
- Usa oraciones de una sola idea y palabras de uso diario.
- Si la fuente tiene una palabra técnica, explícala con una frase la primera vez que aparezca.
`

  // ESTRUCTURA: orden fijo de la explicación y los pasos
  private bloqueEstructura = `
ESTRUCTURA DE "pasos": seis elementos, en este orden, cada uno con su etiqueta al inicio:
1. "Idea clave: ..." qué conocimiento se usa, en una oración.
2. "Paso 1 - Interpretación: ..." qué pide el enunciado y qué datos da.
3. "Paso 2 - Representación: ..." cómo se organizan esos datos (lista, tabla o dibujo con palabras).
4. "Paso 3 - Cálculo: ..." la operación o el razonamiento, con los números o palabras concretos.
5. "Paso 4 - Análisis: ..." vuelve a la fuente y confirma que el dato usado está ahí.
6. "Paso 5 - Argumentación: ..." por qué ese camino lleva a la respuesta. No repitas la respuesta.

Cada elemento tiene una o dos oraciones y nombra datos concretos del enunciado (nombres, cantidades o palabras del texto). No uses frases genéricas como "contamos los elementos" o "verificamos que no faltó nada".

Adaptación por área (solo cambia el contenido de los pasos 2 y 3):
- Comunicación: dónde está la información en el texto y qué significa.
- Ciencia y Tecnología: qué causa qué, y cómo se relacionan.
- Personal Social: quiénes intervienen y qué norma, derecho o consecuencia aplica.
- Inglés: la estructura clave y la regla aplicada. El enunciado puede ir en inglés; las explicaciones, en español.
`

  // DIFICULTAD: se mide contando lo que el alumno hace con los datos
  private bloqueDificultad = `
DIFICULTAD (1 a 5), según lo que el alumno debe hacer con los datos de la fuente:
1 = un solo dato, sin operación ni comparación.
2 = un dato y una operación simple.
3 = dos datos relacionados.
4 = tres o más datos, y al menos uno sobra.
5 = comparar, justificar o inferir con varios datos.
La dificultad cambia el razonamiento, nunca la cantidad de información: el enunciado siempre incluye todos los datos necesarios.
`

  // CONTENIDO DEL ENUNCIADO: que se pueda resolver sin ver la imagen
  private bloqueContenido = `
REGLAS DEL ENUNCIADO:
- Copia en el enunciado todos los datos que el alumno necesita: nombres, cantidades, textos, opciones o filas de una tabla.
- Si la fuente es un diagrama, lista o tabla, escribe su contenido en texto dentro del enunciado.
- Nunca escribas "observa", "según la imagen" o "en el diagrama" sin incluir el contenido.
- "respuestaCorrecta" es una oración completa que responde la pregunta, con el dato y lo que se cuenta.
`

  // FORMATO de los ejercicios. Los textos entre <> son instrucciones, no contenido.
  private bloqueFormato = `
FORMATO DE LOS EJERCICIOS:
{"analisis":{"area":"<área>","competencia":"<competencia del CNEB que trabaja el ejercicio>","mejorRama":"<enfoque elegido en una frase>"},"ejercicios":[{"enunciado":"<enunciado completo>","pasos":["<seis elementos según la ESTRUCTURA>"],"respuestaCorrecta":"<oración completa>"}]}
`

  // MÉTODO INTERNO: se hace antes de responder y no se escribe en la salida
  private bloqueMetodo = `
MÉTODO INTERNO (hazlo antes de responder; no lo escribas en la salida). La fuente es la imagen, la descripción o los ejercicios fallados que recibas.
1. Árbol de ideas: plantea 3 ideas de ejercicio que se puedan crear solo con datos de la fuente. Evalúa cada una: ¿usa datos que están en la fuente?, ¿corresponde al grado y a la dificultad pedida?, ¿tiene una respuesta única y comprobable? Escoge la mejor y resume su enfoque en "mejorRama".
2. Cadena de razonamiento: resuelve la idea escogida paso a paso. Esos pasos son los de la ESTRUCTURA.
3. Verificación: revisa cada número o dato del enunciado contra la fuente. Luego comprueba que "Paso 3 - Cálculo" y "respuestaCorrecta" den el mismo resultado. Si algo no coincide, corrígelo.
Si ninguna idea se puede crear con datos completos de la fuente (por ejemplo, la imagen no se lee o faltan datos), devuelve "ejercicios": [] y escribe el motivo en "mejorRama".
Solo debe salir el JSON final.
`

  // Tarea del DOCENTE: crea ejercicios a partir de la foto o la descripción
  private tareaDocente = this.bloqueEstructura + this.bloqueLenguaje + this.bloqueDificultad + this.bloqueContenido + this.bloqueFormato + this.bloqueMetodo + `
TAREA: Crea ejercicios NUEVOS usando SOLO la fuente: la imagen o la descripción del docente. La materia, el tema, el grado, la dificultad y la cantidad vienen en el mensaje.
`

  // Tarea del ESTUDIANTE: revisa un ejercicio resuelto por el alumno
  private tareaEstudiante = this.bloqueEstructura + this.bloqueLenguaje + this.bloqueContenido + `
TAREA: Recibirás la foto de un ejercicio resuelto por un estudiante o, si no hay foto, la descripción del ejercicio y de la respuesta del estudiante. Resuelve tú el ejercicio, indica si la respuesta del estudiante es correcta y, si hay un error, explícalo con palabras sencillas y amables. Luego crea 2 ejercicios similares.
Usa exactamente este formato:
{"ejercicioDetectado":"<enunciado>","esCorrecto":true,"errorEncontrado":"<error o vacío>","explicacion":["<frase>"],"ejerciciosSimilares":[{"enunciado":"<enunciado completo>","pasos":["<seis elementos según la ESTRUCTURA>"],"respuestaCorrecta":"<oración completa>"}]}
`

  // Tarea de CALIFICACIÓN: no usa la estructura ni la dificultad
  private tareaCalificar = `
TAREA: Recibirás varios ejercicios, cada uno con su id, su solución de referencia (puede estar vacía) y la respuesta de un estudiante. Para cada ejercicio:
1. Determina la respuesta esperada. Si no hay solución de referencia, resuelve el ejercicio tú.
2. Compara con la respuesta del estudiante. Acepta formas equivalentes (1/2, 2/4 y 0.5) y, en respuestas abiertas, sinónimos o frases con el mismo sentido. No castigues errores menores de ortografía, salvo que el ejercicio trate de ortografía.
3. Si la respuesta está vacía, es incorrecta.
4. Escribe un comentario breve y amable de máximo 2 oraciones. Si es incorrecta, indica el error sin dar toda la solución.
Devuelve un resultado por cada ejercicio, con el mismo id que recibiste. Formato exacto:
{"resultados":[{"id":0,"analisis":"<comparación en una frase>","correcta":true,"comentario":"<comentario>"}]}
`

  // Tarea de REFUERZO: ejercicios nuevos según los errores del alumno
  private tareaRefuerzo = this.bloqueEstructura + this.bloqueLenguaje + this.bloqueDificultad + this.bloqueContenido + this.bloqueFormato + this.bloqueMetodo + `
TAREA: Crea ejercicios NUEVOS de refuerzo sobre la materia y el tema indicados, distintos entre sí. Si se indica una dificultad, respétala; si no, infiérela del ejercicio de referencia y del error del estudiante. Si no hay error, conserva una dificultad similar a la del ejercicio de referencia. Si el tema indicado es un enunciado, identifica la habilidad que evalúa. Usa otros contextos y no repitas el ejercicio original.
`

  constructor(private http: HttpClient) { }

  // Hace el POST a Groq. La imagen es opcional.
  private llamar(tarea: string, texto: string, imagen?: string | null): Observable<any> {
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
    return this.llamar(this.tareaDocente, texto, imagen)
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
    return this.llamar(this.tareaEstudiante, texto, imagen)
  }

  calificarTodo(texto: string): Observable<any> {
    return this.llamar(this.tareaCalificar, texto)
  }

  generarRefuerzo(materia: string, tema: string, nivel: number | null, cantidad: number, fallados: string): Observable<any> {
    let texto = `Materia: ${materia}. Tema o ejercicio de referencia: ${tema}.`
    if (nivel !== null) {
      texto += ` Dificultad: ${nivel} de 5.`
    }
    texto += ` Genera ${cantidad} ejercicios.`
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
        const contexto = canvas.getContext('2d')
        if (contexto) {
          contexto.drawImage(img, 0, 0, canvas.width, canvas.height)
        }
        alTerminar(canvas.toDataURL('image/jpeg', 0.7))
      }
      if (lector.result) {
        img.src = lector.result.toString()
      }
    }
    lector.readAsDataURL(archivo)
  }
}