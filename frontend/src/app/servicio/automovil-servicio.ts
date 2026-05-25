import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AutomovilServicio {

  private listarA = 'https://cacharrito-production.up.railway.app/automoviles/listarAutomoviles';

  private crearA = 'https://cacharrito-production.up.railway.app/automoviles/crearAutomovil';

  private buscarA = 'https://cacharrito-production.up.railway.app/automoviles/buscarAutomovil'

  private editarA = 'https://cacharrito-production.up.railway.app/automoviles/editarAutomovil';

  private eliminarA = 'https://cacharrito-production.up.railway.app/automoviles/eliminarAutomovil';

  constructor(private http: HttpClient) {}

  listarAutomoviles(): Observable<any[]> {
    return this.http.get<any[]>(`${this.listarA}`);
  }

  crearAutomovil(automovil: any): Observable<any> {
    return this.http.post<any>(`${this.crearA}`, automovil);
  }

  buscarAutomovil(numeroAutomovil: number): Observable<any> {
    return this.http.get<any>(`${this.buscarA}`, {
      params: { numeroAutomovil }
    });
  }

  editarAutomovil(numeroAutomovil: number, automovil: any): Observable<any> {
    return this.http.put<any>(`${this.editarA}`, automovil, {
      params: { numeroAutomovil }
    });
  }

  eliminarAutomovil(numeroAutomovil: number): Observable<any> {
    return this.http.delete<any>(`${this.eliminarA}`, {
      params: { numeroAutomovil }
    });
  }
}