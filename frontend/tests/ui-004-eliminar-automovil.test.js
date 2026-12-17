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

describe('UI-004: Eliminar automóvil', () => {
  let fixture;
  let servicio;
  let alerta;
  let confirmar;
  const automoviles = [{ numeroAutomovil: 5010, cantidadPuestos: 6 }];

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
    confirmar = vi.spyOn(window, 'confirm');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  const eliminar5010 = () => {
    const fila = [...fixture.nativeElement.querySelectorAll('.auto-table tbody tr')]
      .find((elemento) => elemento.textContent.includes('#5010'));
    fila.querySelector('.btn-action.delete').click();
    fixture.detectChanges();
  };

  it('UI-004 (1): conserva el automóvil #5010 al cancelar la eliminación', () => {
    confirmar.mockReturnValue(false);
    eliminar5010();

    expect(confirmar).toHaveBeenCalledWith('¿Eliminar el automóvil #5010?');
    expect(servicio.eliminarAutomovil).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.auto-table tbody').textContent).toContain('#5010');
  });

  it('UI-004 (2): elimina el automóvil #5010 al confirmar', async () => {
    confirmar.mockReturnValue(true);
    servicio.listarAutomoviles.mockReturnValueOnce(of([]));
    eliminar5010();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(servicio.eliminarAutomovil).toHaveBeenCalledWith(5010);
    expect(alerta).toHaveBeenCalledWith('Automóvil eliminado correctamente');
    expect(fixture.nativeElement.querySelector('.auto-table tbody').textContent).not.toContain('#5010');
  });
});
