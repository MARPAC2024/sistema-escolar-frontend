import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { EliminarUsuarioModal, DatosModalEliminar } from '../../modals/eliminar-usuario-modal/eliminar-usuario-modal';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AlumnoApi } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-alumnos-screen',
  imports: [
    ...SHARED_IMPORTS,
    PageHeader
  ],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})
export class AlumnosScreen implements OnInit {
  private authService = inject(AuthService);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'id',
    'matricula',
    'nombre',
    'apellidos',
    'email',
    'fecha_nacimiento',
    'curp',
    'rfc',
    'edad',
    'telefono',
    'ocupacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<AlumnoApi>([]);

  // La tabla está dentro de un @if, por eso el paginador se asigna cuando aparece en la vista
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  // Se vincula el ordenamiento cuando aparece la tabla
  @ViewChild(MatSort) set sort(sort: MatSort | undefined) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  // Se ejecuta al cargar la pantalla
  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();

    // Configuración del ordenamiento
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'id':
          return item.id;

        case 'matricula':
          return item.matricula;

        case 'nombre':
          return item.user.first_name.toLowerCase();

        case 'apellidos':
          return item.user.last_name.toLowerCase();

        default:
          return '';
      }
    };

    // Configuración del filtro de búsqueda por nombre y apellidos
    this.dataSource.filterPredicate = (data, filter) => {
      const nombreCompleto =
        `${data.user.first_name} ${data.user.last_name}`;

      return nombreCompleto.toLowerCase().includes(filter);
    };

    this.obtenerAlumnos();
  }

  // Aplica el filtro escrito por el usuario
  public aplicarFiltro(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;

    this.dataSource.filter = valor.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  // Obtiene los alumnos mediante una petición GET
  public obtenerAlumnos(): void {
    this.cargando = true;
    this.alumnosService.obtenerListaAlumnos().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de alumnos');
      }
    });
  }

  // idAlumno identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  public goEditar(idAlumno: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    if (this.rol === 'administrador' || (this.rol === 'alumno' && userId === idUsuario)) {
      // Abre el formulario en modo edición para el alumno seleccionado
      this.router.navigate(['registro-usuarios', 'alumno', idAlumno]);
    } else {
      this.notificationService.error('No tienes permisos para editar este alumno');
    }
  }

  public delete(idAlumno: number, idUsuario: number, nombre: string): void {
    const propio = idUsuario === Number(this.authService.getUserId());
    if (this.rol !== 'administrador' && !(this.rol === 'alumno' && propio)) {
      this.notificationService.error('No tienes permisos para eliminar este alumno');
      return;
    }
    this.dialog.open<EliminarUsuarioModal, DatosModalEliminar, boolean>(EliminarUsuarioModal, {
      data: { id: idAlumno, rol: 'alumno', nombre }, panelClass: 'modal-eliminar',
      width: '420px', maxWidth: '92vw', autoFocus: 'dialog',
    }).afterClosed().subscribe((eliminado) => {
      if (!eliminado) return;
      if (propio) {
        this.authService.destroyUser();
        this.notificationService.success('Tu cuenta fue eliminada correctamente');
        this.router.navigate(['/login']);
      } else {
        this.notificationService.success('Alumno eliminado correctamente');
        this.obtenerAlumnos();
      }
    });
  }
}
