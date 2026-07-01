package com.smartlogix.shipping.controller;

import com.smartlogix.shipping.model.Envio;
import com.smartlogix.shipping.repository.EnvioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.Optional;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(EnvioController.class)
public class EnvioControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private EnvioRepository envioRepository;

    private Envio envioMock;

    @BeforeEach
    public void setup() {
        envioMock = new Envio(1L, "Chilexpress", "PREPARANDO", "Av. Test 123, Santiago", "2026-07-01");
        envioMock.setId(1L);
    }

    @Test
    public void testListarTodos() throws Exception {
        Mockito.when(envioRepository.findAll()).thenReturn(Arrays.asList(envioMock));

        mockMvc.perform(get("/api/envios")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].transportista", is("Chilexpress")));
    }

    @Test
    public void testObtenerPorId() throws Exception {
        Mockito.when(envioRepository.findById(1L)).thenReturn(Optional.of(envioMock));

        mockMvc.perform(get("/api/envios/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transportista", is("Chilexpress")))
                .andExpect(jsonPath("$.estado", is("PREPARANDO")));
    }

    @Test
    public void testObtenerPorPedido() throws Exception {
        Mockito.when(envioRepository.findByPedidoId(1L)).thenReturn(Arrays.asList(envioMock));

        mockMvc.perform(get("/api/envios/pedido/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].direccionDestino", is("Av. Test 123, Santiago")));
    }

    @Test
    public void testCrear() throws Exception {
        Mockito.when(envioRepository.save(any(Envio.class))).thenReturn(envioMock);

        String jsonRequest = "{\"pedidoId\":1,\"transportista\":\"Chilexpress\",\"direccionDestino\":\"Av. Test 123, Santiago\",\"fechaEstimada\":\"2026-07-01\"}";

        mockMvc.perform(post("/api/envios")
                .content(jsonRequest)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.transportista", is("Chilexpress")));
    }

    @Test
    public void testDespachar() throws Exception {
        Mockito.when(envioRepository.findById(1L)).thenReturn(Optional.of(envioMock));
        Mockito.when(envioRepository.save(any(Envio.class))).thenAnswer(invocation -> {
            Envio e = invocation.getArgument(0);
            e.setEstado("EN_TRANSITO");
            return e;
        });

        mockMvc.perform(put("/api/envios/1/despachar")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado", is("EN_TRANSITO")));
    }

    @Test
    public void testEntregar() throws Exception {
        envioMock.setEstado("EN_TRANSITO");
        Mockito.when(envioRepository.findById(1L)).thenReturn(Optional.of(envioMock));
        Mockito.when(envioRepository.save(any(Envio.class))).thenAnswer(invocation -> {
            Envio e = invocation.getArgument(0);
            e.setEstado("ENTREGADO");
            return e;
        });

        mockMvc.perform(put("/api/envios/1/entregar")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado", is("ENTREGADO")));
    }
}
