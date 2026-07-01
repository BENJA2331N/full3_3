package com.smartlogix.order.config;

import com.smartlogix.order.model.Pedido;
import com.smartlogix.order.repository.PedidoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private PedidoRepository pedidoRepository;

    @Override
    public void run(String... args) throws Exception {
        if (pedidoRepository.count() == 0) {
            pedidoRepository.save(new Pedido("Tienda de Calzado SpA", 1L, 2, "PENDIENTE", 1200000.0));
            pedidoRepository.save(new Pedido("Distribuidora Eléctrica", 2L, 10, "APROBADO", 350000.0));
            pedidoRepository.save(new Pedido("Juan Pérez", 3L, 1, "PENDIENTE", 45000.0));
            pedidoRepository.save(new Pedido("Clínica San José", 4L, 5, "RECHAZADO", 750000.0));
        }
    }
}
