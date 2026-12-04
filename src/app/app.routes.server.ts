import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    // La edición de usuarios utiliza parámetros dinámicos de rol e ID.
    // Se renderiza en el cliente para consultar los datos del usuario seleccionado.
    path: 'registro-usuarios/:rol/:id',
    renderMode: RenderMode.Client
  },
  {
    // Las demás rutas conservan el prerenderizado original.
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
