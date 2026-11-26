import { ChangeDetectorRef, Component } from '@angular/core';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { EjercicioDTO } from '../../../models/EjercicioDTO';
import { Ejercicioservice } from '../../../services/ejercicioservice';

@Component({
  selector: 'app-ejbuscarcomponent',
  imports: [
    MatSelectModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    CommonModule
  ],
  templateUrl: './ejbuscarcomponent.html',
  styleUrl: './ejbuscarcomponent.css',
})
export class Ejbuscarcomponent {
  dataSource: EjercicioDTO[] = [];
  displayedColumns: string[] = ['c1', 'c2', 'c3', 'c4', 'c5'];
  materiaSeleccionada: string = '';
  materias: any[] = [
    { value: 'Matemática', viewValue: 'Matemática' },
    { value: 'Comunicación', viewValue: 'Comunicación' },
    { value: 'Inglés', viewValue: 'Inglés' },
    { value: 'Personal Social', viewValue: 'Personal Social' },
    { value: 'Ciencia y Tecnología', viewValue: 'Ciencia y Tecnología' },
    { value: 'Arte y Cultura', viewValue: 'Arte y Cultura' },
    { value: 'Educación Física', viewValue: 'Educación Física' },
    { value: 'Educación Religiosa', viewValue: 'Educación Religiosa' },
    { value: 'Ciencias Sociales', viewValue: 'Ciencias Sociales' },
    { value: 'Desarrollo Personal, Ciudadanía y Cívica', viewValue: 'Desarrollo Personal, Ciudadanía y Cívica' },
    { value: 'Educación para el Trabajo', viewValue: 'Educación para el Trabajo' },
  ];
  mensaje: string = '';

  constructor(
    private eS: Ejercicioservice,
    private cdr: ChangeDetectorRef
  ) { }

  buscarPorMateria(): void {
    if (!this.materiaSeleccionada) {
      this.dataSource = [];
      this.mensaje = 'Seleccione una materia';
      return;
    }
    this.mensaje = 'Buscando...';
    this.dataSource = [];
    this.eS.getPorMateria(this.materiaSeleccionada).subscribe({
      next: (data) => {
        this.dataSource = [...data];
        this.mensaje = data.length === 0
          ? 'No se encontraron registros!!'
          : '';
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al buscar!!', error);
        this.dataSource = [];
        this.mensaje = 'Error al realizar la búsqueda';
        this.cdr.detectChanges();
      }
    });
  }
}
