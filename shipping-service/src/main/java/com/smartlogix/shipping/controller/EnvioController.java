package com.smartlogix.shipping.controller;

import com.smartlogix.shipping.model.Envio;
import com.smartlogix.shipping.repository.EnvioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/envios")
@CrossOrigin(origins = "*")
public class EnvioController {

    @Autowired
    private EnvioRepository envioRepository;

    @GetMapping
    public List<Envio> listarTodos() {
        return envioRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Envio> obtenerPorId(@PathVariable Long id) {
        return envioRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/pedido/{pedidoId}")
    public List<Envio> obtenerPorPedido(@PathVariable Long pedidoId) {
        return envioRepository.findByPedidoId(pedidoId);
    }

    @PostMapping
    public Envio crear(@RequestBody Envio envio) {
        if (envio.getEstado() == null) {
            envio.setEstado("PREPARANDO");
        }
        return envioRepository.save(envio);
    }

    @PutMapping("/{id}/despachar")
    public ResponseEntity<Envio> despachar(@PathVariable Long id) {
        return envioRepository.findById(id)
                .map(envio -> {
                    envio.setEstado("EN_TRANSITO");
                    return ResponseEntity.ok(envioRepository.save(envio));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/entregar")
    public ResponseEntity<Envio> entregar(@PathVariable Long id) {
        return envioRepository.findById(id)
                .map(envio -> {
                    envio.setEstado("ENTREGADO");
                    return ResponseEntity.ok(envioRepository.save(envio));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
