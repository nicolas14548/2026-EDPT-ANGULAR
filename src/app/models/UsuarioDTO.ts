export class UsuarioDTO {
    id: number = 0
    nombre: string = ''
    apellido: string = ''
    email: string = ''
    rol: string | null = null
    idApoderado: number | null = null
    idDocente: number | null = null
    grado: number | null = null
    seccion: string | null = null
    enabled: boolean = true
    fechaRegistro: string | null = null
    updatedAt: string | null = null
    idCreadoPor: number | null = null
    idActualizadoPor: number | null = null
}
