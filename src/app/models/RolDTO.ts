export class RolDTO {
    id: number = 0
    rol: string = ''
    idUser: number = 0
    descripcionRol: string = ''
    fechaCreacionRol: string | null = null
    actualizadoEnRol: string | null = null
    idCreadoPor: number | null = null
    idActualizadoPor: number | null = null
}
