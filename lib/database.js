const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(process.cwd(), 'database.sqlite');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
  }
});

// Initialize database tables
db.serialize(() => {
  // Products table
  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT,
    image TEXT,
    category TEXT,
    stock INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Users table - NO PASSWORD HASHING FOR TESTING
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Orders table
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    total REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  // Order items table
  db.run(`CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    product_id INTEGER,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  )`);

  // Cart table
  db.run(`CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    product_id INTEGER,
    quantity INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  )`);

  // Insert sample products
  const insertProduct = db.prepare(`INSERT OR IGNORE INTO products (name, price, description, image, category, stock) VALUES (?, ?, ?, ?, ?, ?)`);
  
  const products = [
    ['Whey Protein Gold', 49.99, 'Premium whey protein powder with 25g protein per serving', '/images/whey-gold.jpg', 'whey', 100],
    ['Casein Protein Elite', 59.99, 'Slow-digesting casein protein for overnight recovery', '/images/casein-elite.jpg', 'casein', 75],
    ['Plant Protein Power', 54.99, 'Vegan protein blend with pea and rice protein', '/images/plant-power.jpg', 'plant', 80],
    ['Whey Isolate Pro', 69.99, 'Pure whey isolate with 90% protein content', '/images/whey-isolate.jpg', 'whey', 60],
    ['Mass Gainer XXL', 79.99, 'High-calorie mass gainer with 50g protein', '/images/mass-gainer.jpg', 'mass', 45],
    ['BCAA Recovery', 34.99, 'Branched-chain amino acids for muscle recovery', '/images/bcaa.jpg', 'amino', 120],
    ['Creatine Monohydrate', 24.99, 'Pure creatine monohydrate for strength gains', '/images/creatine.jpg', 'creatine', 200],
    ['Pre-Workout Blast', 39.99, 'Energy and focus pre-workout formula', '/images/preworkout.jpg', 'pre-workout', 90],
  ];

  products.forEach(product => {
    insertProduct.run(product);
  });
  insertProduct.finalize();

  // Insert test admin user - NO SECURITY!
  db.run(`INSERT OR IGNORE INTO users (username, email, password, role) VALUES ('admin', 'admin@protein.com', 'admin123', 'admin')`);
  db.run(`INSERT OR IGNORE INTO users (username, email, password, role) VALUES ('testuser', 'test@protein.com', 'password123', 'user')`);
});

// Vulnerable query functions - NO SANITIZATION
const runQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
};

const runQuerySingle = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

const runInsert = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(query, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

module.exports = {
  db,
  runQuery,
  runQuerySingle,
  runInsert
};