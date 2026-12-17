// @vitest-environment jsdom

import '@angular/compiler';
import { ɵresolveComponentResources as resolveComponentResources } from '@angular/core';
import { ComponentFixture, getTestBed, TestBed } from '@angular/core/testing';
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

describe('UI-001: Agregar nuevo automóvil', () => {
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

  const abrirModal = () => {
    fixture.nativeElement.querySelector('.btn-agregar').click();
    fixture.detectChanges();
  };

  const establecerValor = (input, value) => {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };

  it('UI-001 (1): abre el modal de agregar automóvil', () => {
    abrirModal();
    expect(fixture.nativeElement.querySelector('.modal-box')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.modal-header h5').textContent).toContain('Agregar Nuevo Automóvil');
  });

  it.each(['abc', '@', '-4', '', ' '])(
    'UI-001: rechaza el número de automóvil %j',
    async (numero) => {
      abrirModal();
      const inputs = fixture.nativeElement.querySelectorAll('.modal-body input');
      establecerValor(inputs[0], numero);
      establecerValor(inputs[1], '6');
      fixture.nativeElement.querySelector('.btn-guardar').click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(servicio.crearAutomovil).not.toHaveBeenCalled();
      expect(alerta).toHaveBeenCalled();
      expect(alerta).not.toHaveBeenCalledWith(expect.stringContaining('exitosamente'));
    },
  );

  it.each(['2.5', '@', '-4', '51', '', '0'])(
    'UI-001: rechaza la cantidad de puestos %j',
    async (puestos) => {
      abrirModal();
      const inputs = fixture.nativeElement.querySelectorAll('.modal-body input');
      establecerValor(inputs[0], '5010');
      establecerValor(inputs[1], puestos);
      fixture.nativeElement.querySelector('.btn-guardar').click();
      fixture.detectChanges();
      await fixture.whenStable();

      expect(servicio.crearAutomovil).not.toHaveBeenCalled();
      expect(alerta).toHaveBeenCalled();
      expect(alerta).not.toHaveBeenCalledWith(expect.stringContaining('exitosamente'));
    },
  );

  it('UI-001 (12): rechaza un número de automóvil duplicado (#4227)', async () => {
    abrirModal();
    const inputs = fixture.nativeElement.querySelectorAll('.modal-body input');
    establecerValor(inputs[0], '4227');
    establecerValor(inputs[1], '8');
    fixture.nativeElement.querySelector('.btn-guardar').click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(servicio.crearAutomovil).not.toHaveBeenCalled();
    expect(alerta).toHaveBeenCalled();
    expect(alerta).not.toHaveBeenCalledWith(expect.stringContaining('exitosamente'));
  });

  it('UI-001 (13): cancela la creación sin guardar el automóvil', () => {
    abrirModal();
    const inputs = fixture.nativeElement.querySelectorAll('.modal-body input');
    establecerValor(inputs[0], '9999');
    establecerValor(inputs[1], '5');
    fixture.nativeElement.querySelector('.btn-cancelar').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.modal-box')).toBeNull();
    expect(fixture.nativeElement.querySelector('.auto-table tbody').textContent).not.toContain('#9999');
    expect(servicio.crearAutomovil).not.toHaveBeenCalled();
  });

  it('UI-001 (14): crea el automóvil #5010 con 6 puestos', async () => {
    servicio.listarAutomoviles.mockReturnValueOnce(
      of([...automoviles, { numeroAutomovil: 5010, cantidadPuestos: 6 }]),
    );
    abrirModal();
    const inputs = fixture.nativeElement.querySelectorAll('.modal-body input');
    establecerValor(inputs[0], '5010');
    establecerValor(inputs[1], '6');
    fixture.nativeElement.querySelector('.btn-guardar').click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(servicio.crearAutomovil).toHaveBeenCalledTimes(1);
    expect(alerta).toHaveBeenCalledWith('¡Automóvil creado exitosamente!');
    expect(fixture.nativeElement.querySelector('.auto-table tbody').textContent).toContain('#5010');
  });
});
