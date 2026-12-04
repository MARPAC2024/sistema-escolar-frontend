import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { AdministradoresService } from '../../services/administradores-service';
//Importar la interfaz de datos del administrador
import { AuthService } from '../../services/auth-service';
import { DatosAdministrador, ErroresFormulario } from '../../interfaces/usuarios.interfaces';
import { mensajeError } from '../../shared/mensaje-error';
import { soloLetras } from '../../shared/utils-formulario';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-registro-admin',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-admin.html',
  styleUrl: './registro-admin.scss',
})
export class RegistroAdmin implements OnInit {
  @Input() rol: string = '';
  // Modo edición: el formulario se llena con los datos del administrador con id "idUser"
  @Input() editar: boolean = false;
  @Input() idUser: number = 0;

  //Inyectar el servicio Location para poder regresar a la página anterior
  private location = inject(Location);
  //Inyectar el servicio de administradores para poder registrar y actualizar los datos del administrador
  private administradoresService = inject(AdministradoresService);
  private authService = inject(AuthService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);


  //Declarar las variables para el formulario de registro
  public admin: DatosAdministrador = this.administradoresService.esquemaAdmin();
  public errors: ErroresFormulario = {};
  // Evita envíos duplicados y deshabilita el formulario mientras se cargan los datos
  public enviando: boolean = false;
  public cargando: boolean = false;

  //Variables para el campo de contraseña
  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  public soloLetras = soloLetras;

  ngOnInit(): void {
    //Si el rol es administrador, se inicializa el objeto admin con los datos del usuario
    this.admin.rol = this.rol || 'administrador';
    console.log('Datos del administrador:', this.admin);
    
    if (this.editar) {
      this.cargarAdmin();
    }
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    this.inputType_1 = this.hide_1 ? 'password' : 'text';
    this.hide_1 = !this.hide_1;
  }

  public showPwdConfirmar(): void {
    this.inputType_2 = this.hide_2 ? 'password' : 'text';
    this.hide_2 = !this.hide_2;
  }


  // Lógica para validar si el usuario administrador trae datos o no en los campos del formulario
  public registrar(): void {
    // Lógica para validar si el usuario administrador trae datos o no en los campos del formulario
    this.errors = this.administradoresService.validarAdmin(this.admin, false);

    console.log('Errores de validación:', this.errors);

    // Si hay errores de validación, no se procede con el registro o actualización
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    //Asegurar que el rol se envíe al backend
    this.admin.rol = this.rol || 'administrador';

    //Lógica para registrar o actualizar los datos del administrador
    this.enviando = true;
    this.administradoresService.registrarAdmin(this.admin).subscribe({
      next: (response) => {
        //Dentro del response se puede obtener el mensaje de éxito o error del backend, así como los datos del administrador registrado
        this.enviando = false;
        console.log('Respuesta del backend:', response);
        this.notificationService.success('Administrador registrado correctamente');
        this.regresar();
      },
      error: (error) => {
      	console.error('Error al registrar el administrador:', error);
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al registrar el administrador'));
      }
    });
  }

  public actualizar(): void {
    this.errors = this.administradoresService.validarAdmin(this.admin, true);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    this.enviando = true;
    this.administradoresService.actualizarAdmin(this.admin).subscribe({
      next: () => {
        this.enviando = false;
        // Si el administrador editó su propio perfil, se refresca el nombre mostrado en la sesión
        if (this.admin.email === this.authService.getUserEmail()) {
          this.authService.actualizarNombreSesion(this.admin.first_name, this.admin.last_name);
        }
        this.notificationService.success('Administrador actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al actualizar el administrador'));
      }
    });
  }

  // Obtiene los datos del administrador por su id y los muestra en el formulario
  private cargarAdmin(): void {
    this.cargando = true;
    this.administradoresService.obtenerAdminPorID(this.idUser).subscribe({
      next: (response) => {
        this.admin = this.administradoresService.adminAFormulario(response);
        this.cargando = false;
      },
      error: (error) => {
        this.cargando = false;
        this.notificationService.error(mensajeError(error, 'No se pudieron obtener los datos del administrador'));
        this.regresar();
      }
    });
  }
}
