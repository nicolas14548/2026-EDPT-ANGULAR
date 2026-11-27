import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Loginservice } from '../../../services/loginservice';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { RolDTO } from '../../../models/RolDTO';
import { Rolservice } from '../../../services/rolservice';
import { Usuarioservice } from '../../../services/usuarioservice';
import { UsuarioDTO } from '../../../models/UsuarioDTO';

@Component({
  selector: 'app-rlistcomponent',
  imports: [MatTableModule, MatIconModule, MatButtonModule, RouterLink],
  templateUrl: './rlistcomponent.html',
  styleUrl: './rlistcomponent.css',
})
export class Rlistcomponent implements OnInit {

  esAdmin = inject(Loginservice).hasAnyRole(['ADMIN'])
  displayedColumns: string[] = ['C1', 'C2', 'C3', 'C6', 'C4', 'C5']
  dataSource: RolDTO[] = []
  paginaActual = 1
  tamanoPagina = 10
  usuarios: UsuarioDTO[] = []
  mensaje: string = ''

  constructor(private cS: Rolservice,
    private uS: Usuarioservice,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.uS.getUsuario().subscribe({
      next: data => {
        this.usuarios = data
        this.cdr.detectChanges()
      }, error: err => console.log(err)
    })
    this.obtener()
  }

  nombreUsuario(idUser: number): string {
    const u = this.usuarios.find(x => x.id === idUser)
    return u ? `${u.nombre} ${u.apellido} (${u.email})` : String(idUser)
  }

  obtener(): void {
    this.cS.getRol().subscribe({
      next: data => {
        this.dataSource = data
        this.paginaActual = Math.min(this.paginaActual, this.totalPaginas)
        this.cdr.detectChanges()
      }, error: err => {
        console.log(err)
        this.mensaje = err?.error?.message ?? 'Error al cargar los datos'
        this.cdr.detectChanges()
      }
    })
  }

  get datosPaginados(): RolDTO[] {
    const inicio = (this.paginaActual - 1) * this.tamanoPagina
    return this.dataSource.slice(inicio, inicio + this.tamanoPagina)
  }

  get totalPaginas(): number {
    return Math.max(1, Math.ceil(this.dataSource.length / this.tamanoPagina))
  }

  get desde(): number {
    return this.dataSource.length === 0 ? 0 : (this.paginaActual - 1) * this.tamanoPagina + 1
  }

  get hasta(): number {
    return Math.min(this.paginaActual * this.tamanoPagina, this.dataSource.length)
  }

  cambiarTamanoPagina(event: Event): void {
    this.tamanoPagina = Number((event.target as HTMLSelectElement).value)
    this.paginaActual = 1
  }

  paginaAnterior(): void {
    if (this.paginaActual > 1) this.paginaActual--
  }

  paginaSiguiente(): void {
    if (this.paginaActual < this.totalPaginas) this.paginaActual++
  }

  eliminar(id: number): void {
    this.cS.deleteRol(id).subscribe({
      next: () => {
        this.mensaje = 'Rol eliminado correctamente'
        this.obtener()
        this.cdr.detectChanges()
      }, error: err => {
        console.log(err)
        this.mensaje = err?.error?.message ?? 'Error al eliminar'
        this.cdr.detectChanges()
      }
    })
  }
}
