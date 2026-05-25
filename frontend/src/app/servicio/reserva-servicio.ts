import { HttpClient,HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ReservaEntidad } from '../entidades/reserva-entidad';

@Injectable({
  providedIn: 'root',
})
export class ReservaServicio {
  constructor(private httpCliente: HttpClient){}
  
  private listarR = 'https://cacharrito-production.up.railway.app/reserva/buscarReservaPorCedulaUsuario';

  private listarRDia = 'https://cacharrito-production.up.railway.app/reserva/reservasDelDia';

  private listarT = 'https://cacharrito-production.up.railway.app/reserva/listarTodo';

  private crearR = 'https://cacharrito-production.up.railway.app/reserva/crearReserva';

  private cancelarR = 'https://cacharrito-production.up.railway.app/reserva/actualizarReserva';

  private eliminarR = 'https://cacharrito-production.up.railway.app/reserva/eliminarReserva';

  private buscarPorA = 'https://cacharrito-production.up.railway.app/reserva/buscarReservaPorAutomovil';

  guardarReserva(reserva: ReservaEntidad): Observable<any> {
    return this.httpCliente.post(this.crearR, reserva);
  }
  buscarPorCedula(cedula: string): Observable<any> {
    const params = new HttpParams().set('cedula', cedula)
    return this.httpCliente.get<ReservaEntidad>(this.listarR, {params});
  }

  buscarPorAutomovil(numeroAutomovil: string): Observable<ReservaEntidad[]> {
    const params = new HttpParams().set('numeroAutomovil', numeroAutomovil);
    return this.httpCliente.get<ReservaEntidad[]>(this.buscarPorA, { params });
  }

  listarTodo(): Observable<ReservaEntidad[]> {
    return this.httpCliente.get<ReservaEntidad[]>(this.listarT);
  }

  
  listarReservasDia(fecha: string) : Observable<ReservaEntidad[]> {
      const params = new HttpParams().set('fecha', fecha)
      return this.httpCliente.get<ReservaEntidad[]>(this.listarRDia, {params});
    }

  cancelarReserva(reserva: ReservaEntidad): Observable<any> {
    return this.httpCliente.put(this.cancelarR, reserva);
  }

  eliminarReserva(idReserva: number): Observable<any> {
    return this.httpCliente.delete(this.eliminarR, { body: idReserva });
  }
}
