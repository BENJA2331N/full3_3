package com.smartlogix.inventory.controller;

import com.smartlogix.inventory.model.Producto;
import com.smartlogix.inventory.repository.ProductoRepository;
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

@WebMvcTest(ProductoController.class)
public class ProductoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProductoRepository productoRepository;

    private Producto productoMock;

    @BeforeEach
    public void setup() {
        productoMock = new Producto("LAPTOP-TEST-001", "Laptop Test", 10, "Bodega Test", 500.0);
        productoMock.setId(1L);
    }

    @Test
    public void testListarTodos() throws Exception {
        Mockito.when(productoRepository.findAll()).thenReturn(Arrays.asList(productoMock));

        mockMvc.perform(get("/api/productos")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].sku", is("LAPTOP-TEST-001")));
    }

    @Test
    public void testObtenerPorId() throws Exception {
        Mockito.when(productoRepository.findById(1L)).thenReturn(Optional.of(productoMock));

        mockMvc.perform(get("/api/productos/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sku", is("LAPTOP-TEST-001")))
                .andExpect(jsonPath("$.nombre", is("Laptop Test")));
    }

    @Test
    public void testCrear() throws Exception {
        Mockito.when(productoRepository.save(any(Producto.class))).thenReturn(productoMock);

        String jsonRequest = "{\"sku\":\"LAPTOP-TEST-001\",\"nombre\":\"Laptop Test\",\"stock\":10,\"ubicacionBodega\":\"Bodega Test\",\"precio\":500.0}";

        mockMvc.perform(post("/api/productos")
                .content(jsonRequest)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sku", is("LAPTOP-TEST-001")));
    }

    @Test
    public void testDescontarStockExitoso() throws Exception {
        Mockito.when(productoRepository.findById(1L)).thenReturn(Optional.of(productoMock));
        Mockito.when(productoRepository.save(any(Producto.class))).thenReturn(productoMock);

        mockMvc.perform(put("/api/productos/1/descontar")
                .param("cantidad", "4")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock", is(6)));
    }

    @Test
    public void testDescontarStockInsuficiente() throws Exception {
        Mockito.when(productoRepository.findById(1L)).thenReturn(Optional.of(productoMock));

        mockMvc.perform(put("/api/productos/1/descontar")
                .param("cantidad", "15")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Stock insuficiente para el producto: Laptop Test"));
    }
}
