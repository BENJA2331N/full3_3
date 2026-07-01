package com.smartlogix.shipping.config;

import com.smartlogix.shipping.model.Envio;
import com.smartlogix.shipping.repository.EnvioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private EnvioRepository envioRepository;

    @Override
    public void run(String... args) throws Exception {
        if (envioRepository.count() == 0) {
            envioRepository.save(new Envio(2L, "Chilexpress", "EN_TRANSITO", "Av. Providencia 1234, Santiago", "2026-06-28"));
            envioRepository.save(new Envio(4L, "Starken", "PREPARANDO", "Calle Prat 567, Concepción", "2026-07-01"));
        }
    }
}
