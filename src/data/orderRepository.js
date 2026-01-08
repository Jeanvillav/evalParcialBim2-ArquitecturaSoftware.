const db = require('../config/db');

class OrderRepository {
    // Helper to promisify db.run
    run(sql, params = []) {
        return new Promise((resolve, reject) => {
            db.run(sql, params, function (err) {
                if (err) reject(err);
                else resolve(this); // this.lastID, this.changes
            });
        });
    }

    async createOrderAtomic(order, items, stockUpdates) {
        try {
            await this.run('BEGIN IMMEDIATE');

            const orderRes = await this.run(
                `INSERT INTO orders (customer_name, customer_type, status, payment_method, total_amount)
             VALUES (?, ?, ?, ?, ?)`,
                [
                    order.customer_name,
                    order.customer_type || 'local',
                    'pendiente',
                    order.payment_method,
                    order.total_amount
                ]
            );

            const orderId = orderRes.lastID;

            for (const it of items) {
                await this.run(
                    `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase)
               VALUES (?, ?, ?, ?)`,
                    [orderId, it.product_id, it.quantity, it.price_at_purchase]
                );
            }

            for (const su of stockUpdates) {
                const res = await this.run(
                    `UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?`,
                    [su.decrement, su.product_id, su.decrement]
                );
                if (res.changes !== 1) {
                    throw new Error(`Insufficient stock for product ID ${su.product_id} (concurrent update detected)`);
                }
            }

            await this.run('COMMIT');
            return orderId;
        } catch (err) {
            try { await this.run('ROLLBACK'); } catch (_) { }
            throw err;
        }
    }

    getAll() {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM orders ORDER BY created_at DESC", [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    getById(id) {
        return new Promise((resolve, reject) => {
            db.get("SELECT * FROM orders WHERE id = ?", [id], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    updateStatus(id, status) {
        return new Promise((resolve, reject) => {
            db.run("UPDATE orders SET status = ? WHERE id = ?", [status, id], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    }

    getOrderItems(orderId) {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM order_items WHERE order_id = ?", [orderId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
}

module.exports = new OrderRepository();
