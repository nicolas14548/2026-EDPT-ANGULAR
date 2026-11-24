import { EjercicioIADTO } from './EjercicioIADTO';

export class RevisionIADTO {
    ejercicioDetectado: string = ''
    esCorrecto: boolean = false
    errorEncontrado: string = ''
    explicacion: string[] = []
    ejerciciosSimilares: EjercicioIADTO[] = []
}