import { MysqlErrorCodes } from '../utils/mysql-error-codes.util.js';
import { ConflictException } from '../utils/errors.util.js';

export default class CustomersRepository {
  constructor(dbPool) {
    this.pool = dbPool;
  }

  async findById(id) {
    const [rows] = await this.pool.query(
      'SELECT * FROM customers WHERE id = ? AND deleted_at IS NULL',
      [id],
    );

    return rows[0] || null;
  }

  async create({ name, email, phone }) {
    try {
      const [result] = await this.pool.query(
      'INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)',
      [name, email, phone],
    );

    return { id: result.insertId, name, email, phone };
    } catch (error) {
      if (error.code === MysqlErrorCodes.UNIQUE_CONSTRAINT_VIOLATION) {
        throw new ConflictException('Email is already in use');
      }

      throw error;
    }
  }

  async update(id, customer) {
    try {
      const [result] = await this.pool.query(
      'UPDATE customers SET name = ?, email = ?, phone = ? WHERE id = ?',
      [customer.name, customer.email, customer.phone, id],
    );

    return result.affectedRows > 0
      ? { message: 'Customer updated successfully' }
      : null;
    } catch (error) {
      if (error.code === MysqlErrorCodes.UNIQUE_CONSTRAINT_VIOLATION) {
        throw new ConflictException('Email is already in use');
      }

      throw error;
    }
  }

  async deleteCustomer(id) {
    const [result] = await this.pool.execute(
      'UPDATE customers SET deleted_at = NOW() WHERE id = ?',
      [id],
    );

    return result.affectedRows > 0;
  }

  async search({ search, limit, cursor }) {
    const safeLimit = parseInt(limit, 10) || 20;

    const baseQuery = 'SELECT * FROM customers';
    const whereClauses = [];
    const params = [];

    if (cursor) {
      whereClauses.push('id > ?');
      params.push(cursor);
    }

    if (search) {
      whereClauses.push('(name LIKE ? OR email LIKE ?)');
      params.push(`%${search}%`);
      params.push(`%${search}%`);
    }

    let query = baseQuery;
    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ' ORDER BY id ASC LIMIT ?';
    params.push(safeLimit);

    try {
      const [rows] = await this.pool.query(query, params);
      const nextCursor = rows.length === safeLimit ? rows[rows.length - 1].id : null;

      return { customers: rows, nextCursor };
    } catch (error) {
      console.error('Error getting clients:', error);
      throw new Error('Could not get clients');
    }
  }
}
