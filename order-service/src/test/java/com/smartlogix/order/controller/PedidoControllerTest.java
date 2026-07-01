package com.smartlogix.order.controller;

import com.smartlogix.order.model.Pedido;
import com.smartlogix.order.repository.PedidoRepository;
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

@WebMvcTest(PedidoController.class)
public class PedidoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PedidoRepository pedidoRepository;

    private Pedido pedidoMock;

    @BeforeEach
    public void setup() {
        pedidoMock = new Pedido("Cliente Test", 2L, 5, "PENDIENTE", 50000.0);
        pedidoMock.setId(1L);
    }

    @Test
    public void testListarTodos() throws Exception {
        Mockito.when(pedidoRepository.findAll()).thenReturn(Arrays.asList(pedidoMock));

        mockMvc.perform(get("/api/pedidos")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].clienteNombre", is("Cliente Test")));
    }

    @Test
    public void testObtenerPorId() throws Exception {
        Mockito.when(pedidoRepository.findById(1L)).thenReturn(Optional.of(pedidoMock));

        mockMvc.perform(get("/api/pedidos/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clienteNombre", is("Cliente Test")))
                .andExpect(jsonPath("$.estado", is("PENDIENTE")));
    }

    @Test
    public void testCrear() throws Exception {
        Mockito.when(pedidoRepository.save(any(Pedido.class))).thenReturn(pedidoMock);

        String jsonRequest = "{\"clienteNombre\":\"Cliente Test\",\"productoId\":2,\"cantidad\":5,\"total\":50000.0}";

        mockMvc.perform(post("/api/pedidos")
                .content(jsonRequest)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.clienteNombre", is("Cliente Test")))
                .andExpect(jsonPath("$.estado", is("PENDIENTE")));
    }

    @Test
    public void testAprobar() throws Exception {
        Mockito.when(pedidoRepository.findById(1L)).thenReturn(Optional.of(pedidoMock));
        Mockito.when(pedidoRepository.save(any(Pedido.class))).thenAnswer(invocation -> {
            Pedido p = invocation.getArgument(0);
            p.setEstado("APROBADO");
            return p;
        });

        mockMvc.perform(put("/api/pedidos/1/aprobar")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado", is("APROBADO")));
    }

    @Test
    public void testRechazar() throws Exception {
        Mockito.when(pedidoRepository.findById(1L)).thenReturn(Optional.of(pedidoMock));
        Mockito.when(pedidoRepository.save(any(Pedido.class))).thenAnswer(invocation -> {
            Pedido p = invocation.getArgument(0);
            p.setEstado("RECHAZADO");
            return p;
        });

        mockMvc.perform(put("/api/pedidos/1/rechazar")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado", is("RECHAZADO")));
    }
}
