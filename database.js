const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class Database {
    constructor() {
        this.dbPath = process.env.DB_PATH || './bids.db';
        this.db = null;
        this.init();
    }

    init() {
        this.db = new sqlite3.Database(this.dbPath, (err) => {
            if (err) {
                console.error('Lỗi kết nối database:', err.message);
            } else {
                console.log('Đã kết nối thành công đến SQLite database');
                this.createTables();
            }
        });
    }

    createTables() {
        const createBidsTable = `
            CREATE TABLE IF NOT EXISTS bids (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_name TEXT NOT NULL,
                bid_amount INTEGER NOT NULL,
                bid_time TEXT NOT NULL,
                facebook_user_id TEXT,
                message_id TEXT,
                status TEXT DEFAULT 'active',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        const createNotificationsTable = `
            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                bid_id INTEGER,
                message TEXT NOT NULL,
                sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (bid_id) REFERENCES bids (id)
            )
        `;

        this.db.run(createBidsTable, (err) => {
            if (err) {
                console.error('Lỗi tạo bảng bids:', err.message);
            }
        });

        this.db.run(createNotificationsTable, (err) => {
            if (err) {
                console.error('Lỗi tạo bảng notifications:', err.message);
            }
        });
    }

    // Thêm bid mới
    addBid(customerName, bidAmount, bidTime, facebookUserId, messageId) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO bids (customer_name, bid_amount, bid_time, facebook_user_id, message_id)
                VALUES (?, ?, ?, ?, ?)
            `;
            
            this.db.run(sql, [customerName, bidAmount, bidTime, facebookUserId, messageId], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    // Lấy tất cả bids
    getAllBids() {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT * FROM bids 
                ORDER BY bid_amount DESC, created_at DESC
            `;
            
            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Lấy top bids
    getTopBids(limit = 10) {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT * FROM bids 
                WHERE status = 'active'
                ORDER BY bid_amount DESC, created_at ASC
                LIMIT ?
            `;
            
            this.db.all(sql, [limit], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    // Thêm thông báo
    addNotification(bidId, message) {
        return new Promise((resolve, reject) => {
            const sql = `
                INSERT INTO notifications (bid_id, message)
                VALUES (?, ?)
            `;
            
            this.db.run(sql, [bidId, message], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.lastID);
                }
            });
        });
    }

    // Đóng kết nối
    close() {
        if (this.db) {
            this.db.close((err) => {
                if (err) {
                    console.error('Lỗi đóng database:', err.message);
                } else {
                    console.log('Đã đóng kết nối database');
                }
            });
        }
    }
}

module.exports = Database;