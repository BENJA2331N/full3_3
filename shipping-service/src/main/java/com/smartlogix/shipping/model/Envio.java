package com.smartlogix.shipping.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;

@Entity
@Table(name = "envios")
public class Envio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "pedido_id", nullable = false)
    private Long pedidoId;

    @Column(nullable = false)
    private String transportista;

    @Column(nullable = false)
    private String estado; // "PREPARANDO", "EN_TRANSITO", "ENTREGADO"

    @Column(name = "direccion_destino", nullable = false)
    private String direccionDestino;

    @Column(name = "fecha_estimada")
    private String fechaEstimada;

    public Envio() {}

    public Envio(Long pedidoId, String transportista, String estado, String direccionDestino, String fechaEstimada) {
        this.pedidoId = pedidoId;
        this.transportista = transportista;
        this.estado = estado;
        this.direccionDestino = direccionDestino;
        this.fechaEstimada = fechaEstimada;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getPedidoId() {
        return pedidoId;
    }

    public void setPedidoId(Long pedidoId) {
        this.pedidoId = pedidoId;
    }

    public String getTransportista() {
        return transportista;
    }

    public void setTransportista(String transportista) {
        this.transportista = transportista;
    }

    public String getEstado() {
        return estado;
    }

    public void setEstado(String estado) {
        this.estado = estado;
    }

    public String getDireccionDestino() {
        return direccionDestino;
    }

    public void setDireccionDestino(String direccionDestino) {
        this.direccionDestino = direccionDestino;
    }

    public String getFechaEstimada() {
        return fechaEstimada;
    }

    public void setFechaEstimada(String fechaEstimada) {
        this.fechaEstimada = fechaEstimada;
    }
}
