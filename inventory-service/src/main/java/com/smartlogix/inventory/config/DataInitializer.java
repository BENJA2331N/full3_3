package com.smartlogix.inventory.config;

import com.smartlogix.inventory.model.Producto;
import com.smartlogix.inventory.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private ProductoRepository productoRepository;

    @Override
    public void run(String... args) throws Exception {
        if (productoRepository.count() == 0) {
            productoRepository.save(new Producto("LAPTOP-ACER-001", "Laptop Acer Aspire 5", 15, "Bodega Central Santiago", 600000.0));
            productoRepository.save(new Producto("TECLADO-LOGI-002", "Teclado Logitech K380", 5, "Bodega Central Santiago", 35000.0)); // Stock crítico (< 10)
            productoRepository.save(new Producto("MOUSE-RAZER-003", "Mouse Razer DeathAdder", 25, "Bodega Norte Antofagasta", 45000.0));
            productoRepository.save(new Producto("MONITOR-SAMS-004", "Monitor Samsung 24\"", 8, "Bodega Sur Concepcion", 150000.0)); // Stock crítico (< 10)
            productoRepository.save(new Producto("AURIC-SONY-005", "Audífonos Sony WH-1000XM4", 30, "Bodega Central Santiago", 250000.0));
        }
    }
}
