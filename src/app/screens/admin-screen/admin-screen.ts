import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { EliminarUsuarioModal, DatosModalEliminar } from '../../modals/eliminar-usuario-modal/eliminar-usuario-modal';
import { AuthService } from '../../services/auth-service';
import { AdministradoresService } from '../../services/administradores-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AdministradorApi } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-admin-screen',
  imports: [
    ...SHARED_IMPORTS,
    PageHeader
  ],
  templateUrl: './admin-screen.html',
  styleUrl: './admin-screen.scss',
})
export class AdminScreen implements OnInit {
  private authService = inject(AuthService);
  private administradoresService = inject(AdministradoresService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'id',
    'clave_admin',
    'nombre',
    'email',
    'rfc',
    'ocupacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<AdministradorApi>([]);

  // La tabla está dentro de un @if, por eso el paginador se asigna cuando aparece en la vista
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    } else {
      this.dataSource.paginator = null;
    }
  }

  // Paginación de la tabla Bootstrap: @for no consume automáticamente
  // los registros paginados de MatTableDataSource.
  public paginaActual = 0;
  public tamanoPagina = 5;

  public get inicioPagina(): number {
    return this.paginaActual * this.tamanoPagina;
  }

  public get administradoresPaginados(): AdministradorApi[] {
    return this.dataSource.data.slice(this.inicioPagina, this.inicioPagina + this.tamanoPagina);
  }

  public cambiarPagina(event: PageEvent): void {
    this.paginaActual = event.pageIndex;
    this.tamanoPagina = event.pageSize;
  }
  
  // Se ejecuta al cargar la pantalla
  ngOnInit(): void {
    // El nombre y el rol se toman de las cookies de sesión guardadas al iniciar sesión
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    // Se obtiene la lista de administradores al cargar la pantalla
    this.obtenerAdmins();
  }

  // Obtiene la lista de administradores y la asigna a la tabla
  public obtenerAdmins(): void {
    this.cargando = true;
    this.paginaActual = 0;
    this.administradoresService.obtenerListaAdmins().pipe(
      finalize(() => this.cargando = false)
    ).subscribe({
      next: (response) => {
        this.dataSource.data = response;
        console.log('Lista de administradores:', response);
      },
      error: () => {
        this.notificationService.error(
          'No se pudo obtener la lista de administradores'
        );
      }
    });
  }

  // Redirige al formulario de registro en modo edición para el administrador seleccionado
  public goEditar(idUser: number): void {
    this.router.navigate(['registro-usuarios', 'administrador', idUser]);
  }

  // Abre el modal de confirmación; el modal es quien desactiva al administrador (PATCH)
  public delete(idAdmin: number, idUsuario: number, nombre: string): void {
    // Un administrador no puede desactivar su propia cuenta porque se quedaría sin acceso
    if (idUsuario === Number(this.authService.getUserId())) {
      this.notificationService.error('No puedes eliminar tu propia cuenta de administrador');
      return;
    }

    this.dialog.open<EliminarUsuarioModal, DatosModalEliminar, boolean>(EliminarUsuarioModal, {
      data: { id: idAdmin, rol: 'administrador', nombre },
      panelClass: 'modal-eliminar',
      width: '420px',
      maxWidth: '92vw',
      autoFocus: 'dialog',
    }).afterClosed().subscribe((eliminado) => {
      if (eliminado) {
        this.notificationService.success('Administrador eliminado correctamente');
        this.obtenerAdmins();
      }
    });
  }
}
