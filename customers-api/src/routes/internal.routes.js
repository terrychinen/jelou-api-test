import { Router } from 'express';
import { authTokenHandler } from '../middlewares/auth.middleware.js';
import { getCustomerById } from '../controllers/customers.controller.js';

const internalRoutes = Router();

/**
 * @swagger
 * tags:
 *   name: Internal
 *   description: Endpoints para comunicación interna entre servicios.
 */

/**
 * @swagger
 * /internal/customers/{id}:
 *   get:
 *     summary: Obtiene un cliente por ID (Ruta Interna)
 *     tags: [Internal]
 *     description: Ruta protegida para que otros servicios internos obtengan datos de un cliente. Requiere un token de servicio.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: El ID del cliente.
 *     security:
 *       - ServiceTokenAuth: []
 *     responses:
 *       '200':
 *         description: Detalles del cliente.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Customer'
 *       '401':
 *         description: No autorizado. El token de servicio no fue proporcionado.
 *       '403':
 *         description: Prohibido. El token de servicio es inválido.
 *       '404':
 *         description: Cliente no encontrado.
 */
internalRoutes.get('/customers/:id', authTokenHandler, getCustomerById);

export default internalRoutes;
