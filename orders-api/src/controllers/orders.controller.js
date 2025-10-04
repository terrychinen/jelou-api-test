import { pool } from '../config/jelou-db.config.js';
import OrdersRepository from '../repositories/orders.repository.js';
import ProductsRepository from '../repositories/products.repository.js';
import OrdersService from '../services/orders.service.js';
import { HttpStatus } from '../utils/http-status.util.js';
import { BadRequestException } from '../utils/errors.util.js';
import IdempotencyKeyManager from '../utils/idempotency.util.js';

const ordersRepository = new OrdersRepository(pool);
const productsRepository = new ProductsRepository(pool);
const idempotencyKeyManager = new IdempotencyKeyManager(pool);

const ordersService = new OrdersService(ordersRepository, productsRepository, idempotencyKeyManager);

export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await ordersService.getOrderById(id);
    res.status(HttpStatus.OK).json(order);
  } catch (error) {
    next(error);
  }
};

export const searchOrders = async (req, res, next) => {
    try {
        const { status, from, to, cursor, limit } = req.query;
        const result = await ordersService.searchOrders({
          status, from, to, cursor, limit: parseInt(limit),
        });
        res.status(HttpStatus.OK).json(result);
    } catch (error) {
        next(error);
    }
};

export const createOrder = async (req, res, next) => {
  try {
    const newOrder = await ordersService.createOrder(req.body, pool);
    res.status(HttpStatus.CREATED).json(newOrder);
  } catch (error) {
    next(error);
  }
};

export const confirmOrder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const idempotencyKey = req.header('X-Idempotency-Key');
        if (!idempotencyKey) {
            throw new BadRequestException('X-Idempotency-Key header is required.');
        }

        const result = await ordersService.confirmOrder(id, idempotencyKey, pool);
        res.status(HttpStatus.OK).json(result);
    } catch (error) {
        next(error);
    }
};

export const cancelOrder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await ordersService.cancelOrder(id, pool);
        res.status(HttpStatus.OK).json(result);
    } catch (error) {
        next(error);
    }
};

