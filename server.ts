import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "store.db");
console.log(`Database path: ${dbPath}`);
const db = new Database(dbPath);
db.pragma('journal_mode = WAL'); // Better concurrency

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'user'
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price REAL,
    description TEXT,
    image_url TEXT,
    whatsapp_number TEXT,
    category_id INTEGER,
    FOREIGN KEY(category_id) REFERENCES categories(id)
  );

  CREATE TABLE IF NOT EXISTS product_visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    product_id INTEGER,
    visited_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  );
`);

// Ensure admin users exist in DB as well for consistency (though hardcoded check exists)
try {
  db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run('negocpm', 'nego001', 'admin');
  db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run('Souzavendas', 'Souza001', 'admin');
} catch (e) {
  // Already exists
}

// Insert default categories if none exist
const categoryCount = db.prepare("SELECT count(*) as count FROM categories").get() as { count: number };
if (categoryCount.count === 0) {
  db.prepare("INSERT INTO categories (name) VALUES (?)").run("Contas de Jogos");
  db.prepare("INSERT INTO categories (name) VALUES (?)").run("Redes Sociais");
  db.prepare("INSERT INTO categories (name) VALUES (?)").run("Serviços");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.get("/api/health", (req, res) => {
    try {
      const result = db.prepare("SELECT 1").get();
      res.json({ status: "ok", db: "connected", result });
    } catch (e) {
      res.status(500).json({ status: "error", db: "disconnected", error: e.message });
    }
  });

  // Request logging
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });

  // Auth Endpoints
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    console.log(`Login attempt for: ${username}`);
    
    if (!username || !password) {
      return res.status(400).json({ error: "Usuário e senha são obrigatórios" });
    }

    // Admin check
    if ((username === 'negocpm' && password === 'nego001') || 
        (username === 'Souzavendas' && password === 'Souza001')) {
      console.log(`Admin login successful: ${username}`);
      return res.json({ user: { username, role: 'admin', id: 0 }, token: 'admin-token' });
    }

    try {
      const user = db.prepare("SELECT * FROM users WHERE username = ? AND password = ?").get(username, password) as any;
      if (user) {
        console.log(`User login successful: ${username}`);
        res.json({ user: { username: user.username, role: user.role, id: user.id }, token: 'user-token-' + user.id });
      } else {
        console.log(`Login failed for: ${username} - Invalid credentials`);
        res.status(401).json({ error: "Credenciais inválidas" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Erro interno no servidor" });
    }
  });

  app.post("/api/register", (req, res) => {
    const { username, password } = req.body;
    console.log(`Register attempt for: ${username}`);

    if (!username || !password) {
      return res.status(400).json({ error: "Usuário e senha são obrigatórios" });
    }

    try {
      const info = db.prepare("INSERT INTO users (username, password) VALUES (?, ?)").run(username, password);
      console.log(`User registered: ${username}, ID: ${info.lastInsertRowid}`);
      res.json({ success: true, id: info.lastInsertRowid });
    } catch (e) {
      console.log(`Registration failed for: ${username} - User already exists or DB error`);
      res.status(400).json({ error: "Usuário já existe ou erro no cadastro" });
    }
  });

  // Product Endpoints
  app.get("/api/products", (req, res) => {
    const products = db.prepare(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id
    `).all();
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const { name, price, description, image_url, whatsapp_number, category_id } = req.body;
    const info = db.prepare("INSERT INTO products (name, price, description, image_url, whatsapp_number, category_id) VALUES (?, ?, ?, ?, ?, ?)")
      .run(name, price, description, image_url, whatsapp_number, category_id);
    res.json({ success: true, id: info.lastInsertRowid });
  });

  app.delete("/api/products/:id", (req, res) => {
    db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  app.get("/api/categories", (req, res) => {
    const categories = db.prepare("SELECT * FROM categories").all();
    res.json(categories);
  });

  // Visits
  app.post("/api/visits", (req, res) => {
    const { user_id, product_id } = req.body;
    if (user_id) {
      db.prepare("INSERT INTO product_visits (user_id, product_id) VALUES (?, ?)").run(user_id, product_id);
    }
    res.json({ success: true });
  });

  app.get("/api/visits/:user_id", (req, res) => {
    const visits = db.prepare(`
      SELECT p.*, v.visited_at 
      FROM product_visits v
      JOIN products p ON v.product_id = p.id
      WHERE v.user_id = ?
      ORDER BY v.visited_at DESC
      LIMIT 10
    `).all(req.params.user_id);
    res.json(visits);
  });

  // Admin: View Users
  app.get("/api/admin/users", (req, res) => {
    const users = db.prepare("SELECT id, username, role FROM users").all();
    res.json(users);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
