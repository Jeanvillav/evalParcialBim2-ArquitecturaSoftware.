const db = require('../config/db');

class ProductRepository {
    getAll() {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM products", [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    getById(id) {
        return new Promise((resolve, reject) => {
            db.get("SELECT * FROM products WHERE id = ?", [id], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    create(product) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO products (type, design, materials, price, stock, artisan, is_highlighted) VALUES (?, ?, ?, ?, ?, ?, ?)`;
            const params = [
                product.type,
                product.design,
                product.materials,
                product.price,
                product.stock,
                product.artisan,
                product.is_highlighted ? 1 : 0
            ];
            db.run(sql, params, function (err) {
                if (err) reject(err);
                else resolve({ id: this.lastID, ...product });
            });
        });
    }

    updateStock(id, newStock) {
        return new Promise((resolve, reject) => {
            db.run("UPDATE products SET stock = ? WHERE id = ?", [newStock, id], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    }

    setHighlight(id, isHighlighted) {
        return new Promise((resolve, reject) => {
            db.run("UPDATE products SET is_highlighted = ? WHERE id = ?", [isHighlighted ? 1 : 0, id], function (err) {
                if (err) reject(err);
                else resolve(this.changes);
            });
        });
    }

    getHighlighted() {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM products WHERE is_highlighted = 1", [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
}

module.exports = new ProductRepository();
