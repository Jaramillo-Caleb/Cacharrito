package com.cacharrito.backend.controlador;

import java.util.List;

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

import com.cacharrito.backend.modelo.Automovil;
import com.cacharrito.backend.modelo.Reserva;
import com.cacharrito.backend.modelo.Viaje;
import com.cacharrito.backend.repositorio.AutomovilRepositorio;
import com.cacharrito.backend.repositorio.ReservaRepositorio;
import com.cacharrito.backend.repositorio.ViajeRepositorio;

import jakarta.transaction.Transactional;

@RestController
@RequestMapping("/viaje/")
@CrossOrigin(origins = "https://nimble-bombolone-5cdd68.netlify.app")
public class ViajeControlador {
    
    @Autowired
    private ViajeRepositorio viajeRepositorio;

    @Autowired
    private ReservaRepositorio reservaRepositorio;

    @Autowired
    private AutomovilRepositorio automovilRepositorio;

    // Listar Viajes Disponibles
    @GetMapping("listarViajesDisponibles/")
    public List<Viaje> listarViajes(@RequestParam("destino") String destino, @RequestParam("fecha") String fecha){
        List<Viaje> viajes = viajeRepositorio.listarViajes(destino, fecha);
        return viajes;
    }

    // Buscar Viaje
    @GetMapping("buscarViaje/")
    public Viaje buscarViaje(@RequestParam int idViaje) {
        return viajeRepositorio.findById(idViaje).orElse(null);
    }

    // Eliminar Viaje
    @Transactional
    @DeleteMapping("eliminarViaje/")
    public Boolean eliminarViaje(@RequestParam("idViaje") int idViaje) {
    
        List<Reserva> reservas = reservaRepositorio.findByViaje_IdViaje(idViaje);
    
        for (Reserva r : reservas) {
            reservaRepositorio.deleteById(r.getIdReserva());
        }
    
        viajeRepositorio.deleteById(idViaje);
    
        return true;
    }

    // Listar todo 
    @GetMapping("listarTodo/")
    public List<Viaje> listarTodo() {
        return viajeRepositorio.findAll();
    }

    // Crear viaje
    @PostMapping("crearViaje/")
    public Viaje guardarViaje(@RequestBody Viaje viaje) {
        if (viaje.getAutomovil() != null) {
            Automovil automovil = automovilRepositorio
                .findById(viaje.getAutomovil().getNumeroAutomovil())
                .orElseThrow(() ->
                    new RuntimeException("El automóvil no existe")
                );
            viaje.setAutomovil(automovil); 
        }
        return viajeRepositorio.save(viaje);
    }

    // Editar Viaje
    @PutMapping("editarViaje/")
    public Viaje actualizarViaje(@RequestBody Viaje viaje) {
    
        if (viaje.getAutomovil() != null) {
        
            Automovil automovil = automovilRepositorio
                .findById(viaje.getAutomovil().getNumeroAutomovil())
                .orElseThrow(() ->
                    new RuntimeException("El automóvil no existe")
                );
            
            viaje.setAutomovil(automovil);
        }
    
        return viajeRepositorio.save(viaje);
    }
}