package com.smartlogix.order.controller;

import com.smartlogix.order.model.Pedido;
import com.smartlogix.order.repository.PedidoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.Map;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@CrossOrigin(origins = "*")
public class PedidoController {

    @Autowired
    private PedidoRepository pedidoRepository;

    @GetMapping
    public List<Pedido> listarTodos() {
        return pedidoRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Pedido> obtenerPorId(@PathVariable Long id) {
        return pedidoRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Pedido crear(@RequestBody Pedido pedido) {
        // Calculate total based on product price from inventory service
        String inventoryUrl = System.getenv("INVENTORY_SERVICE_URL");
        if (inventoryUrl != null && pedido.getProductoId() != null) {
            RestTemplate restTemplate = new RestTemplate();
            try {
                Map<String, Object> product = restTemplate.getForObject(inventoryUrl + "/" + pedido.getProductoId(), Map.class);
                Double precio = null;
                if (product != null && product.get("precio") != null) {
                    precio = Double.parseDouble(product.get("precio").toString());
                }
                if (precio != null) {
                    pedido.setTotal(precio * pedido.getCantidad());
                }
            } catch (Exception e) {
                // If inventory service unavailable, keep total as provided or zero
            }
        }
        if (pedido.getEstado() == null) {
            pedido.setEstado("PENDIENTE");
        }
        if (pedido.getTotal() == null) {
            pedido.setTotal(0.0);
        }
        return pedidoRepository.save(pedido);
    }

    @PutMapping("/{id}/aprobar")
    public ResponseEntity<Pedido> aprobar(@PathVariable Long id) {
        return pedidoRepository.findById(id)
                .map(pedido -> {
                    pedido.setEstado("APROBADO");
                    return ResponseEntity.ok(pedidoRepository.save(pedido));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/rechazar")
    public ResponseEntity<Pedido> rechazar(@PathVariable Long id) {
        return pedidoRepository.findById(id)
                .map(pedido -> {
                    pedido.setEstado("RECHAZADO");
                    return ResponseEntity.ok(pedidoRepository.save(pedido));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
