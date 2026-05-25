package com.cacharrito.backend.controlador;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.cacharrito.backend.modelo.Usuario;
import com.cacharrito.backend.repositorio.UsuarioRepositorio;

@RestController
@RequestMapping("/usuario")
@CrossOrigin(origins = "https://nimble-bombolone-5cdd68.netlify.app")
public class UsuarioControlador {

    @Autowired
    private UsuarioRepositorio repoUsuario;

    // Buscar usuario por cédula
    @GetMapping("/listarUsuariosPorAutomovil")
    public ResponseEntity<Usuario> buscarCedula(@RequestParam String cedula) {
        return ResponseEntity.ok(repoUsuario.findById(cedula).orElse(null));
    }
}
