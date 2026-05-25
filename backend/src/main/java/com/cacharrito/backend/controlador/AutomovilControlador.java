package com.cacharrito.backend.controlador;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
@RequestMapping("/automoviles")
@CrossOrigin(origins = "https://nimble-bombolone-5cdd68.netlify.app")
public class AutomovilControlador {

    @Autowired
    private AutomovilRepositorio repoAuto;

    @Autowired
    private ViajeRepositorio repoViaje;

    @Autowired
    private ReservaRepositorio repoReserva;

    // Listar Automóviles
    @GetMapping("/listarAutomoviles")
    public List<Automovil> listarAutomoviles() {
        return repoAuto.listarAutomoviles();
    }

    // Crear Automóvil
    @PostMapping("/crearAutomovil")
    public Automovil guardar(@RequestBody Automovil automovil) {
        return repoAuto.guardar(automovil);
    }

    //Buscar Automóvil
    @GetMapping("/buscarAutomovil")
    public ResponseEntity<Automovil> buscarPorNumero(@RequestParam Integer numeroAutomovil) {
        return repoAuto.findByNumeroAutomovil(numeroAutomovil)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Editar Automóvil
    @PutMapping("/editarAutomovil")
    public Automovil actualizar(@RequestParam Integer numeroAutomovil, @RequestBody Automovil automovil) {
        automovil.setNumeroAutomovil(numeroAutomovil);
        return repoAuto.save(automovil);
    }

    // Eliminar Automóvil
    @Transactional
    @DeleteMapping("/eliminarAutomovil")
    public ResponseEntity<?> eliminar(@RequestParam Integer numeroAutomovil) {
        try {
            List<Reserva> reservas = repoReserva.findByViaje_Automovil_NumeroAutomovil(numeroAutomovil);
            
            for (Reserva r : reservas) {
                if ("pendiente".equalsIgnoreCase(r.getEstado()) || "confirmado".equalsIgnoreCase(r.getEstado())) {
                    return ResponseEntity.status(HttpStatus.CONFLICT).body("No se puede eliminar: el automóvil tiene reservas activas.");
                }
            }

            for (Reserva r : reservas) {
                repoReserva.deleteById(r.getIdReserva());
            }

            List<Viaje> viajes = repoViaje.findByAutomovil_NumeroAutomovil(numeroAutomovil);
            for (Viaje v : viajes) {
                repoViaje.deleteById(v.getIdViaje());
            }

            repoAuto.deleteById(numeroAutomovil);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(500).body(e.getMessage());
        }
    }
}