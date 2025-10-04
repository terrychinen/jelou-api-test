export default class OrdersRepository {
  constructor(dbPool) {
    this.pool = dbPool;
  }

  async getOrderById(id) {
      const [rows] = await this.pool.execute('SELECT * FROM orders WHERE id = ?', [id]);
      return rows[0] || null;
  }

  async getItemsByOrderId(orderId) {
      const [rows] = await this.pool.execute('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
      return rows;
  }

  async getOrderWithItems(id) {
    const [orderRows] = await this.pool.execute('SELECT * FROM orders WHERE id = ?', [id]);
    if (!orderRows.length) return null;

    const order = orderRows[0];
    const items = await this.getItemsByOrderId(id);

    return { ...order, items };
  }

  async create(customerId, total, items) {
    const [orderResult] = await this.pool.execute(
        'INSERT INTO orders (customer_id, status, total_cents, created_at) VALUES (?, ?, ?, NOW())',
        [customerId, 'CREATED', total],
    );

    const orderId = orderResult.insertId;
    const itemsToInsert = items.map(({ product_id, qty, unit_price_cents, subtotal_cents }) => [
      orderId,
      product_id,
      qty,
      unit_price_cents,
      subtotal_cents,
    ]);

    await this.pool.query(
      'INSERT INTO order_items (order_id, product_id, qty, unit_price_cents, subtotal_cents) VALUES ?',
      [itemsToInsert],
    );

    return {
      id: orderId,
      customer_id: customerId,
      status: 'CREATED',
      total: total,
      items: items,
    };
  }

  async update(orderId, newStatus) {
    const [result] = await this.pool.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [newStatus, orderId],
    );

    return result.affectedRows > 0;
  }

  async search({ status, from, to, limit, cursor }) {
    const safeLimit = parseInt(limit, 10) || 20;
    let query = 'SELECT * FROM orders WHERE 1=1';
    let params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (from) {
      query += ' AND created_at >= ?';
      params.push(from);
    }

    if (to) {
      query += ' AND created_at <= ?';
      params.push(to);
    }

    if (cursor) {
      query += ' AND id > ?';
      params.push(cursor);
    }

    query += ` ORDER BY id ASC LIMIT ${safeLimit}`;

    const [rows] = await this.pool.execute(query, params);
    const nextCursor = rows.length === safeLimit ? rows[rows.length - 1].id : null;

    return { orders: rows, nextCursor };
  }
}
