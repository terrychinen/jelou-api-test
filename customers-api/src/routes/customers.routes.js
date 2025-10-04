import { Router } from 'express';
import { getCustomerById, createCustomer, updateCustomer, searchCustomers, deleteCustomer } from '../controllers/customers.controller.js';
import { validateSchema } from '../utils/validate-schema.util.js';
import { createCustomersSchema, updateCustomerSchema } from '../schemas/customers.schema.js';

const customersRoutes = Router();

/**
 * @swagger
 * tags:
 *   name: Customers
 *   description: Endpoints para la gestión de clientes
 */

// --- GET /customers (Search) ---
/**
 * @swagger
 * /customers:
 *   get:
 *     summary: Busca y pagina la lista de clientes
 *     tags: [Customers]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         required: false
 *         description: Término de búsqueda para filtrar clientes por nombre o email.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         required: false
 *         description: Número máximo de clientes a devolver. Default 20.
 *       - in: query
 *         name: cursor
 *         schema:
 *           type: integer
 *         required: false
 *         description: El ID del último cliente de la página anterior para obtener la siguiente página.
 *     responses:
 *       '200':
 *         description: Una lista paginada de clientes.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 customers:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Customer'
 *                 nextCursor:
 *                   type: integer
 *                   nullable: true
 *                   description: El cursor para la siguiente página. Null si no hay más resultados.
 */
customersRoutes.get('/', searchCustomers);

// --- POST /customers ---
/**
 * @swagger
 * /customers:
 *   post:
 *     summary: Crea un nuevo cliente
 *     tags: [Customers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCustomer'
 *     responses:
 *       '201':
 *         description: Cliente creado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Customer'
 *       '400':
 *         description: Datos de entrada inválidos.
 *       '409':
 *         description: El email ya existe en la base de datos.
 */
customersRoutes.post('/', validateSchema(createCustomersSchema), createCustomer);

// --- GET /customers/{id} ---
/**
 * @swagger
 * /customers/{id}:
 *   get:
 *     summary: Obtiene un cliente por su ID
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del cliente a obtener.
 *     responses:
 *       '200':
 *         description: Detalles del cliente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Customer'
 *       '404':
 *         description: Cliente no encontrado.
 */
customersRoutes.get('/:id', getCustomerById);

// --- PATCH /customers/{id} ---
/**
 * @swagger
 * /customers/{id}:
 *   patch:
 *     summary: Actualiza un cliente existente (actualización parcial)
 *     tags: [Customers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del cliente a actualizar.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCustomer'
 *     responses:
 *       '200':
 *         description: Cliente actualizado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Customer'
 *       '400':
 *         description: Datos de entrada inválidos (ej. body vacío).
 *       '404':
 *         description: El cliente con el ID especificado no fue encontrado.
 *       '409':
 *         description: El nuevo email ya está en uso por otro cliente.
 */
customersRoutes.patch('/:id', validateSchema(updateCustomerSchema), updateCustomer);

// --- DELETE /customers/{id} ---
/**
 * @swagger
 * /customers/{id}:
 *   delete:
 *     summary: Elimina un cliente (soft delete)
 *     tags: [Customers]
 *     description: Realiza una eliminación lógica del cliente estableciendo la fecha de eliminación. El cliente no será visible en las búsquedas posteriores.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del cliente a eliminar.
 *     responses:
 *       '200':
 *         description: Cliente eliminado exitosamente.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Customer deleted successfully.
 *       '404':
 *         description: Cliente no encontrado.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Customer not found.
 */
customersRoutes.delete('/:id', deleteCustomer);

export default customersRoutes;
