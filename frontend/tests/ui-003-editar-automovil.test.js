// @vitest-environment jsdom

import '@angular/compiler';
import { ɵresolveComponentResources as resolveComponentResources } from '@angular/core';
import { getTestBed, TestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { of } from 'rxjs';
import template from '../src/app/gestion-automoviles/gestion-automoviles.html?raw';
import styles from '../src/app/gestion-automoviles/gestion-automoviles.css?raw';
import { GestionAutomoviles } from '../src/app/gestion-automoviles/gestion-automoviles';
import { AutomovilServicio } from '../src/app/servicio/automovil-servicio';

if (!getTestBed().platform) {
  TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
}

beforeAll(async () => {
  await resolveComponentResources(async (url) => {
    if (url.endsWith('gestion-automoviles.html')) return template;
    if (url.endsWith('gestion-automoviles.css')) return styles;
    throw new Error(`Unexpected Angular component resource: ${url}`);
  });
});

describe('UI-003: Editar automóvil', () => {
  let fixture;
  let servicio;
  let alerta;
  const automoviles = [{ numeroAutomovil: 4227, cantidadPuestos: 8 }];

  beforeEach(async () => {
    servicio = {
      listarAutomoviles: vi.fn(() => of(automoviles)),
      crearAutomovil: vi.fn(() => of({})),
      editarAutomovil: vi.fn(() => of({})),
      eliminarAutomovil: vi.fn(() => of({})),
      buscarAutomovil: vi.fn(() => of({})),
    };
    await TestBed.configureTestingModule({
      imports: [GestionAutomoviles],
      providers: [{ provide: AutomovilServicio, useValue: servicio }],
    }).compileComponents();
    fixture = TestBed.createComponent(GestionAutomoviles);
    fixture.detectChanges();
    await fixture.whenStable();
    alerta = vi.spyOn(window, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  const abrirEdicion = async () => {
    const fila = [...fixture.nativeElement.querySelectorAll('.auto-table tbody tr')]
      .find((elemento) => elemento.textContent.includes('#4227'));
    fila.querySelector('.btn-action.edit').click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  const establecerPuestos = (value) => {
    const input = fixture.nativeElement.querySelectorAll('.modal-body input')[1];
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };

  it('UI-003 (1): abre el modal de edición con el número bloqueado', async () => {
    await abrirEdicion();
    const numero = fixture.nativeElement.querySelectorAll('.modal-body input')[0];
    expect(numero.disabled).toBe(true);
    expect(numero.value).toBe('4227');
  });

  it.each(['2.5', '@', '-3', '51', '', '0'])(
    'UI-003: rechaza la edición con %j puestos',
    async (puestos) => {
      await abrirEdicion();
      establecerPuestos(puestos);
      fixture.nativeElement.querySelector('.btn-guardar').click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(servicio.editarAutomovil).not.toHaveBeenCalled();
      expect(alerta).toHaveBeenCalled();
      expect(alerta).not.toHaveBeenCalledWith(expect.stringContaining('exitosamente'));
    },
  );

  it('UI-003 (7): cancela la edición sin modificar el automóvil', async () => {
    await abrirEdicion();
    establecerPuestos('10');
    fixture.nativeElement.querySelector('.btn-cancelar').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.modal-box')).toBeNull();
    expect(fixture.nativeElement.querySelector('.auto-table tbody').textContent).toContain('8 Puestos');
    expect(servicio.editarAutomovil).not.toHaveBeenCalled();
  });

  it('UI-003 (8): edita el automóvil #4227 a 7 puestos', async () => {
    servicio.listarAutomoviles.mockReturnValueOnce(
      of([{ numeroAutomovil: 4227, cantidadPuestos: 7 }]),
    );
    await abrirEdicion();
    establecerPuestos('7');
    fixture.nativeElement.querySelector('.btn-guardar').click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(servicio.editarAutomovil).toHaveBeenCalledTimes(1);
    expect(alerta).toHaveBeenCalledWith('¡Automóvil editado exitosamente!');
    expect(fixture.nativeElement.querySelector('.auto-table tbody').textContent).toContain('7 Puestos');
  });
});
