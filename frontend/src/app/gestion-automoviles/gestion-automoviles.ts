import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AutomovilEntidad } from '../entidades/automovil-entidad';
import { AutomovilServicio } from '../servicio/automovil-servicio';

@Component({
  selector: 'app-gestion-automoviles',
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-automoviles.html',
  styleUrl: './gestion-automoviles.css',
})
export class GestionAutomoviles implements OnInit {

  private automovilServicio = inject(AutomovilServicio);

  automoviles = signal<AutomovilEntidad[]>([]);
  automovilesFiltrados = signal<AutomovilEntidad[]>([]);
  busqueda: string = '';

  // Modal agregar/editar
  mostrarModal = signal(false);
  modoEdicion = signal(false);
  automovilForm: AutomovilEntidad = { numeroAutomovil: null!, cantidadPuestos: null! };

  ngOnInit(){
    this.cargarAutomoviles();
  }

  onBusquedaChange(valor: string): void {
  if (!valor.trim()) {
    this.automovilesFiltrados.set(this.automoviles());
  }
}
  cargarAutomoviles(){
    this.automovilServicio.listarAutomoviles().subscribe({
      next: (lista) => {
        this.automoviles.set(lista);
        this.automovilesFiltrados.set(lista);
      },
      error: () => console.error('Error al cargar automóviles')
    });
  }

  buscarAutomovil(){
    const termino = this.busqueda.trim();
    if (!termino) {
      this.automovilesFiltrados.set(this.automoviles());
      return;
    }
    if (this.numeroAutomovilValido(termino) === null) {
      alert('Ingrese un número de automóvil válido (entero positivo).');
      return;
    }
    const filtrados = this.automoviles().filter(a =>
      a.numeroAutomovil.toString().includes(termino)
    );
    this.automovilesFiltrados.set(filtrados);
  }

  private numeroAutomovilValido(valor: unknown): number | null {
    const termino = typeof valor === 'string'
      ? valor.trim()
      : typeof valor === 'number'
        ? String(valor)
        : '';
    if (!/^\d+$/.test(termino)) return null;

    const numero = Number(termino);
    return Number.isSafeInteger(numero) && numero > 0 && numero <= 2147483647
      ? numero
      : null;
  }

  abrirModalAgregar(){
    this.automovilForm = { numeroAutomovil: null!, cantidadPuestos: null! };
    this.modoEdicion.set(false);
    this.mostrarModal.set(true);
  }

  abrirModalEditar(automovil: AutomovilEntidad){
    this.automovilForm = { ...automovil };
    this.modoEdicion.set(true);
    this.mostrarModal.set(true);
  }

  cerrarModal(){
    this.mostrarModal.set(false);
  }

  guardarAutomovil(){
    const esEdicion = this.modoEdicion();
    if (!esEdicion) {
      const numeroAutomovil = this.numeroAutomovilValido(this.automovilForm.numeroAutomovil);
      if (numeroAutomovil === null) {
        alert('El número de automóvil debe ser un entero positivo válido.');
        return;
      }
      if (this.automoviles().some(auto => auto.numeroAutomovil === numeroAutomovil)) {
        alert(`Ya existe un automóvil con el número #${numeroAutomovil}.`);
        return;
      }
      this.automovilForm.numeroAutomovil = numeroAutomovil;
    }

    const cantidadPuestos = this.automovilForm.cantidadPuestos;
    if (!Number.isInteger(cantidadPuestos) || cantidadPuestos < 1 || cantidadPuestos > 50) {
      alert('La cantidad de puestos debe ser un número entero entre 1 y 50.');
      return;
    }

    if (esEdicion) {
      this.automovilServicio.editarAutomovil(this.automovilForm.numeroAutomovil, this.automovilForm).subscribe({
        next: () => {
          this.cargarAutomoviles();
          this.cerrarModal();
          alert('¡Automóvil editado exitosamente!');
        },
        error: () => alert('Error al editar el automóvil.')
      });
    } else {
      this.automovilServicio.crearAutomovil(this.automovilForm).subscribe({
        next: () => {
          this.cargarAutomoviles();
          this.cerrarModal();
          alert('¡Automóvil creado exitosamente!');
        },
        error: () => alert('Error al crear el automóvil.')
      });
    }
  }

eliminarAutomovil(numeroAutomovil: number){
  if (!confirm(`¿Eliminar el automóvil #${numeroAutomovil}?`)) return;
  this.automovilServicio.eliminarAutomovil(numeroAutomovil).subscribe({
        next: () => {
      this.cargarAutomoviles();
      alert('Automóvil eliminado correctamente');
    },
    error: (err) => {
      if (err.status === 409) {
        alert('El automóvil tiene viajes programados y no puede eliminarse.');
      } else {
        alert('Error al eliminar el automóvil.');
      }
    }
  });
}

}
