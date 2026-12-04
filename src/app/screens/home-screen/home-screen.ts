import { Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { AdministradoresService } from '../../services/administradores-service';
import { MaestrosService } from '../../services/maestros-service';
import { AlumnosService } from '../../services/alumnos-service';

// Acceso rápido que se muestra como tarjeta en el Home
interface Acceso {
  titulo: string;
  descripcion: string;
  icono: string;
  ruta: string;
  cantidad?: number | null;
  cargando?: boolean;
}

@Component({
  selector: 'app-home-screen',
  imports: [
    ...SHARED_IMPORTS,
    PageHeader
  ],
  templateUrl: './home-screen.html',
  styleUrl: './home-screen.scss',
})
export class HomeScreen implements OnInit {

  private authService = inject(AuthService);
  private administradoresService = inject(AdministradoresService);
  private maestrosService = inject(MaestrosService);
  private alumnosService = inject(AlumnosService);

  public name_user: string = '';
  public rol: string = '';
  public accesos: Acceso[] = [];

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();

    this.accesos = this.obtenerAccesos();

    // Obtener los contadores de usuarios
    this.cargarContadores();
  }

  // Cada tarjeta se muestra con las mismas reglas de rol que usa el sidebar
  private obtenerAccesos(): Acceso[] {

    const accesos: Acceso[] = [];

    if (this.authService.canSeeRegisterItem()) {
      accesos.push({
        titulo: 'Registro',
        descripcion: 'Da de alta administradores, maestros y alumnos.',
        icono: 'person_add',
        ruta: '/registro-usuarios'
      });
    }

    if (this.authService.canSeeAdminItems()) {
      accesos.push({
        titulo: 'Administradores',
        descripcion: 'Consulta la lista de administradores registrados.',
        icono: 'admin_panel_settings',
        ruta: '/administrador',
        cantidad: null,
        cargando: true
      });
    }

    if (this.authService.canSeeTeacherItems()) {
      accesos.push({
        titulo: 'Maestros',
        descripcion: 'Consulta la lista de maestros registrados.',
        icono: 'people',
        ruta: '/maestros',
        cantidad: null,
        cargando: true
      });
    }

    if (this.authService.canSeeStudentItems()) {
      accesos.push({
        titulo: 'Alumnos',
        descripcion: 'Consulta la lista de alumnos registrados.',
        icono: 'school',
        ruta: '/alumnos',
        cantidad: null,
        cargando: true
      });
    }

    if (this.authService.canSeeGraphsItem()) {
      accesos.push({
        titulo: 'Gráficas',
        descripcion: 'Consulta las estadísticas de usuarios, materias y edades.',
        icono: 'bar_chart',
        ruta: '/graficas'
      });
    }

    return accesos;
  }

  // Obtiene los contadores mediante las APIs existentes
  private cargarContadores(): void {

    const admin = this.accesos.find(
      acceso => acceso.ruta === '/administrador'
    );

    if (admin) {
      this.administradoresService.obtenerListaAdmins().subscribe({
        next: (response) => {
          admin.cantidad = response.length;
          admin.cargando = false;
        },
        error: () => {
          admin.cantidad = null;
          admin.cargando = false;
        }
      });
    }

    const maestro = this.accesos.find(
      acceso => acceso.ruta === '/maestros'
    );

    if (maestro) {
      this.maestrosService.obtenerListaMaestros().subscribe({
        next: (response) => {
          maestro.cantidad = response.length;
          maestro.cargando = false;
        },
        error: () => {
          maestro.cantidad = null;
          maestro.cargando = false;
        }
      });
    }

    const alumno = this.accesos.find(
      acceso => acceso.ruta === '/alumnos'
    );

    if (alumno) {
      this.alumnosService.obtenerListaAlumnos().subscribe({
        next: (response) => {
          alumno.cantidad = response.length;
          alumno.cargando = false;
        },
        error: () => {
          alumno.cantidad = null;
          alumno.cargando = false;
        }
      });
    }
  }
}
