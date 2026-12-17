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

describe('UI-002: Consultar y buscar automóvil', () => {
  let fixture;
  let servicio;
  let alerta;
  const automoviles = [
    { numeroAutomovil: 4227, cantidadPuestos: 8 },
    { numeroAutomovil: 5010, cantidadPuestos: 6 },
  ];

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

  const buscar = async (termino) => {
    const entrada = fixture.nativeElement.querySelector('.search-input');
    entrada.value = termino;
    entrada.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.btn-buscar').click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  it.each(['', ' '])('UI-002: muestra todos los automóviles al buscar %j', async (termino) => {
    await buscar(termino);
    const filas = fixture.nativeElement.querySelectorAll('.auto-table tbody tr');
    expect(filas.length).toBe(2);
    expect(fixture.nativeElement.querySelector('.auto-table tbody').textContent).toContain('#4227');
    expect(fixture.nativeElement.querySelector('.auto-table tbody').textContent).toContain('#5010');
  });

  it.each(['abc', '@', '-5'])('UI-002: muestra advertencia al buscar %j', async (termino) => {
    await buscar(termino);
    expect(alerta).toHaveBeenCalled();
  });

  it('UI-002 (6): muestra mensaje al buscar un automóvil inexistente (#99999)', async () => {
    await buscar('99999');
    expect(fixture.nativeElement.querySelector('.td-empty').textContent).toContain('No se encontraron automóviles');
  });

  it('UI-002 (7): muestra el automóvil existente (#4227)', async () => {
    await buscar('4227');
    const cuerpo = fixture.nativeElement.querySelector('.auto-table tbody').textContent;
    expect(cuerpo).toContain('#4227');
    expect(cuerpo).not.toContain('#5010');
  });
});
