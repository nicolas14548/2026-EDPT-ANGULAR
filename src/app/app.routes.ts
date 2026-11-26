import { Routes } from '@angular/router';
import { Homecomponent } from './components/homecomponent/homecomponent';
import { Rolcomponent } from './components/rolcomponent/rolcomponent';
import { Rlistcomponent } from './components/rolcomponent/rlistcomponent/rlistcomponent';
import { Rinsertcomponent } from './components/rolcomponent/rinsertcomponent/rinsertcomponent';
import { Rupdatecomponent } from './components/rolcomponent/rupdatecomponent/rupdatecomponent';
import { Usuariocomponent } from './components/usuariocomponent/usuariocomponent';
import { Ulistcomponent } from './components/usuariocomponent/ulistcomponent/ulistcomponent';
import { Uinsertcomponent } from './components/usuariocomponent/uinsertcomponent/uinsertcomponent';
import { Uupdatecomponent } from './components/usuariocomponent/uupdatecomponent/uupdatecomponent';
import { Ejerciciocomponent } from './components/ejerciciocomponent/ejerciciocomponent';
import { Ejlistcomponent } from './components/ejerciciocomponent/ejlistcomponent/ejlistcomponent';
import { Ejinsertcomponent } from './components/ejerciciocomponent/ejinsertcomponent/ejinsertcomponent';
import { Ejbuscarcomponent } from './components/ejerciciocomponent/ejbuscarcomponent/ejbuscarcomponent';
import { Ejupdatecomponent } from './components/ejerciciocomponent/ejupdatecomponent/ejupdatecomponent';
import { Evaluacioncomponent } from './components/evaluacioncomponent/evaluacioncomponent';
import { Evlistcomponent } from './components/evaluacioncomponent/evlistcomponent/evlistcomponent';
import { Evinsertcomponent } from './components/evaluacioncomponent/evinsertcomponent/evinsertcomponent';
import { Evupdatecomponent } from './components/evaluacioncomponent/evupdatecomponent/evupdatecomponent';
import { Logincomponent } from './components/logincomponent/logincomponent';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { Accesodenegadocomponent } from './components/accesodenegadocomponent/accesodenegadocomponent';
import { Evbuscarcomponent } from './components/evaluacioncomponent/evbuscarcomponent/evbuscarcomponent';
import { Ejiacomponent } from './components/ejerciciocomponent/ejiacomponent/ejiacomponent';
import { Ejrevisarcomponent } from './components/ejerciciocomponent/ejrevisarcomponent/ejrevisarcomponent';
import { Ucantidadcomponent } from './components/usuariocomponent/ucantidadcomponent/ucantidadcomponent';
import { Evresolvercomponent } from './components/evaluacioncomponent/evresolvercomponent/evresolvercomponent';
import { Reportcomponent } from './components/reportcomponent/reportcomponent';
import { Report01component } from './components/reportcomponent/report01component/report01component';
import { Report02component } from './components/reportcomponent/report02component/report02component';
import { Report03component } from './components/reportcomponent/report03component/report03component';
import { Evdashboardcomponent } from './components/evaluacioncomponent/evdashboardcomponent/evdashboardcomponent';

export const routes: Routes = [
  {
    path: 'login',
    component: Logincomponent,
  },

  {
    path: '',
    redirectTo: 'inicio',
    pathMatch: 'full',
  },

  {
    path: 'inicio',
    component: Homecomponent,
  },

  {
    path: 'dashboard',
    component: Evdashboardcomponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DOCENTE', 'APODERADO'] },
  },

  {
    path: 'reportes',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'DOCENTE'] },
    component: Reportcomponent,
    children: [
      {
        path: '',
        redirectTo: 'reporte01',
        pathMatch: 'full',
      },
      {
        path: 'reporte01',
        component: Report01component,
      },
      {
        path: 'reporte02',
        component: Report02component,
      },
      {
        path: 'reporte03',
        component: Report03component,
      },
    ],
  },

  {
    path: 'acceso-denegado',
    component: Accesodenegadocomponent,
  },

  {
    path: 'rol',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
    component: Rolcomponent,
    children: [
      {
        path: '',
        redirectTo: 'listar',
        pathMatch: 'full',
      }, {
        path: 'editar/:id',
        component: Rupdatecomponent,
      },
      {
        path: 'listar',
        component: Rlistcomponent,
      },
      {
        path: 'insertar',
        component: Rinsertcomponent,
      },
    ],
  },

  {
    path: 'usuario',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
    component: Usuariocomponent,
    children: [
      {
        path: 'cantidades',
        component: Ucantidadcomponent,
      },
      {
        path: '',
        redirectTo: 'listar',
        pathMatch: 'full',
      }, {
        path: 'editar/:id',
        component: Uupdatecomponent,
      },
      {
        path: 'listar',
        component: Ulistcomponent,
      },
      {
        path: 'insertar',
        component: Uinsertcomponent,
      },
    ],
  },

  {
    path: 'ejercicio',
    canActivate: [authGuard],
    component: Ejerciciocomponent,
    children: [
      {
        path: '',
        redirectTo: 'listar',
        pathMatch: 'full',
      }, {
        path: 'editar/:id',
        component: Ejupdatecomponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCENTE'] },
      },
      {
        path: 'listar',
        component: Ejlistcomponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCENTE'] },
      },
      {
        path: 'insertar',
        component: Ejinsertcomponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCENTE'] },
      },
      {
        path: 'buscar',
        component: Ejbuscarcomponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCENTE', 'ESTUDIANTE'] },
      },
            {
        path: 'generar-ia',
        component: Ejiacomponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCENTE'] },
      },
      {
        path: 'revisar',
        component: Ejrevisarcomponent,
        canActivate: [roleGuard],
        data: { roles: ['ESTUDIANTE', 'ADMIN'] },
      },
    ],
  },

  {
    path: 'evaluacion',
    canActivate: [authGuard],
    component: Evaluacioncomponent,
    children: [
      {
        path: '',
        redirectTo: 'listar',
        pathMatch: 'full',
      }, {
        path: 'editar/:id',
        component: Evupdatecomponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCENTE'] },
      },
      {
        path: 'buscar',
        component: Evbuscarcomponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCENTE', 'ESTUDIANTE'] },
      },
      {
        path: 'resolver',
        component: Evresolvercomponent,
        canActivate: [roleGuard],
        data: { roles: ['ESTUDIANTE', 'ADMIN'] },
      },
      {
        path: 'listar',
        component: Evlistcomponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCENTE'] },
      },
      {
        path: 'insertar',
        component: Evinsertcomponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'DOCENTE'] },
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
