import axios from 'axios';
import { customersApi } from '../config/environments.config.js';
import { ConflictException, NotFoundException } from '../utils/errors.util.js';
import { BadRequestException } from '../utils/errors.util.js';
import { HttpStatus } from '../utils/http-status.util.js';

export default class OrdersService {
  constructor(ordersRepository, productsRepository, idempotencyKeyManager) {
    this.ordersRepository = ordersRepository;
    this.productsRepository = productsRepository;
    this.idempotencyKeyManager = idempotencyKeyManager;
  }

  async getOrderById (id) {
    const order = await this.ordersRepository.findById(id);
    if (!order) throw new NotFoundException('Customer not found');
    return order;
  }

  async searchOrders(params) {
    return this.ordersRepository.search(params);
  }

  async createOrder(orderData, pool) {
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    try {
      try {
        const customer = await axios.get(`${customersApi}/internal/customers/${orderData.customer_id}`, {
          headers: { 'Authorization': `Bearer ${process.env.SERVICE_TOKEN}` },
        });

        if (customer.status !== HttpStatus.OK) {
          throw new BadRequestException('Customer not found or invalid.');
        }
      } catch (error) {
        if (error.response && error.response.status === HttpStatus.NOT_FOUND) {
          throw new BadRequestException('Customer not found.');
        }

        console.error(error);
        throw new Error('Failed to validate customer with Customers API.');
      }

      const productIds = orderData.items.map(item => item.product_id);
      const products = await this.productsRepository.findManyById(productIds, connection);
      if (products.length !== productIds.length) {
        throw new BadRequestException('One or more products not found.');
      }

      let total = 0;
      const orderItems = [];
      for (const item of orderData.items) {
        const product = products.find(p => p.id === item.product_id);
        if (product.stock < item.qty) {
          throw new BadRequestException(`Insufficient stock for product with ID: ${product.id}.`);
        }
        await this.productsRepository.decreaseStock(product.id, item.qty, connection);
        const subtotal = product.price_cents * item.qty;
        total += subtotal;
        orderItems.push({
          product_id: product.id, qty: item.qty,
          unit_price_cents: product.price_cents, subtotal_cents: subtotal,
        });
      }

          const order = await this.ordersRepository.create(orderData.customer_id, total, orderItems);
          await connection.commit();
          return order;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
  }

  async confirmOrder(orderId, idempotencyKey, pool) {
    const idempotencyResult = await this.idempotencyKeyManager.checkAndSetKey(idempotencyKey, 'order_confirmation', orderId);
    if (idempotencyResult.isDuplicate) {
      return idempotencyResult.responseBody;
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      const order = await this.ordersRepository.getOrderById(orderId, connection);

      if (!order) throw new NotFoundException('Order not found.');

      if (order.status !== 'CREATED') {
        throw new ConflictException('Order cannot be confirmed. Current status is not CREATED.');
      }

      const updated = await this.ordersRepository.update(orderId, 'CONFIRMED', connection);

      if (!updated) {
        throw new Error('Failed to update order status.');
      }

      await connection.commit();
      const responseBody = { message: 'Order confirmed successfully.', orderId };
      await this.idempotencyKeyManager.updateKeyResponse(idempotencyKey, responseBody);

      return responseBody;
      } catch (error) {
        await connection.rollback();
        await this.idempotencyKeyManager.markKeyAsFailed(idempotencyKey);
        throw error;
      } finally {
          connection.release();
      }
  }

  async cancelOrder(orderId, pool) {
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      const order = await this.ordersRepository.findById(orderId, connection);

      if (!order) throw new NotFoundException('Order not found.');

      if (order.status === 'CONFIRMED') {
        const now = new Date();
        const confirmedAt = new Date(order.created_at);
        const timeDiffMinutes = Math.abs(now - confirmedAt) / (1000 * 60);
        if (timeDiffMinutes > 10) {
          throw new BadRequestException('Confirmed orders can only be canceled within 10 minutes.');
        }
      }

      if (order.status !== 'CANCELED') {
        const orderItems = await this.ordersRepository.findItemsByOrderId(orderId, connection);
        for (const item of orderItems) {
          await this.productsRepository.increaseStock(item.product_id, item.qty, connection);
        }
      }

      const updated = await this.ordersRepository.update(orderId, 'CANCELED', connection);
      if (!updated) throw new Error('Failed to cancel order.');
      await connection.commit();

      return { message: 'Order canceled successfully.' };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}
