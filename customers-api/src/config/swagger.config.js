import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';

const port = process.env.CUSTOMERS_API_PORT || 3001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Customers API',
      version: '1.0.0',
      description: 'API para la gestión de clientes en el sistema de pedidos B2B.',
    },
    // Definición de las etiquetas para agrupar endpoints
    tags: [
      {
        name: 'Customers',
        description: 'Endpoints públicos para la gestión de clientes.',
      },
      {
        name: 'Internal',
        description: 'Endpoints para comunicación interna entre servicios.',
      },
    ],
    servers: [
      {
        url: `http://localhost:${port}`,
        description: 'Servidor de Desarrollo Local',
      },
    ],
    // Definición de componentes reutilizables (esquemas y seguridad)
    components: {
      schemas: {
        // Schema completo del cliente (para respuestas GET)
        Customer: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'El ID único del cliente.',
              example: 1,
            },
            name: {
              type: 'string',
              description: 'El nombre del cliente.',
              example: 'ACME Inc.',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'El email del cliente.',
              example: 'contact@acme.com',
            },
            phone: {
              type: 'string',
              description: 'El teléfono del cliente.',
              example: '+1-555-123-4567',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'La fecha de creación del cliente.',
            },
          },
        },
        // Schema para crear un cliente (POST)
        CreateCustomer: {
          type: 'object',
          required: ['name', 'email', 'phone'],
          properties: {
            name: {
              type: 'string',
              description: 'El nombre del cliente.',
              example: 'ACME Inc.',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'El email del cliente.',
              example: 'contact@acme.com',
            },
            phone: {
              type: 'string',
              description: 'El teléfono del cliente.',
              example: '+1-555-123-4567',
            },
          },
        },
        // Schema para actualizar un cliente (PATCH)
        UpdateCustomer: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'El nombre del cliente.',
              example: 'ACME Inc.',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'El email del cliente.',
              example: 'contact@acme.com',
            },
            phone: {
              type: 'string',
              description: 'El teléfono del cliente.',
              example: '+1-555-123-4567',
            },
          },
          description: 'Al menos un campo debe ser proporcionado para actualizar.',
        },
      },
      // Esquema de seguridad para el token de servicio
      securitySchemes: {
        ServiceTokenAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'Authorization',
          description: 'Token de autenticación para servicios internos. Ejemplo: \'Bearer TU_SERVICE_TOKEN\'',
        },
      },
    },
  },
  apis: [path.join(__dirname, './../routes/*.js')],
};

export default swaggerOptions;
