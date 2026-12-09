# Catálogo Virtual Tecnológico – Proyecto TSPi

Proyecto desarrollado para la asignatura **Desarrollo de Software en Equipo – TSP** (Institución Universitaria Politécnico Grancolombiano – Grupo B04 / Equipo 6)[cite: 6].

## Equipo de Trabajo y Roles (TSPi)
* **Jonathan Lopez** – Team Leader (TL)[cite: 6]
* **Diego Hernandez** – Planning Manager (PM)[cite: 6]
* **Christian Lancheros** – Process Manager (PrM)[cite: 6]
* **Angie Leguizamon** – Development Manager (DM)[cite: 6]
* **Ana Cristina Minu Cedeño** – Support Manager (SM)[cite: 6]
* **Diego Armando Martínez Aguirre** – Quality Manager (QM)[cite: 6]

## Módulos Funcionales
1. **Módulo de Registro e Inicio de Sesión:** Autenticación obligatoria de clientes para gestionar pedidos[cite: 2, 6].
2. **Módulo de Búsqueda Básica:** Localización rápida de artículos por nombre[cite: 2, 6].
3. **Módulo de Búsqueda Avanzada:** Filtrado combinado por categoría, rango de precio y disponibilidad[cite: 2, 12].
4. **Módulo de Artículos y Características:** Catálogo con mínimo 20 productos, control de stock y vista ampliada al hacer clic en la imagen[cite: 2, 6].
5. **Módulo de Compra por Artículo:** Selección de producto y cantidad con validación de inventario disponible[cite: 2, 6].
6. **Módulo Carro de Compras:** Resumen persistente con cantidades, subtotales (`cantidad × precio`) y total a pagar[cite: 6, 19].

# PoliTech Store – Catálogo Virtual (TSPi)

Aplicación web de catálogo virtual **PoliTech Store** desarrollada bajo la metodología **Team Software Process (TSPi)** para la asignatura **Desarrollo de Software en Equipo – TSP** (Grupo B04 / Equipo 6) en la **Institución Universitaria Politécnico Grancolombiano**.

## Stack Tecnológico
* **Frontend:** HTML5, CSS3 y JavaScript (ES6+) con interfaz responsiva y vista de Línea de Tiempo TSPi.
* **Backend:** Node.js + Express (`server.js`).
* **Base de datos y catálogo:** SQLite (`database/catalogo.db` / `database/schema.sql`) e inventario base de 20 artículos (`database/productos.json`).
* **Control de versiones:** Git y GitHub con flujo por ramas (`main`, `develop`, `feature/*`) y revisión entre pares (*Peer Review*).

## Módulos Funcionales
1. **Registro e Inicio de Sesión:** Creación de cuentas, inicio/cierre de sesión, validación de correo y contraseña mínima de 6 caracteres (`HU-01`), requerida para confirmar pedidos.
2. **Búsqueda Básica:** Filtrado en tiempo real por nombre o descripción del artículo.
3. **Búsqueda Avanzada:** Filtros combinados por categoría, rango de precio en COP (`mínimo` / `máximo`) y disponibilidad con stock (`RN-04`).
4. **Artículos y Características:** Catálogo de 20 artículos tecnológicos en COP con vista ampliada en modal, código SKU y estado de inventario.
5. **Compra por Artículo:** Selección de cantidad validando existencias y bloqueando compras cuando el stock es cero (`RN-04`).
6. **Carro de Compras:** Gestión de ítems, cálculo de subtotales y total en COP, descuento de inventario y confirmación de pedido.

## Ejecución en Local
1. Instala las dependencias:
   ```bash
   npm install
2. Abre en el navegador:

   http://localhost:3000


Flujo de Trabajo en Git
main: Rama de entrega estable.

develop: Rama de integración del equipo.

feature/*: Ramas por funcionalidad/módulo integradas a develop mediante Pull Requests y Peer Review.



   
