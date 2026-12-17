package com.cacharrito.backend.modelo;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.Column;

@Entity
@Table(name="automovil")
public class Automovil {
    
    @Id
    @Column(name="numeroAutomovil", nullable=false, columnDefinition = "INT UNSIGNED")
    private int numeroAutomovil;

    @Column(name="cantidadPuestos", nullable=false)
    private Integer cantidadPuestos;

    public Automovil(int numeroAutomovil, int cantidadPuestos) {
        this.numeroAutomovil = numeroAutomovil;
        this.cantidadPuestos = cantidadPuestos;
    }

    public Automovil() {}

    public int getNumeroAutomovil() {
        return this.numeroAutomovil;
    }

    public void setNumeroAutomovil(int numeroAutomovil) {
        this.numeroAutomovil = numeroAutomovil; 
    }

    public Integer getCantidadPuestos() {
        return this.cantidadPuestos;
    }

    public void setCantidadPuestos(Integer cantidadPuestos) {
        this.cantidadPuestos = cantidadPuestos; 
    }
}
