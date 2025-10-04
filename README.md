# Prueba Técnica – Backend (Node.js + MySQL + Docker + Lambda)

## Objetivo

Construir un sistema de gestión de pedidos B2B compuesto por dos APIs (Customers y Orders) y una función Lambda que actúa como orquestador. Las APIs operan sobre una base de datos MySQL, están documentadas con OpenAPI y se despliegan utilizando Docker Compose. El Lambda orquesta la creación y confirmación de pedidos, proporcionando una solución robusta y escalable para un backoffice.

## Arquitectura

El sistema sigue una arquitectura de microservicios con los siguientes componentes:

- **/customers-api**: Microservicio para la gestión de clientes (CRUD). Construido en Node.js con Express.
- **/orders-api**: Microservicio para la gestión de productos y pedidos. Construido en Node.js con Express.
- **/lambda-orchestrator**: Función AWS Lambda que orquesta el flujo de negocio principal: validar cliente, crear y confirmar un pedido. Utiliza el Serverless Framework.
- **/db**: Contiene el esquema de la base de datos (`schema.sql`) y datos de prueba (`seed.sql`).
- **MySQL**: La base de datos relacional que da soporte a las APIs.
- **Docker Compose**: Orquesta el despliegue y la red de todos los servicios para el entorno de desarrollo local.

### Flujo de Orquestación

1.  Un cliente (como Postman o un frontend) invoca el endpoint `POST /orchestrator/create-and-confirm-order` del Lambda.
2.  El Lambda llama al endpoint interno `GET /internal/customers/{id}` de **Customers API** para validar que el cliente exista.
3.  A continuación, llama a `POST /orders` en **Orders API** para crear el pedido. Esta API valida el stock, calcula el total y crea el pedido en estado `CREATED` dentro de una transacción de base de datos para garantizar la consistencia.
4.  Finalmente, el Lambda invoca `POST /orders/{id}/confirm` en **Orders API**, utilizando una clave de idempotencia (`X-Idempotency-Key`) para asegurar que la confirmación solo se procese una vez.
5.  El Lambda retorna una respuesta JSON consolidada con los datos del cliente y el pedido confirmado.

## Despliegue Local con Docker Compose

Sigue estos pasos para levantar todo el entorno en tu máquina local:

1.  **Clonar el Repositorio**

    ```bash
    git clone <URL_DEL_REPOSITORIO>
    cd <NOMBRE_DEL_REPOSITORIO>
    ```

2.  **Configurar Variables de Entorno**

    El proyecto utiliza un único archivo `.env` en la raíz. Puedes copiar el ejemplo:

    ```bash
    cp .env.example .env
    ```

3.  **Construir y Levantar los Contenedores**

    ```bash
    docker-compose build
    docker-compose up -d
    ```

4.  **Verificar Servicios**

    Los servicios estarán disponibles en los siguientes puertos:

    -   **Customers API**: `http://localhost:3001`
    -   **Orders API**: `http://localhost:3002`
    -   **Orchestrator Lambda**: `http://localhost:3000`
    -   **MySQL Database**: `localhost:3306`

## Documentación y APIs

Cada API expone su documentación a través de Swagger UI.

-   **Customers API Docs**: [http://localhost:3001/api-docs](http://localhost:3001/api-docs)
-   **Orders API Docs**: [http://localhost:3002/api-docs](http://localhost:3002/api-docs)

### Endpoints Principales

#### Customers API

-   `POST /customers`: Crea un nuevo cliente.
-   `GET /customers?search=<termino>`: Busca clientes por nombre o email.

#### Orders API

-   `POST /products`: Crea un nuevo producto.
-   `PATCH /products/{id}`: Actualiza el precio o stock de un producto.
-   `POST /orders`: Crea un nuevo pedido (usado principalmente por el orquestador).
-   `POST /orders/{id}/confirm`: Confirma un pedido de forma idempotente.
-   `POST /orders/{id}/cancel`: Cancela un pedido y restaura el stock.

## Cómo Invocar el Orquestador

Para probar el flujo completo, puedes invocar el Lambda localmente usando `cURL`.

### Ejecutar Lambda Localmente

El `docker-compose` ya levanta el Lambda en modo `serverless-offline`.

### Ejemplo con cURL

```bash
curl -X POST http://localhost:3000/orchestrator/create-and-confirm-order \
-H "Content-Type: application/json" \
-d '{
  "customer_id": 1,
  "items": [
    { "product_id": 1, "qty": 2 },
    { "product_id": 2, "qty": 1 }
  ],
  "idempotency_key": "unique-test-key-12345",
  "correlation_id": "test-request-67890"
}'
```

#### Respuesta Exitosa (201)

```json
{
    "success": true,
    "correlationId": "test-request-67890",
    "data": {
        "customer": {
            "id": 1,
            "name": "John Doe",
            "email": "john.doe@example.com",
            "phone": "1234567890",
            "created_at": "..."
        },
        "order": {
            "id": 1,
            "status": "CONFIRMED",
            "total_cents": 55000
        }
    }
}
```

## Guía de Desarrollo

### Scripts NPM

Cada servicio (`customers-api`, `orders-api`, `lambda-orchestrator`) incluye los siguientes scripts:

-   `npm run dev`: Inicia el servicio en modo de desarrollo con `nodemon` o `serverless-offline`.
-   `npm test`: (Si se implementan) Ejecuta las pruebas unitarias o de integración.

### Base de Datos

-   El esquema se encuentra en `/db/schema.sql`.
-   Los datos iniciales para desarrollo están en `/db/seed.sql`.

    El contenedor de `jelou-db` carga automáticamente estos archivos al iniciar por primera vez.

### Variables de Entorno

El archivo `.env` en la raíz del proyecto centraliza todas las variables de configuración:

-   `CUSTOMERS_API_PORT`: Puerto para la API de clientes.
-   `ORDERS_API_PORT`: Puerto para la API de pedidos.
-   `SERVICE_TOKEN`: Token estático para la comunicación segura entre servicios.
-   `JELOU_DB_HOST`: Host del contenedor de la base de datos.
-   `JELOU_DB_USER`, `JELOU_DB_PASSWORD`, `JELOU_DB_NAME`: Credenciales para las APIs.
-   `MYSQL_JELOU_DB_ROOT_PASSWORD`, `MYSQL_JELOU_DB_DATABASE`: Configuración del motor MySQL.
