import { Router } from 'express';
import { getOrderById, searchOrders, createOrder, confirmOrder, cancelOrder } from '../controllers/orders.controller.js';
import { validateSchema } from '../utils/validate-schema.util.js';
import { cancelOrderSchema, confirmOrderSchema, getOrderSchema, createOrderSchema } from '../schemas/orders.schema.js';

const ordersRouter = Router();

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Endpoints para la gestión de pedidos
 */

// --- GET /orders/{id} ---
/**
 * @swagger
 * /orders/{id}:
 *   get:
 *     summary: Obtiene un pedido por su ID
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del pedido a obtener.
 *     responses:
 *       '200':
 *         description: Detalles del pedido con sus items.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Order'
 *       '404':
 *         description: Pedido no encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Customer not found
 */
ordersRouter.get('/:id', validateSchema(getOrderSchema), getOrderById);

// --- GET /orders (Search) ---
/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Busca y pagina la lista de pedidos
 *     tags: [Orders]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [CREATED, CONFIRMED, CANCELED]
 *         required: false
 *         description: Filtra pedidos por estado.
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *         required: false
 *         description: Fecha inicial para filtrar pedidos (formato YYYY-MM-DD).
 *         example: 2025-01-01
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *         required: false
 *         description: Fecha final para filtrar pedidos (formato YYYY-MM-DD).
 *         example: 2025-12-31
 *       - in: query
 *         name: cursor
 *         schema:
 *           type: integer
 *         required: false
 *         description: El ID del último pedido de la página anterior para obtener la siguiente página.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         required: false
 *         description: Número máximo de pedidos a devolver. Default 20.
 *     responses:
 *       '200':
 *         description: Una lista paginada de pedidos.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 orders:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Order'
 *                 nextCursor:
 *                   type: integer
 *                   nullable: true
 *                   description: El cursor para la siguiente página. Null si no hay más resultados.
 */
ordersRouter.get('/', searchOrders);

// --- POST /orders ---
/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Crea un nuevo pedido
 *     tags: [Orders]
 *     description: Crea un pedido validando el cliente con el servicio de Customers, verificando stock de productos y calculando el total. Esta operación utiliza una transacción de base de datos para garantizar la consistencia de datos.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateOrder'
 *     responses:
 *       '201':
 *         description: Pedido creado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Order'
 *       '400':
 *         description: Datos de entrada inválidos, cliente no encontrado, productos no encontrados o stock insuficiente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Insufficient stock for product with ID 10.
 *       '500':
 *         description: Error al validar cliente con el servicio externo o al procesar el pedido.
 */
ordersRouter.post('/', validateSchema(createOrderSchema), createOrder);

// --- POST /orders/{id}/confirm ---
/**
 * @swagger
 * /orders/{id}/confirm:
 *   post:
 *     summary: Confirma un pedido
 *     tags: [Orders]
 *     description: Cambia el estado de un pedido de CREATED a CONFIRMED. Requiere un header de idempotencia para evitar confirmaciones duplicadas. Si se reintenta con la misma clave de idempotencia, se devuelve la respuesta original sin ejecutar la operación nuevamente.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del pedido a confirmar.
 *       - in: header
 *         name: X-Idempotency-Key
 *         required: true
 *         schema:
 *           type: string
 *         description: Clave única de idempotencia para evitar duplicación de la operación.
 *         example: unique-key-12345
 *     responses:
 *       '200':
 *         description: Pedido confirmado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Order confirmed successfully.
 *                 orderId:
 *                   type: integer
 *                   example: 123
 *       '400':
 *         description: Header X-Idempotency-Key no proporcionado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: X-Idempotency-Key header is required.
 *       '404':
 *         description: Pedido no encontrado.
 *       '409':
 *         description: El pedido no puede ser confirmado porque su estado actual no es CREATED.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Order cannot be confirmed. Current status is not CREATED.
 */
ordersRouter.post('/:id/confirm', validateSchema(confirmOrderSchema), confirmOrder);

// --- POST /orders/{id}/cancel ---
/**
 * @swagger
 * /orders/{id}/cancel:
 *   post:
 *     summary: Cancela un pedido
 *     tags: [Orders]
 *     description: Cancela un pedido y restaura el stock de los productos. Los pedidos con estado CONFIRMED solo pueden cancelarse dentro de los 10 minutos posteriores a su confirmación. El stock se devuelve automáticamente al inventario.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del pedido a cancelar.
 *     responses:
 *       '200':
 *         description: Pedido cancelado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Order canceled successfully.
 *       '400':
 *         description: Los pedidos confirmados solo pueden cancelarse dentro de los 10 minutos.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Confirmed orders can only be canceled within 10 minutes.
 *       '404':
 *         description: Pedido no encontrado.
 */
ordersRouter.post('/:id/cancel', validateSchema(cancelOrderSchema), cancelOrder);

export default ordersRouter;
