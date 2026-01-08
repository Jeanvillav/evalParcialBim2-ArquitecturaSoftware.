# Sistema de Gestión y Venta de Artesanías del Pueblo Saraguro (SGV-APS)

Este proyecto implementa una solución MVP para la gestión y venta de artesanías.

## 🏗 Arquitectura Cliente/Servidor (3 Capas en Servidor)

El sistema utiliza una arquitectura **Cliente (Browser)** + **Servidor (3 Capas)** en un único nodo.

El **Cliente Web** consume la **Capa de Presentación** vía HTTP. Dentro del servidor, se respetan estrictamente las 3 capas:

1.  **Capa de Presentación (`src/presentation`)**:
    -   Recibe peticiones HTTP.
    -   Valida formato de datos (tipos, campos requeridos).
    -   **NO** contiene reglas de negocio ni SQL.
2.  **Capa de Negocio (`src/business`)**:
    -   Implementa la lógica del dominio (Cálculo de total, Validación de Stock, Estados).
    -   **NO** toca la BD directamente ni maneja HTTP.
3.  **Capa de Datos (`src/data`)**:
    -   Abstracción de acceso a datos (Repositorios).
    -   **ÚNICA** capa que ejecuta SQL.

```mermaid
graph LR
    Client[Cliente Web] -->|HTTP| Presentation
    subgraph "Servidor (Node.js)"
        Presentation[Presentación] -->|Call| Business[Negocio]
        Business -->|Call| Data[Datos]
    end
    Data -->|SQL| DB[(SQLite)]
```

### Reglas de Dependencias (Ejemplos)

Para validar la separación estricta:

-   ✅ `ProductController` importa `ProductService`
-   ✅ `ProductService` importa `ProductRepository`
-   ✅ `ProductRepository` importa `db (sqlite)`
-   ❌ **PROHIBIDO**: `ProductController` importando `ProductRepository` (Salto de capa).
-   ❌ **PROHIBIDO**: `OrderService` manejando `req` o `res` (Mezcla con Presentación).

---

## 📂 Esquema de Datos y API

### Modelos (Entidades)

| Entidad | Campos Obligatorios en BD |
| :--- | :--- |
| **Productos** | `type`, `design`, `materials`, `price`, `stock`, `artisan`, `is_highlighted` |
| **Pedidos** | `customer_name`, `customer_type` (Local/Turista), `status` (Pendiente/Enviado/Entregado), `payment_method`, `total_amount` |
| **OrderItems**| `order_id`, `product_id`, `quantity`, `price_at_purchase` |
| **Eventos** | `name`, `date`, `location`, `description` |

### Endpoints Principales

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| GET/POST | `/api/products` | Ver y crear productos. |
| PATCH | `/api/products/:id/highlight` | Marcar/Desmarcar destacado. |
| GET/POST | `/api/orders` | Crear venta (calcula total y reduce stock). |
| PATCH | `/api/orders/:id/status` | Cambiar estado (Pendiente -> Enviado -> Entregado). |
| GET/POST | `/api/events` | Gestionar eventos. |

---

## 🚀 Instalación

1.  `npm install`
2.  `npm start`
3.  Abrir `http://localhost:3000`

---

## 📋 Guía de Demo (Video 1 Minuto)

Siga este flujo exacto que cubre todos los campos requeridos:

1.  **Crear Producto**:
    -   Llenar: **Tipo** (Collar), **Diseño** (Sol), **Materiales** (Semillas), **Precio** (10), **Stock** (5), **Artesana** (Maria).
    -   Guardar y verificar en lista.
2.  **Destacar**:
    -   Click en botón "Destacar". Verificar borde dorado o pestaña "Destacados".
3.  **Registrar Evento**:
    -   Llenar: **Nombre** (Feria Anual), **Fecha** (Futura), **Lugar** (Parque Central), **Descripción** (Venta masiva).
    -   Guardar.
4.  **Registrar Pedido (Negocio)**:
    -   Llenar: **Cliente** (Juan), **Tipo** (Turista), **Pago** (Efectivo).
    -   Agregar Item: Seleccionar Collar, Cantidad: 2.
    -   *Verificar*: El sistema acepta y muestra alerta.
    -   *Validar Stock*: En pestaña Productos, stock debió bajar de 5 a 3.
5.  **Flujo Estados**:
    -   En Pedidos, el estado inicial es `pendiente`.
    -   Click "Marcar Enviado". Estado cambia a `enviado`.

---

## 🛠 Tecnologías

-   **Backend**: Node.js + Express
-   **BD**: SQLite3
-   **Cliente**: HTML/CSS/JS Puro