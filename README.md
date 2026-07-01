# SmartLogix - Plataforma Modular de Comercio Electrónico y Gestión Logística

Este proyecto resuelve los desafíos de descuadre de stock y caídas del sistema en PYMEs mediante una arquitectura desacoplada de microservicios, un orquestador BFF (Backend For Frontend) y una interfaz gráfica responsiva en React.

---

## 📁 Estructura del Proyecto

El espacio de trabajo está dividido en las siguientes carpetas independientes:

1. **`inventory-service/`**: Microservicio encargado del stock e inventario. Corre en el puerto `8081` y usa la base de datos `db_inventario`.
2. **`order-service/`**: Microservicio encargado del registro y procesamiento de ventas. Corre en el puerto `8082` y usa la base de datos `db_pedidos`.
3. **`Bffull3/`**: Orquestador BFF que consolida la información y maneja la lógica transaccional de aprobación. Corre en el puerto `8083`.
4. **`frontend-admin/`**: Panel administrativo en React + Vite que se conecta exclusivamente al BFF. Corre en el puerto `5173`.

---

## 🛠️ Prerrequisitos

Asegúrate de contar con las siguientes herramientas instaladas localmente:
- **Java JDK 17** (o superior)
- **Node.js** v18 o superior
- **npm** (gestor de paquetes de Node)

---

## 🚀 Instrucciones de Configuración y Despliegue

Sigue estos pasos en orden para levantar todo el sistema:

### Paso 1: Iniciar las Bases de Datos y Microservicios (Backend)

En terminales independientes para cada microservicio:

#### Microservicio de Inventario (`inventory-service`):
```bash
cd inventory-service
./gradlew.bat bootRun    # En Windows
./gradlew bootRun        # En Linux/macOS
```

#### Microservicio de Pedidos (`order-service`):
```bash
cd order-service
./gradlew.bat bootRun    # En Windows
./gradlew bootRun        # En Linux/macOS
```

*Nota: Las tablas de la base de datos se autogeneran e inicializan con datos iniciales (seeds) al arrancar los servicios.*

---

### Paso 2: Iniciar el Orquestador BFF (`Bffull3`)

En una nueva terminal, desplázate a la carpeta `Bffull3`:
```bash
cd Bffull3
npm install
npm start
```
El servidor del BFF quedará escuchando peticiones en `http://localhost:8083`.

---

### Paso 3: Iniciar la Interfaz de Usuario (`frontend-admin`)

En una nueva terminal, desplázate a la carpeta `frontend-admin`:
```bash
cd frontend-admin
npm install
npm run dev
```
Abre en tu navegador la URL que se te indica (por defecto **`http://localhost:5173`**).

---

## 🧪 Ejecución de Pruebas Unitarias (Cobertura > 60%)

### Pruebas del Backend (JUnit 5 + Mockito)
Para ejecutar las pruebas en los microservicios en Java, desplázate a la carpeta del microservicio correspondiente y ejecuta:
```bash
./gradlew test
```

### Pruebas del Frontend (Vitest + React Testing Library)
Desplázate a la carpeta `frontend-admin` y ejecuta:
```bash
npm run test:run
```

---

## 📬 Documentación de la API (Postman)

Se incluye el archivo **`postman_collection.json`** en la raíz de este repositorio.
1. Abre Postman.
2. Haz clic en **Import**.
3. Selecciona el archivo `postman_collection.json` de la raíz del proyecto para visualizar todos los endpoints documentados con ejemplos.
