const db = require('../config/db');

class EventRepository {
    getAll() {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM events", [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }

    create(event) {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO events (name, date, location, description) VALUES (?, ?, ?, ?)`;
            const params = [event.name, event.date, event.location, event.description];
            db.run(sql, params, function (err) {
                if (err) reject(err);
                else resolve({ id: this.lastID, ...event });
            });
        });
    }
}

module.exports = new EventRepository();
