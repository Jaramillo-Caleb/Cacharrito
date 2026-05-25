package com.cacharrito.backend.controlador;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.cacharrito.backend.modelo.Reserva;
import com.cacharrito.backend.modelo.Viaje;
import com.cacharrito.backend.repositorio.ReservaRepositorio;
import com.cacharrito.backend.repositorio.UsuarioRepositorio;
import com.cacharrito.backend.repositorio.ViajeRepositorio;

@RestController
@RequestMapping("reserva/")
@CrossOrigin(origins = "https://nimble-bombolone-5cdd68.netlify.app")
public class ReservaControlador {
    
    @Autowired
    private ReservaRepositorio repoReserva;

    @Autowired
    private ViajeRepositorio repoViaje;

    @Autowired
    private UsuarioRepositorio repoUsuario;

    // Listar Reservas
    @GetMapping("listarTodo")
    public List<Reserva> mostrarRerservas () {
        return repoReserva.findAll();
    }

    // Listar Reservas del día
    @GetMapping("reservasDelDia")
    public List<Reserva> reservasPorDia(@RequestParam ("fecha") String fecha) {
        return repoReserva.listarPorDia(fecha);
    }

    // Crear reserva
    @PostMapping("crearReserva")
    public Reserva guardarReserva(@RequestBody Reserva reserva) {
        repoUsuario.save(reserva.getUsuario());

        Reserva guardada = repoReserva.save(reserva);

        Viaje viaje = reserva.getViaje();
        if (viaje != null && viaje.getPuestosDisponibles() > 0) {
            viaje.setPuestosDisponibles(viaje.getPuestosDisponibles() - 1);
            repoViaje.save(viaje);
        }

        return guardada;
    }
    
    // Buscar reserva por cedula
    @GetMapping("buscarReservaPorCedulaUsuario")
    public List<Reserva> listarReservas(@RequestParam ("cedula") String cedula){
        List<Reserva> r = repoReserva.findByUsuarioCedula(cedula);
        return r;
    }

    // Buscar reservas por numero de automovil
    @GetMapping("buscarReservaPorAutomovil")
    public List<Reserva> buscarPorAutomovil(@RequestParam ("numeroAutomovil") int numeroAutomovil) {
        return repoReserva.findByViaje_Automovil_NumeroAutomovil(numeroAutomovil);
    }

    // Eliminar reserva
    @DeleteMapping("eliminarReserva")
    public Optional<Reserva> eliminarReserva(@RequestBody int idReserva){
        Optional<Reserva> reserva = repoReserva.findById(idReserva);
        repoReserva.deleteById(idReserva);
        return reserva;
    }

    // Actualizar reserva
    @PutMapping("actualizarReserva")
    public Reserva actualizarReserva(@RequestBody Reserva reserva){
        return repoReserva.save(reserva);
    }
}