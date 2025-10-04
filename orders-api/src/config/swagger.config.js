import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';

const port = process.env.ORDERS_API_PORT || 3002;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Orders API',
      version: '1.0.0',
      description: 'API para la gestión de pedidos y productos en el sistema B2B.',
    },
    tags: [
      {
        name: 'Orders',
        description: 'Endpoints para la gestión de pedidos.',
      },
      {
        name: 'Products',
        description: 'Endpoints para la gestión de productos.',
      },
    ],
    servers: [
      {
        url: `http://localhost:${port}`,
        description: 'Servidor de Desarrollo Local',
      },
    ],
    components: {
      schemas: {
        // --- Product Schemas ---
        Product: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'El ID único del producto.',
              example: 1,
            },
            sku: {
              type: 'string',
              description: 'El código SKU único del producto.',
              example: 'PROD-001',
            },
            name: {
              type: 'string',
              description: 'El nombre del producto.',
              example: 'Laptop Dell XPS 15',
            },
            price_cents: {
              type: 'integer',
              description: 'El precio del producto en centavos.',
              example: 150000,
            },
            stock: {
              type: 'integer',
              description: 'La cantidad disponible en stock.',
              example: 25,
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'La fecha de creación del producto.',
            },
          },
        },

        // --- Order Schemas ---
        Order: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'El ID único del pedido.',
              example: 1,
            },
            customer_id: {
              type: 'integer',
              description: 'El ID del cliente que realizó el pedido.',
              example: 5,
            },
            status: {
              type: 'string',
              enum: ['CREATED', 'CONFIRMED', 'CANCELED'],
              description: 'El estado actual del pedido.',
              example: 'CREATED',
            },
            total_cents: {
              type: 'integer',
              description: 'El total del pedido en centavos.',
              example: 250000,
            },
            created_at: {
              type: 'string',
              format: 'date-time',
              description: 'La fecha de creación del pedido.',
            },
            items: {
              type: 'array',
              description: 'Lista de items del pedido.',
              items: {
                $ref: '#/components/schemas/OrderItem',
              },
            },
          },
        },
        CreateOrder: {
          type: 'object',
          required: ['customer_id', 'items'],
          properties: {
            customer_id: {
              type: 'integer',
              description: 'El ID del cliente que realiza el pedido.',
              example: 5,
            },
            items: {
              type: 'array',
              description: 'Lista de productos a incluir en el pedido.',
              minItems: 1,
              items: {
                type: 'object',
                required: ['product_id', 'qty'],
                properties: {
                  product_id: {
                    type: 'integer',
                    description: 'El ID del producto.',
                    example: 10,
                  },
                  qty: {
                    type: 'integer',
                    description: 'La cantidad de unidades del producto.',
                    example: 3,
                    minimum: 1,
                  },
                },
              },
            },
          },
        },
        OrderItem: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'El ID único del item.',
              example: 1,
            },
            order_id: {
              type: 'integer',
              description: 'El ID del pedido al que pertenece.',
              example: 1,
            },
            product_id: {
              type: 'integer',
              description: 'El ID del producto.',
              example: 10,
            },
            qty: {
              type: 'integer',
              description: 'La cantidad de unidades.',
              example: 3,
            },
            unit_price_cents: {
              type: 'integer',
              description: 'El precio unitario en centavos al momento de la compra.',
              example: 50000,
            },
            subtotal_cents: {
              type: 'integer',
              description: 'El subtotal en centavos (qty * unit_price_cents).',
              example: 150000,
            },
          },
        },
      },
    },
  },
  apis: [path.join(__dirname, './../routes/*.js')],
};

export default swaggerOptions;
