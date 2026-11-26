import { Component, inject } from '@angular/core';
import { Menucomponent } from '../../menucomponent/menucomponent';
import { Loginservice } from '../../../services/loginservice';
import { Evdashdocentecomponent } from '../evdashdocentecomponent/evdashdocentecomponent';
import { Evdashapoderadocomponent } from '../evdashapoderadocomponent/evdashapoderadocomponent';

@Component({
  selector: 'app-evdashboardcomponent',
  imports: [
    Menucomponent,
    Evdashdocentecomponent,
    Evdashapoderadocomponent
  ],
  templateUrl: './evdashboardcomponent.html',
  styleUrl: './evdashboardcomponent.css',
})
export class Evdashboardcomponent {
  esApoderado = inject(Loginservice).hasAnyRole(['APODERADO'])
}
