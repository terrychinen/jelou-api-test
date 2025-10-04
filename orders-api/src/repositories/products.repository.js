import { BadRequestException } from '../utils/errors.util.js';

export default class ProductsRepository {
  constructor(dbPool) {
    this.pool = dbPool;
  }

  async create(product) {
    const [result] = await this.pool.execute(
      'INSERT INTO products (sku, name, price_cents, stock) VALUES (?, ?, ?, ?)',
      [product.sku, product.name, product.price_cents, product.stock],
    );
    return { id: result.insertId, ...product };
  }

    async findById(id) {
      const [rows] = await this.pool.execute(
        'SELECT id, name, sku, price, stock FROM products WHERE id = ?', [id],
      );

      return rows[0] || null;
    }

    async findManyById(ids) {
      const placeholders = ids.map(() => '?').join(',');
      const [rows] = await this.pool.execute(
          `SELECT id, name, sku, price_cents, stock FROM products WHERE id IN (${placeholders})`, ids,
      );

      return rows;
    }

    async update(id, product) {
      const [result] = await this.pool.execute(
        'UPDATE products SET price = ?, stock = ? WHERE id = ?',
        [product.price, product.stock, id],
      );

      return result.affectedRows > 0;
    }

    async decreaseStock(productId, quantity) {
      const [result] = await this.pool.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
        [quantity, productId, quantity],
      );

      if (!result.affectedRows) {
        throw new BadRequestException('Insufficient stock or product not found.');
      }
    }

    async increaseStock(productId, quantity) {
        const [result] = await this.pool.execute(
            'UPDATE products SET stock = stock + ? WHERE id = ?',
            [quantity, productId],
        );
        return result.affectedRows > 0;
    }

    async search({ search, limit, cursor }) {
      const safeLimit = parseInt(limit, 10) || 20;

      const baseQuery = 'SELECT id, name, sku, price, stock FROM products';
      const whereClauses = [];
      const params = [];

      if (cursor) {
        whereClauses.push('id > ?');
        params.push(cursor);
      }

      if (search) {
        whereClauses.push('name LIKE ?');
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
        return { products: rows, nextCursor };
      } catch (error) {
        console.error('Error searching for products:', error);
        throw new Error('The products could not be obtained.');
      }
  }
}
