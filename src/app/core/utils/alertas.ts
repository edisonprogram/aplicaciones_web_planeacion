import Swal from 'sweetalert2';

/** Mensajes y confirmaciones con SweetAlert2. */
export async function confirmar(titulo: string, texto: string, textoBoton = 'Sí, continuar'): Promise<boolean> {
  const respuesta = await Swal.fire({
    title: titulo, text: texto, icon: 'warning', showCancelButton: true,
    confirmButtonText: textoBoton, cancelButtonText: 'Cancelar', confirmButtonColor: '#1a3a2a'
  });
  return respuesta.isConfirmed;
}

export function exito(mensaje: string): void {
  Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: mensaje, showConfirmButton: false, timer: 2200 });
}

export function error(mensaje: string): void {
  Swal.fire({ icon: 'error', title: 'No se pudo completar', text: mensaje, confirmButtonColor: '#1a3a2a' });
}

export function informar(titulo: string, texto: string): void {
  Swal.fire({ icon: 'info', title: titulo, text: texto, confirmButtonColor: '#1a3a2a' });
}
